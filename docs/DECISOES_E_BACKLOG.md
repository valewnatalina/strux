# STRUX — Registro de decisões e backlog

> Estados: **Aprovado** = decisão explícita registrada; **Em aberto** = precisa de implementação, validação ou detalhamento; **Referência histórica** = decisão antiga que pode ter sido alterada posteriormente. Atualizar ao aceitar ou concluir cada item.

## 1. Decisões aprovadas

| ID | Área | Decisão | Estado |
|---|---|---|---|
| DEC-001 | Identidade | Manter estética de mangá como linguagem visual do jogo | Aprovado |
| DEC-002 | Capítulos | Manter símbolos próprios dos capítulos na Home | Aprovado |
| DEC-003 | Flexão | Usar vermelho como cor temática fora do conteúdo interno | Aprovado |
| DEC-004 | Flexão | Usar M como símbolo provisório na Home | Aprovado |
| DEC-005 | Flexão | Manter layout interno compatível com Carga Axial e Torque | Aprovado |
| DEC-006 | Flexão | Boj é o vilão e usa uma flecha para aplicar força nas vigas | Aprovado |
| DEC-007 | Navegação | Retornar à Home deve abrir a página inicial, sem reabrir automaticamente a questão anterior | Aprovado |
| DEC-008 | Revisão | Botão de revisão somente dentro do contexto do capítulo | Aprovado |
| DEC-009 | Revisão | Distribuir questões de revisão nos capítulos correspondentes quando pertinentes | Aprovado |
| DEC-010 | UX | Reduzir poluição visual, excesso de texto e repetição de informações | Aprovado |
| DEC-011 | Mapas | Centralizar e melhorar acabamento, legibilidade e interação dos mapas | Aprovado |
| DEC-012 | Desafio | Retirar dicas explícitas do desafio para conquistar o avião | Aprovado |
| DEC-013 | Desafio | Aumentar a dificuldade do Desafio Supremo, sem tornar instruções confusas | Aprovado |
| DEC-014 | Conteúdo | Melhorar imagens das questões para serem claras, bonitas e coerentes com o problema | Aprovado |
| DEC-015 | Recompensas | Simplificar a apresentação de recompensas e regiões, priorizando informação visual | Aprovado |
| DEC-016 | Documentação | Manter documentação atualizada a cada mudança relevante | Aprovado |
| DEC-017 | Engenharia | Preservar a Main protegida e desenvolver por branches/PRs | Aprovado |

## 2. Backlog priorizado

### P0 — Integridade e segurança do desenvolvimento
- [ ] **BL-001:** Inventariar o portal V340 e identificar a versão real dos módulos carregados.
- [ ] **BL-002:** Conferir a versão servida pelo GitHub Pages e registrar commit/deployment.
- [ ] **BL-003:** Revisar os PRs abertos antes de qualquer merge; identificar conflitos e sobreposição de escopo.
- [ ] **BL-004:** Verificar o estado dos quatro binários, manifesto e hashes sem substituí-los indevidamente.
- [ ] **BL-005:** Auditar o fluxo de cadastro e autenticação com evidências; separar falhas locais, simuladas e de produção.
- [ ] **BL-006:** Conferir o esquema e as permissões do Supabase apenas com acesso autorizado; não reaplicar migrações antigas.

### P1 — Flexão e Boj
- [ ] **BL-007:** Auditar o módulo Flexão efetivamente presente na Main.
- [ ] **BL-008:** Conferir layout da Flexão contra Carga Axial e Torque.
- [ ] **BL-009:** Conferir paleta vermelha externa ao capítulo e símbolo M provisório na Home.
- [ ] **BL-010:** Implementar/validar Boj, sua flecha e a aplicação visual da força nas vigas.
- [ ] **BL-011:** Validar modelos de viga, apoios, cargas, reações, cortante, momento e linha elástica.
- [ ] **BL-012:** Auditar as questões da Flexão, a distribuição por fases e a qualidade dos diagramas.

### P1 — Experiência visual e navegação
- [ ] **BL-013:** Revisar centralização, escala, composição e responsividade dos mapas.
- [ ] **BL-014:** Redesenhar a apresentação de recompensas regionais, reduzindo excesso de informação.
- [ ] **BL-015:** Verificar o retorno à Home e o comportamento de retomada de sessão.
- [ ] **BL-016:** Verificar que Revisão apareça somente dentro dos capítulos.
- [ ] **BL-017:** Distribuir questões de revisão nos conteúdos correspondentes, sem duplicação desnecessária.
- [ ] **BL-018:** Revisar ilustrações de questões em desktop e celular.

### P2 — Progressão e expansão
- [ ] **BL-019:** Reavaliar dificuldade e clareza do Desafio Supremo; preservar ausência de dicas explícitas.
- [ ] **BL-020:** Conferir recompensa do avião e persistência do desbloqueio.
- [ ] **BL-021:** Auditar a recuperação de partidas interrompidas e a persistência de expansão.
- [ ] **BL-022:** Distinguir claramente funcionalidades implementadas de protótipos e propostas em PRs.
- [ ] **BL-023:** Avaliar conteúdo adicional e personagens sem prejudicar coerência narrativa/pedagógica.

### P2 — Documentação e qualidade
- [ ] **BL-024:** Manter README, modelagem, memória e changelog sincronizados.
- [ ] **BL-025:** Criar inventário técnico de módulos, contratos, eventos e dependências do portal.
- [ ] **BL-026:** Criar matriz de testes de regressão visual, navegação, conteúdo e persistência.
- [ ] **BL-027:** Documentar fontes acadêmicas e critérios de validação das questões de engenharia.

## 3. Pull requests encontrados no snapshot de 01/01/2027

| PR | Tema | Estado observado | Regra de tratamento |
|---|---|---|---|
| [#1](https://github.com/valewnatalina/strux/pull/1) | Auditoria de regressão de cadastro | Draft aberto | Não declarar correção de produção sem evidência |
| [#2](https://github.com/valewnatalina/strux/pull/2) | Documentação e consistência V160 | Draft aberto | Consultar como histórico; reavaliar contra V340 |
| [#3](https://github.com/valewnatalina/strux/pull/3) | Recuperação de partidas interrompidas | Draft aberto | Patch V160 precisa ser conferido contra a Main atual |
| [#4](https://github.com/valewnatalina/strux/pull/4) | Verificação estática do release | Draft aberto | Testes read-only; não assumir gate obrigatório |
| [#5](https://github.com/valewnatalina/strux/pull/5) | Testes de contrato da Flexão | Draft aberto | Testes reportados 4/4 no PR; verificar base e integração antes de confiar |

Os PRs acima foram encontrados abertos no snapshot. Seu estado pode mudar; consultar GitHub antes de qualquer ação. Nenhum deles deve ser considerado integrado apenas por existir.

## 4. Registro de novas decisões

Para cada nova decisão, adicionar:
- ID sequencial;
- data;
- área/módulo;
- problema observado;
- decisão aprovada em linguagem objetiva;
- alternativas descartadas, se relevantes;
- impacto no código, visual, dados e documentação;
- teste/critério de aceitação;
- estado e PR/commit relacionado.

Não converter sugestões do assistente em decisões aprovadas sem confirmação explícita da responsável pelo projeto.
