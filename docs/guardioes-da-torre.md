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

## Revalidação de isolamento de perfis — 02/01/2027, rodada 05h

Na base `045ca8ee1a688cdd1ca921edddb334554e51eb68`, a assinatura de renderização da coleção ignorava a chave do perfil. Se dois perfis locais tivessem estados e progresso iguais, a reutilização do mesmo elemento pai podia preservar a interface anterior e seus callbacks, que mantinham a chave do primeiro perfil. A seleção ou interação subsequente poderia atuar sobre a coleção errada.

O 29º ponto acrescenta a chave do perfil à assinatura de renderização, sem mudar o formato do armazenamento ou os identificadores dos cães. Um perfil inalterado ainda reaproveita sua coleção; a troca para outro perfil com estado idêntico força a remontagem. O teste de contrato usa dois estados locais sintéticos iguais e verifica a seleção, o destino da gravação e o estado original preservado: 5/6 grupos antes e 6/6 após a alteração. Sintaxe do script de guardiões validada com Node.

O cenário reproduz a reutilização de um contêiner com DOM simulado; o fluxo de troca de sessão em navegador real permanece sujeito ao aceite manual. Não se trata de validação do cadastro, sincronização entre dispositivos ou acesso à base remota.

## Revalidação das pistas no mapa — 02/01/2027, rodada 06h

Na base `045ca8ee1a688cdd1ca921edddb334554e51eb68`, a montagem do marcador de pegadas mantinha a primeira chave de perfil em closures e descartava qualquer chamada subsequente para o mesmo elemento de mapa. O sincronizador dos mapas clássicos chama novamente essa montagem em atualizações de tela; com o mapa reutilizado, a mensagem de disponibilidade permanecia desatualizada. Uma troca de perfil sem reconstruir o elemento também podia deixar os controles anteriores associados à chave antiga.

Os pontos 30–35 complementam a proposta: uma nova chamada no mesmo perfil atualiza a disponibilidade sem remontar os elementos; o texto muda apenas quando necessário, evitando realimentar o observador de mutações do sincronizador. Ao trocar de perfil, a montagem anterior é invalidada, os três observadores e o evento de descarte são removidos, o diálogo aberto é fechado e a zona e o marcador anteriores são retirados. Um callback de pegadas anterior não pode iniciar um resgate quando a chave deixou de ser a atual. O descarte também ocorre na desconexão do mapa ou no evento de saída da página. Nenhum formato de save, marco de resgate, resposta, identificação ou regra de amizade mudou.

Em uma fixture de DOM simulado com as funções reais de montagem, dois novos contratos exercitam: atualização no mesmo mapa ao alcançar um marco de Flexão, ausência de mutação de texto redundante, troca de perfil com e sem diálogo aberto, descarte de observadores e elementos, inatividade dos handlers antigos e remontagem após descarte. Resultado: 6/8 grupos com a revisão 05h e 8/8 com os 35 pontos atualizados; sintaxe do script verificada. O teste usa exclusivamente estados sintéticos e não substitui a validação do fluxo completo em navegador.

### Rodada das 7h — isolamento dos diálogos de resgate

A montagem do mapa já bloqueava controles de perfil antigo, mas um diálogo aberto podia manter a função de confirmação do perfil anterior até a próxima montagem. A coleção podia remover o cartão sem fechar esse diálogo; callbacks previamente obtidos permaneciam ativos. A correção exige perfil e montagem atuais para confirmar resgate, selecionar companheiro, interagir e alterar preferências. A coleção encerra o diálogo ao remontar e não o reabre por callback obsoleto. Sem mudanças nos quatro IDs, pistas, lógica de respostas, limiares, narrativa ou esquema de gravação.

- 48 substituições compatíveis na base 045ca8e; 8/10 contratos com a revisão 06h, 10/10 após a revisão 07h. Sintaxe do módulo validada.
- SHA-256 do HTML isolado: `f4e424ebfcb9029c2a0cfe5e274737fdf54808e14b4365bf3da0c8a9a9860d8b`.
- Runner `scripts/verify-guardioes-browser.py --root <candidato> --expected-sha256 <sha>`: monta a função real, coleção, mapa e diálogo com dois perfis sintéticos e armazenamento temporário; verifica 13 critérios em 320, 360, 768 e 1200 px (52 previstos). Não usa serviço em rede nem dados reais; CSP desativa conexões e recursos externos.
- `--prepare-only <diretório>` gera quatro fixtures locais descartáveis, sem declarar êxito em navegador. Sete testes do parser e sintaxe das fixtures aprovados; Chromium local indisponível. A execução em CI fica pendente. Não versionar HTML da fixture nem arquivos de respostas.

