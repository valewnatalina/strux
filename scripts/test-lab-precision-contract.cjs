'use strict';
// Independent deterministic regression across load positions, zero loads and mixed loading.
// Run with the lab QA patch applied. Does not execute DOM or contact any service.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8');
const physics=html.match(/ const PhysicsEngine=Object\.freeze\([^\n]+/)[0],beam=html.match(/ const BeamModels=Object\.freeze\([^\n]+/)[0];
const start=html.indexOf(' const LabPrecision='),end=html.indexOf(' const labState=',start);
assert(start>=0&&end>start,'Apply the laboratory precision proposal before running this contract.');
const {BeamModels,LabPrecision}=new Function(physics+'\n'+beam+'\n'+html.slice(start,end)+'\nreturn {BeamModels,LabPrecision};')();
let cases=0,checks=0;
function eq(a,b,eps=1e-7){assert(Number.isFinite(a)&&Number.isFinite(b));assert(Math.abs(a-b)<=eps*Math.max(1,Math.abs(a),Math.abs(b)),`${a} != ${b}`);checks++}
for(const model of ['simple','cantilever','prop'])for(const L of [1,4,9.5])for(const ratio of [0,.01,1/3,.5,.79,.99,1])for(const P of [0,.125,39.5])for(const w of [0,.07,12])for(const EI of [23,2000]){
 const a=ratio*L,R=BeamModels.solve(model,L,P,a,w,EI),ex=LabPrecision.extrema(model,L,P,a,w,EI,R);
 cases++;
 eq(R.A+R.B,P+w*L);
 eq(R.B*L-R.MA,P*a+w*L*L/2);
 eq(R.v(0),0);if(model!=='cantilever')eq(R.v(L),0);
 if(model==='simple')eq(R.M(0),0);else eq(LabPrecision.slope(model,L,P,a,w,EI,R.B,0),0);
 eq(R.M(L),0);eq(R.V(a)-R.V(a,true),P);
 let denseM=0,denseD=0;for(let i=0;i<=1000;i++){const x=L*i/1000;denseM=Math.max(denseM,Math.abs(R.M(x)));denseD=Math.max(denseD,Math.abs(R.v(x)*1000));}
 assert(ex.M.x>=0&&ex.M.x<=L&&ex.D.x>=0&&ex.D.x<=L);
 eq(ex.M.y,R.M(ex.M.x));eq(ex.D.y,R.v(ex.D.x)*1000);
 assert(Math.abs(ex.M.y)+1e-8*Math.max(1,denseM)>=denseM,'Moment peak below dense reference');
 assert(Math.abs(ex.D.y)+1e-8*Math.max(1,denseD)>=denseD,'Displacement peak below dense reference');checks+=3;
 for(const r of [.15,.37,.63,.85]){let x=L*r,h=L*1e-5;if(Math.abs(x-a)<=2*h)continue;
 eq((R.M(x+h)-R.M(x-h))/(2*h),R.V(x),1e-6);
 eq((R.v(x+h)-R.v(x-h))/(2*h),LabPrecision.slope(model,L,P,a,w,EI,R.B,x),2e-6);
 }
}
console.log(JSON.stringify({cases,checks,dense_points_per_case:1001}));
