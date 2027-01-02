const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),tag='<script id="strux-v24-expansion">',start=html.indexOf(tag)+tag.length,code=html.slice(start,html.indexOf('</script>',start));new vm.Script(code);
const a=code.indexOf('const HeroMotion27='),b=code.indexOf('// END V27 character motion',a);assert.ok(a>=0&&b>a);
let motion=true;const view={attrs:{},removeAttribute(k){delete this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
const c={view,D:{hidden:false},HeroAV21:{motion:()=>motion}};vm.createContext(c);vm.runInContext(code.slice(a,b)+'\nthis.rest=HeroMotion27;',c);const v=c.rest;
for(const id of ['home','regionbrief','flexao','flexphase','heroarchive']){v.enter('profile',id);assert.equal(view.attrs['data-v27-rest'],id);v.enter(id,id);assert.equal(view.attrs['data-v27-rest'],undefined);}
for(const id of ['play','flexquestion','trial','secret','flexlab','lab','profile','skills','result']){v.enter('home',id);assert.equal(view.attrs['data-v27-rest'],undefined);}
motion=false;v.enter('home','flexphase');assert.equal(view.attrs['data-v27-rest'],undefined);motion=true;c.D.hidden=true;v.enter('home','heroarchive');assert.equal(view.attrs['data-v27-rest'],undefined);c.D.hidden=false;v.enter('home','heroarchive');v.stop();assert.equal(view.attrs['data-v27-rest'],undefined);
const r={mode:'region',correct:3,ids:['a','b','c']},before=JSON.stringify(r);
assert.equal(v.resultTitle(r,true,false,null,true),'Região conquistada');
assert.equal(v.resultTitle(r,true,false,null,false),'Missão concluída');
assert.equal(v.resultTitle(r,false,false,null,false),'Fim da partida');
assert.match(v.milestone(r,true,true),/Primeira conclusão/);assert.match(v.milestone(r,true,false),/revisitada/);
assert.equal(v.milestone(r,false,false),'');assert.equal(v.milestone({mode:'trial'},true,true),'');
assert.equal(v.resultTitle({mode:'trial'},true,true,null,false),'Conquista registrada');assert.equal(v.resultTitle({mode:'tower'},false,false,{},false),'Relatório da arena');
assert.equal(JSON.stringify(r),before);
assert.ok(code.includes("const firstRegion=r.mode==='region'&&pass&&!state.regions.includes(r.region)")&&code.includes('HeroMotion27.milestone(r,pass,firstRegion)')&&code.includes('HeroMotion27.stop()'));
assert.ok(html.includes('strux-v27-character-motion')&&html.includes('v27-boj-rest 1.75s ease-in-out 2')&&html.includes('prefers-reduced-motion:reduce'));
console.log('PASS: finite motion, no question effects, motion/visibility gates, first/repeated region completion and unchanged state.');
