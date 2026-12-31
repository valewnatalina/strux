# Verificação automatizada da distribuição estática

**CHG-013 / RNF-005 / TST-018** — proposta técnica, 31/12/2026.

## Motivação e arquitetura

A versão auditada V59 (main `c59586e2595d9f42ca714399acabb3312142fcba`)
distribui um portal e um pacote gzip dividido em partes. O navegador valida
os hashes durante a abertura, mas a distribuição pública não continha um
verificador automatizado versionado. A nova verificação funciona antes de
publicar, sem executar scripts do jogo, sem instalar dependências de aplicação,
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
secrets do Supabase nem executa código do jogo. O resultado do workflow ainda
deve ser confirmado no GitHub. A proteção de branch é uma decisão posterior.

## Limites e aceite

Não é teste funcional, de desempenho percebido, segurança completa,
validade acadêmica nem de autenticação/produção. O formato de manifesto
e os tipos de script reconhecidos são contratos do portal atual; uma mudança
de formato requer revisão do verificador. Próximo passo: testes E2E isolados
e verificação separada do catálogo acadêmico.
