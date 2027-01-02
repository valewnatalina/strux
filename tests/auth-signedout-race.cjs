'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||process.env.STRUX_HTML||'index.html','utf8');
const coreStart='const $=id=>document.getElementById(id);',coreEnd='async function signout()';
const listenerStart='if(client)client.auth.onAuthStateChange(';
function extract(start,end){assert.equal(source.split(start).length,2,'unique anchor '+start);const i=source.indexOf(start),j=source.indexOf(end,i);assert.ok(j>i);return source.slice(i,j)}
const core=extract(coreStart,coreEnd);
const listener=extract(listenerStart,'\n');
const defer=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}};
const turn=()=>new Promise(r=>setImmediate(r));
function fixture(){
 const elements=new Map(),calls={user:0,profile:0,permission:0,open:0,close:0,diagnostic:0};
 const $=id=>{if(!elements.has(id)){elements.set(id,{hidden:true,textContent:'',value:'',classList:{toggle(){}},setAttribute(){}})}return elements.get(id)};
 const delays={user:defer(),profile:defer(),permission:defer()};
 let authHandler;
 const clientMock={auth:{getUser(){calls.user++;return delays.user.promise},onAuthStateChange(fn){authHandler=fn}},from(name){assert.equal(name,'strux_jogadores');return{select(){return this},eq(){return this},maybeSingle(){calls.profile++;return delays.profile.promise}}},rpc(name){assert.equal(name,'strux_sou_administrador');calls.permission++;return delays.permission.promise}};
 const ctx=vm.createContext({
  document:{getElementById:$,querySelectorAll(){return[]}},clientMock,calls,
  setTimeout(fn){return setTimeout(fn,0)},STRUX_RELEASE:'V-test',diagnostic(){calls.diagnostic++},refreshCoverMenu(){},
 });
 vm.runInContext(core+`
  let activePlayer=null;
  async function openGame(){calls.open++}
  function closeGame(){calls.close++;activePlayer=null;$('enterGame').hidden=true}
  client=clientMock;
  `+listener+`
  globalThis.api={account,getPlayer:()=>activePlayer,getCurrent:()=>current,setRecovery:()=>verifiedRecovery=true,getRecovery:()=>verifiedRecovery};
  `,ctx);
 const validUser=()=>delays.user.resolve({data:{user:{id:'synthetic-1'}}});
 const validProfile=()=>delays.profile.resolve({data:{numero:7,apelido:'Jogador sintético'}});
 const validPermission=()=>delays.permission.resolve({data:false});
 return{ctx,api:ctx.api,calls,$,delays,validUser,validProfile,validPermission,signedOut(){authHandler('SIGNED_OUT')},tokenRefreshed(){authHandler('TOKEN_REFRESHED')}};
}
function assertSignedOut(f){
 assert.equal(f.api.getCurrent(),'login');
 assert.equal(f.api.getPlayer(),null);
 assert.equal(f.calls.open,0);
 assert.equal(f.$('enterGame').hidden,true);
 assert.equal(f.$('message').textContent,'');
 assert.equal(f.api.getRecovery(),false);
}
test('logout entre getUser e perfil não inicia outras consultas',async()=>{
 const f=fixture(),task=f.api.account();
 f.api.setRecovery();f.signedOut();f.validUser();f.validProfile();f.validPermission();await task;
 assertSignedOut(f);assert.equal(f.calls.profile,0);assert.equal(f.calls.permission,0);
});
test('logout enquanto perfil/permissão aguardam não restaura identidade nem abre jogo',async()=>{
 const f=fixture(),task=f.api.account();
 f.validUser();await turn();assert.equal(f.calls.profile,1);assert.equal(f.calls.permission,1);
 f.signedOut();f.validProfile();f.validPermission();await task;assertSignedOut(f);
});
test('falha tardia de perfil após logout não sobrescreve mensagem do login',async()=>{
 const f=fixture(),task=f.api.account();
 f.validUser();await turn();f.signedOut();
 f.delays.profile.resolve({error:{code:'PGRST116',message:'Synthetic profile error'}});
 f.validPermission();await task;assertSignedOut(f);assert.equal(f.calls.diagnostic,0);
});
test('falha transitória tardia não repete getUser após logout',async()=>{
 const f=fixture(),task=f.api.account();f.signedOut();
 f.delays.user.resolve({error:{status:503,message:'Synthetic network error'}});
 // Resolve is sticky: without an epoch guard, retries keep seeing the error.
 await task;assertSignedOut(f);assert.equal(f.calls.user,1);
});
test('sessão estável confirma perfil e abre jogo; eventos não-SIGNED_OUT não invalidam',async()=>{
 const f=fixture(),task=f.api.account();f.validUser();await turn();f.tokenRefreshed();f.validProfile();f.validPermission();await task;
 assert.equal(f.api.getCurrent(),'account');assert.equal(f.api.getPlayer().id,'synthetic-1');assert.equal(f.calls.open,1);assert.equal(f.calls.close,0);
});
test('sessão válida mas perfil ausente segue bloqueada com ponte de nova tentativa',async()=>{
 const f=fixture(),task=f.api.account();f.validUser();await turn();
 f.delays.profile.resolve({data:null});f.validPermission();await task;
 assert.equal(f.api.getCurrent(),'account');assert.equal(f.api.getPlayer(),null);assert.equal(f.calls.open,0);assert.equal(f.$('enterGame').hidden,false);assert.match(f.$('message').textContent,/Falha de conta/);
});
