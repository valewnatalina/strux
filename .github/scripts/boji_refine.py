from pathlib import Path

def replace_once(text, old, new, label):
    count = text.count(old)
    if count != 1:
        raise SystemExit(f"{label}: expected exactly one match, found {count}")
    return text.replace(old, new, 1)

html_path = Path("index.html")
html = html_path.read_text(encoding="utf-8")

html = replace_once(
    html,
    '<span class="v350-boji-projectile" aria-hidden="true">➶</span>',
    '''<svg class="v350-boji-projectile" viewBox="0 0 140 28" role="presentation" aria-hidden="true" focusable="false">
 <path d="M7 14H116" />
 <path d="M116 14L96 4M116 14L96 24" />
 <path d="M7 14L24 6M7 14L24 22" />
 <path d="M19 14H29" />
 </svg>''',
    "Vector arrow markup"
)

old_css = """#sx24 .v350-boji-projectile{position:absolute;left:110px;top:48%;z-index:1;opacity:0;color:#a52c3c;font-size:32px;pointer-events:none;transform:rotate(-18deg)}
#sx24 .v350-boji-lab.is-firing .v350-boji-projectile{animation:v350-boji-flight .72s cubic-bezier(.2,.65,.25,1) both}
@keyframes v350-boji-flight{0%{opacity:0;transform:translate(0,8px) rotate(-18deg) scale(.7)}15%{opacity:1}100%{opacity:0;transform:translate(290px,-28px) rotate(10deg) scale(1.1)}}
"""
new_css = """/* V351 · Flecha vetorial, resposta visual da viga e acessibilidade do disparo. */
#sx24 .v350-boji-projectile{position:absolute;left:clamp(76px,16%,116px);top:calc(50% - 14px);z-index:4;width:clamp(108px,24%,146px);height:28px;overflow:visible;opacity:0;pointer-events:none;filter:drop-shadow(0 2px 3px #3a1b20a8)}
#sx24 .v350-boji-projectile path{fill:none;stroke:#e2e8e8;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
#sx24 .v350-boji-projectile path:nth-child(2){stroke:#a52c3c;stroke-width:3.8}
#sx24 .v350-boji-projectile path:nth-child(3){stroke:#e2b35d;stroke-width:2.7}
#sx24 .v350-boji-lab.is-firing .v350-boji-projectile{animation:v351-boji-arrow-flight .68s cubic-bezier(.18,.7,.22,1) both}
@keyframes v351-boji-arrow-flight{0%{opacity:0;transform:translateX(0) scale(.78)}12%{opacity:1}78%{opacity:1}100%{opacity:0;transform:translateX(clamp(130px,42vw,330px)) scale(1.04)}}
#sx24 #v80Beam.is-boji-hit #v80BeamBody>path:nth-of-type(2){animation:v351-beam-impact .68s ease-out both}
@keyframes v351-beam-impact{0%,100%{filter:none;stroke-width:12}25%{filter:drop-shadow(0 0 9px #efad83);stroke-width:16}}
#sx24 .v350-boji-lab.is-firing{animation:v351-shot-flash .68s ease-out both}
@keyframes v351-shot-flash{0%,100%{box-shadow:none}24%{box-shadow:0 0 0 3px #e6a27a55,0 0 22px #e6a27a66}}
#sx24 .v350-boji-lab button:disabled{opacity:.58;cursor:not-allowed;filter:grayscale(.25)}
"""
html = replace_once(html, old_css, new_css, "Boj projectile styles")

flex_start = html.index("const Flexao=(()=>{")
flex_end = html.index("\n})();", flex_start)
flex = html[flex_start:flex_end]

