'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('function struxCoverAccountMenu(){'),end=html.indexOf('// Eri V16:',start);
assert.ok(start>=0&&end>start);
const code=html.slice(start,end);
test('cover script parses and retains original account actions and catalog',()=>{
 new vm.Script(code);
 for(const key of ['expansion','profile','supreme','settings','feedback','admin','exit'])assert.match(code,new RegExp("\\['"+key+"'"));
 for(const key of ['5','7','calculo','flexao'])assert.match(code,new RegExp("id:'"+key+"'"));
 assert.match(code,/parent\.__struxCoverAction\?\.\(action\)/);
});
test('scope and native action preservation',()=>{
 assert.match(code,/head\.querySelector\(':scope > '\+selector\)/);
 assert.match(code,/slot\.replaceWith\(b\)/);
 assert.match(code,/panel\.append\(b\)/);
 assert.match(code,/if\(!cover\|\|!state\)\{restore\(head\);nav\?\.remove\(\);return\}/);
 assert.doesNotMatch(code,/\.cloneNode\(/);
});
test('responsive header is scoped to cover, flow layout, target size and hidden controls',()=>{
 assert.match(code,/#campaignHub#campaignHub\[data-view=cover\] \.hub-head\.v382-cover-head/);
 assert.match(code,/grid-template-columns:repeat\(4,minmax\(0,1fr\)\)/);
 assert.match(code,/@media\(max-width:560px\)/);
 assert.match(code,/min-height:44px!important/);
 assert.match(code,/\.v59-more-panel\[hidden\]\{display:none!important\}/);
});
test('admin gate and busy state preserved',()=>{
 assert.match(code,/a\[0\]!=='admin'\|\|state\.admin/);
 assert.match(code,/b\.disabled=!!state\.busy/);
});
// Chromium virtual-time can defer animation frames; flush the actual sync method explicitly in the fixture.
// Production still uses the original requestAnimationFrame scheduling.
if(process.env.STRUX_COVER_FIXTURE){
 const fixture='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font:16px system-ui;color:#eee;background:#17211c}#campaignHub{box-sizing:border-box;width:100%;max-width:1260px;margin:auto;padding:10px}button{font:inherit;cursor:pointer}header{box-sizing:border-box}.brand{font-weight:bold}.logo{width:40px;height:40px;background:#6b9255;border-radius:12px}.rpg-cover-routes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.rpg-cover-routes article{min-width:0}#result{white-space:pre-wrap}</style></head><body><main id="campaignHub" data-view="cover"><header class="hub-head"><button type="button" class="cover-music-toggle" aria-label="Som">♫</button><span class="logo"></span><span class="brand">STRUX</span><span class="grow"></span><button id="coverMission">Instruções</button><button id="strux-origin-open">Como surgiu</button><button class="ach-launch">Conquistas</button></header><div class="rpg-cover-main"><div class="comic-route-heading"><span></span><h2></h2><small></small></div><section class="rpg-cover-routes"><article data-realm="5"><div class="cover-symbol"></div><div></div><button>Jogar</button></article><article data-realm="7"><div class="cover-symbol"></div><div></div><button>Jogar</button></article><article data-realm="calculo"><div class="cover-symbol"></div><div></div><button>Jogar</button></article></section></div></main><pre id="result">PENDING</pre><script>'+
 'const hub=document.getElementById("campaignHub"),head=hub.querySelector("header"),original=[...head.querySelectorAll("#coverMission,#strux-origin-open,.ach-launch")],log=[];let state={admin:false,busy:false};parent.__struxCoverState=()=>state;parent.__struxCoverAction=a=>log.push(a);original.forEach(b=>b.addEventListener("click",()=>log.push(b.id||"ach")));head.querySelector(".cover-music-toggle").onclick=()=>log.push("sound");'+
 code.replace('window.__struxRefreshAccountMenu=UI.schedule;UI.sync();','window.__struxRefreshAccountMenu=UI.sync;UI.sync();')+';struxCoverAccountMenu();const wait=()=>new Promise(r=>setTimeout(r,70));const q=s=>head.querySelector(s),all=s=>[...head.querySelectorAll(s)];const rect=n=>n.getBoundingClientRect();const overlap=rs=>rs.some((a,i)=>rs.some((b,j)=>i<j&&a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1));const fits=ns=>ns.every(n=>{const r=rect(n),h=rect(head);return r.left>=h.left-1&&r.right<=h.right+1&&r.top>=h.top-1&&r.bottom<=h.bottom+1});(async()=>{await wait();const nav=q(".v382-cover-nav"),toggle=q(".v59-more-toggle"),panel=q(".v59-more-panel"),primary=q(".v59-primary"),sound=q(".cover-music-toggle");const top=[sound,...all(".v59-primary button")],checks={oneNav:all(".v382-cover-nav").length===1,primaryOrder:[...primary.children].map(b=>b.dataset.struxAccountAction||"menu").join(",")==="expansion,profile,supreme,menu",originalNodes:original.every(b=>panel.contains(b)),closed:panel.hidden&&toggle.getAttribute("aria-expanded")==="false",adminHidden:!q("[data-strux-account-action=admin]"),targets:top.every(n=>rect(n).width>=43.5&&rect(n).height>=43.5),noOverlap:!overlap(top.map(rect)),contained:fits(top),noOverflow:document.documentElement.scrollWidth<=innerWidth+1,columns:getComputedStyle(primary).gridTemplateColumns.split(" ").length===(innerWidth<=560?2:4),fourChapters:hub.querySelectorAll(".rpg-cover-routes>article").length===4};sound.click();q("[data-strux-account-action=profile]").click();toggle.click();const openButtons=all(".v59-more-panel button").filter(b=>!b.hidden);checks.open= !panel.hidden&&toggle.getAttribute("aria-expanded")==="true"&&fits(openButtons)&&!overlap(openButtons.map(rect));original[0].click();checks.legacyClick=log.includes("coverMission")&&panel.hidden;toggle.click();original[1].focus();original[1].dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",bubbles:true}));checks.escape=panel.hidden&&document.activeElement===toggle;toggle.click();hub.querySelector(".comic-route-heading").dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));checks.outside=panel.hidden;checks.originalHandlers=log.includes("sound")&&log.includes("profile");state={admin:true,busy:true};window.__struxRefreshAccountMenu();await wait();checks.adminBusy=!!q("[data-strux-account-action=admin]")&&all("[data-strux-account-action]").every(b=>b.disabled);state={admin:false,busy:false};window.__struxRefreshAccountMenu();await wait();checks.adminRevoked=!q("[data-strux-account-action=admin]")&&all("[data-strux-account-action]").every(b=>!b.disabled);hub.dataset.view="profile";window.__struxRefreshAccountMenu();await wait();checks.restore=original.every(b=>b.parentElement===head&&!b.classList.contains("v382-legacy-action"))&&!q(".v59-cover-nav");hub.dataset.view="cover";window.__struxRefreshAccountMenu();await wait();checks.reentry=all(".v59-cover-nav").length===1&&original.every(b=>q(".v59-more-panel").contains(b))&&all(".v59-primary button").length===4;state=null;window.__struxRefreshAccountMenu();await wait();checks.logout=!q(".v59-cover-nav")&&original.every(b=>b.parentElement===head);document.getElementById("result").textContent=(Object.values(checks).every(Boolean)?"COVER_PASS":"COVER_FAIL")+" "+JSON.stringify({checks,width:innerWidth})})().catch(e=>document.getElementById("result").textContent="COVER_FAIL "+e.stack);</script></body></html>';
 fs.writeFileSync(process.env.STRUX_COVER_FIXTURE,fixture);
}
