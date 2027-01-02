#!/usr/bin/env python3
"""Run isolated cover + scoped UX probes using the exact composed candidate."""
import argparse
import hashlib
import importlib.util
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

START = b'<style id="strux-ux-foundation-20270101">'
PROBE_CHECKS = {"uxScopedTarget", "uxUnscopedTarget", "uxScopedMotion",
                "uxMobileGrid", "uxNoLeak"}
PROBE_STYLE = """<style>
.ux-probe{position:fixed;top:0;left:0;width:180px;opacity:0;pointer-events:none;z-index:-1}
.ux-probe .v270-chapter-nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.ux-probe .v270-chapter-nav button{min-height:17px;white-space:nowrap}
.ux-probe .sx-map:after{content:"";animation:ux-probe-motion 1s linear infinite}
@keyframes ux-probe-motion{to{opacity:.5}}
</style>"""
PROBE_DOM = """<section id="sx24" class="ux-probe"><div class="v270-chapter-nav"><button>Probe</button></div><div class="sx-map"></div></section>
<section id="ux-outside" class="ux-probe"><div class="v270-chapter-nav"><button>Probe</button></div><div class="sx-map"></div></section>"""
PROBE_JS = """const ux=document.getElementById("sx24"),outsideUX=document.getElementById("ux-outside"),uxStyle=(r,s,p)=>getComputedStyle(r.querySelector(s),p);checks.uxScopedTarget=uxStyle(ux,"button").minHeight==="44px";checks.uxUnscopedTarget=uxStyle(outsideUX,"button").minHeight==="17px";checks.uxScopedMotion=uxStyle(ux,".sx-map","::after").animationName==="none"&&uxStyle(outsideUX,".sx-map","::after").animationName==="ux-probe-motion";checks.uxMobileGrid=uxStyle(ux,".v270-chapter-nav").gridTemplateColumns.split(" ").length===(innerWidth<=560?2:4);checks.uxNoLeak=getComputedStyle(ux).getPropertyValue("--strux-ui-target").trim()==="44px"&&getComputedStyle(hub).getPropertyValue("--strux-ui-target").trim()==="";"""


def read_ux(root):
    candidate = (root / "index.html").read_bytes()
    css = (root / "design" / "strux-ux-foundation.css").read_bytes()
    block = START + b'\n' + css.rstrip() + b'\n</style>'
    if candidate.count(START) != 1 or candidate.count(block) != 1:
        raise ValueError("Candidate does not contain exact pinned UX module")
    if re.search(rb'https?://|@import\b|url\s*\(|</?style\b', css, re.I):
        raise ValueError("External resources or style tags in UX probe")
    return block.decode("utf-8")


def inject_probe(fixture, ux_css):
    original = fixture.read_text()
    replacements = [
        ("</head>", ux_css + PROBE_STYLE + "</head>"),
        ('<pre id="result">', PROBE_DOM + '<pre id="result">'),
        ('document.getElementById("result").textContent=(Object.values(checks)',
         PROBE_JS + 'document.getElementById("result").textContent=(Object.values(checks)'),
    ]
    for old, new in replacements:
        if original.count(old) != 1:
            raise ValueError("Unexpected cover fixture marker: " + old)
        original = original.replace(old, new, 1)
    fixture.write_text(original)


def load_pinned(root):
    path = root / "scripts" / "verify-cover-browser.py"
    spec = importlib.util.spec_from_file_location("pinned_cover", path)
    if spec is None or spec.loader is None:
        raise ValueError("Pinned cover fixture runner unavailable")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, required=True)
    parser.add_argument("--expected-sha256", required=True)
    parser.add_argument("--chrome")
    parser.add_argument("--prepare-only", type=Path)
    args = parser.parse_args()
    root = args.root.resolve()
    digest = hashlib.sha256((root / "index.html").read_bytes()).hexdigest()
    if digest != args.expected_sha256:
        raise SystemExit("Candidate SHA-256 differs from pinned composition")
    print("Composed candidate SHA-256:", digest, flush=True)
    module = load_pinned(root)
    css = read_ux(root)
    contract = root / "tests" / "cover-navigation-layout.cjs"

    def prepare(dest):
        dest.mkdir(parents=True, exist_ok=True)
        fixture = module.prepare(root, contract, dest)
        inject_probe(fixture, css)
        print("Exact UX module installed in synthetic fixture; no live endpoints.", flush=True)

    if args.prepare_only:
        prepare(args.prepare_only.resolve())
        print("Fixtures prepared only; browser checks NOT run.")
        return
    chrome = args.chrome or next((p for name in ("google-chrome", "chromium", "chromium-browser")
                                if (p := shutil.which(name))), None)
    if not chrome:
        raise SystemExit("Chromium executable absent; browser checks NOT run")
    subprocess.run([chrome, "--version"], check=True, timeout=10)
    # Extend the pinned parser's exact-key Boolean contract only for our synthetic UX probes.
    module.REQUIRED = module.REQUIRED | PROBE_CHECKS
    with tempfile.TemporaryDirectory(prefix="strux-composed-cover-") as tmp:
        dest = Path(tmp)
        prepare(dest)
        for width in module.WIDTHS:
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
            data = module.parse_result(completed.stdout, width)
            import json
            print(json.dumps(data, ensure_ascii=False), flush=True)
        print(f"Composed cover and scoped UX fixture checks passed: {len(module.WIDTHS) * len(module.REQUIRED)}")


if __name__ == "__main__":
    main()
