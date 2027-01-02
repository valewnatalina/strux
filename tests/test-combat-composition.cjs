'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||'index.html','utf8');
function style(id){
 const tag='<style id="'+id+'">',i=html.lastIndexOf(tag);
 assert.ok(i>=0,'style '+id);
 const end=html.indexOf('</style>',i);
 assert.ok(end>i);return html.slice(i+tag.length,end);
}
const css=style('strux-v24-combat-composition');
test('scope preserves duels and training',()=>{
 assert.match(css,/#sx24\[data-view=play\] \.sx-battle:has\(>\.sx-enemy\)/);
 assert.ok(!css.includes('display:none'));
});
test('both hero and enemy portraits share the same token',()=>{
 assert.ok(css.includes('width:var(--combat-portrait);height:var(--combat-portrait)'));
 assert.ok(css.includes('width:var(--combat-portrait)!important;height:var(--combat-portrait)!important'));
});
test('Flexão stage adapts at 700px and preserves readable antagonist copy',()=>{
 assert.ok(css.includes('@media(max-width:700px)'));
 assert.ok(css.includes('grid-template-columns:minmax(0,1fr);gap:8px'));
 assert.ok(css.includes('color:#f5dce0!important'));
});
test('effects never intercept controls and honor motion settings',()=>{
 assert.ok(css.includes('pointer-events:none'));
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
 assert.ok(css.includes('#sx24[data-quality=low] .sx-battle .v24-combat-effect'));
});
if(process.env.STRUX_BASE_HTML){
 const base=fs.readFileSync(process.env.STRUX_BASE_HTML,'utf8');
 test('only the new CSS block was inserted',()=>assert.equal(html.replace('<style id="strux-v24-combat-composition">'+css+'</style>\n',''),base));
}
if(process.env.STRUX_COMBAT_FIXTURE){
 const previous=['strux-v61-battle-css','strux-v110-cinematic','strux-v340-ux','strux-v18-player-narrative','strux-v22-hero-powers','strux-v24-hero-cinematics'].map(style).join('\n');
 const markup='<div id="sx24" data-view="play"><section class="sx-battle" style="display:grid"><div class="sx-fighter"><span class="v18-hero-portrait" data-hero="rien"><img alt="" width="96" height="96"></span><b>Rien</b><small>Aliado de Axel</small><p>Energia 75/100</p><progress max="100" value="75"></progress></div><div class="sx-fighter sx-enemy"><svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="10"/></svg><b>Guardião regional</b><p>Vida 4/6</p><progress max="6" value="4"></progress></div><span class="v24-combat-effect" data-hero="rien" aria-hidden="true"><svg viewBox="0 0 126 50"><path d="M3 25H123"/></svg></span></section><section class="sx-q"><h3>Questão</h3><details class="v22-power-controls"><summary>Poder disponível</summary><p>Descrição</p></details><form><button class="sx-primary" type="button">Responder</button></form></section></div>';
 const script=`
 const checks={},root=document.getElementById('sx24'),arena=root.querySelector('.sx-battle'),fighters=arena.querySelectorAll('.sx-fighter'),portrait=arena.querySelector('.v18-hero-portrait'),enemy=arena.querySelector('.sx-enemy svg'),fx=arena.querySelector('.v24-combat-effect');
 const rect=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e);
 checks.portraits=Math.abs(rect(portrait).width-rect(enemy).width)<1&&rect(portrait).width>=48;
 checks.twoFighters=rect(fighters[0]).right<=rect(fighters[1]).left+1;
 checks.labels=[...fighters].every(f=>{const b=rect(f.querySelector('b')),p=rect(f.querySelector('progress'));return b.bottom<=p.top+1&&p.width>0});
 checks.noOverflow=root.scrollWidth<=root.clientWidth+1;
 checks.mobileGrid=innerWidth>480||style(fighters[0]).gridTemplateColumns.split(' ').length===1;
 checks.pointer=style(fx).pointerEvents==='none';
 fx.dataset.v21='attack';root.classList.add('sx-move-off');checks.motionOff=style(fx).animationName==='none'&&style(fx).opacity==='0';root.classList.remove('sx-move-off');root.dataset.quality='low';checks.lowQuality=style(fx).animationName==='none'&&style(fx).opacity==='0';delete root.dataset.quality;
 checks.powerTarget=rect(root.querySelector('summary')).height>=44;
 checks.action=root.querySelector('button').getBoundingClientRect().height>=44;
 root.dataset.view='flexquestion';root.innerHTML='<div class="v110-scene"><div class="v110-scene-content"><aside class="v350-boji-boss"><img alt="Boj"><div><small>ANTAGONISTA</small><strong>Boj · O arqueiro das vigas</strong><p>Suas flechas aplicam cargas concentradas.</p></div></aside><div class="v90-boss"><div class="v90-emblem"></div><div><small>GUARDIÃO</small><strong>Guardião da ponte</strong><progress max="5" value="3"></progress></div></div></div></div>';
 const bo=root.querySelector('.v350-boji-boss'),guard=root.querySelector('.v90-boss');
 checks.flexLayout=innerWidth<=700?rect(bo).bottom<=rect(guard).top+1:rect(bo).right<=rect(guard).left+1;
 checks.flexContrast=style(bo.querySelector('p')).color==='rgb(245, 220, 224)';
 checks.flexNoOverflow=root.scrollWidth<=root.clientWidth+1;
 document.getElementById('result').textContent=JSON.stringify({status:Object.values(checks).every(Boolean)?'ok':'fail',width:innerWidth,checks});
 `;
 fs.writeFileSync(process.env.STRUX_COMBAT_FIXTURE,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';script-src \'unsafe-inline\';style-src \'unsafe-inline\'"><style>*{box-sizing:border-box}body{margin:8px;font:15px system-ui;background:#19221d;color:#fff}#sx24{width:100%}'+previous+'\n'+css+'</style>'+markup+'<pre id="result">PENDING</pre><script>'+script+'</script></html>');
}
