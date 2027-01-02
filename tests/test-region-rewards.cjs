'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||process.argv[2]||'index.html','utf8');
function renderer(completed=[],claimed=[],investigating=false){
 const initial=html.indexOf('function map(){const path=regions.map');
 const helper=html.lastIndexOf('function regionRewards(){',initial);
 const start=helper>=0?helper:initial,end=html.indexOf('\nfunction modes(){',initial);
 assert.ok(start>=0&&end>initial,'map renderer found');
 const regions=Object.freeze([{name:'Vila & ponte',x:11,y:10},{name:'Forja de "Axel"',x:21,y:20},{name:'Torre sintética',x:31,y:30},{name:'Vale sintético',x:41,y:40}].map(Object.freeze));
 const state=Object.freeze({regions:Object.freeze(completed.slice()),chests:Object.freeze(claimed.slice())});
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ctx={state,regions,esc,ico:()=>'<svg aria-hidden="true"></svg>',button:(label,action)=>`<button data-action="${action}">${label}</button>`,secretReady:()=>true,Exploration:{Environment:{active:()=>investigating,nodeDisabled:(m,i)=>investigating&&i===2,nodeAction:(m,i,a)=>a,label:()=> 'Sinal',toolbar:()=>'<aside>Barra de investigação</aside>'},entry:()=>'<aside>Entrada</aside>'}};
 return vm.runInNewContext(html.slice(start,end)+'\nmap()',ctx);
}
function rewards(markup){const anchor=markup.indexOf('Baús de conquista');if(anchor<0)return '';return markup.slice(markup.lastIndexOf('<details',anchor))}
function occurrences(h,rx){return [...h.matchAll(rx)].length}
test('no rewards until a region is completed',()=>assert.equal(rewards(renderer()),''));
test('only previously completed, unclaimed regions may be opened, original action IDs preserved',()=>{
 const h=renderer([0,2],[0]);
 assert.equal(occurrences(h,/data-action="chest:2"/g),1);
 assert.equal(occurrences(h,/data-action="chest:[013]"/g),0);
 assert.match(h,/data-action="region:0"/);assert.match(h,/data-action="secret"/);
});
test('reward summary distinguishes zero and one; history remains collapsed',()=>{
 const one=rewards(renderer([0,1],[0])),all=rewards(renderer([0,1],[0,1]));
 assert.match(one,/1 disponível<\/span>/);assert.match(all,/Nenhum disponível<\/span>/);
 assert.match(one,/<details class="v407-reward-history"><summary>1 baú resgatado<\/summary>/);
 assert.match(all,/<summary>2 baús resgatados<\/summary>/);
 assert.doesNotMatch(all,/data-action="chest:/);
});
test('available compact rows precede collapsed claimed history; no repetitive old cards',()=>{
 const h=rewards(renderer([0,1,2],[0,2]));
 assert.match(h,/<ul class="v407-reward-list" aria-label="Baús disponíveis">/);
 assert.ok(h.indexOf('data-action="chest:1"')<h.indexOf('v407-reward-history'));
 assert.doesNotMatch(h,/Baú de conquista disponível|class="sx-card"/);
 assert.equal(occurrences(h,/<li class="v407-reward-row">/g),1);
 assert.equal(occurrences(h,/aria-hidden="true">✓<\/span>/g),2);
});
test('available buttons identify their regions; quote and ampersand escaping preserved',()=>{
 const h=rewards(renderer([0,1],[]));
 assert.match(h,/aria-label="Abrir baú de Vila &amp; ponte"/);
 assert.match(h,/aria-label="Abrir baú de Forja de &quot;Axel&quot;"/);
 assert.doesNotMatch(h,/Forja de "Axel"/);
});
test('responsive styles stay scoped, touch target and focus remain explicit',()=>{
 assert.ok(/#sx24\[data-view=map\] \.v407-reward-row button,#sx24\[data-view=map\] \.v407-reward-history>summary\{min-height:44px/.test(html),'minimum target');
 assert.ok(/@media\(max-width:480px\)\{#sx24\[data-view=map\] \.v407-reward-row\{grid-template-columns:28px minmax\(0,1fr\)\}/.test(html),'responsive grid');
 assert.ok(/\.v407-rewards :is\(button,summary\):focus-visible[^\n]*outline:2px solid/.test(html),'focus marker');
});
test('map investigation retains existing toolbar, entry and region locks',()=>{
 const h=renderer([0,1],[1],true);
 assert.match(h,/Barra de investigação/);assert.match(h,/Entrada/);
 assert.match(h,/data-action="region:2" disabled/);
 assert.match(h,/data-action="chest:0"/);
});
if(process.env.STRUX_REWARD_FIXTURE){
 const marker='/* BL-014: compact conquest reward cards';
 const start=html.indexOf(marker),end=html.indexOf('#sx24[data-view^=flex]',start);
 assert.ok(start>=0&&end>start);
 const css=html.slice(start,end);
 assert.ok(!/https?:\/\/|@import|url\(/i.test(css));
 const fragment=rewards(renderer([0,1,2],[0]));
 const width=Number(process.env.STRUX_UI_WIDTH||360);
 assert.ok([320,360,768,1200].includes(width));
 fs.writeFileSync(process.env.STRUX_REWARD_FIXTURE,`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><style>body{margin:0;background:#171d18;font:16px system-ui;color:#eff3ed}#sx24{box-sizing:border-box;width:100%;padding:16px;min-width:0}*{box-sizing:border-box}button{font:inherit;border:1px solid #799477;color:#eff3ed;background:#31413c;border-radius:6px}details{max-width:100%}summary{cursor:pointer}${css}</style><main id="sx24" data-view="map">${fragment}</main><pre id="test-result">PENDING</pre><script>
 const d=document.querySelector('.v407-rewards'),history=d.querySelector('.v407-reward-history'),labels=[...d.querySelectorAll('.v407-reward-row button')],checks={};
 checks.collapsed=!d.open&&!history.open;d.querySelector('summary').click();
 checks.mainOpen=d.open&&!history.open;
 checks.targets=[d.querySelector('summary'),history.querySelector('summary'),...labels].every(x=>x.getBoundingClientRect().height>=44);
 checks.count=labels.length===2&&d.querySelector('.v407-reward-count').textContent==='2 disponíveis';
 checks.actions=labels.map(x=>x.dataset.action).join(',')==='chest:1,chest:2'&&labels.every(x=>x.getAttribute('aria-label').startsWith('Abrir baú de '));
 checks.grid=[...d.querySelectorAll('.v407-reward-row')].every(x=>{const a=x.getBoundingClientRect(),b=x.querySelector('button').getBoundingClientRect();return b.left>=a.left&&b.right<=a.right&&b.bottom<=a.bottom&&b.top>=a.top});
 checks.overflow=document.documentElement.scrollWidth<=innerWidth;
 history.querySelector('summary').click();checks.history=history.open&&history.querySelectorAll('li').length===1;
 document.getElementById('test-result').textContent=(innerWidth===${width}&&Object.values(checks).every(Boolean)?'STRUX_REWARDS_PASS ':'STRUX_REWARDS_FAIL ')+JSON.stringify({width:innerWidth,checks})
 </script></html>`);
}
