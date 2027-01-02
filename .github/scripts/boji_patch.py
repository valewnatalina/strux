
from pathlib import Path

html_path = Path("index.html")
html = html_path.read_text(encoding="utf-8")
def once(text, old, new, label):
    count = text.count(old)
    if count != 1:
        raise SystemExit(f"{label}: esperado 1 ponto de inserção, encontrado {count}")
    return text.replace(old, new, 1)

marker = "const Flexao=(()=>{"
fs = html.index(marker)
fc = html.index("\n})();", fs)
boji_intro = r'''
 const BojiPoses=Object.freeze({
  neutral:{label:"Neutro",alt:"Boj em pé com arco e flechas, em postura de combate."},
  prepare:{label:"Preparação",alt:"Boj ajoelhado, preparando uma flecha no arco."},
  attack:{label:"Ataque",alt:"Boj em posição de ataque, disparando uma flecha."},
  taunt:{label:"Provocação",alt:"Boj em pé, sorrindo e segurando uma flecha."}
 });
 const BojiArt=Object.freeze({
  src(pose="neutral"){const p=Object.hasOwn(BojiPoses,pose)?pose:"neutral";const node=D.getElementById("v350-boji-"+p);return node?"data:image/webp;base64,"+node.textContent.trim():""},
  alt(pose="neutral"){const p=Object.hasOwn(BojiPoses,pose)?pose:"neutral";return BojiPoses[p].alt},
  label(pose="neutral"){const p=Object.hasOwn(BojiPoses,pose)?pose:"neutral";return BojiPoses[p].label}
 });
 let bojiShotEpoch=0,labUpdate=()=>{};
 function bojiDossier(){
  return '<details class="v350-boji-dossier"><summary><span class="v350-boji-mark" aria-hidden="true">B</span><span><small>ARQUIVO DE PERSONAGENS · FLEXÃO</small><strong>Boj · O arqueiro das vigas</strong><em>Conheça o antagonista do capítulo</em></span><span class="v350-boji-expand" aria-hidden="true">＋</span></summary><div class="v350-boji-body"><img data-boji-portrait src="'+BojiArt.src("neutral")+'" alt="'+esc(BojiArt.alt("neutral"))+'" decoding="async" draggable="false"><div><p>O arqueiro que desafia Axel na travessia. Com seu arco, Boj aplica forças concentradas sobre as vigas e transforma cada disparo em um novo desafio estrutural.</p><p>Observe como a posição e a intensidade da carga alteram as reações, o momento fletor e a flecha da estrutura.</p><div class="v350-boji-poses" role="group" aria-label="Poses de Boj">'+["neutral","prepare","attack","taunt"].map(p=>'<button type="button" data-action="bojipose:'+p+'" aria-pressed="'+String(p==="neutral")+'">'+BojiArt.label(p)+'</button>').join("")+'</div><button type="button" class="sx-primary" data-action="storyscene:boji">Ficha completa</button></div></div></details>';
 }
'''
html = html[:fs+len(marker)] + boji_intro + html[fs+len(marker):]
fs = html.index(marker)
fc = html.index("\n})();", fs)
def flex_replace(old, new, label):
    global html, fs, fc
    part = html[fs:fc]
    count = part.count(old)
    if count != 1:
        raise SystemExit(f"{label}: esperado 1 ponto de inserção, encontrado {count}")
    part = part.replace(old, new, 1)
    html = html[:fs] + part + html[fc:]
    fc = fs + len(part)

