#!/usr/bin/env python3
"""Offline browser fixture for the candidate's real auth forms and handlers."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

MAIN_START = '<main inert>'
CORE_START = 'const $=id=>document.getElementById(id);'
CORE_END = 'async function signout()'
HANDLERS_START = "document.querySelectorAll('[data-go]').forEach"
HANDLERS_END = '// STRUX online stage 1:'
EXPECTED = frozenset((
    'registerNavigation', 'passwordMismatch', 'passwordToggle',
    'pendingDisablesControls', 'normalizedSingleSubmission', 'confirmationShown',
    'passwordsCleared', 'resendConfirmed', 'expiredCodeDenied',
    'failedOtpControlRestored', 'missingProfileDenied', 'missingProfileRetry',
    'missingPermissionDenied', 'verifiedProfileEntry', 'otpClearedAfterEntry',
    'dbErrorNoEntry', 'rateLimitNoEntry', 'automaticSessionDenied',
    'unconfirmedLoginRedirect', 'noPolicyViolation',
))
CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; img-src data:; media-src 'none'; font-src 'none'"


def between(source, start, end, include_end=False):
    if source.count(start) != 1:
        raise ValueError("Missing or ambiguous extraction start")
    i = source.index(start)
    j = source.find(end, i + len(start))
    if j < 0:
        raise ValueError("Missing extraction end")
    return source[i:j + (len(end) if include_end else 0)]


def extract(source):
    markup = between(source, MAIN_START, '</main>', include_end=True)
    core = between(source, CORE_START, CORE_END)
    handlers = between(source, HANDLERS_START, HANDLERS_END)
    # Fail closed if the selected fragments change boundary or start carrying
    # network capability, externally sourced content, or credential literals.
    if re.search(r'<(?:script|iframe|object|embed|form\b[^>]*\baction=)', markup, re.I):
        raise ValueError("Executable or navigational markup in extracted form")
    if re.search(r'\b(?:src|href|action)\s*=', markup, re.I):
        raise ValueError("Unexpected resource or navigation in extracted form")
    scripts = core + handlers
    if '</script' in scripts.lower() or 'URL_STRUX' in scripts or 'PUBLIC_KEY' in scripts:
        raise ValueError("Unsafe script boundary or backend endpoint/credential reference")
    if re.search(r'\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(', scripts):
        raise ValueError("Network-capable operation in extracted handlers")
    for ident in ('loginForm', 'registerForm', 'confirmForm', 'enterGame', 'playerCode', 'message'):
        if markup.count('id="' + ident + '"') != 1:
            raise ValueError("Form contract missing or ambiguous")
    if not core.startswith(CORE_START) or not handlers.startswith(HANDLERS_START):
        raise ValueError("Invalid exact source extraction")
    return markup, core, handlers


def parse_result(dom):
    matches = re.findall(r'<pre id="fixture-result">([^<]*)</pre>', dom)
    if len(matches) != 1:
        raise ValueError("Missing or ambiguous browser report")
    try:
        result = json.loads(html.unescape(matches[0]))
    except json.JSONDecodeError as e:
        raise ValueError("Pending or malformed browser report") from e
    checks = result.get('checks', {})
    if set(checks) != EXPECTED or not all(v is True for v in checks.values()):
        raise ValueError("Incomplete or failed browser checks: " + str(checks))
    if result.get('status') != 'ok' or result.get('execution') != 'browser':
        raise ValueError("Browser did not complete successfully")
    return result


def prepare(root, destination, expected_sha):
    raw = (root / 'index.html').read_bytes()
    digest = hashlib.sha256(raw).hexdigest()
    if digest != expected_sha:
        raise ValueError("Candidate SHA-256 mismatch")
    markup, core, handlers = extract(raw.decode('utf-8'))
    scripts = Path(__file__).resolve().parent
    harness = (scripts / 'auth-browser-harness.js').read_text()
    scenarios = (scripts / 'auth-browser-scenarios.js').read_text()
    payload = harness + '\n' + core + '\n' + handlers + '\n' + scenarios
    if '</script' in payload.lower():
        raise ValueError("Unsafe generated script boundary")
    destination.mkdir(parents=True, exist_ok=True)
    js_file = destination / 'auth-fixture-check.js'
    js_file.write_text(payload)
    subprocess.run(['node', '--check', str(js_file)], check=True, timeout=20)
    js_file.unlink()
    document = (
        '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8">'
        '<meta http-equiv="Content-Security-Policy" content="' + CSP + '">'
        '<title>STRUX — auth fixture offline</title></head><body>'
        + markup + '<pre id="fixture-result">PENDING</pre><script>'
        + payload + '</script></body></html>'
    )
    fixture = destination / 'auth-browser.html'
    fixture.write_text(document)
    print('Candidate SHA-256:', digest, flush=True)
    print('Fixture prepared: real candidate auth markup and handler slices; synthetic backend.', flush=True)
    return fixture


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, required=True)
    parser.add_argument('--expected-sha256', required=True)
    parser.add_argument('--chrome')
    parser.add_argument('--prepare-only', type=Path)
    args = parser.parse_args()
    if not re.fullmatch(r'[0-9a-f]{64}', args.expected_sha256):
        raise SystemExit('Expected SHA-256 must be lowercase 64 hex characters')
    if args.prepare_only:
        prepare(args.root.resolve(), args.prepare_only.resolve(), args.expected_sha256)
        print('Fixture prepared only; browser checks NOT run.')
        return
    chrome = args.chrome or next((p for n in ('google-chrome', 'chromium', 'chromium-browser')
                                  if (p := shutil.which(n))), None)
    if not chrome:
        raise SystemExit('Chromium executable absent; browser checks NOT run')
    subprocess.run([chrome, '--version'], check=True, timeout=10)
    with tempfile.TemporaryDirectory(prefix='strux-auth-browser-') as tmp:
        folder = Path(tmp)
        fixture = prepare(args.root.resolve(), folder, args.expected_sha256)
        # A fresh profile, strict CSP before markup, no SDK script and a dead
        # loopback proxy limit the fixture to a local file and inline synthetic code.
        proc = subprocess.run([
            chrome, '--headless=new', '--disable-gpu', '--no-sandbox',
            '--no-first-run', '--disable-background-networking', '--disable-sync',
            '--disable-default-apps', '--disable-component-update',
            '--host-resolver-rules=MAP * ~NOTFOUND',
            '--proxy-server=http://127.0.0.1:1', '--proxy-bypass-list=<-loopback>',
            '--user-data-dir=' + str(folder / 'profile'), '--virtual-time-budget=10000',
            '--dump-dom', fixture.resolve().as_uri()
        ], capture_output=True, text=True, check=True, timeout=45)
        result = parse_result(proc.stdout)
        print(json.dumps(result, ensure_ascii=False), flush=True)
        print('Offline auth browser checks passed:', len(EXPECTED), flush=True)


if __name__ == '__main__':
    main()
