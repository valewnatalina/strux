'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||'index.html','utf8');
const start=html.indexOf('const ClassicGuide=(()=>{'),end=html.indexOf('function resolution(fb,kind)',start),a=html.indexOf('const rows=',start)+11,b=html.indexOf(';\n',a);
assert.ok(start>=0&&end>start&&a>start&&b>a);
const canonical=JSON.parse(html.slice(a,b));
const original=JSON.stringify(canonical);
const doc={createElement(tag){return {tag,children:[],dataset:{},setAttribute(){},append(...nodes){this.children.push(...nodes)}}}};
const ctx=vm.createContext({D:doc});
vm.runInContext(html.slice(start,end)+'\nthis.guide=ClassicGuide;',ctx);
function row(ch,id){const r=canonical.find(x=>x.ch===ch&&x.id===id);assert.ok(r,'canonical ID');return r;}
function render(r){return ctx.guide.render(r,doc);}
test('250 canonical records retain original question IDs and chapter counts',()=>{
 for(const [ch,n] of [['5',80],['7',90],['c',80]]){
  const pool=canonical.filter(r=>r.ch===ch);
  assert.equal(pool.length,n);assert.equal(new Set(pool.map(r=>r.id)).size,n);
 }
});
const checks=[
 ['5','q10','[EA] = [E]·[A]'],
 ['5','q16','ΣF∥ = 0'],
 ['5','q35','ΣFᵧ = 0'],
 ['7','t05','[GJ] = [G]·[J]'],
 ['7','t19','J = πd⁴/32; dφ/dx = T/(GJ)'],
 ['7','t59','φ(°) = φ(rad)·180/π']
];
test('six strategy steps use physical or dimensional relations specific to the exercise',()=>{
 for(const [ch,id,eq] of checks){
  const r=row(ch,id),result=render(r);
  assert.equal(result.dataset.guideId,id);
  assert.ok(result.children[0].children.some(n=>n.className==='v240-equation'&&n.textContent===eq),'relation for '+id);
  assert.ok(result.children[0].children[1].textContent!==r.method,'targeted method for '+id);
  assert.ok(result.children[3].children[1].textContent!==r.check,'targeted check for '+id);
 }
});
test('canonical inputs, explanations, reference results and unrelated strategies remain untouched',()=>{
 const focused=new Set(checks.map(([ch,id])=>ch+':'+id));
 for(const r of canonical){
  const view=render(r);
  assert.ok(view.children[1].children[1].textContent===r.why,'explanation unchanged');
  assert.ok(view.children[2].children[1].textContent===r.ans,'reference result unchanged');
  if(!focused.has(r.ch+':'+r.id)){
   assert.ok(view.children[0].children[1].textContent===r.method,'other method unchanged');
   assert.ok(view.children[3].children[1].textContent===r.check,'other check unchanged');
  }
 }
 assert.ok(JSON.stringify(canonical)===original,'records not mutated');
});
const f=html.indexOf('function compactConversionFigure('),e=f<0?-1:html.indexOf('\nfunction question(){',f);
const helper=f<0?'':html.slice(f,e);
const prompts=['Converta um torque de 1,2 kN·m para N·mm.','Converta 0,06 rad para graus (duas casas decimais).'];
const scenario=vm.createContext({
 detail(title){return {title,open:false,classList:{add(v){this.value=v}},append(node){this.child=node}};}
});
if(helper)vm.runInContext(helper+'\nthis.compact=compactConversionFigure;',scenario);
function card(prompt,interactive=false,art=true){
 const record={moves:0,fold:null,figure:null};
 const figure={querySelector(s){return s==='svg,img'?(art?{}:null):(interactive?{}:null)},before(fold){record.moves++;record.fold=fold;record.figure=null}};
 record.figure=figure;
 record.original=figure;
 record.querySelector=s=>s==='.question'?{textContent:prompt}:s===':scope > .figure'?record.figure:null;
 return record;
}
test('exact conversion prompts fold once and preserve the original nodes',()=>{
 assert.equal(typeof scenario.compact,'function');
 for(const p of prompts){
  const c=card(p);scenario.compact(c,'7');scenario.compact(c,'7');
  assert.equal(c.moves,1);assert.ok(c.fold.child===c.original,'same node');
  assert.equal(c.fold.open,false);assert.equal(c.fold.title,'Ilustração complementar');
 }
});
test('essential, interactive, non-art and non-Torção figures are never folded',()=>{
 assert.equal(typeof scenario.compact,'function');
 for(const [c,kind] of [[card('Determine a tensão máxima.'),'7'],[card(prompts[0],true),'7'],[card(prompts[0],false,false),'7'],[card(prompts[1]),'5'],[card(prompts[1]+' Dados adicionais.'),'7']]){
  scenario.compact(c,kind);assert.equal(c.moves,0);assert.ok(c.figure===c.original);
 }
 assert.match(helper,/button:not\(\[data-v180-zoom\]\)/);
 assert.match(helper,/\[aria-controls\]/);
});
test('actual classic question path invokes folding and injects scoped 44px summary CSS',()=>{
 assert.ok(/compactConversionFigure\(card,realm\);let fb=card.querySelector\('#feedback'\)/.test(html),'question path not wired');
 const match=html.match(/const v381OptionalFigureCss=\x60([^\x60]+)\x60;/);
 assert.ok(match&&match[1].includes('min-height:44px'));
 assert.ok(html.includes("css+v381OptionalFigureCss+'</style>"));
});
if(process.env.STRUX_CLASSIC_FOCUSED_FIXTURE){
 const css=html.match(/const v381OptionalFigureCss=\x60([^\x60]+)\x60;/)?.[1];
 assert.ok(helper&&css);
 const fixture='<!doctype html><meta charset="utf-8"><style>body{margin:0;font:16px system-ui}#screen{padding:12px;box-sizing:border-box}.card{border:1px solid #ccc;padding:8px;margin:8px 0}.figure svg{width:100%;height:auto}.v381-optional-figure>summary{background:#f2edf7}'+css+'</style><main id="screen"></main><pre id="result">PENDING</pre><script>'+
 'function detail(t){const d=document.createElement("details"),s=document.createElement("summary");s.textContent=t;d.append(s);return d}'+helper+
 ';const prompts='+JSON.stringify(prompts)+';'+
 'function card(p,interactive=false){const c=document.createElement("article");c.className="card v18-question";c.innerHTML="<h2 class=question></h2><div class=figure><svg viewBox=\\\"0 0 300 120\\\"><rect width=300 height=120 fill=\\\"#ddd\\\"/></svg>"+(interactive?"<button>Interagir</button>":"<button data-v180-zoom>Ampliar</button>")+"</div><button class=answer>Responder</button>";c.querySelector("h2").textContent=p;document.getElementById("screen").append(c);return c}'+
 'const one=card(prompts[0]),two=card(prompts[1]),essential=card("Determine a tensão máxima."),interactive=card(prompts[0],true),axial=card(prompts[1]);const original=one.querySelector(".figure"),zoom=original.querySelector("button");let clicked=0;zoom.addEventListener("click",()=>clicked++);for(const c of [one,two,essential,interactive])compactConversionFigure(c,"7");compactConversionFigure(axial,"5");compactConversionFigure(one,"7");const d=one.querySelector("details"),summary=d.querySelector("summary");const closed=!d.open;summary.click();zoom.click();const checks={twoFolds:document.querySelectorAll(".v381-optional-figure").length===2,closed,open:d.open,original:d.querySelector(".figure")===original,zoom:clicked===1,essential:!!essential.querySelector(":scope>.figure"),interactive:!!interactive.querySelector(":scope>.figure"),axial:!!axial.querySelector(":scope>.figure"),summaryHeight:summary.getBoundingClientRect().height>=44,answer:!!one.querySelector(".answer")};document.querySelector("#result").textContent=(Object.values(checks).every(Boolean)?"CLASSIC_PASS":"CLASSIC_FAIL")+" "+JSON.stringify(checks);</script>';
 fs.writeFileSync(process.env.STRUX_CLASSIC_FOCUSED_FIXTURE,fixture);
}
