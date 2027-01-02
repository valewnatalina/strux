// Execute actual Flexao UI renderers in a deterministic, synthetic environment.
// This is not a browser, not a physics test and does not access account data.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync('index.html','utf8');
function extract(name){const marker=' function '+name+'(';const start=source.indexOf(marker,source.indexOf('const Flexao=(()=>{'));assert.ok(start>=0,name);const end=source.indexOf('\n',start);return source.slice(start,end)}
const names=['Fundamentos','Reações','Cortante','Momento','Tensões','Seção','Deformação','Linha elástica','Material','Projeto','Compatibilidade','Travessia'];
const Q=names.flatMap((n,i)=>Array.from({length:i<6?8:7},(_,j)=>({id:'F'+i+'-'+j,phase:i,title:n+' '+j})));
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function harness({mobile=false,investigating=false,completed=0,partial=0,attempts={},page=0,filter='errors',screen='flexreview'}={}){
  const done=Q.filter(q=>q.phase<completed).map(q=>q.id);done.push(...Q.filter(q=>q.phase===completed).slice(0,partial).map(q=>q.id));
  const state={done,attempts},calls=[];
  const c={Config:{names,stories:names},Q,s:()=>state,phaseProgress:i=>({total:Q.filter(q=>q.phase===i).length,done:Q.filter(q=>q.phase===i&&done.includes(q.id)).length}),phaseCount:i=>Q.filter(q=>q.phase===i).length,
    GameState:{unlocked:(_,i)=>i<=completed},Exploration:{Environment:{active:()=>investigating,nodeDisabled:(_,i)=>investigating&&i%2!==0,nodeAction:(_,i,a)=>investigating?(i%2===0?'envscene:f'+i:'envnoop'):a,label:(_,i,a)=>investigating?(i%2===0?'Investigar':'Sem sinal'):a,toolbar:()=>'<nav>MODE</nav>'},entry:()=>'<span>DISCOVERY</span>'},
    D:{getElementById:()=>({textContent:'TESTART'})},esc,matchMedia:()=>({matches:mobile}),button:(l,a,cls='')=>'<button data-action="'+a+'" class="'+cls+'">'+l+'</button>',bojiDossier:()=>'<aside>BOJ</aside>',
    selected:null,feedback:null,practice:null,reviewPage:page,reviewFilter:filter,clamp:(x,a,b)=>Math.max(a,Math.min(b,x)),phase:Math.min(completed,11),MissionNarrative:{flexObjective:()=> 'Objetivo'},battle:()=>'<aside>BATTLE</aside>',regionSummary:()=>'<div>SUMMARY</div>',screen,go:x=>calls.push(x)};
  vm.createContext(c);
  const code=['mapRegion','nextMapRegion','bridgeMap','mapRoute','phaseState','home','reviewItems','reviewPages','review','phaseView','questionStatus'].map(extract).join('\n');
  const actionStart=source.indexOf("if(a==='flexpage'&&['prev','next'].includes(id))");
  const actionEnd=source.indexOf("if(a==='flexatlas')",actionStart);
  assert.ok(actionStart>=0&&actionEnd>actionStart);
  vm.runInContext(code+'\nfunction pageAction(a,id){'+source.slice(actionStart,actionEnd)+'}',c);
  return {c,state,calls};
}
const count=(str,re)=>(str.match(re)||[]).length;
test('map contains all 12 canonical region actions; locked nodes remain disabled',()=>{
  const {c}=harness();const html=c.bridgeMap();assert.equal(count(html,/class="v90-node /g),12);assert.equal(count(html,/ disabled aria-label=/g),11);
  assert.equal(count(html,/data-next="true"/g),1);assert.match(html,/data-action="flexphase:0"[^>]+data-next="true"/);
  assert.match(html,/aria-label="Etapa 1: Fundamentos · Disponível · 0\/8 · Próxima missão"/);
  assert.match(html,/data:image\/webp;base64,TESTART/);assert.match(html,/Mapa ilustrado rolável/);
});
test('completion and next mission markers are distinct and derived from progress',()=>{
  const {c}=harness({completed:3,partial:2});const html=c.bridgeMap();assert.equal(count(html,/data-region-state="done"/g),3);
  assert.match(html,/data-action="flexphase:3"[^>]+data-next="true"/);assert.match(html,/Momento · Disponível · 2\/8/);
  assert.equal(count(html,/ disabled aria-label=/g),8);
});
test('map and route agree on all mission statuses and actions',()=>{
  const {c}=harness({completed:4,partial:1});const map=c.bridgeMap(),route=c.mapRoute(false);
  for(let i=0;i<12;i++){const r=c.mapRegion(i);for(const html of [map,route]){
    assert.ok(html.includes('data-action="'+r.action+'"'));assert.ok(html.includes('data-region-state="'+r.kind+'"'));
  }}assert.equal(count(route,/data-region-state="done"/g),4);assert.equal(count(route,/data-next="true"/g),1);
});
test('mobile route is open, desktop route is compact; investigation opens both controls',()=>{
  assert.match(harness({mobile:true}).c.mapRoute(false),/v360-route" open>/);
  assert.doesNotMatch(harness().c.mapRoute(false),/v360-route" open>/);
  const html=harness({investigating:true}).c.home();assert.match(html,/v360-route" open>/);assert.match(html,/<details open><summary>Investigação opcional/);
  assert.match(html,/data-action="envmode:flexao-mission"/);assert.doesNotMatch(html,/Continuar jornada/);
});
test('investigation preserves region locks and distinguishes signals without a campaign marker',()=>{
  const {c}=harness({investigating:true,completed:4});const html=c.bridgeMap();
  assert.equal(count(html,/data-next="true"/g),0);assert.equal(count(html,/data-region-state="investigate"/g),3);
  assert.match(html,/data-action="envnoop"[^>]+disabled/);assert.match(html,/Bloqueada · Investigar/);
  assert.match(html,/Sinal disponível/);
});
test('completed campaign does not suggest a nonexistent next mission',()=>{
  const {c}=harness({completed:12});assert.equal(c.nextMapRegion(),-1);
  assert.equal(count(c.bridgeMap(),/data-region-state="done"/g),12);
  assert.doesNotMatch(c.bridgeMap(),/data-next="true"/);
  assert.match(c.home(),/Revisitar regiões/);
});
test('home retains Boj, investigation and study; mission CTA is accessible before map',()=>{
  const html=harness({completed:2}).c.home();
  assert.match(html,/data-action="flexphase:2"/);assert.match(html,/Estudar/);assert.match(html,/BOJ/);assert.match(html,/DISCOVERY/);
  assert.ok(html.indexOf('Continuar jornada')<html.indexOf('v360-map-panel'));
});
test('empty review has one page and both pagination controls disabled',()=>{
  const {c}=harness();const html=c.review();
  assert.match(html,/flexpage:prev" disabled/);assert.match(html,/flexpage:next" disabled/);assert.match(html,/Nenhuma questão/);
});
test('review pages clamp boundaries and avoid unnecessary rerenders',()=>{
  const attempts=Object.fromEntries(Q.slice(0,17).map(q=>[q.id,{n:2,ok:1}]));const {c,calls}=harness({attempts,page:99,completed:12});
  let html=c.review();assert.equal(c.reviewPage,2);assert.match(html,/flexpage:next" disabled/);c.pageAction('flexpage','next');assert.deepEqual(calls,[]);
  c.pageAction('flexpage','prev');assert.equal(c.reviewPage,1);assert.deepEqual(calls,['flexreview']);
  html=c.review();assert.doesNotMatch(html,/flexpage:(prev|next)" disabled/);
  c.pageAction('flexpage','prev');c.pageAction('flexpage','prev');assert.equal(c.reviewPage,0);assert.equal(calls.length,2);
});
test('review still respects locks and errors filter',()=>{
  const attempts={[Q[0].id]:{n:1,ok:1},[Q[1].id]:{n:2,ok:1},[Q[9].id]:{n:1,ok:0}};
  const {c}=harness({attempts});assert.equal(c.reviewItems().length,2);assert.match(c.review(),/Região bloqueada/);
  c.reviewFilter='all';assert.equal(c.reviewItems().length,3);
});
test('primary region CTA moves before battle without deleting question list',()=>{
  const {c}=harness({completed:0,partial:2});const html=c.phaseView();assert.match(html,/data-action="flexq:F0-2"/);
  assert.ok(html.indexOf('Continuar região')<html.indexOf('BATTLE'));assert.match(html,/Progresso da região/);
  assert.equal(count(html,/class="v80-list"/g),1);assert.match(html,/A próxima região é liberada com todos os 8 acertos distintos/);
});
test('completed region has no continue CTA but retains battle and list',()=>{
  const {c}=harness({completed:1});c.phase=0;const html=c.phaseView();
  assert.doesNotMatch(html,/Continuar região/);assert.match(html,/BATTLE/);assert.match(html,/v80-list/);
});
test('CSS scopes responsive and semantic changes to Flexao; 44px targets and scroll',()=>{
  const css=source.match(/<style id="strux-flex-map-navigation">([\s\S]*?)<\/style>/)[1];
  assert.match(css,/min-width:640px/);assert.match(css,/overflow-x:auto/);assert.match(css,/width:44px!important;height:44px!important/);
  assert.match(css,/focus-visible/);assert.match(css,/data-view\^=flex/);assert.match(css,/v350-boji-boss/);
});
// Render isolated markup for optional real browser layout smoke, using all actual stylesheet rules.
if(process.env.STRUX_UI_FIXTURE){
  const mobile=Number(process.env.STRUX_UI_WIDTH||360)<=700;
  const {c}=harness({completed:3,mobile});
  const styles=[...source.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map(m=>m[0]).join('\n');
  // use the original map image, not the synthetic stub
  const art=source.match(/<script[^>]+id="v340-flex-map"[^>]*>([\s\S]*?)<\/script>/)[1].trim();
  const html=c.bridgeMap().replace('TESTART',art)+c.mapRoute(false);
  const body='<div id="sx24" data-view="flexao" style="position:relative;display:block;width:100%;max-width:none;margin:0;padding:12px;box-sizing:border-box"><div style="width:100%;min-width:0">'+html+'</div></div>';
  fs.writeFileSync(process.env.STRUX_UI_FIXTURE,'<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'<style>body{margin:0;display:block;padding:0;overflow-x:auto}html,body{width:100%;min-width:0}</style></head><body>'+body+'<pre id="test-result">PENDING</pre><script>window.addEventListener("load",()=>{const q=s=>document.querySelector(s),p=[...document.querySelectorAll(".v90-node")],box=q(".v360-map-scroll"),map=q(".v340-painted-map"),r=map.getBoundingClientRect(),b=box.getBoundingClientRect(),sizes=p.map(n=>n.getBoundingClientRect()),overlap=sizes.some((a,i)=>sizes.some((z,j)=>i<j&&a.left<z.right-1&&a.right>z.left+1&&a.top<z.bottom-1&&a.bottom>z.top+1));const checks={count:p.length===12,target:sizes.every(a=>a.width>=43.5&&a.height>=43.5),noOverlap:!overlap,contained:sizes.every(a=>a.left>=r.left-1&&a.right<=r.right+1&&a.top>=r.top-1&&a.bottom<=r.bottom+1),art:q(".v340-map-art").naturalWidth>0,center:Math.abs((b.left+b.right)/2-(box.parentElement.getBoundingClientRect().left+box.parentElement.getBoundingClientRect().right)/2)<3,overflow:document.documentElement.scrollWidth<=innerWidth+2,scroll:innerWidth>=700||box.scrollWidth>box.clientWidth,route:q(".v360-route").open===(innerWidth<=700)};const parent=box.parentElement.parentElement.getBoundingClientRect(),root=q("#sx24").getBoundingClientRect();document.getElementById("test-result").textContent=(Object.values(checks).every(Boolean)?"STRUX_LAYOUT_PASS":"STRUX_LAYOUT_FAIL")+" "+JSON.stringify({checks,viewport:innerWidth,box:{left:b.left,right:b.right,width:b.width},parent:{left:parent.left,right:parent.right,width:parent.width},root:{left:root.left,right:root.right,width:root.width},bodyWidth:document.body.clientWidth,documentWidth:document.documentElement.clientWidth})})</script></body></html>');
}
