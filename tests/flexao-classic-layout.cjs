// Compare the actual Flexao mission/question renderer structure with the classic UI contract.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {test}=require('node:test');
const source=fs.readFileSync('index.html','utf8');
const start=source.indexOf('const Flexao=(()=>{');
function extract(name){const i=source.indexOf(' function '+name+'(',start);assert.ok(i>=0);return source.slice(i,source.indexOf('\n',i))}
const Q=[{id:'F1',phase:0,title:'Reações de apoio',prompt:'Calcule a reação em A.',options:['2 kN','4 kN'],art:'beam'},{id:'F2',phase:0,title:'Momento fletor',prompt:'Calcule o momento.',unit:'kN·m',art:'beam'}];
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function harness({done=[],selected='F1',feedback=null,practice=null,origin='flexphase'}={}){
 const c={Q,Config:{names:['Fundamentos'],stories:['Atravesse a ponte.']},phase:0,selected,feedback,practice,questionFrom:origin,s:()=>({done,attempts:{}}),esc,phaseCount:()=>2,
 button:(l,a,cls='')=>'<button type="button" data-action="'+a+'" class="'+cls+'">'+l+'</button>',MissionNarrative:{flexObjective:()=> 'Estude as reações.'},
 battle:()=>'<div class="v110-scene"><strong>BOJ</strong><p>Guardião</p></div>',questionStatus:()=>'<div class="v120-mission-track">Progresso da região</div>',regionSummary:()=>done.length===2?'<div>REGIÃO CONCLUÍDA</div>':'',home:()=> 'MAPA',
 Renderer:{figure:()=>'<svg viewBox="0 0 300 100" role="img" aria-label="Viga"><rect x="20" y="40" width="260" height="20" fill="#a52c3c"/></svg>'},
 AcademicPrecision:{guide:()=> 'Use as unidades solicitadas.'},PlayerNarrative18:{celebrate:()=>'<span>PERSONAGEM</span>'},GuidedSolutions:{render:()=>'<p>RESOLUÇÃO GUIADA</p>'},LearningPaths:{feedback:()=>'<p>REVISÃO DE CONCEITO</p>'},catalog:Q};
 vm.createContext(c);vm.runInContext(extract('phaseView')+'\n'+extract('question'),c);return c;
}
test('mission follows classic brief: header, action, progress, optional objective and arena',()=>{
 const h=harness().phaseView();assert.match(h,/aria-labelledby="v370MissionTitle"/);
 assert.ok(h.indexOf('Continuar região')<h.indexOf('O que vou aprender?'));
 assert.ok(h.indexOf('Continuar região')<h.indexOf('BOJ'));
 assert.match(h,/<details class="v370-fold"><summary>O que vou aprender\?/);
 assert.match(h,/<details class="v370-fold"><summary>Confronto/);
 assert.match(h,/Todos os desafios · 2 questões/);assert.match(h,/flexq:F1/);assert.match(h,/flexq:F2/);
});
test('mission resumes first unfinished challenge and exposes restart for review',()=>{
 const h=harness({done:['F1']}).phaseView();assert.match(h,/data-action="flexq:F2" class="sx-primary">Continuar região/);assert.match(h,/data-action="flexq:F1" class="">Rever desde o início/);
});
test('completed region preserves review, study and progress, without fake next action',()=>{
 const h=harness({done:['F1','F2']}).phaseView();assert.doesNotMatch(h,/Continuar região/);assert.match(h,/Rever desde o início/);assert.match(h,/REGIÃO CONCLUÍDA/);
});
test('question uses centered classic card with tools, progress, illustration and original answer form',()=>{
 const h=harness().question();assert.match(h,/class="v80-card v80-question v370-question"/);assert.match(h,/data-v190-open="flex"/);
 assert.match(h,/id="v370QuestionTitle"/);assert.match(h,/id="v80Answer"/);assert.match(h,/name="v80choice"/);assert.match(h,/data-v180-zoom/);
 assert.match(h,/<details class="v370-fold"><summary>Confronto/);assert.doesNotMatch(h,/RESOLUÇÃO GUIADA/);
});
test('numeric exercise retains input contract and precision guidance',()=>{
 const h=harness({selected:'F2'}).question();assert.match(h,/id="v80Number" name="v80number"/);assert.match(h,/inputmode="decimal"/);assert.match(h,/kN·m/);assert.match(h,/Tolerância relativa de 0,1%/);
});
test('correct answer keeps celebration, collapses solution, and retains next question',()=>{
 const h=harness({done:['F1'],feedback:true}).question();assert.match(h,/Resposta correta!/);assert.match(h,/PERSONAGEM/);
 assert.match(h,/<details class="v370-fold v370-resolution" ><summary>Quer consultar a resolução\?/);
 assert.match(h,/RESOLUÇÃO GUIADA/);assert.match(h,/data-action="flexq:F2" class="sx-primary">Próxima questão/);assert.doesNotMatch(h,/id="v80Answer"/);
});
test('incorrect answer opens guided resolution, retains retry and conceptual feedback',()=>{
 const h=harness({feedback:false}).question();assert.match(h,/<details class="v370-fold v370-resolution" open><summary>Entenda a resolução/);assert.match(h,/REVISÃO DE CONCEITO/);assert.match(h,/Tentar novamente/);
});
test('practice and revision keep their original routes and avoid campaign battle in practice',()=>{
 const p=harness({practice:{seen:[]}}).question();assert.match(p,/← Estudo/);assert.doesNotMatch(p,/BOJ|Progresso da região/);
 const r=harness({origin:'flexreview',feedback:false}).question();assert.match(r,/Voltar à revisão/);
 const a=harness({practice:{seen:['F1']},feedback:true}).question();assert.match(a,/data-action="flexnext"/);
});
test('new CSS is scoped to Flexao and includes responsive action layout',()=>{
 const css=source.match(/<style id="strux-flex-classic-parity">([\s\S]*?)<\/style>/)[1];assert.match(css,/max-width:940px/);assert.match(css,/data-view=flexquestion/);assert.match(css,/data-view=flexphase/);assert.match(css,/max-width:560px/);
});

