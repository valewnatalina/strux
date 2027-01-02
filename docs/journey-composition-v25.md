# STRUX — composição visual V25: jornada, conclusão e Crônicas

Base fixa: `575f1a938f6c0473d1148bcf583bb3c2ca83204f` (V25). Complementa as novas transições e a ambientação sonora sem modificar suas regras.

## Mudanças de apresentação
- Resultado de missão: uma ação primária para avançar ou revisar; retorno ao mapa continua disponível como ação secundária. No Supremo aprovado, a ação da fechadura/portal continua primária. Não se alteram os destinos dos botões.
- Indicadores de desempenho em faixa compartilhada, sem três cartões independentes; adaptação para telas de até 380 px. Todos os valores permanecem.
- Recompensas: mantém cristal, quantidade, descrição e contabilidade; acabamento mais leve. Não substitui o patch de inventário/baús já registrado.
- Conclusão regional de Flexão: medalhão vermelho, botões com área de toque de pelo menos 44 px e distribuição abaixo da mensagem principal.
- Crônicas: estado textual disponível/bloqueado, entradas bloqueadas menos salientes, barra de progresso nativa com nome acessível, proporções preservadas do retrato de Boj, ações organizadas no celular.
- Flexão: acento vermelho também nas Crônicas. Nenhuma alteração nas artes ou falas.
- Qualidade baixa: animações decorativas das telas narrativas e do resultado do herói são suprimidas.

## Composição
Usar **apenas** `patches/visual-composition-v25.patch` para aplicar simultaneamente combate e jornada sobre V25. Os patches `combat-composition-v25.patch` e `journey-composition-v25.patch` são alternativas isoladas; não aplicar os três, pois dois hunks compartilham a âncora final do HTML.
```sh
git apply --check patches/visual-composition-v25.patch
git apply patches/visual-composition-v25.patch
git apply --check patches/library-ux-v23.patch
git apply patches/library-ux-v23.patch
```
A biblioteca usa contexto estável; a CI verifica aplicação sobre V25. A PR #31 ainda exige reconciliação com a main V25 e não foi alterada aqui.

## Validação
Workflow `strux-visual-v25.yml`, somente leitura, com três grupos de testes em fixtures isoladas sobre o mesmo candidato: Crônicas/conclusão (72 critérios), combate (52) e biblioteca (56). Testes de contrato com execução dos renderizadores em VM e reversão byte a byte das alterações da jornada. Verificar o resultado remoto antes de considerar aprovado. Não equivale a E2E autenticado ou revisão estética de artes reais.

## Limites
Nenhuma mudança de banco, XP, desbloqueios, gabaritos, poderes, sons, progresso ou imagens. Não houve merge/deploy.
