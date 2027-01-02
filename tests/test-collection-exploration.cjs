'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||'index.html','utf8');
const source=prefix=>{const l=html.split('\n').find(l=>l.trimStart().startsWith(prefix));assert.ok(l,prefix);return l.trim()};
const style=id=>{const t='<style id="'+id+'">',i=html.lastIndexOf(t);assert.ok(i>=0,id);return html.slice(i+t.length,html.indexOf('</style>',i))};
const css=style('strux-v25-collection-exploration');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const button=(label,action,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+esc(label)+'</button>';
const actionBtn=(label,action,active=false)=>'<button type="button" data-action="'+action+'" aria-pressed="'+active+'" class="'+(active?'v150-selected':'')+'">'+esc(label)+'</button>';
const art=()=>'<svg viewBox="0 0 128 112" aria-hidden="true"><circle cx="64" cy="56" r="30" fill="#a6c7a6"/></svg>';
const catalog=[{id:'a',cat:'relic',name:'Relíquia',source:'Ponte',desc:'Uma descoberta.',condition:'Conclua a ponte.',route:'map'},{id:'b',cat:'relic',name:'Passagem',source:'Torre',desc:'Outra descoberta.',condition:'Complete o mecanismo.',route:'explore:map'}];
const museumCtx={GameState:{sync(){}},dogStatus:()=>[],catalog,category:'relic',filter:'all',page:0,owned:c=>c.id==='a',state:{museum:{favorites:[],showcase:null},ach:{},items:['frame'],avatar:'frame'},categories:{relic:'Relíquias',achievement:'Conquistas',cosmetic:'Molduras',story:'Memórias'},accents:{relic:'#b9ef73'},count:()=>1,actionBtn,art,esc,button,byId:id=>catalog.find(c=>c.id===id),shop:[{id:'frame',name:'Moldura',desc:'Cosmética.'}]};
const run=(prefix,expression,ctx)=>vm.runInNewContext(source(prefix)+';'+expression,{...ctx});
const museum=()=>run('function museum()','museum()',museumCtx);
const detail=id=>run('function detail(){const c=byId(selected)','detail()', {...museumCtx,selected:id});
const inventory=()=>run('function inventory()','inventory()',museumCtx);
const card=id=>run('function card(id,pick)','card("'+id+'",true)',{catalog:{kiavi:{name:'Kiavi',art:'',subtitle:'Aventureira',power:'Chutes e teias',interests:'Viagens',bio:'Explora a torre.'},rien:{name:'Rien',art:'',subtitle:'Guardião',power:'Ondas sonoras',interests:'Música',bio:'Explora a torre.'}},state:{identity:{character:'kiavi'}},button});
const scene=(found,panel)=>run('function sceneView(){const p=lookup(scene)','sceneView()', {lookup:()=>({id:'p',map:'map',phase:0,place:'Ponte',name:'Mecanismo',kind:'lever',lore:'Inscrição.'}),scene:'p',GameState:{available:()=>true},state:{exploration:found?['p']:[]},Config:{map:{p:0}},CinematicArt:{Config:[['Ponte','#a6c7a6']],landscape:art},props:{lever:'Alavanca'},objectArt:art,panel,esc,button,Renderer:{puzzle:()=>'<input id="v130Range" type="range"/>',list:()=>''}});
test('collection cards and pagination retain state and controls',()=>{
 const m=museum();assert.match(m,/data-owned="true"/);assert.match(m,/data-owned="false"/);assert.match(m,/role="status"[^>]*>Página 1 \/ 1/);assert.match(m,/data-action="museumitem:a"/);assert.match(m,/data-action="museumitem:b"/);
});
test('locked detail has one requirement and primary activity',()=>{
 const m=detail('b');assert.equal(m.split('Complete o mecanismo.').length-1,1);assert.match(m,/class="sx-primary" data-action="explore:map"/);assert.match(m,/class="" data-action="museumback"/);assert.ok(!m.includes('museumfav:'));
});
test('owned detail retains favorites and showcase, with primary return',()=>{
 const m=detail('a');assert.match(m,/museumfav:a/);assert.match(m,/museumshow:a/);assert.match(m,/class="sx-primary" data-action="museumback"/);
});
test('inventory retains equipped state and action',()=>{const m=inventory();assert.match(m,/data-action="inventoryequip:frame" aria-pressed="true"/);assert.match(m,/data-action="inventoryequip:base" aria-pressed="false"/)});
test('hero selection metadata reflects state, not a new rule',()=>{assert.match(card('kiavi'),/data-selected="true"/);assert.match(card('rien'),/data-selected="false"/);assert.match(card('kiavi'),/data-action="herointro:kiavi"/)});
test('door state announced and heading accepts programmatic focus',()=>{
 const closed=scene(false,'door'),open=scene(true,'door');assert.match(closed,/id="v160DoorStatus" aria-live="polite" aria-atomic="true">Porta selada/);assert.match(open,/Porta liberada/);assert.match(open,/<h3 tabindex="-1">Inscrição revelada/);assert.match(closed,/data-action="envinspect"/);assert.match(open,/museumitem:r-p/);
});
test('art proportions, touch targets and motion preferences are explicit',()=>{assert.match(css,/object-fit:contain/);assert.match(css,/min-height:44px/);assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/data-quality=low/)});
if(process.env.STRUX_COLLECTION_FIXTURE){
 const previous=['strux-v150-museum','strux-v19-hero-onboarding','strux-v171-player-profiles','strux-v160-environment','strux-v110-cinematic'].map(style).join('\n');
 const m=museum(),d=detail('b'),inv=inventory(),heroes='<div class="v19-hero-grid">'+card('kiavi')+card('rien')+'</div>',door=scene(true,'door');
 const script=`
 const root=document.getElementById('sx24'),checks={},rect=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e),overflow=()=>root.scrollWidth<=root.clientWidth+1;
 root.innerHTML=${JSON.stringify(m)};
 checks.collectionStates=root.querySelectorAll('[data-owned]').length===2&&!!root.querySelector('[data-owned=false]');
 checks.pageStatus=root.querySelector('.v150-pager [role=status]').textContent==='Página 1 / 1';
 checks.collectionTargets=[...root.querySelectorAll('.v150-tabs button,.v150-filters button,.v150-pager button')].every(b=>rect(b).height>=44);
 checks.collectionOverflow=overflow();
 root.innerHTML=${JSON.stringify(d)};
 checks.detailOnePrimary=root.querySelectorAll('.sx-primary').length===1;
 checks.detailArt=style(root.querySelector('.v150-display svg')).objectFit==='contain';
 checks.detailOverflow=overflow();
 root.innerHTML=${JSON.stringify(inv)};
 checks.equipped=root.querySelector('.v150-stock:has(button[aria-pressed=true]) button').dataset.action==='inventoryequip:frame';
 checks.inventoryOverflow=overflow();
 root.innerHTML=${JSON.stringify(heroes)};
 const hero=root.querySelector('.v19-hero-card[data-selected=true]');
 checks.heroSelected=hero.dataset.hero==='kiavi';
 checks.heroPortrait=style(hero.querySelector('img')).objectFit==='contain';
 checks.heroTargets=[...root.querySelectorAll('button')].every(b=>rect(b).height>=44);
 checks.heroOverflow=overflow();
 root.innerHTML=${JSON.stringify(door)};
 const heading=root.querySelector('#v160Panel h3');heading.focus();
 checks.doorFocus=document.activeElement===heading;
 checks.doorLive=root.querySelector('#v160DoorStatus').getAttribute('aria-live')==='polite';
 checks.doorExpanded=root.querySelector('.v160-door').getAttribute('aria-expanded')==='true';
 checks.exploreTargets=[...root.querySelectorAll('.v160-hotspot,.v160-crumb button,.v160-panel-head button')].every(b=>rect(b).height>=44);
 checks.exploreOverflow=overflow();
 root.dataset.quality='low';checks.lowMotion=style(root.querySelector('.v160-hotspot')).transitionDuration==='0s';
 document.getElementById('result').textContent=JSON.stringify({status:Object.values(checks).every(Boolean)?'ok':'fail',width:innerWidth,checks});
 `;
 fs.writeFileSync(process.env.STRUX_COLLECTION_FIXTURE,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\'"><style>*{box-sizing:border-box}body{margin:8px;font:15px system-ui;background:#19221d;color:#fff}#sx24{width:100%}button{font:inherit;padding:8px 12px}.sx-row{display:flex;flex-wrap:wrap;gap:8px}'+previous+'\n'+css+'</style><div id="sx24"></div><pre id="result">PENDING</pre><script>'+script+'</script></html>');
}
