import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

spec=importlib.util.spec_from_file_location("verify_lab",Path(__file__).resolve().parents[1]/"scripts/verify-lab-browser.py")
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)

def report(checks=None,viewport=320):
    return '<pre id="result">STRUX_LAB_PASS '+json.dumps({"viewport":viewport,"checks":checks if checks is not None else dict.fromkeys(m.CHECKS,True)})+'</pre>'

class LabBrowserParser(unittest.TestCase):
    def test_accepts_complete_exact_report(self):
        self.assertEqual(len(m.parse_result(report(),320)["checks"]),21)
    def test_rejects_wrong_viewport(self):
        with self.assertRaises(ValueError):m.parse_result(report(viewport=360),320)
    def test_rejects_missing_criterion(self):
        c=dict.fromkeys(m.CHECKS,True);c.pop("cap")
        with self.assertRaises(ValueError):m.parse_result(report(c),320)
    def test_rejects_false_and_nonboolean(self):
        for bad in (False,1,"true"):
            with self.subTest(bad=bad),self.assertRaises(ValueError):
                c=dict.fromkeys(m.CHECKS,True);c["range"]=bad;m.parse_result(report(c),320)
    def test_rejects_pending_and_duplicate_markers(self):
        for value in ('<pre id="result">PENDING</pre>',report()+report()):
            with self.subTest(value=value),self.assertRaises(ValueError):m.parse_result(value,320)
    def test_source_boundaries_fail_closed(self):
        for source in ("", "start end start", "start"):
            with self.subTest(source=source),self.assertRaises(ValueError):m.one(source,"start","end")
    def test_digest_mismatch_prevents_generation(self):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp);(root/"index.html").write_text("not candidate")
            with self.assertRaises(ValueError):m.prepare(root,root/"fixture","0"*64)
            self.assertFalse((root/"fixture").exists())

if __name__=="__main__":unittest.main()
