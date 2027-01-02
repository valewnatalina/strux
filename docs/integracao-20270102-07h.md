# STRUX — Integração experimental, 02/01/2027, 07h

Base `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23). Candidato `479633168437c51c8cf5c1d55c24b7803d2f0d43c65f912f8fd1bfaff0c7ed44`, 17 revisões fixadas, árvore descartável. Sem merge, deploy ou alteração do banco.

| Frente | Resultado |
|---|---|
| Questões #9 | Boj reconciliado com #25/#15: movimento, limite e feedback em parâmetros físicos; 4/12 → 12/12. Solver/renderer preservados. |
| Visual #24 | Baús disponíveis separados de histórico; alvos, foco e rótulos; 3/7 → 7/7. |
| Jogo #28 | Estado desconhecido da coleção não é bloqueio confirmado; 1/4 → 4/4, idempotência preservada. |
| Guardiões #22 | 48 pontos, callbacks e diálogos de perfil antigo não mutam dados; 8/10 → 10/10. |
| Erros #1/#4 | Cadastro com markup e handlers reais, SDK simulado e bloqueio de rede; 20 critérios de browser. |
| Git #6/#4 | Inventário técnico e scanner lexical 5/5, ADR-TEST-001 (avaliação, não adoção). |

116/116 Node; 8/8 versão, 6/6 CSS, 7/7 extrator da capa, 7/7 parser guardiões, 7/7 parser cadastro, 5/5 inventário; 59+22.302 verificações do laboratório; 4 partes, 18+43 scripts brutos, 5/5 cenários de carregador e 56+18 scripts transformados (67.716.501 / 7.969.481 bytes). Foram verificadas 27 contribuições remotas byte a byte antes deste relatório.

[CI composta 07h](https://github.com/valewnatalina/strux/actions/runs/53282684303) — HEAD 2f87e281cba73ca7742f591c86af1be942741b46, job 165008795802, Chrome 158.0.8127.88. Digest 4796331 comprovado; 392/392 critérios: 132 capa/UX, 156 Flexão, 52 guardiões, 20 cadastro simulado, 32 recompensas. As quatro larguras foram usadas nos componentes visuais. Não há E2E de jogo integral nem acesso ao Supabase.

## Reprodução
```sh
python3 scripts/verify_candidate_set_20270102_07h.py --repository /caminho/strux
python3 scripts/verify_candidate_set_20270102_07h.py --repository /caminho/strux --browser
```

Fixtures de componentes e formulários reais, com dados sintéticos. A simulação do cadastro não diagnostica produção nem testa abertura integral do jogo; nenhuma operação Supabase. E2E completo, fontes acadêmicas e aceite de liberação continuam pendentes. ADR-TEST-001 compara Chrome Headless e Playwright a partir de fontes primárias, recomenda PoC de isolamento e não troca stack.
