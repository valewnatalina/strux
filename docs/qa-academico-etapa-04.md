# STRUX — Auditoria acadêmica, etapa 04 (02/01/2027)

## Escopo e resultados
Base inicialmente V24 (8d95c1e3adfdae7873cada8b9fa51223b8c0eb94). As melhorias foram preparadas em módulos reproduzíveis para permitir integração sem sobrescrever outras frentes.

| Capítulo | Respostas examinadas | Cálculos numéricos independentes |
|---|---:|---:|
| Axial | 80 | 24 |
| Torção | 90 | 53 |
| Flexão | 90 | 85 |
| Cálculo I | 80 | revisão algébrica/conceitual |
| Total | 340 | 162 |

As 178 respostas restantes foram revisadas conceitual/algebricamente, sem divergências identificadas. Não equivale à certificação integral: a correspondência individual às apostilas, alternativas, gabarito efetivamente executado no servidor, arredondamentos específicos e contexto das figuras legadas continuam sujeitos a testes. Os bancos comprimidos e o backend não foram alterados.

21 esclarecimentos em Axial, Torção e Cálculo I, além das convenções explícitas em F55/F56. Identificadores, respostas, pontuação, autenticação e progresso preservados.

## Laboratórios
Flexão: valores digitáveis, símbolos, corte comum aos diagramas V/M/v, extremos por pontos críticos, escala estável, referência tracejada. Axial/Torção: controles digitáveis, símbolos com valores abaixo da estrutura, quatro diagramas ao longo de x (esforço, rigidez elástica, taxa de deformação e deslocamento/rotação), cursor, referência tracejada e escalas conservadas. A referência é temporária e desaparece ao trocar de experimento/reabrir a tela. Comparações de comprimentos distintos usam x/L. Após ruptura idealizada, os diagramas da seção íntegra são ocultados. O modelo bilinear original permanece; EA/GJ pós-escoamento representam rigidez elástica de referência, não rigidez tangente. Os gráficos espaciais correspondem a barras uniformes, sem carga distribuída; não representam casos gerais de barras escalonadas.

## Ilustrações
As 90 imagens originais de Flexão foram inspecionadas individualmente ao longo das etapas. A primeira revisão vetorial cobre 28 figuras; a revisão complementar acrescenta 16 (44 no total). Os arquivos WebP originais são preservados; os esquemas selecionados passam a ser renderizados diretamente pelos parâmetros das questões, sem usar os gabaritos. Inclui centragem, eixos, dimensões de seções, setas triangulares, momentos, apoio móvel simbólico, raio de curvatura, corte interno próximo ao engaste e legibilidade de cargas combinadas. As demais 46 imagens originais foram mantidas; ajustes finos posteriores ainda podem ser necessários. As imagens de outros capítulos não foram integralmente inspecionadas.

## Validação
Execução V24 53291930345: sucesso nos contratos científicos (59 testes anteriores, 1.134 configurações/22.302 verificações), banco de Flexão e fixtures Chromium de laboratório e 28 ilustrações. O teste de ilustrações mede limites dos textos, não certifica a beleza nem toda sobreposição possível. A consolidação na versão mais recente deve repetir os testes com as 44 figuras e preservar as outras frentes. Testes em navegador isolado não equivalem a teste autenticado em produção.

## Integração
Usar os patches em ordem: patch-lab-qa.cjs; patch-academic-stage03.cjs; patch-academic-stage04.cjs; patch-academic-art-finish.cjs. Conferir compatibilidade e executar todos os testes antes de publicar. Não integrar novamente PRs 25 e 32 após consolidação.
