import unittest, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from verify_version import check, ReleaseError
PORTAL='''<!doctype html><html><head><meta name="strux-release" content="160.0"><title>STRUX · A lenda de Axel · V160</title></head><body>
<section id="account"><p>STRUX V160 · Crônicas da Convergência</p></section><script>
const STRUX_RELEASE='V160';
</script></body></html>'''
README='''[![Versão](https://img.shields.io/badge/Vers%C3%A3o-V160%20Beta-abc)](#estado)
**Versão auditada: V160 (beta).** Histórico V15.'''
MODEL='> Referência histórica de esquema: V15. Portal auditado: runtime V160 (commit).'
class VersionTest(unittest.TestCase):
    def test_current(self): self.assertEqual(check(PORTAL,README,MODEL)['release'],'V160')
    def test_meta(self): self.assertRaises(ReleaseError,check,PORTAL.replace('160.0','65.0'),README,MODEL)
    def test_title(self): self.assertRaises(ReleaseError,check,PORTAL.replace('Axel · V160','Axel · V65'),README,MODEL)
    def test_account(self): self.assertRaises(ReleaseError,check,PORTAL.replace('STRUX V160 ·','STRUX V67 ·'),README,MODEL)
    def test_readme_badge(self): self.assertRaises(ReleaseError,check,PORTAL,README.replace('V160%20','V59%20'),MODEL)
    def test_readme_state(self): self.assertRaises(ReleaseError,check,PORTAL,README.replace('auditada: V160','auditada: V59'),MODEL)
    def test_model(self): self.assertRaises(ReleaseError,check,PORTAL,README,MODEL.replace('runtime V160','runtime V59'))
    def test_duplicate_runtime(self): self.assertRaises(ReleaseError,check,PORTAL.replace('</script>',"const STRUX_RELEASE='V160';\n</script>"),README,MODEL)
    def test_duplicate_meta(self): self.assertRaises(ReleaseError,check,PORTAL.replace('</head>','<meta name="strux-release" content="160.0"></head>'),README,MODEL)
    def test_unrelated_version_ignored(self):
        p=PORTAL.replace('</body>','<section><p>STRUX V15 · Crônicas da Convergência</p></section><script type="application/json">\nconst STRUX_RELEASE=\'V999\';\n</script></body>')
        self.assertEqual(check(p,README,MODEL)['status'],'consistent')
    def test_missing_account(self): self.assertRaises(ReleaseError,check,PORTAL.replace('id="account"','id="x"'),README,MODEL)
if __name__=='__main__':unittest.main()
