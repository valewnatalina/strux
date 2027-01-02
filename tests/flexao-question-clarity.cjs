'use strict';
// Independent calculation audit of the complete Flexao campaign, plus targeted renderer checks.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const html=fs.readFileSync('index.html','utf8');
const start=html.indexOf('const Flexao=(()=>{'),a=html.indexOf(' const PhysicsEngine=',start),b=html.indexOf(' const guardians=',a);
assert.ok(start>=0&&a>start&&b>a);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const c={esc,fmt:v=>Number(v).toLocaleString('pt-BR',{maximumFractionDigits:6}),window:{__struxV200Art:id=>'<img data-original="'+id+'">'}};
vm.createContext(c);vm.runInContext(html.slice(a,b)+'\nthis.bank=Q;',c);
const Q=c.bank,q=n=>Q[n-1],I=(b,h)=>b*h**3/12;
const ref={
  1:0,2:30*60**3/12,3:1,4:Math.PI*40**4/64,5:2,
  6:12*4/6,7:20*3/8,8:10*2/5,9:18*2/6*2,10:-8*2,
  11:4*5,12:3*6/2,13:2*8**2/8,14:6*6/4,15:6*6/4*3-(6*3/2)*1,
  16:800000*40/I(40,80),17:-2000000*25/I(60,100),18:1000000*25/(Math.PI*50**4/64),
  19:Math.sqrt(6*2000000/(40*120)),20:120*I(50,100)/50/1e6,
  21:4000/2e6,22:1.5e6/3000,23:12000*4**3/(48*2e6)*1000,24:3000*2**3/(3*1e6)*1000,25:5*3000*4**4/(384*2e6)*1000,
  26:0,27:(10000*2e6+100000*1e6)/1e9,28:100000*.002*.04,29:1,30:3*8/(2*4),
  31:21*5/7,32:24*3/9,33:10*8/5,34:14*10/7,35:24*5/8-24,36:15*6/10-15,
  37:20*5/8*5-20*2,38:30*3/10*4,39:8*Math.sqrt(3)/2,40:12*Math.sqrt(3)/2,
  41:5*6**2/8,42:4*9**2/8,43:3*8/2-3*2,44:4*10/2-4*7,
  45:8*6/4*2-8*2**3/(3*6),46:10*8/4*3-10*3**3/(3*8),
  47:9*6/3,48:12*9/3,49:6/Math.sqrt(3),50:12/Math.sqrt(3),
  51:1.8e6*45/I(45,90),52:4.8e6*60/I(80,120),
  53:2e6*30/(Math.PI*60**4/64),54:4e6*37.5/(Math.PI*75**4/64),
  55:-3e6*30/I(50,120),56:5e6*35/I(70,140),
  57:Math.sqrt(6*3e6/(60*100)),58:Math.sqrt(6*6e6/(80*125)),
  59:120*Math.PI*60**3/32/1e6,60:100*Math.PI*80**3/32/1e6,
  61:200000*.002/2,62:70000*.003/1.5,63:3e6/9000,64:1.8e6/6000,
  65:15000*2**2*4**2/(3*6*3e6)*1000,66:20000*3**2*5**2/(3*8*4e6)*1000,
  67:2000*3**4/(8*1.2e6)*1000,68:4000*5**4/(8*3e6)*1000,
  69:10000*4**2/(16*2e6),70:18000*6**2/(16*4e6),
  71:(10000*I(60,80)+70000*(I(60,100)-I(60,80)))/1e9,
  72:(12000*I(80,90)+100000*(I(80,120)-I(80,90)))/1e9,
  73:70000*.003*.045,74:110000*.002*.055,75:70/10,76:96/12,
  77:5*6000*4**4/(384*1.5e6)*1000,78:5*4000*6**4/(384*3e6)*1000,
  79:12000*4**3/(48*1.2e6)*1000,80:18000*6**3/(48*2.4e6)*1000,
  81:3*10/(2*5),82:3*18/(2*6),83:24*3**2*(18-3)/(2*6**3),
  84:20*6**2*(24-6)/(2*8**3),85:3*8*6/8,86:3*5*8/8,
  87:-4*6**2/8,88:-6*8**2/8,89:12*2**2*(18-2)/(2*6**3)+3*3*6/8,
  90:20*5**2*(24-5)/(2*8**3)+3*4*8/8
};
test('campaign retains 90 stable unique IDs in 12 regions',()=>{
 assert.equal(Q.length,90);assert.equal(new Set(Q.map(x=>x.id)).size,90);assert.equal(new Set(Q.map(x=>x.phase)).size,12);
 assert.equal(Object.keys(ref).length,90);
 for(let i=1;i<=90;i++){assert.equal(q(i).id,'F'+String(i).padStart(2,'0'));assert.ok(q(i).prompt&&q(i).why);}
});
for(let i=1;i<=90;i++)test('independent answer F'+String(i).padStart(2,'0'),()=>{
 const x=q(i);if(x.options){assert.equal(x.answer,ref[i]);assert.ok(x.answer>=0&&x.answer<x.options.length);}
 else assert.ok(Math.abs(x.answer-ref[i])<=1e-9*Math.max(1,Math.abs(ref[i])),x.id+': stored '+x.answer+' vs '+ref[i]);
});
test('signed stress and composite prompts declare their assumptions',()=>{
 for(const i of [55,56]){assert.match(q(i).prompt,/sagente/);assert.match(q(i).prompt,/y positivo para cima/);assert.match(q(i).prompt,/tração positiva/);}
 assert.match(q(26).prompt,/faces idênticas/);assert.match(q(27).prompt,/aderência perfeita/);
 for(const i of [28,73,74,75,76])assert.match(q(i).prompt,/aderência perfeita|perfeitamente aderidos/);
});
const r0=html.indexOf(' const Renderer=(()=>{',b),r1=html.indexOf(' let selected=',r0);
assert.ok(r0>b&&r1>r0);vm.runInContext(html.slice(r0,r1)+'\nthis.renderer=Renderer;',c);
const targets=[1,3,5,26,27,28,55,56,73,74,75,76];
for(const i of targets)test('focused technical SVG F'+String(i).padStart(2,'0'),()=>{
 const x=q(i),svg=c.renderer.figure(x.art,x.id);assert.match(svg,/v380-focused-figure/);assert.match(svg,/viewBox="0 0 640 252"/);assert.match(svg,/role="img" aria-label="[^"]+"/);assert.match(svg,/Esquema sem escala/);
 assert.doesNotMatch(svg,/undefined|NaN|data-original/);
 if(i===26)assert.doesNotMatch(svg,/>z<|>y<|stroke-dasharray="6 4"/);
 if(i===5)assert.doesNotMatch(svg,/normais ao eixo deformado/);
 if(i===55||i===56)assert.match(svg,/sagente/);
});
test('all unmodified figures retain original raster path',()=>{for(let i=1;i<=90;i++)if(!targets.includes(i))assert.equal(c.renderer.figure(q(i).art,q(i).id),'<img data-original="'+q(i).id+'">');});
const g0=html.indexOf('const FocusedFlexGuide='),g1=html.indexOf('const get=q=>FocusedFlexGuide',g0);assert.ok(g0>=0&&g1>g0);
vm.runInContext(html.slice(g0,g1)+'\nthis.focused=FocusedFlexGuide;',c);
test('focused solution guides use the exact requested physical quantity',()=>{
 assert.match(c.focused.F12[2],/RB = wL\/2/);assert.match(c.focused.F14[2],/RA = wₚL\/4/);
 for(const id of ['F47','F48'])assert.match(c.focused[id][2],/RB = wₚL\/3/);
 for(const id of ['F49','F50'])assert.match(c.focused[id][2],/V\(x\)/);
 assert.match(c.focused.F27[3],/não multiplique novamente/);
});
if(process.env.STRUX_FIGURE_FIXTURE){
 const cards=targets.map(i=>'<figure><figcaption>'+q(i).id+'</figcaption>'+c.renderer.figure(q(i).art,q(i).id)+'</figure>').join('');
 fs.writeFileSync(process.env.STRUX_FIGURE_FIXTURE,'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;font-family:system-ui,sans-serif;background:#fff9f8}main{max-width:720px;margin:auto;padding:12px}figure{margin:12px 0;border:1px solid #e3b8bd;padding:8px;border-radius:12px}svg{width:100%;height:auto;display:block}</style><main>'+cards+'</main><pre id="result">PENDING</pre><script>window.addEventListener("load",()=>{const figs=[...document.querySelectorAll("svg")];const outside=[];for(const s of figs){const v=s.viewBox.baseVal;for(const t of s.querySelectorAll("text")){const b=t.getBBox();if(b.x<-1||b.y<-1||b.x+b.width>v.width+1||b.y+b.height>v.height+1)outside.push(t.textContent)}}const checks={count:figs.length===12,textInside:outside.length===0,noOverflow:document.documentElement.scrollWidth<=innerWidth+1};document.getElementById("result").textContent=(Object.values(checks).every(Boolean)?"FIGURES_PASS":"FIGURES_FAIL")+" "+JSON.stringify({checks,outside,width:innerWidth})})</script>');
}
