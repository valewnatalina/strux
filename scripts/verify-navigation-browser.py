#!/usr/bin/env python3
"""Offline browser checks for accessible navigation typography; no real account or content."""
import argparse, hashlib, html, json, os, pathlib, re, shutil, subprocess, tempfile
WIDTHS=(320,360,768,1200)
CHECKS={'resourceTargets','resourceCompact','resourceColumns','resourceOverflow','resourceNoBorder','resourceAccordion','archiveTargets','archiveLocked','archiveOverflow','realArt','mapRatio','mapContained','mapCentered','mapPassive','sweepOff','chapterNav','flexTargets','flexOverflow'}

def parse_result(document,width):
    m=re.search(r'<pre id="result">(.*?)</pre>',document,re.S)
    if not m: raise ValueError('Missing result')
    payload=html.unescape(m.group(1))
    if payload=='PENDING': raise ValueError(f'Browser fixture incomplete at {width}px')
    data=json.loads(payload)
    if data.get('status')!='ok' or data.get('width')!=width or set(data.get('checks',{}))!=CHECKS or not all(x is True for x in data['checks'].values()):
        raise ValueError(str(data))
    return data

def prepare(root,test,dest):
    dest.mkdir(parents=True,exist_ok=True)
    path=dest/'navigation.html'
    env=dict(os.environ,STRUX_NAVIGATION_FIXTURE=str(path),STRUX_HTML=str(root/'index.html'))
    subprocess.run(['node','--test',str(test)],cwd=root,env=env,check=True,timeout=30)
    page=path.read_text()
    if re.search(r'@import|<script[^>]*src=|<link[^>]*href=',page,re.I) or 'Content-Security-Policy' not in page:
        raise ValueError('Unexpected dependency or missing CSP')
    for width in WIDTHS:
        (dest/f'wrapper-{width}.html').write_text(f'''<!doctype html><html><body style="margin:0"><iframe id="frame" src="{path.name}" width="{width}" height="800" style="border:0"></iframe><pre id="result">PENDING</pre><script>const f=document.getElementById('frame');let timer=setInterval(()=>{{try{{let r=f.contentDocument.getElementById('result');if(r&&r.textContent!=='PENDING'){{document.getElementById('result').textContent=r.textContent;clearInterval(timer)}}}}catch(e){{}}}},20)</script></body></html>''')
    return len(WIDTHS)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--root',default='.',type=pathlib.Path);p.add_argument('--expected-sha256',required=True)
    p.add_argument('--test',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parents[1]/'tests/test-navigation-typography.cjs')
    p.add_argument('--chrome');p.add_argument('--prepare-only',type=pathlib.Path)
    a=p.parse_args();root=a.root.resolve();test=a.test.resolve()
    digest=hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
    if digest!=a.expected_sha256: raise SystemExit('Unexpected candidate SHA-256: '+digest)
    print('Candidate SHA-256:',digest,flush=True)
    if a.prepare_only:
        print('Fixtures prepared:',prepare(root,test,a.prepare_only.resolve()),'; browser NOT run');return
    chrome=a.chrome or next((p for n in ('google-chrome','chromium','chromium-browser') if (p:=shutil.which(n))),None)
    if not chrome: raise SystemExit('Chrome executable absent; browser NOT run')
    subprocess.run([chrome,'--version'],check=True,timeout=10)
    with tempfile.TemporaryDirectory(prefix='strux-navigation-') as temp:
        dest=pathlib.Path(temp);prepare(root,test,dest)
        for width in WIDTHS:
            result=subprocess.run([chrome,'--headless','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--allow-file-access-from-files','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--disable-default-apps','--host-resolver-rules=MAP * ~NOTFOUND','--window-size=1400,1000','--force-device-scale-factor=1','--virtual-time-budget=12000','--dump-dom',f'--user-data-dir={dest/f"profile-{width}"}',(dest/f'wrapper-{width}.html').as_uri()],capture_output=True,text=True,timeout=40,check=True)
            print(json.dumps(parse_result(result.stdout,width),ensure_ascii=False),flush=True)
        print('Chromium navigation typography criteria passed:',len(WIDTHS)*len(CHECKS))

if __name__=='__main__': main()
