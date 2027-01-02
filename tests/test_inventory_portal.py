import importlib.util
from pathlib import Path
import unittest
import json
import hashlib
s=importlib.util.spec_from_file_location('inventory',Path(__file__).resolve().parents[1]/'scripts/inventory_portal.py')
m=importlib.util.module_from_spec(s);s.loader.exec_module(m)

class InventoryTest(unittest.TestCase):
    def test_symbols_only(self):
        src=b'<script>const Example=(()=>{});window.__struxPortal={key:"SYNTHETIC_PRIVATE"};x.rpc("demo_rpc",{a:42});x.from("demo_table");</script>'
        d=m.inventory(src)
        self.assertEqual(d['named_iifes'],['Example']);self.assertEqual(d['window_exports'],['__struxPortal'])
        self.assertEqual(d['literal_rpc_names'],['demo_rpc']);self.assertEqual(d['literal_table_names'],['demo_table'])
        self.assertNotIn('SYNTHETIC_PRIVATE',json.dumps(d));self.assertEqual(d['sha256'],hashlib.sha256(src).hexdigest())
    def test_excludes_nonexecutables(self):
        d=m.inventory(b'<script type="application/json">window.__struxBad=1</script><p>window.__struxBad=2</p><script src="x.js">window.__struxBad=3</script><script type="module">window.__struxGood=1</script>')
        self.assertEqual(d['window_exports'],['__struxGood']);self.assertEqual(d['inline_scripts'],1)
    def test_sorted_dedup_and_event(self):
        d=m.inventory(b'<script>window.__struxZ=1;window.__struxA=2;window.__struxZ=3;w.addEventListener("focus",f);w.addEventListener("click",f);</script>')
        self.assertEqual(d['window_exports'],['__struxA','__struxZ']);self.assertEqual(d['literal_event_names'],['click','focus'])
    def test_bridge_and_functions(self):
        d=m.inventory(b'<script>async function struxV12Test(){};x.postMessage({type:"demo",payload:"not emitted"},"*");</script>')
        self.assertEqual(d['strux_functions'],['struxV12Test']);self.assertEqual(d['literal_bridge_types'],['demo']);self.assertNotIn('not emitted',json.dumps(d))
    def test_empty(self):
        self.assertEqual(m.inventory(b'<p>Sem scripts</p>')['inline_scripts'],0)

if __name__=='__main__':unittest.main()
