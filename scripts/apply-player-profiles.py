from pathlib import Path

path = Path("index.html")
html = path.read_text(encoding="utf-8")

def replace_once(old, new, label):
    count = html.count(old)
    if count != 1:
        raise SystemExit(f"{label}: expected 1 match, found {count}")
    return html.replace(old, new, 1)

if "v340-character-picker" in html:
    start = html.index("function profile(){")
    end = html.index("\nfunction ", start + 1)
    profile_source = html[start:end]
    corrected = profile_source.replace(r"\`", chr(96)).replace(r"\${", "${")
    if corrected != profile_source:
        html = html[:start] + corrected + html[end:]
        path.write_text(html, encoding="utf-8")
        print("Corrected escaped template literal delimiters.")
    print("Player profile patch already applied.")
    raise SystemExit(0)

profile = r'''function profile(){
 const character=state.identity.character||'';
 const characterName=character==='kiavi'?'Kiavi':character==='rien'?'Rien':'';
 const characterImage=character==='kiavi'?'docs/assets/characters/kiavi.jpg':character==='rien'?'docs/assets/characters/rien.jpg':'';
 return \`<section class="v340-character-picker" aria-labelledby="v340CharacterHeading">
 <div class="v340-character-heading"><p class="sx-kicker">IDENTIDADE DO JOGADOR</p><h3 id="v340CharacterHeading">Escolha seu personagem</h3><p class="sx-muted">\${character? 'Você está jogando como '+characterName+'. Pode trocar de personagem sempre que quiser.':'Escolha quem vai representar você na jornada do STRUX. Sua escolha pode ser alterada a qualquer momento.'}</p></div>
 <div class="v340-character-grid">
 <button type="button" class="v340-character-card v340-character-kiavi" data-action="character:kiavi" aria-pressed="\${character==='kiavi'}"><span class="v340-character-art"><img src="docs/assets/characters/kiavi.jpg" alt="Retrato oficial de Kiavi" loading="lazy" decoding="async"></span><span class="v340-character-copy"><strong class="v340-character-name">KIAVI</strong><span class="v340-character-role">Aventureira das teias</span><span class="v340-character-power">Poderes: chute de impacto e teias</span><span class="v340-character-traits">Aventureira, exploradora e festeira.</span><span class="v340-character-status">\${character==='kiavi'?'✓ Personagem selecionada':'Escolher Kiavi'}</span></span></button>
 <button type="button" class="v340-character-card v340-character-rien" data-action="character:rien" aria-pressed="\${character==='rien'}"><span class="v340-character-art"><img src="docs/assets/characters/rien.jpg" alt="Retrato oficial de Rien" loading="lazy" decoding="async"></span><span class="v340-character-copy"><strong class="v340-character-name">RIEN</strong><span class="v340-character-role">Guardião das ondas sonoras</span><span class="v340-character-power">Poder: ondas sonoras</span><span class="v340-character-traits">Apaixonado por música, mar e artes.</span><span class="v340-character-status">\${character==='rien'?'✓ Personagem selecionado':'Escolher Rien'}</span></span></button>
 </div>
 \${character?'<button type="button" class="v340-character-reset" data-action="character:custom">Usar meu avatar pessoal</button>':''}
 </section>
 <section class="sx58-profile-hero" data-avatar="\${esc(state.avatar)}"><div class="sx58-avatar v340-avatar">\${characterImage?\`<img src="\${characterImage}" alt="Retrato de \${characterName}">\`:state.identity.picture?\`<img src="\${esc(state.identity.picture)}" alt="Avatar escolhido">\`:\`<b aria-hidden="true">\${esc((state.identity.name||'Jogador').slice(0,2).toUpperCase())}</b>\`}<span>NV \${level()}</span></div><div class="sx58-profile-copy"><p class="sx-kicker">PERFIL DO JOGADOR</p><h2>\${esc(state.identity.name||'Jogador')}</h2><p class="sx-muted">\${characterName?'Personagem: '+esc(characterName)+' · ':''}\${esc(title())} · Nível \${level()} · \${state.xp%100}/100 XP para o próximo nível</p><progress max="100" value="\${state.xp%100}" aria-label="XP do nível atual"></progress><label for="sxAvatar">Moldura do perfil <select id="sxAvatar"><option value="base">Original</option>\${shop.filter(s=>state.items.includes(s.id)).map(s=>\`<option value="\${s.id}" \${state.avatar===s.id?'selected':''}>\${esc(s.name)}</option>\`).join('')}</select></label></div>\${button('Voltar à jornada','home')}</section><details class="v340-theory"><summary>Personalizar perfil</summary><form id="v340Identity"><label for="v340Name">Nome de usuário (exibição local)</label><input id="v340Name" maxlength="28" value="\${esc(state.identity.name)}" placeholder="Seu nome no jogo"><label for="v340AvatarFile">Escolher imagem de avatar pessoal</label><input id="v340AvatarFile" type="file" accept="image/png,image/jpeg,image/webp"><p class="sx-muted">Sua imagem pessoal é mantida como alternativa. Quando Kiavi ou Rien estiver selecionado, o retrato oficial do personagem será exibido.</p><button type="submit" class="sx-primary">Salvar perfil</button>\${button('Remover imagem','clearavatar')}</form></details>\${stats()}<section class="sx58-section"><div class="sx58-section-head"><h3>Campanhas clássicas</h3><strong>\${state.classic.length}/250</strong></div><div class="sx58-progress"><progress max="250" value="\${state.classic.length}" aria-label="Questões clássicas creditadas"></progress><p class="sx-muted">Primeiros acertos confirmados neste dispositivo. Os resultados originais continuam no servidor.</p></div></section><section class="v70-panel v70-recommend"><div><p class="sx-kicker">PERFIL ACADÊMICO</p><h3>Atlas do conhecimento</h3><p>Desempenho, evolução e revisão por assunto.</p></div>\${button('Abrir desempenho','academic','sx-primary')}</section>\${Museum.showcase()}<details class="v250-group"><summary><strong>Atalhos da jornada</strong></summary><div class="v150-profile-links">\${tile('Central de missões','Acompanhe seu próximo objetivo.','map','missionhub')}\${tile('Meus companheiros','Resgates e amizade.','map','companions')}\${tile('Crônicas da Torre','Cenas e segredos narrativos.','map','story')}</div></details><details class="v250-group"><summary><strong>Recordes de arena</strong></summary><section class="sx58-section"><div class="sx58-section-head"><div class="sx-row">\${button('Arquivo','arenaarchive')}\${button('Jogar','modes')}</div></div><div class="sx58-records">\${[['survive','Sobrevivência'],['tower','Torre'],['clock','Tempo'],['nightmare','Pesadelo']].map(([id,n])=>\`<article class="sx-stat">\${ico('boss')}<span>\${n}</span><b>\${state.records[id]||0}</b></article>\`).join('')}</div></section></details>\`;
}'''
start = html.index("function profile(){")
end = html.index("\n", start)
html = html[:start] + profile + html[end:]
html = replace_once("identity:{name:'',picture:''},classic", "identity:{name:'',picture:'',character:''},classic", "fresh identity")
html = replace_once(
    "x.identity={name:cleanName340(raw.identity?.name),picture:validPicture340(raw.identity?.picture)?raw.identity.picture:''};x.settings=",
    "x.identity={name:cleanName340(raw.identity?.name),picture:validPicture340(raw.identity?.picture)?raw.identity.picture:'',character:['kiavi','rien'].includes(raw.identity?.character)?raw.identity.character:''};x.settings=",
    "identity normalization"
)
html = replace_once(
    "state.identity={name,picture};save();go('profile');notice('Perfil atualizado.')",
    "state.identity={...prev.identity,name,picture};save();go('profile');notice('Perfil atualizado.')",
    "preserve selected character on profile edit"
)
html = replace_once(
    "const [a,id]=b.dataset.action.split(':');notice('');if(a==='clearavatar')",
    "const [a,id]=b.dataset.action.split(':');notice('');if(a==='character'&&['kiavi','rien','custom'].includes(id)){state.identity.character=id==='custom'?'':id;save();go('profile');notice(id==='custom'?'Avatar pessoal ativado.':id==='kiavi'?'Kiavi selecionada.':'Rien selecionado.');return}if(a==='clearavatar')",
    "character action"
)
css = r'''<style id="strux-v171-player-profiles">
#sx24 .v340-character-picker{margin:0 0 16px;padding:18px;border:1px solid #536a59;border-radius:18px;background:linear-gradient(145deg,#1b2a22,#202833)}
#sx24 .v340-character-heading{margin:0 0 13px}#sx24 .v340-character-heading h3{margin:2px 0 5px;font-size:20px}#sx24 .v340-character-heading p{margin:4px 0}
#sx24 .v340-character-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#sx24 .v340-character-card{width:100%;min-width:0;display:grid;grid-template-columns:108px minmax(0,1fr);gap:13px;align-items:center;padding:11px;border:1px solid #526b59;border-radius:15px;background:linear-gradient(135deg,#1d3827,#273a30);color:#f5f7f2;text-align:left;cursor:pointer;transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease}
#sx24 .v340-character-rien{border-color:#426b9e;background:linear-gradient(135deg,#152345,#20365c)}
#sx24 .v340-character-card[aria-pressed=true]{border:2px solid #b9ef73;box-shadow:0 0 0 2px #b9ef7333,0 8px 24px #0005}#sx24 .v340-character-rien[aria-pressed=true]{border-color:#79baff;box-shadow:0 0 0 2px #79baff33,0 8px 24px #0005}
#sx24 .v340-character-card:focus-visible,#sx24 .v340-character-reset:focus-visible{outline:3px solid #fff;outline-offset:3px}#sx24 .v340-character-card:hover{transform:translateY(-2px)}
#sx24 .v340-character-art{display:block;width:108px;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#101914;border:1px solid #ffffff2b}#sx24 .v340-character-art img{display:block;width:100%;height:100%;object-fit:cover}
#sx24 .v340-character-copy{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}#sx24 .v340-character-name{font-size:19px;letter-spacing:.08em;line-height:1.15}
#sx24 .v340-character-role{font-size:12px;font-weight:750;color:#c6e9c4}#sx24 .v340-character-rien .v340-character-role{color:#b8d8ff}#sx24 .v340-character-power{font-size:12px;font-weight:750;color:#f0e6c9}#sx24 .v340-character-traits{font-size:11px;color:#d0d7d1;line-height:1.35}
#sx24 .v340-character-status{margin-top:4px;padding:4px 8px;border-radius:999px;background:#ffffff17;font-size:11px;font-weight:800}#sx24 .v340-character-card[aria-pressed=true] .v340-character-status{background:#b9ef73;color:#1b2a22}#sx24 .v340-character-rien[aria-pressed=true] .v340-character-status{background:#79baff;color:#10213d}
#sx24 .v340-character-reset{margin-top:12px;border:1px solid #9aa8b5;border-radius:10px;padding:8px 12px;background:#ffffff0c;color:#eef3f6;font-weight:700;cursor:pointer}
@media(max-width:680px){#sx24 .v340-character-grid{grid-template-columns:1fr}#sx24 .v340-character-card{grid-template-columns:96px minmax(0,1fr)}#sx24 .v340-character-art{width:96px}}
@media(prefers-reduced-motion:reduce){#sx24 .v340-character-card{transition:none}#sx24 .v340-character-card:hover{transform:none}}
</style>'''
end = html.rfind("</body></html>")
if end < 0:
    raise SystemExit("HTML closing tags not found")
html = html[:end] + css + html[end:]
path.write_text(html, encoding="utf-8")
print("Applied Kiavi/Rien player-profile integration.")