### Rodada das 8h — proteção contra sobrescrita de leitura inválida

A leitura inicial do perfil tratava uma exceção de acesso, JSON inválido ou versão desconhecida como ausência de dados; a sessão retinha o objeto vazio. Se a próxima tentativa de gravação funcionasse, poderia sobrescrever o valor original com esse objeto. Os pontos 49–53 mantêm a distinção entre uma chave realmente ausente e uma leitura inválida; bloqueiam gravações daquele perfil pelo restante da sessão quando a leitura inicial não é interpretável e exibem aviso na coleção. Não alteram a versão do formato, a chave, os IDs, a narrativa, os marcos ou os cálculos. Após recarregar com leitura válida, a gravação volta ao fluxo normal; outros perfis não ficam bloqueados. O valor não interpretável é conservado no armazenamento, sem tentativa automática de reparo destrutivo.

- 53 pontos compatíveis na base 045ca8e; 10/13 contratos no candidato 07h (3 falhas esperadas de proteção) e 13/13 após a revisão 08h.
- Testes verificam recuperação após erro transitório, preservação byte a byte de valores inválidos e de versão desconhecida, chave ausente, gravação de outro perfil, leitura válida após recarga e aviso da coleção. Sintaxe do script validada.
- SHA-256 isolado após aplicar o manifesto à base: `f7cba304456fbf70b4e35a275be5707bfbcfa59e074c949732c9a90ef377508f`; candidato 07h com apenas esses cinco ajustes: `1ff9414b865b98db7514f7c48401865e15719fa29406ff7997638cc611da9605`.
- As quatro fixtures de navegador foram preparadas nesse candidato local com o runner anterior; a execução real de Chromium da revisão 08h permanece sujeita ao CI. Sem dados reais, acesso ao banco ou publicação.

### Rodada de continuidade — reações individuais e validação do candidato

O manifesto agora possui 63 substituições, das quais dez acrescentam perfis de movimento e reações de carinho lúdico (petisco e brincadeira), mantendo as artes e os quatro IDs. Pipoca usa movimento lento e pequeno; Sorriso, deslocamento lateral e inclinação mais acentuados; Júnior, salto rápido; Grandão, movimento contido. Silhuetas não libertadas usam um perfil neutro. Não há animação em página oculta, movimento reduzido, preferências desativadas, elemento desmontado ou callback de perfil obsoleto. A troca de pose também verifica a montagem atual. Não há novo XP, prêmio ou vantagem acadêmica.

Verificação desta rodada: 63/63 substituições sequenciais compatíveis com o blob `18552d37d083a8cfbd6bf271f1979c2055a55984` da main; sintaxe JavaScript do módulo validada; simulação do renderizador real confirmou cinco perfis distintos, retorno à pose original e cancelamento por preferência, página oculta, desconexão ou perfil obsoleto. Incluída suíte `tests/guardioes-motion.cjs` com sete testes. O workflow `.github/workflows/guardioes-candidate.yml` usa permissões de leitura e testa uma cópia descartável do index da main, sem commit, merge, deploy ou acesso ao banco. A execução completa de CI e Chromium precisa ser confirmada pelos resultados do GitHub Actions. Não há alteração publicada no index da main nesta rodada. Sonorização individual e novas artes continuam pendentes.

### Continuidade — Pátio da Torre e sonorização individual

O candidato passou a conter 73 substituições, incluindo dez novas alterações. O Pátio da Torre é um painel recolhível dentro da coleção, com as artes existentes dos companheiros resgatados e pequenos encontros narrativos exclusivos para cada cão. Não introduz coleção paralela, XP de amizade, prêmio ou requisito acadêmico. O painel vazio orienta o primeiro resgate, sem revelar identidades bloqueadas. Os callbacks verificam o perfil e a montagem atuais.

