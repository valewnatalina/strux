"""Synthetic positive and negative fixtures for the offline release verifier."""
import gzip
import hashlib
import importlib.util
import json
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "verify_release", Path(__file__).resolve().parents[1] / "scripts" / "verify_release.py"
)
vr = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vr)


def sha(data):
    return hashlib.sha256(data).hexdigest()


class ReleaseVerificationTests(unittest.TestCase):
    def setUp(self):
        self.workspace = tempfile.TemporaryDirectory()
        self.root = Path(self.workspace.name)
        self.addCleanup(self.workspace.cleanup)

    def fixture(self, body=None, raw=None, parts_mutator=None, portal_script="let ok = true;"):
        html = body or '<!doctype html><div id="strux-online-bridge"></div><script>const x=1;</script>'
        blob = raw if raw is not None else gzip.compress(html.encode())
        cut = len(blob) // 2
        parts = []
        for index, data in enumerate((blob[:cut], blob[cut:]), 1):
            f = f"jogo-test-{index:02d}.bin"
            (self.root / f).write_bytes(data)
            parts.append({"file": f, "size": len(data), "sha": sha(data)})
        if parts_mutator:
            parts_mutator(parts)
        text = f"""<!doctype html><script>
const GAME_PARTS={json.dumps(parts,separators=(',',':'))};
async function verify(bytes){{if(await shaHex(bytes)!=='{sha(blob)}')throw Error('hash')}}
{portal_script}
</script><script type="application/json">{{"fixture":"not JavaScript"}}</script>"""
        (self.root / "index.html").write_text(text, encoding="utf-8")
        return parts

    def test_valid(self):
        self.fixture()
        report = vr.verify(self.root)
        self.assertEqual(report["parts"], 2)
        self.assertEqual(report["portal_scripts"], 1)
        self.assertEqual(report["game_scripts"], 1)

    def test_part_same_size_corruption(self):
        parts = self.fixture()
        p = self.root / parts[0]["file"]
        data = bytearray(p.read_bytes())
        data[0] ^= 1
        p.write_bytes(data)
        with self.assertRaisesRegex(vr.VerificationError, "SHA-256 divergente"):
            vr.verify(self.root)

    def test_missing_part(self):
        parts = self.fixture()
        (self.root / parts[0]["file"]).unlink()
        with self.assertRaisesRegex(vr.VerificationError, "Parte ausente"):
            vr.verify(self.root)

    def test_size_mismatch(self):
        parts = self.fixture()
        p = self.root / parts[0]["file"]
        p.write_bytes(p.read_bytes() + b"x")
        with self.assertRaisesRegex(vr.VerificationError, "Tamanho divergente"):
            vr.verify(self.root)

    def test_duplicate_manifest(self):
        self.fixture(parts_mutator=lambda p: p.append(dict(p[0])))
        with self.assertRaisesRegex(vr.VerificationError, "duplicada"):
            vr.verify(self.root)

    def test_unsafe_manifest_filename(self):
        self.fixture(parts_mutator=lambda p: p[0].update(file="../jogo-x.bin"))
        with self.assertRaisesRegex(vr.VerificationError, "Nome de arquivo"):
            vr.verify(self.root)

    def test_wrong_part_order(self):
        self.fixture(parts_mutator=lambda p: p.reverse())
        with self.assertRaisesRegex(vr.VerificationError, "concatenado divergente"):
            vr.verify(self.root)

    def test_invalid_gzip_with_matching_hash(self):
        self.fixture(raw=b"not a gzip payload")
        with self.assertRaisesRegex(vr.VerificationError, "gzip inválido"):
            vr.verify(self.root)

    def test_missing_inner_bridge(self):
        self.fixture(body="<!doctype html><script>let x=1;</script>")
        with self.assertRaisesRegex(vr.VerificationError, "Contrato mínimo"):
            vr.verify(self.root)

    def test_broken_portal_javascript(self):
        self.fixture(portal_script="const = ;")
        with self.assertRaisesRegex(vr.VerificationError, "portal: sintaxe inválida"):
            vr.verify(self.root)

    def test_broken_inner_javascript(self):
        self.fixture(body='<!doctype html><div id="strux-online-bridge"></div><script>const = ;</script>')
        with self.assertRaisesRegex(vr.VerificationError, "jogo: sintaxe inválida"):
            vr.verify(self.root)

    def test_inline_module(self):
        self.assertEqual(vr.syntax('<script type="module">export const x=1;</script>', "fixture"), 1)


if __name__ == "__main__":
    unittest.main()
