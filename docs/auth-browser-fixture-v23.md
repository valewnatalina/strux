# STRUX — integração do cadastro em navegador (fixture offline)

## Escopo e evidência
Base V23/V340, candidato composto 06h:
`55d56bfed51c26f8a1deddb0831a87d0e065905b68e0009848e85d263e62a11d`.

Diferente de um teste com DOM inteiramente simulado em Node, esta fixture extrai literalmente o primeiro `<main inert>` da candidata e os trechos reais de autenticação (helpers, estado das telas e handlers de formulário). Cliques nativos, validação HTML, estados hidden/disabled, senha e confirmação são verificados em Chromium. O teste não abre o jogo integral: remove o atributo inert somente na fixture para isolar a abertura cinematográfica, usa uma interface de backend em memória, substitui o lançamento do jogo e a operação de saída por marcadores de teste. Não carrega o SDK original.

### Contratos previstos
20 critérios: navegação ao cadastro, senhas divergentes, alternância de visibilidade da senha, desabilitação de controles durante espera, envio único e normalizado, confirmação exibida, limpeza da senha, reenvio do código, OTP expirado, reabilitação dos controles, bloqueio por ausência de perfil, retry da conta, bloqueio por ausência de permissão, abertura solicitada só após perfil válido, limpeza do OTP, erro de banco 500, limite 429, bloqueio de sessão automática, redirecionamento de login não confirmado e ausência de violações da CSP.

### Segurança e delimitação
- Apenas dados sintéticos (`example.invalid`, identificador fixo sem relação com usuário).
- Fonte candidata imutável e SHA verificado; todas as âncoras devem ser únicas.
- Sem chave/endereço de backend, CDN, fetch, XHR, WebSocket, EventSource, beacon ou recurso externo nos trechos extraídos. O extrator rejeita navegação/elementos ativos na marcação.
- CSP estrita antes do conteúdo: default/connect/frame/worker/form-action none, script e estilo somente inline; imagens somente data. Perfil Chromium temporário, proxy loopback indisponível, resolução de host bloqueada e serviços de fundo desabilitados. Não há chamada ao banco, conta, credencial, sessão ou produção.
- Saída contém apenas o mapa de critérios booleanos; falha fechada se faltar um marcador, resultado for incompleto, negativo ou não for execução de browser.
- A fixture verifica integração formulário-handler-API simulada; não homologa SMTP, migração SQL, RLS, SDK, criação real de usuários nem E2E completo do jogo.

## Reprodução
Com a candidata composta em diretório local, executar:

```sh
python3 -m unittest discover -s tests -p test_verify_auth_browser.py -v
python3 scripts/verify-auth-browser.py --root /caminho/da/candidata --expected-sha256 SHA_HEX --prepare-only /tmp/strux-auth-fixture
# Em ambiente com Chromium:
python3 scripts/verify-auth-browser.py --root /caminho/da/candidata --expected-sha256 SHA_HEX
```

## Resultado observado nesta rodada
1. SHA-256 06h confirmado; fixture gerada em 23.057 bytes.
2. Sintaxe JavaScript validada por Node.
3. 7/7 testes Python aprovados: extração exata, âncora ambígua, ausência de contrato de formulário, recursos externos, capacidade de rede/chaves, resultado completo, resultado faltante/falso/malformado.
4. Chromium local indisponível (wrapper sem binário). A preparação local não é aprovação dos 20 critérios; execução em CI do candidato é necessária antes de registrar resultado de navegador.