// Optional browser fixtures: actual renderers and styles, synthetic exercises only.
if(process.env.STRUX_QUESTION_FIXTURE_DIR){
 const path=require('node:path'),dest=process.env.STRUX_QUESTION_FIXTURE_DIR;
 const styles=[...source.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)].map(m=>m[0]).join('\n');
 const cases={choice:harness().question(),numeric:harness({selected:'F2'}).question(),feedback:harness({done:['F1'],feedback:true}).question()};
 for(const [mode,content] of Object.entries(cases)){
  const body='<div id="sx24" data-view="flexquestion" style="position:relative;display:block;width:100%;max-width:none;margin:0;padding:12px;box-sizing:border-box"><div style="width:100%;min-width:0">'+content+'</div></div>';
  fs.writeFileSync(path.join(dest,'flex-question-'+mode+'.html'),'<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+styles+'<style>html,body{width:100%;min-width:0;margin:0;padding:0;display:block}</style></head><body>'+body+'<pre id="test-result">PENDING</pre><script>window.addEventListener("load",()=>{const mode='+JSON.stringify(mode)+';const q=s=>document.querySelector(s),card=q(".v370-question"),root=q("#sx24"),art=q(".v80-art"),figure=art.querySelector("svg"),zoom=q("[data-v180-zoom]"),tools=q(".v370-question-tools details"),toolButton=q("[data-v190-open]"),form=q("#v80Answer"),resolution=q(".v370-resolution"),next=q(".v370-next-row");const bounds=e=>e.getBoundingClientRect(),within=(e,p)=>{const a=bounds(e),b=bounds(p);return a.width>0&&a.left>=b.left-2&&a.right<=b.right+2},center=(e,p)=>{const a=bounds(e),b=bounds(p);return Math.abs((a.left+a.right-b.left-b.right)/2)<3};const visible=e=>!!e&&bounds(e).width>0&&bounds(e).height>0;tools.querySelector("summary").click();const checks={overflow:document.documentElement.scrollWidth<=innerWidth+2,card:within(card,root)&&bounds(card).width<=942&&center(card,root),figure:within(figure,art)&&visible(figure),zoom:within(zoom,art)&&visible(zoom)&&zoom.getAttribute("aria-label")!==null,title:card.getAttribute("aria-labelledby")==="v370QuestionTitle"&&visible(q("#v370QuestionTitle")),tools:tools.open&&within(toolButton,card)&&bounds(toolButton).height>=43.5,form:mode==="feedback"?!form:within(form,card)&&visible(form.querySelector("button[type=submit]")),mode:mode==="choice"?document.querySelectorAll("input[type=radio][name=v80choice]").length===2:mode==="numeric"?q("#v80Number").inputMode==="decimal"&&within(q("#v80Number"),form):!resolution.open&&q(".v80-feedback").getAttribute("role")==="status",actions:mode!=="feedback"||[...next.querySelectorAll("button")].every(e=>within(e,card)&&bounds(e).height>=43.5),toggle:mode!=="feedback"||(resolution.querySelector("summary").click(),resolution.open)};document.getElementById("test-result").textContent=(Object.values(checks).every(Boolean)?"STRUX_LAYOUT_PASS":"STRUX_LAYOUT_FAIL")+" "+JSON.stringify({checks,viewport:innerWidth,mode})})</script></body></html>');
 }
}
