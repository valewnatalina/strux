const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),tag='<script id="strux-v24-expansion">',start=html.indexOf(tag)+tag.length,code=html.slice(start,html.indexOf('</script>',start));new vm.Script(code);
const a=code.indexOf('const HeroCinematic24='),b=code.indexOf('// END V24 cinematic presentation',a);assert.ok(a>=0&&b>a);
const state={identity:{character:'kiavi'},xp:399,coins:10,run:{mode:'region',maxBoss:65,boss:12,heroPower:{id:'kick',at:0},i:0}};
const c={PlayerNarrative18:{get:()=>state.identity.character?{id:state.identity.character,name:state.identity.character==='kiavi'?'Kiavi':'Rien'}:null},esc:String};
vm.createContext(c);vm.runInContext(code.slice(a,b)+'\nthis.cinema=HeroCinematic24;',c);
const v=c.cinema;
for(const id of ['kiavi','rien']){state.identity.character=id;const before=JSON.stringify(state);assert.match(v.battle(state.run),new RegExp('data-hero="'+id+'"'));assert.match(v.battle(state.run),/aria-hidden="true"/);assert.match(v.outcome(state.run,true),/MISSÃO CONCLUÍDA/);assert.match(v.outcome(state.run,false),/MISSÃO NÃO CONCLUÍDA/);assert.equal(JSON.stringify(state),before);}
for(const mode of ['trial','secret','nightmare','train','duel','survive','tower','event','clock']){assert.equal(v.battle({mode,maxBoss:65}),'');assert.equal(v.outcome({mode},true),'');}
state.identity.character='';assert.equal(v.battle(state.run),'');assert.equal(v.outcome(state.run,false),'');
assert.equal(v.cue('kick'),'kiaviArm');assert.equal(v.cue('web'),'kiaviGuardArm');assert.equal(v.cue('pulse'),'rienArm');assert.equal(v.cue('resonance'),'rienGuardArm');
for(const anchor of ["HeroCinematic24.battle(r)","HeroCinematic24.outcome(r,pass)","HeroCinematic24.cue(id)","mark('.v24-combat-effect',ok?'attack':'defend')","PODER PREPARADO","role=\"status\""])assert.ok(code.includes(anchor),anchor);
assert.ok(html.includes('strux-v24-hero-cinematics')&&html.includes('prefers-reduced-motion:reduce'));
console.log('PASS: regional cinematics, hero identity, outcome, distinct activation cues and no state mutation.');
