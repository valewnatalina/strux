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
    line('function readLocalState(k)'),line('function protectLocalState(k,'),line('function load()'),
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
function profileFixture(raw,{live=false,storageOK=true,failBackup=false,failPrimary=false}={}){
  const uid='fixture-player',key='strux_expansion_v1:'+uid;
  const original=JSON.stringify(raw),storage=new Map([[key,original]]);
  const writes=[],result={};
  const initial=fixture(raw);
  const helpers=lines.filter(s=>s.startsWith('function protectLocalState('));
  const script=[
    "const bank=[{id:'q1'},{id:'q2'}],byId=Object.fromEntries(bank.map(q=>[q.id,q]));",
    "const regions=[{name:'R1'},{name:'R2'}],skills=[{id:'hint'}],shop=[];",
    "const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));",
    line('const fresh=()=>'),line('const int=(x,max='),line('function normalize(raw)'),
    line('function readLocalState(k)'),...helpers,
    line('function save(){if(!storageOK)'),
    line('function localProfile()'),
    line('window.__struxV25ClassicCredit='),
    line('window.__struxV25Summary='),
    "const activePlayer={id:uid},dlg={open:live},account=live;let state=initial,storageOK=initialStorageOK;",
    "function notice(t){result.notice=t}function refreshOriginal(){result.refreshes=(result.refreshes||0)+1}",
    "globalThis.api={summary:window.__struxV25Summary,credit:code=>window.__struxV25ClassicCredit(uid,code),state:()=>state,canSave:()=>storageOK};"
  ].join('\n');
  const ctx={uid,key,live,initial,initialStorageOK:storageOK,result,window:{},localStorage:{
    getItem:k=>storage.get(k)??null,
    setItem(k,v){writes.push(k);if(failBackup&&k.endsWith(':interrupted-run-backup'))throw Error('quota');if(failPrimary&&k===key)throw Error('quota');storage.set(k,v);}
  }};
  vm.runInNewContext(script,ctx);
  return {api:ctx.api,storage,original,key,writes,result};
}
const corrupt=()=>({...saved(validRun('region',{region:null})),classic:['5:q1']});
test('campaign summary is read-only even with invalid run and unavailable backup',()=>{
  for(const failBackup of [false,true]){
    const f=profileFixture(corrupt(),{failBackup});
    assert.equal(f.api.summary()?.xp,120);
    assert.equal(f.api.summary()?.original,1);
    assert.deepEqual(f.writes,[]);
    assert.equal(f.storage.get(f.key),f.original);
  }
});
test('duplicate classic credit and full catalog do not write or back up',()=>{
  const duplicate=profileFixture(corrupt(),{failBackup:true});
  duplicate.api.credit('5:q1');
  assert.deepEqual(duplicate.writes,[]);
  const full=profileFixture({...corrupt(),classic:Array.from({length:250},(_,i)=>'5:q'+i)});
  full.api.credit('5:new');
  assert.deepEqual(full.writes,[]);
});
test('new closed-dialog classic credit backs up invalid state before primary write',()=>{
  const f=profileFixture(corrupt());
  f.api.credit('5:q2');
  assert.deepEqual(f.writes,[f.key+':interrupted-run-backup',f.key]);
  assert.equal(f.storage.get(f.key+':interrupted-run-backup'),f.original);
  const p=JSON.parse(f.storage.get(f.key));
  assert.equal(p.xp,130);
  assert.equal(p.run,null);
  assert.deepEqual(p.classic,['5:q1','5:q2']);
  assert.equal(f.api.summary()?.xp,130);
});
test('backup failure on real classic credit leaves original readable and unmodified',()=>{
  const f=profileFixture(corrupt(),{failBackup:true});
  f.api.credit('5:q2');
  assert.deepEqual(f.writes,[f.key+':interrupted-run-backup']);
  assert.equal(f.storage.get(f.key),f.original);
  assert.equal(f.api.summary()?.xp,120);
});
test('valid closed-dialog credit saves without a backup',()=>{
  const f=profileFixture({...saved(validRun('region',{region:1})),classic:['5:q1']});
  f.api.credit('5:q2');
  assert.deepEqual(f.writes,[f.key]);
  assert.equal(JSON.parse(f.storage.get(f.key)).run.region,1);
  assert.equal(f.api.summary()?.xp,130);
});
test('live classic credit does not award transient XP when saves are paused or fail',()=>{
  for(const options of [{storageOK:false},{failPrimary:true}]){
    const f=profileFixture(corrupt(),{live:true,...options});
    f.api.credit('5:q2');
    assert.equal(f.api.state().xp,120);
    assert.equal(f.api.summary()?.xp,120);
    assert.equal(f.storage.get(f.key),f.original);
    if(options.storageOK===false)assert.deepEqual(f.writes,[]);
    else assert.equal(f.api.canSave(),false);
  }
});
test('live classic credit updates in-memory state only after successful storage',()=>{
  const f=profileFixture({...saved(validRun('region',{region:1})),classic:['5:q1']},{live:true});
  f.api.credit('5:q2');
  assert.equal(f.api.state().xp,130);
  assert.equal(f.api.summary()?.xp,130);
  assert.deepEqual(f.writes,[f.key]);
  assert.equal(JSON.parse(f.storage.get(f.key)).xp,130);
});
