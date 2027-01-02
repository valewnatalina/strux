# Ampliação de ilustrações técnicas: foco e navegação pelo teclado

**Base:** portal V340 / evolução V23, main `045ca8ee1a688cdd1ca921edddb334554e51eb68`; revalidado também sobre o candidato composto 07h SHA-256 `479633168437c51c8cf5c1d55c24b7803d2f0d43c65f912f8fd1bfaff0c7ed44`.

## Defeito observado e escopo

O diálogo V180 de ampliação cria uma área com rolagem necessária para figuras largas em telas móveis (o CSS existente exige SVG com largura mínima de 760px abaixo de 600px). A área não declara um ponto de tabulação explícito, nome/descrição acessíveis nem foco visível; a instrução menciona somente deslizar. O botão recebe foco ao abrir sem preservar explicitamente a posição de rolagem, e a reutilização do diálogo não redefine a posição antes de mostrar outra figura.

O patch local `patches/art-zoom-accessibility-v23.patch`:
- nomeia a região rolável, vincula uma instrução de teclado e toque, adiciona `tabindex=0`;
- mantém a paleta e adiciona um contorno verde de foco, limitado ao diálogo de ampliação;
- proporciona ao botão de fechamento alvo mínimo de 44px nos dois eixos;
- reinicia a rolagem ao abrir nova figura, usa `preventScroll` no foco inicial, preserva restauração de foco e limpeza no fechamento.

Nenhuma alteração nas ilustrações, conteúdo acadêmico, IDs de questões, pontuação, progressão, dados ou navegação externa. Nenhuma operação em produção. Sem acesso ao banco.

## Revisão após a primeira CI

A execução [53287942176](https://github.com/valewnatalina/strux/actions/runs/53287942176) sobre a primeira composição 08h (`292df49b`) falhou no critério `focusStyle` a 320px (os outros nove critérios dessa largura passaram). A anterior verificação por substring da forma abreviada de `outline` pode depender da ordem de serialização CSSOM, hipótese não comprovável sem registrar os valores computados. Além disso, a regra `:focus-visible` dependia da modalidade de foco inferida pelo navegador. Para tornar a garantia explícita, a revisão usa `:focus` na região rolável e longhands de cor/estilo/largura/deslocamento; a fixture exige tanto a regra CSSOM por longhands como o contorno realmente computado (solid, 3px, RGB 185/239/115 e offset -3px) ao receber foco, sem condicionar a aprovação à heurística do navegador. A mudança de estilo é restrita à região rolável; o botão continua usando o foco existente.

O contrato revisado detecta a versão anterior (4/5) e passa na nova (5/5). A cópia da composição 08h corrigida pela reversão/aplicação exatas dos patches resultou no SHA-256 `89ee0efa9d6173bcdfebad7e748439118d9c55c17b9d797a4dc52d02e78f8072`; 5/5 contratos e preparação das fixtures. A nova CI é necessária para confirmar todos os critérios em Chromium.

## Evidência

O patch aplica-se separadamente à base e ao candidato 07h (sem fuzz). SHA-256 isolado da base corrigida: `fc764da8ddc217e1046601ae68d85d47239df2361fe4f42b1a6aa322e9ce5b0e`; SHA-256 do candidato 07h mais este patch: `66bbb8b9bb4011b7876f47b9200ea819abadcaec855b68f28d5efc5df245d67a`.

`tests/test-art-zoom-accessibility.cjs` executa os handlers reais da ampliação em DOM simulado: 1/5 na base, 5/5 na base corrigida e 5/5 na composição. Cobre semântica/hint, foco/CSS, reset, retorno de foco e clique fora do acionador. Runner potencial de Chromium gera quatro wrappers independentes (320/360/768/1200 px) com geometria sintética, código/CSS real extraído, CSP sem rede e 10 critérios por largura (40 previstos). A preparação foi verificada localmente; navegador real indisponível no ambiente local. A aprovação de Chromium requer execução real em CI. O teste em browser verifica semântica, foco programático, contorno efetivamente computado, geometria, capacidade de rolagem e retorno/reset; não simula pressionamento físico de teclas nem substitui validação por leitor de tela.

```sh
git apply --check patches/art-zoom-accessibility-v23.patch
git apply patches/art-zoom-accessibility-v23.patch
node --test tests/test-art-zoom-accessibility.cjs
python3 scripts/verify-art-zoom-browser.py --root . --expected-sha256 <SHA> --prepare-only <diretorio>
python3 scripts/verify-art-zoom-browser.py --root . --expected-sha256 <SHA>
```

O runner exige SHA-256 exato. Não publicar fixture gerada nem artefatos contendo conteúdo extraído. Não aprovar release com esta evidência isolada.
