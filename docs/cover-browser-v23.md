# Capa STRUX: verificação de navegador isolada

## Escopo

- Base V23: `045ca8ee1a688cdd1ca921edddb334554e51eb68`.
- Candidata isolada da navegação (#26) SHA-256: `4a1b3b639943adaaea77e29c5c9b43178d7bd556df11084e64b7264481753c82`.
- Candidata composta da rodada 04h SHA-256: `05144a0aedf6eab31bdf924f5b4ab9df36ebb43cdc883dee09438ab09f067b22`.
- O fluxo anterior selecionava o `index.html` histórico da branch, não a candidata V23 em patch. O fluxo proposto extrai o arquivo da revisão fixa, aplica o patch com verificação e exige o digest previsto.
- A fixture extrai a função real da capa, injeta DOM e estado sintéticos, registra chamadas sem acessar servidor e verifica 28 critérios em quatro larguras de iframe (320, 360, 768, 1200 px). Foram adicionados sete critérios de despacho: Jornada, Desafio Supremo, Configurações, Avaliar o jogo, Sair, administração habilitada e ausência de despacho quando ocupado.
- O runner exige todos os critérios booleanos, a largura exata e o marcador de êxito; rejeita resultado incompleto, pendente ou negativo. Não inclui variáveis de autenticação nem credenciais; os argumentos do navegador desativam serviços de rede e resolução de nomes externos.

## Evidência local (02/01/2027)

As duas candidatas foram verificadas por SHA-256, com geração da fixture e 4/4 contratos estáticos em cada. A candidata isolada foi reproduzida do commit e patch. O parser aceitou o resultado sintético completo e rejeitou cinco resultados inválidos. Chromium local indisponível: o wrapper `/usr/bin/chromium` existe, mas o executável `/usr/lib/chromium/chromium` não está instalado. A chamada de versão retornou 127. Logo, 112 verificações Chromium são critérios previstos, **não resultados obtidos**. Não confundir a fixture isolada com E2E do jogo integrado.

## Reproduzir

No checkout da proposta, com Chromium e Node disponíveis, execute a partir da raiz:

```sh
repo="$PWD"
candidate="$(mktemp -d)"
git show 045ca8ee1a688cdd1ca921edddb334554e51eb68:index.html > "$candidate/index.html"
(cd "$candidate" && git apply --check "$repo/patches/cover-navigation-v23.patch" && git apply "$repo/patches/cover-navigation-v23.patch")
python3 scripts/verify-cover-browser.py --root "$candidate" --expected-sha256 4a1b3b639943adaaea77e29c5c9b43178d7bd556df11084e64b7264481753c82
```

O mesmo runner aceita um diretório candidato composto e seu digest. Para somente gerar fixtures, acrescentar `--prepare-only /caminho/de/saída`; essa opção nunca reporta êxito em Chromium.

Pendências: executar a nova CI, validar o carregamento autenticado integral em ambiente isolado e verificar os navegadores-alvo antes de qualquer publicação.
