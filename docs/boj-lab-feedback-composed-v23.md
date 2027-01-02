# STRUX — Boj: movimento e estado do laboratório composto V23

**Base:** candidato integrado de 02/01 às 06h, SHA-256 `55d56bfed51c26f8a1deddb0831a87d0e065905b68e0009848e85d263e62a11d`, sobre main `045ca8ee1a688cdd1ca921edddb334554e51eb68`. O PR #9 histórico é incompatível com a composição após a proposta de laboratório simbólico do PR #25.

## Defeito e correção focal

- O acionador real de Boj acrescentava até 4 kN e disparava os efeitos visuais mesmo quando o jogo desabilitava movimento, a qualidade era baixa ou o sistema pedia movimento reduzido. A correção usa o contrato comum `HeroAV21.motion()`; sem movimento, ainda recalcula, atualiza o texto e delega som ao controle independente já existente, mas não inicia animação, flash, impacto ou temporizador.
- A mensagem de um disparo continuava antiga após alteração dos parâmetros. A correção atualiza o estado textual (incluindo limite de 40 kN) nos eventos reais de controles deslizantes, seletores, valor numérico exato, presets e arraste da carga. Entrada inválida ou repetida não apaga o feedback. Ajustes apenas de símbolo, cursor e escala não alteram a força ou as condições físicas, portanto preservam a mensagem.
- Ao reentrar no laboratório, a mensagem reflete a carga atual. A instrução explicita incremento de até 4 kN, limitado a 40 kN. A proteção CSS é limitada aos efeitos visuais de Boj.

Não altera o solver, o desenho dos diagramas, a seleção de pontos críticos, as unidades, as regras acadêmicas, os IDs, a persistência, outros heróis ou contratos remotos. O campo de qualidade/som continua independente.

## Evidência

`patches/boj-lab-feedback-composed-v23.patch` altera somente quatro hunks do HTML composto; SHA-256 isolado após a aplicação: `85a5999c636c0c1431b06e9d1c45f5b6cab2ed42b43c82dbb728125e8a257c28`.

| Verificação | Antes | Depois |
|---|---:|---:|
| 12 grupos de contrato dos handlers reais em Node VM | 4/12 | 12/12 |
| Laboratório, testes de PR #25 | — | 59/59 |
| Precisão numérica, 1.134 configurações | — | 22.302 verificações |
| Solver e função de renderização numérica | referência | byte-idênticos |
| Aplicação e reversão (verificação) | — | OK |

A suíte exercita disparos normais e repetidos, incremento parcial, cap, cancelamento de temporizador antigo, três políticas de movimento, som independente, alterações físicas (incluindo numérico exato e presets), entrada inválida, cursor e inicialização.

## Reprodução e aceite

Aplicar **após** a composição dos patches 06h e o aplicador do laboratório; não aplicar o patch histórico do PR #9:

```sh
git apply --check patches/boj-lab-feedback-composed-v23.patch
git apply patches/boj-lab-feedback-composed-v23.patch
node --test tests/boj-lab-composed-v23.cjs
node scripts/test-lab-qa.cjs index.html
node scripts/test-lab-precision-contract.cjs index.html
```

O patch foi verificado em árvore descartável com a revisão de 06h. Os testes usam DOM sintético, não dados reais nem navegador; ainda é preciso observar a reação visual do jogo em navegador, incluindo qualidade, preferência do sistema, movimento reduzido e o texto após manipular cada controle. Nenhuma mudança remota ou publicação realizada.
