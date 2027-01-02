# STRUX — composição de combate V24

Base: main `8d95c1e3adfdae7873cada8b9fa51223b8c0eb94`. Complementa as cinemáticas V24 existentes. Não substitui o trabalho dos personagens nem os patches de Flexão ou da capa.

## Decisões
- Uma superfície de arena compartilhada para os dois combatentes, com retrato e símbolo adversário dimensionados por token comum. Energia e resistência continuam identificadas por texto e progresso.
- Em telas estreitas, cada combatente tem retrato acima da identificação; os dois lados permanecem visíveis. Sem alterações em treino ou duelo local.
- Flexão: Boj e guardião lado a lado em desktop, em sequência no mobile, sem ocultar narrativa, com contraste do texto preservado.
- Efeitos V24 continuam ativos durante o combate normal e não interceptam entrada. O efeito de travessia é ocultado em movimento reduzido, movimento desligado ou qualidade baixa.
- Nenhum HTML existente, áudio, arte, script, dado ou pontuação é alterado; apenas um bloco de estilos é inserido.

## Aplicação
```sh
git apply --check patches/combat-composition-v24.patch
git apply patches/combat-composition-v24.patch
node --test tests/test-combat-composition.cjs
python3 scripts/verify-combat-browser.py --root . --expected-sha256 "$(sha256sum index.html | cut -d ' ' -f 1)"
```
Para comparação integral, fornecer STRUX_BASE_HTML com o HTML anterior à aplicação.

## Evidências
- Primeira CI 53291095575 falhou na aplicação por falta de marcador de ausência de newline final; corrigido.
- CI 53291142143 aprovada: 52/52 critérios Chromium, 13 em cada largura 320/360/768/1200; aplicação e preservação do HTML aprovadas. SHA-256 candidato: bb0b6338fe1c641109f2909dc11c5fe9919d04e89f018fc2180a4a3458ff66d6.
- Fixture isolada, sem backend ou conta real. Pendente revisão visual com artes reais e composição sobre PR #31 reconciliada com V24. Sem merge ou deploy.
