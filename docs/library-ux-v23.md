# Biblioteca técnica compartilhada — evolução V23

Base de aplicação: `045ca8ee1a688cdd1ca921edddb334554e51eb68`. Patch independente para a PR #24. Não altera as outras frentes de capa, mapa, questões, laboratório principal ou personagens.

## Escopo
- Flexão: vermelho na identidade da biblioteca, inclusive diagrama didático; prioridade sobre a antiga paleta verde em iframe.
- Foco: anel de alto destaque por tema, retorno ao gatilho após fechamento, abertura no topo com foco em Fechar.
- Mobile: alvos de 44 px em detalhes, botão de fechar e reorganização dos resultados abaixo de 380 px; cabeçalho não fixo nessa largura.
- Simulação: nomes acessíveis dos dois resultados; valores, relações físicas, hipóteses, fórmulas e dados de referência preservados.

## Aplicação e validação
```sh
git apply --check patches/library-ux-v23.patch
git apply patches/library-ux-v23.patch
node --test tests/test-library-ux.cjs
python3 scripts/verify-library-browser.py --root . --expected-sha256 "$(sha256sum index.html | cut -d ' ' -f 1)"
```
Para o contrato adicional de preservação, defina STRUX_BASE_HTML com o caminho do HTML anterior à aplicação. Para compor com outros patches, executar a partir da base indicada e verificar os contextos; não publicar sem revisão integrada.

Verificação por reaplicação dos hunks em memória: oito grupos de contratos estáticos aprovados, incluindo igualdade byte a byte de tudo fora da função e da região de dados acadêmicos e motor físico. Workflow dedicado somente leitura, sem conta real ou publicação; 56 critérios de navegador previstos em 320, 360, 768 e 1200 px. A execução deve ser confirmada antes de atestar o navegador.
