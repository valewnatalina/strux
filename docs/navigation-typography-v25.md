# STRUX — Navegação, tipografia e reconciliação visual sobre V25 acadêmica

Base fixada: `6edffb9a5a2b3953458481f36d186df7672a7346`, blob HTML `092fc04372a0fb786d71d5fb19e1bdaa28f5a22c`. Inclui os laboratórios interativos e a revisão acadêmica já presentes na main.

## Alterações desta rodada
- Recursos: linhas compactas com ícone e texto, em vez de cartões altos com bordas independentes. Mantém os dez destinos e os três grupos expansíveis.
- Hierarquia tipográfica: títulos e textos de introdução dimensionados por largura nas telas de jornada, recursos, mapa e estudo de Flexão, sem alterar questões.
- Mapa antigo: lista de regiões legível, inclusive quando bloqueadas, alvos de toque e foco explícito.
- Flexão: preservação do enquadramento 1648:928 da imagem original e centralização; supressão da varredura decorativa contínua; foco visível, navegação 2×2 em telas estreitas, roteiro e investigação acessíveis por lista.
- Não se alteram as posições, dimensões, ações ou bloqueios dos marcadores do mapa; essas decisões pertencem à frente #15.
- Arquivo de Boj: alvos de toque e foco das poses; sem alteração da arte ou do laboratório.
- Transições decorativas dos recursos respeitam qualidade baixa e movimento reduzido.

## Candidato reconciliado
`patches/visual-suite-academic-v25.patch` é uma alternativa única aos quatro patches:
- visual-composition-v25 (combate + jornada)
- library-ux-v23 (biblioteca)
- collection-exploration-v25 (acervo, personagens e exploração)
- navigation-typography-v25 (nova rodada)

Usar apenas o pacote consolidado sobre a base fixada. A reconciliação encontrou contextos exatos para os renderizadores e concentrou os quatro blocos CSS de nível de documento após os estilos acadêmicos, mantendo os escopos. Não aplicar os patches isolados novamente. O pacote não inclui todas as alterações históricas de #24 nem o restante de #31.

## Testes
Workflow `strux-visual-suite-academic.yml` aplica e reverte o patch, compara HTML byte a byte, confirma a preservação da imagem original WebP, executa os contratos dos cinco módulos e testa 328 critérios Chromium previstos (72 novos e 256 anteriores) em 320/360/768/1200 px. O cenário do mapa usa a arte original, mas marcadores/contêineres de fixture. Inspeção artística integral, E2E autenticado e verificação acadêmica completa não fazem parte dessa execução.

## Aplicação
```sh
git apply --check patches/visual-suite-academic-v25.patch
git apply patches/visual-suite-academic-v25.patch
```
Reconciliar as demais PRs sobre a versão atual da main, executar todos os testes e revisar antes de publicar.

## Resultado confirmado
[CI 53294374602](https://github.com/valewnatalina/strux/actions/runs/53294374602): 4/4 contratos isolados, 26/26 contratos compostos, reversão integral do patch e 328/328 critérios Chromium (72 navegação, 76 acervo/exploração, 72 jornada, 52 combate, 56 biblioteca). SHA-256: `52ad88c2ea484147240aa69ce7ddc2ba75d81381882ea3cd225a20d96ebd7fb3`. A execução inicial 53294205838 falhou porque a imagem não terminou de decodificar antes da captura; o pré-carregamento da arte e o orçamento de tempo corrigiram a fixture, sem alterar o candidato. Branch de materialização isolada: `design/visual-candidate-academic-v25-20270102`; sua primeira execução 53294472546 não gravou HTML por checkout raso. Corrigida a verificação de ancestralidade com histórico. A CI de materialização precisa ser confirmada antes de afirmar que a branch contém o HTML integrado. Sem publicação.

**Materialização confirmada:** [CI 53294586418](https://github.com/valewnatalina/strux/actions/runs/53294586418) aprovou repetição dos testes e gravação do HTML exato; commit `8fdc144` na branch isolada, blob `5a423baf7aa163708eaaf9ad8f4f592b620ad44f`. Os quatro blocos de estilo estão presentes uma vez, a biblioteca e o estilo acadêmico conferidos. Workflow temporário de escrita removido no commit `467613af18417013236428215eb96f72ba75bde9`. A main avançou para `42a0958d5321dc451af9a10cd95c23ac13c24e4c` com laboratório de seção variável; não mesclar candidato sem reconciliação. Nenhuma publicação.
