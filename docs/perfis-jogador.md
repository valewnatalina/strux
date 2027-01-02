# Perfis de jogador — STRUX

**Versão:** V25 (beta)  
**Data:** 2027-01-01  
**Escopo:** identidade visual selecionável no perfil do jogador.

## Personagens

| Campo | Kiavi | Rien |
|---|---|---|
| Identidade visual | Verde | Azul |
| Poderes | Chute de impacto e teias | Ondas sonoras |
| Personalidade e interesses | Aventureira, exploradora e festeira | Música, mar e artes |
| Arte oficial | `docs/assets/characters/kiavi.jpg` | `docs/assets/characters/rien.jpg` |

Os retratos do repositório são versões JPEG otimizadas para a interface. Os arquivos originais enviados para o projeto permanecem como referência de arte.

## Comportamento da interface

- A seleção fica disponível em **Meu Perfil**, em dois cartões com retrato, nome, poderes e descrição.
- O personagem selecionado recebe indicação visual e passa a aparecer no avatar do perfil.
- A pessoa pode alternar entre Kiavi e Rien a qualquer momento.
- A opção **Usar meu avatar pessoal** limpa somente a escolha oficial e restaura o avatar pessoal, se houver.
- A imagem pessoal continua armazenada como alternativa; escolher um personagem oficial não a apaga.
- A seleção não altera questões, cálculos, pontuação, XP, moedas, conquistas, dificuldade ou progressão das campanhas.

## Persistência e compatibilidade

A escolha usa o estado de identidade já existente no perfil:

- Campo: `identity.character`.
- Valores aceitos: `kiavi`, `rien` ou string vazia.
- Persistência: mecanismo local já utilizado pelo estado de expansão do STRUX.
- Compatibilidade: perfis antigos sem o campo são normalizados para string vazia; nenhuma migração de banco de dados é necessária.
- A seleção não substitui `identity.name` nem `identity.picture`.

**Limite atual:** a escolha segue a persistência local já usada pelo perfil. Sincronização específica dessa preferência entre dispositivos não é declarada nesta versão.

## Critérios de validação

A validação automatizada verifica a sintaxe do script principal com `node --check` e confirma a integridade dos dois arquivos JPEG.

1. Perfil antigo abre sem erro e sem perda de progresso.
2. Selecionar Kiavi atualiza o cartão e o retrato do perfil.
3. Selecionar Rien substitui a escolha anterior e atualiza o retrato.
4. Reabrir o jogo no mesmo dispositivo mantém a escolha.
5. Usar avatar pessoal limpa apenas `identity.character`.
6. Editar nome ou imagem pessoal preserva a escolha do personagem.
7. Layout funciona em desktop e celular e respeita preferência por movimento reduzido.

## V18 — Presença narrativa

A identidade selecionada aparece no início da jornada complementar, no lado do jogador nas arenas individuais e como aliado de Axel nos confrontos de Flexão. Em sete cenas das Crônicas da Torre, o personagem acrescenta uma reação própria na última página, sem substituir falas de Axel, Sisi, Rei Torq ou Boj. Os efeitos de acerto são exclusivamente visuais, respeitam a preferência por movimento reduzido e não oferecem dicas, vantagens ou recompensas. Treinos e duelos não recebem celebrações específicas; os capítulos clássicos em iframes mantêm seus protagonistas. Sem personagem selecionado, as cenas e confrontos conservam o comportamento original. Não há migração de dados nem alteração de persistência. Os títulos de aliados e falas são propostas narrativas desta versão.

### Regressão automatizada

`node scripts/test-player-narrative.cjs` verifica a sintaxe do script da expansão, seleção dos dois personagens, fallback, falas, integração com Flexão e feedback de acerto, integridade JPEG e ausência de mutação de estado pelos renderizadores. Testes visuais em navegador e sincronização entre dispositivos continuam pendentes.

## V19 — Entrada e arquivo de personagens

Na tela inicial da jornada complementar, sem partida ativa, perfis sem escolha ou dispensa anterior veem cartões de Kiavi e Rien. Não há bloqueio dos capítulos: a pessoa pode escolher depois. O campo booleano `identity.characterIntroSeen` é normalizado com valor falso para perfis antigos sem escolha; uma escolha existente implica verdadeiro. A opção de avatar pessoal também marca a apresentação como vista. O arquivo acessível pelo perfil e pela jornada exibe as artes existentes e biografias, sem introduzir poderes mecânicos. As mudanças de preferência usam uma operação com rollback da identidade em caso de falha de `save()`. Esta melhoria abrange a mesma falha tratada no rascunho PR #12, sem aplicar seu patch histórico. A persistência permanece local. Teste: `node scripts/test-hero-onboarding.cjs`. Validação de interface em navegador permanece pendente.

