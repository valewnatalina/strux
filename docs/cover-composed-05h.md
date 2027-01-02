# Verificação de capa e UX na candidata composta das 05h

## Escopo e reprodução

A candidata das 05h, hash SHA-256
`0f6c8981497e853715aff092e197aa1f9e80e935b8756fed0c7db9af44ff4d6e`,
é recomposta em diretório descartável usando os dez commits fixados no roteiro
`scripts/verify_candidate_set_20270102_05h.py`. A árvore de origem não recebe
alterações. Os contratos de versão, navegação, progresso, laboratório e
distribuição permanecem no roteiro.

O novo modo `--cover-browser` executa a fixture isolada de navegador derivada
da função real da capa no HTML composto, reutilizando o runner e quatro
viewports fixados no PR 26. Extrai e exige também o bloco CSS completo da UX
(#24), comparando-o byte a byte com sua fonte fixada. A fixture acrescenta
duas áreas sintéticas, uma dentro de `#sx24` e outra fora: alvo mínimo de 44 px,
alvo externo inalterado, remoção de animação somente na área coberta, grid
adaptativo e ausência de variável de UX vazando para a capa. Isso exercita
33 critérios por viewport (320, 360, 768, 1200 px), total de 132. Esses
critérios não substituem navegação ponta a ponta do jogo autenticado.

A CSS UX realmente está no HTML da candidata; o DOM de prova é sintético,
não a tela completa. Os controles de capa usam o código real extraído, com
ações e estado simulados. Não abre o portal publicado, não utiliza usuários,
credenciais ou serviços externos.

```sh
python3 -m unittest discover -s tests -p test_verify_composed_cover.py -v
python3 scripts/verify_candidate_set_20270102_05h.py --repository /caminho/strux --cover-browser
```

Sem Chromium, apenas preparar a fixture não equivale a obter um resultado de
navegador:

```sh
python3 scripts/verify_candidate_set_20270102_05h.py --repository /caminho/strux \
  --prepare-browser-fixtures /tmp/strux-cover-fixtures
```

O comportamento padrão do roteiro anterior permanece inalterado e não
declara execução de navegador. A execução de CI adicional exige SHA fixado,
valida o conjunto exato de 33 respostas booleanas e falha se falta navegador,
se alguma resposta não é verdadeira, ou se a largura diverge. A preparação
isolada valida a fonte CSS, rejeita duplicidade, divergência, marcação
inesperada e recursos externos.

## Evidência da preparação

- 7/7 testes de contrato do novo extrator/injetor passaram.
- Candidata recomposta com o SHA esperado, CSS exata inserida na fixture e
  quatro wrappers gerados; sintaxe do script da fixture passou em Node.
- Workflow YAML verificado com checkout por SHA, histórico completo,
  `contents: read`, sem persistir credenciais, sem deploy ou autenticação.
- O wrapper Chromium local retorna 127 porque seu executável não está
  presente; a execução real dos 132 critérios deve ser confirmada pelos logs
  da CI. Os 112 critérios anteriores se referem à candidata isolada da capa,
  não à composição das 05h.

