#!/usr/bin/env python3
"""Offline browser fixtures from the exact Flexao candidate HTML."""
import argparse, hashlib, html, json, os, pathlib, re, shutil, subprocess, tempfile

WIDTHS = (320, 360, 768, 1200)
MAP = {"count","target","noOverlap","contained","art","center","overflow","scroll","route"}
QUESTION = {"overflow","card","figure","zoom","title","tools","form","mode","actions","toggle"}
MODES = ("map","choice","numeric","feedback")

def parse_result(document, width, mode):
    m = re.search(r'<pre id="result">(.*?)</pre>', document, re.S)
    if not m: raise ValueError("Missing browser result")
    value = html.unescape(m.group(1))
    if not value.startswith("STRUX_LAYOUT_PASS "): raise ValueError(value)
    data = json.loads(value.split(" ",1)[1])
    if data.get("viewport") != width: raise ValueError("Incorrect viewport")
    if mode != "map" and data.get("mode") != mode: raise ValueError("Incorrect question mode")
    checks = data["checks"]
    if set(checks)!=(MAP if mode=="map" else QUESTION) or not all(v is True for v in checks.values()):
        raise ValueError("Missing or unsuccessful criteria: "+str(checks))
    return data

def prepare(root, tests, dest):
    for width in WIDTHS:
        folder=dest/str(width);folder.mkdir(parents=True,exist_ok=True)
        env=dict(os.environ,STRUX_UI_FIXTURE=str(folder/"map.html"),STRUX_UI_WIDTH=str(width),STRUX_QUESTION_FIXTURE_DIR=str(folder))
        subprocess.run(["node","--test",*[str(tests/p) for p in ("flexao-map-navigation.cjs","flexao-classic-layout.cjs","flexao-map-v23-hooks.cjs")]],cwd=root,env=env,check=True,timeout=60)
        for mode in MODES:
            name="map.html" if mode=="map" else "flex-question-"+mode+".html"
            page=(folder/name).read_text()
            if not page or "TESTART" in page or "test-result" not in page: raise ValueError("Incomplete fixture")
            if re.search(r'https?://(?!www\.w3\.org/2000/svg)',page) or re.search(r'<(?:script|link)\b[^>]*(?:src|href)=',page,re.I): raise ValueError("Unexpected external dependency")
            (folder/f"wrapper-{mode}.html").write_text(f'''<!doctype html><html><body style="margin:0"><iframe id="frame" src="{name}" width="{width}" height="1400" style="border:0"></iframe><pre id="result">PENDING</pre><script>const f=document.getElementById("frame");f.addEventListener("load",()=>{{const check=()=>{{const t=f.contentDocument.getElementById("test-result").textContent;if(t==="PENDING")setTimeout(check,50);else document.getElementById("result").textContent=t}};check()}})</script></body></html>''')
    return len(WIDTHS)*len(MODES)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root",default=".",type=pathlib.Path)
    p.add_argument("--expected-sha256",required=True)
    p.add_argument("--tests",type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1]/"tests")
    p.add_argument("--chrome")
    p.add_argument("--prepare-only",type=pathlib.Path)
    a=p.parse_args();root=a.root.resolve();tests=a.tests.resolve()
    sha=hashlib.sha256((root/"index.html").read_bytes()).hexdigest()
    if sha!=a.expected_sha256: raise SystemExit("Candidate SHA-256 differs: "+sha)
    print("Candidate SHA-256:",sha,flush=True)
    if a.prepare_only:
        dest=a.prepare_only.resolve();dest.mkdir(parents=True,exist_ok=True)
        print("Fixtures prepared:",prepare(root,tests,dest),"; browser NOT run")
        return
    chrome=a.chrome or next((p for n in ("google-chrome","chromium","chromium-browser") if (p:=shutil.which(n))),None)
    if not chrome: raise SystemExit("Chrome executable missing; browser NOT run")
    subprocess.run([chrome,"--version"],check=True,timeout=10)
    with tempfile.TemporaryDirectory(prefix="strux-flex-") as tmp:
        dest=pathlib.Path(tmp);prepare(root,tests,dest)
        for width in WIDTHS:
            for mode in MODES:
                wrapper=dest/str(width)/f"wrapper-{mode}.html"
                result=subprocess.run([chrome,"--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--allow-file-access-from-files","--disable-background-networking","--disable-component-update","--disable-sync","--no-first-run","--disable-default-apps","--host-resolver-rules=MAP * ~NOTFOUND","--window-size=1400,1700","--force-device-scale-factor=1","--virtual-time-budget=4000","--dump-dom",f"--user-data-dir={dest/f'profile-{width}-{mode}'}",wrapper.as_uri()],capture_output=True,text=True,timeout=40,check=True)
                print(mode,json.dumps(parse_result(result.stdout,width,mode),ensure_ascii=False),flush=True)
        print("Chromium layout criteria passed:",len(WIDTHS)*(len(MAP)+3*len(QUESTION)))

if __name__=="__main__":main()
