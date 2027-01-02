import importlib.util
from pathlib import Path
import unittest
import json

SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'verify-auth-browser.py'
spec = importlib.util.spec_from_file_location('auth_fixture', SCRIPT)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)


def minimal():
    controls = ''.join(f'<div id="{ident}"></div>' for ident in
                       ('loginForm', 'registerForm', 'confirmForm', 'enterGame', 'playerCode', 'message'))
    return m.MAIN_START + controls + '</main>' + m.CORE_START + '\nfunction helper(){}\n' + m.CORE_END + '{}\n' + m.HANDLERS_START + '(b=>{});\n' + m.HANDLERS_END


def response(**kwargs):
    data = {'status':'ok', 'checks':{name:True for name in m.EXPECTED}, 'execution':'browser'}
    data.update(kwargs)
    return '<pre id="fixture-result">' + json.dumps(data) + '</pre>'


class AuthBrowserContract(unittest.TestCase):
    def test_exact_source_fragments(self):
        source = minimal()
        markup, core, handlers = m.extract(source)
        self.assertIn(markup, source)
        self.assertIn(core, source)
        self.assertIn(handlers, source)
        self.assertTrue(markup.endswith('</main>'))
        self.assertFalse(m.CORE_END in core)
        self.assertFalse(m.HANDLERS_END in handlers)

    def test_ambiguous_anchor_rejected(self):
        with self.assertRaisesRegex(ValueError, 'ambiguous'):
            m.extract(minimal() + m.CORE_START)

    def test_missing_form_contract_rejected(self):
        with self.assertRaisesRegex(ValueError, 'Form contract'):
            m.extract(minimal().replace('id="confirmForm"', 'id="unrelated"'))

    def test_external_markup_rejected(self):
        for tag in ('<img src="https://example.invalid/">', '<form action="https://example.invalid/">', '<iframe></iframe>'):
            with self.subTest(tag=tag), self.assertRaises(ValueError):
                m.extract(minimal().replace('</main>', tag + '</main>'))

    def test_backend_capability_rejected(self):
        for payload in ('fetch("https://example.invalid/")', 'URL_STRUX', 'PUBLIC_KEY', '</script>') :
            with self.subTest(payload=payload), self.assertRaises(ValueError):
                m.extract(minimal().replace('function helper(){}', 'function helper(){' + payload + '}'))

    def test_complete_result_accepted(self):
        self.assertEqual(m.parse_result(response())['status'], 'ok')

    def test_incomplete_negative_or_non_browser_result_rejected(self):
        checks = {name: True for name in m.EXPECTED}
        one = sorted(checks)[0]
        for report in (response(execution='prepare-only'), response(status='failed'),
                       response(checks={k:v for k,v in checks.items() if k != one}),
                       response(checks=dict(checks, **{one:False})),
                       response(checks=dict(checks, **{one:1})),
                       '<pre id="fixture-result">PENDING</pre>',
                       response()+response()):
            with self.subTest(report=report[:30]), self.assertRaises(ValueError):
                m.parse_result(report)


if __name__ == '__main__':
    unittest.main()
