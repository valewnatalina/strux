# STRUX — Integração final do ciclo, 02/01/2027, 08h

Main `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23). HTML publicado byte-idêntico, SHA e4a0da79bebb2ca9a49c6ddfb367e9de27aea3267b316c56832f778354687a09.
Candidato final `89ee0efa9d6173bcdfebad7e748439118d9c55c17b9d797a4dc52d02e78f8072` composto de 18 revisões fixadas, sem merge/deploy.

| Frente | Avanço |
|---|---|
| Questões #9 | Fixture de laboratório Flexão/Boj: solver/renderer e controles reais, som/poses sintéticos; 7/7 parser, 84 critérios de navegador. |
| Visual #24 | Ampliação de figuras navegável e nomeada; 1/5 → 5/5, 40 critérios de navegador; após falha de contorno de foco em CI, estilo e verificação computada reforçados; sem alterar conteúdo. |
| Jogo #29 | Corrida de upload de avatar e rollback em falha de save local; 2/8 → 8/8. |
| Guardiões #22 | 53 pontos, dados ilegíveis/versão desconhecida preservados; 10/13 → 13/13. |
| Erros #1 | Leitura de perfil tardia invalidada após logout, 2/6 → 6/6. Não confirma incidente remoto. |
| Git #6/#4 | Plano de aceite, reprodução e auditoria textual; sem mudança publicada. |

138/138 grupos Node; 8/8 versão, 6/6 CSS, 7/7 extrator de capa, 7/7 guardiões, 7/7 cadastro, 7/7 laboratório, 5/5 inventário. 59 + 22.302 verificações matemáticas, 1.134 configurações; 4 partes, 18 + 43 scripts brutos e 5/5 cenários, 56 + 18 scripts transformados. Cópia limpa reproduzida, 20 contribuições remotas conferidas byte a byte antes deste relatório.

[CI final 08h](https://github.com/valewnatalina/strux/actions/runs/53288470869), HEAD d6bb7acb6deb8ca16b5be1d566b214f7191e6944, job 165027218123, Chrome 158.0.8127.88: SHA 89ee0ef confirmado, 516/516 critérios (132 capa/UX + 156 Flexão + 52 guardiões + 20 cadastro simulado + 32 recompensas + 40 zoom + 84 laboratório). Primeira execução 53287942176 encontrou falha de foco; estilo e verificação computada corrigidos. Segunda 53288190161 confirmou zoom e identificou unidade incorreta na expectativa do teste de carga distribuída; corrigida para kN/m sem alterar matemática. Terceira confirmada integralmente.

## Reprodução
```sh
python3 scripts/verify_candidate_set_20270102_08h.py --repository /caminho/strux
python3 scripts/verify_candidate_set_20270102_08h.py --repository /caminho/strux --browser
```
Roteiro e matriz de aceite em PRs #4/#6. Testes por fixtures de controles/DOM e scripts reais, com dados sintéticos, não E2E integral. Não foi executado acesso a Supabase, nenhuma conta real ou alteração de schema. Cadastro de produção, validação de fontes acadêmicas, E2E integral e aceite de integração/publicação continuam pendentes. Evitar executar os gates históricos em duplicidade após consolidar futura integração; conservar os scripts e logs para reprodução.
