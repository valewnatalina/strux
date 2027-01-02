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
