# STRUX — Acervo, personagens e exploração (V25)

Base: `575f1a938f6c0473d1148bcf583bb3c2ca83204f`. Complementa a frente visual #24 sem substituir as alterações de personagens, guardiões, capa ou conteúdo acadêmico das demais PRs.

## Escopo
- Museu: arte com área de destaque ampliada, estado conquistado/bloqueado identificado por texto e apresentação, progresso sem cartão interno, paginação anunciada e alvos de toque maiores.
- Detalhe: requisito bloqueado mostrado uma vez; a atividade para conquistar o item é primária quando bloqueado e o retorno ao museu é primário quando conquistado. Favoritos, vitrine e rotas preservados.
- Inventário: destaque do item equipado a partir de aria-pressed existente, sem mudar aquisição ou equipagem.
- Personagens: retratos contidos sem recorte adicional, destaque da identidade escolhida e layout de perfil adaptado à largura. Biografias, poderes, imagens e persistência inalterados.
- Exploração: mais espaço para arte dos mecanismos, alvos de toque e foco no título da passagem; estado da porta marcado como região viva. Regras de investigação, desbloqueio e física inalteradas.
- Redução de movimento: transições decorativas de itens, retratos e pontos de interação desligadas quando solicitado ou em qualidade baixa.

## Integração
```sh
git apply --check patches/visual-composition-v25.patch
git apply patches/visual-composition-v25.patch
git apply patches/library-ux-v23.patch
git apply patches/collection-exploration-v25.patch
```
Usar o patch composto anterior no lugar dos dois patches individuais de combate e jornada. Aplicar somente os módulos ainda ausentes e verificar contexto ao integrar na PR #31.

## Validação
O workflow `strux-collection-v25.yml` verifica reversibilidade do novo patch (cmp com o HTML original), executa testes dos quatro módulos e usa fixtures offline em 320, 360, 768 e 1200 px. São previstos 76 critérios novos de navegador, além de 180 dos módulos anteriores. A aprovação depende do resultado da CI. Não há backend real, teste visual das imagens originais ou E2E integral. Sem merge/deploy.

## Resultado confirmado
[Execução 53293103290](https://github.com/valewnatalina/strux/actions/runs/53293103290) aprovada: 7/7 contratos isolados, 22/22 contratos dos quatro módulos, reversão byte a byte confirmada e 256/256 verificações Chromium (76 acervo/exploração, 72 jornada, 52 combate, 56 biblioteca). SHA-256 composto: `7b1ae4962129e56345b5022cc5a95fea0becb2eb15146dca4b48c18f0c81e31f`. Fixtures isoladas; sem validação E2E autenticada, revisão das imagens reais, merge ou deploy.
