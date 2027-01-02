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

## Evidência

O patch aplica-se separadamente à base e ao candidato 07h (sem fuzz). SHA-256 isolado da base corrigida: `a5e3cdeae9e5c0a9264d596dae1485e9dfaddca5c7fa57a9255fde592e4d510b`; SHA-256 do candidato 07h mais este patch: `719c4d533ce14b0d27cba70d9119c300691ffc4ad09004aaec21a2d9a1cf95ea`.

`tests/test-art-zoom-accessibility.cjs` executa os handlers reais da ampliação em DOM simulado: 1/5 na base, 5/5 na base corrigida e 5/5 na composição. Cobre semântica/hint, foco/CSS, reset, retorno de foco e clique fora do acionador. Runner potencial de Chromium gera quatro wrappers independentes (320/360/768/1200 px) com geometria sintética, código/CSS real extraído, CSP sem rede e 10 critérios por largura (40 previstos). A preparação foi verificada localmente; navegador real indisponível no ambiente local. A aprovação de Chromium requer execução real em CI. O teste em browser verifica semântica, foco programático, regra de foco visível, geometria, capacidade de rolagem e retorno/reset; não simula pressionamento físico de teclas nem substitui validação por leitor de tela.

```sh
git apply --check patches/art-zoom-accessibility-v23.patch
git apply patches/art-zoom-accessibility-v23.patch
node --test tests/test-art-zoom-accessibility.cjs
python3 scripts/verify-art-zoom-browser.py --root . --expected-sha256 <SHA> --prepare-only <diretorio>
python3 scripts/verify-art-zoom-browser.py --root . --expected-sha256 <SHA>
```

O runner exige SHA-256 exato. Não publicar fixture gerada nem artefatos contendo conteúdo extraído. Não aprovar release com esta evidência isolada.
