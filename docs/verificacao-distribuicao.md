# Verificação automatizada da distribuição estática

**CHG-013 / RNF-005 / TST-018** — proposta técnica, 31/12/2026.

## Motivação e arquitetura

A versão auditada V59 (main `c59586e2595d9f42ca714399acabb3312142fcba`)
distribui um portal e um pacote gzip dividido em partes. O navegador valida
os hashes durante a abertura, mas a distribuição pública não continha um
verificador automatizado versionado. A nova verificação funciona antes de
publicar, sem executar scripts do jogo gerado, sem instalar dependências de aplicação,
sem conta de jogador e sem acesso ao Supabase.

`scripts/verify_release.py` extrai e valida o manifesto, verifica nome,
tamanho, SHA-256 individual e ordem de concatenação, descompacta com limite
de memória, verifica o contrato mínimo do HTML interno e testa a sintaxe dos
scripts executáveis inline no portal e no jogo. Por segurança, não imprime
o código nem mensagens do analisador que revelem trechos do conteúdo.

## Execução local

Requer Python 3 e Node.js. Não faz chamadas de rede.

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s tests -p test_verify_release.py -v
python3 scripts/verify_release.py
python3 scripts/verify_transformed.py
```

Evidência da base V59: 12/12 testes de fixtures sintéticas aprovados; 4/4 partes
com tamanhos e SHA-256 compatíveis; hash agregado compatível; gzip válido;
50.073.507 bytes comprimidos e 67.063.824 bytes descomprimidos; 11 scripts
inline do portal e 43 do jogo passaram na análise de sintaxe. Tempo observado
do verificador local: aprox. 4,2 s em Python 3.12.16 e Node 24.24.0 (não é
benchmark de carregamento no navegador).

## Decisão proposta

Integrar a checagem em GitHub Actions para PRs com alterações no pacote ou
verificador. O workflow tem token somente leitura, checkout fixado ao SHA
oficial da release e sem credenciais persistidas. Não faz deploy; não usa
secrets do Supabase nem executa código do jogo. A primeira revisão do workflow passou no GitHub (V59). A segunda acrescenta a verificação do carregador e precisa de confirmação de execução. A proteção de branch é uma decisão posterior.

## Limites e aceite

Não é teste funcional, de desempenho percebido, segurança completa,
validade acadêmica nem de autenticação/produção. O formato de manifesto
e os tipos de script reconhecidos são contratos do portal atual; uma mudança
de formato requer revisão do verificador. Próximo passo: testes E2E isolados
e verificação separada do catálogo acadêmico.


## Revisão 2 — pipeline transformado

O HTML descompactado não é a mesma saída que o jogador executa: o portal
aplica transformações antes do iframe. `verify_transformed.py` chama
`transform_game.cjs` em Node VM com acesso apenas aos quatro binários locais
via fixture de fetch. Não usa conta ou rede. Executa as definições reais do
carregador e dos transformadores; verifica coalescência de downloads, hashes,
retry HTTP, corrupção de mesmo tamanho, falha permanente e recuperação com
reutilização das partes verificadas. A saída recuperada deve ser idêntica à
saudável. Em seguida, verifica a sintaxe do HTML transformado e do documento
de Torção aninhado. Não executa scripts resultantes, não monta DOM ou iframe.
Arquivos temporários são descartados.

V160 (`8b1e4f3d93aec8b8c01c5064f976d4fd6f26239c`): cinco cenários; 55 scripts
inline do HTML exterior e 17 do documento de Torção aprovados. Os 57 scripts
do verificador bruto não são somáveis como uma contagem de scripts distintos.
Esta etapa não comprova abertura no navegador, login/cadastro real,
interatividade, latência de rede ou recuperação de uma conta real.
O CI proposto executa as verificações com permissão de leitura, sem deploy.
Os anchors de extração são deliberadamente explícitos; se mudarem, revisar.

V59 (histórico `c59586e`): os mesmos cinco cenários passaram, com 50 scripts
no HTML exterior e 12 no documento de Torção. O teste é compatível com as
duas bases observadas, mas não presume compatibilidade de versões futuras.

### Revalidação V340 (01/01/2027)

Main `be5d4709d6e372f58e4074a1dd2b8ca058f45534`: o portal publicado coincide
byte a byte com o repositório (SHA-256 `0e894bb8e6cebc0c9ea2361b8754a5e83e04f6fca2c24a8e7af0f91baa2aa7d2`).
O verificador bruto aprovou 4 partes, 18 scripts do portal e 43 do jogo bruto.
O harness anterior falhou por não extrair a função de biblioteca V190, definida
em outro script; não se trata de falha de abertura do jogo comprovada. O harness
passa a extrair a definição real quando presente e exige uma injeção por
documento exterior e Torção. Os cinco cenários passaram localmente na V340,
com 56 scripts exteriores e 18 aninhados validados sintaticamente. Sem DOM,
rede real durante o teste, dados de jogadores ou acesso ao Supabase.
