// Contracts for the composed Flexão laboratory, actual action and event handlers.
// Synthetic DOM only; no browser, network, academic data or player account.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync(process.argv[2]||'index.html','utf8');
function unique(key){
 const i=source.indexOf(key);
 assert.ok(i>=0&&source.indexOf(key,i+key.length)<0,'unique anchor '+key);
 return i;
}
const from=unique('if(a==="bojifire"){');
const to=source.indexOf("if(a==='flexfilter'",from);
assert.ok(to>from,'action boundary');
const action=source.slice(from,to);
const setup=unique("function update(){if(!frame)frame=requestAnimationFrame(animate)}labUpdate=update;");
const finish=source.indexOf('draw(.016)}',setup);
assert.ok(finish>setup,'setup boundary');
const hooks=source.slice(setup,finish+'draw(.016)'.length);
const motion=source.slice(unique("const motion=()=>state.settings?.motion!==false"),source.indexOf(';',unique("const motion=()=>state.settings?.motion!==false"))+1);
function element(extra={}){
 const values=new Set(),events={};let text='';let writes=0;
 return {classList:{add:x=>values.add(x),remove:x=>values.delete(x),contains:x=>values.has(x)},offsetWidth:100,isConnected:true,getBoundingClientRect:()=>({width:100}),
  get textContent(){return text},set textContent(v){text=v;writes++},get writes(){return writes},
  addEventListener(name,fn){(events[name]||=[]).push(fn)},emit(name,props={}){for(const fn of events[name]||[])fn({target:this,preventDefault(){},...props})},
  setPointerCapture(){},createSVGPoint(){return {x:0,y:0,matrixTransform(){return{x:this.x,y:this.y}}}},getScreenCTM(){return {inverse(){return {}}}},
  blur(){},...extra};
}
function harness({P=12,motionOn=true,quality='high',reduced=false,screen='flexlab'}={}){
 const timers=[],audio=[],note=element(),img=element({src:'prepare',alt:'prepare'}),stage=element(),beam=element();
 const values={L:6,P,a:.5,w:0,b:80,h:160,material:'steel',model:'simple',cursor:.5,symbolic:true};
 const bounds={L:[2,10],P:[0,40],a:[0,100],w:[0,8],b:[40,200],h:[80,300]};
 const ranges=Object.entries(bounds).map(([k,[min,max]])=>element({dataset:{v80:k},value:String(k==='a'?50:values[k]),min:String(min),max:String(max)}));
 for(const k of ['material','model'])ranges.push(element({dataset:{v80:k},value:values[k]}));
 const exacts=Object.entries(bounds).map(([k,[min,max]])=>element({dataset:{qaExact:k},valueAsNumber:k==='a'?50:values[k],min:String(min),max:String(max),value:''}));
 const presets=['center','third','uniform','end'].map(k=>element({dataset:{qaPreset:k}}));
 const symbol=element({checked:true}),scale=element(),cursor=element({value:'500'}),drag=element(),charts=Object.fromEntries(['V','M','D'].map(k=>[k,element()]));
 const nodes={'#v350BojiStatus':note,'[data-boji-lab]':img,'.v350-boji-lab':stage,'#v80Beam':beam,'#v80Drag':drag,'#qaLabCursor':cursor,'[data-qa-symbol]':symbol,'[data-qa-scale]':scale,
 ...Object.fromEntries(ranges.map(el=>['[data-v80="'+el.dataset.v80+'"]',el])),
 ...Object.fromEntries(Object.entries(charts).map(([k,el])=>['#v80'+k,el]))};
 const root={querySelector:k=>nodes[k]||null,querySelectorAll:k=>({'[data-v80]':ranges,'[data-qa-exact]':exacts,'[data-qa-preset]':presets}[k]||[])};
 let recalc=0;
 const c={screen,labState:values,state:{settings:{motion:motionOn,quality}},view:root,root,svg:beam,
  BojiArt:{src:x=>x,alt:x=>x},fmt:String,bojiShotEpoch:0,
  window:{setTimeout:fn=>timers.push(fn),matchMedia:()=>({matches:reduced})},
  labUpdate:()=>recalc++,frame:0,animate(){},draw(){},requestAnimationFrame(){return 1},
  MaterialDB:{steel:{},aluminum:{}},exact:String,clamp:(v,min,max)=>Math.max(min,Math.min(max,v)),scales:{}};
 vm.createContext(c);vm.runInContext(motion+';this.HeroAV21={motion,play:cue=>this.recordAudio(cue)};',c);
 c.recordAudio=cue=>audio.push(cue);
 vm.runInContext('function shoot(a){'+action+'}\nfunction installHooks(){'+hooks+'}',c);
 return {c,note,img,stage,beam,timers,audio,root,ranges,exacts,presets,symbol,scale,cursor,drag,
  recalc:()=>recalc,shoot:()=>c.shoot('bojifire'),install:()=>c.installHooks(),
  slider:k=>ranges.find(el=>el.dataset.v80===k),numeric:k=>exacts.find(el=>el.dataset.qaExact===k)};
}
test('normal shot updates load, diagram, feedback, sound and clears effect',()=>{
 const h=harness();assert.equal(h.shoot(),true);
 assert.equal(h.c.labState.P,16);assert.equal(h.slider('P').value,'16');assert.equal(h.recalc(),1);
 assert.match(h.note.textContent,/\+4 kN/);assert.match(h.note.textContent,/P = 16 kN/);assert.match(h.note.textContent,/3 m de A/);
 assert.equal(h.img.src,'attack');assert.equal(h.stage.classList.contains('is-firing'),true);assert.equal(h.beam.classList.contains('is-boji-hit'),true);
 assert.deepEqual(h.audio,['boji']);h.timers[0]();
 assert.equal(h.img.src,'prepare');assert.equal(h.stage.classList.contains('is-firing'),false);assert.equal(h.beam.classList.contains('is-boji-hit'),false);
});
test('partial increment near cap and no reapplication at cap',()=>{
 const h=harness({P:38});h.shoot();assert.equal(h.c.labState.P,40);assert.equal(h.recalc(),1);
 assert.match(h.note.textContent,/\+2 kN/);h.shoot();assert.equal(h.c.labState.P,40);assert.equal(h.recalc(),1);assert.equal(h.audio.length,1);
 assert.match(h.note.textContent,/40 kN/);
});
for(const [name,opts] of [['motion disabled',{motionOn:false}],['low quality',{quality:'low'}],['reduced motion',{reduced:true}]])test(name+' suppresses only visual effects, not recalculation, text or sound policy',()=>{
 const h=harness(opts);h.stage.classList.add('is-firing');h.beam.classList.add('is-boji-hit');
 h.shoot();assert.equal(h.c.labState.P,16);assert.equal(h.recalc(),1);assert.match(h.note.textContent,/P = 16 kN/);
 assert.equal(h.img.src,'prepare');assert.equal(h.timers.length,0);assert.equal(h.stage.classList.contains('is-firing'),false);assert.equal(h.beam.classList.contains('is-boji-hit'),false);
 assert.deepEqual(h.audio,['boji']);
});
test('rapid shots and motion change: old timer cannot clear newer effect',()=>{
 const h=harness();h.shoot();h.shoot();assert.equal(h.c.labState.P,20);h.timers[0]();assert.equal(h.img.src,'attack');
 h.c.state.settings.motion=false;h.shoot();assert.equal(h.c.labState.P,24);assert.equal(h.img.src,'prepare');assert.equal(h.timers.length,2);
 h.c.state.settings.motion=true;h.shoot();h.timers[1]();assert.equal(h.img.src,'attack');h.timers[2]();assert.equal(h.img.src,'prepare');
});
test('outside laboratory does not modify load or trigger sound',()=>{
 const h=harness({screen:'flexao'});h.shoot();assert.equal(h.c.labState.P,12);assert.equal(h.recalc(),0);assert.equal(h.audio.length,0);assert.equal(h.timers.length,0);
});
test('range and select listeners refresh only changed physical parameters',()=>{
 const h=harness();h.install();h.note.textContent='Boj disparou: P = 16 kN';
 h.slider('P').value='40';h.slider('P').emit('input');assert.equal(h.c.labState.P,40);assert.match(h.note.textContent,/Carga máxima/);
 h.slider('P').value='15';h.slider('P').emit('input');assert.equal(h.c.labState.P,15);assert.match(h.note.textContent,/Parâmetros atualizados/);
 h.note.textContent='Boj disparou: P = 15 kN';h.slider('P').emit('input');assert.match(h.note.textContent,/Boj disparou/);
 h.slider('model').value='cantilever';h.slider('model').emit('input');assert.equal(h.c.labState.model,'cantilever');assert.match(h.note.textContent,/Parâmetros atualizados/);
});
test('exact numeric commit refreshes status; invalid input does not reset it',()=>{
 const h=harness();h.install();h.note.textContent='Boj disparou';
 const p=h.numeric('P');p.valueAsNumber=12.75;p.emit('change');assert.equal(h.c.labState.P,12.75);assert.match(h.note.textContent,/Parâmetros atualizados/);
 h.note.textContent='Boj disparou';p.valueAsNumber=41;p.emit('change');assert.equal(h.c.labState.P,12.75);assert.match(h.note.textContent,/Boj disparou/);
 p.valueAsNumber=40;p.emit('keydown',{key:'Enter'});assert.equal(h.c.labState.P,40);assert.match(h.note.textContent,/Carga máxima/);
});
test('presets and drag refresh physical feedback, preserve new numerical controls',()=>{
 const h=harness();h.install();h.note.textContent='Boj disparou';
 h.presets.find(el=>el.dataset.qaPreset==='uniform').emit('click');assert.equal(h.c.labState.P,0);assert.equal(h.c.labState.w,4);assert.match(h.note.textContent,/Parâmetros atualizados/);
 h.note.textContent='Boj disparou';h.drag.emit('pointerdown',{button:0,pointerId:1,clientX:195,clientY:10});
 assert.equal(h.c.labState.a,.25);assert.match(h.note.textContent,/Parâmetros atualizados/);
 h.drag.emit('pointerup',{pointerId:1});
});
test('graph cursors, symbol toggle and scale reset leave last valid shot status intact',()=>{
 const h=harness();h.install();h.note.textContent='Boj disparou: P = 16 kN';const writes=h.note.writes;
 h.cursor.value='200';h.cursor.emit('input');h.symbol.checked=false;h.symbol.emit('change');h.scale.emit('click');
 assert.equal(h.c.labState.cursor,.2);assert.equal(h.c.labState.symbolic,false);assert.equal(h.note.writes,writes);
});
test('initial retained cap and ready status are truthful; all visual guards scoped',()=>{
 const h=harness({P:40});h.install();assert.match(h.note.textContent,/Carga máxima/);
 const h2=harness();h2.install();assert.match(h2.note.textContent,/Boj está pronto/);
 assert.match(source,/até 4 kN à carga concentrada, respeitando o limite de 40 kN/);
 const selectors=['#sx24.sx-move-off :is(.v350-boji-lab.is-firing','#sx24[data-quality="low"] :is(.v350-boji-lab.is-firing','@media(prefers-reduced-motion:reduce){#sx24 :is(.v350-boji-lab.is-firing'];
 for(const selector of selectors){const i=source.indexOf(selector);assert.ok(i>=0,selector);assert.match(source.slice(i,i+380),/\.v350-boji-projectile,#v80Beam\.is-boji-hit #v80BeamBody>path:nth-of-type\(2\)\).*?\{animation:none!important\}/)}
});
