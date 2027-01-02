# STRUX — revalidação isolada de autenticação e recuperação

## Baseline e objetivo

Main `42a0958d5321dc451af9a10cd95c23ac13c24e4c` (etapa acadêmica 05,
portal V340 / evolução V25), HTML com SHA-256
`fa73657cdea965c0e8963cfaf22024cf00496df2e5f6230a5acd313263710a21`.
O HTML público correspondia byte a byte nesta verificação. O candidato
combina somente os patches de corrida de sessão do PR #1, revisão
`ea778b3ade69e6a3123a70d3bbb7f05a7cf9d265`, e recuperação de expansão
do PR #3, revisão `984f55ce57b5dbbf09dfb2ae00d0dde6f6c1ef78`.
Ambos aplicam sem conflito e geram SHA-256
`c57072ad87153d7e7268a4493ca81587b5ef6fc66765b56816657a6407d39a1f`.
O candidato V23 de 08h é histórico; esta composição não reaplica os
patches acadêmicos já incorporados em #35 e #37.

## Contratos observados localmente

| Contrato | Main | Candidato |
|---|---:|---:|
| Cadastro e confirmação, SDK simulado | 8/8 | 8/8 |
| Consulta de perfil após saída | 2/6 | 6/6 |
| Recuperação e persistência local da expansão | 4/10 | 10/10 |
| Total focado | 14/24 | 24/24 |

As falhas confirmadas em fixture abrangem resposta assíncrona tardia
após SIGNED_OUT, novas consultas/retry indevidos, IDs inválidos herdados,
preservação do original, falha de gravação/backup e rollback de crédito
e do diário de missões. Não são evidência de perda de dados de uma
pessoa específica nem de acesso indevido. Os dez scripts upstream
não dependentes de Playwright também passaram no candidato, inclusive
a auditoria dos 250 itens clássicos da etapa 05 e os contratos de
laboratório, heróis e narrativa. Extrator do navegador: 7/7 testes.
O Chromium local tinha apenas um wrapper sem executável; não houve
execução local de navegador.

## Reproduzir

```sh
python3 scripts/verify_auth_progress_20270102.py --repository /caminho/strux
python3 scripts/verify_auth_progress_20270102.py --repository /caminho/strux --browser
```

O script extrai os commits imutáveis em diretório temporário, verifica
os dois hashes, aplica os dois patches, valida contagens TAP e testa
os contratos existentes. A opção de navegador usa markup e handlers
reais com SDK simulado, CSP sem rede e perfil temporário. Não inicia o
jogo integral nem usa configuração, credencial ou dado de produção.
O workflow associado é somente leitura e não publica o artefato.

## Limites e aceite

- A proposta não altera o HTML remoto. Integrar somente após revisão
  contra o HEAD vigente, revalidação dos PRs concorrentes e teste de
  navegador integral das jornadas afetadas.
- O cadastro real continua sem causa comprovada. A modelagem
  `docs/modelagem.md` é referência histórica das migrações 001–011, não
  inspeção do esquema atualmente implantado.
- A administração do jogo exibe perfis, jogadores ativos e tempo ativo
  estimado por minutos sincronizados; não equivale à contagem total de
  contas Auth. Uma diferença entre totais de contas e perfis é indício
  para investigar, não confirmação de falha de gatilho.
- Sem merge, deploy ou alteração de banco. Para diagnóstico real, são
  necessários erros anonimizados de Auth/Postgres fornecidos pelo
  operador autorizado, sem exposição de dados pessoais ou credenciais.
