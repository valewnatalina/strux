# STRUX — matriz de integração experimental (02/01/2027, rodada 04h)

## Base e escopo

Main: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (evolução V23; marcador de portal V340).
Candidato local composto: SHA-256 `05144a0aedf6eab31bdf924f5b4ab9df36ebb43cdc883dee09438ab09f067b22`.
Nenhum HTML integrado foi publicado; não se trata de aprovação para merge.

| Sequência | PR / HEAD | Mudança / teste isolado |
|---|---|---|
| 1 | #3 / 984f55ce | Recuperação de partida, backup, crédito: 10/10 |
| 2 | #27 / eade163c | Recibo de poder coerente: 2/6 antes, 6/6 depois |
| 3 | #26 / 2f4b6e2e | Capa V23: 2/4 antes, 4/4 depois |
| 4 | #22 / 56fdc667 | Guardiões, 28 substituições; conclusão em caso de quota: 5/5 |
| 5 | #25 / 186cddf1 | Laboratório: 59 verificações + 22.302 em 1.134 combinações |
| 6 | #24 / 8c2ed144 | Integração CSS idempotente, 6/6 grupos de teste |

O código foi composto em diretório descartável, usando patches e integradores
exatos, não mesclando árvores antigas. Os quatro binários e imagens da base
foram mantidos. As propostas #15, #20 e #21 não aplicaram diretamente à base
atual e não integram este conjunto; precisam reconciliação própria.

## Resultado do conjunto

- 37/37 grupos de contratos em Node, incluindo 8 testes de cadastro/OTP
  simulados, recuperação da sessão, guardiões, capa e heróis.
- 59 verificações do laboratório original da proposta e 22.302 adicionais
  em 1.134 configurações determinísticas.
- 6/6 testes de integração CSS.
- 4 binários, 18 scripts do portal e 43 internos (sintaxe); cinco cenários
  offline do carregador; 56 scripts transformados e 18 aninhados (Torção).
- 16 arquivos de contribuições conferidos byte a byte após leitura dos branches.

A falha inicial isolada da suíte narrativa foi da fixture local incompleta
(imagens oficiais ausentes); repetir com a árvore integral da base resolveu
sem alterar o teste. As propostas são testadas localmente, não publicadas.
A interface em navegador real, a conta, o comportamento de sessão completo
e a validação acadêmica de fontes continuam pendentes. Não houve acesso a
banco, execução de migração, cadastro real, merge ou deploy.

## Reproduzir

Com os commits fixados já disponíveis em um repositório local, Python 3.12+
e Node 24, transportar `scripts/verify_candidate_set_20270102.py` e os
verificadores da branch deste PR; executar:

```sh
python3 scripts/verify_candidate_set_20270102.py --repository /caminho/strux
```

O script usa diretório temporário e confere SHA-256 do candidato, executa os
testes isolados e estáticos e descarta a árvore ao terminar. Não realiza
downloads de rede nem grava no repositório de entrada. Revalidar todas as
âncoras e os testes em novo HEAD antes de integrar; não reaproveitar uma
aprovação histórica como liberação de versão futura.
