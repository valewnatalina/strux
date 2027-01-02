"""Fail-closed fixture and exact CSS extraction contracts for composed cover."""
import importlib.util
from pathlib import Path
import tempfile
import unittest

RUNNER = Path(__file__).resolve().parents[1] / "scripts" / "verify-composed-cover.py"
spec = importlib.util.spec_from_file_location("composed", RUNNER)
composed = importlib.util.module_from_spec(spec)
spec.loader.exec_module(composed)

CSS = b"#sx24 button{min-height:44px;}\n"
BLOCK = composed.START + b"\n" + CSS.rstrip() + b"\n</style>"
FIXTURE = """<html><head></head><body><pre id="result">PENDING</pre><script>
document.getElementById("result").textContent=(Object.values(checks).every(Boolean));
</script></body></html>"""


class ComposedFixtureTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        (self.root / "design").mkdir()
        (self.root / "design" / "strux-ux-foundation.css").write_bytes(CSS)
        self.portal = self.root / "index.html"
        self.portal.write_bytes(BLOCK)

    def tearDown(self):
        self.tmp.cleanup()

    def test_exact_ux(self):
        self.assertEqual(composed.read_ux(self.root), BLOCK.decode())

    def test_reject_missing(self):
        self.portal.write_bytes(b"no module")
        with self.assertRaises(ValueError):
            composed.read_ux(self.root)

    def test_reject_duplicate(self):
        self.portal.write_bytes(BLOCK + BLOCK)
        with self.assertRaises(ValueError):
            composed.read_ux(self.root)

    def test_reject_diverging_source(self):
        self.portal.write_bytes(BLOCK.replace(b"44px", b"45px"))
        with self.assertRaises(ValueError):
            composed.read_ux(self.root)

    def test_reject_external_css(self):
        css = b"#sx24{background:url(https://example.invalid/x)}"
        (self.root / "design" / "strux-ux-foundation.css").write_bytes(css)
        self.portal.write_bytes(composed.START + b"\n" + css + b"\n</style>")
        with self.assertRaises(ValueError):
            composed.read_ux(self.root)

    def test_probe_injection(self):
        fixture = self.root / "fixture.html"
        fixture.write_text(FIXTURE)
        composed.inject_probe(fixture, BLOCK.decode())
        result = fixture.read_text()
        self.assertEqual(result.count(BLOCK.decode()), 1)
        self.assertEqual(result.count('id="sx24"'), 1)
        self.assertEqual(result.count('id="ux-outside"'), 1)
        for key in composed.PROBE_CHECKS:
            self.assertIn("checks." + key + "=", result)

    def test_reject_unexpected_marker(self):
        fixture = self.root / "fixture.html"
        fixture.write_text(FIXTURE.replace("</head>", "</head></head>"))
        with self.assertRaises(ValueError):
            composed.inject_probe(fixture, BLOCK.decode())
        self.assertNotIn("ux-probe", fixture.read_text())


if __name__ == "__main__":
    unittest.main()
