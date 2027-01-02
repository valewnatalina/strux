# ADR-TEST-001 — Estratégia de testes de navegador isolados
**Estado:** proposta para avaliação; não altera stack. **Base:** V340/evolução V23, 045ca8e, 02/01/2027.

## Problema
A página monolítica depende de um pacote gzip dividido, scripts de transformação, armazenamento no navegador e serviço remoto. Testar diretamente a URL pública não isola o cadastro, dados ou dependências. Testes por VM não avaliam layout real. CI já comprovou 288 critérios Chrome na composição 06h, mas fixtures de componentes não são E2E integral.

## Alternativas
| Critério | Chrome Headless + scripts atuais | Playwright em PoC separada |
|---|---|---|
| Maturidade e compatibilidade | Já funciona na CI, HTML estático e runner Python/Node; sem pacote adicional. | Contextos de navegador isolados e interceptação de tráfego documentados; exigiria versão e navegador fixados, dependências instaladas, nova suíte. |
| Segurança e isolamento | Fixtures sem endpoints, CSP, perfis temporários, resolução/proxy bloqueados; execução local sem binário real. | Rotas de contexto com deny-by-default; bloquear Service Workers conforme documentação; CSP/proxy e ambiente de rede isolado continuam necessários. |
| Desempenho e custo | CI atual comprovada, menor manutenção e custo marginal; não generaliza navegação assíncrona complexa. | Medir tempo, uso de disco, repetibilidade e flakiness; downloads e dependências adicionais podem aumentar custo. |
| Licença e manutenção | Manter ferramentas disponíveis no runner; confirmar condições conforme distribuição adotada. | Verificar licença da versão selecionada, lockfile, SBOM e atualização controlada antes de adoção. |
| Valor pedagógico | Verificações visuais concretas e contratos determinísticos; preserva matemática e dados. | Fluxo multi-etapa e troca de perfis sintéticos, evidência de acessibilidade e retomada; não substitui validação acadêmica. |

## Decisão proposta
Manter o gate Chrome atual enquanto uma PoC Playwright exclusivamente offline e descartável é preparada. Antes de adotar: fixar versão e lockfile, bloquear toda rede por padrão, mockar somente contratos autorizados e impedir comunicação com produção. Teste negativo obrigatório: requisição externa deliberadamente simulada deve ser negada. Usar dados sintéticos, perfis isolados, não capturar credenciais, não imprimir respostas. Comparar pelo menos três execuções do mesmo candidato: cobertura de navegação, duração mediana, taxa de falhas, bytes de instalação, custo CI, riscos de cadeia de suprimentos/licença. Sem medida, não declarar superioridade. Não alterar código de produção para introduzir um framework; aprovação após evidência.

## Fontes primárias consultadas
- Chrome for Developers, Headless command-line reference: https://developer.chrome.com/docs/automation-and-testing/headless-cli
- Playwright, BrowserContext: https://playwright.dev/docs/api/class-browsercontext
- Playwright, Network: https://playwright.dev/docs/network
- Playwright, Isolation: https://playwright.dev/docs/browser-contexts

Esta decisão não autoriza alteração de produção, acesso ao banco ou adoção automática de ferramenta nova.
