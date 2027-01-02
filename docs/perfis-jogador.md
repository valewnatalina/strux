# Perfis de jogador — STRUX

**Versão:** V20 (beta)  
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

## V20 — Feedback visual de combate

Kiavi recebe uma teia vetorial e um arco de movimento de chute; Rien recebe pulsos, ondas e anéis sonoros. Os efeitos são apresentados em respostas recém-confirmadas de confrontos individuais e Flexão, usando o evento existente `strux:v66-result`, e não são reativados por simples navegação. Respostas incorretas recebem mensagem de revisão sem indicar defesa mecânica. O resultado final dos modos individuais apresenta uma mensagem de conquista ou continuidade conforme o critério de sucesso já existente. Treino, duelo e ausência de personagem preservam o comportamento anterior; o treino de Flexão não emite o evento. O modo de movimento reduzido e a qualidade baixa mantêm os elementos estáticos. Os renderizadores não modificam XP, energia, dano, pontuação, desbloqueios ou persistência. Não foram criados sprites corporais. O mapa de Flexão permanece no escopo separado do PR #15. Testes automatizados: `node scripts/test-hero-combat.cjs`; a validação visual em navegador continua pendente.
