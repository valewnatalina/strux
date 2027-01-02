'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const src=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../index.html'),'utf8');
const start=src.indexOf('<script id="strux-campus-dogs">'),end=src.indexOf('</script>',start);
assert.ok(start>=0&&end>start);
const s=src.slice(start,end).split('\n');
const one=p=>{const l=s.find(l=>l.startsWith(p));assert.ok(l,p);return l};
const cfg=s.findIndex(l=>l.startsWith('const GuardiansConfig=')),stop=s.findIndex((l,i)=>i>cfg&&l==='});');assert.ok(cfg>=0&&stop>cfg);
const source=[one('const D=document,'),one('const sessions='),one('function key('),one('function get('),one('function save('),one('const count='),...s.slice(cfg,stop+1),one('const GuardianRules='),one('function guardianEnding('),one('function mountCollection(')].join('\n');
const K='strux_campus_v1:fixture',E='strux_expansion_v1:fixture',other='strux_campus_v1:other',IDS=['pipoca','travesso','mel','grandao'];
function fixture(data={},fail=false){
 const storage=new Map(Object.entries(data)),writes=[];
 const messages=[];
 const el=(d,t,c,text)=>({tag:t,cls:c,textContent:text,ownerDocument:d,dataset:{},children:[],classList:{toggle(){}},setAttribute(){},click(){this.onclick?.()},append(...xs){for(const x of xs){if(x?.textContent)messages.push(x.textContent);if(x&&typeof x==='object'){x.parent=this;this.children.push(x)}}},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this)},querySelector(q){return q===':scope > .cd-collection'?this.children.find(x=>x.cls==='cd-collection')??null:null}});
 const document={createTextNode:text=>({textContent:text})};
 const context=vm.createContext({document,activePlayer:{id:'fixture'},style(){},CampusMotion:{attach(){}},localStorage:{getItem:k=>storage.get(k)??null,setItem(k,v){if(fail)throw Error('quota');writes.push(k);storage.set(k,v)}},el,img:d=>el(d,'img'),btn:(d,t,fn)=>Object.assign(el(d,'button','',t),{onclick:fn}),guardianDialog:(d,t,render)=>render(el(),{close(){}})});
 vm.runInContext(source+'\nglobalThis.api={get,save,key,GuardianRules,guardianEnding,mountCollection,roster};',context,{timeout:2000});
 return {a:context.api,storage,writes,messages,context,parent:el(document,'main')};
}
const found=()=>Object.fromEntries(IDS.map(id=>[id,'2027-01-01T00:00:00Z']));
const state=(extra={})=>JSON.stringify({v:1,found:found(),active:'mel',friends:{mel:{actions:['carinho','conversa'],questions:['a0'],last:0}},...extra});
const flex=n=>Array.from({length:n},(_,i)=>'F'+String(i+1).padStart(2,'0'));
test('four persistent identifiers and inactive fifth preserved',()=>{let {a}=fixture();assert.equal(JSON.stringify(a.roster.filter(d=>d.active).map(d=>d.id).sort()),JSON.stringify([...IDS].sort()));assert.equal(a.roster.find(d=>d.id==='campus05').active,false)});
test('Flexão thresholds, deduplication and independent paths',()=>{for(const [n,dog] of [[9,'pipoca'],[27,'travesso'],[45,'mel'],[68,'grandao']]){const {a}=fixture({[E]:JSON.stringify({flexao:{done: flex(n-1)}})});assert.equal(a.GuardianRules.available(K,dog),false);const f=fixture({[E]:JSON.stringify({flexao:{done:[...flex(n),...flex(n),'F99']}})});assert.equal(f.a.GuardianRules.available(K,dog),true)}const {a}=fixture({[E]:JSON.stringify({regions:[0,1,2],classic:Array.from({length:125},(_,i)=>'5:q'+i),flexao:{done:flex(45)}})});assert.equal(a.GuardianRules.progress(K),50)});
test('legacy state and four one-time interactions survive reload',()=>{const f=fixture({[K]:state()});assert.equal(f.a.get(K).active,'mel');assert.equal(f.a.GuardianRules.xp(K,'mel'),13);for(const action of ['petisco','brincar']){assert.equal(f.a.GuardianRules.credit(K,'mel','actions',action),true);assert.equal(f.a.GuardianRules.credit(K,'mel','actions',action),false)}assert.equal(f.a.GuardianRules.xp(K,'mel'),23);const reload=fixture(Object.fromEntries(f.storage));assert.equal(reload.a.GuardianRules.xp(K,'mel'),23);assert.equal(reload.a.get(other).active,null);assert.equal(reload.a.GuardianRules.credit(other,'mel','actions','carinho'),false)});
test('failure of friendship persistence rolls back immediately',()=>{const f=fixture({[K]:state()},true);assert.equal(f.a.GuardianRules.credit(K,'mel','actions','petisco'),false);assert.equal(f.a.GuardianRules.xp(K,'mel'),13);assert.equal(f.storage.get(K),state())});
test('ending requires all dogs and progress; failed persistence does not mark seen',()=>{const data={[K]:state(),[E]:JSON.stringify({flexao:{done:flex(90)}})};let f=fixture({[K]:state(),[E]:JSON.stringify({flexao:{done:flex(89)}})});f.a.guardianEnding({},K);assert.equal(f.writes.length,0);const incomplete=found();delete incomplete.grandao;f=fixture({...data,[K]:state({found:incomplete})});f.a.guardianEnding({},K);assert.equal(f.writes.length,0);f=fixture(data,true);f.a.guardianEnding({},K);assert.equal(f.a.get(K).seenEnding,false);assert.equal(f.storage.get(K),data[K]);f=fixture(data);f.a.guardianEnding({},K);assert.equal(f.a.get(K).seenEnding,true);assert.equal(JSON.parse(f.storage.get(K)).seenEnding,true)});

test('collection remounts when equal-state profiles switch and binds actions to the new profile',()=>{
 const equal=state({friends:Object.fromEntries(IDS.map(id=>[id,{actions:[],questions:[],last:0}]))});
 const f=fixture({[K]:equal,[other]:equal});const {a,context,parent,storage,writes}=f;
 const walk=n=>[n,...n.children.flatMap(x=>x.children?walk(x):[])];
 a.mountCollection(parent,true);const first=parent.children[0];
 a.mountCollection(parent,true);assert.equal(parent.children[0],first,'same profile should reuse unchanged collection');
 context.activePlayer={id:'other'};a.mountCollection(parent,true);
 const second=parent.children[0];assert.notEqual(second,first,'equal-state second profile must remount');
 const select=walk(second).find(x=>x.tag==='button'&&x.textContent==='Retirar da equipe');assert.ok(select);
 select.click();assert.equal(writes.at(-1),other);assert.equal(JSON.parse(storage.get(other)).active,null);assert.equal(JSON.parse(storage.get(K)).active,'mel');
 context.activePlayer={id:'fixture'};a.mountCollection(parent,true);assert.notEqual(parent.children[0],second);
});
