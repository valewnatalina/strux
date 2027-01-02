'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const api=html.match(/^window\.__struxSupremeCollection=.*;$/m)?.[0];
const collection=html.slice(html.indexOf('function struxSupremeCollection(){'),html.indexOf('\nfunction struxCoverAccountMenu(){'));
assert.ok(api&&collection.startsWith('function struxSupremeCollection')&&collection.trimEnd().endsWith('}'),'real entry points found');
function fixture(){
  let frame;
  class Node {
    constructor(tag){this.tagName=tag;this.children=[];this.hidden=false;this.dataset={};this.textContent='';this.className='';}
    append(...nodes){for(const n of nodes){n.parentNode=this;this.children.push(n)}}
    replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this.append(...nodes)}
    after(n){const i=this.parentNode.children.indexOf(this);this.parentNode.children.splice(i+1,0,n);n.parentNode=this.parentNode;}
    remove(){const p=this.parentNode;if(p)p.children.splice(p.children.indexOf(this),1);this.parentNode=null}
    querySelector(selector){if(selector===':scope > .cd-collection')return this.children.find(n=>n.className==='cd-collection');return this.children.find(n=>selector==='.'+n.className);}
  }
  const context={window:{},activePlayer:{id:'synthetic-a'},supremeOwner:null,supremeState:null,supremeAssets:{prize:'data:image/png;base64,AA=='},requestAnimationFrame(cb){cb()},MutationObserver:class {observe(){}},document:null,parent:null};
  const dlg=new Node('dialog');dlg.open=true;
  const content=new Node('div');content.className='axc-content';dlg.append(content);
  const grid=new Node('div');grid.className='axc-grid';content.append(grid);
  const tab=new Node('button');let active=true;tab.classList={contains:n=>n==='is-active'&&active};const orig=content.querySelector.bind(content);
  content.querySelector=s=>s==='[data-axc-tab="collect"]'?tab:orig(s);
  let clicks=0;
  context.document={head:new Node('head'),body:new Node('body'),getElementById:id=>id==='axc-dialog'?dlg:null,createElement:tag=>new Node(tag),addEventListener(){}};
  context.parent={__struxSupremeCollection:()=>context.window.__struxSupremeCollection(),__struxSupremeOpen:()=>clicks++};
  vm.createContext(context);vm.runInContext(api,context);vm.runInContext(collection+'\nstruxSupremeCollection();',context);
  const read=()=>{context.window.__struxRefreshSupreme();const card=content.querySelector('.strux-supreme-card');return {card,title:card.children[0].children[1].textContent,copy:card.children[0].children[2].textContent,button:card.children[0].children[3],art:card.children.find(n=>n.tagName==='img'),state:card.dataset.state}};
  const confirm=(value,owner=context.activePlayer.id)=>{context.supremeOwner=owner;context.supremeState={desbloqueado:value}};
  return {context,read,confirm,toggleActive:v=>active=v,clickCount:()=>clicks};
}
test('unconfirmed status is distinct from confirmed locked status',()=>{
  const f=fixture();const unknown=f.read();assert.equal(f.context.window.__struxSupremeCollection(),null);assert.equal(unknown.state,'unconfirmed');assert.match(unknown.title,/não confirmado/);assert.equal(unknown.art,undefined);
  f.confirm(false);assert.equal(f.context.window.__struxSupremeCollection().unlocked,false);const locked=f.read();assert.equal(locked.state,'locked');assert.equal(locked.title,'Item secreto');assert.equal(locked.art,undefined);assert.equal(locked.button.textContent,'Desafio Supremo');
});
test('only server-confirmed matching profile owns the plane; pending state clears stale art',()=>{
  const f=fixture();f.confirm(true);let owned=f.read();assert.equal(owned.state,'owned');assert.equal(owned.title,'Avião do Axel');assert.equal(owned.art.src,f.context.supremeAssets.prize);assert.equal(f.context.window.__struxSupremeCollection().unlocked,true);
  f.context.activePlayer={id:'synthetic-b'};let now=f.read();assert.equal(f.context.window.__struxSupremeCollection(),null);assert.equal(now.state,'unconfirmed');assert.equal(now.art,undefined);
  f.confirm(false);now=f.read();assert.equal(now.state,'locked');
  f.confirm(true);assert.equal(f.read().state,'owned');f.context.activePlayer=null;assert.equal(f.read().state,'unconfirmed');assert.equal(f.read().art,undefined);
});
test('confirmed ownership cannot inherit malformed or absent confirmation',()=>{
  const f=fixture();for(const input of [null,{}, {desbloqueado:1},{desbloqueado:'true'}]){f.context.supremeState=input;f.context.supremeOwner=f.context.activePlayer.id;assert.equal(f.context.window.__struxSupremeCollection(),null);assert.equal(f.read().state,'unconfirmed');}
});
test('consultation remains actionable; card stays hidden outside collection and remounts on state change',()=>{
  const f=fixture();const initial=f.read();initial.button.onclick();assert.equal(f.clickCount(),1);
  f.confirm(true);const reward=f.read();assert.equal(reward.state,'owned');assert.equal(reward.button.textContent,'Ver colecionável');assert.equal(reward.card,initial.card);
  f.toggleActive(false);f.context.window.__struxRefreshSupreme();assert.equal(reward.card.hidden,true);f.toggleActive(true);assert.equal(f.read().card.hidden,false);
});
