# STRUX — Memória mestre do projeto

> Documento de continuidade do projeto. Snapshot inicial consolidado em 01/01/2027 a partir das decisões registradas nos chats Jogo 1, Jogo 2 e Jogo 3, do repositório e da documentação existente. Atualizar sempre que uma decisão for aprovada ou uma funcionalidade mudar.

## 1. Identidade do produto

**Nome:** STRUX  
**Slogan:** O conhecimento é sua arma.  
**Tipo:** jogo educacional de aventura/RPG para apoiar o estudo de Resistência dos Materiais I e Cálculo I.  
**Protagonista:** Axel, o mestre dos cortes.  
**Princípio pedagógico:** a narrativa e as mecânicas devem aumentar o engajamento sem substituir a precisão acadêmica. O conteúdo técnico é o centro da experiência.

O jogo deve ser percebido como um produto educacional coeso, não como um conjunto de telas ou minijogos desconectados.

## 2. Direção visual aprovada

- Linguagem visual inspirada em mangá, preservada como identidade transversal do jogo.
- Alterar personagens, cenários, expressões, poses e elementos narrativos sem descaracterizar o estilo visual estabelecido.
- Interface moderna, organizada, interativa e visualmente refinada.
- Hierarquia clara: reduzir excesso de texto, informação repetida e elementos concorrentes.
- Ilustrações de questões devem ser compreensíveis, tecnicamente coerentes e visualmente bem acabadas.
- Mapas devem ter composição centralizada, escala e alinhamento consistentes, boa legibilidade e interação útil. Evitar mapas com aparência vetorial rudimentar.
- Símbolos próprios dos capítulos devem ser preservados na página inicial.
- Elementos fora do conteúdo interno dos capítulos devem respeitar a paleta correspondente a cada capítulo.
- Não adicionar efeitos, animações ou ornamentos sem função narrativa, didática ou de usabilidade.
- Responsividade, acessibilidade, contraste e desempenho são requisitos, não acabamentos opcionais.

## 3. Capítulos e identidade temática

### Carregamento axial
- Capítulo existente e referência de consistência estrutural.
- Personagem associado: Lorde Elástico.
- Preservar a identidade e o símbolo já definidos no jogo.

### Torção
- Capítulo existente.
- Personagem associado: Rei Torq.
- Cor temática registrada: roxo.
- O layout serve como referência estrutural junto ao capítulo de Carga Axial.

### Flexão
- Novo capítulo em desenvolvimento.
- Cor temática registrada: vermelho, sobretudo nos elementos externos ao conteúdo interno.
- Símbolo provisório na página inicial: letra **M**.
- Layout interno deve seguir o padrão de Carga Axial e Torque, sem criar uma linguagem de interface incompatível.
- Vilão: **Boj**. Personagem utiliza uma flecha para aplicar força às vigas, provocando o movimento de flexão. Sua função narrativa deve ser visualmente legível e conectada à mecânica física representada.
- A representação das vigas, apoios, cargas, cortante, momento e deformada deve respeitar o modelo físico da questão. Não confundir a forma deformada com a geometria indeformada.

### Cálculo I
- Campanha conduzida por Sisi.
- Preservar sua identidade e a relação com o conteúdo matemático.

## 4. Personagens e universo

- **Axel:** protagonista e orientador da aventura; mestre dos cortes.
- **Sisi:** personagem associada a Cálculo I.
- **Lorde Elástico:** antagonista/representação do carregamento axial.
- **Rei Torq:** antagonista/representação da torção.
- **Boj:** vilão da Flexão, utiliza uma flecha para aplicar força nas vigas.

Novos personagens, animais ou referências da realidade universitária são elementos adicionais: não devem substituir os personagens centrais nem desviar o foco pedagógico.

## 5. Decisões de experiência e navegação

- A página inicial deve manter os símbolos próprios dos capítulos.
- A navegação entre questão, capítulo e página inicial deve ser previsível.
- Ao retornar à Home, o jogador deve chegar à página inicial; não reabrir automaticamente uma questão anterior. O jogador decide se deseja continuar.
- O botão de revisão deve aparecer no contexto do capítulo, não de forma repetitiva na Home.
- Conteúdo de revisão e questões que não devem ser perdidas devem ser distribuídos nos capítulos correspondentes quando forem de fato pertinentes ao conteúdo já estudado.
- Evitar uma área paralela de revisão que acumule informação sem necessidade.
- A apresentação de recompensas e regiões deve ser concisa, visual e compreensível.
- Desafios devem ser difíceis por domínio do conteúdo, raciocínio e execução, não por instruções confusas.
- O desafio de conquista do avião deve ser exigente, sem dicas explícitas, conforme decisão registrada.
- Não reintroduzir botões, rótulos ou telas que já foram explicitamente retirados sem uma justificativa e aprovação novas.

