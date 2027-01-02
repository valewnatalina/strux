import html
import importlib.util
import json
from pathlib import Path
import unittest

path=Path(__file__).resolve().parents[1]/"scripts"/"verify-guardioes-browser.py"
spec=importlib.util.spec_from_file_location("guardian_browser",path)
fixture=importlib.util.module_from_spec(spec)
spec.loader.exec_module(fixture)

def page(width,checks,status="GUARDIANS_PASS"):
    return '<pre id="result">'+html.escape(status+" "+json.dumps({"width":width,"checks":checks}))+"</pre>"

class TestParser(unittest.TestCase):
    def setUp(self):
        self.checks=dict.fromkeys(fixture.CHECKS,True)
    def test_valid(self):
        self.assertEqual(fixture.parse(page(320,self.checks),320)["checks"],self.checks)
    def test_absent(self):
        with self.assertRaises(ValueError):fixture.parse("",320)
    def test_pending(self):
        with self.assertRaises(ValueError):fixture.parse('<pre id="result">PENDING</pre>',320)
    def test_wrong_width(self):
        with self.assertRaises(ValueError):fixture.parse(page(768,self.checks),320)
    def test_false(self):
        self.checks[next(iter(self.checks))]=False
        with self.assertRaises(ValueError):fixture.parse(page(320,self.checks),320)
    def test_missing(self):
        self.checks.pop(next(iter(self.checks)))
        with self.assertRaises(ValueError):fixture.parse(page(320,self.checks),320)
    def test_nonboolean(self):
        self.checks[next(iter(self.checks))]=1
        with self.assertRaises(ValueError):fixture.parse(page(320,self.checks),320)