## V20 — Efeitos de resposta dos personagens

Os retratos oficiais permanecem inalterados. Em confrontos individuais da expansão e questões de campanha de Flexão que já usam o feedback de personagem, Kiavi ganha uma teia expansiva e um arco de chute no acerto; Rien ganha ondas sonoras. No erro, ambos recebem um motivo gráfico de defesa e uma frase de incentivo à revisão. São efeitos narrativos: não aplicam dano, escudo, ajuda, bônus ou alterações no cálculo de notas. Treinos, duelos e capítulos clássicos permanecem como antes. A apresentação é estática se movimento estiver desativado, qualidade estiver baixa ou o sistema indicar movimento reduzido. Não há novos arquivos de arte corporal. Testes de contrato em `scripts/test-player-narrative.cjs` verificam os dois resultados, os dois personagens, ausência de mutação e opções de movimento. O mapa e a padronização de Flexão são tratados na frente paralela PR #15; esta alteração não modifica seu layout.

## V21 — Direção audiovisual

O módulo `HeroAV21` usa o contexto Web Audio já existente, sem áudio externo. Kiavi: teia, impacto grave e brilho; Rien: camadas de ondas tonais; Boj: tensão, voo e impacto aproximadamente 490 ms após o disparo. A animação de impacto da viga acompanha esse intervalo; o cálculo continua imediato. Os efeitos dos heróis são disparados apenas após confirmação válida, não no render de feedback salvo. Transições ocorrem em questões novas; conquistas de Flexão são detectadas apenas no primeiro preenchimento da região e a conclusão de arena usa o resultado já calculado. O som permanece opt-in no controle existente da expansão; fechar, navegar, silenciar ou ocultar a página cancela a sequência. Movimento reduzido, baixa qualidade e configuração de animações desativada mantêm o conteúdo estático. Sem mudanças em XP, energia, regras, banco ou desbloqueios. Não introduz animação corporal quadro a quadro: retratos e poses existentes são animados com transformações e SVG. PRs paralelos #15, #17 e #9 devem reconciliar seus pontos de integração antes do merge; nenhum rascunho foi incorporado automaticamente. Teste `node scripts/test-hero-av.cjs` com contexto simulado; teste audível e visual em navegador ainda necessário.

## V22 — Identidade e poderes desbloqueáveis

O avatar oficial escolhido passa a aparecer também no botão Perfil da expansão e no atalho Perfil e museu dos capítulos clássicos quando disponível. O avatar pessoal original permanece guardado. A preferência continua local por conta/dispositivo; não altera o cadastro remoto. Kiavi: Chute de impacto (nível 3) e Teia de proteção (nível 5); Rien: Pulso sonoro (nível 3) e Barreira de ressonância (nível 5). Desbloqueio manual sem custo adicional; lista persistida em `identity.heroPowers`, normalizada por nível e identificadores. Cada partida permite somente uma ativação do personagem selecionado, válida para a próxima resposta, mesmo após pausa/reabertura. Ataque: +3 dano apenas em acerto e guardião regional vivo; defesa: reduz 5 da perda normal de 15 em erro. Não acumula com bônus de dano ou escudo integral existentes. Defesa também em Sobrevivência/Torre. Excluídos treinos, eventos, duelos, Contra o Tempo, Pesadelo, Supremo e capítulo secreto; Flexão e capítulos clássicos não têm alterações de regras. Nenhum benefício em XP, notas, respostas, moedas ou desbloqueios acadêmicos diretos. Trocar personagem não repõe a ativação. Entradas de Boj e guardiões com efeito e som breve; brilho ambiental no mapa de Flexão respeita movimento reduzido. Não há novas artes corporais, trilha contínua ou sincronização remota. Testes automatizados: `node scripts/test-hero-powers.cjs`; inspeção visual e sonora em navegador pendente.

## V23 — Apresentação e transparência dos poderes

