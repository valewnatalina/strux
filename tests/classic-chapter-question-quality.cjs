'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync('index.html','utf8');
const i=html.indexOf('const ClassicGuide=(()=>{'),a=html.indexOf('const rows=',i)+11,b=html.indexOf(';\n',a);
const rows=JSON.parse(html.slice(a,b));const get=(ch,id)=>rows.find(r=>r.ch===ch&&r.id===id);
const x=html.indexOf('const focusedClassic=',b),y=html.indexOf('const norm=',x);assert.ok(x>b&&y>x);
const c={};vm.createContext(c);vm.runInContext(html.slice(x,y)+'\nthis.focus=focusedClassic;this.apply=focusedClassicRow;',c);
test('canonical rows remain 80 axial, 90 torsion, 80 calculus, unique IDs',()=>{for(const [ch,n] of [['5',80],['7',90],['c',80]]){const pool=rows.filter(r=>r.ch===ch);assert.equal(pool.length,n);assert.equal(new Set(pool.map(r=>r.id)).size,n);}});
test('25 targeted guide keys all exist, no changes to prompts, original explanations or original rows',()=>{
 assert.equal(Object.keys(c.focus).length,25);
 for(const key of Object.keys(c.focus)){const [ch,id]=key.split(':'),r=get(ch,id);assert.ok(r,key);const old=JSON.stringify(r),v=c.apply(r);for(const field of ['ch','id','q','why','ref','context'])assert.equal(v[field],r[field]);assert.equal(JSON.stringify(r),old);assert.ok(v.eq&&v.method&&v.check);if(key!=='7:t59')assert.equal(v.ans,r.ans);}
 for(const r of rows.filter(r=>!c.focus[r.ch+':'+r.id]))assert.equal(c.apply(r),r);
});
for(const [ch,id,formula] of [
 ['5','q10','[EA] = (N/mm²)·mm² = N'],['5','q16','ΣFₓ = 0'],['5','q35','ΣFᵧ = N(y) − W(y) = 0'],
 ['5','q43','(EA)ef = E₁A₁ + E₂A₂'],['5','q44','σᵢ = Eᵢε'],['5','q50','(EA)ef = ∫_A E dA'],
 ['7','t05','[GJ] = (N/mm²)·mm⁴ = N·mm²'],['7','t19','J = πd⁴/32; φ′ = T/(GJ)'],['7','t68','GJ₂/GJ₁ = (d₂/d₁)⁴'],
 ['7','t73','Jtubo/Jmaciço = 1 − (d/D)⁴'],['7','t71','d = D − 2t'],['7','t82','J = πR⁴/2']
])test(ch+':'+id+' uses appropriate formula',()=>assert.equal(c.apply(get(ch,id)).eq,formula));
const num=s=>Number(s.replace(/≈\s*/,'').replace(',','.').match(/^-?\d+(?:\.\d+)?/)[0]);
for(const [ch,id,expected,tol] of [
 ['5','q21',.00815+.00151+.00272,1e-9],['5','q45',90*2/3,1e-9],['5','q78',80*30/40,1e-9],
 ['7','t06',1.2e6,1e-9],['7','t20',100*(1-.5**4),1e-9],['7','t48',.25**.25,1e-8],['7','t59',.06*180/Math.PI,.005],
 ['7','t68',(45/30)**4,1e-9],['7','t70',(1/3)**4,1e-9],['7','t71',60-2*5,1e-9],['7','t73',1-.5**4,1e-9],['7','t82',3**4,1e-9]
])test(ch+':'+id+' independent numeric reference',()=>assert.ok(Math.abs(num(c.apply(get(ch,id)).ans)-expected)<=tol));
test('angle conversion reference obeys requested precision without editing canonical key',()=>{assert.equal(c.apply(get('7','t59')).ans,'3,44 °');assert.equal(get('7','t59').ans,'≈ 3,4377468 °');});
test('guide renderer invokes targeted overlay',()=>assert.match(html,/function render\(r,doc=D\)\{r=focusedClassicRow\(r\);/));
test('conversion fold is scoped to two exact prompts and protects interactive art',()=>{assert.match(html,/compactConversionFigure\(card,realm\)/);assert.match(html,/button:not\(\[data-v180-zoom\]\)/);assert.match(html,/const v381Css=/);});
if(process.env.STRUX_CLASSIC_FIXTURE){
 const p=html.indexOf('function compactConversionFigure('),e=html.indexOf('\nfunction question(){',p);assert.ok(p>=0&&e>p);
 const css=html.match(/const v381Css=\x60([\s\S]*?)\x60;/)[1];
 const fixture='<!doctype html><meta charset="utf-8"><style>body{margin:0;font:16px system-ui}#screen{max-width:940px;margin:auto;padding:12px;box-sizing:border-box}.card{border:1px solid #ccc;padding:8px;margin:8px 0}.figure svg{width:100%;height:auto}.strux-eri{display:grid;grid-template-columns:72px 1fr}.strux-eri img{width:72px;height:106px}'+css+'</style><main id="screen"></main><pre id="result">PENDING</pre><script>'+
 'function detail(t){const d=document.createElement("details"),s=document.createElement("summary");s.textContent=t;d.append(s);return d}'+html.slice(p,e)+
 ';function card(id,q,interactive=false){const c=document.createElement("article");c.id=id;c.className="card v18-question";c.innerHTML="<h2 class=question></h2><div class=figure><svg viewBox=\\"0 0 300 120\\"><rect width=300 height=120 fill=\\"#ddd\\"/></svg>"+(interactive?"<button>Interagir</button>":"")+"</div><button class=answer>Responder</button>";c.querySelector("h2").textContent=q;document.getElementById("screen").append(c);return c}'+
 'const one=card("one","Converta um torque de 1,2 kN·m para N·mm."),two=card("two","Converta 0,06 rad para graus (duas casas decimais)."),other=card("other","Determine a tensão máxima."),interactive=card("interactive","Converta 0,06 rad para graus (duas casas decimais).",true),axial=card("axial","Converta 0,06 rad para graus (duas casas decimais).");let clicks=0;const f=one.querySelector(".figure");f.addEventListener("click",()=>clicks++);for(const c of [one,two,other,interactive])compactConversionFigure(c,"7");compactConversionFigure(axial,"5");compactConversionFigure(one,"7");const d=one.querySelector("details");const initiallyClosed=!d.open&&(getComputedStyle(d,"::details-content").contentVisibility==="hidden"||!f.checkVisibility({contentVisibilityAuto:true}));d.open=true;f.click();const eri=document.createElement("aside");eri.className="strux-eri";eri.innerHTML="<img><div><strong>Eri</strong><small>Assistente</small><p>Texto opcional</p><button aria-expanded=false>Consultar</button><p class=eri-status></p></div>";one.append(eri);const img=eri.querySelector("img"),btn=eri.querySelector("button");const compact=img.getBoundingClientRect().width===40&&getComputedStyle(eri.querySelector("small")).display==="none";btn.setAttribute("aria-expanded","true");const expanded=img.getBoundingClientRect().width===72&&getComputedStyle(eri.querySelector("small")).display!=="none";const checks={twoFolds:document.querySelectorAll(".v381-optional-figure").length===2,initiallyClosed,openAndHandler:d.open&&f.getBoundingClientRect().height>0&&clicks===1,essentialRetained:!!other.querySelector(":scope > .figure"),interactiveRetained:!!interactive.querySelector(":scope > .figure"),axialRetained:!!axial.querySelector(":scope > .figure"),compact,expanded,answerRetained:!!one.querySelector(".answer")};document.getElementById("result").textContent=(Object.values(checks).every(Boolean)?"CLASSIC_PASS":"CLASSIC_FAIL")+" "+JSON.stringify(checks);</script>';
 fs.writeFileSync(process.env.STRUX_CLASSIC_FIXTURE,fixture);
}
