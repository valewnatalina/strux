'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const html=fs.readFileSync(process.env.STRUX_HTML||'index.html','utf8');
const style=id=>{const t='<style id="'+id+'">',i=html.lastIndexOf(t);assert.ok(i>=0,id);return html.slice(i+t.length,html.indexOf('</style>',i))};
const css=style('strux-v25-navigation-typography');
const source=prefix=>{const matches=html.split('\n').filter(l=>l.trimStart().startsWith(prefix));assert.equal(matches.length,1,prefix);return matches[0].trim()};
const artMatch=html.match(/<script[^>]*id="v340-flex-map"[^>]*>([\s\S]*?)<\/script>/);
assert.ok(artMatch);
const mapArt=artMatch[1].trim();
assert.ok(/^[A-Za-z0-9+/=]+$/.test(mapArt));
const ico=()=>'<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="10"/></svg>';
const tile=(label,desc,ic,action)=>'<button type="button" class="sx-tile" data-action="'+action+'">'+ico()+'<strong>'+label+'</strong><span class="sx-muted">'+desc+'</span></button>';
const resources=vm.runInNewContext(source('function resources()')+';resources()',{ico,tile});
const regions=[{name:'Forja',x:20,y:20},{name:'Passagem do Guardião com identificação longa',x:50,y:50},{name:'Torre',x:80,y:80}];
const button=(label,action,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'">'+label+'</button>';
const map=vm.runInNewContext(source('function map(){const path=regions.map')+';map()',{
 regions,Exploration:{Environment:{active:()=>false,nodeDisabled:()=>false,nodeAction:(m,i,a)=>a,label:()=>'',toolbar:()=>''},entry:()=>''},
 state:{regions:[],chests:[]},esc:s=>s,secretReady:()=>false,ico,button
});
const mapMarkup='<nav class="v270-chapter-nav">'+['Mapa','Estudo','Revisão','Progresso'].map(x=>button(x,'test')).join('')+'</nav><div class="v340-painted-map"><span data-map-placeholder></span><div class="v90-nodes"><button class="v90-node" style="--x:50%;--y:50%" aria-label="Região de teste">1</button></div></div><div class="v340-map-footer"><span>Selecione uma região.</span><details open><summary>Investigação opcional</summary><nav class="v160-toolbar"><div class="v160-mode">'+button('Missões','envmode:flexao-mission')+button('Investigação','envmode:flexao')+'</div><small>Selecione um sinal disponível no mapa.</small></nav></details></div><details class="v270-route-list" open><summary>Roteiro das regiões</summary><div class="v270-regions"><button type="button"><span>01</span><span><b>Região de teste</b><small>Disponível</small></span></button></div></details>';
test('resource accordion keeps all destinations',()=>{for(const action of ['lab','flexlab','skills','missionhub','profile','shop','companions','museum','story'])assert.ok(resources.includes('data-action="'+action+'"'),action);assert.ok(resources.includes('data-v190-open="ax"'));assert.equal((resources.match(/<details name="v250-resource"/g)||[]).length,3)});
test('archive region directory preserves disabled controls and names',()=>{assert.match(map,/data-action="region:0"\s*>/);assert.match(map,/data-action="region:1" disabled/);assert.ok(map.includes(regions[1].name));assert.ok(map.includes('Bloqueada'))});
test('real map asset is WebP and preserved',()=>{assert.equal(Buffer.from(mapArt,'base64').subarray(8,12).toString(),'WEBP');if(process.env.STRUX_BASE_HTML){const base=fs.readFileSync(process.env.STRUX_BASE_HTML,'utf8');assert.ok(base.includes(artMatch[0]));}});
test('styles are scoped to navigation and preserve map pin geometry',()=>{assert.ok(css.includes('aspect-ratio:1648/928'));assert.ok(css.includes('object-fit:contain'));assert.ok(css.includes('.v90-node:focus-visible'));assert.ok(!css.includes('.v90-node{'));assert.ok(!css.includes('data-view=flexlab'));assert.ok(!css.includes('data-view=play'));assert.ok(css.includes('@media(max-width:700px)'))});
if(process.env.STRUX_NAVIGATION_FIXTURE){
 const previous=['strux-v250-ux','strux-v270-flex-chapter','strux-v340-ux','strux-v160-environment','strux-v22-hero-powers'].map(style).join('\n');
 const script=`
 async function run(){
 const root=document.getElementById('sx24'),host=document.getElementById('sxView'),checks={},rect=e=>e.getBoundingClientRect(),style=e=>getComputedStyle(e),overflow=()=>host.scrollWidth<=host.clientWidth+1;
 root.dataset.view='resources';host.innerHTML=${JSON.stringify(resources)};
 const tiles=[...host.querySelectorAll('details[open] .sx-tile')],first=tiles[0],summary=host.querySelector('summary');
 checks.resourceTargets=tiles.every(b=>rect(b).height>=44)&&rect(summary).height>=44;
 checks.resourceCompact=Number.parseFloat(style(first).minHeight)<=76;
 checks.resourceColumns=style(host.querySelector('details[open] .sx58-resource-grid')).gridTemplateColumns.split(' ').length===(innerWidth<=700?1:2);
 checks.resourceOverflow=overflow();checks.resourceNoBorder=style(first).borderTopWidth==='0px';
 checks.resourceAccordion=host.querySelectorAll('details[open]').length===1;
 root.dataset.view='map';host.innerHTML=${JSON.stringify(map)};
 checks.archiveTargets=[...host.querySelectorAll('.v250-region-list button')].every(b=>rect(b).height>=44);
 checks.archiveLocked=host.querySelector('.v250-region-list button:disabled').disabled;
 checks.archiveOverflow=overflow();
 root.dataset.view='flexao';host.innerHTML=${JSON.stringify(mapMarkup)};
 const frame=host.querySelector('.v340-painted-map'),img=document.getElementById('realMap'),nav=host.querySelector('nav');
 frame.querySelector('[data-map-placeholder]').replaceWith(img);img.hidden=false;
 checks.realArt=img.naturalWidth>0&&img.naturalHeight>0;
 checks.mapRatio=Math.abs(rect(frame).width/rect(frame).height-img.naturalWidth/img.naturalHeight)<.06;
 checks.mapContained=style(img).objectFit==='contain'&&Math.abs(rect(img).width-frame.clientWidth)<2;
 checks.mapCentered=Math.abs(rect(frame).left+rect(frame).width/2-(rect(host).left+rect(host).width/2))<2;
 checks.mapPassive=style(img).pointerEvents==='none';
 checks.sweepOff=getComputedStyle(frame,'::after').animationName==='none';
 checks.chapterNav=style(nav).gridTemplateColumns.split(' ').length===(innerWidth<=700?2:4);
 checks.flexTargets=[...host.querySelectorAll('.v270-chapter-nav button,.v270-regions button,.v160-mode button,summary')].every(b=>rect(b).height>=44);
 checks.flexOverflow=overflow();
 document.getElementById('result').textContent=JSON.stringify({status:Object.values(checks).every(Boolean)?'ok':'fail',width:innerWidth,checks});
 }
 window.addEventListener('load',()=>run().catch(e=>document.getElementById('result').textContent=JSON.stringify({status:'error',width:innerWidth,message:String(e)})),{once:true});
 `;
 fs.writeFileSync(process.env.STRUX_NAVIGATION_FIXTURE,'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';img-src data:;script-src \'unsafe-inline\';style-src \'unsafe-inline\'"><style>*{box-sizing:border-box}body{margin:8px;font:15px system-ui;background:#19221d;color:#fff}#sx24{width:100%}button{font:inherit;padding:8px 12px}.sx58-resource-grid{display:grid}.v90-nodes{position:absolute;inset:0}.v90-node{position:absolute;left:var(--x);top:var(--y)}'+previous+'\n'+css+'</style><img id="realMap" class="v340-map-art" alt="Mapa de Flexão" hidden src="data:image/webp;base64,'+mapArt+'"><div id="sx24"><div id="sxView"></div></div><pre id="result">PENDING</pre><script>'+script+'</script></html>');
}
