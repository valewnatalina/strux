'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../index.html'),'utf8');
const begin=source.indexOf('<script id="strux-campus-dogs">');
assert.ok(begin>=0);
const block=source.slice(begin,source.indexOf('</script>',begin));
const line=block.split('\n').find(x=>x.startsWith('const CampusMotion='));
assert.ok(line);
function fixture(id,valid=()=>true){
 let frames=[],handlers={},transform='',hidden=false,reduced=false,disabled=false,time=0;
 const image={style:{set transform(x){transform=x},get transform(){return transform},removeProperty(){transform=''}}};
 const stage={isConnected:true,ownerDocument:{get hidden(){return hidden},defaultView:{matchMedia(){return {matches:reduced}}}},closest(){return disabled},addEventListener(n,fn){handlers[n]=fn}};
 const context=vm.createContext({requestAnimationFrame(fn){frames.push(fn);return frames.length}});
 const api=vm.runInContext(line+'\nCampusMotion',context);
 api.attach(stage,image,id,valid);
 return {fire:(name='click',e={})=>handlers[name](e),step:(count=1)=>{for(let i=0;i<count;i++){const f=frames.shift();if(!f)break;time+=50;f(time)}return transform},get pending(){return frames.length},hide:()=>hidden=true,reduce:()=>reduced=true,disable:()=>disabled=true,disconnect:()=>stage.isConnected=false};
}
test('four personalities and neutral locked silhouette have distinct motion; return to original pose',()=>{
 const values=[];
 for(const id of ['pipoca','travesso','mel','grandao','neutral']){
  const f=fixture(id);f.fire();const value=f.step(7);assert.ok(value);values.push(value);assert.equal(f.step(40),'');assert.equal(f.pending,0);
 }
 assert.equal(new Set(values).size,5);
});
for(const stop of ['hide','reduce','disable','disconnect'])test('stops animation: '+stop,()=>{
 const f=fixture('mel');f.fire();assert.ok(f.step(4));f[stop]();assert.equal(f.step(),'');assert.equal(f.pending,0);
});
test('stale player callbacks cannot start or continue motion',()=>{
 let active=true;const f=fixture('mel',()=>active);f.fire();assert.ok(f.step(4));active=false;assert.equal(f.step(),'');assert.equal(f.pending,0);f.fire();assert.equal(f.pending,0);
});
test('reduced motion and touch hover do not start animation',()=>{
 const f=fixture('mel');f.reduce();f.fire();assert.equal(f.pending,0);
 const touch=fixture('mel');touch.fire('pointerenter',{pointerType:'touch'});assert.equal(touch.pending,0);
});
