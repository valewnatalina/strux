# STRUX — Integração experimental, 02/01/2027, 06h

Main `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23), HTML público byte-idêntico (SHA e4a0da79bebb2ca9a49c6ddfb367e9de27aea3267b316c56832f778354687a09).
Candidato local `55d56bfed51c26f8a1deddb0831a87d0e065905b68e0009848e85d263e62a11d`, 14 revisões de entrada fixadas, reproduzido localmente e em CI. Nenhum merge/deploy.

| Frente | Evidência |
|---|---|
| Questões #21 | Seis guias adaptados, duas figuras opcionais recolhíveis; 2/6 → 6/6. 250 registros canônicos preservados. |
| Visual #15 | 16 fixtures de mapa/questões, 26/26 contratos e parser 7/7; CI histórica não executada na branch conflitante, runner validado em composição. |
| Jogo #28 | Mesma tentativa não confirmada do Desafio Supremo conserva UUID em reabertura, 4/6 → 6/6. |
| Guardiões #22 | 35 pontos, mapa sincroniza progresso; callbacks de perfis anteriores inativos e observadores removidos; 6/8 → 8/8. |
| Erros #4 | CI da capa composta 05h 132/132; 06h 132/132 capa+UX e 156/156 Flexão. |
| Git #6 / #4 | Matriz de 17 PRs do snapshot, #5 revalidado 4/4, #9 aplica isolado mas não no candidato integrado. |

## Resultado reproduzido
91/91 grupos Node, 8/8 versão, 6/6 integração CSS, 7/7 extrator de UX, 59 + 22.302 verificações de laboratório, quatro binários e 18+43 scripts brutos. Cinco cenários do carregador, 56 scripts transformados e 18 de Torção; saída transformada 67.716.279 bytes, Torção 7.969.481 bytes.

[CI 05h composta](https://github.com/valewnatalina/strux/actions/runs/53276013461) hash 0f6c898, 132/132. [CI 06h composta](https://github.com/valewnatalina/strux/actions/runs/53276177455), HEAD 05bf974d42fe7579f5bd0f192455564fd707bb16, job 164988029961, Chrome 158.0.8127.88. Hash 55d56bf confirmado; 132 critérios capa e UX + 156 mapa e questões Flexão = 288/288 em 320, 360, 768 e 1200 px. Fixtures extraídas de funções/estilos reais e dados sintéticos. Não são E2E do jogo integral. Nenhum acesso ao banco ou conta real.

## Reprodução
```sh
python3 scripts/verify_candidate_set_20270102_06h.py --repository /caminho/strux
python3 scripts/verify_candidate_set_20270102_06h.py --repository /caminho/strux --browser
```
A primeira opção verifica contratos e prepara fixtures; a segunda executa Chromium. São usados os commits fixados e árvore descartável. Gates restantes: E2E integral com dados sintéticos, validação acadêmica das fontes, reconciliação #9 e demais escopos históricos; aceite e publicação separados.
