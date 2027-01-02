'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{engine}=require('./patch-variable-lab-05.cjs');
let checks=0;const eq=(a,b,t=1e-9)=>{assert(Number.isFinite(a)&&Math.abs(a-b)<=t*Math.max(1,Math.abs(b)),a+' != '+b);checks++};
const base={L:1000,r1:20,r2:12,mod:200,f:.4,P:24,q:0,profile:'uniform'};
for(const type of ['ax','tor']){
 const ax=type==='ax',k=ax?2:4,C=ax?Math.PI:Math.PI/2,stiff=base.mod*1000*C*base.r1**k;
 let s=engine.solve(type,base);eq(s.displacement(base.L),base.P*1000*base.L/stiff);
 s=engine.solve(type,{...base,P:0,q:20});eq(s.displacement(base.L),20*base.L**2/(2*stiff));
 s=engine.solve(type,{...base,profile:'step'});eq(s.displacement(base.L),base.P*1000*(base.L*base.f/(base.mod*1000*C*base.r1**k)+base.L*(1-base.f)/(base.mod*1000*C*base.r2**k)));
 eq(s.effort(s.cut),base.P);eq(s.stiffness(s.cut,'left')/s.stiffness(s.cut,'right'),(base.r1/base.r2)**k);
 eq(s.displacement(s.cut),base.P*1000*s.cut/stiff);
 s=engine.solve(type,{...base,profile:'taper'});const exact=ax?base.L/(base.r1*base.r2):base.L*(base.r2**2+base.r1*base.r2+base.r1**2)/(3*base.r1**3*base.r2**3);eq(s.displacement(base.L),base.P*1000*exact/(base.mod*1000*C));
 for(const r2 of [5,12,19.99999,20,20.00001,21.6,60])for(const P of [-24,0,24])for(const q of [-50,0,50])for(const profile of ['uniform','step','taper']){
  const p={...base,r2,P,q,profile},s=engine.solve(type,p);
  // Independent Simpson integral on smooth intervals, splitting the stepped discontinuity.
  const integrate=(a,b,endSide)=>{const n=400,dx=(b-a)/n;let sum=s.rate(a,'right')+s.rate(b,endSide);for(let i=1;i<n;i++)sum+=(i%2?4:2)*s.rate(a+i*dx);return sum*dx/3};
  for(const x of [0,137,400,731,1000]){
   const integral=profile==='step'&&x>s.cut?integrate(0,s.cut,'left')+integrate(s.cut,x,'right'):integrate(0,x,profile==='step'&&x===s.cut?'left':'right');
   eq(s.displacement(x),integral,2e-7);
   eq(s.effort(x),P+q*(p.L-x)/1000);
   if(x>0&&x<p.L&&!(profile==='step'&&x===s.cut))eq((s.displacement(x+.001)-s.displacement(x-.001))/.002,s.rate(x),1e-7);
  }
 }
}
assert.throws(()=>engine.solve('ax',{...base,r1:0}));assert.throws(()=>engine.solve('tor',{...base,L:0}));
console.log('Variable lab: '+checks+' independent numerical checks passed.');
const html=fs.readFileSync(process.argv[2]||'index.html','utf8'),a=html.indexOf('const VariableLab05='),b=html.indexOf('// V69 — MaterialDB',a);assert(a>=0&&b>a);
new Function(html.slice(a,b));
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1150,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const css=html.match(/<style id="qa-variable-lab-05">([\s\S]*?)<\/style>/)[1];
 await page.setContent('<style>body{background:#122218;font-family:system-ui}'+css+'</style><div id="qa05VariableLab"></div>');
 await page.addScriptTag({content:html.slice(a,b)+'\nVariableLab05.mount(document.getElementById("qa05VariableLab"));'});
 assert.equal(await page.locator('#qa05Charts svg').count(),4);
 const set=async(id,value)=>{const x=page.locator('#qa05-'+id);await x.fill(String(value));await x.press('Enter')};
 await set('P',24.125);await set('r1',20.25);await set('r2',12.125);await set('f',43.25);
 await page.locator('#qa05Joint').click();assert.match(await page.locator('#qa05X').textContent(),/432,5 mm/);
 const metric=page.locator('#qa05Metrics strong').nth(2);assert.match(await metric.textContent(),/12,125 mm/);
 await page.locator('#qa05Side').selectOption('left');assert.match(await metric.textContent(),/20,25 mm/);
 await page.locator('#qa05Save').click();assert.equal(await page.locator('[data-qa05-ref]').count(),4);
 await page.locator('#qa05Profile').selectOption('taper');await set('q',-42.5);assert.equal(await page.locator('[data-qa05-ref]').count(),4);
 assert.match(await page.locator('#qa05Eq').textContent(),/r₁ \+ \(r₂/);
 await page.locator('#qa05Type').selectOption('tor');assert.equal(await page.locator('[data-qa05-ref]').count(),0);assert.match(await page.locator('#qa05Eq').textContent(),/πr\(x\)⁴\/2/);
 await page.locator('[data-preset="distributed"]').click();assert.equal(await page.locator('#qa05-P').inputValue(),'0');
 await page.setViewportSize({width:390,height:844});assert(!/NaN|Infinity/.test(await page.locator('#qa05Charts').innerHTML()));
 const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,view:innerWidth}));assert(width.scroll<=width.view+2,JSON.stringify(width));assert.equal(errors.length,0,errors.join('\n'));
 console.log('Variable lab Chromium: exact inputs, sides of discontinuity, reference, signed loads, torsion, mobile.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
