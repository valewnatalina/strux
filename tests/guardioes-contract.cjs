'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),test=require('node:test');
const src=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../index.html'),'utf8');
const start=src.indexOf('<script id="strux-campus-dogs">'),end=src.indexOf('</script>',start);
assert.ok(start>=0&&end>start);
const s=src.slice(start,end).split('\n');
const one=p=>{const l=s.find(l=>l.startsWith(p));assert.ok(l,p);return l};
const cfg=s.findIndex(l=>l.startsWith('const GuardiansConfig=')),stop=s.findIndex((l,i)=>i>cfg&&l==='});');assert.ok(cfg>=0&&stop>cfg);
const source=[one('const D=document,'),one('const sessions='),one('function key('),one('function get('),one('function save('),one('const count='),...s.slice(cfg,stop+1),one('const GuardianRules='),one('const GuardianAudio='),one('const GuardianMissions='),one('const MemoryRules='),one('const GuardianLab='),one('function guardianLabSvg('),one('function guardianLabView('),one('const GuardianComic='),one('function guardianBackdrop('),one('function guardianComicPanel('),one('function guardianReunion('),one('function guardianMission('),one('function guardianMemories('),one('function guardianYard('),one('function guardianEnding('),one('function rescue('),one('function mountCollection(')].join('\n');
const K='strux_campus_v1:fixture',E='strux_expansion_v1:fixture',other='strux_campus_v1:other',IDS=['pipoca','travesso','mel','grandao'];
function fixture(data={},fail=false,unreadable=[]){
 const readFailures=new Set(unreadable);
 const storage=new Map(Object.entries(data)),writes=[];
 const messages=[],dialogs=[];
 const el=(d,t,c,text)=>({tag:t,cls:c,textContent:text,ownerDocument:d,dataset:{},children:[],get isConnected(){return this.tag==='main'||!!this.parent?.isConnected},classList:{toggle(){},add(){}},setAttribute(){},click(){this.onclick?.()},append(...xs){for(const x of xs){if(x?.textContent)messages.push(x.textContent);if(x&&typeof x==='object'){x.parent=this;this.children.push(x)}}},remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null},replaceChildren(){for(const x of this.children)x.parent=null;this.children=[]},querySelector(q){return q===':scope > .cd-collection'?this.children.find(x=>x.cls==='cd-collection')??null:null}});
 const document={createTextNode:text=>({textContent:text})};
 const context=vm.createContext({document,activePlayer:{id:'fixture'},style(){},CampusMotion:{attach(){}},localStorage:{getItem:k=>{if(readFailures.has(k))throw Error('read unavailable');return storage.get(k)??null},setItem(k,v){if(fail)throw Error('quota');writes.push(k);storage.set(k,v)}},el,img:d=>el(d,'img'),btn:(d,t,fn)=>Object.assign(el(d,'button','',t),{onclick:fn}),guardianDialog:(d,t,render,afterClose)=>{const body=el(document,'div'),dialog={open:true,body,classList:{add(){}},close(){if(!this.open)return;this.open=false;afterClose?.()}};dialogs.push(dialog);render(body,dialog);return dialog}});
 vm.runInContext(source+'\nglobalThis.api={get,save,key,GuardianRules,guardianEnding,mountCollection,roster,GuardianMissions,MemoryRules,GuardianLab,GuardianComic,guardianBackdrop};',context,{timeout:2000});
 return {a:context.api,storage,writes,messages,dialogs,context,readFailures,parent:el(document,'main')};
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

