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
