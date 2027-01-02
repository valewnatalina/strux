# Flexão — reconciliação de mapa e paridade (V23)

Base: `045ca8ee1a688cdd1ca921edddb334554e51eb68`, 02/01/2027.
Proposta incremental da PR #15; não substitui diretamente o HTML publicado.

Aplicar em cópia limpa, na ordem:

```sh
git apply patches/flexao-map-v23.patch
git apply patches/flexao-parity-v23.patch
node --test tests/flexao-map-navigation.cjs tests/flexao-classic-layout.cjs tests/flexao-map-v23-hooks.cjs
```

Os patches recuperam o mapa de 12 regiões, alvos de toque de 44 px,
rolagem interna, roteiro móvel, indicação da próxima missão, paginação
limitada e organização clássica das telas de missão e questões.
Preservam o mapa original, Boj, limites de campanha, enunciados,
respostas e progresso. Não alteram o motor de pontuação ou o banco.

A ação `flexpage` é a única modificação funcional no despachante.
Foram preservados os efeitos `HeroAV21` de entrada e transição de
V21–V23, inclusive a guarda de movimento reduzido; as folhas CSS
foram inseridas depois da narrativa V18 e antes dos estilos V19+.

| Verificação | Base | Proposta |
|---|---:|---:|
| Contratos mapa/paridade | 2/22 | 22/22 |
| Contratos específicos dos hooks e paginação | 2/4 | 4/4 |
| Suítes de personagens/narrativa | — | 4/4 |
| Composição prévia das 4h + dois patches | — | 22/22 |

SHA256 HTML mapa/paridade isolado:
`cd8eb9985c2aab66885921bbd2f28cf9cd38805c4b3381d6237744ceb800b006`.

A evidência é local, com dados sintéticos e renderizadores reais em
Node VM. O Chromium deste ambiente não contém executável; os checks
históricos de navegador da PR #15 não validam esta nova composição.
Antes de integrar: executar fixture de mapa em navegador, validar
missão/questões em larguras móveis e desktop e repetir teste de fluxo
sem acessar dados reais. Sem merge, deploy ou alteração de produção.
