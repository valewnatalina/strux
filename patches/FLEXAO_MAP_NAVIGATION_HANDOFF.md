# STRUX — Mapa e navegação de Flexão

Data: 2027-01-01 (BRT).
Status: implementado em branch, validado em teste de contrato e navegador isolado; não publicado.
Base: b0d4bb7f4d91c7b9408897ba75ace4cbd58408e9
Commit de aplicação: b054cf528359d73130b69a1dbc3c900110227194
Blob HTML validado: fe77c171209a010c1ae22f900634500ace9d3a22

## Escopo e decisões
Preservar o mapa oficial, os 12 pontos, a arte de Boj, a campanha e suas regras. Centralizar o mapa na área útil; manter os alvos de 44 px e permitir rolagem interna em telas estreitas. Exibir roteiro expandido no celular, legenda textual e marcação da próxima missão derivada do progresso. Diferenciar modo de investigação, respeitando bloqueios, e manter o acesso às missões. Priorizar a ação de continuar na região antes do confronto. Limitar a paginação de revisão e impedir rerender sem mudança de página. Reforçar tema vermelho e contraste no escopo de Flexão. Não alterar enunciados, respostas, física, recompensas, banco, artes ou perfis.

## Arquivos
- index.html: renderizadores, navegação e CSS de Flexão.
- tests/flexao-map-navigation.cjs: 13 testes de contrato e fixture isolada de layout.
- .github/workflows/flexao-map-regression.yml: verificação permanente, somente leitura.
- patches/flexao-chapter-map-navigation.patch: registro histórico; não reaplicar.

## Validação
GitHub Actions [53232683327](https://github.com/valewnatalina/strux/actions/runs/53232683327): tarefas validate e apply aprovadas. Aplicação exata e git diff --check passaram. 13/13 testes de contrato em Node VM, com dados sintéticos. Chrome executou a fixture com a arte real e regras CSS do jogo, em iframes de 360, 768 e 1200 px; em cada largura, 9/9 verificações passaram: 12 marcadores, tamanho mínimo, ausência de sobreposição, contenção no mapa, carregamento de arte, centralização no conteúdo, ausência de overflow horizontal da página, rolagem interna quando necessária e roteiro aberto na fixture. Não equivale a E2E autenticado ou inspeção visual humana de todo o jogo. Testes anteriores identificaram a ausência de newline no HTML original e um critério de centralização que incluía a barra de rolagem; corrigidos no patch e na fixture antes da aplicação.

O workflow temporário de escrita foi removido. O blob modificado foi conferido. O commit de aplicação alterou o HTML somente nesta branch.

## Continuidade
Durante a execução, a main avançou para V19 (cce50bf351c714334d6c2903f5b8468299cc8b4f), com onboarding e fichas de personagens. Antes de integrar, revisar o diff da PR contra a main atual, preservar V19, avaliar possíveis conflitos com PRs #9 e #12 e executar novamente os testes sobre a combinação. Validar visualmente o mapa em sessão real, navegação de investigação, foco por teclado, dispositivos móveis e transições dos confrontos. Sem merge ou publicação realizados nesta etapa. Próxima frente proposta: integração das melhorias pendentes e auditoria dos layouts de Axial e Torção, usando o padrão de Flexão sem impor sua paleta a outros capítulos.

## Rodada de paridade visual com Axial e Torção — 2027-01-01 (BRT)
Decisão explícita da responsável pelo produto: manter mapa próprio de Flexão e aplicar às telas internas o padrão dos capítulos clássicos. Trabalhar em paralelo como equipe, consultando a main e PRs antes de editar.

Referência concreta: o adaptador clássico struxV18Patch/organizeHome e question() organiza cabeçalho, ações primárias antecipadas, detalhes opcionais de missão, cartão central de questão (940 px), ferramentas recolhíveis e resolução fechada no acerto/aberta no erro. A implementação de Flexão reproduz essa hierarquia com tema vermelho, sem reutilizar código de armazenamento ou misturar motores de questões. Preserva mapa, Boj, narrativa, perguntas, figuras, validação e progressão. O confronto completo fica disponível em painel recolhível; a barra de progresso permanece visível. A ação “Rever desde o início” abre a primeira questão, sem reiniciar o progresso nem criar uma fila nova.

- Commit HTML: e7bb86679c1ad40ae9d4f9ebb1f9c6be8bb52968; blob ce3a5a3f8aabe3df0fe46731af5dc1fe575f23c8.
- Execução [53234948119](https://github.com/valewnatalina/strux/actions/runs/53234948119): 22/22 testes de contrato aprovados (13 anteriores + 9 novos), git diff --check e aplicação confirmados. Os 27 checks Chromium da rodada de mapa continuam como evidência histórica, não como teste das novas telas. A nova rodada não executou navegador nem sessão autenticada.
- CI de mapa agora inclui tests/flexao-classic-layout.cjs; workflow de escrita temporário removido.

### Coordenação de equipe
Frente desta PR #15: interface de Flexão (mapa, missão, questões e revisão). Frente dos personagens: V19 na main (cce50bf351c714334d6c2903f5b8468299cc8b4f), preservar onboarding e fichas. PR #9: laboratório de Boj. PR #12: persistência de personagem, verificar redundância com V19 antes de integrar. PRs #6 e #10: memória e README, não editar concorrencialmente. Não há comunicação direta entre chats; o repositório é o ponto comum, com commits, PRs, testes e handoff. A PR #15 ainda apresenta conflito com a main atual segundo o GitHub; não publicar ou mesclar sem resolução e testes conjuntos. Próxima ação: reconciliar a branch com a main sem sobrescrever V19, validar a combinação e revisar as telas internas em navegador real antes de publicar.

### Reconciliação efetivamente concluída
Merge na branch de trabalho (não na main): 80e2d0ea91bb805519e839223b08756ac74fb2f9. Execução [53235337417](https://github.com/valewnatalina/strux/actions/runs/53235337417) concluída com sucesso. Reconstrução partiu do HTML V19 e verificou 10 âncoras/hunks dos dois patches; o README, docs, testes e workflow dos personagens permaneceram exatamente iguais à V19. Passaram 22 testes de contrato de Flexão, as duas suítes de narrativa/onboarding, análise sintática JS e 27 checks de layout do mapa Chromium (360/768/1200 px). GitHub confirmou PR #15 sem conflito com a main V19 consultada. Workflow temporário removido. Não houve teste visual completo das telas novas de missão/questão, E2E autenticado, merge na main ou deploy.
A V19 também implementa a correção da PR #12 por HeroOnboarding19.choose, restaurando state.identity em falha de save(), com guarda de tela e mensagem correta; a suíte upstream cobre o comportamento. Evitar mesclar a PR #12 como implementação redundante. Próxima frente: revisar as telas novas em navegador e testar a integração de Boj #9 com a versão combinada, antes da publicação.