function mapFixture(data={}){
 const storage=new Map(Object.entries(data)),rescues=[],observers=[],listeners=new Map();
 const document={};
 const el=(doc,tag,cls='',txt='')=>({
   tag,cls,ownerDocument:doc,dataset:{},style:{},children:[],changed:0,attrs:{},
   get textContent(){return this.value||''},set textContent(x){this.changed++;this.value=x},
   get isConnected(){return this===doc.body||!!this.parent?.isConnected},
   append(...xs){for(const x of xs){x.parent=this;this.children.push(x)}},
   after(x){x.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,x)},
   remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null},
   setAttribute(k,v){this.attrs[k]=v},querySelectorAll(){return []},getBoundingClientRect(){return {left:0,top:0,right:500,bottom:400,width:500,height:400}},
   value:txt
 });
 document.body=el(document,'body');
 const map=el(document,'div','map');document.body.append(map);
 class Observer{constructor(fn){this.fn=fn;this.disconnected=false;observers.push(this)}observe(){}disconnect(){this.disconnected=true}}
 document.defaultView={ResizeObserver:Observer,MutationObserver:Observer,addEventListener:(type,cb)=>listeners.set(type,cb),removeEventListener:(type,cb)=>{if(listeners.get(type)===cb)listeners.delete(type)},requestAnimationFrame:cb=>cb()};
 const c=vm.createContext({document,activePlayer:{id:'fixture'},style(){},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},el,btn:(doc,txt,fn)=>Object.assign(el(doc,'button','',txt),{onclick:fn}),rescue:(doc,k,id,cb)=>{const result={k,id,open:true,close(){this.open=false;cb()}};rescues.push(result);return result}});
 const mapStart=s.findIndex(l=>l.startsWith('function mountMap(')),mapEnd=s.findIndex((l,i)=>i>mapStart&&l.startsWith('// V58 Renderer:'));assert.ok(mapStart>=0&&mapEnd>mapStart);
 vm.runInContext([one('const D=document,'),one('const paw='),one('const sessions='),one('function key('),one('function get('),one('function save('),...s.slice(cfg,stop+1),one('const GuardianRules='),one('function chosen('),...s.slice(mapStart,mapEnd),'globalThis.api={mountMap};'].join('\n'),c,{timeout:2000});
 const zone=()=>document.body.children.find(n=>n.cls==='cd-zone');
 const status=()=>zone().children.find(n=>n.cls==='cd-copy').children[0];
 const find=()=>zone().children.find(n=>n.tag==='button');
 return {a:c.api,c,storage,map,document,rescues,observers,listeners,zone,status,find};
}

test('map resynchronizes progress and avoids unnecessary status mutations',()=>{
 const f=mapFixture();f.a.mountMap(f.map,'classic',true);const original=f.zone(),status=f.status(),before=status.changed;
 assert.equal(f.find().disabled,true);
 f.a.mountMap(f.map,'classic',true);assert.equal(f.zone(),original);assert.equal(status.changed,before);
 f.storage.set(E,JSON.stringify({flexao:{done:flex(9)}}));f.a.mountMap(f.map,'classic',true);
 assert.equal(f.zone(),original);assert.equal(f.find().disabled,false);assert.equal(status.changed,before+1);
 assert.match(status.textContent,/pista de resgate/);
});