## 6. Regras de conteúdo acadêmico

- Toda questão precisa estar associada a um conteúdo e capítulo corretos.
- Enunciados, dados, unidades, sinais, diagramas, alternativas, gabaritos e explicações devem ser coerentes entre si.
- Imagens devem esclarecer a questão, nunca introduzir ambiguidades.
- Verificar equilíbrio estático, vínculos, convenção de sinais, relações diferenciais e compatibilidade quando aplicáveis.
- Testes automatizados ajudam a detectar regressões, mas não substituem revisão acadêmica independente.
- Nunca alterar uma resposta correta ou fórmula apenas para facilitar a mecânica do jogo.
- Questões não devem ser removidas ou redistribuídas sem preservar rastreabilidade e histórico.

## 7. Arquitetura e repositório

**Repositório:** https://github.com/valewnatalina/strux  
**Publicação configurada:** GitHub Pages, endereço https://valewnatalina.github.io/strux/  
**Portal:** `index.html`  
**Pacote:** quatro arquivos binários `jogo-v6-01.bin` a `jogo-v6-04.bin`  
**Banco e autenticação descritos historicamente:** Supabase Auth e PostgreSQL/RPC.

### Snapshot de 01/01/2027
- Branch `main` protegida.
- `index.html` na Main contém `strux-release="340.0"` e título V340.
- O marcador do HTML é evidência da versão identificada no código consultado, não prova da versão efetivamente publicada.
- README e modelagem na Main ainda estavam marcados como V15 antes deste trabalho documental.
- O catálogo de 250 questões, 43 conteúdos, três campanhas e 59 itens pertence à documentação da baseline histórica e não deve ser automaticamente atribuído à totalidade da V340.
- A documentação da modelagem cobre migrações 001–011 e não é uma auditoria do banco Supabase remoto.
- Não havia GitHub Release formal cadastrada no snapshot consultado.

### Fluxo de desenvolvimento
1. Inspecionar o estado atual da Main e os PRs abertos.
2. Criar branch de trabalho específica.
3. Implementar uma alteração de escopo delimitado.
4. Executar testes adequados ao escopo e registrar limitações.
5. Atualizar documentação e changelog.
6. Abrir PR para revisão.
7. Não fazer merge nem deploy sem autorização e verificações necessárias.

Nunca substituir arquivos binários do jogo quando a alteração for apenas no portal/documentação. Não sobrescrever a Main diretamente nem contornar proteção de branch.

## 8. Segurança, privacidade e dados

- Nunca publicar chaves secretas, tokens, credenciais, dumps de jogadores, gabaritos privados ou solução do Desafio Supremo.
- A documentação pública deve distinguir código presente, teste simulado, teste integrado e validação de produção.
- Não afirmar que RLS, autenticação, cadastro ou persistência estão corretos em produção sem evidência do ambiente real.
- A modelagem histórica não deve ser tratada como autorização para reaplicar migrações.
- Dados de jogadores devem ser tratados com minimização, controle de acesso e finalidade clara.

## 9. Processo de documentação

Toda alteração aprovada deve atualizar, quando aplicável:
- este documento, se afetar identidade, arquitetura ou regra duradoura;
- `DECISOES_E_BACKLOG.md`, se criar, alterar ou encerrar uma decisão ou pendência;
- `CHANGELOG.md`, com data, escopo, arquivos e evidência de teste;
- documentação técnica específica do módulo;
- README, se mudar a apresentação pública, requisitos ou estado do projeto.

Registrar separadamente: **proposto**, **aprovado**, **implementado**, **testado**, **integrado** e **publicado**. Não usar esses estados como sinônimos.

## 10. Regra de continuidade

Antes de responder a um novo pedido de desenvolvimento, ler esta memória, as decisões/backlog e o changelog; conferir o código atual e os PRs relacionados. Em caso de conflito, prevalecem o código efetivo para descrever o que existe e as decisões aprovadas para definir o que deve existir. Uma proposta antiga não supera uma decisão posterior explícita.
