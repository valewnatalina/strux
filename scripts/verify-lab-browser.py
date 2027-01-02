#!/usr/bin/env python3
"""Offline browser criteria for the exact Flexão/Boj laboratory candidate."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

WIDTHS=(320,360,768,1200)
CHECKS={"initial","accessible","layout","range","fraction","invalid","preset","balance","jump","cursor","stableScale","resetScale","symbols","support","expand","shot","motionOn","cleanup","cap","motionOff","lowQuality"}

def one(source, start, end):
    if source.count(start)!=1: raise ValueError("Missing or ambiguous source boundary: "+start)
    a=source.index(start);b=source.find(end,a+len(start))
    if b<0: raise ValueError("Missing source end marker: "+end)
    return source[a:b]

def extract(source):
    flex=one(source,"const Flexao=(()=>{","if(a==='flexfilter'")+"if(a==='flexfilter'"
    parts=[one(flex," const MaterialDB=Object.freeze(","\n"),
           one(flex," const PhysicsEngine=Object.freeze(","\n"),
           one(flex," const BeamModels=Object.freeze(","\n"),
           one(flex," const LabPrecision=(()=>{"," const labState="),
           one(flex," const labState="," function action(a,id){"),
           one(flex,'if(a==="bojifire"){',"if(a==='flexfilter'")]
    fmt=one(source,"const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:3});const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));","\n")
    # Retain only the two complete one-line declarations; reject drift.
    fmt=fmt.split(";",2)
    if len(fmt)<3 or "Math.max(a,Math.min(b,x))" not in fmt[1]: raise ValueError("Unexpected formatter boundary")
    motion=one(source,"const motion=()=>state.settings?.motion!==false",";")+";"
    code=";".join(fmt[:2])+";\n"+motion+"\nconst HeroAV21={motion,play:cue=>audio.push(cue)};\n"+'\n'.join(parts[:-1])+'\nfunction shoot(a){'+parts[-1]+'}\n'
    # Does not include the question catalogue, other runtime code or endpoints.
    if re.search(r'\b(?:add\(\d+,|Q\.push|fetch\s*\(|XMLHttpRequest|WebSocket|URL_STRUX|PUBLIC_KEY)\b',code) or '</script' in code.lower():
        raise ValueError("Unsafe source extraction")
    return code

def parse_result(document,width):
    matches=re.findall(r'<pre id="result">(.*?)</pre>',document,re.S)
    if len(matches)!=1: raise ValueError("Missing or ambiguous browser report")
    value=html.unescape(matches[0])
    if not value.startswith("STRUX_LAB_PASS "): raise ValueError(value)
    data=json.loads(value.split(' ',1)[1])
    checks=data.get("checks",{})
    if data.get("viewport")!=width or set(checks)!=CHECKS or not all(v is True for v in checks.values()):
        raise ValueError("Incorrect viewport or incomplete/failed criteria")
    return data

def prepare(root,dest,expected):
    raw=(root/"index.html").read_bytes();digest=hashlib.sha256(raw).hexdigest()
    if digest!=expected: raise ValueError("Candidate SHA-256 mismatch")
    source=raw.decode("utf-8")
    scripts=Path(__file__).resolve().parent
    code=(scripts/"lab-browser-harness.js").read_text()+"\n"+extract(source)+"\n"+(scripts/"lab-browser-scenarios.js").read_text()
    if '</script' in code.lower(): raise ValueError("Unsafe script boundary")
    # Only literal CSS blocks, never resources or other script payloads.
    styles='\n'.join(m[0] for m in re.finditer(r'<style(?:\s+id="[^"]+")?\s*>[\s\S]*?</style>',source,re.I))
    if 'qa-lab-precision-20270101' not in styles or re.search(r'https?://|@import|<link|<script',styles,re.I):
        raise ValueError("Missing lab CSS or unexpected external dependency")
    dest.mkdir(parents=True,exist_ok=True)
    syntax=dest/"syntax.js";syntax.write_text(code)
    subprocess.run(["node","--check",str(syntax)],check=True,timeout=20);syntax.unlink()
    csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'; img-src data:; font-src 'none'; media-src 'none'"
    fixture='<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="'+csp+'">'+styles+'<style>html,body{width:100%;min-width:0;margin:0;padding:0;display:block}</style></head><body><div id="sx24" data-view="flexlab" style="position:relative;display:block;width:100%;max-width:none;margin:0;padding:12px;box-sizing:border-box"><div id="sxView" style="width:100%;min-width:0"></div></div><pre id="test-result" style="white-space:pre-wrap;overflow-wrap:anywhere">PENDING</pre><script>'+code+'</script></body></html>'
    (dest/"lab.html").write_text(fixture)
    for width in WIDTHS:
        (dest/f"wrapper-{width}.html").write_text(f'''<!doctype html><html><body style="margin:0"><iframe id="frame" src="lab.html" width="{width}" height="1600" style="border:0"></iframe><pre id="result">PENDING</pre><script>const f=document.getElementById("frame");const timer=setInterval(()=>{{const n=f.contentDocument?.getElementById("test-result");if(n&&n.textContent!=="PENDING"){{document.getElementById("result").textContent=n.textContent;clearInterval(timer)}}}},20)</script></body></html>''')
    return len(WIDTHS)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root",type=Path,default=Path("."))
    p.add_argument("--expected-sha256",required=True)
    p.add_argument("--chrome")
    p.add_argument("--prepare-only",type=Path)
    a=p.parse_args();root=a.root.resolve()
    if a.prepare_only:
        print("Lab fixtures prepared:",prepare(root,a.prepare_only.resolve(),a.expected_sha256),"; browser NOT run");return
    chrome=a.chrome or next((x for n in ("google-chrome","chromium","chromium-browser") if (x:=shutil.which(n))),None)
    if not chrome: raise SystemExit("Chrome executable absent; browser NOT run")
    subprocess.run([chrome,"--version"],check=True,timeout=10)
    with tempfile.TemporaryDirectory(prefix="strux-lab-") as tmp:
        dest=Path(tmp);prepare(root,dest,a.expected_sha256)
        print("Lab candidate SHA-256:",a.expected_sha256)
        for width in WIDTHS:
            wrapper=dest/f"wrapper-{width}.html"
            result=subprocess.run([chrome,"--headless","--no-sandbox","--disable-gpu","--disable-dev-shm-usage","--allow-file-access-from-files","--disable-background-networking","--disable-component-update","--disable-sync","--no-first-run","--disable-default-apps","--host-resolver-rules=MAP * ~NOTFOUND","--proxy-server=http://127.0.0.1:9","--window-size=1400,1700","--force-device-scale-factor=1","--virtual-time-budget=5000","--dump-dom",f"--user-data-dir={dest/f'profile-{width}'}",wrapper.as_uri()],capture_output=True,text=True,timeout=60,check=True)
            print(json.dumps(parse_result(result.stdout,width),ensure_ascii=False),flush=True)
    print("Chromium lab criteria passed:",len(WIDTHS)*len(CHECKS))

if __name__=="__main__": main()
