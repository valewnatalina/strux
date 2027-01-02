'use strict';
const fs=require('node:fs');
function patch(html){
 const a=html.indexOf(" const labState={L:6,P:12,a:.5,w:0,b:80,h:160,material:'steel',model:'simple'};"),b=html.indexOf(" function action(a,id){",a);
 if(a<0||b<0)throw Error("Laboratório mudou; reavaliar antes de aplicar.");
 let lab=html.slice(a,b);
 function c(old,next){if(!lab.includes(old))throw Error("Âncora ausente: "+old.slice(0,120));lab=lab.replace(old,next)}
 const precision=String.raw`
 const LabPrecision=(()=>{
  const uniq=(xs,L)=>xs.filter(x=>Number.isFinite(x)&&x>=0&&x<=L).sort((a,b)=>a-b).filter((x,i,a)=>!i||Math.abs(x-a[i-1])>1e-11);
  function slope(model,L,P,a,w,EI,B,x){
   if(model==='simple'){const b=L-a;return ((x<=a?P*b*(L*L-b*b-3*x*x)/(6*L):-P*a*(L*L-a*a-3*(L-x)**2)/(6*L))+w*(L**3-6*L*x*x+4*x**3)/24)/EI}
   return ((x<=a?P*x*(2*a-x)/2:P*a*a/2)+w*x*(3*L*L-3*L*x+x*x)/6-B*x*(2*L-x)/2)/EI;
  }
  function roots(fn,xs){let out=[];for(let i=1;i<xs.length;i++){let a=xs[i-1],b=xs[i],fa=fn(a),fb=fn(b);if(fa===0)out.push(a);if(fb===0)out.push(b);if(!fa||!fb||Math.sign(fa)===Math.sign(fb))continue;for(let j=0;j<65;j++){const m=(a+b)/2,fm=fn(m);if(fm===0){a=b=m;break}if(Math.sign(fm)===Math.sign(fa)){a=m;fa=fm}else b=m}out.push((a+b)/2)}return out}
  function extrema(model,L,P,a,w,EI,R){const p=[0,a,L];if(w>0){const l=R.A/w,r=(R.A-P)/w;if(l>0&&l<a)p.push(l);if(r>a&&r<L)p.push(r)}const mx=uniq(p,L),sx=uniq([...mx,...roots(R.M,mx)],L),dx=uniq([...sx,...roots(x=>slope(model,L,P,a,w,EI,R.B,x),sx)],L);const max=(xs,fn)=>xs.reduce((o,x)=>Math.abs(fn(x))>Math.abs(o.y)?{x,y:fn(x)}:o,{x:0,y:fn(0)});return {M:max(mx,R.M),D:max(dx,x=>R.v(x)*1000)}}
  return Object.freeze({extrema,slope});
 })();
`;
 c(" const labState=",precision+" const labState=");
 c("model:'simple'};","model:'simple',cursor:.5,symbolic:true};");
 c('<p>Arraste a carga concentrada sobre a viga ou use os controles. A carga uniforme atua em todo o vão.</p>','<p>Arraste a carga ou modifique os parâmetros. Observe os três diagramas.</p><div class="qa-lab-tools"><button type="button" data-qa-preset="center">P em L/2</button><button type="button" data-qa-preset="third">P em L/3</button><button type="button" data-qa-preset="uniform">Carga uniforme</button><button type="button" data-qa-preset="end">Balanço</button><button type="button" data-qa-scale>Reajustar escalas</button><label><input type="checkbox" data-qa-symbol checked> Símbolos na viga</label></div>');
 c('<label>${n} <output data-v80out="${k}"></output><input type="range"','<label class="qa-lab-field"><span>${n}</span><input type="number" data-qa-exact="${k}" min="${min}" max="${max}" step="any" aria-label="${n}: valor numérico"><input type="range" aria-label="${n}: ajuste deslizante"');
 c('<div id="v80Metrics" class="v80-metrics" aria-live="off"></div>','<div id="qaLabParams" class="v80-metrics qa-lab-params"></div>');
 c('<div class="v80-grid v80-charts">','<section class="v80-card qa-lab-cursor"><label for="qaLabCursor">Corte x <output id="qaLabX"></output></label><input id="qaLabCursor" type="range" min="0" max="1000" step="1" value="${Math.round(labState.cursor*1000)}"><div id="qaLabReadout" class="v80-metrics"></div><small>Arraste o corte ou toque nos diagramas. As escalas crescem apenas quando necessário.</small></section><div class="v80-grid v80-charts qa-lab-charts">');
 c('</div><p class="sx-muted">Modelo de Euler','</div><section class="v80-card qa-lab-results"><h3>Resultados da viga</h3><div id="v80Metrics" class="v80-metrics"></div><small>Extremos calculados nos pontos críticos; até oito algarismos significativos na apresentação.</small></section><p class="sx-muted">Modelo de Euler');
 c("let prev=0,shown=null;const X=t=>70+500*t;","let prev=0,shown=null,scales={};const X=t=>70+500*t;const num=n=>Math.abs(n)<1e-12?'0':Number(n).toLocaleString('pt-BR',{maximumSignificantDigits:8});const exact=n=>String(+n.toPrecision(12));const fraction=a=>{for(const d of [2,3,4,5,6,8,10])for(let n=1;n<d;n++)if(Math.abs(a-n/d)<1e-10)return (n===1?'':n)+'L/'+d;return a===0?'0':a===1?'L':'a'};root.querySelector('[data-qa-symbol]').checked=labState.symbolic;const boji=root.querySelector('.v350-boji-lab');const results=root.querySelector('.qa-lab-results');if(boji&&results){const details=D.createElement('details');details.className='qa-lab-boji';const summary=D.createElement('summary');summary.textContent='Experimentar com Boj · disparo de carga';details.append(summary,boji);results.after(details)}");
 c("const xs=[...new Set([...Array.from({length:121},(_,i)=>L*i/120),A])].sort((a,b)=>a-b);","const ex=LabPrecision.extrema(labState.model,L,P,A,w,EI,R),cx=labState.cursor*L;const xs=[...new Set([...Array.from({length:161},(_,i)=>L*i/160),A,cx,ex.M.x,ex.D.x])].sort((a,b)=>a-b);");
 c("const critical=w>0?[0,L,A,R.A/w,(R.A-P)/w].filter(x=>x>=0&&x<=L):[0,L,A];const maxM=Math.max(...critical.map(x=>Math.abs(R.M(x))));const maxD=Math.max(...vals.map(v=>Math.abs(v.v)));","const maxM=Math.abs(ex.M.y),maxD=Math.abs(ex.D.y);");
 c("${fmt(P)} kN</text>","${labState.symbolic?'P':num(P)+' kN'}</text>");
 c("L = ${fmt(L)} m · a = ${fmt(A)} m","${labState.symbolic?'L · posição '+fraction(a):'L = '+num(L)+' m · a = '+num(A)+' m'}");
 c("['Flecha máx. (amostrada)',maxD,'mm']","['|v| máxima',maxD,'mm'],['x de |v| máxima',ex.D.x,'m'],['x de |M| máximo',ex.M.x,'m']");
 c("fmt(v)} ${u}</b>","num(v)} ${u}</b>");
 c('for(const k of [\'L\',\'P\',\'a\',\'w\',\'b\',\'h\'])root.querySelector(`[data-v80out="${k}"]`).textContent=fmt(k===\'a\'?a*100:labState[k]);',String.raw`const valueRows=(rows)=>rows.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');root.querySelector('#qaLabParams').innerHTML=valueRows([['P',num(P)+' kN'],['q',num(w)+' kN/m'],['L',num(L)+' m'],['a',num(A)+' m'],['E',num(E)+' GPa'],['I',num(I)+' mm⁴'],['EI',num(EI)+' kN·m²']]);root.querySelector('#qaLabX').textContent='x = '+num(cx)+' m';const left=R.V(cx),right=R.V(cx,true),jump=P>0&&Math.abs(cx-A)<1e-10;root.querySelector('#qaLabReadout').innerHTML=valueRows([['V(x)',jump?'V⁻ '+num(left)+' · V⁺ '+num(right)+' kN':num(left)+' kN'],['M(x)',num(R.M(cx))+' kN·m'],['v(x)',num(R.v(cx)*1000)+' mm']]);for(const k of ['L','P','a','w','b','h']){const n=root.querySelector('[data-qa-exact="'+k+'"]'),s=root.querySelector('[data-v80="'+k+'"]'),v=k==='a'?a*100:labState[k];if(n&&D.activeElement!==n)n.value=exact(v);if(s&&D.activeElement!==s)s.value=exact(v)}root.querySelector('#v80BeamBody').insertAdjacentHTML('beforeend','<path d="M'+X(labState.cursor)+' 45V140" stroke="#c2a6ff" stroke-width="1.5" stroke-dasharray="4 4"/><text x="'+X(labState.cursor)+'" y="140" fill="#c2a6ff" text-anchor="middle" font-size="12">x</text>');`);
 const cs=lab.indexOf(" const charts=[['V','V',true]"),ce=lab.indexOf(" return Math.abs(shown-target)",cs);
 if(cs<0||ce<0)throw Error("chart anchors");
 lab=lab.slice(0,cs)+String.raw`
 const charts=[['V','V','#e2c17b',false],['M','M','#ef9d93',false],['D','v','#a9c9fb',true]];
 for(const [id,k,color,down] of charts){
  const points=vals.map(v=>[v.x,v[k]]);if(id==='V'&&P){const i=points.findIndex(p=>p[0]===A);if(i>=0)points.splice(i+1,0,[A,R.V(A,true)]);if(A===0)points.shift();if(A===L)points.pop()}
  const peak=Math.max(...points.map(p=>Math.abs(p[1])));if(peak>1e-12&&(!scales[id]||peak>scales[id]*(1+1e-10))){const p=10**Math.floor(Math.log10(peak));scales[id]=([1,2,2.5,5,10].find(n=>n*p>=peak*(1-1e-12))||10)*p}
  const m=scales[id]||1,Y=v=>88+(down?1:-1)*v/m*60,px=x=>68+x/L*505,p=points.map(([x,v],i)=>(i?'L':'M')+px(x)+' '+Y(v)).join(' '),zero=Y(0),marker=id==='V'?left:id==='M'?R.M(cx):R.v(cx)*1000,markers=id==='V'&&jump&&A>0&&A<L?[left,right]:[id==='V'&&jump&&A===0?right:marker];
  root.querySelector('#v80'+id).innerHTML=[-m,-m/2,0,m/2,m].map(v=>'<path d="M68 '+Y(v)+'H573" stroke="#82988b" opacity="'+(v===0?.8:.25)+'"/><text x="62" y="'+(Y(v)+4)+'" text-anchor="end" fill="#bdcdc3" font-size="11">'+num(v)+'</text>').join('')+[0,L/4,L/2,3*L/4,L].map(x=>'<path d="M'+px(x)+' 28V148" stroke="#82988b" opacity=".2"/><text x="'+px(x)+'" y="168" text-anchor="middle" fill="#bdcdc3" font-size="11">'+num(x)+'</text>').join('')+'<path d="M68 28V148" stroke="#82988b"/><path d="M68 '+zero+p.replace(/^M/,'L')+'L573 '+zero+'Z" fill="'+color+'" opacity=".13"/><path d="'+p+'" stroke="'+color+'" stroke-width="2.5" fill="none" stroke-linejoin="round"/><path d="M'+px(cx)+' 23V152" stroke="#c2a6ff" stroke-dasharray="4 4"/>'+markers.map(v=>'<circle cx="'+px(cx)+'" cy="'+Y(v)+'" r="4.5" fill="'+color+'" stroke="#17201b" stroke-width="1.5"/>').join('')+'<text x="573" y="183" text-anchor="end" fill="#bdcdc3" font-size="11">x (m)</text>';
 }
`+lab.slice(ce);
 c("const drag=root.querySelector('#v80Drag');let pointer=null;",String.raw`root.querySelectorAll('[data-qa-exact]').forEach(el=>{const commit=()=>{const k=el.dataset.qaExact,v=el.valueAsNumber;if(!Number.isFinite(v)||v<+el.min||v>+el.max){el.value=exact(k==='a'?labState.a*100:labState[k]);return}labState[k]=k==='a'?v/100:v;update()};el.addEventListener('change',commit);el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit();el.blur()}})});root.querySelector('[data-qa-symbol]').addEventListener('change',e=>{labState.symbolic=e.target.checked;update()});root.querySelector('[data-qa-scale]').addEventListener('click',()=>{scales={};update()});const seek=v=>{labState.cursor=clamp(v,0,1);root.querySelector('#qaLabCursor').value=Math.round(labState.cursor*1000);update()};root.querySelector('#qaLabCursor').addEventListener('input',e=>seek(+e.target.value/1000));root.querySelectorAll('[data-qa-preset]').forEach(el=>el.addEventListener('click',()=>{const k=el.dataset.qaPreset;Object.assign(labState,{L:6,P:12,a:.5,w:0,model:'simple'});if(k==='third')labState.a=1/3;if(k==='uniform'){labState.P=0;labState.w=4}if(k==='end'){labState.model='cantilever';labState.a=1}for(const name of ['model','material'])root.querySelector('[data-v80="'+name+'"]').value=labState[name];scales={};seek(labState.a)}));for(const id of ['V','M','D']){const chart=root.querySelector('#v80'+id);let active=null;function scan(e){const p=chart.createSVGPoint(),c=chart.getScreenCTM();if(!c)return;p.x=e.clientX;p.y=e.clientY;seek((p.matrixTransform(c.inverse()).x-68)/505)}chart.addEventListener('pointerdown',e=>{if(e.button!==0)return;active=e.pointerId;chart.setPointerCapture(active);scan(e)});chart.addEventListener('pointermove',e=>{if(e.pointerId===active)scan(e)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])chart.addEventListener(ev,e=>{if(e.pointerId===active)active=null})}const drag=root.querySelector('#v80Drag');let pointer=null;`);
 c("Math.round(clamp((x-70)/500,0,1)*100)/100","Math.round(clamp((x-70)/500,0,1)*1000)/1000");
 c("value=Math.round(labState.a*100);","value=labState.a*100;");
 c("<path d=\"M${X(a)} 20v58l-6 -9m6 9 6 -9\" stroke=\"#efad83\" stroke-width=\"3\" fill=\"none\"/><circle cx=\"${X(a)}\" cy=\"23\" r=\"8\" fill=\"#efad83\"/><text x=\"${X(a)}\" y=\"13\" text-anchor=\"middle\" fill=\"#efad83\" font-size=\"14\">${labState.symbolic?'P':num(P)+' kN'}</text>","${P>0?`<path d=\"M${X(a)} 20v58l-6 -9m6 9 6 -9\" stroke=\"#efad83\" stroke-width=\"3\" fill=\"none\"/><circle cx=\"${X(a)}\" cy=\"23\" r=\"8\" fill=\"#efad83\"/><text x=\"${Math.max(90,Math.min(550,X(a)))}\" y=\"13\" text-anchor=\"middle\" fill=\"#efad83\" font-size=\"14\">${labState.symbolic?'P':num(P)+' kN'}</text>`:''}");
 c("${w?Array.from({length:11},(_,i)=>`<path d=\"M${X(i/10)} 42v30l-4 -6m4 6 4 -6\" stroke=\"#d6bc87\" fill=\"none\"/>`).join(''):''}","${w?`<path d=\"M70 42H570\" stroke=\"#d6bc87\" fill=\"none\"/><text x=\"75\" y=\"36\" fill=\"#d6bc87\" font-size=\"12\">${labState.symbolic?'q':num(w)+' kN/m'}</text>`+Array.from({length:11},(_,i)=>`<path d=\"M${X(i/10)} 42v30l-4 -6m4 6 4 -6\" stroke=\"#d6bc87\" fill=\"none\"/>`).join(''):''}");
 c("<text x=\"570\" y=\"147\">B</text>","<text x=\"570\" y=\"147\">${labState.model==='cantilever'?'Livre':'B'}</text>");
 new Function(lab);
 html=html.slice(0,a)+lab+html.slice(b);
 const css=`<style id="qa-lab-precision-20270101">
#sx24[data-view="flexlab"] .qa-lab-tools{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:12px 0}
#sx24[data-view="flexlab"] .qa-lab-tools button{border:1px solid #72877a;background:#26352e;color:#e0ebe2;border-radius:8px;padding:8px 10px;font-size:12px}
#sx24[data-view="flexlab"] .qa-lab-tools label{display:flex;align-items:center;gap:5px;font-size:12px}
#sx24[data-view="flexlab"] .qa-lab-tools input{width:auto}
#sx24[data-view="flexlab"] .qa-lab-field{display:grid;grid-template-columns:minmax(0,1fr) 82px;gap:3px 7px;align-items:center}
#sx24[data-view="flexlab"] .qa-lab-field input[type=number]{width:100%;min-width:0;padding:5px;border:1px solid #72877a;border-radius:6px;background:#17251f;color:#eef3ee;font-size:13px}
#sx24[data-view="flexlab"] .qa-lab-field input[type=range]{grid-column:1/-1}
#sx24[data-view="flexlab"] .qa-lab-cursor{margin:12px 0}
#sx24[data-view="flexlab"] .qa-lab-cursor label{display:flex;justify-content:space-between;color:#d7c5ff;gap:10px}
#sx24[data-view="flexlab"] .qa-lab-cursor input{width:100%;accent-color:#c2a6ff}
#sx24[data-view="flexlab"] .qa-lab-charts{display:grid;grid-template-columns:minmax(0,1fr);gap:10px}
#sx24[data-view="flexlab"] .qa-lab-charts svg{width:100%;height:auto;max-height:225px;display:block;cursor:crosshair;touch-action:pan-y}
#sx24[data-view="flexlab"] .qa-lab-charts h3{margin:0;font-size:14px}
#sx24[data-view="flexlab"] .qa-lab-results{margin:12px 0}
#sx24[data-view="flexlab"] .qa-lab-boji{border:1px solid #62776a;border-radius:10px;padding:10px;margin:12px 0}
#sx24[data-view="flexlab"] .qa-lab-boji summary{cursor:pointer;font-weight:650}
#sx24[data-view="flexlab"] :is(.qa-lab-params,#qaLabReadout,#v80Metrics) b{font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
@media(max-width:700px){#sx24[data-view="flexlab"] .v80-lab{display:grid;grid-template-columns:minmax(0,1fr)}#sx24[data-view="flexlab"] .v80-lab>section:nth-child(2){grid-row:1}}
</style>`;
 const end=html.lastIndexOf("</body></html>");if(end<0)throw Error("end");html=html.slice(0,end)+css+html.slice(end);
 const qs=html.indexOf(" const Q=[]; const add=(p,title,prompt"),qe=html.indexOf(" const guardians=",qs);
 if(qs<0||qe<0)throw Error("question anchors");
 const q=html.slice(qs,qe).replaceAll("Determine σ (tração positiva).","Determine σ (M sagente positivo, y positivo para cima e tração positiva).");
 return html.slice(0,qs)+q+html.slice(qe);
}
if(require.main===module){const path=process.argv[2]||'index.html';const before=fs.readFileSync(path,'utf8');const after=patch(before);if(process.argv.includes('--check'))console.log('Patch valid; no files written');else{fs.writeFileSync(path,after);console.log('Patched '+path)}}
module.exports=patch;
