# Flexão — validação isolada de mapa e questões (V23)

Base imutável: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23).
A CI anterior executava o HTML histórico do branch. Agora extrai o HTML da revisão fixa, aplica os dois patches V23 em ordem e exige SHA-256 `cd8eb9985c2aab66885921bbd2f28cf9cd38805c4b3381d6237744ceb800b006` do candidato isolado. Checkout com SHA fixo, sem credenciais persistentes, permissões somente leitura.

As fixtures usam renderizadores e folhas de estilo reais, arte original do mapa e questões sintéticas. Não usam conta, rede, backend, banco nem respostas reais. As quatro larguras são 320, 360, 768 e 1200 px. Para cada largura: mapa (9 critérios, incluindo rota expandida apenas em modo móvel, alvos 44 px, geometria e rolagem), questão de alternativas, numérica e feedback (10 critérios cada, incluindo título, formulário, figura, ampliação, ferramenta, ações responsivas e abertura da resolução). O parser exige todos os nomes e valores booleanos, modo e largura; não aceita resultado incompleto ou pendente.

## Reprodução
```sh
repo="$PWD"; candidate="$(mktemp -d)"
git show 045ca8ee1a688cdd1ca921edddb334554e51eb68:index.html > "$candidate/index.html"
(cd "$candidate" && git apply "$repo/patches/flexao-map-v23.patch" && git apply "$repo/patches/flexao-parity-v23.patch")
python3 scripts/verify-flexao-browser.py --root "$candidate" --expected-sha256 cd8eb9985c2aab66885921bbd2f28cf9cd38805c4b3381d6237744ceb800b006
```

O runner aceita candidato composto e digest correspondente. A opção `--prepare-only /caminho/de/saída` valida os contratos e gera as fixtures sem declarar execução em navegador.

## Evidência e limites (02/01/2027)
26/26 contratos Node aprovados em cada geração, incluindo os 4 grupos de hooks de navegação, transição e movimento reduzido. 16 fixtures geradas; parser aceitou resultado válido e rejeitou seis condições inválidas. Nenhuma dependência externa nas fixtures. Chromium local indisponível (wrapper 127 por falta do executável). Os 156 critérios de navegador são propostos, não resultados obtidos; verificar CI antes de declarar aprovação. Não é E2E da campanha, de cálculos acadêmicos ou do estado autenticado de produção.
