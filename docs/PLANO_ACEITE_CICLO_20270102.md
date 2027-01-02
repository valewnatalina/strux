# STRUX — Consolidação técnica e plano de aceite
**Ciclo:** 02/01/2027, cinco rodadas (04h, 05h, 06h, 07h, 08h BRT). **Base:** `045ca8ee1a688cdd1ca921edddb334554e51eb68`, portal V340 / evolução V23. **Estado:** propostas e testes; sem publicação.

## 1. Evolução com evidência

| Rodada | Avanços verificados | Contratos Node / Chrome |
|---|---|---|
| 04h | Laboratório simbólico, CSS, recibos de poder, retomada, guardiões, capa. | 37/37 / ainda não executado |
| 05h | Mapa e paridade Flexão, duas figuras, habilidade comum persistida, isolamento coleção, versão. | 73/73 / 112/112 capa isolada |
| 06h | Guias Axial/Torção, reatividade do mapa de guardiões, idempotência Desafio Supremo, matriz de integração. | 91/91 / 288/288 componentes |
| 07h | Boj reconciliado com laboratório, recompensas regionais, confirmação avião, isolamento de resgates, cadastro simulado, inventário. | 116/116 / 392/392 componentes e formulário |
| 08h | Laboratório no navegador, zoom acessível, preservação de identidade e dados de guardiões, invalidação de conta após logout, auditoria final. | 138/138 / 516/516 componentes e formulário |

As contagens por rodada são cumulativas e não devem ser somadas como testes únicos. Os ensaios de laboratório incluem 59 verificações originais e 22.302 verificações independentes em 1.134 configurações. Não são homologação pedagógica de todas as questões. Chrome executa fixtures offline com trechos e estilos reais, não a experiência autenticada completa.

## 2. Propostas de integração
- **Cadastro (#1):** cobertura de contrato e formulário real com SDK simulado. Falha do cadastro em produção permanece sem causa confirmada; não executar migração sem diagnóstico e autorização.
- **Versão / documentação (#2 / #6):** rótulo da conta, inventário, matriz e critérios de continuidade. Não aplicar alterações de documentação V160 antigas contra V340.
- **Persistência e jogo (#3 / #27 / #28):** restauração, recibos, habilidades, idempotência e estado de confirmação; preservar IDs e dados. 
- **Conteúdo e visual (#5 / #9 / #15 / #20 / #21 / #24 / #25 / #26):** propostas focais e testes de matemática, figuras, navegação, capa, estilo e movimento. Os patches históricos de #20/#21 não foram integralmente adaptados; validar fontes e restante.
- **Guardiões (#22):** manter quatro personagens, quinto inativo, narrativa, perfil e persistência local.
- **Distribuição (#4):** roteiro e CI de composição por commits fixados; nenhuma publicação automática.

## 3. Plano de aceite sequencial
1. Revalidar main/publicação e revisar o estado dos PRs; não mesclar branches históricas conflitantes. Usar script da última rodada e comparar SHA-256.
2. Executar em ambiente segregado (sem endpoint, credenciais ou dados de produção). Preservar identificadores, regras acadêmicas, gravações existentes e binários.
3. Repetir contratos, verificador de versão, integridade, solver/diagramas e navegador. Confirmar resultados exatos dos runners, não apenas status verde.
4. Progredir para fluxo integrado completo em ambiente sintético: entrada, escolha de capítulo, questão e feedback, retorno, troca de perfil, recuperação após recarga, falha de armazenamento. Registrar captura de falhas sem respostas privadas.
5. Fonte e ilustração: verificar enunciados, unidades, geometria e fonte/revisão dos catálogos; não divulgar gabaritos. E2E e homologação pedagógica são gates independentes.
6. Cadastro remoto: operador autorizado diagnostica logs anonimizados, identidade, perfil, políticas e gatilhos; registrar causa antes de qualquer mudança. Não acessar produção com este fluxo.
7. Aprovação explícita de merge e deploy, registrar commit e SHA da distribuição, verificar versão publicada e smoke autorizado. Rollback de código ao commit base se houver regressão; dados/esquema exigem plano separado.

## 4. Evidências e continuidade
Roteiros históricos e finais no PR #4, memória técnica no #6. [Execução 05h](https://github.com/valewnatalina/strux/actions/runs/53269594948), [06h](https://github.com/valewnatalina/strux/actions/runs/53276177455), [07h](https://github.com/valewnatalina/strux/actions/runs/53282684303). [CI final 08h](https://github.com/valewnatalina/strux/actions/runs/53288470869), HEAD d6bb7acb6deb8ca16b5be1d566b214f7191e6944, job 165027218123, Chrome 158.0.8127.88: SHA 89ee0ef confirmado, 516/516 critérios (132 capa/UX + 156 Flexão + 52 guardiões + 20 cadastro simulado + 32 recompensas + 40 zoom + 84 laboratório). Primeira execução 53287942176 encontrou falha de foco; estilo e verificação computada corrigidos. Segunda 53288190161 confirmou zoom e identificou unidade incorreta na expectativa do teste de carga distribuída; corrigida para kN/m sem alterar matemática. Terceira confirmada integralmente..
O ciclo extraordinário termina após a quinta rodada. Auditoria normal pode continuar; não repetir propostas nem retirar limitações sem evidência. 