A sonorização usa motivos curtos sintetizados por Web Audio, não gravações de latidos: Pipoca tem notas suaves, Sorriso um motivo agudo e ágil, Júnior uma sequência ascendente e Grandão um timbre mais grave. Os sons de resgate, carinho, brincadeira e visita dependem da preferência existente de som, inicialmente desativada, e de ações explícitas. A reprodução anterior é interrompida ao iniciar outro motivo; o contexto é encerrado ao final, na desmontagem da coleção ou quando a página principal fica oculta. Nenhum arquivo de áudio externo ou chamada de rede.

Validação desta rodada: os 73 pontos foram compatíveis com o blob `e5a425ebe7da0393c2e49b16a89a8e9a2317b303` da main e a sintaxe do módulo foi conferida. A execução anterior do CI (run 53290446021, candidato de 63 pontos) concluiu contratos e Chromium com sucesso. Novos testes cobrem pátio sem gravação, isolamento de perfil, opt-in e ciclo de vida do áudio. A execução atual deve ser consultada no Actions; a qualidade perceptiva dos sons e o visual final ainda exigem inspeção humana. As histórias usam traços ficcionais existentes, não novos fatos verificados sobre os animais reais. Sem merge ou publicação nesta rodada.

### Continuidade — Memórias da Torre e investigações secundárias

O manifesto chegou a 82 substituições (nove novas nesta rodada). A seção recolhível Memórias da Torre integra a coleção sem duplicar o Pátio ou a campanha. Cada investigação é acessível após o respectivo resgate, contém duas escolhas com feedback e tentativas ilimitadas, e registra uma lembrança narrativa independente das notas e do XP. Não existe cronômetro, custo, moeda, alteração de gabarito ou vantagem em combate.

| Guardião | Missão | Conteúdo | Lembrança |
|---|---|---|---|
| Pipoca | A memória esquecida da Torre | Simetria e reações de apoio | A sombra dos reencontros |
| Sorriso | O mistério da bola desaparecida | Momento de uma força e braço de alavanca | O caminho da bola |
| Júnior | As pegadas interrompidas | Taxa de variação e velocidade constante | O mapa dos amigos |
| Grandão | O último corredor | Equilíbrio de uma viga e limites do modelo | O caminho seguro |

O oitavo desafio distingue análise didática de verificação de resistência real; o resultado da maquete não é autorização de travessia. As situações e os lugares são ficcionais; foram usadas as artes existentes, sem novos desenhos definitivos. A conclusão das quatro investigações libera uma pequena mensagem coletiva, sem modificar as condições da cena final já existente.

Persistência: campo opcional `memories` no save local v1. Normaliza IDs únicos de guardiões resgatados, mantém saves antigos sem migração destrutiva, grava apenas na segunda resposta correta, reverte falha de gravação e não repete a gravação ao rever a lembrança. A conclusão de uma investigação incompleta não é salva. A coleção preserva os painéis abertos no mesmo perfil, restaura o foco no resumo das memórias ao fechar a missão e descarta callbacks antigos na troca de perfil.

Validação: 82 âncoras conferidas e sintaxe JavaScript do módulo válida contra a main lida nesta rodada (blob `0f4de1834495ed969a336c09fef8d65192a02d1c`). As execuções 53292661798 e 53292733873 dos contratos e da fixture de navegador existente foram aprovadas. A revisão do runner adiciona sete critérios de navegador (20 por largura, quatro larguras, 80 previstos): abertura, tentativa incorreta, gravação, replay, retenção de painel e foco, isolamento e largura do conteúdo. Consultar a execução 53292761777 para o resultado dessa ampliação. Não houve merge, deploy ou alteração de dados reais.

**Correção após CI ampliado.** As execuções 53292761777 e 53292871237 aprovaram os 17 contratos e os nove testes de movimento/áudio, mas falharam no navegador ao procurar o botão Rever memória após fechar a investigação. O manifesto passou a 85 pontos: o botão de retorno sincroniza a coleção imediatamente; a notificação nativa de fechamento continua funcionando, com proteção para não executar o callback duas vezes. As 85 substituições e a sintaxe do módulo foram verificadas sobre o blob `092fc04372a0fb786d71d5fb19e1bdaa28f5a22c`. O aceite do navegador depende da execução da nova revisão; o erro anterior não é considerado aprovado.

