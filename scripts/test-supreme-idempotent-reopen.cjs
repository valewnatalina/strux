'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const start=html.indexOf('let supremeState=null,supremeOwner=null');
const end=html.indexOf('// Executed in the original game document after its collection scripts.',start);
assert.ok(start>=0&&end>start,'portal challenge entry point');
const source=html.slice(start,end);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function setup(){
 const elements=new Map(), calls=[], submissions=[];
 function $(id){
  if(elements.has(id))return elements.get(id);
  const e={hidden:false,open:false,disabled:false,value:'',textContent:id==='supremeAssets'?'{"closed":"fixture:closed","prize":"fixture:prize","open":"fixture:open"}':'',
    events:{},focus(){}, select(){},removeAttribute(){},querySelector(){return null},replaceChildren(){},
    addEventListener(name,callback){this.events[name]=callback},
    showModal(){this.open=true},
    close(){this.open=false;this.events.close?.()}
  };
  elements.set(id,e);return e;
 }
 $('onlineLoading').hidden=true;$('adminHost').hidden=true;
 $('onlineFrame').contentWindow={document:{activeElement:null}};
 $('onlineFrame').contentDocument={activeElement:null};
 let uuid=0;
 const initial={desbloqueado:false,tentativas:0,dicas:[]}, ctx={
  $, window:{},document:{getElementById:$,querySelector:()=>({textContent:''})},
  activePlayer:{id:'fixture-A'},busy:false,
  crypto:{randomUUID:()=>`fixture-request-${++uuid}`},
  diagnostic(){},matchMedia:()=>({matches:true}),clearTimeout(){},setTimeout(){},
  cloudRpc(owner,operation,payload){
    calls.push({owner,operation,payload});
    if(operation==='strux_supremo_status')return Promise.resolve({...initial});
    assert.equal(operation,'strux_supremo_tentar');
    const step=submissions.shift();
    assert.ok(step,'synthetic submission step');
    return step();
  }
 };
 vm.createContext(ctx);
 vm.runInContext(source+'\nObject.assign(this,{supremeOpen,supremeSubmit,supremeReset});',ctx);
 const entries=()=>calls.filter(c=>c.operation==='strux_supremo_tentar');
 const opened=async()=>{ctx.supremeOpen();await tick();assert.ok($('supremeDialog').open)};
 const closed=()=> $('supremeDialog').close();
 const submit=(guess)=>{$('supremeGuess').value=guess;return ctx.supremeSubmit({preventDefault(){}})};
 const reject=()=>submissions.push(()=>Promise.reject(Error('synthetic dropped response')));
 const confirmed=()=>submissions.push(()=>Promise.resolve({...initial,tentativas:1,resultado:'incorreto'}));
 function deferred(){let settle;const promise=new Promise(resolve=>settle=resolve);submissions.push(()=>promise);return ()=>settle({...initial,tentativas:1,resultado:'incorreto'});}
 return {ctx,$,opened,closed,submit,reject,confirmed,deferred,entries};
}
const dummy='fixture-alpha';
test('retry in open dialog uses the same request identifier',async()=>{
 const h=setup();await h.opened();h.reject();await h.submit(dummy);h.confirmed();await h.submit(dummy);
 const [a,b]=h.entries();assert.equal(a.payload.p_requisicao,b.payload.p_requisicao);
});
test('retry after closing and reopening preserves unresolved request identifier',async()=>{
 const h=setup();await h.opened();h.reject();await h.submit(dummy);
 h.closed();await h.opened();h.confirmed();await h.submit(dummy);
 const [a,b]=h.entries();assert.equal(a.payload.p_requisicao,b.payload.p_requisicao);
});
test('late reply after reopening is discarded without assigning a new retry identifier',async()=>{
 const h=setup();await h.opened();const finish=h.deferred();const pending=h.submit(dummy);
 h.closed();await h.opened();finish();await pending;h.confirmed();await h.submit(dummy);
 const [a,b]=h.entries();assert.equal(a.payload.p_requisicao,b.payload.p_requisicao);
});
test('confirmed attempt and changed input allocate fresh identifiers',async()=>{
 const h=setup();await h.opened();h.reject();await h.submit(dummy);h.confirmed();await h.submit('fixture-beta');
 h.confirmed();await h.submit('fixture-beta');
 const ids=h.entries().map(x=>x.payload.p_requisicao);assert.equal(new Set(ids).size,3);
});
test('reset before profile change clears pending identifier',async()=>{
 const h=setup();await h.opened();h.reject();await h.submit(dummy);h.ctx.supremeReset();h.ctx.activePlayer={id:'fixture-B'};
 await h.opened();h.confirmed();await h.submit(dummy);const [a,b]=h.entries();
 assert.notEqual(a.payload.p_requisicao,b.payload.p_requisicao);
 assert.equal(b.owner,'fixture-B');
});
test('defensive ownership check prevents retry leakage even without explicit reset',async()=>{
 const h=setup();await h.opened();h.reject();await h.submit(dummy);h.closed();h.ctx.activePlayer={id:'fixture-B'};
 await h.opened();h.confirmed();await h.submit(dummy);const [a,b]=h.entries();
 assert.notEqual(a.payload.p_requisicao,b.payload.p_requisicao);assert.equal(b.owner,'fixture-B');
});
