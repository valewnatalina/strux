const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync('index.html','utf8'),tag='<script id="strux-v24-expansion">',start=h.indexOf(tag)+tag.length,code=h.slice(start,h.indexOf('</script>',start));
new vm.Script(code);
const a=code.indexOf('const HeroPowers22='),b=code.indexOf('// END V22 hero powers',a);assert.ok(a>=0&&b>a);
const state={xp:200,identity:{character:'kiavi',heroPowers:[]}},c={state,PlayerNarrative18:{get:()=>({id:state.identity.character,name:state.identity.character})},esc:String,button:()=>''};vm.createContext(c);vm.runInContext(code.slice(a,b)+'\nthis.powers=HeroPowers22;',c);const p=c.powers;
const run=(mode='region')=>({mode,feedback:null,i:0,boss:65,maxBoss:65});
assert.equal(p.unlock(state,'pulse'),false);assert.equal(p.unlock(state,'web'),false);assert.equal(p.unlock(state,'kick'),true);assert.equal(p.unlock(state,'kick'),false);
let r=run();assert.equal(p.arm(state,r,'kick'),true);assert.equal(p.bonus(state,r,true),3);assert.equal(p.bonus(state,r,false),0);assert.equal(p.arm(state,r,'kick'),false);r.i++;assert.equal(p.bonus(state,r,true),0);assert.equal(p.arm(state,r,'kick'),false);
state.xp=400;assert.equal(p.unlock(state,'web'),true);r=run('tower');assert.equal(p.arm(state,r,'web'),true);assert.equal(p.bonus(state,r,false),5);assert.equal(p.bonus(state,r,true),0);
state.identity.character='rien';assert.equal(p.bonus(state,r,false),0);assert.equal(p.arm(state,r,'resonance'),false);assert.equal(p.unlock(state,'pulse'),true);assert.equal(p.unlock(state,'resonance'),true);r=run();assert.equal(p.arm(state,r,'pulse'),true);assert.equal(p.bonus(state,r,true),3);
for(const m of ['trial','secret','nightmare','duel','train','clock','event']){r=run(m);assert.equal(p.arm(state,r,'pulse'),false);assert.equal(p.arm(state,r,'resonance'),false);r.heroPower={id:'pulse',at:0};assert.equal(p.bonus(state,r,true),0);assert.equal(p.normalizeRun(r.heroPower,r),null)}
r=run('survive');assert.equal(p.arm(state,r,'pulse'),false);assert.equal(p.arm(state,r,'resonance'),true);assert.equal(p.bonus(state,r,false),5);
assert.equal(p.normalize(['web','kick','kick','bogus'],200).join(','),'kick');assert.equal(p.normalize(undefined,999).length,0);
assert.equal(p.normalizeRun({id:'pulse',at:4},run()),null);assert.equal(p.normalizeRun({id:'pulse',at:0},run()).id,'pulse');
assert.equal(p.avatar(),'docs/assets/characters/rien.jpg');state.identity.character='';assert.equal(p.avatar(),'');
assert.ok(code.includes('Math.max(HeroPowers22.bonus(state,r,true),')&&code.includes('+HeroPowers22.bonus(state,r,false)')&&code.includes('x.run.heroPower=HeroPowers22.normalizeRun'));
assert.ok(h.includes('v22-classic-avatar')&&h.includes('strux-v22-hero-powers'));
console.log('PASS: unlock levels, hero isolation, one activation, limited damage/defense, restricted modes, migration and avatar.');