test('map prevents stale profile actions and tears down previous mount on profile switch',()=>{
 const f=mapFixture({[E]:JSON.stringify({flexao:{done:flex(9)}})});f.a.mountMap(f.map,'classic',true);
 const oldZone=f.zone(),oldButton=f.find(),oldMarker=f.map.children[0],oldObservers=f.observers.slice();
 // The previous event handler must become inert as soon as the active profile changes.
 f.c.activePlayer={id:'other'};oldButton.onclick();assert.equal(f.rescues.length,0);
 f.c.activePlayer={id:'fixture'};f.find().onclick();assert.equal(f.rescues[0].k,K);
 f.c.activePlayer={id:'other'};
 f.a.mountMap(f.map,'classic',true);
 assert.notEqual(f.zone(),oldZone);assert.equal(oldZone.isConnected,false);assert.equal(oldMarker.isConnected,false);
 assert.equal(f.rescues[0].open,false);assert.ok(oldObservers.every(o=>o.disconnected));
 oldButton.onclick();assert.equal(f.rescues.length,1,'detached handler cannot activate an old profile');
 assert.equal(f.find().disabled,true);assert.equal(f.map.children.length,1);
 f.storage.set('strux_expansion_v1:other',JSON.stringify({flexao:{done:flex(9)}}));f.a.mountMap(f.map,'classic',true);
 f.find().onclick();assert.equal(f.rescues.at(-1).k,other);
 const before=f.zone();f.listeners.get('pagehide')();assert.equal(before.isConnected,false);assert.equal(f.rescues.at(-1).open,false);
 f.a.mountMap(f.map,'classic',true);assert.notEqual(f.zone(),before);
 assert.equal(f.document.body.children.filter(n=>n.cls==='cd-zone').length,1);
 const disconnected=f.zone();f.map.remove();f.observers.at(-1).fn();
 assert.equal(disconnected.isConnected,false);assert.ok(f.observers.slice(-3).every(o=>o.disconnected));
 f.document.body.append(f.map);f.a.mountMap(f.map,'classic',true);
 assert.equal(f.document.body.children.filter(n=>n.cls==='cd-zone').length,1);
});

test('detached collection controls are inert and old rescue closes on profile remount',()=>{
 const starting=JSON.stringify({v:1,found:{pipoca:'2027-01-01T00:00:00Z'},active:'pipoca'});
 const f=fixture({[K]:starting,[E]:JSON.stringify({flexao:{done:flex(27)}})});
 const walk=n=>[n,...n.children.flatMap(x=>x.children?walk(x):[])];
 f.a.mountCollection(f.parent,true);
 const old=f.parent.children[0],all=walk(old),select=all.find(x=>x.tag==='button'&&x.textContent==='Retirar da equipe'),rescue=all.find(x=>x.tag==='button'&&x.textContent==='Investigar pista'),pet=all.find(x=>x.tag==='button'&&x.textContent==='Fazer carinho');
 assert.ok(select&&rescue&&pet);
 rescue.click();const dlg=f.dialogs.at(-1);assert.ok(dlg?.open);
 f.context.activePlayer={id:'other'};
 // Even before the actual remount no previous profile may be mutated.
 for(const opt of walk(dlg.body).filter(n=>n.tag==='button'))opt.click();
 assert.equal(f.storage.get(K),starting);
 f.a.mountCollection(f.parent,true);
 assert.equal(dlg.open,false);assert.notEqual(f.parent.children[0],old);
 select.click();pet.click();rescue.click();
 assert.equal(f.storage.get(K),starting);assert.equal(f.writes.length,0);assert.equal(f.dialogs.length,1);
});
test('switch closes a collection dialog even when no stale answer was clicked',()=>{
 const f=fixture({[E]:JSON.stringify({flexao:{done:flex(9)}})});
 const walk=n=>[n,...n.children.flatMap(x=>x.children?walk(x):[])];
 f.a.mountCollection(f.parent,true);
 walk(f.parent).find(n=>n.tag==='button'&&n.textContent==='Investigar pista').click();
 const dlg=f.dialogs[0];assert.ok(dlg.open);
 f.context.activePlayer={id:'other'};f.a.mountCollection(f.parent,true);
 assert.equal(dlg.open,false);assert.equal(f.writes.length,0);
});

