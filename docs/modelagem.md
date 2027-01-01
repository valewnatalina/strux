# STRUX — Documentação técnica do banco de dados

> Referência histórica de esquema: migrações 001 a 011 e documentação V15. Portal auditado: runtime V160 ([`8b1e4f3`](https://github.com/valewnatalina/strux/commit/8b1e4f3d93aec8b8c01c5064f976d4fd6f26239c)). Não foi feita auditoria do esquema remoto; foi informada uma falha de cadastro de novos usuários, cuja correção e validação em produção estão pendentes.

[Voltar ao README](../README.md)

## 1. Modelo lógico

O PostgreSQL organiza os registros em 24 tabelas próprias (18 no esquema `public` e 6 em `strux_private`). A autenticação é externa ao modelo de negócio e gerenciada em `auth.users`. O UUID de autenticação é a identidade relacional do jogador. O código numérico exibível é um identificador de apresentação, não um meio de autorização.

**Convenção:** PK = chave primária; FK = chave estrangeira; UQ = unicidade. Campos de chaves compostas são separados por `+`. As tabelas abaixo têm prefixo `strux_` no SQL real; o prefixo foi omitido somente na documentação.

### 1.1 Identidade e catálogo

![Identidade e catálogo](assets/der-catalogo.svg)

| Tabela | Esquema | PK | FK e função |
|---|---|---|---|
| jogadores | public | id | `auth.users(id)`; número único, apelido e data de criação |
| administradores | strux_private | jogador_id | jogadores; data de concessão do privilégio |
| campanhas | public | codigo | Título único e código de campanha |
| conteudos | public | id | campanhas; UQ (campanha_codigo, titulo) |
| questoes | public | id | conteudos; código estável único |
| questoes_versoes | public | id | questoes; UQ (questao_id, versao); tipo, nível, enunciado, unidade e referência |
| alternativas | public | questao_versao_id + indice | questoes_versoes; texto da alternativa |
| gabaritos | strux_private | questao_versao_id | questoes_versoes; FK composta opcional para alternativas; solução numérica ou alternativa, explicação e dica |

O catálogo inicial contém três campanhas, 43 conteúdos, 250 questões, 250 versões, 684 alternativas e 250 gabaritos. A separação de versões permite preservar a referência histórica das tentativas. Não se deve substituir uma versão já respondida por conteúdo semanticamente diferente; publicar nova versão é a abordagem recomendada.

### 1.2 Sessões e tentativas

| Tabela | Esquema | PK | FK e função |
|---|---|---|---|
| sessoes_jogo | public | jogador_id + id | jogadores; início, último contato e encerramento |
| intervalos_atividade | public | jogador_id + minuto_inicio | FK composta para sessoes_jogo; campanha opcional; um registro por minuto UTC e jogador |
| tentativas | public | jogador_id + id | FK composta para sessoes_jogo; questoes_versoes; FK composta opcional para alternativas; resposta, acerto, dica, duração e data |

As tentativas aceitam uma resposta numérica ou o índice de uma alternativa, nunca ambos. O servidor consulta o gabarito privado e calcula o resultado. A identificação da tentativa usa UUID combinado com o jogador, evitando vincular a operação a uma sessão de outra conta. A deduplicação de atividade não mede atenção e pode subestimar minutos em condições de rede instável.

### 1.3 Progressão e revisão

![Progressão e conquistas](assets/der-progressao.svg)

![Revisões, metas e Sisi](assets/der-revisao.svg)

| Tabela | Esquema | PK | FK e função |
|---|---|---|---|
| eventos_xp | public | jogador_id + tentativa_id | FK composta para tentativas; ordem única, pontos e sequência |
| batalhas_finais | public | jogador_id + sessao_id | FK composta para sessoes_jogo; campanhas; conclusão |
| artefatos | public | codigo | Catálogo de equipamentos, relíquias, colecionáveis, habilidades e cartas; personagem, regra e permanência |
| jogador_artefatos | public | jogador_id + artefato_codigo | jogadores e artefatos; primeira data de conquista |
| avaliacoes_revisao | public | jogador_id + tentativa_id | FK composta para tentativas; entendimento, intervalo, próxima revisão e texto da dúvida |
| duvidas | public | jogador_id + questao_id | jogadores, questoes e FK composta para avaliacoes_revisao; resolução e revisão de concorrência |
| metas_prova | public | jogador_id | jogadores; título, data, ativa, revisão e data de atualização |
| meta_campanhas | public | jogador_id + campanha_codigo | metas_prova e campanhas; associação N:N |
| estado_sisi | public | jogador_id + conteudo_id | jogadores e conteudos; fúria, pressão, humor, pico e recuperações |

A concessão de XP é vinculada ao evento de resposta; não se recebe um total de XP informado pelo cliente como fonte oficial. O livro-razão registra inclusive eventos de zero pontos. O catálogo possui 58 itens da migração 004 e um item permanente adicional da migração 011, totalizando 59. Para itens não permanentes, a primeira conquista e a elegibilidade corrente são conceitos distintos.

As visões `strux_revisoes_atual` e `strux_duvidas_atual` apresentam estados atuais a partir do histórico. O calendário pedagógico adota o fuso `America/Fortaleza`.

### 1.4 Restauração, privacidade e desafio

![Restauração, privacidade e desafio](assets/der-privacidade.svg)

| Tabela | Esquema | PK | FK e função |
|---|---|---|---|
| restauracoes_v14 | strux_private | jogador_id | jogadores; versão, estado JSONB e atualização |
| aceites_beta | strux_private | jogador_id + versao | jogadores; data de aceite da versão do aviso |
| feedback_beta | strux_private | jogador_id + versao | FK composta para aceites_beta; dispositivo, quatro notas de 1 a 5, problema, comentário e atualização |
| supremo_tentativas | strux_private | jogador_id + requisicao | jogadores; data e classificação da tentativa, sem texto do chute |

A versão do aviso foi vinculada à implementação documentada da migração 009; o esquema remoto não foi verificado. A V160 inclui no texto do aviso o Atlas local de até 2.000 confirmações clássicas por conta. A necessidade de nova versão/aceite deve ser revista antes de homologação. Se o texto ou as finalidades mudarem de modo material, a estratégia de versionamento e renovação do aceite deve ser revisada por migração própria, em vez de sobrescrever o significado de um aceite anterior.

## 2. Decisões de engenharia

| Decisão | Benefício e limite |
|---|---|
| Separar perfil e credenciais | O jogo não mantém uma tabela própria de senhas. O Supabase gerencia a identidade. |
| Separar catálogo de histórico | Evita replicar enunciados e campanhas em cada resposta; preserva a versão histórica da questão. |
| Tabelas associativas | Resolve relações N:N de itens e metas sem listas duplicadas em colunas. |
| Livro-razão de XP | Facilita auditoria e deduplicação. Indicadores derivados não são a fonte primária. |
| Chaves compostas | Restringem sessões, tentativas e avaliações ao jogador correspondente. |
| Índices de histórico | Apoiam consultas por jogador, questão, sessão e data. |
| Restauração JSONB versionada | Preserva o estado da interface legada sem misturá-lo à fonte oficial de XP ou permissões. Tamanho limitado a 512 KiB e chaves permitidas explicitamente. |
| Concorrência | Bloqueios de linha e verificação de versão impedem determinadas sobrescritas silenciosas; conflitos ainda precisam de tratamento no cliente. |
| Funções privadas e RLS | Reduzem a superfície de exposição e centralizam regras; precisam ser testadas com perfis distintos no banco real. |

A organização favorece 1FN (atributos atômicos nas entidades relacionais), 2FN (atributos dependentes da chave inteira) e 3FN (separação de dependências transitivas). O estado JSONB e os campos de estado derivados são escolhas de compatibilidade e desempenho, não uma demonstração formal de normalização integral.

A expansão e os encontros do campus persistem hoje em chaves de navegador por UUID, fora da lista de restauração clássica. O esquema remoto correspondente não foi verificado. Não se deve confundir os estados locais com as tabelas relacionais nem com os indicadores oficiais. A migração futura deve preservar versões, IDs estáveis e progresso existente.

## 3. Contratos de comunicação (RPC)

O portal utiliza a sessão autenticada e funções PostgreSQL para operações de negócio. A lista a seguir agrupa os contratos existentes, sem reproduzir seus corpos nem divulgar gabaritos.

| Domínio | Funções públicas |
|---|---|
| Sessões e atividade | `strux_abrir_sessao`, `strux_registrar_atividade`, `strux_encerrar_sessao` |
| Respostas | `strux_registrar_tentativa` |
| Progressão | `strux_finalizar_batalha`, `strux_meu_progresso` |
| Revisões e metas | `strux_avaliar_revisao`, `strux_alterar_duvida`, `strux_salvar_meta` |
| Administração | `strux_sou_administrador`, `strux_admin_visao_geral`, `strux_admin_jogadores`, `strux_admin_detalhe` |
| Restauração | `strux_ler_restauracao_v14`, `strux_gravar_restauracao_v14` |
| Privacidade | `strux_beta_status`, `strux_beta_aceitar`, `strux_beta_feedback` |
| Avaliações administrativas | `strux_admin_avaliacoes_beta` |
| Desafio | `strux_supremo_status`, `strux_supremo_tentar` |

As funções administrativas verificam a autorização internamente. O papel do usuário não é aceito como uma declaração confiável do cliente. As funções sensíveis usam autorização explícita e as tabelas privadas não são liberadas diretamente aos papéis anônimo e autenticado. Para a verificação de privilégio, a presença da função não substitui um teste de execução autorizado e não autorizado.

### Fluxos transacionais

**Resposta acadêmica:** sessão autenticada → validação de questão e resposta → registro idempotente → gatilhos de XP, conquistas e estado de Sisi → retorno do resultado. Uma repetição com a mesma identidade de tentativa não deve criar uma segunda tentativa.

**Restauração:** leitura da versão atual → alteração local → envio com versão esperada → gravação com incremento de versão ou retorno de conflito. Um ponto de restauração não concede privilégios e não deve substituir registros oficiais de desempenho.

**Desafio secreto:** autenticação e aceite → validação da requisição e limites de frequência → registro de resultado → concessão transacional do colecionável, caso elegível. O vínculo jogador/artefato é único. A validação real e a solução permanecem fora deste documento público.

## 4. Migrações e implantação

Os arquivos SQL de implantação devem permanecer em armazenamento privado da equipe. A tabela abaixo é uma referência operacional, não uma instrução para reaplicar migrações já executadas.

| Nº | Escopo | Efeito |
|---|---|---|
| 001 | Perfis e segurança | Perfil, administradores, gatilho de cadastro e permissões |
| 002 | Catálogo de questões | Campanhas, conteúdos, versões, alternativas, gabaritos e carga inicial |
| 003 | Sessões e tentativas | Atividade, respostas e funções de validação |
| 004 | Progressão e conquistas | XP, batalhas, catálogo e concessões |
| 005 | Revisões e planejamento | Revisões, dúvidas, metas e estado de Sisi |
| 006 | Painel administrativo | Autorização e funções de relatório |
| 007 | Restauração de progresso | Estado da interface versionado |
| 008 | Auditoria pré-publicação | Consulta de diagnóstico, não cria tabelas de negócio |
| 009 | Privacidade e feedback | Aceites, avaliações e exigência de aceite em novas gravações |
| 010 | Painel de avaliações | Função administrativa de feedback |
| 011 | Desafio Supremo | Colecionável, tentativas e validação de desbloqueio |

Para um ambiente novo, executar as migrações de estrutura 001–007, 009–011 na ordem, e executar as auditorias pertinentes após a instalação. A 008 é uma consulta de auditoria da etapa anterior, não uma dependência de esquema. A configuração do Supabase Auth e a concessão de administração devem ser feitas por operadores autorizados. Nunca usar a chave de serviço privilegiada no portal.

Para uma instalação existente, primeiro identificar as migrações aplicadas; manter backup adequado; testar em ambiente separado; aplicar apenas as alterações necessárias; validar schema, permissões e contratos RPC antes de atualizar o portal. Não publicar migrations com gabaritos ou resposta do desafio no repositório público.

## 5. Checklist de verificação para a beta

- [ ] Cadastro, confirmação por código, login e recuperação de senha em HTTPS.
- [ ] Aceite de privacidade registrado e ausência de gravações protegidas antes do aceite.
- [ ] Conta comum não consegue ler registros alheios nem executar relatórios administrativos.
- [ ] Conta administrativa autorizada consegue consultar e exportar os dados esperados.
- [ ] Tentativas, acertos, erros, dicas e XP conferidos nas três campanhas.
- [ ] Reenvio de tentativa com o mesmo identificador não duplica XP.
- [ ] Atividade em duas abas não duplica o mesmo minuto.
- [ ] Restauração em dispositivo diferente e tratamento de conflito de versões.
- [ ] Revisões, dúvidas, metas e batalhas registradas de acordo com as regras.
- [ ] Desafio secreto: erro, dicas, acerto, repetição e recuperação da conquista sem duplicação.
- [ ] Avaliação voluntária e atualização do feedback, com exportação segura.
- [ ] Testes de falha de rede, carregamento dos binários, desempenho e compatibilidade móvel.
- [ ] Definição do responsável pelo tratamento, conservação e atendimento aos pedidos de titulares.

Os testes simulados de desenvolvimento não equivalem a uma aprovação em produção. Na V160, a expansão adicionou estado de Flexão, exploração, arena, museu e histórico acadêmico em armazenamento local por conta; o Atlas clássico mantém um espelho local de confirmações. A árvore pública não confirma alterações no banco remoto ou inclusão dessas chaves no contrato de restauração clássica. Não inferir migração de esquema a partir de mudança do HTML. Usar como beta educacional, não como avaliação formal segura.