draw_old = "const bojiLoad=root.querySelector('#v350BojiLoad');if(bojiLoad)bojiLoad.textContent=fmt(P)+' kN';const metric="
draw_new = "const bojiLoad=root.querySelector('#v350BojiLoad');if(bojiLoad)bojiLoad.textContent=fmt(P)+' kN';const bojiFire=root.querySelector('[data-action=\"bojifire\"]');if(bojiFire){const gain=Math.min(4,Math.max(0,40-P));bojiFire.disabled=gain<=0;bojiFire.textContent=gain<=0?'Carga máxima atingida':'Disparar flecha · +'+fmt(gain)+' kN'}const metric="
flex = replace_once(flex, draw_old, draw_new, "Dynamic fire button state")

action_start = flex.index('  if(a==="bojifire"){')
action_end = flex.index("\n  if(a==='flexfilter'", action_start)
if action_start < 0 or action_end < 0:
    raise SystemExit("Could not locate Boj fire action block")

action_new = r'''  if(a==="bojifire"){
   if(screen!=="flexlab")return true;
   const delta=Math.min(4,Math.max(0,40-labState.P)),note=view.querySelector("#v350BojiStatus");
   if(delta<=0){if(note)note.textContent="A carga máxima de 40 kN foi atingida. Reduza P no controle para continuar.";return true}
   const previous=labState.P,next=previous+delta;
   labState.P=next;
   const slider=view.querySelector('[data-v80="P"]');if(slider)slider.value=String(next);
   const position=labState.a*labState.L;
   if(note)note.textContent="Boj disparou: +"+fmt(delta)+" kN. P = "+fmt(next)+" kN, aplicada a "+fmt(position)+" m de A. A viga e os diagramas foram recalculados.";
   const img=view.querySelector("[data-boji-lab]"),stage=view.querySelector(".v350-boji-lab"),beam=view.querySelector("#v80Beam"),epoch=++bojiShotEpoch;
   if(img){img.src=BojiArt.src("attack");img.alt=BojiArt.alt("attack")}
   if(stage){stage.classList.remove("is-firing");void stage.offsetWidth;stage.classList.add("is-firing")}
   labUpdate();
   if(beam){beam.classList.remove("is-boji-hit");void beam.getBoundingClientRect();beam.classList.add("is-boji-hit")}
   window.setTimeout(()=>{if(epoch!==bojiShotEpoch)return;if(screen==="flexlab"&&img?.isConnected){img.src=BojiArt.src("prepare");img.alt=BojiArt.alt("prepare")}if(stage?.isConnected)stage.classList.remove("is-firing");if(beam?.isConnected)beam.classList.remove("is-boji-hit")},680);
   return true;
  }'''
flex = flex[:action_start] + action_new + flex[action_end:]
html = html[:flex_start] + flex + html[flex_end:]

checks = {
    "vector_arrow": '<svg class="v350-boji-projectile"' in html and '➶</span>' not in html,
    "dynamic_increment": "const delta=Math.min(4,Math.max(0,40-labState.P))" in html,
    "beam_impact": "is-boji-hit" in html and "v351-beam-impact" in html,
    "max_load_feedback": "Carga máxima atingida" in html,
    "return_to_ready_pose": 'BojiArt.src("prepare")' in html,
    "four_official_poses": all(f'id="v350-boji-{p}"' in html for p in ("neutral","prepare","attack","taunt")),
    "grading_unchanged": "feedback=GameState.grade(q,val)" in html,
    "progress_unchanged": "s().done.includes(q.id)" in html
}
if not all(checks.values()):
    raise SystemExit("Static checks failed: " + str(checks))
html_path.write_text(html, encoding="utf-8")

