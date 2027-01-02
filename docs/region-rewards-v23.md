# STRUX — apresentação compacta de recompensas regionais

## Escopo (BL-014 / DEC-015)

Base `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23).
O arquivo de jornadas exibia cartões repetidos para baús pendentes e já resgatados, com a mesma descrição textual por região, ação genérica e contagem no plural mesmo quando havia um único baú disponível.
A proposta usa uma lista compacta para os baús que podem ser abertos, contagem de disponibilidade explícita (zero, singular e plural) e histórico de resgates recolhível. O nome da região identifica o botão também para leitores de tela; os ícones são decorativos. Preserva a ordem canônica das regiões e o estado do acordeão principal inicialmente fechado.

## Limites

`regionRewards()` apenas lê regiões concluídas e baús já resgatados; preserva exatamente `data-action="chest:<id>"` e os mesmos critérios de disponibilidade. O fluxo de mapa, investigação e bloqueios não é alterado. O CSS é limitado a `#sx24[data-view=map]` e aos novos seletores; alvos com mínimo de 44px, indicador de foco e layout com botão em linha própria abaixo de 480px. Nenhuma alteração de pontuação, física, seleção de questões, prêmio, credenciais ou armazenamento.

## Reprodução

Em uma cópia descartável da base ou do candidato 06h:

```sh
git apply --check patches/region-rewards-v23.patch
git apply patches/region-rewards-v23.patch
node --test tests/test-region-rewards.cjs
python3 scripts/verify-region-rewards-browser.py --root . --expected-sha256 "$(sha256sum index.html | cut -d' ' -f1)" --prepare-only /tmp/strux-reward-fixtures
```

O runner exige SHA-256 esperado; sem `--prepare-only` executa os quatro viewports Chromium. As fixtures integram o renderizador de recompensas real com estado sintético e CSS da correção, sem endpoints. São oito critérios por viewport (320, 360, 768 e 1200px), incluindo abertura de painéis nativos, tamanho mínimo de alvos, disponibilidade, ações, geometria e histórico.

## Evidência local

- Antes da correção: 3/7 contratos.
- Com correção: 7/7 contratos (inclui não mutação do estado sintético congelado e escape de nomes de região).
- Patch aplicado e 7/7 contratos também sobre a composição da rodada 06h; SHA isolado `b5865541150b9406b9408693ac883a2232d9f219bdd1a677c959d880048646b2`, SHA da composição 06h + patch `f7c26db6ed3679e0f71ac947f024dcbbd07410b9a48e3f18537defd825f53cb4`.
- Quatro fixtures isoladas preparadas e checadas sem dependência externa. O wrapper Chromium local retorna código 127 por ausência do binário; os 32 critérios de navegador permanecem previstos até a execução em CI. Não é E2E integral ou validação com conta real. Não houve publicação.
