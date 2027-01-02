"""Offline tests for idempotence, byte preservation and fail-closed UX integration."""
import unittest
from pathlib import Path
from integrate_ux import integrate, START, END, ANCHOR

CSS = b'#sx24 button { min-height: 44px; }'
HTML = b'<html><head><style id="official">h1{color:red}</style></head><body>\xe2\x9c\x93<script>let x=1;</script></body></html>'

class IntegrationTests(unittest.TestCase):
    def test_insert_is_exact_and_idempotent(self):
        updated = integrate(HTML, CSS)
        block = START + b'\n' + CSS + b'\n' + END + b'\n'
        self.assertEqual(updated.replace(block, b'', 1), HTML)
        self.assertEqual(integrate(updated, CSS), updated)

    def test_replace_only_module(self):
        first = integrate(HTML, CSS)
        other = b'#sx24 button { min-height: 48px; }'
        self.assertEqual(integrate(first, other), integrate(HTML, other))

    def test_duplicate_or_alternate_style_declaration_is_rejected(self):
        for invalid in [START + END + START + END, b"<style id='strux-ux-foundation-20270101'></style>", b'<STYLE id="strux-ux-foundation-20270101"></STYLE>']:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                integrate(invalid+HTML, CSS)

    def test_nested_or_unclosed_existing_module_is_rejected(self):
        for invalid in [START+b'<style>other</style>'+ANCHOR, START+b'body{}'+ANCHOR]:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                integrate(invalid, CSS)

    def test_invalid_css_or_document_is_rejected(self):
        for invalid in [b'</style><script>bad</script>', b'<STYLE>bad</STYLE>']:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                integrate(HTML, invalid)
        for invalid in [b'<html><body>', HTML+b'x']:
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                integrate(invalid, CSS)

    def test_real_portal_integration_contract(self):
        root = Path(__file__).resolve().parent.parent
        portal = (root/'index.html').read_bytes()
        css = (root/'design/strux-ux-foundation.css').read_bytes()
        updated = integrate(portal, css)
        self.assertEqual(updated.count(START), 1)
        self.assertEqual(integrate(updated, css), updated)
        # All of these representative class names are present in the current portal.
        for name in [b'v270-chapter-nav', b'v270-regions', b'v250-region-list', b'v350-boji-poses', b'v60-lab-nav', b'sx-move-off']:
            self.assertIn(name, portal)
            self.assertIn(name, css)

if __name__ == '__main__':
    unittest.main()
