# STRUX — Revalidação dos controles da capa (V23)

- Base: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal com marcador V340).
- Proposta: `cover-navigation-v23.patch`; SHA-256 `b7d8a91ed5652fca9e9950af35df53b5379610eadae5b24b2f197e28ae0ad843`.
- O patch V22 histórico não aplica diretamente à base atual. A definição completa de `struxCoverAccountMenu` V22 é idêntica à encontrada na V23; a substituição da definição pela versão já testada na frente #26 preservou os bytes exteriores (25.879.132), sem editar regras, dados ou handlers adjacentes.
- Contratos de `tests/cover-navigation-layout.cjs`: main 2/4, candidata 4/4. Os dois contratos inicialmente reprovados cobrem agrupamento/restauração dos nós nativos e responsividade da capa. As quatro suítes upstream de heróis e narrativa passaram na candidata.
- Aplicação e identidade verificadas em cópia limpa com `git apply --check`, `git apply` e comparação byte a byte.
- Chromium local indisponível (binário não instalado). Os 84 critérios Chromium pertencem à validação histórica V22 do PR #26, não à V23. A fixture isolada foi gerada nesta base; repetir em Chromium a 320, 360, 768 e 1200 px na integração.
- Em revisão: execução da capa autenticada completa e composição com propostas paralelas. Nenhuma publicação, alteração no banco ou sessão de jogador.

## Reproduzir

Em checkout isolado da base, copiar o patch e o teste da branch de revisão e executar:

```sh
git apply --check patches/cover-navigation-v23.patch
git apply patches/cover-navigation-v23.patch
node --test tests/cover-navigation-layout.cjs
node --test scripts/test-hero-*.cjs scripts/test-player-narrative.cjs
```
