// Regression: preserve V21 audiovisual hooks while rebasing Flexao map navigation.
'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {test}=require('node:test');
const html=fs.readFileSync('index.html','utf8');
const line=html.split('\n').find(s=>s.startsWith("  if(a==='flexfilter'"));
assert.ok(line,'Flexao action handler');
function harness({screen='flexao',reviewPage=0,pages=1,motion=true}={}){
 const calls=[];
 const c={calls,screen,reviewPage,reviewFilter:'errors',practice:{},selected:null,feedback:true,phase:0,
 Config:{names:['One','Two']},Q:[{id:'q1',phase:0},{id:'q2',phase:1}],
 GameState:{unlocked:(_,i)=>i===0},s:()=>({}),reviewPages:()=>pages,clamp:(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),
 go:x=>{calls.push(x);c.screen=x},
 HeroAV21:{motion:()=>motion,play:x=>calls.push('sound:'+x),transition:()=>calls.push('transition')},
 view:{querySelector:()=>({setAttribute:(k,v)=>calls.push(k+':'+v)})}};
 vm.createContext(c);vm.runInContext('function action(a,id){'+line,c);return c;
}
test('page action ignores other screens and cannot cause unexpected navigation',()=>{
 const c=harness();assert.equal(c.action('flexpage','next'),true);assert.deepEqual(c.calls,[]);assert.equal(c.reviewPage,0);
});
test('page action re-renders only when a valid page changes',()=>{
 const c=harness({screen:'flexreview',pages:2});c.action('flexpage','prev');c.action('flexpage','next');c.action('flexpage','next');
 assert.deepEqual(c.calls,['flexreview']);assert.equal(c.reviewPage,1);
});
test('unlocked region triggers boss entry after navigation; reduced motion omits decoration',()=>{
 const a=harness();assert.equal(a.action('flexphase','0'),true);assert.deepEqual(a.calls,['flexphase','data-v22:entry','sound:bossEntry']);
 const b=harness({motion:false});b.action('flexphase','0');assert.deepEqual(b.calls,['flexphase','sound:bossEntry']);
});
test('question transition and review origin survive, locked region and exercise remain inaccessible',()=>{
 const c=harness({screen:'flexreview'});c.action('flexphase','1');c.action('flexq','q2');assert.deepEqual(c.calls,[]);
 c.action('flexq','q1');assert.deepEqual(c.calls,['flexquestion','transition']);assert.equal(c.questionFrom,'flexreview');
 assert.equal(c.selected,'q1');assert.equal(c.feedback,null);assert.equal(c.practice,null);
});
