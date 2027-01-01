'use strict';
// Execute only the Flexao definitions from the portal, in a VM without DOM/network.
// Verify generic physics, inventory and progression; never log catalog answers.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const lines=fs.readFileSync(process.env.STRUX_INDEX||require('node:path').join(__dirname,'../index.html'),'utf8').split('\n');
const i=lines.findIndex(x=>x.startsWith('const Flexao=')),j=lines.findIndex((x,k)=>k>i&&x==='})();');
assert(i>=0&&j>i,'Flexao module anchors');
const ctx=vm.createContext({});vm.runInContext(lines.slice(i,j+1).join('\n')+'\nglobalThis.out=Flexao;',ctx,{timeout:1000});
const {Q,GameState,BeamModels,PhysicsEngine,Config}=ctx.out;
test('90 unique questions and 12 phases with valid selection counts',()=>{assert.equal(Q.length,90);assert.equal(new Set(Q.map(q=>q.id)).size,90);assert.equal(Config.names.length,12);assert.equal(Config.refs.length,12);for(let p=0;p<12;p++)assert.equal(Q.filter(q=>q.phase===p).length,p<6?5:10);});
const near=(x,y,label)=>assert.ok(Math.abs(x-y)<=Math.max(1e-9,Math.abs(y)*1e-10),label);
test('all 3 beam models: equilibrium, boundary conditions, jump and derivative',()=>{let cases=0;for(const model of ['simple','cantilever','prop'])for(const L of [2,5,10])for(const P of [0,12,40])for(const f of [.1,.5,.9])for(const w of [0,3,8]){
 const a=L*f,EI=2100,r=BeamModels.solve(model,L,P,a,w,EI);near(r.A+r.B,P+w*L,'vertical force balance');near(r.M(0),r.MA,'left moment');near(r.M(L),0,'right moment');near(r.MA,r.B*L-P*a-w*L*L/2,'moment balance');near(r.v(0),0,'left displacement');if(model!=='cantilever')near(r.v(L),0,'right displacement');else near(r.B,0,'free-end reaction');
 near(r.V(a)-r.V(a,true),P,'shear jump');for(const z of [.03,.35,.67,.97]){const x=L*z;if(Math.abs(x-a)<1e-5)continue;const d=1e-5;assert.ok(Math.abs((r.M(x+d)-r.M(x-d))/(2*d)-r.V(x))<1e-5,'dM/dx=V');}cases++}assert.equal(cases,243);});
test('canonical lab deflections match closed forms with kN, m and kN*m² units',()=>{const L=6,P=12,w=3,EI=2000;let r=BeamModels.solve('simple',L,P,L/2,0,EI);near(r.v(L/2),P*L**3/(48*EI),'central point');r=BeamModels.solve('simple',L,0,0,w,EI);near(r.v(L/2),5*w*L**4/(384*EI),'uniform simple');r=BeamModels.solve('cantilever',L,P,L,0,EI);near(r.v(L),P*L**3/(3*EI),'point end');r=BeamModels.solve('cantilever',L,0,0,w,EI);near(r.v(L),w*L**4/(8*EI),'uniform cantilever');r=BeamModels.solve('prop',L,0,0,w,EI);near(r.B,3*w*L/8,'propped reaction');near(r.v(L),0,'propped compatibility');});
test('phase locks preserve completion; adaptive practice does not unlock new phases',()=>{let s=GameState.fresh();assert.ok(GameState.unlocked(s,0));assert.ok(!GameState.unlocked(s,1));for(const q of Q.filter(q=>q.phase===0))GameState.record(s,q,true,false);assert.equal(s.done.length,0);assert.ok(!GameState.unlocked(s,1));for(const q of Q.filter(q=>q.phase===0)){GameState.record(s,q,true,true);GameState.record(s,q,true,true)}assert.equal(s.done.length,5);assert.ok(GameState.unlocked(s,1));assert.ok(!GameState.unlocked(s,2));});
