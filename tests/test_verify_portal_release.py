import importlib.util
from pathlib import Path
import unittest

spec=importlib.util.spec_from_file_location('verifier',Path(__file__).resolve().parents[1]/'scripts/verify_portal_release.py')
v=importlib.util.module_from_spec(spec);spec.loader.exec_module(v)

def fixture():
    return '''<!doctype html><html><head><meta name="strux-release" content="340.0"><title>STRUX · A lenda de Axel · V340</title></head><body><section id="account"><div><p>STRUX V340 · Crônicas da Convergência</p></div></section><script>
const STRUX_RELEASE='V340';
</script></body></html>'''

class PortalReleaseTest(unittest.TestCase):
    def test_valid(self): self.assertEqual(v.check(fixture())['labels'],3)
    def test_account_old(self):
        with self.assertRaisesRegex(v.ReleaseError,'conta=V67'): v.check(fixture().replace('STRUX V340','STRUX V67'))
    def test_title_old(self):
        with self.assertRaisesRegex(v.ReleaseError,'título=V339'): v.check(fixture().replace('Axel · V340','Axel · V339'))
    def test_meta_old(self):
        with self.assertRaisesRegex(v.ReleaseError,'meta=V339'): v.check(fixture().replace('340.0','339.0'))
    def test_duplicate_runtime(self):
        with self.assertRaisesRegex(v.ReleaseError,'runtime'): v.check(fixture().replace('</body>',"<script>\nconst STRUX_RELEASE='V340';\n</script></body>"))
    def test_label_outside_account(self):
        with self.assertRaisesRegex(v.ReleaseError,'conta'): v.check(fixture().replace('id="account"','id="other"'))
    def test_duplicate_meta(self):
        with self.assertRaisesRegex(v.ReleaseError,'meta'): v.check(fixture().replace('</head>','<meta name="strux-release" content="340.0"></head>'))
    def test_evolution_marker_has_separate_namespace(self):
        self.assertEqual(v.check(fixture().replace('</body>','<p>V23 — Evolução dos heróis</p></body>'))['release'],'V340')

if __name__=='__main__': unittest.main()
