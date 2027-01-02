# STRUX — Revisão de qualidade das questões de Flexão

Data: 2027-01-01 (BRT).
Base: 82c6bcea50e9fa92ae480b6ab808dfb6b2d34c6d (V20).
Commit HTML: 5745b19cf05b9fb461b816c99278ddc3eedf1b27.
Blob HTML: de0167b4d1f515e1aaea6c4da53bc342cb3d955e.
Status: implementado em branch; não publicado.

## Diretriz de produto
Esta frente é responsável por poluição visual, excesso de informação, coerência das imagens, erros de questões, acabamento e padronização. Preservar mangá em narrativa, mapas e personagens; diagramas técnicos devem representar dados e condições físicas, sem entregar respostas. Não eliminar figuras úteis indiscriminadamente.

## Alterações
- 9 enunciados: F26/F27/F28/F55/F56/F73/F74/F75/F76 — hipóteses de aderência, simetria, eixo de referência e sinais. Nenhum gabarito foi alterado.
- 7 guias direcionados: F12/F14/F27/F47/F48/F49/F50 — fórmulas e conferência específicas para a grandeza pedida, incluindo I₂ total das duas faces.
- 12 SVGs focados: F01/F03/F05/F26/F27/F28/F55/F56/F73/F74/F75/F76. Vetores claros, legenda sem escala, dados fornecidos, eixos/pontos pertinentes, contraste e ampliação compatível com o seletor existente. F26 não marca a posição pedida do eixo neutro; F05 não revela o comportamento pós-deformação. As outras 78 figuras mantêm o caminho original de renderização. As imagens raster antigas ficam no arquivo para compatibilidade/histórico.
- 90 IDs e 12 regiões preservados. Sem alteração de progressão, pontuação, motores de física, personagens, README ou banco.

## Evidência
[GitHub Actions 53237931401](https://github.com/valewnatalina/strux/actions/runs/53237931401): validate e apply concluídos com sucesso. 106 testes Node (90 verificações independentes de gabarito, estrutura, hipóteses, figuras, preservação e guias), zero falhas. Suítes de narrativa e onboarding também passaram. Chromium: 12 SVGs em fixture isolada com larguras reais 360/768/1200 px, 3 critérios por largura (quantidade, limites dos textos, ausência de overflow da página), 9/9 verificações aprovadas. Primeira execução detectou rótulos de altura cortados em F55/F56; corrigidos e retestados. Testes não substituem revisão humana de todos os enunciados nem inspeção visual de todas as imagens. Amostra de 14 raster originais inspecionada nesta sessão. Não houve E2E autenticado nem inspeção humana das novas figuras renderizadas.

## Integração
V21 (49953f8a9f85373eea3910a720cc6ad07715a5e8) entrou na main durante a rodada. Conciliar sem apagar efeitos audiovisuais ou a PR #15 de mapa e layout clássico. PR #9 de Boj permanece independente. Patch histórico não deve ser reaplicado ao HTML já corrigido. Workflow temporário de escrita removido e CI de leitura permanente incluído.

## Próximo ciclo
Combinar com as PRs de interface e V21; revisar renderização completa das telas de questões em browser; auditar bancos de Axial, Torção e Cálculo, incluindo consistência de sinal, unidades, gabarito e diagramas. Não presumir que todos os capítulos foram revisados.
