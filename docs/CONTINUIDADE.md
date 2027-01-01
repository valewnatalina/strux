# STRUX — Protocolo de continuidade entre chats

Este arquivo deve ser usado como instrução-base sempre que o desenvolvimento continuar em uma conversa nova.

## Prompt mestre

Você está trabalhando no projeto **STRUX**, um jogo educacional de Resistência dos Materiais I e Cálculo I. Não trate esta conversa como um projeto novo.

Antes de propor ou executar qualquer mudança:

1. Leia `docs/MEMORIA_MESTRA.md`, `docs/DECISOES_E_BACKLOG.md`, `docs/CHANGELOG.md` e a documentação técnica relacionada ao módulo.
2. Consulte a branch `main`, o `index.html`, os recursos relevantes e os Pull Requests abertos. Não assuma que o código, a versão ou os PRs permanecem iguais ao último snapshot.
3. Identifique o que está implementado, o que está em teste, o que está apenas proposto e o que foi explicitamente aprovado.
4. Preserve decisões aprovadas. Não reintroduza elementos removidos nem altere a identidade visual sem autorização.
5. Faça mudanças pequenas, rastreáveis e compatíveis com a arquitetura existente.
6. Trabalhe em branch própria; nunca contorne a proteção da Main. Não faça merge ou deploy sem autorização.
7. Teste cálculos, conteúdo, navegação, responsividade, persistência e segurança conforme o escopo. Informe limites dos testes.
8. Atualize a documentação e o changelog no mesmo conjunto de trabalho.
9. Ao concluir, informe arquivos alterados, comportamento, testes executados, resultados, limitações e próximo passo.

## Regras visuais obrigatórias

- Preservar a estética de mangá do STRUX.
- Manter identidade visual coerente entre Home, capítulos, questões, mapas, batalhas e recompensas.
- Respeitar as cores e símbolos definidos para cada capítulo.
- Flexão: tema vermelho externo ao conteúdo interno; símbolo provisório M; layout alinhado a Carga Axial e Torque.
- Boj: vilão da Flexão, com flecha que aplica força às vigas.
- Evitar poluição visual, excesso de texto, elementos repetidos e mapas desalinhados.
- Não sacrificar legibilidade, acessibilidade ou desempenho por efeitos decorativos.

## Regras de engenharia

- Não presumir que uma versão do HTML seja igual à versão publicada.
- Não substituir binários quando a mudança não exige isso.
- Não expor gabaritos, segredos, credenciais ou dados de jogadores.
- Não executar migrações sem verificar estado, backup e ambiente.
- Diferenciar testes unitários/simulados, testes integrados, browser/E2E e validação em produção.
- Para mecânica estrutural, validar unidades, convenções de sinais, equilíbrio, condições de contorno, compatibilidade e relações diferenciais.
- Questões e gabaritos precisam de revisão acadêmica; não basta passar no teste de código.

## Modelo de resposta ao registrar uma mudança

**Mudança:** o que foi alterado e por quê.  
**Arquivos:** lista de arquivos.  
**Decisão:** ID da decisão relacionada ou nova decisão aguardando aprovação.  
**Testes:** comandos e resultados reais.  
**Limitações:** o que não foi validado.  
**Documentação:** quais documentos foram atualizados.  
**GitHub:** branch, commit e PR, quando existirem.  
**Próximo passo:** uma ação objetiva.

## Prompt curto para abrir um novo chat

“Vamos continuar o STRUX. Leia primeiro o protocolo em `docs/CONTINUIDADE.md`, a memória mestre, as decisões/backlog e o changelog do repositório https://github.com/valewnatalina/strux. Inspecione a Main e os PRs atuais antes de propor mudanças. Preserve as decisões aprovadas, trabalhe por branch/PR, teste e atualize a documentação. Não presuma que o estado atual é o mesmo do último chat.”
