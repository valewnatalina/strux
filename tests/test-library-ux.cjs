'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||process.argv[2]||'index.html','utf8');
function library(source){
 const marker='function struxV190Library(){';
 const start=source.indexOf(marker),end=source.indexOf('</script>',start);
 assert.ok(start>=0&&end>start,'library script present');
 return source.slice(start,end);
}
const lib=library(html);
test('Flexão uses red-family diagram and overrides legacy green palette',()=>{
 assert.match(lib,/flex:\['Flexão','#ee8c95'\]/);
 assert.ok(lib.includes('#v190Library#v190Library[data-v280-group=flex]{--v280-paper:#fff9f8'));
 assert.ok(lib.includes('--v280-accent:#a52c3c'));
});
test('keyboard focus has visible theme-specific ring',()=>{
 assert.ok(lib.includes('#v190Library#v190Library :is(summary,button,input):focus-visible'));
 assert.ok(lib.includes('outline:3px solid var(--v190-focus,#b9ef73)'));
 assert.ok(lib.includes('#v190Library#v190Library[data-v280-group=flex]{--v190-focus:#842538}'));
});
test('close and disclosure controls have usable target sizes',()=>{
 assert.ok(lib.includes('[data-v190-close]{min-width:44px;flex-shrink:0}'));
 assert.ok(lib.includes('summary{cursor:pointer;min-height:44px'));
});
test('compact screen prevents sticky header from obscuring content',()=>{
 assert.ok(lib.includes('@media(max-width:380px){#v190Library header{position:static}'));
 assert.ok(lib.includes('.v190-results{grid-template-columns:minmax(0,1fr)}'));
});
test('simulation outputs have associated names',()=>{
 for(const n of [1,2]){
  assert.ok(lib.includes('id="v190ResultLabel'+n+'"'));
  assert.ok(lib.includes('aria-labelledby="v190ResultLabel'+n+'"'));
 }
});
test('dialog starts at top with focus on close and restores previous trigger',()=>{
 assert.ok(lib.includes("modal.scrollTop=0;modal.querySelector('[data-v190-close]').focus({preventScroll:true})"));
 assert.ok(lib.includes('if(previous?.isConnected)previous.focus({preventScroll:true});previous=null'));
});
if(process.env.STRUX_BASE_HTML){
 const base=library(fs.readFileSync(process.env.STRUX_BASE_HTML,'utf8'));
 const data=s=>s.slice(s.indexOf('const entries='),s.indexOf('const style='));
 test('reference entries and physics are byte-identical to base',()=>assert.equal(data(lib),data(base)));
}

if(process.env.STRUX_LIBRARY_FIXTURE){
 const script=`
 const checks={},out=document.getElementById('result');
 const btn=document.getElementById('flex'),other=document.getElementById('ax');
 const close=()=>document.querySelector('[data-v190-close]');
 const library=()=>document.getElementById('v190Library');
 async function closeDialog(){const d=library();await new Promise(r=>{d.addEventListener('close',r,{once:true});close().click()})}
 async function run(){
  btn.focus();btn.click();
  let d=library();checks.open=d.open&&d.dataset.v280Group==='flex'&&d.getAttribute('aria-labelledby')==='v190Title';
  checks.initialFocus=document.activeElement===close();
  checks.red=getComputedStyle(d).getPropertyValue('--v280-accent').trim()==='#a52c3c'&&getComputedStyle(d).getPropertyValue('--v190-focus').trim()==='#842538';
  checks.closeTarget=close().getBoundingClientRect().width>=44&&close().getBoundingClientRect().height>=44;
  const range=d.querySelector('#v190Range');range.focus();checks.rangeFocus=document.activeElement===range;
  checks.outputNames=[1,2].every(n=>{const o=d.querySelector('[data-v190-r'+n+']');return o.getAttribute('aria-labelledby')==='v190ResultLabel'+n&&!!document.getElementById('v190ResultLabel'+n).textContent});
  range.value=20;range.dispatchEvent(new Event('input',{bubbles:true}));checks.physics=d.querySelector('[data-v190-r1]').textContent==='30 kN·m'&&d.querySelector('[data-v190-r2]').textContent==='10 kN';
  checks.narrow=innerWidth>380||getComputedStyle(d.querySelector('header')).position==='static';
  checks.noOverflow=d.scrollWidth<=d.clientWidth+1;
  d.querySelector('[data-v190-tab=formulas]').click();
  const detail=d.querySelector('summary');detail.focus();checks.details=detail.getBoundingClientRect().height>=44&&document.activeElement===detail;
  detail.click();checks.disclosure=detail.parentElement.open;
  d.scrollTop=200;await closeDialog();checks.returnFocus=document.activeElement===btn;
  other.focus();other.click();checks.reopen=library().dataset.v280Group==='ax'&&library().scrollTop===0&&document.activeElement===close();
  await closeDialog();checks.returnSecond=document.activeElement===other;
  out.textContent=JSON.stringify({status:Object.values(checks).every(Boolean)?'ok':'fail',width:innerWidth,checks});
 }
 run().catch(e=>out.textContent=JSON.stringify({status:'error',message:String(e)}));
 `;
 const legacy='html[data-strux-realm] #v190Library[data-v280-group=flex]{--v280-paper:#f5faf6;--v280-tint:#e4f0e7;--v280-ink:#274438;--v280-accent:#38614a;--v280-line:#bdcfbf}';
 assert.ok(!/<\/script/i.test(lib));
 fs.writeFileSync(process.env.STRUX_LIBRARY_FIXTURE,'<!doctype html><html lang="pt-BR" data-strux-realm="5"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\'"><style>'+legacy+'</style><button id="flex" data-v190-open="flex" data-v330-demo="true">Flexão</button><button id="ax" data-v190-open="ax">Axial</button><pre id="result">PENDING</pre><script>'+lib+'</script><script>'+script+'</script></html>');
}
