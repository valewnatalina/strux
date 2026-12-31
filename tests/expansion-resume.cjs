'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const portal=fs.readFileSync(process.env.STRUX_INDEX || path.join(__dirname,'..','index.html'),'utf8');
const lines=portal.split('\n');
const line=(prefix)=>{
  const found=lines.filter(s=>s.startsWith(prefix));
  assert.equal(found.length,1,'expected unique script line: '+prefix);
  return found[0];
};
function fixture(raw) {
  // Extract the portal's actual save normalizer and fresh state, with a tiny
  // in-memory catalog (no real question content, credentials or network).
  const script=[
    "const bank=[{id:'q1'},{id:'q2'}],byId=Object.fromEntries(bank.map(q=>[q.id,q]));",
    "const regions=[{name:'R1'},{name:'R2'}],skills=[{id:'hint'}],shop=[];",
    "const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));",
    line('const fresh=()=>'),
    line('const int=(x,max='),
    line('function normalize(raw)'),
    'globalThis.out=normalize(input);'
  ].join('\n');
  const ctx={input:structuredClone(raw)};
  vm.runInNewContext(script,ctx);
  return JSON.parse(JSON.stringify(ctx.out));
}
const saved=(run)=>({v:1,xp:120,coins:20,crystals:2,regions:[0],run});
const validRun=(mode,extra={})=>({mode,ids:['q1','q2'],i:0,hp:100,score:12,correct:0,left:60,feedback:null,...extra});
test('restores valid region and preserves accumulated progression',()=>{
  const p=fixture(saved(validRun('region',{region:1})));
  assert.equal(p.run.region,1);
  assert.equal(p.run.hp,100);
  assert.equal(p.xp,120);
  assert.deepEqual(p.regions,[0]);
});
test('discards an invalid region run rather than crashing on its title',()=>{
  for(const region of [null,undefined,-1,2,'0']){
    const p=fixture(saved(validRun('region',{region})));
    assert.equal(p.run,null);
    assert.equal(p.xp,120);
    assert.equal(p.coins,20);
    assert.deepEqual(p.regions,[0]);
  }
});
test('restores valid event and ignores a missing/unknown event',()=>{
  assert.equal(fixture(saved(validRun('event',{event:'eclipse'}))).run.event,'eclipse');
  for(const event of [null,'unknown',undefined]){
    const p=fixture(saved(validRun('event',{event})));
    assert.equal(p.run,null);
    assert.equal(p.crystals,2);
  }
});
test('rejects unknown and inherited question IDs',()=>{
  for(const id of ['not-a-question','constructor','toString','__proto__']){
    const p=fixture(saved(validRun('train',{ids:[id]})));
    assert.equal(p.run,null);
    assert.equal(p.xp,120);
  }
});
test('keeps normal nonregional and interrupted training saves',()=>{
  const p=fixture(saved(validRun('train',{i:1})));
  assert.equal(p.run.mode,'train');
  assert.equal(p.run.i,1);
  assert.equal(p.xp,120);
});
function storedFixture(raw,{failBackup=false}={}){
  const key='account-a';
  const original=JSON.stringify(raw),storage=new Map([[key,original]]);
  const result={};
  const script=[
    "const bank=[{id:'q1'},{id:'q2'}],byId=Object.fromEntries(bank.map(q=>[q.id,q]));",
    "const regions=[{name:'R1'},{name:'R2'}],skills=[{id:'hint'}],shop=[];",
    "const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));",
    line('const fresh=()=>'),line('const int=(x,max='),line('function normalize(raw)'),
    line('function readLocalState(k)'),line('function load()'),
    "let state,storageOK=true;function notice(t){result.notice=t}load();Object.assign(result,{state,storageOK});"
  ].join('\n');
  vm.runInNewContext(script,{key,result,localStorage:{
    getItem:k=>storage.get(k)??null,
    setItem(k,v){if(failBackup)throw Error('quota');storage.set(k,v);}
  }});
  return {result,storage,original,key};
}
test('backs up original corrupted run per account before accepting sanitized state',()=>{
  const f=storedFixture(saved(validRun('region',{region:null})));
  assert.equal(f.result.state.xp,120);
  assert.equal(f.result.state.run,null);
  assert.equal(f.result.storageOK,true);
  assert.equal(f.storage.get(f.key),f.original);
  assert.equal(f.storage.get(f.key+':interrupted-run-backup'),f.original);
});
test('backup failure leaves original untouched and blocks saves',()=>{
  const f=storedFixture(saved(validRun('region',{region:null})),{failBackup:true});
  assert.equal(f.result.storageOK,false);
  assert.equal(f.result.state.xp,120);
  assert.equal(f.storage.get(f.key),f.original);
});
test('valid saves do not create unnecessary backups',()=>{
  const f=storedFixture(saved(validRun('region',{region:1})));
  assert.equal(f.result.storageOK,true);
  assert.equal(f.result.state.run.region,1);
  assert.equal(f.storage.has(f.key+':interrupted-run-backup'),false);
});
