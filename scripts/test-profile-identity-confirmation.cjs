'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(process.env.STRUX_HTML||process.argv[2]||'index.html','utf8');
function between(start,end){
 const a=source.indexOf(start);
 assert.ok(a>=0&&source.indexOf(start,a+start.length)<0,'unique anchor '+start);
 const b=source.indexOf(end,a+start.length);assert.ok(b>a,'end '+end);
 return source.slice(a,b);
}
const helpers=between('const cleanName340=','const fresh=()=>');
const submit=between("dlg.addEventListener('submit',e=>{if(e.target.id==='v340Identity')","\ndlg.addEventListener('click',e=>{const b=e.target.closest?.('[data-v100-scope]')");
const clear=between("if(a==='clearavatar')","if(a==='backcover')");
const oldPicture='data:image/webp;base64,AAAA';
const newPicture='data:image/webp;base64,BBBB';
const image={size:10,type:'image/webp'};
const copy=o=>JSON.parse(JSON.stringify(o));
const tick=()=>new Promise(r=>setImmediate(r));
function fixture(){
 const saves=[],notices=[],navigations=[],decodes=[];
 let closed=0,form;
 const state={xp:420,identity:{name:'Inicial',picture:oldPicture,character:'kiavi',characterIntroSeen:true,heroPowers:['synthetic-power']}};
 const makeForm=(name,file)=>({id:'v340Identity',querySelector(sel){return sel==='#v340Name'?{value:name}:{files:file?[file]:[]}}});
 const context=vm.createContext({
  state,account:true,key:'strux_expansion_v1:profile-A',activePlayer:{id:'profile-A'},sessionEpoch:7,sessionOpen:true,screen:'profile',
  dlg:{open:true,addEventListener(type,handler){assert.equal(type,'submit');this.handler=handler}},
  view:{querySelector(sel){assert.equal(sel,'#v340Identity');return form}},
  saveOK:true,
  save(){saves.push(copy(context.state));return context.saveOK},
  notice(v){notices.push(v)},
  go(s){navigations.push(s);context.screen=s;form=makeForm(context.state.identity.name,null)},
  createImageBitmap(){return new Promise((resolve,reject)=>decodes.push({resolve(){resolve({width:300,height:280,close(){closed++}})},reject}))},
  D:{createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext(){return {drawImage(){}}},toDataURL(){return newPicture}}}}
 });
 vm.runInContext(helpers+'\n'+submit+'\nthis.clearAvatar=()=>{const a="clearavatar";'+clear+'};',context);
 function show(name,file){form=makeForm(name,file);return form}
 function send(f=form){context.dlg.handler({target:f,preventDefault(){}})}
 return {state,context,saves,notices,navigations,decodes,show,send,clear:()=>context.clearAvatar(),closed:()=>closed};
}
test('successful local profile update preserves hero, unlocks and XP',async()=>{
 const f=fixture();f.show(' Novo ',null);f.send();await tick();
 assert.equal(f.state.identity.name,'Novo');assert.equal(f.state.identity.character,'kiavi');
 assert.deepEqual(copy(f.state.identity.heroPowers),['synthetic-power']);assert.equal(f.state.xp,420);
 assert.equal(f.state.identity.picture,oldPicture);assert.equal(f.saves.length,1);assert.equal(f.notices.at(-1),'Perfil atualizado.');
});
test('failed profile save rolls back identity without closing the form or claiming success',async()=>{
 const f=fixture();const prior=f.state.identity;f.context.saveOK=false;f.show('Não salvo',image);f.send();f.decodes[0].resolve();await tick();
 assert.equal(f.state.identity,prior);assert.equal(f.state.identity.picture,oldPicture);assert.equal(f.closed(),1);
 assert.equal(f.saves.length,1);assert.equal(f.navigations.length,0);assert.match(f.notices.at(-1),/Não foi possível salvar/);
});
test('failed avatar removal retains previous identity and warns',()=>{
 const f=fixture(),prior=f.state.identity;f.context.saveOK=false;f.show('Inicial');f.clear();
 assert.equal(f.state.identity,prior);assert.equal(f.state.identity.picture,oldPicture);assert.equal(f.navigations.length,0);
 assert.match(f.notices.at(-1),/Não foi possível salvar/);
});
test('a second upload from the same form supersedes the earlier pending decode',async()=>{
 const f=fixture(),form=f.show('Primeira',image);
 // The real form can be edited while its earlier submission awaits image decoding.
 let name='Primeira';form.querySelector=sel=>sel==='#v340Name'?{value:name}:{files:[image]};
 f.send(form);name='Segunda';f.send(form);
 f.decodes[0].resolve();await tick();assert.equal(f.closed(),1);
 assert.equal(f.saves.length,0,'superseded decode must not save');
 f.decodes[1].resolve();await tick();
 assert.equal(f.state.identity.name,'Segunda');assert.equal(f.saves.length,1);assert.equal(f.closed(),2);
});
test('a replacement form in the same session invalidates old avatar operation and stale errors',async()=>{
 const f=fixture();f.show('Antigo',image);f.send();f.show('Atual',null);
 f.decodes[0].resolve();await tick();assert.equal(f.closed(),1);assert.equal(f.saves.length,0);
 assert.equal(f.state.identity.name,'Inicial');assert.equal(f.notices.length,0);
 f.show('Outro',image);f.send();f.show('Atual',null);f.decodes[1].reject(Error('decodificação antiga'));await tick();
 assert.equal(f.notices.length,0);
});
test('removing an avatar cancels pending upload and remains the confirmed latest action',async()=>{
 const f=fixture();f.show('Antigo',image);f.send();f.clear();
 assert.equal(f.state.identity.picture,'');assert.equal(f.saves.length,1);
 f.decodes[0].resolve();await tick();assert.equal(f.closed(),1);assert.equal(f.state.identity.picture,'');
 assert.equal(f.saves.length,1);assert.equal(f.notices.at(-1),'Imagem pessoal removida.');
});
test('profile switch still invalidates pending work, and releases the bitmap',async()=>{
 const f=fixture();f.show('Perfil A',image);f.send();
 f.context.activePlayer={id:'profile-B'};f.context.key='strux_expansion_v1:profile-B';
 f.context.state={xp:0,identity:{name:'Perfil B',picture:'',character:'rien',heroPowers:[]}};
 f.decodes[0].resolve();await tick();
 assert.equal(f.context.state.identity.name,'Perfil B');assert.equal(f.closed(),1);assert.equal(f.saves.length,0);assert.equal(f.notices.length,0);
});
test('stale submit or removal outside the profile rejects mutation',async()=>{
 const f=fixture();const old=f.show('Antigo',null);f.context.screen='home';f.send(old);f.clear();await tick();
 assert.equal(f.saves.length,0);assert.equal(f.state.identity.name,'Inicial');
});
