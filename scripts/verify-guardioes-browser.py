#!/usr/bin/env python3
"""Offline browser fixture for real guardian map, rescue and collection controls."""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

WIDTHS = (320, 360, 768, 1200)
CHECKS = {
    "fourCards", "progress", "mapLocked", "mapUpdated", "marker", "mapDialog",
    "staleMapAnswer", "mapRemount", "collectionDialog", "collectionCloses",
    "staleControls", "profileOnly", "mapDisposal",
    "memoryVisible", "memoryWrong", "memorySaved", "memoryReplay", "memoryPanelRetained", "memoryStale", "memoryFits",
    "labVisible", "labWrong", "labExact", "labMove",
    "comicVisible", "comicNext", "comicEnd", "yardBackdrop",
}
BODY = '''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<style>body{margin:0;padding:8px;font:14px system-ui;background:#141a19;color:#eee}
#map{position:relative;width:100%;height:240px;background:#26382e;border:1px solid #4b6251;box-sizing:border-box}
#map>.pin{position:absolute;left:45%;top:50%}</style></head><body>
<div id="map"><button class="pin">Região</button></div><main id="collection"></main><pre id="test-result">PENDING</pre>
<script>let activePlayer={id:'fixtureA'};</script>
'''
LOGIC = r'''<script>
(async()=>{
 const checks={}, C=window.__struxCampus,map=document.getElementById('map'),collection=document.getElementById('collection');
 const a='strux_campus_v1:fixtureA',b='strux_campus_v1:fixtureB',e='strux_expansion_v1:fixtureA';
 const initial=JSON.stringify({v:1,found:{pipoca:'2027-01-01T00:00:00Z'},active:'pipoca',settings:{motion:false,dialogue:true,sound:false}});
 const flex=n=>JSON.stringify({flexao:{done:Array.from({length:n},(_,i)=>'F'+String(i+1).padStart(2,'0'))}});
 const textButton=(r,t)=>{if(!r)throw new Error('Missing container for '+t);return [...r.querySelectorAll('button')].find(n=>n.textContent===t)};
 const click=(r,t)=>{const button=textButton(r,t);if(!button)throw new Error('Missing button '+t);button.click()};
 const zone=()=>document.querySelector('.cd-zone');
 const mark=()=>map.querySelector('.cd-mark');
 const delay=()=>new Promise(ok=>setTimeout(ok,75));
 localStorage.setItem(a,initial);localStorage.setItem(b,initial);localStorage.setItem(e,flex(9));
 C.mountMap(map,'classic',true);C.mountCollection(collection,true);
 checks.fourCards=collection.querySelectorAll('.cd-card').length===4;
 checks.progress=collection.querySelector('progress[aria-label="Progresso dos resgates"]').value===1;
 checks.mapLocked=textButton(zone(),'Seguir pegadas').disabled===true;
 const originalZone=zone();
 localStorage.setItem(e,flex(27));C.mountMap(map,'classic',true);C.mountCollection(collection,true);await delay();
 checks.mapUpdated=zone()===originalZone&&textButton(zone(),'Seguir pegadas').disabled===false;
 checks.marker=mark().hidden===false&&mark().getAttribute('aria-label')==='Investigar pegadas no mapa';
 textButton(zone(),'Seguir pegadas').click();
 let dlg=document.querySelector('dialog[open]');
 checks.mapDialog=!!dlg&&dlg.getAttribute('aria-label')==='Os Guardiões da Torre';
 const staleOptions=[...dlg.querySelectorAll('.cd71-options button')];
 activePlayer={id:'fixtureB'};
 for(const option of staleOptions)option.click();
 await delay();
 checks.staleMapAnswer=!dlg.open&&localStorage.getItem(a)===initial&&localStorage.getItem(b)===initial;
 C.mountMap(map,'classic',true);await delay();
 checks.mapRemount=zone()!==originalZone&&document.querySelectorAll('.cd-zone').length===1&&textButton(zone(),'Seguir pegadas').disabled;
 activePlayer={id:'fixtureA'};C.mountMap(map,'classic',true);C.mountCollection(collection,true);
 const old=collection.querySelector('.cd-collection'),oldSelect=textButton(old,'Retirar da equipe'),oldPet=textButton(old,'Fazer carinho');
 textButton(old,'Investigar pista').click();dlg=document.querySelector('dialog[open]');
 checks.collectionDialog=!!dlg;
 activePlayer={id:'fixtureB'};C.mountCollection(collection,true);await delay();
 checks.collectionCloses=!dlg.open&&!old.isConnected&&collection.querySelector('.cd-collection')!==old;
 oldSelect.click();oldPet.click();
 checks.staleControls=localStorage.getItem(a)===initial&&localStorage.getItem(b)===initial;
 textButton(collection,'Retirar da equipe').click();
 checks.profileOnly=localStorage.getItem(a)===initial&&JSON.parse(localStorage.getItem(b)).active===null;
 const memories=()=>collection.querySelector('.cd-memories');
 memories().open=true;
 checks.memoryVisible=memories().querySelectorAll('.cd-memory-card').length===1;
 const yard=collection.querySelector('.cd-yard');yard.open=true;checks.yardBackdrop=!!yard.querySelector('.cd-yard-backdrop svg')&&yard.scrollWidth<=yard.clientWidth+2;
 checks.memoryFits=memories().scrollWidth<=memories().clientWidth+2;
 const originalB=localStorage.getItem(b);
 click(memories(),'Iniciar investigação');dlg=document.querySelector('dialog[open]');
 const lab=()=>dlg.querySelector('.cd-lab-mini');
 checks.comicVisible=!!dlg.querySelector('.cd-comic-art svg')&&!!dlg.querySelector('.cd-comic-dog')&&dlg.querySelector('.cd-comic').scrollWidth<=dlg.querySelector('.cd-comic').clientWidth+2;
 const move=v=>{const input=lab().querySelector('input[type=range]');input.value=String(v);input.dispatchEvent(new Event('input',{bubbles:true}));};
 checks.labVisible=!!lab().querySelector('svg')&&lab().scrollWidth<=lab().clientWidth+2&&!!lab().querySelector('input[aria-label]');
 click(lab(),'Verificar modelo');
 checks.labWrong=localStorage.getItem(b)===originalB&&!textButton(dlg,'Continuar investigação');
 dlg.querySelector('.cd-lab-alternatives').open=true;
 textButton(dlg,'A = 80 N; B = 0 N').click();
 checks.memoryWrong=localStorage.getItem(b)===originalB&&!textButton(dlg,'Continuar investigação');
 move(2);checks.labExact=lab().querySelector('.cd-lab-result').textContent==='Rₐ = 40 N · Rᵦ = 40 N · Soma = 80 N';
 click(lab(),'Verificar modelo');click(dlg,'Continuar investigação');
 checks.comicNext=dlg.querySelector('.cd-comic figcaption').textContent.includes('duas extremidades');
 move(0);checks.labMove=lab().querySelector('.cd-lab-result').textContent==='Rₐ = 80 N · Rᵦ = 0 N · Soma = 80 N';
 click(lab(),'Verificar modelo');
 const savedB=localStorage.getItem(b);
 checks.memorySaved=JSON.parse(savedB).memories.length===1&&JSON.parse(savedB).memories[0]==='pipoca'&&localStorage.getItem(a)===initial;
 click(dlg,'Guardar lembrança');checks.comicEnd=!!dlg.querySelector('.cd-comic-quote')&&dlg.querySelector('.cd-comic figcaption').textContent.includes('ponto de encontro');click(dlg,'Voltar às memórias');await delay();
 checks.memoryPanelRetained=memories().open&&document.activeElement===memories().querySelector('summary');
 click(memories(),'Rever memória');dlg=document.querySelector('dialog[open]');click(dlg,'Voltar às memórias');await delay();
 checks.memoryReplay=localStorage.getItem(b)===savedB;
 activePlayer={id:'fixtureA'};C.mountCollection(collection,true);memories().open=true;
 click(memories(),'Iniciar investigação');dlg=document.querySelector('dialog[open]');
 const oldMemoryChoice=textButton(dlg,'A = 40 N; B = 40 N');
 activePlayer={id:'fixtureB'};C.mountCollection(collection,true);await delay();oldMemoryChoice.click();
 checks.memoryStale=!dlg.open&&localStorage.getItem(a)===initial&&localStorage.getItem(b)===savedB&&!memories().open;
 map.remove();await delay();
 checks.mapDisposal=document.querySelectorAll('.cd-zone').length===0;
 document.getElementById('test-result').textContent=(Object.values(checks).every(Boolean)?'GUARDIANS_PASS ':'GUARDIANS_FAIL ')+JSON.stringify({width:innerWidth,checks});
})().catch(e=>document.getElementById('test-result').textContent='GUARDIANS_ERROR '+e.name+': '+e.message+' '+(e.stack||'').split('\n').slice(0,3).join(' '));
</script></body></html>'''


