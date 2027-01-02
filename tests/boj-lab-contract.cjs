// STRUX / Boj lab regression contract. Runs against the actual (patched) index.html.
// Synthetic DOM only: no browser, network, game accounts or database.
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = fs.readFileSync(process.argv[2] || 'index.html','utf8');
const first = 'if(a==="bojifire"){';
const last = "if(a==='flexfilter'";
const from = source.indexOf(first);
assert.ok(from >= 0 && source.indexOf(first,from+1) === -1,'unique Boj action');
const to = source.indexOf(last,from);
assert.ok(to > from,'action boundary');
const action = source.slice(from,to);
const reset = source.match(/function resetBojiStatus\(\)\{[^\r\n]+\}/);
assert.ok(reset,'parameter status refresh exists');
function makeClassList() {
  const values = new Set();
  return {add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x)};
}
function harness({P=12,motion=true,quality='high',reduced=false,screen='flexlab'}={}) {
  const timers=[];
  const note={textContent:''},slider={value:String(P)};
  const img={src:'prepare',alt:'prepare',isConnected:true};
  const stage={classList:makeClassList(),offsetWidth:100,isConnected:true};
  const beam={classList:makeClassList(),getBoundingClientRect:()=>({width:100}),isConnected:true};
  const nodes={'#v350BojiStatus':note,'[data-v80="P"]':slider,'[data-boji-lab]':img,'.v350-boji-lab':stage,'#v80Beam':beam};
  const view={querySelector:q=>nodes[q]||null};
  let recalc=0;
  const c={screen,labState:{P,L:6,a:.5},state:{settings:{motion,quality}},view,root:view,
    BojiArt:{src:x=>x,alt:x=>x},fmt:String,bojiShotEpoch:0,
    matchMedia:()=>({matches:reduced}),window:{setTimeout:fn=>timers.push(fn)},
    labUpdate:()=>{recalc++}};
  vm.createContext(c);
  vm.runInContext('function shoot(a){'+action+'}\n'+reset[0],c);
  return {c,note,slider,img,stage,beam,timers,recalc:()=>recalc,shoot:()=>c.shoot('bojifire')};
}
test('normal shot increments load and updates slider, message and calculation',()=>{
  const h=harness(); assert.equal(h.shoot(),true);
  assert.equal(h.c.labState.P,16);assert.equal(h.slider.value,'16');assert.equal(h.recalc(),1);
  assert.match(h.note.textContent,/\+4 kN/);assert.match(h.note.textContent,/P = 16 kN/);
  assert.match(h.note.textContent,/3 m de A/);assert.equal(h.img.src,'attack');
  assert.equal(h.stage.classList.contains('is-firing'),true);
  assert.equal(h.beam.classList.contains('is-boji-hit'),true);
  h.timers[0]();assert.equal(h.img.src,'prepare');
  assert.equal(h.stage.classList.contains('is-firing'),false);
  assert.equal(h.beam.classList.contains('is-boji-hit'),false);
});
test('partial increment near cap; capped shot does not recalculate',()=>{
  const h=harness({P:38});h.shoot();
  assert.equal(h.c.labState.P,40);assert.equal(h.slider.value,'40');
  assert.match(h.note.textContent,/\+2 kN/);h.shoot();
  assert.equal(h.c.labState.P,40);assert.equal(h.recalc(),1);
  assert.match(h.note.textContent,/40 kN/);
});
for(const [name,opts] of [['game motion disabled',{motion:false}],['low quality',{quality:'low'}],['system reduced motion',{reduced:true}]]) {
  test(name+': calculation and feedback remain, effects and timer do not',()=>{
    const h=harness(opts);h.stage.classList.add('is-firing');h.beam.classList.add('is-boji-hit');
    h.shoot();assert.equal(h.c.labState.P,16);assert.equal(h.recalc(),1);
    assert.match(h.note.textContent,/P = 16 kN/);
    assert.equal(h.img.src,'prepare');assert.equal(h.timers.length,0);
    assert.equal(h.stage.classList.contains('is-firing'),false);
    assert.equal(h.beam.classList.contains('is-boji-hit'),false);
  });
}
test('rapid shots: old timer cannot clear latest shot',()=>{
  const h=harness();h.shoot();h.shoot();
  assert.equal(h.c.labState.P,20);assert.equal(h.timers.length,2);
  h.timers[0]();assert.equal(h.img.src,'attack');assert.equal(h.stage.classList.contains('is-firing'),true);
  h.timers[1]();assert.equal(h.img.src,'prepare');assert.equal(h.stage.classList.contains('is-firing'),false);
});
test('action outside Flexao laboratory does not modify load',()=>{
  const h=harness({screen:'flexao'});h.shoot();
  assert.equal(h.c.labState.P,12);assert.equal(h.recalc(),0);assert.equal(h.timers.length,0);
});
test('parameter refresh clears stale feedback and reports cap',()=>{
  const h=harness();h.shoot();h.c.labState.P=40;h.c.resetBojiStatus();
  assert.match(h.note.textContent,/Carga máxima/);
  h.c.labState.P=20;h.c.resetBojiStatus();
  assert.match(h.note.textContent,/Parâmetros atualizados/);
  assert.doesNotMatch(h.note.textContent,/P = 16/);
});
test('input and drag hooks both refresh status; cap and motion CSS present',()=>{
  assert.equal(source.split('resetBojiStatus();update()').length-1,2);
  assert.ok(source.includes('limite de 40 kN'));
  assert.ok(source.includes('#sx24.sx-move-off :is(.v350-boji-lab.is-firing'));
  assert.ok(source.includes('#sx24[data-quality="low"] :is(.v350-boji-lab.is-firing'));
  assert.ok(source.includes('@media(prefers-reduced-motion:reduce){#sx24 :is(.v350-boji-lab.is-firing'));
});
