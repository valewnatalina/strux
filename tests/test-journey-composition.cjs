'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||'index.html','utf8');
const source=(h,name)=>{const l=h.split('\n').find(l=>l.trimStart().startsWith(name==='finish'?'function finish(win,msg)':'function '+name+'('));assert.ok(l,name);return l.trim()};
const style=(id)=>{const t='<style id="'+id+'">',i=html.lastIndexOf(t);assert.ok(i>=0,id);return html.slice(i+t.length,html.indexOf('</style>',i))};
const css=style('strux-v25-journey-composition'),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const button=(label,action,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+esc(label)+'</button>';
const scenes=[{id:'boji',title:'A ponte interrompida',actor:'Boj',realm:'flex',lines:['Primeira fala.','Segunda fala.'],action:'Explorar',route:'flexao',hint:'Disponível'},{id:'later',title:'Próximo encontro',actor:'Axel',realm:'ax',lines:['Fala.'],hint:'Complete a região.'}];
function story(selection='',page=0){
 const ctx={StoryEngine:{catalog:()=>scenes.map((s,i)=>({s,available:i===0})),find:id=>scenes.find(s=>s.id===id)},storySelection:selection,storyPage:page,esc,button,CinematicArt:{story:()=>'<div class="v110-story-visual v110-scene" aria-hidden="true"></div>'},Flexao:{BojiArt:{src:()=>'',alt:()=> 'Boj'}},PlayerNarrative18:{reply:()=>''}};
 return vm.runInNewContext(source(html,'storyView')+';storyView()',ctx);
}
function result(mode='region',win=true){
 const r={mode,correct:win?4:1,ids:[1,2,3,4],hp:win?50:0,maxBoss:mode==='region'?4:0,boss:win?0:3,score:40,region:0};
 const state={run:r,regions:[],chests:[],trial:false,arenaArchive:[]};const view={innerHTML:''};
 const ctx={r,state,view,esc,button,account:false,achieve(){},save(){},stopTimer(){},setExpansionScreen(){},focusExpansion(){},questionStart:0,dlg:{scrollTop:5},window:{},HeroAV21:{stop(){},finish(){}},ArenaDirector:{summary:()=>null},HeroCinematic24:{outcome:()=>'<aside class="v24-outcome" data-hero="rien"><img alt=""><div><small>MISSÃO</small><b>Rien</b><p>Continue no seu ritmo.</p></div></aside>'},MissionNarrative:{aftermath:(r,p)=>r.mode==='region'?'<section class="v320-aftermath"><h3>Próximo passo</h3><div class="sx-row">'+button(p?'Explorar próxima região':'Rever missão','region:1','sx-primary')+'</div></section>':''},JourneyFlow:{route:r=>r.mode==='region'?['map','Mapa']:['trial','Desafio Supremo']}};
 vm.runInNewContext(source(html,'finish')+';finish('+win+')',ctx);return {markup:view.innerHTML,state};
}
test('mission results preserve route but distinguish one primary action',()=>{
 for(const win of [true,false]){
 const x=result('region',win);assert.match(x.markup,/<div class="sx-row v25-result-nav"><button type="button" class="" data-action="map">/);assert.equal((x.markup.match(/class="sx-primary"/g)||[]).length,1);assert.equal(x.state.regions.length,win?1:0);
 }
 const trial=result('trial',true);assert.match(trial.markup,/data-action="secret"/);assert.equal((trial.markup.match(/class="sx-primary"/g)||[]).length,1);assert.equal(trial.state.trial,true);
 const other=result('train',true);assert.match(other.markup,/class="sx-primary" data-action="trial"/);
});
test('narrative progress derives from current page and preserves actions',()=>{
 const first=story('boji',0),last=story('boji',1);
 assert.match(first,/<progress max="2" value="1" aria-label="Página 1 de 2"/);
 assert.match(last,/<progress max="2" value="2" aria-label="Página 2 de 2"/);
 assert.match(first,/data-action="storynext"/);assert.match(last,/data-action="storyprev"/);assert.match(last,/data-action="flexao"/);
});
test('locked archive entries retain textual state and no action',()=>{
 const markup=story();assert.match(markup,/data-available="true"/);assert.match(markup,/data-available="false"/);
 assert.match(markup,/BLOQUEADA/);assert.ok(!markup.includes('storyscene:later'));assert.ok(markup.includes('storyscene:boji'));
});
test('Flexão training preserves two original controls and adds layout group',()=>{
 const markup=vm.runInNewContext(source(html,'practiceResult')+';practiceResult()', {practice:{ok:2,seen:[1,2,3]},button});
 assert.match(markup,/2\/3/);assert.match(markup,/67%/);assert.match(markup,/v25-result-nav/);assert.match(markup,/data-action="train:flex"/);assert.match(markup,/data-action="flexstudy"/);
});
test('visual layer preserves artwork proportions and uses reduced clutter',()=>{
 assert.ok(css.includes('background:transparent!important;border:0!important'));
 assert.ok(css.includes('object-fit:contain'));
 assert.ok(css.includes('@media(max-width:380px)'));
 assert.ok(css.includes('--story-accent:#f1a3aa'));
});
if(process.env.STRUX_BASE_HTML){
 const base=fs.readFileSync(process.env.STRUX_BASE_HTML,'utf8');
 test('game logic unchanged: only explicitly listed UI strings differ',()=>{
 const undo=[
 ['storyView','<div class="v25-story-page"><progress max="${scene.lines.length}" value="${storyPage+1}" aria-label="Página ${storyPage+1} de ${scene.lines.length}"></progress><span>${storyPage+1} / ${scene.lines.length}</span></div>','<p class="sx-muted" aria-label="Página ${storyPage+1} de ${scene.lines.length}">${storyPage+1} / ${scene.lines.length}</p>'],
 ['storyView',' data-available="${available}"',''],
 ['finish','<div class="sx-row v25-result-nav">${button(\'Voltar a \'+JourneyFlow.route(r)[1],JourneyFlow.route(r)[0],r.mode===\'region\'||trialPassed?\'\':\'sx-primary\')}','<div class="sx-row">${button(\'Voltar a \'+JourneyFlow.route(r)[1],JourneyFlow.route(r)[0],\'sx-primary\')}'],
 ['practiceResult','<div class="sx-row v25-result-nav">${button(\'Novo treino\',\'train:flex\',\'sx-primary\')}${button(\'Voltar ao estudo\',\'flexstudy\')}</div>','${button(\'Novo treino\',\'train:flex\',\'sx-primary\')}${button(\'Voltar ao estudo\',\'flexstudy\')}']
 ];
 let restored=html.replace('<style id="strux-v25-journey-composition">'+css+'</style>\n','');
 for(const [name,a,b] of undo){const l=source(restored,name);assert.ok(l.includes(a),name);restored=restored.replace(l,l.replace(a,b))}
 assert.equal(restored,base);
 });
}
if(process.env.STRUX_JOURNEY_FIXTURE){
 const previous=['strux-v74-story-css','strux-v120-cinematic','strux-v110-cinematic','strux-v320-narrative','strux-v24-hero-cinematics','strux-v340-ux'].map(style).join('\n');
 const resultMarkup=result('region',true).markup,storyMarkup=story('boji',1),archiveMarkup=story();
 const victory='<section class="v120-victory"><span class="v120-medallion">✓</span><div><p class="sx-kicker">REGIÃO CONCLUÍDA</p><h3>Travessia</h3><p>8/8 desafios.</p></div><div class="v120-actions">'+button('Explorar próxima região','flexphase:1','sx-primary')+button('Rever cena','storyscene:boji')+'</div></section>';
 const script=`
 const root=document.getElementById('sx24'),checks={},rect=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e),overflow=()=>root.scrollWidth<=root.clientWidth+1;
 root.dataset.view='result';root.innerHTML=${JSON.stringify(resultMarkup)};
 checks.onePrimary=root.querySelectorAll('button.sx-primary').length===1;
 checks.metrics=root.querySelectorAll('.v120-result-grid>div').length===3;
 checks.metricFlat=style(root.querySelector('.v120-result-grid>div')).borderTopWidth==='0px';
 checks.metricLayout=innerWidth>380||style(root.querySelector('.v120-result-grid')).gridTemplateColumns.split(' ').length===1;
 checks.resultTargets=[...root.querySelectorAll('button')].every(b=>rect(b).height>=44);
 checks.resultOverflow=overflow();
 root.dataset.view='story';root.innerHTML=${JSON.stringify(storyMarkup)};
 const p=root.querySelector('.v25-story-page progress'),img=root.querySelector('.v350-boji-story-portrait');
 checks.storyProgress=p.value===2&&p.max===2&&p.getAttribute('aria-label')==='Página 2 de 2';
 checks.storyRed=style(root.querySelector('.v74-scene')).getPropertyValue('--story-accent').trim()==='#f1a3aa';
 checks.storyPortrait=style(img).objectFit==='contain'&&(innerWidth>380||style(img).float==='none');
 checks.storyTargets=[...root.querySelectorAll('button')].every(b=>rect(b).height>=44);
 checks.storyOverflow=overflow();
 root.dataset.quality='low';checks.storyLowMotion=style(root.querySelector('.v74-scene-copy')).animationName==='none';delete root.dataset.quality;
 root.innerHTML=${JSON.stringify(archiveMarkup)};
 checks.archiveLocked=!!root.querySelector('[data-available=false] .v74-lock')&&!root.querySelector('[data-available=false] button');
 checks.archiveAvailable=!!root.querySelector('[data-available=true] button');
 checks.archiveOverflow=overflow();
 root.dataset.view='flexphase';root.innerHTML=${JSON.stringify(victory)};
 checks.flexMedallion=style(root.querySelector('.v120-medallion')).backgroundColor==='rgb(165, 44, 60)';
 checks.flexActions=[...root.querySelectorAll('button')].every(b=>rect(b).height>=44);
 checks.flexOverflow=overflow();
 document.getElementById('result').textContent=JSON.stringify({status:Object.values(checks).every(Boolean)?'ok':'fail',width:innerWidth,checks});
 `;
 fs.writeFileSync(process.env.STRUX_JOURNEY_FIXTURE,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\'"><style>*{box-sizing:border-box}body{margin:8px;font:15px system-ui;background:#19221d;color:#fff}#sx24{width:100%}button{font:inherit;padding:8px 12px}.sx-row{display:flex;flex-wrap:wrap;gap:8px}'+previous+'\n'+css+'</style><div id="sx24"></div><pre id="result">PENDING</pre><script>'+script+'</script></html>');
}