flex_replace('</section>${bridgeMap()}<div class="v340-map-footer">','</section>${bridgeMap()}${bojiDossier()}<div class="v340-map-footer">',"Ficha de Boj na home de Flexão")
part = html[fs:fc]
battle_start = part.index(" function battle(i){")
battle_end = part.index("\n", battle_start)
old_battle = part[battle_start:battle_end]
new_battle = r''' function battle(i){
  const n=phaseCount(i),k=Q.filter(q=>q.phase===i&&s().done.includes(q.id)).length;
  const villain='<aside class="v350-boji-boss" aria-label="Antagonista da campanha"><img src="'+BojiArt.src("attack")+'" alt="'+esc(BojiArt.alt("attack"))+'" decoding="async"><div><small>ANTAGONISTA DA FLEXÃO</small><strong>Boj · O arqueiro das vigas</strong><p>Suas flechas aplicam cargas concentradas. Descubra como cada disparo altera o comportamento da viga.</p></div></aside>';
  const guardian='<div class="v90-boss"><div class="v90-emblem">'+CinematicArt.portrait(i)+'</div><div><small>GUARDIÃO DA REGIÃO</small><strong>'+esc(guardians[i])+'</strong><progress max="'+n+'" value="'+(n-k)+'" aria-label="Desafios restantes"></progress><small>'+(n-k)+' desafios restantes de '+n+' · '+(k===n?'Guardião superado':k>n/2?'Última resistência':'Em posição')+'</small></div></div>';
  return CinematicArt.arena(i,villain+guardian);
 }'''
flex_replace(old_battle,new_battle,"Antagonista nos confrontos de Flexão")
lab_old = '<p>Arraste a carga concentrada sobre a viga ou use os controles. A carga uniforme atua em todo o vão.</p><div class="v80-lab">'
lab_new = r'''<p>Arraste a carga concentrada sobre a viga ou use os controles. A carga uniforme atua em todo o vão.</p><section class="v350-boji-lab" aria-label="Boj aplica uma carga concentrada à viga"><img data-boji-lab src="${BojiArt.src("prepare")}" alt="${esc(BojiArt.alt("prepare"))}" decoding="async" draggable="false"><div><small>BOJ · DISPARO DE CARGA</small><h3>A flecha representa a força P</h3><p>Dispare para acrescentar 4 kN à carga concentrada e observe a viga se deformar no modelo.</p><p class="v350-boji-load">Carga atual: <strong id="v350BojiLoad">12 kN</strong></p><p id="v350BojiStatus" role="status" aria-live="polite">Boj está preparando o próximo disparo.</p><button type="button" data-action="bojifire">Disparar flecha · +4 kN</button></div><span class="v350-boji-projectile" aria-hidden="true">➶</span></section><div class="v80-lab">'''
flex_replace(lab_old,lab_new,"Integração do Boj no laboratório")
flex_replace("const metric=[['RA',R.A,'kN']","const bojiLoad=root.querySelector('#v350BojiLoad');if(bojiLoad)bojiLoad.textContent=fmt(P)+' kN';const metric=[['RA',R.A,'kN']","Indicador da carga de Boj")
flex_replace("function update(){if(!frame)frame=requestAnimationFrame(animate)}","function update(){if(!frame)frame=requestAnimationFrame(animate)}labUpdate=update;","Atualização do simulador")
flex_replace("function stop(){if(frame)cancelAnimationFrame(frame);frame=0}","function stop(){if(frame)cancelAnimationFrame(frame);frame=0;bojiShotEpoch++;labUpdate=()=>{}}","Limpeza da animação de Boj")
action_old = " function action(a,id){if(a==='flexfilter'"
action_new = r''' function action(a,id){
  if(a==="bojipose"){
   if(screen!=="flexao"||!Object.hasOwn(BojiPoses,id))return true;
   const img=view.querySelector("[data-boji-portrait]");
   if(img){img.src=BojiArt.src(id);img.alt=BojiArt.alt(id)}
   view.querySelectorAll('[data-action^="bojipose:"]').forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.action==="bojipose:"+id)));
   return true;
  }
  if(a==="bojifire"){
   if(screen!=="flexlab")return true;
   const next=Math.min(40,labState.P+4),note=view.querySelector("#v350BojiStatus");
   if(next===labState.P){if(note)note.textContent="A carga máxima de 40 kN foi atingida. Reduza P no controle antes de disparar novamente.";return true}
   labState.P=next;
   const slider=view.querySelector('[data-v80="P"]');if(slider)slider.value=String(next);
   if(note)note.textContent="Boj disparou: P = "+fmt(next)+" kN. Observe o aumento da flecha e do momento fletor.";
   const img=view.querySelector("[data-boji-lab]"),stage=view.querySelector(".v350-boji-lab"),epoch=++bojiShotEpoch;
   if(img){img.src=BojiArt.src("attack");img.alt=BojiArt.alt("attack")}
   if(stage){stage.classList.remove("is-firing");void stage.offsetWidth;stage.classList.add("is-firing")}
   window.setTimeout(()=>{if(epoch!==bojiShotEpoch)return;if(screen==="flexlab"&&img?.isConnected){img.src=BojiArt.src("taunt");img.alt=BojiArt.alt("taunt")}if(stage?.isConnected)stage.classList.remove("is-firing")},720);
   labUpdate();
   return true;
  }
  if(a==='flexfilter' '''
