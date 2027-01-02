'use strict';
const fs=require('node:fs');
function stage4(html){
 const replace=(s,from,to)=>{const i=s.indexOf(from);if(i<0||s.indexOf(from,i+from.length)>=0)throw Error("Âncora incompatível: "+from.slice(0,100));return s.slice(0,i)+to+s.slice(i+from.length)};
 let start=html.indexOf("function labSetup(){\n const sel=D.getElementById('sxLabType')"),end=html.indexOf("// V68 | Config and pure adaptive learning model",start);
 if(start<0||end<0)throw Error("Laboratório axial/torção ausente");
 let lab=html.slice(start,end);const c=(a,b)=>{lab=replace(lab,a,b)};
 c("const nfmt=(n,d=3)=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:d});","const nfmt=(n,d=7)=>Number(n).toLocaleString('pt-BR',{maximumSignificantDigits:d});");
 c('const slider=(id,label,min,max,v,step=1)=>`<label for="${id}">${label} <b data-read="${id}"></b></label><input type="range" id="${id}" min="${min}" max="${max}" value="${v}" step="${step}">`;','const slider=(id,label,min,max,v,step=1)=>`<div class="qa69-field"><label for="${id}">${label}</label><input id="${id}Exact" data-qa69-exact="${id}" aria-label="${label}: valor numérico" type="number" min="${min}" max="${max}" step="any" value="${v}"><input type="range" id="${id}" min="${min}" max="${max}" value="${v}" step="any" data-qa69-step="${step}" aria-label="${label}: ajuste deslizante"></div>`;');
 c('<h3>Parâmetros</h3>','<h3>Parâmetros do experimento</h3><small>Digite um valor ou arraste. Os cálculos usam o valor sem arredondamento intermediário.</small>');
 c('function params(){return {load:+load.value,A:+geom.value,R:+geom.value,L:+length.value,mod:+mod.value}}','function params(){return {load:+load.value,A:+geom.value,R:+geom.value,L:+length.value,mod:+mod.value}}'); // guarded contract
 c('<p class="sx-muted v69-note">Deformação visual amplificada e limitada; ruptura esquemática.</p>','<p class="sx-muted v69-note">Deformação visual amplificada e limitada; ruptura esquemática.</p><div id="qa69Symbols" class="qa69-symbols" aria-label="Valores dos símbolos"></div>');
 c('<details class="v69-compare"><summary>Comparar materiais na mesma carga</summary>','<section class="qa69-spatial"><div class="qa69-heading"><h3>Diagramas ao longo de x</h3><button type="button" id="qa69Save" aria-pressed="false">Salvar referência</button><button type="button" id="qa69Clear" hidden>Limpar</button></div><label for="qa69Cursor">Corte de observação <output id="qa69X"></output></label><input id="qa69Cursor" type="range" min="0" max="1000" value="500" step="1"><p id="qa69Info" class="v69-note"></p><div id="qa69Diagrams" class="qa69-diagrams"></div></section><details class="v69-compare"><summary>Comparar materiais na mesma carga</summary>');
 c('let full=false,first=true,latest=null;','let full=false,first=true,latest=null,spatialReference=null,spatialScales={},graphBounds=null;');
 c('const yieldStrain=(ax?m.y:m.y/Math.sqrt(3))/(p.mod*1000),xmax=full?r.limit:Math.min(r.limit,Math.max(yieldStrain*1.5,r.strain*1.18)),ymax=Math.max(1,r.curve(xmax)*1.08),X=e=>58+350*e/xmax,Y=s=>183-150*s/ymax;','const yieldStrain=(ax?m.y:m.y/Math.sqrt(3))/(p.mod*1000),needX=full?r.limit:Math.min(r.limit,Math.max(yieldStrain*1.5,r.strain*1.18)),xmax=full?needX:Math.max(needX,graphBounds?.x||0),ymax=full?Math.max(1,r.curve(xmax)*1.08):Math.max(1,r.curve(Math.min(xmax,r.limit))*1.08,graphBounds?.y||0),X=e=>58+350*e/xmax,Y=s=>183-150*s/ymax;if(!full)graphBounds={x:xmax,y:ymax};');
 c('const e=xmax*i/80;return `${X(e)},${Y(r.curve(e))}`','const e=Math.min(xmax,r.limit)*i/80;return `${X(e)},${Y(r.curve(e))}`');
 c("q('v69Zoom').onclick=()=>{full=!full;","q('v69Zoom').onclick=()=>{full=!full;graphBounds=null;");
 c('nfmt(ymax*u,1)','nfmt(ymax*u,4)');
 c('nfmt(xmax*u*100,3)','nfmt(xmax*u*100,4)');
 c('for(const el of box.querySelectorAll(\'input\'))box.querySelector(`[data-read="${el.id}"]`).textContent=nfmt(+el.value);',String.raw`for(const el of box.querySelectorAll('input[type=range]')){const exact=q(el.id+'Exact');if(exact){exact.min=el.min;exact.max=el.max;if(D.activeElement!==exact)exact.value=String(+el.value)}}`);
 c('q(\'v69Stress\').textContent',`q('qa69Symbols').innerHTML=(ax?[['P',nfmt(p.load)+' kN'],['A',nfmt(p.A)+' mm²'],['E',nfmt(p.mod)+' GPa'],['L',nfmt(p.L)+' mm'],['EA',nfmt(p.mod*p.A)+' kN']]:[['T',nfmt(p.load)+' N·m'],['r',nfmt(p.R)+' mm'],['G',nfmt(p.mod)+' GPa'],['L',nfmt(p.L)+' mm'],['J','πr⁴/2 = '+nfmt(r.J)+' mm⁴']]).map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');q('v69Stress').textContent`);
 const spatial=String.raw`
 function spatialData(p,r){
  if(r.phase==='ruptura')return null;
  const linear=r.phase==='elástico';
  if(ax)return [
   {key:'N',name:'N(x)',unit:'kN',symbol:'P',value:p.load,linear:false},
   {key:'EA',name:'EA(x)',unit:'kN',symbol:'EA',value:p.mod*p.A,linear:false},
   {key:'eps',name:'du/dx',unit:'%',symbol:linear?'P/(EA)':'ε',value:r.strain*100,linear:false},
   {key:'u',name:'u(x)',unit:'mm',symbol:linear?'Px/(EA)':'εx',value:r.def,linear:true}
  ];
  const J=Math.PI*p.R**4/2;
  return [
   {key:'T',name:'T(x)',unit:'N·m',symbol:'T',value:p.load,linear:false},
   {key:'GJ',name:'GJ(x)',unit:'kN·m²',symbol:'Gπr⁴/2',value:p.mod*1000*J/1e9,linear:false},
   {key:'rate',name:'dφ/dx',unit:'mrad/m',symbol:linear?'T/(GJ)':'γext/r',value:r.strain/p.R*1e6,linear:false},
   {key:'phi',name:'φ(x)',unit:'mrad',symbol:linear?'Tx/(GJ)':'γext x/r',value:r.def,linear:true}
  ];
 }
 function spatialDraw(p,r){
  const host=q('qa69Diagrams'),info=q('qa69Info'),cursor=+q('qa69Cursor').value/1000,data=spatialData(p,r);
  q('qa69X').textContent='x = '+nfmt(cursor*p.L)+' mm';
  if(!data){host.innerHTML='';info.textContent='Diagramas da seção íntegra indisponíveis após a ruptura idealizada.';q('qa69Save').disabled=true;return}
  q('qa69Save').disabled=false;
  const ref=spatialReference,caption=r.phase==='elástico'?'Regime elástico · relações simbólicas válidas.':'Pós-escoamento · diagramas cinemáticos calculados pelo modelo bilinear; EA/GJ são rigidezes elásticas de referência.';
  info.textContent=caption+(ref?' Linha tracejada: referência salva; '+(ref.L===p.L?'mesmo comprimento.':'comparação por x/L.'):'');
  host.innerHTML=data.map(d=>{
   const before=ref?.data.find(z=>z.key===d.key),peak=Math.max(Math.abs(d.value),Math.abs(before?.value||0)),m=spatialScales[d.key]=Math.max(spatialScales[d.key]||0,peak||1);
   const X=x=>66+264*x,Y=v=>112-76*v/m,val=d.value*(d.linear?cursor:1),line=(o)=>'M66 '+Y(o.linear?0:o.value)+'L330 '+Y(o.value);
   const ghost=before?'<path d="'+line(before)+'" stroke="#d6dde4" stroke-dasharray="5 4" stroke-width="2" fill="none" data-qa69-reference="true"/>':'';
   return '<article class="qa69-chart"><header><b>'+d.name+'</b><span>'+d.symbol+'</span></header><svg viewBox="0 0 350 148" role="img" aria-label="'+d.name+' em '+d.unit+' ao longo da barra"><path d="M66 20V112H330M66 36H330M66 74H330" stroke="#6f8577" stroke-width="1" fill="none" opacity=".75"/><g fill="#c6d3cb" font-size="10"><text x="60" y="39" text-anchor="end">'+nfmt(m,5)+'</text><text x="60" y="115" text-anchor="end">0</text><text x="66" y="130" text-anchor="middle">0</text><text x="330" y="130" text-anchor="middle">L</text><text x="330" y="12" text-anchor="end">'+d.unit+'</text></g><path d="M66 112L66 '+Y(d.linear?0:d.value)+'L330 '+Y(d.value)+'L330 112Z" fill="#b9ef73" opacity=".12"/><path d="'+line(d)+'" stroke="#b9ef73" stroke-width="2.5" fill="none"/>'+ghost+'<path d="M'+X(cursor)+' 18V114" stroke="#c2a6ff" stroke-dasharray="4 3"/><circle cx="'+X(cursor)+'" cy="'+Y(val)+'" r="4" fill="#c2a6ff"/></svg><div><small>Valor no corte x</small> <strong>'+nfmt(val)+' '+d.unit+'</strong></div></article>';
  }).join('');
 }
`;
 c(" function update(interact=false){",spatial+"\n function update(interact=false){");
 c("graphDraw(r,p,m);q('v69Compare')","graphDraw(r,p,m);spatialDraw(p,r);q('v69Compare')");
 c("box.oninput=e=>{if(e.target===mat){mod.value=ax?MaterialDB[mat.value].E:MaterialDB[mat.value].G}if(e.target.matches('input,select'))update(true)};",String.raw`box.oninput=e=>{if(e.target===mat){mod.value=ax?MaterialDB[mat.value].E:MaterialDB[mat.value].G}if(e.target.matches('input[type=range],select'))update(true)};
 box.onchange=e=>{const id=e.target.dataset.qa69Exact;if(!id)return;const el=q(id),v=e.target.valueAsNumber;if(Number.isFinite(v)&&v>=+el.min&&v<=+el.max){el.value=String(v);update(true)}e.target.value=el.value};
 box.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('[data-qa69-exact]')){e.preventDefault();e.target.blur()}};
 q('qa69Cursor').oninput=()=>spatialDraw(params(),latest);q('qa69Diagrams').onpointerdown=e=>{const svg=e.target.closest('svg');if(!svg||e.button!==0)return;const ctm=svg.getScreenCTM();if(!ctm)return;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const x=pt.matrixTransform(ctm.inverse()).x;q('qa69Cursor').value=String(Math.round(Math.max(0,Math.min(1,(x-66)/264))*1000));spatialDraw(params(),latest)};
 q('qa69Save').onclick=()=>{const p=params(),data=spatialData(p,latest);if(!data)return;spatialReference={L:p.L,data};q('qa69Save').textContent='Atualizar referência';q('qa69Save').setAttribute('aria-pressed','true');q('qa69Clear').hidden=false;spatialDraw(p,latest)};
 q('qa69Clear').onclick=()=>{spatialReference=null;spatialScales={};q('qa69Save').textContent='Salvar referência';q('qa69Save').setAttribute('aria-pressed','false');q('qa69Clear').hidden=true;spatialDraw(params(),latest)};`);
 // Do not reset physical axes to a misleading negative or undefined domain.
 c("const pt=scene.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const x=pt.matrixTransform(scene.getScreenCTM().inverse()).x;","const pt=scene.createSVGPoint(),ctm=scene.getScreenCTM();if(!ctm)return;pt.x=e.clientX;pt.y=e.clientY;const x=pt.matrixTransform(ctm.inverse()).x;");
 new Function(lab);html=html.slice(0,start)+lab+html.slice(end);
 // Replace only flagged educational art using the existing vector renderer; retain all original assets.
 start=html.indexOf("  const figure=(a,id)=>{\n   const image=window.__struxV200Art(id);");end=html.indexOf("  return Object.freeze({figure});",start);
 if(start<0||end<0)throw Error("Renderizador de flexão ausente");let art=html.slice(start,end);const d=(a,b)=>{art=replace(art,a,b)};
 const target=["F01","F02","F04","F14","F15","F16","F17","F18","F19","F20","F27","F30","F39","F40","F45","F46","F47","F48","F49","F50","F55","F56","F61","F62","F81","F82","F87","F88"];
 d("const image=window.__struxV200Art(id);if(image)return image;","const image=window.__struxV200Art(id);if(image&&!"+JSON.stringify(target)+".includes(id))return image;");
 d("const bx=a.movable?x(a.L*.88):x(a.support??a.L);","const bx=a.movable?x(a.L*.80):x(a.support??a.L);");
 d("const top=i=>138-(a.ramp?64*i/12:a.tri?64*(1-Math.abs(i/6-1)):52);","const top=i=>140-(a.ramp?72*i/12:a.tri?72*(1-Math.abs(i/6-1)):52);");
 d("if(138-yy>2)g+=load(X+i*555/12,yy,140,1.8)","if(140-yy>=12)g+=load(X+i*555/12,yy,140,1.6)");
 d("if(a.cut!==undefined){const px=x(a.cut);g+=line(px,118,px,194,C.gold,2,'stroke-dasharray=\"5 4\"');notes.push(`Corte: x = ${fmt(a.cut)} m`);}","if(a.cut!==undefined){const px=x(a.cut);if(a.cut===0&&(a.fixed||a.prop)){g+=line(X+10,150,X+10,195,C.gold,2,'stroke-dasharray=\"4 3\"')+line(X+10,195,X+58,205,C.gold,1.5)+tx(X+64,211,'Corte 0⁺','start',14,C.gold);notes.push('Corte em A, pelo lado interno');}else{g+=line(px,118,px,194,C.gold,2,'stroke-dasharray=\"5 4\"');notes.push(`Corte: x = ${fmt(a.cut)} m`);}}");
 d("if(a.movable){g+=line(x(a.L*.75),219,Z,219,C.gold,1.5,'stroke-dasharray=\"5 5\"');notes.push('AB = b · posição ilustrativa, b > 3L/4');}","if(a.movable){g+=line(x(a.L*.75),219,Z,219,C.gold,1.5,'stroke-dasharray=\"5 5\"')+dim(X,bx,247,'b');notes.push('Posição de B ilustrativa · b > 3L/4');}");
 d("if(id!=='F29')g+=dim(X,Z,256,`L = ${fmt(a.L)} m`);","if(id!=='F29')g+=dim(X,Z,a.movable?280:256,`L = ${fmt(a.L)} m`);");
 d("g+=tx(380,307,notes.join('  ·  '),'middle',16,C.muted);","g+=tx(380,a.movable?329:307,notes.join('  ·  '),'middle',16,C.muted);");
 d("h=144, w=a.kind==='circle'?144:(a.b&&a.h?Math.max(65,Math.min(178,h*a.b/a.h)):124), X=285-w/2,Y=73;","h=144, w=a.kind==='circle'?144:(a.b&&a.h?Math.max(65,Math.min(178,h*a.b/a.h)):124), cx=['F02','F04','F16','F18','F19','F20'].includes(id)?380:285, X=cx-w/2,Y=73;");
 d('g+=`<ellipse cx="285" cy="145"','g+=`<ellipse cx="${cx}" cy="145"');
 d("line(285,228,285,47,C.line,1.5,`marker-end=\"${axis}\"`)+tx(285,39,'y'","line(cx,228,cx,53,C.line,1.5,`marker-end=\"${axis}\"`)+tx(cx+15,55,'y'");
 d("g+=dim(213,357,242,`d = ${fmt(a.d)} mm`)","g+=dim(cx-72,cx+72,242,`d = ${fmt(a.d)} mm`)");
 d("if(id==='F01')g+=tx(480,150,'Eixo neutro','start',18);","if(id==='F01')g+=line(X+w+32,145,465,145,C.gold,1.5)+tx(478,150,'Eixo neutro','start',18,C.gold);");
 d("tx(475,190,'I₂ = 1×10⁶ mm⁴'","tx(475,190,'I₂ total = 1×10⁶ mm⁴'");
 d("g+=label('Flexão · representação ampliada');g+=`<path d=\"M105 82Q380 218 655 82L655 112Q380 248 105 112Z\" fill=\"${metal}\" stroke=\"${C.line}\"/><path d=\"M105 97Q380 233 655 97\" fill=\"none\" stroke=\"${C.ink}\" stroke-dasharray=\"6 5\"/>`;","if(a.radius){g+=label('Curvatura do eixo neutro · sem escala');g+=`<path d=\"M189.5 154A220 220 0 0 0 570.5 154\" fill=\"none\" stroke=\"${metal}\" stroke-width=\"24\"/><path d=\"M189.5 154A220 220 0 0 0 570.5 154\" fill=\"none\" stroke=\"${C.ink}\" stroke-dasharray=\"5 4\"/><circle cx=\"380\" cy=\"44\" r=\"3\" fill=\"${C.gold}\"/><path d=\"M380 44L490 234.5\" stroke=\"${C.gold}\" stroke-width=\"2\" stroke-dasharray=\"5 3\" marker-end=\"${arrow}\"/><path d=\"M557 153L563 143M578 165L584 155\" stroke=\"${C.line}\"/><path d=\"M560 148L581 160\" stroke=\"${C.line}\"/>`+tx(446,135,'ρ','middle',20,C.gold)+tx(596,161,'h','start',17,C.muted);}else{g+=label('Flexão · representação ampliada');g+=`<path d=\"M105 82Q380 218 655 82L655 112Q380 248 105 112Z\" fill=\"${metal}\" stroke=\"${C.line}\"/><path d=\"M105 97Q380 233 655 97\" fill=\"none\" stroke=\"${C.ink}\" stroke-dasharray=\"6 5\"/>`;}");
 d("g+=tx(380,265,notes.join('  ·  '),'middle',18,C.muted);","g+=tx(380,a.radius?309:265,notes.join('  ·  '),'middle',18,C.muted);");
 d('viewBox="0 0 760 322" role="img"','viewBox="0 0 760 ${a.movable?342:330}" role="img"');
 d('refX="5.5" refY="3" orient="auto"><path d="M0 0L6 3L0 6" fill="${C.force}"','refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${C.force}"');
 new Function(art);html=html.slice(0,start)+art+html.slice(end);
 // Retain bank IDs and add only physically necessary conditions.
 html=replace(html,"'5:q07':'Considere material linear elástico e regime de pequenas deformações.',","'5:q07':'Considere material linear elástico e regime de pequenas deformações.','5:q44':'As duas partes estão perfeitamente aderidas, com a mesma deformação axial e sem flexão.','5:q67':'Compare as magnitudes das forças para uma mesma deformação específica não nula.','5:q68':'Considere aquecimento uniforme com dilatação axial impedida.','7:t17':'Considere torção no regime elástico linear.','7:t29':'Considere comportamento elástico linear e seção circular.','7:t36':'Considere comportamento elástico linear e variação suave da seção.','7:t38':'Considere o regime elástico linear.','7:t75':'Considere o regime elástico linear.',");
 const css=`<style id="qa-material-lab-stage04">
#sx24[data-view="lab"] .qa69-field{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:4px 8px;align-items:center;margin:8px 0}
#sx24[data-view="lab"] .qa69-field label{margin:0}
#sx24[data-view="lab"] .qa69-field input[type=number]{width:100%;min-width:0;padding:6px;border:1px solid #7d9183;border-radius:7px;background:#18261f;color:#eaf2ed;font-size:13px}
#sx24[data-view="lab"] .qa69-field input[type=range]{grid-column:1/-1}
#sx24[data-view="lab"] .qa69-symbols{display:grid;grid-template-columns:repeat(auto-fit,minmax(90px,1fr));gap:6px;margin:9px 0}
#sx24[data-view="lab"] .qa69-symbols>div,#sx24[data-view="lab"] .qa69-chart{border:1px solid #526b5b;background:#1a2922;border-radius:9px;padding:8px}
#sx24[data-view="lab"] .qa69-symbols small,#sx24[data-view="lab"] .qa69-chart small{display:block;color:#bdcbc2;font-size:11px}
#sx24[data-view="lab"] .qa69-symbols strong,#sx24[data-view="lab"] .qa69-chart strong{font-variant-numeric:tabular-nums;overflow-wrap:anywhere;font-size:12px}
#sx24[data-view="lab"] .qa69-heading{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:14px 0 8px}
#sx24[data-view="lab"] .qa69-heading h3{margin:0;margin-right:auto;font-size:15px}
#sx24[data-view="lab"] .qa69-heading button{padding:6px 8px;border-radius:7px;font-size:11px}
#sx24[data-view="lab"] #qa69Cursor{width:100%;accent-color:#c2a6ff}
#sx24[data-view="lab"] .qa69-diagrams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#sx24[data-view="lab"] .qa69-chart header{display:flex;justify-content:space-between;align-items:center;gap:5px;font-size:13px}
#sx24[data-view="lab"] .qa69-chart header span{color:#bdcbc2;font-size:11px}
#sx24[data-view="lab"] .qa69-chart svg{width:100%;height:auto;display:block}
@media(max-width:560px){#sx24[data-view="lab"] .qa69-diagrams{grid-template-columns:minmax(0,1fr)}}
</style>`;
 const close=html.lastIndexOf("</body></html>");if(close<0)throw Error("Fechamento HTML ausente");return html.slice(0,close)+css+html.slice(close);
}
if(require.main===module){const path=process.argv[2]||'index.html';const output=stage4(fs.readFileSync(path,'utf8'));if(!process.argv.includes('--check'))fs.writeFileSync(path,output);console.log('Etapa 04 validada'+(process.argv.includes('--check')?' (sem gravar)':''));}
module.exports=stage4;
