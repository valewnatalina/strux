'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const marker="else if(a==='use'){";
const start=html.lastIndexOf(marker);
assert.ok(start>=0&&html.indexOf(marker)===start,'acionador de habilidade único');
const end=html.indexOf("else if(a==='chest')",start);
assert.ok(end>start,'limite do acionador');
const handler=html.slice(start+'else '.length,end);
const execute=new vm.Script('(function(){'+handler+'})()');
function fixture({id='heal',mode='region',screen='play',feedback=null,fail=false,used=[],equipped=[id],left=110}={}){
 const previousDraft={id:'fixture',value:'antigo'};
 const pendingDraft={id:'fixture',value:'atual'};
 const r={mode,feedback,hp:40,left,shield:false,hinted:false,used:[...used],draft:previousDraft};
 const log=[],saved=[];
 const ctx={
   a:'use',id,screen,state:{run:r,equipped},
   JourneyFlow:{capture(){log.push('capture');r.draft=pendingDraft}},
   save(){log.push('save');if(fail)return false;saved.push(JSON.parse(JSON.stringify(r)));return true},
   go(name){log.push(name)},sound(){log.push('sound')},notice(message){log.push('notice:'+message)}
 };
 vm.createContext(ctx);
 return {r,previousDraft,pendingDraft,log,saved,run:()=>execute.runInContext(ctx)};
}
test('habilidades confirmadas preservam a resposta corrente no mesmo registro',()=>{
 for(const [id,mode,field,value] of [
  ['heal','region','hp',65],['shield','tower','shield',true],
  ['hint','region','hinted',true],['time','clock','left',130]
 ]){
  const f=fixture({id,mode});f.run();
  assert.equal(f.r[field],value);assert.equal(f.r.used.join(','),id);
  assert.equal(f.saved.length,1);assert.equal(f.saved[0].draft.value,'atual');
  assert.equal(f.saved[0][field],value);assert.equal(f.saved[0].used.join(','),id);
  assert.deepEqual(f.log,['capture','save','play','sound']);
 }
});
test('falha de escrita reverte benefício e consumo sem recriar a tela',()=>{
 for(const [id,mode,field,value] of [
  ['heal','region','hp',40],['shield','tower','shield',false],
  ['hint','region','hinted',false],['time','clock','left',110]
 ]){
  const f=fixture({id,mode,fail:true,used:['other']});
  const originalUsed=f.r.used;f.run();
  assert.equal(f.r[field],value);assert.equal(f.r.used,originalUsed);assert.equal(f.r.used.join(','),'other');
  assert.equal(f.r.draft,f.pendingDraft);
  assert.equal(f.saved.length,0);assert.deepEqual(f.log.slice(0,2),['capture','save']);
  assert.equal(f.log.length,3);assert.match(f.log[2],/^notice:Não foi possível/);
 }
});
test('não aciona habilidade fora da tela de partida',()=>{
 const f=fixture({screen:'profile'});f.run();assert.equal(f.r.hp,40);assert.deepEqual(f.log,[]);
});
test('restrições existentes não fazem escrita, nem efeitos',()=>{
 const invalid=[
  {used:['heal']},{equipped:[]},{feedback:true},{feedback:false},
  ...['duel','trial','secret','nightmare','train','event'].map(mode=>({mode})),
  {id:'time',mode:'region'},{id:'unknown'}
 ];
 for(const args of invalid){const f=fixture(args);f.run();assert.equal(f.r.hp,40);assert.deepEqual(f.log,[])}
});
test('habilidade continua limitada a uma ativação, mantendo limites de energia e tempo',()=>{
 const f=fixture();f.r.hp=90;f.run();assert.equal(f.r.hp,100);const first=f.log.slice();f.run();
 assert.equal(f.r.hp,100);assert.deepEqual(f.log,first);assert.equal(f.saved.length,1);
 const t=fixture({id:'time',mode:'clock',left:230});t.run();assert.equal(t.r.left,240);
});
