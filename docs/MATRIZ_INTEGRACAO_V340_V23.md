# STRUX — matriz de integração e liberação
**Emissão:** 02/01/2027, rodada 06h. **Base:** `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340 / evolução V23). Este registro complementa DECISOES_E_BACKLOG.md; não altera decisões aprovadas.

## Estado de distribuição
O arquivo servido pela página pública e o HTML do commit base foram comparados byte a byte; SHA-256 de ambos: `e4a0da79bebb2ca9a49c6ddfb367e9de27aea3267b316c56832f778354687a09`. Isso comprova a identidade da distribuição HTML, não autenticação, dados ou funcionamento integral no navegador.

## Inventário de propostas e dependências
Snapshot de PRs abertos: 17; 16 em rascunho, #10 pronto para revisão. Nenhum foi mesclado nesta rodada. As propostas que alteram o HTML devem ser compostas numa cópia limpa de main; não usar merge de branches históricas como substituto de validação. A ordem de composição e hashes estão no roteiro #4.

| PR | Escopo e estado de integração | Dependência / gate |
|---|---|---|
| #1 | Cadastro/OTP: testes simulados; não corrige esquema remoto. | BL-005/006; diagnóstico real ainda não autorizado. |
| #2 | Rótulo de conta V340; patch V160 histórico. | Não confundir versão da evolução V23 com runtime V340; README/modelagem coordenar com #6/#10. |
| #3 | Recuperação de expansão, patch específico V340/V23. | Validar isolamento local e fluxo browser. |
| #4 | Gate estático, transformações, composição reproduzível. | Não é pipeline de publicação; revisar CI antes de obrigatoriedade. |
| #5 | Contratos Flexão históricos V160; suite independente. | Revalidado 4/4 no candidato das 05h; não equivale à validação das fontes. |
| #6 | Memória mestre, backlog e revisão documental. | Consolidar com #2/#10; estado de runtime não é estado de migração. |
| #9 | Boj/laboratório, acessibilidade e feedback (HTML histórico). | O patch histórico aplica em main mas não no candidato 05h (contexto em index.html:1812); teste antigo não encontra a função esperada. Reconciliar focalmente com #25/#15, não aplicar em cadeia. |
| #10 | README, galeria de personagens e preparação de recursos; pronto para revisão no snapshot. | Revise imagens/manifesto de recursos e conflito documental com #6/#2. |
| #15 | Mapa e paridade Flexão; patches V23 reconciliados. | Primeiro mapa, depois paridade. Preservar efeitos de heróis e validar largura/foco. |
| #17 | Efeitos de combate V20 alternativos, HTML histórico. | Comparar com evoluções V21–V23 já em main; não reaplicar efeito duplicado. |
| #20 | Clareza/figuras Flexão; dois desenhos adaptados V23, resto histórico. | Validar trecho específico e preservar enunciados, IDs e avaliação. |
| #21 | Clareza Axial/Torção; patch histórico. | Revisar critérios acadêmicos e sobreposição de guias/figuras. |
| #22 | Guardiões: narrativa, persistência e isolamento por perfil. | Canon quatro cães, quinto inativo; aplicação via substituições verificadas. |
| #24 | CSS UX compartilhado; integrador idempotente. | Aplicar após patches dependentes de âncora; browser em conjunto. |
| #25 | Laboratório de Flexão e verificações matemáticas. | Usar aplicador focal, preservar conteúdo; comparar #9. |
| #26 | Navegação capa; CI V23 isolada 112/112. | Não confundir fixture isolada com E2E integrado. |
| #27 | Recibos de poder, persistência de habilidades comuns. | Testar antes/depois, em combinação com #3 e UI de heróis. |

## Gates obrigatórios propostos (não são aprovação de release)
1. Selecionar os commits exatos de entrada; descartar patches antigos incompatíveis. Revalidar se main mudou.
2. Aplicar somente patches de escopo reconciliado numa árvore descartável; conferir digest e preservar binários, IDs e contratos remotos.
3. Executar contratos de persistência, navegação, personagens, conteúdo, laboratório e versão. Integridade estática e transformação do pacote.
4. Executar as fixtures de navegador (larguras 320, 360, 768 e 1200 px) e depois fluxo integral isolado: entrada, escolha de capítulo, questão, retorno, troca de perfil e retomada. Nenhum dado real.
5. Validar acadêmico com fontes primárias e ilustrações; registro da evidência sem revelar gabaritos.
6. Obter aceite explícito para merge/deploy; documentação e metadados correspondem à revisão efetivamente publicada. Manter plano de rollback para commit anterior sem alterar banco de produção.

## Limites e rastreabilidade
A composição das 05h tem digest `0f6c8981497e853715aff092e197aa1f9e80e935b8756fed0c7db9af44ff4d6e`, 73/73 contratos Node, 8/8 versão, 6/6 CSS e verificações do laboratório. Resultados e instruções no PR #4. O cadastro real, a validação acadêmica completa e o E2E integrado continuam abertos. Esta matriz é proposta de governança, não substitui proteção de branch nem concede autorização de merge.