A árvore apresenta retrato, nível, quantidade de poderes desbloqueados, progresso de XP e estados bloqueado/pronto/desbloqueado. A confirmação de desbloqueio tem som próprio e animação única, com foco no estado atualizado. O confronto registra o benefício incremental efetivo da habilidade, limitado à vida restante do inimigo, à energia do jogador e à não acumulação com bônus comum ou escudo. Se não houver efeito, a ativação ainda é consumida. O campo opcional `run.heroPower.applied` é apenas informativo, limitado a 0–3 (ataque) ou 0–5 (defesa) na resposta confirmada; partidas antigas não recebem comprovantes retroativos. O rascunho da questão é capturado antes de persistir a ativação. Não altera o balanceamento V22, XP, notas ou capítulos clássicos/Flexão. Testes de contrato ampliados em `scripts/test-hero-powers.cjs`. Verificação de aparência e som em navegador real permanece pendente. PRs paralelos de questões e mapas não foram mesclados nesta atualização.

## V24 — Cinemática de combate e conclusão

A preparação de um poder mostra seu símbolo, nome, efeito limitado e indicação de próxima resposta. Não há tempo de carregamento nem alteração de consumo. Chute, teia, pulso e barreira usam sinais sonoros de preparação distintos. Nas missões regionais com guardião, a animação pós-resposta passa a incluir um efeito visual entre os combatentes e reação do retrato, sem alterar dano ou resposta. A tela final regional apresenta uma frase de Kiavi/Rien a partir do resultado `pass` já calculado, sem alegar derrota do guardião quando a missão não foi concluída. Nenhum novo efeito de confronto ou tela final foi acrescentado ao Supremo, duelos, treino, arenas ou capítulos clássicos. O movimento é disparado pelos eventos existentes e respeita as preferências de acessibilidade. Não altera os recibos, regras ou persistência corrigidos nas frentes paralelas #27/#29; não mescla esses PRs. Teste novo `scripts/test-hero-cinematics.cjs`, além da suíte de áudio ampliada. Inspeção visual e audível real desta versão pendente.

## V25 — Ambientação de entrada

Cinco motivos originais sintetizados por Web Audio: axial (grave e metálico), torção (variação tonal), cálculo (notas ascendentes), convergência mista (camadas harmônicas) e Flexão (grave descendente). A entrada regional usa o tema da disciplina declarado no briefing; Flexão toca apenas ao entrar de fora de suas telas. São vinhetas inferiores a um segundo, não música contínua. Usam o controle de som e cancelamento existentes. Reabrir a mesma tela, avançar questões, acessar Supremo e retornar dentro de Flexão não dispara a vinheta. Efeito visual localizado e breve, sem alteração de física, questões, XP, poderes, persistência ou DOM dos capítulos clássicos. Respeita movimento reduzido e baixa qualidade; não há animação corporal ou repouso contínuo. Teste `scripts/test-realm-ambience.cjs`. PR #31 é um candidato consolidado anterior à V24 e exige reconciliação antes de integrar; não foi mesclado automaticamente. Validação visual e audível real ainda pendente.

## V26/V27 — Perfil compacto e movimento contextual (candidato integrado)

Porta os renderizadores de perfil e marcos de poderes do PR #34 sobre a revisão acadêmica 6edffb9, após verificar que os trechos originais eram idênticos. Preserva os dados, formulários, botões e regras. O perfil exibe o retrato e os marcos do personagem selecionado antes dos painéis recolhíveis; datas de desbloqueio não são armazenadas e não são inventadas. V27 acrescenta movimentos breves e distintos dos retratos de Kiavi/Rien e Boj (dois ciclos de até 1,85 s, somente em telas narrativas/arquivo), desativados ao ocultar a página, reduzir movimento ou usar qualidade baixa. Não anima perguntas, não toca áudio ocioso e não cria vantagens. O resultado regional distingue primeira conclusão de revisita; utiliza a condição já existente que adiciona a região concluída, sem conceder recompensa nova. Testes de perfil e movimento em Node e regressão das seis suítes anteriores. Validação visual/sonora em navegador real pendente. Candidato não publicado até integração das frentes paralelas.

A validação adicional usa Chromium via Playwright para testar o renderizador do perfil em uma fixture de 390/820 px, painéis expansíveis, retratos e CSS de movimento reduzido. A primeira execução passou nas suítes Node e parou na dependência ausente do Playwright; o workflow instala a dependência explicitamente. A fixture não é um teste de ponta a ponta da conta ou da sonorização real.