def parse(document, width):
    match = re.search(r'<pre id="result">(.*?)</pre>', document, re.S)
    if not match:
        raise ValueError("Missing fixture result")
    value = html.unescape(match.group(1))
    if not value.startswith("GUARDIANS_PASS "):
        raise ValueError("Guardian fixture did not pass: " + value[:500])
    data = json.loads(value.split(" ", 1)[1])
    if data["width"] != width or set(data["checks"]) != CHECKS or not all(v is True for v in data["checks"].values()):
        raise ValueError("Incorrect viewport or incomplete criteria")
    return data


def prepare(root, dest):
    candidate = (root / "index.html").read_text()
    marker = '<script id="strux-campus-dogs">'
    if candidate.count(marker) != 1:
        raise ValueError("Expected exactly one guardian script")
    start = candidate.index(marker)
    end = candidate.index("</script>", start) + len("</script>")
    source = candidate[start:end]
    if re.search(r'https?://(?!www\.w3\.org/2000/svg)', source):
        raise ValueError("Unexpected network reference in guardian source")
    dest.mkdir(parents=True, exist_ok=True)
    (dest / "fixture.html").write_text(BODY + source + LOGIC)
    for width in WIDTHS:
        (dest / f"wrapper-{width}.html").write_text(f'''<!doctype html><html><body style="margin:0"><iframe id="frame" src="fixture.html" width="{width}" height="1400" style="border:0"></iframe><pre id="result">PENDING</pre><script>const f=document.getElementById("frame");f.addEventListener("load",()=>{{const check=()=>{{const t=f.contentDocument.getElementById("test-result").textContent;if(t==="PENDING")setTimeout(check,50);else document.getElementById("result").textContent=t}};check()}})</script></body></html>''')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--root", type=Path, default=Path("."))
    p.add_argument("--expected-sha256", required=True)
    p.add_argument("--chrome")
    p.add_argument("--prepare-only", type=Path)
    args = p.parse_args()
    sha = hashlib.sha256((args.root / "index.html").read_bytes()).hexdigest()
    if sha != args.expected_sha256:
        raise SystemExit("Candidate SHA-256 differs: " + sha)
    print("Guardian candidate SHA-256:", sha, flush=True)
    if args.prepare_only:
        prepare(args.root, args.prepare_only)
        print("Four offline fixtures prepared; browser NOT run")
        return
    chrome = args.chrome or next((p for n in ("google-chrome", "chromium", "chromium-browser") if (p := shutil.which(n))), None)
    if not chrome:
        raise SystemExit("Chromium executable missing; browser NOT run")
    subprocess.run([chrome, "--version"], check=True, timeout=10)
    with tempfile.TemporaryDirectory(prefix="strux-guardians-") as tmp:
        dest = Path(tmp)
        prepare(args.root, dest)
        for width in WIDTHS:
            result = subprocess.run([chrome, "--headless", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--allow-file-access-from-files", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--no-first-run", "--disable-default-apps", "--host-resolver-rules=MAP * ~NOTFOUND", "--window-size=1400,1700", "--force-device-scale-factor=1", "--virtual-time-budget=4000", "--dump-dom", f"--user-data-dir={dest/f'profile-{width}'}", (dest / f"wrapper-{width}.html").as_uri()], capture_output=True, text=True, timeout=40, check=True)
            print(json.dumps(parse(result.stdout, width), ensure_ascii=False), flush=True)
        print("Chromium guardian criteria passed:", len(CHECKS) * len(WIDTHS))


if __name__ == "__main__":
    main()