**Resultado final desta rodada:** execução 53292970695 concluída com sucesso, incluindo os contratos e a fixture ampliada em Chromium nas quatro larguras. A correção do retorno das memórias passou. Candidato isolado, ainda sem merge ou deploy.

### Continuidade — laboratórios das memórias

90 pontos de integração no manifesto. Sete das oito pistas ganharam uma rota de conclusão por manipulação visual (controle deslizante acessível, SVG responsivo e valores atualizados em tempo real). As alternativas originais permanecem recolhidas, mas disponíveis; a questão conceitual sobre resistência real continua por alternativas.

- Pipoca: carga de 80 N sobre viga biapoiada de 4 m, R_A=80(4-x)/4, R_B=80x/4; centro e deslocamento para a esquerda.
- Sorriso: momento de força perpendicular M=Fd; braço de 0,3 m com 10 N e força de 5 N com braço de 0,6 m.
- Júnior: movimento uniforme, marcas em 2, 4, 6 e 8 m com intervalos de 1 s; deslocamento de 6 m em 3 s a 2 m/s.
- Grandão: carga de 120 N a 1 m do apoio A, vão de 4 m, reação em B de 30 N; reflexão sobre propriedades da seção e material.

A verificação visual passa pela mesma máquina de estados e gravação das investigações: nenhuma nova recompensa, requisito de resgate, gabarito da campanha, tabela ou migração. O diagrama é esquemático, não certifica uma estrutura. Vetores nulos são omitidos. Testes novos abrangem limites, equilíbrio, valores de referência, verificação visual, rota alternativa e responsividade. O patch permanece em branch isolada; confirmar a execução do CI antes de declarar aprovação. Sem novos desenhos de personagens ou publicação nesta rodada.

**Resultado final desta rodada:** execução 53293433499 concluída com sucesso, incluindo contratos e a fixture ampliada de Chromium (24 critérios por largura, quatro larguras). Código candidato isolado, ainda sem merge ou deploy.

### Continuidade ampliada — direção de arte e composição narrativa

O manifesto alcançou 100 pontos. As quatro investigações recebem quadros de abertura, descoberta e encerramento, com cinco fundos vetoriais originais (jardim, oficina, trilha, ponte e pátio) e os retratos já disponíveis de cada cão. A conclusão coletiva usa quatro quadros, com legenda individual, diálogo condicionado à preferência e menção às quatro lembranças somente quando recuperadas. A transição de entrada é breve e respeita movimento reduzido e a preferência do jogo. Os desenhos são composições esquemáticas, não ilustrações de mangá definitivas nem registros reais dos animais.

Foram preservados os 7 laboratórios, 8 desafios, IDs, salvamento e requisitos de progresso. A instrução das pistas agora indica explicitamente a manipulação visual ou a rota por alternativas. A validação inclui cenários offline, fases da narrativa, reencontro e quatro critérios visuais adicionais em Chromium (28 por largura, 112 previstos). A fixture inicialmente falhou ao consultar texto de um elemento sem conteúdo; a asserção foi ajustada para tratar essa condição. A aprovação final depende do resultado da nova execução.

Integração proposta: incorporar a main atual à branch de revisão, aplicar o manifesto com checagem de âncoras e executar os contratos e o Chromium antes de gravar o index real na branch. Sem push forçado, alteração da main ou deploy. Se houver conflito ou mudança concorrente, o processo deve falhar sem publicar o candidato. A branch de revisão permanece a única superfície de gravação.

**Integração concluída nesta rodada.** O workflow 53294089349 mesclou a base `42a0958d5321dc451af9a10cd95c23ac13c24e4c` na branch de revisão, aplicou 100 substituições ao HTML real, aprovou 22 contratos, 9 testes de movimento/áudio, 7 testes do runner e 112 critérios em Chromium. Commit integrado `86e577aa9a45c85f6c2043c1b17707fcd4f20e96`, blob `7a7af8ab48cc4bfbe3d1bf90169770537e111fb0` verificado na branch. O integrador temporário com permissão de escrita foi removido após sucesso. O PR 22 permanece draft, sem merge na main ou publicação no Pages. A partir deste ponto, não reaplicar o manifesto completo sobre o index já integrado; usá-lo apenas sobre uma base não modificada, ou trabalhar com alterações incrementais e revisão de conflitos. Não confundir fundos esquemáticos com arte final em mangá.