flex_replace(action_old,action_new,"Ações de pose e disparo")
flex_replace("return Object.freeze({GameState,PhysicsEngine,BeamModels,MaterialDB,Q,Config,Renderer,catalog,report,practiceResult,home,chapterNav,study,review,progressView,phaseView,question,answer,lab,setup,stop,action,resetSession});","return Object.freeze({GameState,PhysicsEngine,BeamModels,MaterialDB,Q,Config,Renderer,catalog,report,practiceResult,home,chapterNav,study,review,progressView,phaseView,question,answer,lab,setup,stop,action,resetSession,BojiArt});","Exposição do acervo de Boj")

flexbegin = "{id:'flexbegin',realm:'flex',title:'A ponte interrompida',actor:'Axel',hint:'Conclua os cinco desafios da primeira região de Flexão.',available:p=>['F01','F02','F03','F04','F05'].every(id=>p.flexao.done.includes(id)),lines:['A ponte não se sustenta apenas com força. O caminho depende da geometria, dos vínculos e da forma como as cargas se distribuem.','Os primeiros fundamentos foram dominados. Agora cada região revela um novo princípio de resistência.'],route:'flexao',action:'Continuar Flexão'},"
boji_scene = "{id:'boji',realm:'flex',title:'Boj, o arqueiro das vigas',actor:'Boj',hint:'Disponível no arquivo de personagens.',available:p=>true,lines:['Boj é o antagonista da campanha de Flexão. Seu arco transforma cada flecha em uma força concentrada aplicada sobre as vigas.','Axel precisa compreender a posição e a intensidade de cada carga para prever reações, esforços internos, momento fletor e deformação.'],route:'flexao',action:'Voltar à Flexão'},"
html = once(html, flexbegin, flexbegin+"\n "+boji_scene, "Cena de Boj nas Crônicas")
story_old = '<h2>${esc(scene.title)}</h2><p class="v74-speaker">'
story_new = r'''<h2>${esc(scene.title)}</h2>${scene.id==="boji"?'<img class="v350-boji-story-portrait" src="'+Flexao.BojiArt.src("taunt")+'" alt="'+esc(Flexao.BojiArt.alt("taunt"))+'" decoding="async" draggable="false">':''}<p class="v74-speaker">'''
html = once(html, story_old, story_new, "Retrato de Boj nas Crônicas")

asset_blocks = []
for pose in ("neutral","prepare","attack","taunt"):
    b64 = Path("assets/boji/"+pose+".b64").read_text(encoding="ascii").strip()
    if len(b64) < 50000:
        raise SystemExit("Asset incompleto: "+pose)
    asset_blocks.append('<script type="application/octet-stream" id="v350-boji-'+pose+'">'+b64+'</script>')
asset_tag = '<script id="strux-v24-expansion">'
html = once(html, asset_tag, "\n".join(asset_blocks)+"\n"+asset_tag, "Blocos das quatro poses")

