<div align="center">

# STRUX

**O conhecimento é sua arma.**

Jogo educacional narrativo para Resistência dos Materiais I e Cálculo I.

![Arte de capa do STRUX](docs/assets/capa.jpg)

[![Jogar STRUX](https://img.shields.io/badge/Jogar-STRUX-386a3a?style=for-the-badge)](https://valewnatalina.github.io/strux/)
[![Versão do portal](https://img.shields.io/badge/Portal-V340-70558f?style=for-the-badge)](#estado-atual-do-projeto)
[![Hospedagem](https://img.shields.io/badge/Hospedagem-GitHub%20Pages-24292f?style=for-the-badge)](https://pages.github.com/)

**250 questões clássicas · 63 exercícios adicionais · 90 questões de Flexão · 4 companheiros**

<sub>README revisado em 01/01/2027 · branch de publicação: <strong>main</strong></sub>

</div>

---

## Sumário

- [Visão geral](#visão-geral)
- [Objetivos educacionais](#objetivos-educacionais)
- [Universo narrativo e personagens](#universo-narrativo-e-personagens)
- [Campanhas e conteúdos](#campanhas-e-conteúdos)
- [Sistemas de aprendizagem](#sistemas-de-aprendizagem)
- [Progressão, exploração e recompensas](#progressão-exploração-e-recompensas)
- [Patas pelo Campus](#patas-pelo-campus)
- [Painel administrativo](#painel-administrativo)
- [Arquitetura e tecnologias](#arquitetura-e-tecnologias)
- [Persistência e modelagem de dados](#persistência-e-modelagem-de-dados)
- [Segurança, privacidade e limites](#segurança-privacidade-e-limites)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Publicação e manutenção](#publicação-e-manutenção)
- [Estado atual do projeto](#estado-atual-do-projeto)
- [Próximas etapas](#próximas-etapas)
- [Créditos e contato](#créditos-e-contato)

## Visão geral

O **STRUX** é um jogo educacional desenvolvido para apoiar o estudo de **Resistência dos Materiais I** e **Cálculo I**. A plataforma combina questões conceituais e numéricas, mapas, missões, personagens, batalhas, laboratórios e ferramentas de revisão em uma aventura protagonizada por Axel.

O projeto utiliza elementos de RPG e narrativa como recursos de engajamento. A aprendizagem de conceitos, a interpretação física, a consistência matemática e o rigor dimensional permanecem no centro da experiência.

O portal atual identifica a versão **V340** no próprio código-fonte. Essa identificação é o marcador de release do portal; módulos internos podem manter numerações próprias de evolução.

### Acesso

- **Jogar:** [STRUX Online](https://valewnatalina.github.io/strux/)
- **Repositório:** [valewnatalina/strux](https://github.com/valewnatalina/strux)
- **Documentação do banco:** [docs/modelagem.md](docs/modelagem.md)
- **Perfis de jogador:** [docs/perfis-jogador.md](docs/perfis-jogador.md)
- **Padrão visual:** [docs/assets-visuais.md](docs/assets-visuais.md)

O jogo é distribuído como aplicação web estática. É necessário utilizar um navegador atualizado e conexão com a internet para autenticação, carregamento dos recursos e comunicação com o Supabase.

## Objetivos educacionais

**Objetivo geral:** apoiar a aprendizagem de conteúdos de Resistência dos Materiais I e Cálculo I por meio de prática interativa, feedback, revisão e acompanhamento do desempenho.

Objetivos específicos:

- Reforçar conceitos de equilíbrio, esforços internos, tensões, deformações e propriedades geométricas.
- Exercitar interpretação de problemas, unidades, convenções de sinais e cálculos de engenharia.
- Relacionar ferramentas de Cálculo I à modelagem de problemas de engenharia.
- Oferecer prática em diferentes níveis de dificuldade.
- Ajudar o estudante a identificar conteúdos que precisam de reforço.
- Incentivar autonomia, revisão e continuidade dos estudos.
- Utilizar narrativa, mapas, desafios e colecionáveis para tornar a experiência mais envolvente.

A eficácia pedagógica do STRUX ainda deve ser avaliada por meio de estudos e testes com participantes. A existência de recursos de aprendizagem não constitui, por si só, comprovação científica de melhoria no desempenho acadêmico.

## Universo narrativo e personagens

O universo do STRUX acompanha Axel em uma jornada por regiões e estruturas que representam desafios de engenharia. Personagens, antagonistas, cenários e elementos de humor fazem parte de uma identidade visual inspirada em mangá e aventura.

### Protagonistas e mentoria

<table>
  <tr>
    <td align="center"><img src="docs/assets/characters/profiles/axel-profile.png" width="140" alt="Axel"><br><strong>Axel</strong><br><sub>Protagonista e mestre dos cortes</sub></td>
    <td align="center"><img src="docs/assets/characters/profiles/sisi-profile.png" width="140" alt="Sisi"><br><strong>Sisi</strong><br><sub>Mentora de Cálculo I</sub></td>
  </tr>
</table>

### Antagonistas

<table>
  <tr>
    <td align="center"><img src="docs/assets/villains/profiles/lorde-elastico-profile.png" width="140" alt="Lorde Elástico"><br><strong>Lorde Elástico</strong><br><sub>Carregamento axial</sub></td>
    <td align="center"><img src="docs/assets/villains/profiles/rei-torq-profile.png" width="140" alt="Rei Torq"><br><strong>Rei Torq</strong><br><sub>Torção</sub></td>
    <td align="center"><img src="docs/assets/villains/poses/boj-neutral.webp" width="140" alt="Boj"><br><strong>Boj</strong><br><sub>Flexão · arqueiro das vigas</sub></td>
  </tr>
</table>

### Perfis jogáveis · Kiavi e Rien

<table>
  <tr>
    <td align="center"><img src="docs/assets/characters/kiavi.jpg" width="140" alt="Kiavi"><br><strong>Kiavi</strong><br><sub>Chutes e teias · aventureira e festeira</sub></td>
    <td align="center"><img src="docs/assets/characters/rien.jpg" width="140" alt="Rien"><br><strong>Rien</strong><br><sub>Ondas sonoras · música, mar e artes</sub></td>
  </tr>
</table>

Os dois personagens estão disponíveis no perfil e na jornada complementar, com escolha reversível e persistência local. A identidade pode aparecer no avatar, nas cenas narrativas e em confrontos. O módulo V22 introduz poderes desbloqueáveis: nível 3 (ataque) e nível 5 (defesa), com uma ativação por partida elegível. Ataque: +3 de dano em acerto contra guardião regional vivo; defesa: reduz 5 da perda normal de 15 em erro. Não acumula com bônus de dano ou escudo integral. Não muda XP, notas, questões, gabaritos ou desbloqueios acadêmicos. Flexão e capítulos clássicos não recebem alteração de regras desses poderes.

As versões V18–V22 acrescentam presença narrativa, apresentação inicial, efeitos de acerto e erro, sons sintetizados e ambientação visual. Preferências de som, movimento e qualidade são respeitadas conforme a documentação do módulo. Testes automatizados estão disponíveis no repositório; validação visual e sonora em navegador permanece pendente.

Veja [documentação dos perfis e poderes](docs/perfis-jogador.md). Os JPEGs oficiais otimizados são prévias temporárias enquanto se recuperam as artes-mestre PNG.

### Companheiros · Patas pelo Campus

<table>
  <tr>
    <td align="center"><img src="docs/assets/companions/poses/pipoca-pose-01.webp" width="140" alt="Pipoca"><br><strong>Pipoca</strong><br><sub>Sabedoria</sub></td>
    <td align="center"><img src="docs/assets/companions/poses/sorriso-pose-01.webp" width="140" alt="Sorriso"><br><strong>Sorriso</strong><br><sub>Criatividade</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/assets/companions/poses/junior-pose-01.webp" width="140" alt="Júnior"><br><strong>Júnior</strong><br><sub>Exploração</sub></td>
    <td align="center"><img src="docs/assets/companions/poses/grandao-pose-01.webp" width="140" alt="Grandão"><br><strong>Grandão</strong><br><sub>Coragem e proteção</sub></td>
  </tr>
</table>

> A galeria preserva os quatro retratos PNG existentes e usa prévias WebP extraídas do jogo para Boj e os cães. A galeria também usa os dois JPEGs oficiais dos perfis jogáveis. O padrão final é PNG; conversão e revisão visual das prévias ainda estão pendentes. Consulte o [guia de assets](docs/assets-visuais.md) e o [inventário de personagens](docs/assets/characters-manifest.json).

### Personagens centrais

- **Axel:** protagonista da aventura. Seus equipamentos e habilidades fazem parte da identidade narrativa do jogo.
- **Sisi:** conduz o treinamento de Cálculo I e acompanha a jornada matemática.
- **Lorde Elástico:** representa os desafios relacionados ao carregamento axial.
- **Rei Torq:** representa os desafios relacionados à torção.
- **Boj:** antagonista do capítulo de Flexão. Utiliza arco e flechas para aplicar forças concentradas às vigas, conectando a narrativa ao comportamento estrutural estudado no capítulo.

### Boj e o capítulo de Flexão

Boj possui quatro poses oficiais incorporadas ao jogo: **neutro, preparação, ataque e provocação**. Sua ficha de personagem integra o arquivo narrativo do capítulo.

<table>
  <tr>
    <td align="center"><img src="docs/assets/villains/poses/boj-neutral.webp" width="115" alt="Boj: Neutro"><br><sub>Neutro</sub></td>
    <td align="center"><img src="docs/assets/villains/poses/boj-prepare.webp" width="115" alt="Boj: Preparação"><br><sub>Preparação</sub></td>
    <td align="center"><img src="docs/assets/villains/poses/boj-attack.webp" width="115" alt="Boj: Ataque"><br><sub>Ataque</sub></td>
    <td align="center"><img src="docs/assets/villains/poses/boj-taunt.webp" width="115" alt="Boj: Provocação"><br><sub>Provocação</sub></td>
  </tr>
</table>

No laboratório, cada disparo acrescenta **4 kN** à carga concentrada, até o limite didático de **40 kN**. A alteração atualiza a resposta da viga e suas representações de reações, esforço cortante, momento fletor e deformada.

As poses são utilizadas no arquivo de personagens, nas cenas narrativas e no laboratório. O personagem não é apenas decorativo: sua ação funciona como representação visual da aplicação de carga.

## Campanhas e conteúdos

O STRUX reúne quatro frentes de aprendizagem na página inicial: três capítulos de engenharia e um treinamento de apoio em Cálculo I.

### Catálogo clássico

O catálogo relacional documentado contém **250 questões**, distribuídas em **43 conteúdos**, com 250 versões iniciais, 684 alternativas e gabaritos associados.

| Frente de aprendizagem | Conteúdos | Questões clássicas | Ênfase |
|---|---:|---:|---|
| Capítulo 5 — Carregamento axial | 14 | 80 | Força normal, tensão, deformação, compatibilidade e rigidez |
| Capítulo 7 — Torção | 21 | 90 | Torque, tensão de cisalhamento, momento polar e ângulo de torção |
| Cálculo I — Treinamento com Sisi | 8 | 80 | Funções, derivadas, integrais e aplicações |
| **Total clássico** | **43** | **250** | |

### Capítulo 5 — Carregamento axial

O capítulo trabalha, entre outros, os seguintes conteúdos:

- Fundamentos de carregamento axial.
- Cortes e diagramas de força normal.
- Unidades, tensão normal e deformação específica.
- Alongamento e rigidez axial.
- Compatibilidade de deslocamentos.
- Treliças e geometria de barras.
- Integração e carregamentos variáveis.
- Efeitos térmicos, peso próprio e dimensionamento.

O capítulo possui identidade visual própria e mantém a navegação por regiões, questões, explicações e desafios.

### Capítulo 7 — Torção

O capítulo aborda:

- Fundamentos e cinemática da torção.
- Convenções de sinais e unidades.
- Cortes e diagramas de torque.
- Momento polar de inércia.
- Tensão de cisalhamento.
- Rigidez torsional e distribuição radial.
- Dimensionamento de eixos maciços e tubulares.
- Ângulo de torção.
- Eixos compostos, compatibilidade e seções variáveis.
- Torque distribuído e situações de prova.

### Cálculo I — Treinamento com Sisi

O treinamento de apoio contempla:

- Funções.
- Derivadas.
- Integrais definidas e indefinidas.
- Regras de integração.
- Área sob curvas.
- Máximos e mínimos.
- Condições iniciais.

Cálculo I é apresentado como apoio à jornada de engenharia, sem substituir o estudo dos capítulos de Resistência dos Materiais.

### Capítulo complementar — Flexão

O capítulo de Flexão está implementado no cliente e possui **12 regiões e 90 questões próprias**. A campanha inclui:

- Navegação por mapa e progressão por regiões.
- Conteúdo organizado em fundamentos, aplicações, esforços, tensões, curvatura e estruturas compostas.
- Questões com respostas numéricas e alternativas.
- Revisão e indicadores próprios de desempenho.
- Cenas narrativas e ficha do antagonista Boj.
- Laboratório interativo de vigas.

O laboratório utiliza relações de mecânica dos materiais compatíveis com o modelo de **Euler–Bernoulli** para vigas esbeltas. Permite explorar vão, posição e intensidade das cargas, geometria, material e condições de apoio. A visualização da deformada é didática e pode ser amplificada para facilitar a observação.

Os resultados do laboratório são modelos educacionais idealizados. Não substituem análise estrutural profissional, dimensionamento normativo ou validação de projetos reais.

### Exercícios adicionais

Além do catálogo clássico e do capítulo de Flexão, o portal disponibiliza **63 exercícios adicionais**, organizados por disciplina e nível de dificuldade. A interface de estudo reúne esses exercícios com o capítulo de Flexão na área identificada como **Expansão e Flexão · 153**.

Os exercícios adicionais não devem ser confundidos com as 250 questões clássicas persistidas no catálogo relacional.

## Sistemas de aprendizagem

### Prática adaptativa

O treinamento adaptativo seleciona questões considerando o histórico de respostas, o nível de dificuldade, a variedade de conteúdos e as habilidades com menor evidência de domínio.

- Quatro níveis: fundamentos, aplicação, avançado e integração.
- Sessões de até oito questões.
- Priorização de conteúdos com erros recorrentes ou pouca evidência de prática.
- Seleção que pode ajustar a dificuldade após uma resposta incorreta.
- Relatório de desempenho ao final da sessão.

O algoritmo utiliza evidências de tentativas registradas. Um acerto isolado não é tratado como comprovação definitiva de domínio.

### Atlas do conhecimento

O **Atlas do conhecimento** reúne indicadores acadêmicos e recomendações de estudo. A interface separa:

- Campanhas clássicas — 250 questões.
- Expansão e Flexão — 153 questões.

É possível filtrar por conteúdo e período, incluindo histórico completo, últimos 7 dias e últimos 30 dias. Os indicadores incluem tentativas, acertos, taxa de acerto, habilidades e conteúdos que merecem reforço.

O Atlas também mantém um histórico local de confirmações de respostas clássicas, limitado a até 2.000 registros por conta neste navegador.

### Revisão inteligente e caminhos de estudo

O sistema organiza prioridades a partir das questões respondidas e dos erros registrados. As sugestões relacionam a questão ao conteúdo correspondente e podem direcionar o jogador para:

- Revisar o conceito.
- Consultar fórmulas e glossário.
- Abrir uma demonstração ou laboratório.
- Realizar treinamento complementar.
- Retomar conteúdos com dificuldade.

As recomendações são orientações de estudo derivadas do histórico disponível, não diagnósticos automáticos de aprendizagem.

### Eri e dicas graduais

O sistema de dicas oferece apoio em etapas. Os níveis de dica podem ser associados à questão e à tentativa respondida, permitindo registrar o uso de ajuda durante a atividade.

### Biblioteca técnica

A biblioteca reúne recursos complementares, organizados por disciplina:

- Fórmulas.
- Glossário.
- Baralho de conceitos.
- Demonstrações e simulações.
- Laboratórios de apoio.

Esses recursos complementam as questões e as resoluções. Não substituem o conteúdo acadêmico de referência.

### Representação matemática e diagramas

A apresentação matemática utiliza um parser interno que gera estruturas MathML para expressões reconhecidas, preservando o texto original da questão. Diagramas técnicos mantêm eixos, sinais, legendas e geometria relevantes para a interpretação.

A precisão científica deve prevalecer sobre efeitos visuais. Nenhuma animação ou ilustração deve alterar o significado físico de uma questão.

## Progressão, exploração e recompensas

O STRUX combina progressão acadêmica e elementos de jogo.

- **XP:** eventos de experiência associados às tentativas e às regras de progressão.
- **Níveis e combos:** feedback de desempenho durante as atividades.
- **Batalhas:** confrontos vinculados à conclusão de etapas e campanhas.
- **Artefatos:** equipamentos, relíquias, cartas, habilidades e colecionáveis.
- **Museu de engenharia:** acervo de itens e lembranças conquistadas.
- **Missões:** objetivos de exploração e acompanhamento da jornada.
- **Revisões:** classificação do entendimento e registro de dúvidas.
- **Metas de prova:** planejamento de conteúdos a estudar.

O catálogo relacional documentado registra 59 artefatos. Recursos adicionais da jornada, como moedas, companheiros e missões, possuem armazenamento local no navegador e não devem ser confundidos com registros acadêmicos persistidos no Supabase.

### Crônicas da Torre e Convergência

As Crônicas ampliam o universo narrativo por meio de cenas, personagens e registros de exploração. A jornada inclui uma provação de cinco fases associada às Crônicas da Convergência, utilizada como etapa adicional de acesso ao Desafio Supremo quando habilitada pela configuração do servidor.

A Convergência funciona como percurso narrativo e desafio complementar; não substitui os capítulos acadêmicos principais.

### Desafio Supremo

O Desafio Supremo é um desafio secreto ligado à sala de Axel e ao desbloqueio de um colecionável permanente.

- A tentativa é validada pelo servidor.
- O sistema registra o resultado e a quantidade de tentativas, sem armazenar o texto digitado como solução.
- O colecionável é permanente.
- A recompensa é exclusivamente narrativa e visual: não concede XP, atributos, habilidades ou vantagem acadêmica.
- A solução e as pistas específicas não são publicadas nesta documentação.

## Patas pelo Campus

**Patas pelo Campus** incorpora ao universo do STRUX quatro companheiros inspirados nos cães presentes no ambiente universitário.

| Companheiro | Característica narrativa | Valor associado |
|---|---|---|
| Pipoca | A sábia | Sabedoria |
| Sorriso | O trapaceiro | Criatividade |
| Júnior | O coração do grupo | Perseverança |
| Grandão | O protetor | Coragem |

O sistema inclui exploração, pistas, resgate, diálogos, perguntas, níveis de amizade e cenas narrativas. A progressão dos companheiros é complementar à aprendizagem acadêmica e não altera a correção das questões clássicas.

### Experimento de equilíbrio

O módulo também apresenta um laboratório livre no qual o jogador pode explorar o equilíbrio de uma viga biapoiada idealizada. Os controles permitem variar:

- Massa representada pela carga.
- Vão da viga.
- Posição da carga.
- Exibição dos vetores.

O experimento utiliza \(g = 9{,}81\ \text{m/s}^2\) e apresenta a distribuição das reações de apoio. Trata-se de uma simulação didática simplificada, sem peso próprio da viga.

**Persistência:** o progresso dos companheiros e os recursos adicionais dessa jornada são mantidos no navegador. O aviso de privacidade informa que esses recursos não são enviados ao servidor.

## Painel administrativo

O painel administrativo utiliza a autenticação do portal e só é disponibilizado quando o servidor confirma a permissão da conta. A autorização é verificada nas operações administrativas; ocultar um botão na interface não é considerado controle de segurança.

Entre os recursos previstos no código estão:

| Área | Informações e recursos |
|---|---|
| Visão geral | Jogadores, sessões, tempo estimado de atividade, tentativas e desempenho |
| Jogadores | Relatórios individuais, progresso e histórico de utilização |
| Avaliações | Notas de satisfação, clareza, utilidade e estabilidade, além de comentários |
| Consultas acadêmicas | Indicadores de questões, revisões e recursos de apoio |
| Exportação | Arquivos CSV para análise autorizada |

O tempo de atividade é uma estimativa baseada em visibilidade, foco e interação recente com a página. Não representa uma medida de atenção, concentração ou tempo efetivo de estudo.

O painel depende da configuração correta das funções RPC e das permissões no Supabase. Sua presença no código não substitui testes com contas comuns e administrativas no ambiente real.

## Arquitetura e tecnologias

![Diagrama da arquitetura do STRUX](docs/assets/arquitetura.svg)

O STRUX utiliza uma arquitetura web estática integrada a serviços gerenciados. O portal coordena autenticação, carregamento do jogo, persistência e acesso administrativo.

| Camada | Tecnologia | Responsabilidade |
|---|---|---|
| Portal | HTML5, CSS3 e JavaScript | Autenticação, carregador, navegação e integração |
| Jogo | HTML, CSS e JavaScript carregados em iframe | Campanhas, mapas, questões, narrativa e laboratórios |
| Distribuição | GitHub Pages | Hospedagem do portal e dos recursos públicos |
| Autenticação | Supabase Auth | Cadastro, confirmação, login e recuperação de senha |
| API | Supabase JS v2, PostgREST e RPC | Comunicação autenticada com o backend |
| Persistência | PostgreSQL / Supabase | Catálogo, tentativas, sessões, XP, revisões e feedback |
| Segurança | RLS, restrições, funções SQL e esquemas privados | Isolamento de dados e autorização |
| Matemática | Parser interno e MathML | Apresentação de expressões matemáticas |
| Diagramas | SVG e recursos gráficos incorporados | Representação de estruturas e fenômenos físicos |

### Fluxo de execução

1. O navegador abre o portal hospedado no GitHub Pages.
2. O jogador cria uma conta ou autentica-se pelo Supabase Auth.
3. Antes da primeira participação, o portal apresenta o aviso de privacidade e solicita o aceite.
4. O carregador obtém as quatro partes do pacote do jogo e confere tamanho e hash SHA-256.
5. Em paralelo, o portal consulta o ponto de restauração autorizado da conta.
6. O jogo só é iniciado quando os recursos e a recuperação necessária são concluídos.
7. O conteúdo é apresentado em iframe, com uma ponte controlada para comunicação com o portal.
8. Respostas, atividade e operações acadêmicas são encaminhadas ao backend por funções e endpoints autorizados.

### Distribuição dos recursos do jogo

O pacote principal é dividido em quatro arquivos binários:

- jogo-v6-01.bin
- jogo-v6-02.bin
- jogo-v6-03.bin
- jogo-v6-04.bin

O portal confere o tamanho e o hash SHA-256 de cada parte antes de utilizá-la. Há uma origem alternativa de download no próprio repositório para recuperação de falhas de entrega.

O carregamento é feito sob demanda, após autenticação e aceite de privacidade. Os arquivos binários são recursos públicos do jogo; não devem conter credenciais, chaves secretas ou dados privados de jogadores.

### Separação de responsabilidades

- O portal controla identidade, sessão, aceite, carregamento, sincronização e autorização administrativa.
- O jogo controla a apresentação das campanhas e as interações do jogador.
- O backend valida operações persistidas, permissões e regras de gravação.
- O navegador mantém estados locais necessários à continuidade e às funcionalidades explicitamente locais.
- O painel administrativo utiliza uma interface isolada e uma lista limitada de operações RPC permitidas.

## Persistência e modelagem de dados

O STRUX utiliza o Supabase para autenticação e persistência de dados acadêmicos. O modelo relacional documentado está organizado por domínios:

- Identidade e perfis.
- Campanhas, conteúdos, questões, versões e alternativas.
- Sessões, atividade e tentativas.
- XP, batalhas e artefatos.
- Revisões, dúvidas, metas de prova e estado de Sisi.
- Aceites de privacidade e feedback.
- Restauração de progresso.
- Tentativas do Desafio Supremo.

### Registros no servidor

Entre as operações que utilizam o backend estão:

- Abertura e encerramento de sessões.
- Registro de atividade.
- Registro de tentativas de questões clássicas.
- Validação de respostas e eventos de XP.
- Conclusão de batalhas.
- Revisões e dúvidas associadas às tentativas.
- Metas de prova.
- Aceite e feedback da beta.
- Consulta administrativa.
- Consulta e tentativa do Desafio Supremo.
- Leitura e gravação do ponto de restauração.

A fila local de respostas permite manter operações pendentes durante falhas temporárias de rede e reenviá-las posteriormente. O portal sinaliza registros pendentes e alerta o jogador antes de encerrar uma sessão quando ainda existem operações não confirmadas.

### Restauração e sincronização

O ponto de restauração utiliza um estado JSONB versionado e uma lista explícita de chaves permitidas. A gravação verifica a versão esperada, detecta conflitos e preserva uma cópia local antes de uma substituição confirmada pelo jogador.

Essa sincronização não significa que todos os recursos do jogo sejam enviados à nuvem. O aviso de privacidade identifica como locais, entre outros, moedas, companheiros, missões e novos desafios da jornada complementar.

### Documentação do esquema

A documentação disponível em [docs/modelagem.md](docs/modelagem.md) descreve as migrações 001–011 e registra uma base de 24 tabelas próprias do STRUX — 18 no esquema public e 6 em strux_private — sem contar auth.users, gerenciada pelo Supabase.

**Ressalva de rastreabilidade:** o portal atual também contém chamadas para a função strux_eri_registrar, que não aparece na lista de contratos RPC da documentação de modelagem consultada. Portanto, a contagem de tabelas e a sequência de migrações documentadas devem ser tratadas como uma referência de esquema disponível, não como inventário confirmado de todo o banco atualmente implantado. A documentação do banco precisa ser reconciliada com as migrações e funções efetivamente instaladas antes de uma auditoria ou implantação nova.

A modelagem relacional procura seguir princípios de normalização até a terceira forma normal. O estado JSONB de restauração e alguns estados derivados são escolhas deliberadas de compatibilidade e desempenho, não uma afirmação de que todo o armazenamento seja estritamente normalizado.

### Diagramas do banco

![DER de identidade, catálogo e tentativas](docs/assets/der-catalogo.svg)

![DER de progressão e conquistas](docs/assets/der-progressao.svg)

![DER de revisões, metas e Sisi](docs/assets/der-revisao.svg)

![DER de restauração, privacidade e desafio](docs/assets/der-privacidade.svg)

## Segurança, privacidade e limites

A beta possui um aviso de privacidade apresentado antes da participação. Segundo o aviso atualmente incorporado ao portal:

- A participação nos testes é voluntária, destinada a maiores de 18 anos e não interfere em notas acadêmicas.
- O cadastro utiliza e-mail, nome ou apelido e código da conta.
- Durante o jogo podem ser registrados sessões, minutos estimados, questões, respostas, acertos, erros, dicas, tempo de resolução, XP, conquistas, revisões, dúvidas, metas, progresso e tentativas do Desafio Supremo.
- Administradores autorizados podem consultar e exportar relatórios.
- O GitHub Pages hospeda o código e os recursos públicos, não os registros individuais dos jogadores.
- O contato indicado para solicitações sobre dados é strux.suporte@gmail.com.

O aviso informa que ainda não há prazo fixo de exclusão automática. A equipe deve revisar a necessidade de conservação ao encerrar o piloto e formalizar as responsabilidades de tratamento de dados antes de ampliar os testes.

### Controles técnicos

- A autenticação é gerenciada pelo Supabase Auth.
- Operações de negócio verificam a identidade autenticada.
- RLS, restrições relacionais e funções SQL limitam o acesso aos registros.
- Dados sensíveis, como gabaritos e permissões administrativas, não devem ser expostos em recursos públicos.
- Operações administrativas verificam a permissão no servidor.
- O portal não deve conter chave de serviço, senha SMTP, tokens privados ou credenciais administrativas.
- O código do Desafio Supremo não deve ser publicado junto com seus recursos públicos.

### Limites conhecidos

O STRUX é uma ferramenta educacional em beta, não um ambiente de prova segura ou de fiscalização acadêmica.

Embora o backend valide registros persistidos, o código do cliente e os recursos públicos podem ser inspecionados. A lógica de interação e parte da correção visual ocorrem no navegador. Por esse motivo, o jogo não deve ser utilizado como sistema antifraude ou como plataforma de avaliação de alto risco.

O aceite da beta não autoriza, por si só, pesquisa científica, publicação de dados identificáveis ou uso dos registros fora das finalidades descritas no aviso. Estudos com participantes devem observar as exigências éticas institucionais aplicáveis.

## Estrutura do repositório

A estrutura pública observada é compacta e centrada no portal estático:

~~~text
strux/
├── index.html                 # Portal, autenticação, carregador e integrações
├── jogo-v6-01.bin             # Parte 1 do pacote do jogo
├── jogo-v6-02.bin             # Parte 2 do pacote do jogo
├── jogo-v6-03.bin             # Parte 3 do pacote do jogo
├── jogo-v6-04.bin             # Parte 4 do pacote do jogo
├── .nojekyll                  # Publicação estática no GitHub Pages
├── README.md                  # Visão geral e documentação pública
├── tools/prepare_profiles.py  # Conversão local para PNG
├── scripts/                   # Testes de regressão dos perfis
├── .github/workflows/         # Validação automatizada dos perfis
└── docs/
    ├── modelagem.md           # Referência técnica do modelo de dados
    ├── perfis-jogador.md       # Identidade e poderes dos perfis
    ├── assets-visuais.md      # Padrão e processo de revisão de artes
    └── assets/
        ├── characters-manifest.json
        ├── characters/profiles/
        ├── villains/profiles/
        ├── villains/poses/
        ├── companions/poses/
        ├── capa.jpg
        ├── axel.png
        ├── sisi.png
        ├── lorde-elastico.png
        ├── rei-torq.png
        ├── sword.png
        ├── sandal.png
        ├── arquitetura.svg
        └── diagramas DER
~~~

O repositório não apresenta um manifesto package.json ou uma etapa de build Node na raiz. A publicação atual entrega o portal estático diretamente pelo GitHub Pages. O código do portal e suas integrações estão concentrados em index.html; os recursos do jogo são distribuídos nos quatro arquivos binários.

As migrações SQL operacionais e dados privados de correção devem permanecer no armazenamento privado da equipe, não no repositório público.

## Publicação e manutenção

### Configuração do GitHub Pages

A publicação atual utiliza:

- Repositório: valewnatalina/strux.
- Branch: main.
- Diretório: / (root).
- Arquivo de entrada: index.html.
- Arquivo de configuração estática: .nojekyll.

Endereço publicado: [https://valewnatalina.github.io/strux/](https://valewnatalina.github.io/strux/).

### Atualizar o portal

1. Identifique os arquivos realmente afetados pela alteração.
2. Faça cópia de segurança e confirme a branch de destino.
3. Se houver alteração do pacote do jogo, atualize os arquivos binários correspondentes e os tamanhos e hashes SHA-256 declarados no carregador.
4. Se houver mudança de banco, confira o schema instalado e aplique somente as migrações necessárias, na ordem correta e em ambiente apropriado.
5. Não publique gabaritos privados, solução do Desafio Supremo, tokens ou chaves privilegiadas.
6. Envie o index.html e os recursos alterados para a branch main.
7. Acompanhe a implantação em Actions e confirme o estado de Settings → Pages.
8. Teste o endereço publicado por HTTPS. Não valide o portal abrindo o arquivo como file://.
9. Confirme login, aceite, carregamento dos binários, integridade dos recursos, restauração e operações de resposta.
10. Teste com uma conta comum e uma conta administrativa antes de divulgar a atualização.

### Verificações após uma atualização

- Cadastro, confirmação de e-mail, login e recuperação de senha.
- Aceite de privacidade antes da participação.
- Carregamento das quatro partes do pacote e conferência SHA-256.
- Acesso às quatro frentes de aprendizagem.
- Navegação dos mapas e centralização das regiões.
- Questões, alternativas, respostas numéricas e resoluções.
- Renderização matemática e legibilidade dos diagramas.
- Laboratório de Flexão e comportamento de Boj.
- Revisão, Atlas, treinamento adaptativo e biblioteca técnica.
- Registro e reenvio de respostas pendentes.
- Restauração de progresso e tratamento de conflitos.
- Atividade, XP, batalhas e conquistas.
- Permissões administrativas e exportação.
- Recursos locais de Patas pelo Campus.
- Desafio Supremo e recuperação do colecionável.
- Responsividade, acessibilidade e preferência por movimento reduzido.
- Falhas de rede, desempenho e erros de execução.

Nenhum teste deve ser declarado como executado sem ter sido realizado. A documentação descreve o código observado; não certifica automaticamente o ambiente de produção.

## Estado atual do projeto

**Versão do portal identificada no código: V340.**

A tabela distingue a presença de implementação no código da necessidade de validação no ambiente real.

| Área | Estado observado | Validação necessária |
|---|---|---|
| Portal, cadastro, login e recuperação | Implementados no código | Testar fluxos reais de autenticação |
| Aceite de privacidade | Implementado | Conferir gravação e bloqueio antes do aceite |
| Carregador e integridade SHA-256 | Implementados | Testar downloads e origem alternativa |
| Catálogo clássico de 250 questões | Integrado ao Supabase | Conferir catálogo e gabaritos no banco implantado |
| Carregamento axial e torção | Integrados ao pacote do jogo | Testes funcionais e regressivos |
| Cálculo I com Sisi | Integrado ao pacote do jogo | Testes funcionais e matemáticos |
| Flexão, 12 regiões e 90 questões | Implementados no cliente | Testar questões, mapas e laboratório |
| Antagonista Boj | Quatro poses e integração ao laboratório | Conferir animação e atualização da carga |
| Kiavi e Rien (módulo V22) | Perfis, narrativa, efeitos audiovisuais e poderes desbloqueáveis | Testar interface, áudio, regras e persistência local |
| Exercícios adicionais e treinamento adaptativo | Implementados no cliente | Validar seleção e estatísticas com históricos reais |
| Atlas e revisão inteligente | Implementados no cliente | Conferir consistência dos registros e filtros |
| Biblioteca técnica e MathML | Implementadas no cliente | Testar expressões e dispositivos diferentes |
| Sincronização e restauração do progresso | Implementadas no portal | Testar conflitos, falhas e troca de dispositivo |
| Registro de tentativas e atividade | Integrado a RPCs | Testar persistência, idempotência e rede instável |
| Painel administrativo | Implementado no portal | Testar permissões e consultas no Supabase |
| Patas pelo Campus | Quatro companheiros e recursos locais | Testar persistência no navegador e experiência móvel |
| Desafio Supremo | Interface e chamadas de validação no servidor | Conferir funções, configuração e fluxo real |
| Privacidade e conservação de dados | Aviso incorporado ao portal | Formalizar prazos e responsabilidades |
| Documentação do modelo de dados | Referência 001–011 disponível | Reconciliar funções Eri e schema atualmente implantado |

### Divergências e pontos de atenção identificados

1. **Versão:** o README original indicava V16 Beta, e a atualização paralela dos perfis identifica V22 Beta. O portal atual continua declarando V340; V22 identifica a evolução dos perfis, não substitui o marcador do portal.
2. **Sincronização:** o portal atual possui rotinas de registro de respostas, restauração e gravação em nuvem. Existe, porém, um comentário antigo no próprio index.html que ainda afirma que essas rotinas não estão habilitadas. O comentário precisa ser reconciliado em uma alteração específica do código.
3. **Modelagem:** docs/modelagem.md documenta as migrações 001–011, mas não lista a chamada RPC de Eri presente no portal atual. O inventário completo do banco depende da conferência das migrações efetivamente instaladas.
4. **Dados locais:** moedas, companheiros, missões e outros recursos complementares não são sincronizados como se fossem parte do histórico acadêmico do servidor.
5. **Validação:** o estado descrito neste README foi confrontado com os arquivos públicos do repositório. Não foi realizada auditoria ao vivo no Supabase nem teste de ponta a ponta na publicação durante esta revisão.

## Próximas etapas

Prioridade visual: recuperar as artes-mestre de Kiavi e Rien, concluir PNGs e revisar a galeria, além de capturar telas reais de mapas e laboratórios.

1. Reconciliar a documentação de modelagem com todas as funções RPC atualmente utilizadas, especialmente as relacionadas a Eri.
2. Consolidar uma documentação de continuidade no repositório, com estado atual, preferências aprovadas, decisões técnicas, histórico de alterações e passagem de sessão.
3. Executar uma bateria de testes com contas distintas, incluindo conta comum e administrativa.
4. Verificar restauração, conflitos, reenvio de respostas e sincronização em condições reais de rede.
5. Testar Flexão, Boj, mapas, diagramas e laboratórios em diferentes resoluções e dispositivos.
6. Validar a consistência matemática e dimensional das questões, alternativas, respostas e resoluções.
7. Revisar as regras de privacidade, conservação e atendimento aos titulares antes de ampliar a participação.
8. Realizar avaliação pedagógica estruturada, separando resultados observados de hipóteses sobre aprendizagem.

## Créditos e contato

- **Acesso ao jogo:** [valewnatalina.github.io/strux](https://valewnatalina.github.io/strux/)
- **Repositório:** [github.com/valewnatalina/strux](https://github.com/valewnatalina/strux)
- **Suporte:** strux.suporte@gmail.com

As artes e os recursos visuais pertencem ao conjunto de materiais do STRUX. Os diagramas técnicos foram elaborados a partir da documentação de modelagem disponível. Este repositório não declara uma licença de redistribuição de código ou arte sem autorização expressa de seus responsáveis.
