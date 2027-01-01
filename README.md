<div align="center">

# STRUX

**O conhecimento é sua arma.**

Jogo educacional de Resistência dos Materiais I e Cálculo I

![Arte de capa do STRUX](docs/assets/capa.jpg)

[![Jogar STRUX](https://img.shields.io/badge/Jogar-STRUX-386a3a?style=for-the-badge)](https://valewnatalina.github.io/strux/)
[![Portal no repositório](https://img.shields.io/badge/Portal-V340%20(em%20auditoria)-70558f?style=for-the-badge)](#estado-do-projeto)

**Catálogo-base documentado: 250 questões · 43 conteúdos · 3 campanhas · 59 itens**

</div>

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Objetivos educacionais](#objetivos-educacionais)
- [Universo e personagens](#universo-e-personagens)
- [Como jogar](#como-jogar)
- [Campanhas e conteúdos](#campanhas-e-conteúdos)
- [Progressão e recompensas](#progressão-e-recompensas)
- [Painel administrativo](#painel-administrativo)
- [Arquitetura e tecnologias](#arquitetura-e-tecnologias)
- [Modelagem do banco de dados](#modelagem-do-banco-de-dados)
- [Segurança e privacidade](#segurança-e-privacidade)
- [Publicação e manutenção](#publicação-e-manutenção)
- [Estado do projeto](#estado-do-projeto)
- [Memória mestre e decisões](docs/MEMORIA_MESTRA.md)
- [Protocolo de continuidade](docs/CONTINUIDADE.md)

## Estado da release e da documentação

> **Snapshot documental de 01/01/2027.** Esta seção separa o marcador encontrado no código, a documentação histórica e o estado efetivamente publicado.

- **Portal na branch `main`:** o `index.html` contém o marcador `strux-release="340.0"` e o título `V340`. Portanto, V340 é a versão identificada no código consultado.
- **Publicação:** a inspeção do repositório não comprova que o GitHub Pages esteja servindo exatamente esse commit. A implantação precisa ser verificada separadamente.
- **Release formal:** não havia uma GitHub Release cadastrada no repositório no momento desta revisão. O marcador V340 não deve ser confundido com uma release formal.
- **Banco de dados:** `docs/modelagem.md` descreve a baseline histórica das migrações 001–011, originalmente documentada na V15. Não é uma auditoria do banco Supabase atualmente em produção.
- **Catálogo:** os números de questões, conteúdos, campanhas e itens apresentados nesta capa descrevem o catálogo-base da documentação histórica; não representam, por si só, a totalidade do conteúdo da V340.
- **Fonte de continuidade:** decisões aprovadas, pendências e regras de desenvolvimento estão em [Memória mestre](docs/MEMORIA_MESTRA.md) e [Decisões e backlog](docs/DECISOES_E_BACKLOG.md).

## Sobre o projeto

O **STRUX** é uma plataforma de aprendizagem baseada em jogos, desenvolvida para apoiar o estudo de conteúdos de engenharia e matemática. Sua proposta é transformar exercícios conceituais e numéricos em desafios de uma aventura de RPG, na qual o estudante avança por campanhas, enfrenta adversários e conquista itens enquanto pratica conteúdos acadêmicos.

O estudante assume o papel de aprendiz e aliado de Axel, o mestre dos cortes, e explora um universo de reinos cuja estabilidade depende do entendimento das forças, tensões, deformações e ferramentas matemáticas. A narrativa funciona como recurso de engajamento; o conteúdo técnico continua sendo o centro da experiência.

O jogo pode ser utilizado como apoio aos estudos individuais e em atividades orientadas por docentes. Não substitui aulas, bibliografia ou avaliações formais.

## Objetivos educacionais

**Objetivo geral:** apoiar a aprendizagem de Resistência dos Materiais I e Cálculo I por meio de prática interativa, feedback e acompanhamento de progresso.

Objetivos específicos:

- Reforçar conceitos físicos e matemáticos por meio de questões de diferentes conteúdos.
- Exercitar interpretação de problemas, unidades, convenções de sinais e cálculos de engenharia.
- Incentivar a autonomia, a revisão espaçada e a identificação de dúvidas.
- Integrar conhecimentos de Cálculo I à resolução de problemas de Resistência dos Materiais.
- Utilizar narrativa, níveis, XP e colecionáveis para estimular a continuidade dos estudos.
- Oferecer indicadores de utilização e desempenho a administradores autorizados, permitindo identificar dificuldades e aprimorar a plataforma.

A eficácia pedagógica é uma hipótese a ser avaliada nos testes com participantes; não é um resultado científico já comprovado.

## Universo e personagens

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/assets/axel.png" width="170" alt="Axel"><br><b>Axel</b><br>Mestre dos cortes</td>
    <td align="center" width="25%"><img src="docs/assets/sisi.png" width="170" alt="Sisi"><br><b>Sisi</b><br>Heroína de Cálculo I</td>
    <td align="center" width="25%"><img src="docs/assets/lorde-elastico.png" width="170" alt="Lorde Elástico"><br><b>Lorde Elástico</b><br>Carregamento axial</td>
    <td align="center" width="25%"><img src="docs/assets/rei-torq.png" width="170" alt="Rei Torq"><br><b>Rei Torq</b><br>Torção</td>
  </tr>
</table>

**Axel** é o protagonista e orientador da aventura. Seus equipamentos representam instrumentos narrativos para enfrentar os desafios dos reinos. **Sisi** conduz a jornada matemática e apresenta estados emocionais relacionados ao progresso em cada conteúdo. **Lorde Elástico** e **Rei Torq** representam os desafios de carregamento axial e torção, respectivamente.

As artes acima foram extraídas do próprio jogo. As ilustrações de história e batalha integram as campanhas; a opção de galeria de mangás foi retirada na versão V15.

## Como jogar

1. Acesse [STRUX Online](https://valewnatalina.github.io/strux/) em um navegador atualizado e conectado à internet.
2. Na abertura, escolha entrar na conta ou conhecer o funcionamento do jogo. A entrada apresenta uma animação de corte da logo com efeito sonoro.
3. Crie uma conta ou faça login. Novos cadastros podem exigir confirmação por código enviado ao e-mail.
4. No primeiro acesso, leia o aviso de privacidade e, caso concorde, registre o aceite. A participação no piloto é voluntária e destinada a maiores de 18 anos.
5. Explore os personagens, escolha uma campanha e avance por seus conteúdos, respondendo aos desafios.
6. Utilize as dicas quando necessário, consulte explicações e registre seu entendimento para planejar revisões.
7. Acompanhe as conquistas e o progresso. O sistema sincroniza dados com a conta e oferece restauração do estado da interface.
8. Ao final, utilize **Avaliar o jogo** no menu da capa para enviar sua experiência e sugestões.

O jogo não exige que o jogador utilize o painel administrativo. Os controles de conta ficam na capa, mantendo as telas internas dedicadas à aprendizagem.

## Campanhas e conteúdos

O catálogo inicial da migração 002 contém **250 questões**, **43 conteúdos**, **250 versões iniciais de questões** e **684 alternativas**. As questões são de múltipla escolha ou resposta numérica, conforme o conteúdo.

| Campanha | Conteúdos | Questões | Ênfase |
|---|---:|---:|---|
| Capítulo 5 — Carregamento axial | 14 | 80 | Tensões, deformações, cortes, compatibilidade e rigidez |
| Capítulo 7 — Torção | 21 | 90 | Torque, tensão cisalhante, momento polar e ângulo de torção |
| Cálculo I | 8 | 80 | Funções, derivadas, integrais e aplicações |
| **Total** | **43** | **250** | |

### Capítulo 5 — Carregamento axial

Fundamentos; cortes; unidades; cálculos; diagramas; compatibilidade; treliças; geometria; integração; rigidez efetiva; temperatura; método de prova; geometria variável; peso próprio.

### Capítulo 7 — Torção

Fundamentos; cinemática; sinais; unidades; cortes; binário; diagramas de torque; momento polar; tensão; rigidez; distribuição radial; dimensionamento; seção tubular; ângulo de torção; série; compostos; compatibilidade; seções variáveis; diagramas; torque distribuído; método de prova.

### Cálculo I — Treinamento com Sisi

Funções; derivadas; integrais definidas; integrais indefinidas; regras de integração; área sob curvas; máximos e mínimos; condições iniciais.

## Progressão e recompensas

<table>
<tr><td align="center"><img src="docs/assets/sword.png" width="140" alt="Espada de Axel"><br><b>Espada de Axel</b></td><td align="center"><img src="docs/assets/sandal.png" width="140" alt="Chinela de Axel"><br><b>Chinela de Axel</b></td></tr>
</table>

- **XP e níveis:** a prática gera eventos de experiência associados às tentativas. O cálculo oficial é realizado no servidor, conforme as regras de cada campanha. A interface original também mantém lógica local de pontuação.
- **Itens e conquistas:** equipamentos, relíquias, cartas, habilidades e colecionáveis compõem o catálogo de artefatos. Alguns itens são permanentes; outros dependem de critérios de desempenho.
- **Batalhas finais:** consolidam a jornada dos capítulos de Resistência dos Materiais. O banco registra a conclusão por sessão, associada à campanha.
- **Revisões:** o jogador classifica seu entendimento como compreendido, precisa revisar ou tem dúvida. As avaliações alimentam o calendário de revisão e o banco de dúvidas.
- **Planejamento:** metas de prova permitem organizar as campanhas que serão estudadas.
- **Desafio Supremo:** um desafio secreto de exploração do universo de Axel permite desbloquear um colecionável permanente de raridade suprema. Não concede XP, poderes ou vantagens acadêmicas. O código é validado no servidor; a solução, as pistas específicas e as imagens que a revelam não são documentadas publicamente.

## Painel administrativo

O acesso administrativo utiliza a mesma autenticação do jogo. A opção **Administração** é exibida somente quando o servidor reconhece a permissão correspondente à conta. O painel oferece:

| Área | Indicadores e recursos |
|---|---|
| Visão geral | Jogadores, sessões, tempo ativo, tentativas, acertos, erros e desempenho por campanha |
| Jogadores | Relatórios individuais, progresso, uso de dicas, XP, conquistas, revisões e dúvidas |
| Avaliações | Notas de facilidade, clareza, utilidade e estabilidade; dispositivos; problemas e comentários |
| Exportação | Arquivos CSV compatíveis com planilhas, para análise autorizada |

O tempo ativo é uma estimativa de utilização, não uma medida de atenção. Os filtros e as regras de agregação estão definidos nas funções administrativas; as contas administrativas são excluídas das estatísticas gerais por padrão. Os registros são destinados ao acompanhamento da beta, e não a atribuir notas.

## Arquitetura e tecnologias

![Diagrama da arquitetura do STRUX](docs/assets/arquitetura.svg)

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Apresentação | HTML5, CSS3, JavaScript | Interface, animações, acessibilidade e interação |
| Jogo | JavaScript, iframe e ponte de eventos | Campanhas, estado local, atividades e feedback |
| Hospedagem | GitHub Pages | Distribuição estática do portal e dos recursos públicos |
| Autenticação | Supabase Auth | Cadastro, login, confirmação por e-mail e recuperação de senha |
| API | Supabase JS / RPC | Leitura de dados e chamadas autenticadas às funções PostgreSQL |
| Persistência | PostgreSQL (Supabase) | Catálogo, perfis, tentativas, XP, conquistas, avaliações e restauração |
| Segurança | RLS, constraints, transações e funções SQL | Isolamento de jogadores, consistência e autorização |

### Fluxo de execução

O navegador carrega `index.html`, inicia a preparação dos quatro arquivos binários públicos e autentica o usuário. No fluxo de carregamento documentado na baseline V15, os downloads são antecipados e executados em paralelo. O carregador verifica os hashes SHA-256 dos arquivos e do pacote reunido, descompacta o conteúdo gzip e prepara a interface do jogo. A recuperação autenticada do progresso ocorre em paralelo com a preparação dos recursos; a entrada depende do sucesso das duas etapas.

Durante as campanhas, a ponte de eventos encaminha as operações de registro para o portal. Uma fila local auxilia o reenvio de operações temporariamente indisponíveis. As funções do banco validam a identidade e as regras de gravação. O painel consulta agregações administrativas por RPC, sem abrir acesso direto às tabelas privadas.

## Modelagem do banco de dados

A modelagem relacional foi organizada por domínio, com chaves primárias, estrangeiras, restrições de unicidade e validações de domínio. A separação entre entidades procura atender aos princípios de normalização até a **terceira forma normal (3FN)**, reduzindo redundâncias e anomalias de atualização. Existem estados derivados materializados e um ponto de restauração JSONB deliberadamente separado do modelo transacional; portanto, não se afirma que todo o armazenamento seja estritamente normalizado.

As migrações 001–011 definem **24 tabelas próprias do STRUX** (18 em `public`, 6 em `strux_private`), além de funções, gatilhos e visões. `auth.users` é uma tabela gerenciada pelo Supabase e não está incluída nessa contagem.

### Identidade, catálogo e tentativas

![DER de identidade, catálogo e tentativas](docs/assets/der-catalogo.svg)

Cada conta tem um perfil associado ao UUID de autenticação. Uma campanha agrupa conteúdos, os conteúdos agrupam questões e cada questão possui versões próprias. Uma versão pode ter alternativas e um gabarito privado. Tentativas referenciam a versão respondida, preservando o histórico mesmo se uma questão for revisada. As sessões e os minutos de atividade são identificados por jogador.

### Progressão, conquistas e revisões

![DER de progressão e conquistas](docs/assets/der-progressao.svg)

![DER de revisões, metas e Sisi](docs/assets/der-revisao.svg)

A relação N:N entre jogadores e artefatos é resolvida pela tabela associativa `strux_jogador_artefatos`. O XP é registrado como evento vinculado à tentativa, e as avaliações de revisão são vinculadas a uma tentativa específica. Metas de prova possuem uma relação N:N com campanhas. O estado de Sisi é associado ao par jogador/conteúdo.

### Restauração, privacidade e desafio

![DER de restauração, privacidade e desafio](docs/assets/der-privacidade.svg)

A restauração utiliza uma linha por jogador com versão e estado JSONB. As avaliações de experiência referenciam o aceite correspondente. O Desafio Supremo registra o resultado das tentativas com identificador de requisição, sem guardar o texto dos chutes. O prêmio é armazenado no mesmo catálogo de conquistas, sem criar uma segunda coleção.

> Nos diagramas, o prefixo `strux_` foi omitido por legibilidade. As caixas roxas representam entidades privadas ou gerenciadas pelo serviço de autenticação. As relações são lidas da entidade referenciada para a dependente; as cardinalidades representam limites estruturais do esquema, não a quantidade de registros em produção.

### Organização por domínio

| Domínio | Tabelas (prefixo `strux_` omitido) |
|---|---|
| Identidade | jogadores, administradores |
| Catálogo | campanhas, conteudos, questoes, questoes_versoes, alternativas, gabaritos |
| Atividade | sessoes_jogo, intervalos_atividade, tentativas |
| Progressão | eventos_xp, batalhas_finais, artefatos, jogador_artefatos |
| Revisão | avaliacoes_revisao, duvidas, metas_prova, meta_campanhas, estado_sisi |
| Restauração | restauracoes_v14 |
| Privacidade e feedback | aceites_beta, feedback_beta |
| Desafio secreto | supremo_tentativas |

Para consultar as chaves, os detalhes de integridade, as funções de comunicação e a sequência de implantação, veja a **[documentação técnica da modelagem](docs/modelagem.md)**.

## Segurança e privacidade

- A identidade é fornecida pelo Supabase Auth. O banco utiliza `auth.uid()` para restringir as operações à conta autenticada.
- RLS e privilégios explícitos limitam o acesso aos registros. Gabaritos oficiais, permissões administrativas, restaurações e avaliações ficam no esquema privado.
- Operações sensíveis são executadas por funções SQL com validações de autorização. Ocultar o botão administrativo, por si só, não é uma medida de segurança suficiente.
- Chaves compostas, identificadores de requisição e restrições únicas evitam duplicação de determinadas operações. Bloqueios transacionais e controle de versões tratam concorrência e conflitos de restauração.
- O aviso de privacidade é apresentado antes da primeira participação. São registrados dados de cadastro, utilização, respostas, progresso, aceite e avaliações, conforme o aviso. O contato de suporte é **strux.suporte@gmail.com**.
- O site público não deve incluir chaves secretas, credenciais SMTP, tokens de sessão, exportações de jogadores, migrações contendo gabaritos nem a solução do desafio secreto.

**Limites conhecidos:** o pacote original do jogo ainda contém lógica de correção e respostas no navegador. Por isso, embora os registros oficiais sejam validados no servidor, a plataforma não é um ambiente de prova segura. A integridade do pacote não impede inspeção dos recursos públicos. O responsável pelo tratamento de dados e o prazo de conservação precisam ser formalmente definidos antes da ampliação dos testes. Para eventual pesquisa científica, devem ser verificadas as exigências éticas institucionais aplicáveis.

## Publicação e manutenção

O repositório utiliza hospedagem estática gratuita via GitHub Pages. A implantação atual separa o portal do pacote de conteúdo, permitindo atualizar a maioria das funcionalidades sem reenviar os recursos pesados.

```text
strux/
├── index.html              # Portal, autenticação, carregador e integrações
├── jogo-v6-01.bin           # Parte 1 do pacote gzip
├── jogo-v6-02.bin           # Parte 2
├── jogo-v6-03.bin           # Parte 3
├── jogo-v6-04.bin           # Parte 4
├── .nojekyll               # Publicação estática
├── README.md               # Documentação pública
└── docs/
    ├── modelagem.md        # Documentação técnica do banco
    └── assets/             # Artes e diagramas da documentação
```

### Atualizar o portal

1. Confirme quais migrações são necessárias à nova versão. Execute apenas as ainda não instaladas no ambiente correto, mantendo cópia de segurança antes de mudanças estruturais.
2. Faça upload do `index.html` com esse nome exato para a raiz da branch `main`. Não renomeie nem substitua os quatro binários, a menos que a versão explicitamente altere o pacote e seus hashes.
3. Confira a implantação em **Actions** e a configuração **Settings → Pages → Deploy from a branch → main → / (root)**.
4. Teste o site publicado via HTTPS com uma conta comum e uma administrativa. Não execute o portal diretamente como `file://`.
5. Confirme o funcionamento da sincronização, das permissões e da recuperação de progresso antes de divulgar alterações aos jogadores.

Para provisionar um novo banco, utilize as migrações privadas originais, na sequência descrita na [documentação de modelagem](docs/modelagem.md). Os scripts operacionais não fazem parte da documentação pública, por conterem dados de correção e regras secretas. Não execute novamente migrações não idempotentes em uma base existente.

## Estado do projeto

**Versão identificada no código da branch `main`: V340.** O marcador de release e o título do portal foram conferidos no `index.html`. Isso não comprova a versão atualmente publicada no GitHub Pages.

**Baseline documental do banco:** migrações 001–011 e documentação histórica V15. A estrutura remota do Supabase não foi auditada nesta revisão.

| Área | Situação na documentação |
|---|---|
| Portal e pacote do jogo | Código versionado; inventário funcional completo da V340 pendente |
| Campanhas e conteúdos | Catálogo-base documentado; quantidade e distribuição atuais precisam ser conferidas |
| Cadastro, login e registro de atividade | Fluxos descritos; validação de produção não comprovada |
| Progresso, XP e conquistas | Contratos documentados na baseline; integração atual precisa ser revalidada |
| Desafio Supremo | Fluxo descrito na documentação histórica; teste real pendente |
| Painel administrativo | Recursos descritos; permissões e dados reais precisam de validação |
| Flexão, expansão e novos sistemas | Conferir implementação efetiva na V340 e distinguir código da Main de propostas em PRs |
| Segurança e privacidade | Revisão do código e do ambiente real pendente |

**Próximas etapas:** inventariar os módulos da V340; comparar a implementação com as decisões aprovadas; revisar os PRs abertos antes de qualquer integração; validar o GitHub Pages e, com acesso autorizado, os contratos e permissões do Supabase; atualizar esta documentação após cada alteração.

---

**Acesso:** [valewnatalina.github.io/strux](https://valewnatalina.github.io/strux/)  
**Suporte:** strux.suporte@gmail.com

As imagens utilizadas nesta documentação pertencem ao conjunto de artes do STRUX. Os diagramas foram elaborados a partir da estrutura SQL do projeto. Nenhuma licença de distribuição de código ou arte é declarada aqui sem autorização expressa de seus responsáveis.