readme_path = Path("README.md")
rd = readme_path.read_text(encoding="utf-8")
rd = replace_once(rd, "Vers%C3%A3o-V15%20Beta", "Vers%C3%A3o-V16%20Beta", "README version badge")
rd = replace_once(
    rd,
    "**250 questões · 43 conteúdos · 3 campanhas · 59 itens catalogados**",
    "**250 questões no catálogo do banco · 90 questões de Flexão no cliente · 4 campanhas · 59 itens catalogados**",
    "README content summary"
)
rd = replace_once(
    rd,
    "**Axel** é o protagonista e orientador da aventura. Seus equipamentos representam instrumentos narrativos para enfrentar os desafios dos reinos. **Sisi** conduz a jornada matemática e apresenta estados emocionais relacionados ao progresso em cada conteúdo. **Lorde Elástico** e **Rei Torq** representam os desafios de carregamento axial e torção, respectivamente.",
    "**Axel** é o protagonista e orientador da aventura. Seus equipamentos representam instrumentos narrativos para enfrentar os desafios dos reinos. **Sisi** conduz a jornada matemática e apresenta estados emocionais relacionados ao progresso em cada conteúdo. **Lorde Elástico** e **Rei Torq** representam os desafios de carregamento axial e torção, respectivamente. **Boj** é o antagonista do capítulo complementar de Flexão: seu arco transforma disparos em cargas concentradas aplicadas às vigas. O arquivo de personagens do capítulo apresenta quatro poses oficiais — neutro, preparação, ataque e provocação — e sua ficha também integra as Crônicas da Torre.",
    "README character description"
)
rd = replace_once(
    rd,
    "As artes acima foram extraídas do próprio jogo. As ilustrações de história e batalha integram as campanhas; a opção de galeria de mangás foi retirada na versão V15.",
    "As artes acima foram extraídas do próprio jogo. As quatro poses de Boj estão incorporadas ao capítulo de Flexão e são reutilizadas no arquivo de personagens, nas cenas narrativas, nos confrontos e no laboratório. A opção de galeria de mangás foi retirada na versão V15.",
    "README art note"
)
campaign_anchor = """### Cálculo I — Treinamento com Sisi

Funções; derivadas; integrais definidas; integrais indefinidas; regras de integração; área sob curvas; máximos e mínimos; condições iniciais."""
flex_section = campaign_anchor + """

### Capítulo complementar — Flexão

A campanha de Flexão é implementada no cliente e complementa o catálogo inicial persistido no banco. Possui **12 regiões e 90 questões**, com navegação por mapa, progressão própria, revisão, indicadores de desempenho e cenas opcionais nas Crônicas da Torre. O laboratório utiliza o modelo de Euler–Bernoulli para vigas, com controles de vão, posição e intensidade das cargas, material e condições de apoio. No laboratório, os disparos de Boj representam incrementos de 4 kN na carga concentrada (até 40 kN); cada disparo recalcula as reações, os diagramas de esforço cortante e momento fletor e a linha elástica. A visualização é didática, com deformação amplificada, e não substitui dimensionamento profissional."""
rd = replace_once(rd, campaign_anchor, flex_section, "README Flexao section")
rd = replace_once(
    rd,
    "| Campanhas, interface e narrativa | Implementadas |",
    "| Campanhas, interface e narrativa | Implementadas |\n| Capítulo complementar de Flexão e antagonista Boj | Implementados no cliente; validar animação, laboratório e experiência móvel |",
    "README status table"
)
rd = replace_once(
    rd,
    "## Estado do projeto\n\n**Versão documentada: V15 (beta).**",
    "## Registro de atualização\n\n- **2027-01-01 — Integração visual de Boj:** quatro poses oficiais, ficha de personagem e cenas de Flexão; o disparo no laboratório altera a carga concentrada e atualiza a resposta da viga. A animação da flecha e o feedback de impacto foram refinados nesta atualização.\n- **2027-01-01 — Capítulo complementar de Flexão:** documentação de 12 regiões, 90 questões e laboratório didático com modelo de Euler–Bernoulli.\n\n## Estado do projeto\n\n**Versão documentada: V16 (beta).**",
    "README change log and version"
)
readme_path.write_text(rd, encoding="utf-8")
print("Boj refinement applied. Checks:", checks, "index bytes:", html_path.stat().st_size, "README bytes:", readme_path.stat().st_size)