test('failed initial read cannot overwrite a stored guardian profile after access returns',()=>{
 const original=state({settings:{dialogue:false,motion:false,sound:true}});
 const f=fixture({[K]:original},false,[K]);const cached=f.a.get(K);
 assert.equal(cached.active,null);
 f.readFailures.delete(K);cached.active='pipoca';
 assert.equal(f.a.save(K),false,'unreadable initial snapshot must remain write-protected this session');
 assert.equal(f.storage.get(K),original);assert.deepEqual(f.writes,[]);
 assert.equal(f.a.save(other),true,'write protection must be per profile');
 const reload=fixture(Object.fromEntries(f.storage));assert.equal(reload.a.get(K).active,'mel');
 assert.equal(reload.a.get(K).settings.sound,true);
 assert.equal(reload.a.save(K),true,'valid reload restores normal writes');
});
test('invalid JSON, empty saved string and unknown versions are preserved without blocking absent profiles',()=>{
 for(const original of ['{broken','', 'null',JSON.stringify({v:2,found:{future:'preserve'}})]){
  const f=fixture({[K]:original});f.a.get(K).active='pipoca';
  assert.equal(f.a.save(K),false);
  assert.equal(f.storage.get(K),original);assert.deepEqual(f.writes,[]);
  assert.equal(f.a.save(other),true);
 }
 const f=fixture();assert.equal(f.a.save(K),true,'missing key represents an ordinary new profile');
 const valid=fixture({[K]:state()});assert.equal(valid.a.save(K),true);
});
test('initial read failure shows a collection warning without replacing raw data',()=>{
 const f=fixture({[K]:state()},false,[K]);
 assert.equal(f.a.save(K),false,'save before an explicit read still detects the blocked snapshot');
 f.a.mountCollection(f.parent,true);
 assert.ok(f.messages.some(m=>m.includes('Nenhuma alteração será salva nesta sessão')));
 assert.equal(f.storage.get(K),state());assert.deepEqual(f.writes,[]);
 f.context.activePlayer={id:'other'};f.a.mountCollection(f.parent,true);
 const walk=n=>[n,...n.children.flatMap(x=>x.children?walk(x):[])];
 assert.ok(!walk(f.parent).some(n=>n.textContent?.includes('Nenhuma alteração será salva nesta sessão')));
});


test('courtyard reveals only rescued dogs and visits never write progress',()=>{
 const initial=JSON.stringify({v:1,found:{pipoca:'2027-01-01T00:00:00Z'},active:'pipoca',settings:{dialogue:true,motion:false,sound:false}});
 const f=fixture({[K]:initial});f.a.mountCollection(f.parent,true);
 const walk=n=>[n,...n.children.flatMap(x=>x.children?walk(x):[])];
 const yard=walk(f.parent).find(n=>n.cls==='cd-yard');assert.ok(yard);
 const buttons=walk(yard).filter(n=>n.tag==='button');assert.equal(buttons.length,1);assert.equal(buttons[0].textContent,'Visitar Pipoca');
 buttons[0].click();assert.ok(walk(yard).some(n=>n.textContent?.includes('canto de sombra')));assert.equal(f.storage.get(K),initial);assert.deepEqual(f.writes,[]);
 f.context.activePlayer={id:'other'};f.a.mountCollection(f.parent,true);const before=walk(yard).find(n=>n.cls==='cd-yard-status').textContent;buttons[0].click();assert.equal(walk(yard).find(n=>n.cls==='cd-yard-status').textContent,before);assert.deepEqual(f.writes,[]);
 const next=walk(f.parent).find(n=>n.cls==='cd-yard');assert.ok(walk(next).some(n=>n.textContent?.includes('Resgate um guardião')));assert.equal(walk(next).filter(n=>n.tag==='button').length,0);
});

