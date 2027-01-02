# STRUX — Auditoria acadêmica, etapa 05 (02/01/2027)

## Integração anterior
PR #35 integrada com sucesso na main: 6edffb9a5a2b3953458481f36d186df7672a7346. Preserva V25 e consolida as etapas 02–04. Inclui três laboratórios, 44 figuras revisadas e 21 esclarecimentos acadêmicos. As PRs #25 e #32 foram substituídas pela consolidação e não devem ser reaplicadas.

## Laboratório de seções variáveis
Nova aba independente na navegação do Laboratório do Conhecimento. Não substitui o modelo bilinear anterior. Modelos elásticos unidimensionais de barras circulares maciças uniformes, escalonadas e com raio linearmente variável; forças ou torques concentrados na extremidade e distribuídos constantes. Carregamentos com sinal, módulos em GPa, comprimentos e raios em mm. Esforço interno, rigidez, taxa de deformação, deslocamento/rotação, tensão local, cursor compartilhado, valores digitáveis e referência tracejada por x/L.

Para uma seção escalonada, N/T e deslocamento/rotação são contínuos na ausência de força/torque concentrado na interface; EA/GJ, taxa e tensão podem saltar. Valores dos lados x⁻ e x⁺ podem ser consultados. As integrais são avaliadas analiticamente; a expansão em série perto da razão unitária evita cancelamento numérico e não é uma integração por amostragem.

Base didática: Notas de Aula EST-10, Mecânica dos Sólidos, ITA-2018, §§5.3 e 7.3 (seções variáveis, eqs. 7.23–7.24). A seção cônica deve variar suavemente; o modelo é uma aproximação 1D, não um solucionador de elasticidade tridimensional. Não modela flambagem, ruptura, plasticidade nem concentrações de tensão em degraus. Em geometrias de abertura elevada, os resultados servem apenas para explorar a tendência matemática do modelo simplificado.

## Auditoria de bancos compactados
As quatro partes originais foram verificadas por tamanho, SHA-256 individual e SHA-256 do conjunto antes da descompressão gzip. Comparação de enunciados normalizados (Unicode e espaços), alternativas, índices e tolerâncias com os registros de resolução:

| Critério | Resultado |
|---|---:|
| IDs únicos e presentes | 250/250 |
| Enunciados normalizados coincidentes | 250/250 |
| Alternativas corretas coincidentes | 171/171 |
| Respostas numéricas dentro da tolerância registrada | 79/79 |
| Problemas detectados | 0 |

Fases reais de Axial: 11,13,11,12,10,13,10. Torção: 12,12,13,13,14,13,13. O código seleciona questões por nível, não pela ordem global dos IDs; q63–q70 são complementos de fases anteriores e q71–q80 constituem a fase final. Não reordenar os IDs. t59: resposta 3,437746770784939 graus, tolerância 0,01 grau; 3,44 é aceita pela comparação local. As questões do banco compactado não foram modificadas.

## Testes
- Execução 53293378533: 4.802 verificações numéricas independentes do novo modelo, Chromium (entradas decimais, interfaces, referência, sinais, celular), regressões dos três laboratórios e figuras anteriores, testes de Flexão e transições V25. Todos aprovados.
- Execução 53293708910: auditoria dos 250 registros compactados, sem divergências.
- Scripts permanentes: patch-variable-lab-05.cjs, test-variable-lab-05.cjs, inspect-classic-banks-05.cjs, test-classic-banks-05.cjs.

Limites: não foram realizados testes autenticados em produção nem inspeção visual integral das artes de Axial, Torção e Cálculo I. A auditoria compara gabaritos e alternativas com o catálogo, não demonstra que todos os distratores são matematicamente inequívocos; a verificação independente dos distratores e do servidor continua pendente. O laboratório avançado é um experimento didático, não uma ferramenta de dimensionamento certificada. Não foram alterados login, pontuação, IDs, persistência ou backend.