css = r'''
/* V350 · Boj — antagonista de Flexão, arquivo de personagem e disparo didático. */
#sx24 .v350-boji-dossier{margin:14px 0 16px;border:1px solid #d7a3aa;border-radius:15px;background:linear-gradient(135deg,#fff8f6,#fff);color:#512b31;overflow:hidden}
#sx24 .v350-boji-dossier>summary{display:flex;align-items:center;gap:12px;list-style:none;cursor:pointer;padding:12px 15px;min-height:76px}
#sx24 .v350-boji-dossier>summary::-webkit-details-marker{display:none}
#sx24 .v350-boji-mark{display:grid;place-items:center;flex:0 0 46px;width:46px;height:46px;border-radius:13px;background:linear-gradient(145deg,#b83d4c,#68252f);color:#fff;font:900 24px/1 system-ui;box-shadow:0 3px 0 #61232c}
#sx24 .v350-boji-dossier>summary>span:nth-child(2){display:grid;gap:3px;min-width:0}
#sx24 .v350-boji-dossier>summary small{font-size:10px;letter-spacing:.08em;font-weight:800;color:#9d4651}
#sx24 .v350-boji-dossier>summary strong{font-size:16px;color:#49262c}
#sx24 .v350-boji-dossier>summary em{font-size:12px;color:#79565b;font-style:normal}
#sx24 .v350-boji-expand{margin-left:auto;font-size:22px;color:#a52c3c}
#sx24 .v350-boji-dossier[open] .v350-boji-expand{transform:rotate(45deg)}
#sx24 .v350-boji-body{display:grid;grid-template-columns:minmax(120px,190px) minmax(0,1fr);gap:18px;align-items:center;padding:14px 16px 18px;border-top:1px solid #efd1d3;background:#fff5f3}
#sx24 .v350-boji-body>img{display:block;width:100%;height:220px;object-fit:contain;object-position:center bottom;border-radius:12px;background:radial-gradient(ellipse at 50% 65%,#f5dfe0,#fff7f5 72%)}
#sx24 .v350-boji-body p{margin:4px 0 9px;color:#5c3a3f;line-height:1.5}
#sx24 .v350-boji-poses{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}
#sx24 .v350-boji-poses button{min-height:36px;padding:7px 10px!important;background:#fff!important;color:#71323b!important;border:1px solid #dcb4b8!important;border-radius:8px!important;font-size:12px!important}
#sx24 .v350-boji-poses button[aria-pressed=true]{background:#a52c3c!important;color:#fff!important;border-color:#a52c3c!important}
#sx24 .v350-boji-boss{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:9px 13px;border:1px solid #bd5964;border-radius:13px;background:linear-gradient(115deg,#4a242c,#202b29);color:#fff;box-shadow:0 5px 16px #160d102e}
#sx24 .v350-boji-boss>img{flex:0 0 auto;width:clamp(76px,12vw,112px);height:124px;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 3px 5px #0005)}
#sx24 .v350-boji-boss>div{display:grid;gap:4px;min-width:0}
#sx24 .v350-boji-boss small{font-size:10px;letter-spacing:.1em;font-weight:850;color:#f1a3a8}
#sx24 .v350-boji-boss strong{font-size:16px;color:#fff}
#sx24 .v350-boji-boss p{margin:0;color:#f0dadd;font-size:12px;line-height:1.45}
#sx24 .v350-boji-lab{position:relative;display:grid;grid-template-columns:116px minmax(0,1fr);align-items:center;gap:14px;margin:10px 0 14px;padding:12px 15px;border:1px solid #d9a4aa;border-radius:14px;background:linear-gradient(115deg,#fff4f2,#fff);color:#4c2930;overflow:hidden}
#sx24 .v350-boji-lab>img{width:100%;height:150px;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 3px 4px #4d25251c)}
#sx24 .v350-boji-lab>div{position:relative;z-index:2;min-width:0}
#sx24 .v350-boji-lab small{font-size:10px;letter-spacing:.1em;font-weight:850;color:#a52c3c}
#sx24 .v350-boji-lab h3{margin:3px 0 5px;font-size:16px;color:#4c2930}
#sx24 .v350-boji-lab p{margin:4px 0 8px;color:#65444a;line-height:1.45}
#sx24 .v350-boji-lab .v350-boji-load{font-size:13px}
#sx24 .v350-boji-lab .v350-boji-load strong{color:#a52c3c;font-size:15px;font-variant-numeric:tabular-nums}
#sx24 .v350-boji-lab button{min-height:42px;padding:9px 14px!important;background:#a52c3c!important;color:#fff!important;border:1px solid #8c2433!important;border-radius:9px!important;font-weight:800!important}
#sx24 .v350-boji-projectile{position:absolute;left:110px;top:48%;z-index:1;opacity:0;color:#a52c3c;font-size:32px;pointer-events:none;transform:rotate(-18deg)}
#sx24 .v350-boji-lab.is-firing .v350-boji-projectile{animation:v350-boji-flight .72s cubic-bezier(.2,.65,.25,1) both}
@keyframes v350-boji-flight{0%{opacity:0;transform:translate(0,8px) rotate(-18deg) scale(.7)}15%{opacity:1}100%{opacity:0;transform:translate(290px,-28px) rotate(10deg) scale(1.1)}}
#sx24 .v350-boji-story-portrait{float:right;display:block;width:min(38%,210px);max-height:250px;object-fit:contain;object-position:center bottom;margin:0 0 12px 16px;filter:drop-shadow(0 5px 10px #0003)}
#sx24 .v74-scene[data-realm=flex] .v74-scene-copy{overflow:auto}
@media(max-width:620px){
 #sx24 .v350-boji-body{grid-template-columns:minmax(0,1fr);gap:10px}
 #sx24 .v350-boji-body>img{height:190px;max-width:220px;margin:auto}
 #sx24 .v350-boji-boss{gap:8px;padding:7px 9px}
 #sx24 .v350-boji-boss>img{width:72px;height:105px}
 #sx24 .v350-boji-lab{grid-template-columns:84px minmax(0,1fr);gap:9px;padding:10px}
 #sx24 .v350-boji-lab>img{height:125px}
 #sx24 .v350-boji-lab h3{font-size:14px}
 #sx24 .v350-boji-lab p{font-size:12px}
 #sx24 .v350-boji-projectile{left:75px;font-size:25px}
 #sx24 .v350-boji-story-portrait{width:34%;max-height:170px;margin-left:10px}
}
@media(prefers-reduced-motion:reduce){#sx24 .v350-boji-lab.is-firing .v350-boji-projectile{animation:none;opacity:0}}
'''
last_style=html.rfind("</style>")
if last_style<0: raise SystemExit("Folha de estilos final não localizada")
html=html[:last_style]+css+"\n"+html[last_style:]
checks = [
    all('id="v350-boji-'+p+'"' in html for p in ("neutral","prepare","attack","taunt")),
    "function bojiDossier()" in html and "${bojiDossier()}" in html,
    "ANTAGONISTA DA FLEXÃO" in html and "GUARDIÃO DA REGIÃO" in html,
    'data-action="bojifire"' in html and "labUpdate();" in html,
    "id:'boji',realm:'flex'" in html and "v350-boji-story-portrait" in html,
    "feedback=GameState.grade(q,val)" in html,
    "s().done.includes(q.id)" in html
]
if not all(checks): raise SystemExit("Validação do patch falhou: "+str(checks))
html_path.write_text(html,encoding="utf-8")
for p in Path("assets/boji").glob("*.b64"): p.unlink()
Path(".github/scripts/boji_patch.py").unlink(missing_ok=True)
Path(".github/workflows/boji-install.yml").unlink(missing_ok=True)
print("Boj integrado. Validações:", checks, "Tamanho final:", len(html))
