'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const patch=require('./patch-lab-qa.cjs');
const before=fs.readFileSync(process.argv[2]||'index.html','utf8');
const html=before.includes('id="qa-lab-precision-20270101"')?before:patch(before);
const physics=html.match(/ const PhysicsEngine=Object\.freeze\([^\n]+/)[0];
const beam=html.match(/ const BeamModels=Object\.freeze\([^\n]+/)[0];
const a=html.indexOf(' const LabPrecision='),b=html.indexOf(' const labState=',a);
assert(a>=0&&b>a);
const {BeamModels,LabPrecision}=new Function(physics+'\n'+beam+'\n'+html.slice(a,b)+'\nreturn {BeamModels,LabPrecision};')();
let count=0;
const eq=(actual,expected)=>{assert(Math.abs(actual-expected)<=1e-8*Math.max(1,Math.abs(expected)),actual+' != '+expected);count++};
for(const [model,L,P,a,w,EI,M,v] of [['simple',4,12,2,0,2000,12,8],['simple',4,0,0,3,2000,6,5],['cantilever',2,3,2,0,1000,6,8],['prop',6,0,0,8,2000,36,null]]){
 const R=BeamModels.solve(model,L,P,a,w,EI),ex=LabPrecision.extrema(model,L,P,a,w,EI,R);
 eq(Math.abs(ex.M.y),M);if(v!==null)eq(Math.abs(ex.D.y),v);eq(R.A+R.B,P+w*L);if(model!=='cantilever')eq(R.v(L),0);
}
for(const model of ['simple','cantilever','prop'])for(const a of [0,.7,2.13,4.6,6])for(const w of [0,1.3,8]){
 const L=6,P=12,EI=1000,R=BeamModels.solve(model,L,P,a,w,EI),ex=LabPrecision.extrema(model,L,P,a,w,EI,R);
 let peak=0;for(let i=0;i<=4000;i++)peak=Math.max(peak,Math.abs(R.v(L*i/4000)*1000));
 assert(Math.abs(ex.D.y)+1e-8>=peak,'Extremo não localizado');count++;
}
assert(html.includes('data-qa-exact')&&html.includes('qaLabCursor')&&html.includes('qa-lab-precision-20270101'));
console.log(count+' verificações numéricas concluídas; testes de navegador ainda necessários.');
