#!/usr/bin/env python3
"""Offline Chromium regression of the extracted cover controls; no production session."""
import argparse
import hashlib
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

WIDTHS = (320, 360, 768, 1200)
REQUIRED = {
    "oneNav", "primaryOrder", "originalNodes", "closed", "adminHidden",
    "targets", "noOverlap", "contained", "noOverflow", "columns",
    "fourChapters", "open", "legacyClick", "escape", "outside",
    "originalHandlers", "expansionDispatch", "supremeDispatch", "settingsDispatch",
    "feedbackDispatch", "exitDispatch", "adminBusy", "busyNoDispatch",
    "adminDispatch", "adminRevoked", "restore", "reentry", "logout",
}


def parse_result(document, width):
    match = re.search(r'<pre id="result">(.*?)</pre>', document, re.S)
    if not match:
        raise ValueError("Missing browser result")
    result = html.unescape(match.group(1))
    if not result.startswith("COVER_PASS "):
        raise ValueError(result)
    data = json.loads(result[len("COVER_PASS "):])
    if data["width"] != width:
        raise ValueError(f"Wrong viewport width: {data['width']} != {width}")
    checks = data["checks"]
    if set(checks) != REQUIRED or any(checks[k] is not True for k in REQUIRED):
        raise ValueError("Incomplete or failed browser checks: " + str(checks))
    return data


def prepare(root, contract, destination):
    fixture = destination / "cover-navigation.html"
    env = dict(os.environ, STRUX_COVER_FIXTURE=str(fixture))
    subprocess.run(["node", "--test", str(contract)], cwd=root, env=env, check=True,
                   timeout=60)
    text = fixture.read_text()
    if not text or 'parent.__struxCoverAction=a=>log.push(a)' not in text:
        raise ValueError("Expected offline synthetic action handlers")
    # The only URI in this extracted fixture is the standard SVG namespace.
    if re.search(r'https?://(?!www\.w3\.org/2000/svg)', text) or re.search(
            r'<(?:script|link|img)\b[^>]*(?:src|href)=', text, re.I):
        raise ValueError("Unexpected external asset or endpoint in fixture")
    for width in WIDTHS:
        wrapper = destination / f"cover-wrapper-{width}.html"
        wrapper.write_text(f'''<!doctype html><html><head><meta charset="utf-8"></head>
<body><iframe id="frame" src="cover-navigation.html" width="{width}" height="1500"
style="border:0"></iframe><pre id="result">PENDING</pre><script>
const f=document.getElementById("frame");
f.addEventListener("load",()=>{{
const check=()=>{{const n=f.contentDocument.getElementById("result");
if(n.textContent==="PENDING")setTimeout(check,70);
else document.getElementById("result").textContent=n.textContent}};
check();
}});
</script></body></html>''')
    return fixture


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".", type=Path, help="Candidate directory")
    parser.add_argument("--contract", type=Path, default=Path(__file__).resolve().parents[1]
                        / "tests" / "cover-navigation-layout.cjs")
    parser.add_argument("--chrome", help="Chromium-compatible executable")
    parser.add_argument("--expected-sha256", help="Require the exact candidate index digest")
    parser.add_argument("--prepare-only", type=Path, help="Generate fixture but do not claim browser success")
    args = parser.parse_args()
    root = args.root.resolve()
    sha = hashlib.sha256((root / "index.html").read_bytes()).hexdigest()
    if args.expected_sha256 and sha != args.expected_sha256:
        raise SystemExit("Candidate SHA-256 does not match requested revision")
    print("index SHA-256:", sha, flush=True)
    if args.prepare_only:
        dest = args.prepare_only.resolve()
        dest.mkdir(parents=True, exist_ok=True)
        prepare(root, args.contract.resolve(), dest)
        print("Fixtures prepared only. Browser checks not run.")
        return
    chrome = args.chrome or next((p for name in ("google-chrome", "chromium", "chromium-browser")
                                  if (p := shutil.which(name))), None)
    if not chrome:
        raise SystemExit("Chromium executable absent; browser checks NOT run")
    subprocess.run([chrome, "--version"], check=True, timeout=10)
    with tempfile.TemporaryDirectory(prefix="strux-cover-") as tmp:
        dest = Path(tmp)
        prepare(root, args.contract.resolve(), dest)
        for width in WIDTHS:
            wrapper = dest / f"cover-wrapper-{width}.html"
            completed = subprocess.run([
                chrome, "--headless", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--allow-file-access-from-files",
                "--disable-background-networking", "--disable-component-update",
                "--disable-sync", "--no-first-run", "--disable-default-apps",
                "--host-resolver-rules=MAP * ~NOTFOUND",
                "--window-size=1400,1700", "--force-device-scale-factor=1",
                "--virtual-time-budget=4000", "--dump-dom",
                f"--user-data-dir={dest / f'profile-{width}'}", wrapper.as_uri(),
            ], capture_output=True, text=True, timeout=40, check=True)
            data = parse_result(completed.stdout, width)
            print(json.dumps(data, ensure_ascii=False), flush=True)
        print(f"Chromium fixture checks passed: {len(WIDTHS) * len(REQUIRED)}")


if __name__ == "__main__":
    main()