const walkMemory=n=>[n,...n.children.flatMap(x=>x.children?walkMemory(x):[])];
const clickText=(root,label)=>{const b=walkMemory(root).find(n=>n.tag==='button'&&n.textContent===label);assert.ok(b,label);b.click();return b};
const memoryPanel=f=>walkMemory(f.parent).find(n=>n.cls==='cd-memories');
test('legacy memory state, filtering, no duplicate reward and isolated persistence',()=>{
 const f=fixture({[K]:state({memories:['mel','mel','unknown',null]})});
 assert.equal(JSON.stringify(f.a.get(K).memories),'["mel"]');
 assert.equal(f.a.MemoryRules.finish(K,'unknown'),false);
 assert.equal(f.a.MemoryRules.finish(K,'mel'),true);assert.equal(f.writes.length,0);
 const xp=f.a.GuardianRules.xp(K,'mel');
 assert.equal(f.a.MemoryRules.finish(K,'pipoca'),true);assert.equal(f.writes.length,1);
 assert.equal(f.a.GuardianRules.xp(K,'mel'),xp);
 assert.equal(JSON.stringify(f.a.get(other).memories),'[]');
 const reload=fixture(Object.fromEntries(f.storage));assert.equal(JSON.stringify(reload.a.get(K).memories),'["mel","pipoca"]');
 const partial=fixture({[K]:JSON.stringify({v:1,found:{pipoca:'2027-01-01T00:00:00Z'},memories:['mel','pipoca']})});
 assert.equal(JSON.stringify(partial.a.get(K).memories),'["pipoca"]');assert.equal(partial.a.MemoryRules.finish(K,'mel'),false);
});
test('all four investigations require two correct choices and do not grant academic progress',()=>{
 const f=fixture({[K]:state()});f.a.mountCollection(f.parent,true);
 for(const id of IDS){
  const m=f.a.GuardianMissions[id],card=walkMemory(memoryPanel(f)).find(n=>n.cls==='cd-memory-card'&&walkMemory(n).some(x=>x.textContent===m.title));
  clickText(card,'Iniciar investigação');const d=f.dialogs.at(-1);
  const before=f.writes.length;
  clickText(d.body,m.steps[0].options[(m.steps[0].answer+1)%3]);assert.equal(f.writes.length,before);
  const old=clickText(d.body,m.steps[0].options[m.steps[0].answer]);old.click();
  const next=clickText(d.body,'Continuar investigação');next.click();assert.equal(f.writes.length,before);
  clickText(d.body,m.steps[1].options[m.steps[1].answer]);assert.equal(f.writes.length,before+1);
  clickText(d.body,'Guardar lembrança');clickText(d.body,'Voltar às memórias');
  const updated=walkMemory(memoryPanel(f)).find(n=>n.cls==='cd-memory-card'&&walkMemory(n).some(x=>x.textContent===m.title));
  clickText(updated,'Rever memória');clickText(f.dialogs.at(-1).body,'Voltar às memórias');assert.equal(f.writes.length,before+1);
 }
 assert.equal(f.a.get(K).memories.length,4);assert.ok(walkMemory(memoryPanel(f)).some(n=>n.cls==='cd-memory-final'));
 assert.equal(f.a.GuardianRules.xp(K,'mel'),13);
});
test('failed save rolls back memory and stale mission choices cannot write',()=>{
 const f=fixture({[K]:state()},true);f.a.mountCollection(f.parent,true);
 const m=f.a.GuardianMissions.pipoca;clickText(memoryPanel(f),'Iniciar investigação');
 const d=f.dialogs.at(-1);clickText(d.body,m.steps[0].options[m.steps[0].answer]);clickText(d.body,'Continuar investigação');
 const last=clickText(d.body,m.steps[1].options[m.steps[1].answer]);assert.equal(f.a.get(K).memories.length,0);assert.deepEqual(f.writes,[]);
 assert.ok(walkMemory(d.body).some(n=>n.textContent?.includes('Não foi possível salvar a memória')));
 f.context.activePlayer={id:'other'};f.a.mountCollection(f.parent,true);assert.equal(d.open,false);last.click();assert.deepEqual(f.writes,[]);
});

