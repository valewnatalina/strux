# Auditoria acadêmica — etapa 03 (02/01/2027)

Base: main V23, commit 045ca8ee1a688cdd1ca921edddb334554e51eb68. Branch independente para reconciliar o laboratório com a evolução da main sem descartar a progressão dos personagens. A PR 25 permanece histórica; não integrar ambas as versões do patch.

## Inventário e validação

| Capítulo | Registros | Respostas recalculadas/validadas |
|---|---:|---:|
| Axial | 80 | 24 numéricas (etapa 02) |
| Torção | 90 | 53 numéricas (etapa 02) |
| Flexão | 90 | 85 numéricas + 5 conceituais |
| Cálculo I | 80 | 80 revisões conceituais/algébricas do catálogo |
| Total | 340 | 247 verificações de resposta |

Não foram encontradas divergências nas respostas verificadas. Não é homologação completa: alternativas reais, backend, correspondência individual com o material de aula, ordem real, gráficos e imagens ainda precisam de auditoria. Em Flexão há 90 identificadores únicos e 90 imagens incorporadas; isso comprova existência, não legibilidade nem precisão visual.

## Flexão

O script test-academic-flex-bank.cjs revalida as 90 respostas por fórmulas de equilíbrio, integração e resistência dos materiais e confere IDs e quantidade de artes. F55 e F56 agora têm as convenções explícitas também no texto alternativo.
F39/F40: a igualdade dos módulos dos momentos extremos resulta em b²=3L²/4 para b>3L/4. As figuras mostram posição ilustrativa; deixar isso explícito e não sugerir valor resolvido. As regiões 1–6 apresentam fundamentos e as 7–12 retomam os tópicos em problemas mais complexos. Manter como dois ciclos pedagógicos até verificar o mapa e o desbloqueio real, em vez de renumerar IDs.

## Cálculo I e Axial

Treze hipóteses complementares exibidas ao lado de questões específicas sem substituir os textos canônicos nem alterar gabaritos:
q01, q07; fun-5, fun-7, fun-8; der-5, der-6, der-9; ind-5, ind-6; area-4, area-7; max-6.
São notas sobre equivalência estática, material linear elástico, geometria circular, variação linear, domínio e unidades. Os registros de resolução e as chaves de correspondência dos pacotes originais permanecem intactos.

## Laboratório

- Portar a etapa 02 na V23 e manter entrada de valores, símbolos, cursor compartilhado e precisão dos extremos.
- Salvar uma referência temporária com curvas tracejadas de V, M e v; ambas as séries compartilham escala. Mostrar Δ dos máximos e parâmetros da referência; se L variar, a comparação usa x/L e isso é sinalizado.
- Limpar ou substituir a referência sem salvar estado de conta. O gráfico é calculado com dados físicos, não com arte decorativa.
- Ajuste relativo da posição em passos de 0,1%; preset L/3 preserva a fração em ponto flutuante.
- Testes matemáticos existentes: 59 verificações e contrato determinístico de 1.134 configurações/22.302 verificações. Novo teste de browser é uma fixture isolada do laboratório, sem login ou acesso à produção.
- Integração na main depende de compatibilidade com outras frentes e revisão do resultado; nenhuma alteração de banco, login, pontuação ou progresso.

## Inspeção visual adicional e execução
- 9 imagens examinadas diretamente nesta etapa: F04, F19, F25, F27, F40, F47, F61, F72, F88. As cargas, apoios e dados visíveis correspondem aos enunciados. Total acumulado de Flexão: 21/90 imagens distintas inspecionadas.
- Melhorias de arte registradas: F04/F19 centralizar seção e afastar rótulo de eixo y do título; F27 indicar que I2 é a soma das faces; F40 cotar a posição móvel simbolicamente; F47 evitar sobreposição das pontas das primeiras setas; F61 adicionar indicação gráfica do raio do eixo neutro e altura; F88 distinguir corte em A do engaste e da seta distribuída. Não substituir artes sem validar os novos esquemas.
- GitHub Actions run 53290809904 concluído com sucesso: contratos científicos, fixture Chromium com entrada exata, comparação, cursor, exemplos e viewport de celular, e commit do HTML na branch. Não houve teste de autenticação, produção ou inspeção visual por screenshots do laboratório.
