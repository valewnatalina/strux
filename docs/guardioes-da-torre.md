# STRUX — Guardiões da Torre | continuidade narrativa

**Estado:** proposta de implementação preparada em branch isolada; o `index.html` ainda precisa receber o patch. Não é uma publicação da versão do jogo.

## Cânone e identidade

Preservam-se os quatro personagens ativos, as artes existentes, os identificadores internos e os dados salvos. Os nomes não foram confirmados como nomes reais dos cães; as biografias abaixo são ficcionais. O quinto registro, `campus05`, permanece inativo.

| Personagem | ID persistente | Valor narrativo | Memória |
|---|---|---|---|
| Pipoca | pipoca | Sabedoria | A sombra da entrada e a lembrança do encontro |
| Sorriso | travesso | Criatividade | A bola e a passagem lateral |
| Júnior | mel | Perseverança | As pegadas e a porta fechada |
| Grandão | grandao | Coragem | A proteção das pistas e dos amigos |

## Arco: a ruptura das passagens

A Torre era o ponto de encontro dos estudiosos e dos quatro cães. A ruptura separou os caminhos dos reinos. Axel restaura as passagens por meio do conhecimento; Kiavi ou Rien podem acompanhá-lo. Lorde Elástico, Rei Torq, Sisi e Boj preservam as funções existentes. Os resgates são opcionais e a conclusão do estudo não exige a coleção.

Os diálogos das Crônicas existentes são aprofundados sem mudar seus IDs ou condições. A cena final continua a celebrar os quatro amigos. As artes e poses existentes são preservadas, até haver referências reais confirmadas.

## Progressão e interações

A trilha mais avançada é o máximo entre regiões concluídas da Convergência / 6, questões clássicas creditadas / 250 e questões distintas de Flexão concluídas / 90, em porcentagem. Mantêm-se os marcos de 10%, 30%, 50% e 75%. Não se somam trilhas. O encerramento da coleção continua disponível aos 100% de uma delas.

Carinho, conversa, petisco e brincadeira concedem 5 XP de amizade cada uma, uma única vez por cão. As questões distintas de treinamento continuam valendo 3 XP de amizade. Não há moedas, XP acadêmico, dano ou alteração do gabarito. As interações adicionais ficam recolhidas em História e interações. O cão selecionado tem prioridade na celebração.

O patch reverte mudanças de resgate, seleção e amizade quando a gravação falha. O formato local continua `strux_campus_v1`; não há nova tabela, migração, chamada de rede ou alteração dos binários.

## Aplicação segura

Na raiz do clone atualizado da branch de trabalho:

```sh
python3 tools/apply-guardioes-narrativa.py --check
python3 tools/apply-guardioes-narrativa.py
git diff --stat
git diff --check
```

O script exige correspondência única de cada trecho e aborta sem escrever se a versão não for compatível. Ele não faz commit nem deploy. Revisar o diff antes de integrar à main, especialmente se outras frentes modificarem as mesmas cenas.

## Testes de aceitação pendentes em navegador

- Abrir coleção de uma conta com resgates antigos; confirmar IDs, amizade e seleção preservados.
- Em conta de teste sem outros avanços, conferir os marcos de Flexão aos 9, 27, 45 e 68 acertos distintos; validar o final aos 90.
- Repetir carinho, conversa, petisco e brincadeira: cada ação deve creditar uma vez; após recarregar, a amizade deve persistir.
- Simular falha de armazenamento durante resgate, seleção e amizade; conferir ausência de progresso falso.
- Verificar o cão selecionado nas celebrações, preferências de movimento e som, teclado, celular e desktop.
- Conferir Crônicas, cenas antigas, modo de treino e questões sem alterações de nota, tempo, HP ou XP acadêmico.
- Confirmar que a conta de outro jogador não compartilha a coleção.

## Próximas decisões

Fotos, nomes reais e comportamentos observados ainda precisam ser confirmados. A direção de arte, a sonorização individual e as novas missões com cenários próprios ficam para uma revisão após integração do patch. Não criar personagens duplicados nem modificar o conteúdo científico para fins narrativos.

## Revalidação independente — 02/01/2027

Base: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23). Os 27 pontos originais foram compatíveis em cópia isolada. A suíte encontrou outra falha: a conclusão da coleção marcava `seenEnding` mesmo quando o armazenamento recusava a gravação. O 28º ponto restaura o valor anterior e apresenta um aviso acessível, sem suprimir a cena de conclusão, nem conceder qualquer recompensa.

Teste de contrato executável, com definições reais extraídas do código e armazenamento simulado:

```sh
node --test tests/guardioes-contract.cjs
```

5/5 grupos aprovados após a correção: preservação de IDs (incluindo registro inativo), fronteiras de Flexão e deduplicação sem soma entre trilhas, saves legados e quatro interações únicas, rollback de amizade em falha de quota, rollback da conclusão. Sintaxe do script de cães verificada com Node. Esses testes não executam o navegador real; interações, responsividade, som e resgate completo permanecem sujeitos ao aceite em navegador. Nenhum acesso ao banco remoto, merge ou deploy.