test('seven lab models preserve exact equilibrium, moment and displacement at the required targets',()=>{
 const f=fixture(),L=f.a.GuardianLab;
 const a=L.read('pipoca',0,2),b=L.read('pipoca',1,0.5);
 assert.equal(a.A,40);assert.equal(a.B,40);assert.equal(a.pass,true);
 assert.equal(b.A,70);assert.equal(b.B,10);assert.equal(b.pass,true);assert.equal(L.read('pipoca',1,2).pass,false);
 for(const x of [0,.5,1,1.5,2,2.5,3,3.5,4])for(const id of ['pipoca','grandao']){const r=L.read(id,0,x);assert.equal(r.A+r.B,r.P);assert.ok(r.A>=0&&r.B>=0)}
 assert.ok(Math.abs(L.read('travesso',0,.3).M-3)<1e-9);assert.ok(Math.abs(L.read('travesso',1,5).M-3)<1e-9);
 assert.equal(L.read('mel',0,2).position,8);assert.equal(L.read('mel',1,3).distance,6);
 assert.equal(L.read('grandao',0,1).B,30);assert.equal(L.spec('grandao',1),null);
 for(const raw of [NaN,Infinity,-1,4.1,.25])assert.equal(L.read('pipoca',0,raw),null);
 assert.equal(L.read('unknown',0,1),null);
});
test('visual verification uses the same completion gate and no extra rewards',()=>{
 const f=fixture({[K]:state()});f.a.mountCollection(f.parent,true);
 clickText(memoryPanel(f),'Iniciar investigação');const d=f.dialogs.at(-1);
 const lab=()=>walkMemory(d.body).find(n=>n.cls==='cd-lab-mini');
 const move=v=>{const range=walkMemory(lab()).find(n=>n.type==='range');range.value=String(v);range.oninput()};
 clickText(lab(),'Verificar modelo');assert.equal(f.writes.length,0);
 move(2);clickText(lab(),'Verificar modelo');clickText(d.body,'Continuar investigação');
 move(1);clickText(lab(),'Verificar modelo');assert.equal(f.writes.length,1);
 clickText(d.body,'Guardar lembrança');clickText(d.body,'Voltar às memórias');
 assert.equal(JSON.stringify(f.a.get(K).memories),'["pipoca"]');assert.equal(f.a.GuardianRules.xp(K,'mel'),13);
});

test('five original scenery backdrops are distinct, offline and decorative',()=>{
 const f=fixture();const art=['pipoca','travesso','mel','grandao','yard'].map(f.a.guardianBackdrop);
 assert.equal(new Set(art).size,5);
 for(const svg of art){assert.ok(svg.startsWith('<svg'));assert.ok(svg.endsWith('</svg>'));assert.ok(svg.includes('aria-hidden="true"'));assert.ok(!/<image|<script|https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(svg))}
});
test('comic panels follow investigation phase without changing the memory gate',()=>{
 const f=fixture({[K]:state()});f.a.mountCollection(f.parent,true);clickText(memoryPanel(f),'Iniciar investigação');
 const d=f.dialogs.at(-1),c=f.a.GuardianComic.pipoca,m=f.a.GuardianMissions.pipoca;
 assert.ok(walkMemory(d.body).some(n=>n.textContent===c.opening));
 clickText(d.body,m.steps[0].options[m.steps[0].answer]);clickText(d.body,'Continuar investigação');
 assert.ok(walkMemory(d.body).some(n=>n.textContent===c.discovery));assert.equal(f.writes.length,0);
 clickText(d.body,m.steps[1].options[m.steps[1].answer]);clickText(d.body,'Guardar lembrança');
 assert.ok(walkMemory(d.body).some(n=>n.textContent===c.ending));assert.ok(walkMemory(d.body).some(n=>n.textContent?.includes(c.line)));
 assert.equal(f.writes.length,1);
});
test('reunion has four frames, respects dialogue and mentions memories only when collected',()=>{
 const f=fixture({[K]:state({memories:IDS,settings:{dialogue:false,motion:false,sound:false}}),[E]:JSON.stringify({flexao:{done:flex(90)}})});
 f.a.guardianEnding(f.context.document,K);
 const body=f.dialogs.at(-1).body;
 assert.equal(walkMemory(body).filter(n=>n.cls==='cd-reunion-frame').length,4);
 assert.ok(walkMemory(body).some(n=>n.textContent?.includes('As quatro lembranças')));
 assert.ok(!walkMemory(body).some(n=>n.textContent?.includes('Eu conheço um atalho')));
});
