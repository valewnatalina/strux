# STRUX — Orientação das questões clássicas e figuras complementares

Base: 045ca8ee1a688cdd1ca921edddb334554e51eb68 (portal V340/evolução V23).
Proposta incremental do PR #21, não constitui integração integral do patch V21.

## Escopo
- Orientações pós-feedback de seis exercícios (três Carga Axial, três Torção) passam a usar relações dimensionais, equilíbrio na direção física apropriada, momento polar e taxa de torção e conversão angular específicos ao enunciado.
- Duas figuras estáticas de conversão de Torção passam a ser opcionais em `details`, com resumo de 44 px. Somente os enunciados exatos, autossuficientes, são contemplados. Figuras essenciais, interativas ou de outros capítulos permanecem abertas; o elemento da figura original, inclusive controle de ampliação, não é recriado ou descartado.
- Registros canônicos, enunciados, desenvolvimento original, resultado de referência, IDs, cálculo da pontuação, regras de ajuda e persistência não são alterados. A coleção de 250 registros é byte-idêntica à base.
- As demais orientações propostas no patch histórico não foram adaptadas nesta revisão.

## Testes
```sh
STRUX_HTML=/caminho/base/index.html node --test tests/classic-focused-guidance-v23.cjs
git apply --check patches/classic-focused-guidance-v23.patch
git apply patches/classic-focused-guidance-v23.patch
node --test tests/classic-focused-guidance-v23.cjs
STRUX_CLASSIC_FOCUSED_FIXTURE=/tmp/classic-fixture.html node --test tests/classic-focused-guidance-v23.cjs
```

Base 2/6 grupos; proposta 6/6. O teste chama o renderizador real de orientação para os 250 registros e verifica que explicações e resultados se mantêm iguais, sem imprimi-los. O helper de figuras é testado isoladamente e o ponto de chamada na interface é verificado estruturalmente. A fixture DOM gerada tem sintaxe validada e permite uma execução posterior de navegador, que ainda não ocorreu localmente devido à ausência do executável Chromium. A confirmação das figuras reais nas telas completas permanece critério de aceite.

Rollback: descartar cópia candidata ou aplicar `git apply --reverse` do patch; não é necessária migração ou alteração dos binários.
