# STRUX — Reorganização do cabeçalho da capa

Base V22: e9d38f31282679ba53974ce1b1bfbd5b20d38ab0.
Commit HTML: 81b751f7dc5263707f53fdaf22cbfbde86e6d93b.
Blob HTML: eadce3dce8f7705b09dbd5c333bafe72aec76c89.
Status: implementado na branch, sem publicação.

## Decisões
Pedido: reduzir poluição e corrigir a posição dos botões superiores da página inicial. A capa usa dois sistemas sobrepostos, botões legados diretos em .hub-head e menu V59. A intervenção unifica a apresentação mantendo os nós originais: marca e som na primeira faixa; Jornada, Perfil, Desafio Supremo e Menu na segunda; Instruções, Origem, Conquistas e funções secundárias no painel recolhível. O som mantém handler original. O painel permanece no fluxo, não cobre conteúdo. CSS restrito à capa, grade de quatro colunas em telas maiores e duas em telas estreitas, alvos mínimos de 44px, foco visível. Preserva as permissões administrativas e busy state. Os botões legados retornam aos seus pontos originais por placeholders quando a capa deixa de estar ativa. Não alterar capítulos, regras, personagens, banco, README ou artes.

## Validação
[GitHub Actions 53239965623](https://github.com/valewnatalina/strux/actions/runs/53239965623): validate e apply bem-sucedidos. 4/4 testes de contrato; quatro suítes upstream de narrativa, onboarding, audiovisual e poderes aprovadas. Chromium: 21 critérios em cada viewport efetivamente medido (320,360,768,1200 px), 84/84 aprovados. Verificações: menu único, ordem dos botões, nós legados preservados, estado fechado, permissão admin, tamanho, sobreposição, contenção, overflow, colunas, quatro capítulos, abertura, handler legado, Escape, clique externo, handlers de som/perfil, busy/admin, revogação, restauração, reentrada e logout. Fixture isolada usa função e CSS reais com DOM de teste, bridge parent simulada e flush explícito de UI.sync para evitar atrasos de requestAnimationFrame sob relógio virtual. As duas primeiras execuções falharam na configuração da fixture; não foram liberadas. Não equivale a uma captura ou teste E2E da capa autenticada. Workflow temporário de escrita removido; CI somente leitura adicionado.

## Coordenação
Main avançou durante a rodada para 045ca8ee1a688cdd1ca921edddb334554e51eb68. Antes de publicar, reconciliar com a main mais recente e testar a capa real, inclusive os demais estilos e o agendamento dos observers. PRs #15, #20 e #21 são frentes complementares ainda pendentes de consolidação; não reaplicar patch histórico ao HTML já corrigido. Próximo ciclo: integrar as correções, verificar capa completa, padronizar menus internos e auditar Cálculo I, sem perder alterações paralelas.
