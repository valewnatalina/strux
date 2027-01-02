# QA acadêmico e laboratório — etapa 02 (01/01/2027)

Base inspecionada: commit 49953f8a9f85373eea3910a720cc6ad07715a5e8. Trabalho isolado da branch main para evitar conflito com outras frentes.

## Laboratório de Flexão
- Preferir símbolos P, q, L, a, E, I, EI no esquema e valores numéricos em controles e cartões separados.
- Valores digitáveis (com limites), exemplos L/2, L/3, carga uniforme e balanço; posição móvel.
- Cursor x compartilhado entre V, M e v; descontinuidades de V têm valores laterais. Curva de v tem sentido positivo para baixo.
- Escalas verticais preservadas até o valor ultrapassar o limite, com botão de reajuste; gráfico não deve esconder alterações de magnitude.
- Extremos de M e v obtidos por pontos críticos e busca numérica de raízes das expressões por trechos, não pelo máximo de uma malha gráfica.
- Boj permanece disponível sem competir com a leitura dos diagramas.
- Patch localizado: `node scripts/patch-lab-qa.cjs index.html --check` valida as âncoras e a sintaxe; sem --check aplica no arquivo. Não aplicar cegamente a uma versão divergente.
- Validação matemática inicial: 59 verificações (casos analíticos, equilíbrio, contorno e comparação com malha de 4.001 pontos em 45 combinações). Não equivale a teste de navegador.

## Carregamento Axial
- 80 identificadores distintos, 80 referências preenchidas nos registros de resolução do portal.
- 24 respostas numéricas recalculadas independentemente; 24 compatíveis com as respostas registradas: q08, q09, q19, q21, q26, q27, q30, q33, q41, q45, q48, q54, q57, q61, q65, q70–q73, q75, q76, q78–q80.
- Fonte acadêmica consultada: Notas de Aula EST-10, Mecânica dos Sólidos, ITA, 2018, cap. 5; Exemplo 5.6, p. 5.32–5.35, confirma o modelo de deslocamento da barra AC.
- q01: explicitar equivalência estática das cargas e distância da região de aplicação; q07: explicitar regime elástico linear; q35–q42: padronizar peso específico e unidades de força; q11–q18: validar figura e cargas em conjunto antes de homologar.
- A lista de resolução contém q71–q80 antes de q63–q70; isso é um indício de ordenação de dados, não prova da ordem exibida no jogo. Verificar progressão real antes de reordenar.
- Restante: conferir individualmente referências, hipóteses, alternativas, figuras e gabaritos efetivamente executados (inclusive no servidor). Nenhuma questão foi homologada somente pela leitura dos registros.

## Flexão
- O patch explicita o sinal de M, y e sigma em F55/F56 no catálogo principal, mantendo os IDs e os gabaritos. Confirmar outros catálogos derivados e telas de revisão.
- Verificar convenção visual de momento horário, escalas dos diagramas e posição dos apoios.
- Teste funcional pendente: desktop, celular, teclado, interação com Boj e preservação de progresso. Não modificar regras de pontuação, login ou banco nesta frente.

## Integração
O conector não conseguiu enviar o index.html completo (~26 MB). A integração foi realizada em uma branch isolada via GitHub Actions (run 53239394935, conclusão success), executando a validação antes e depois do patch. O index.html da branch foi conferido. A versão main/publicada não foi alterada por esta frente. A homologação em navegador continua pendente. Os testes reproduzíveis estão em scripts/test-lab-qa.cjs. 

## Torção — triagem numérica adicional
- 90 IDs únicos e 90 referências preenchidas nos registros de resolução.
- 53 respostas recalculadas por fórmulas independentes; nenhuma divergência numérica dentro da precisão apresentada (t16 com arredondamento inteiro).
- t59: enunciado solicita duas casas decimais; confirmar a aceitação do valor arredondado na interface e no gabarito do servidor.
- Conferir imagens, convenções de sinal e alternativas na próxima rodada. Não confundir esta triagem com homologação final.
