const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8'),tag='<script id="strux-v24-expansion">',start=h.indexOf(tag)+tag.length,code=h.slice(start,h.indexOf('</script>',start));new vm.Script(code);
const a=code.indexOf('const RealmAmbience25='),b=code.indexOf('// END V25 realm ambience',a);assert.ok(a>=0&&b>a);
let motion=true,realm='ax',sounds=[];
const view={dataset:{},removeAttribute(k){assert.equal(k,'data-v25-realm');delete this.dataset.v25Realm},querySelector(){return {dataset:{realm}}}};
const c={view,HeroAV21:{motion:()=>motion,play:x=>sounds.push(x)}};
vm.createContext(c);vm.runInContext(code.slice(a,b)+'\nthis.ambience=RealmAmbience25;',c);const v=c.ambience;
for(const [id,cue] of [['ax','realmAx25'],['tor','realmTor25'],['cal','realmCal25'],['mix','realmMix25']]){realm=id;sounds=[];v.enter('map','regionbrief');assert.equal(view.dataset.v25Realm,id);assert.deepEqual(sounds,[cue]);v.enter('regionbrief','regionbrief');assert.equal(view.dataset.v25Realm,undefined);assert.deepEqual(sounds,[cue]);}
sounds=[];v.enter('home','flexao');assert.equal(view.dataset.v25Realm,'flex');assert.deepEqual(sounds,['realmFlex25']);v.enter('flexphase','flexao');assert.equal(view.dataset.v25Realm,undefined);assert.equal(sounds.length,1);
for(const next of ['play','trial','secret','flexquestion','flexlab','settings','home','profile','result']){sounds=[];v.enter('map',next);assert.equal(view.dataset.v25Realm,undefined);assert.equal(sounds.length,0);}
realm='constructor';v.enter('map','regionbrief');assert.equal(sounds.length,0);
realm='tor';motion=false;v.enter('map','regionbrief');assert.equal(view.dataset.v25Realm,undefined);assert.deepEqual(sounds,['realmTor25']);
assert.ok(code.includes('RealmAmbience25.enter(previous,name)')&&h.includes('strux-v25-realm-ambience'));
for(const id of ['Ax','Tor','Cal','Mix','Flex'])assert.ok(code.includes('realm'+id+'25:'));
console.log('PASS: five entry themes, same-screen suppression, restricted views, reduced motion, safe route detection and syntax.');
