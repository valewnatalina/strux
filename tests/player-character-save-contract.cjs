// Run against the real STRUX handler, with a synthetic profile environment.
'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync('index.html','utf8');
const begin="if(a==='character'&&['kiavi','rien','custom'].includes(id)){";
const end="if(a==='clearavatar')";
const start=source.indexOf(begin),stop=source.indexOf(end,start);
assert.ok(start>=0&&stop>start&&source.indexOf(begin,start+1)<0,'unique character handler');
const handler=source.slice(start,stop);
function harness({character='',screen='profile',persist=true}={}){
  const picture='local-avatar',progress={xp:340,classic:['q1'],items:['item1']};
  const state={identity:{character,picture,name:'Jogador'},...progress};
  const log=[],persisted=[];
  const c={state,screen,save:()=>{log.push('save');if(persist)persisted.push(state.identity.character);return persist},
    go:x=>log.push('go:'+x),notice:x=>log.push(x)};
  vm.createContext(c);
  vm.runInContext('function choose(a,id){'+handler+'}',c);
  return {state,log,persisted,choose:(id,a='character')=>c.choose(a,id),picture,progress};
}
test('select Kiavi and persist official choice',()=>{
  const h=harness();h.choose('kiavi');
  assert.equal(h.state.identity.character,'kiavi');
  assert.deepEqual(h.persisted,['kiavi']);
  assert.deepEqual(h.log,['save','go:profile','Kiavi selecionada.']);
});
test('switch to Rien without losing personal avatar or progress',()=>{
  const h=harness({character:'kiavi'});h.choose('rien');
  assert.equal(h.state.identity.character,'rien');
  assert.equal(h.state.identity.picture,h.picture);
  assert.equal(h.state.xp,h.progress.xp);
  assert.equal(h.state.classic,h.progress.classic);
  assert.equal(h.state.items,h.progress.items);
  assert.deepEqual(h.persisted,['rien']);
});
test('return to personal avatar without deleting it',()=>{
  const h=harness({character:'rien'});h.choose('custom');
  assert.equal(h.state.identity.character,'');
  assert.equal(h.state.identity.picture,h.picture);
  assert.deepEqual(h.persisted,['']);
  assert.equal(h.log.at(-1),'Avatar pessoal ativado.');
});
for(const [previous,next] of [['kiavi','rien'],['rien','custom'],['','kiavi']]){
  test('failed save restores '+(previous||'custom')+' when choosing '+next,()=>{
    const h=harness({character:previous,persist:false});h.choose(next);
    assert.equal(h.state.identity.character,previous);
    assert.equal(h.state.identity.picture,h.picture);
    assert.deepEqual(h.persisted,[]);
    assert.deepEqual(h.log,['save','go:profile','Não foi possível salvar a escolha. O personagem anterior foi mantido.']);
  });
}
test('invalid choice does not modify selection',()=>{
  const h=harness({character:'kiavi'});h.choose('invalid');
  assert.equal(h.state.identity.character,'kiavi');assert.deepEqual(h.log,[]);
});
test('character action outside profile is ignored',()=>{
  const h=harness({character:'kiavi',screen:'play'});h.choose('rien');
  assert.equal(h.state.identity.character,'kiavi');assert.deepEqual(h.log,[]);
});
test('unrelated action is ignored',()=>{
  const h=harness();h.choose('kiavi','other');
  assert.equal(h.state.identity.character,'');assert.deepEqual(h.log,[]);
});
