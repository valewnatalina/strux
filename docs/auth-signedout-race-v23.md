# Acesso STRUX — invalidação de consulta de conta após saída

**Base:** `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23).
**Proposta:** `patches/auth-signedout-race-v23.patch`. Não publicada.

## Defeito e alcance

`account()` inicia a consulta de identidade, perfil e permissão em operações assíncronas. O listener de `SIGNED_OUT` limpa o perfil ativo, fecha o jogo e retorna ao login. Antes da proposta, uma resposta anterior de perfil/permissão podia então repopular `activePlayer` e chamar `openGame()` após a saída. Uma falha tardia também podia escrever a mensagem de erro da conta no login e reexibir controles inadequados. Retentativas automáticas da consulta antiga podiam continuar após o evento.

A reprodução usa os blocos reais do portal e dependências sintéticas. `openGame()` no produto também revalida a sessão e possui seu próprio controle de tentativa. Portanto, a evidência demonstra inconsistência de estado e chamada indevida de abertura, **não acesso autenticado indevido, falha real de segurança do servidor ou causa do cadastro em produção**.

## Correção focal

- Identificador monotônico de tentativa de consulta, incrementado em cada entrada de `account()` e no evento `SIGNED_OUT`.
- Guardar a consulta antes e depois de cada leitura assíncrona e após a espera agregada de perfil/permissão, de modo que resposta ou tentativa cancelada não altere identidade, mensagem ou abertura.
- Não tratar cancelamento como falha de rede; erros de tentativas invalidadas não sobrescrevem a mensagem do login.
- Manter verificação de perfil e permissão para sessões estáveis, tratamento de falhas válidas, renovação de token e contrato de abertura existente.

A proposta não cancela o transporte de uma requisição já iniciada, não altera as regras remotas e não pretende resolver todo possível intercalamento dos handlers de cadastro, senha ou recuperação.

## Evidência

No candidato integrado das 07h (`479633168437c51c8cf5c1d55c24b7803d2f0d43c65f912f8fd1bfaff0c7ed44`), os seis testes de `tests/auth-signedout-race.cjs` reproduziram quatro falhas (2/6 antes, 6/6 depois), incluindo:

1. saída enquanto a consulta de identidade aguarda;
2. saída enquanto perfil/permissão aguardam;
3. erro tardio que sobrescrevia o estado da conta no login;
4. erro transitório tardio que disparava novas consultas.

Também aprovados os casos de sessão estável (incluindo evento de renovação de token) e perfil ausente, os oito contratos de autenticação existentes e a preparação da fixture DOM offline anterior (20 critérios previstos, não executados localmente nesta rodada).

SHA-256 do HTML da base corrigida isoladamente: `408604a133f0afcb4f9c339a84cf09071bcb9b13b7b4025e7b8507cb64b1afb2`.
SHA-256 do candidato 07h com o patch: `6b585a802af1115698066bf4b870cc4891f92cc9b2668bd9baf162dc38f5ab91`.

## Reprodução e aceite

Em cópia da base ou candidato:
```sh
git apply --check patches/auth-signedout-race-v23.patch
git apply patches/auth-signedout-race-v23.patch
node --test tests/auth-signedout-race.cjs tests/auth-regression.cjs
```

Gate: nova composição e contratos de formulário em navegador com backend sintético; validar eventual E2E integral somente em ambiente aprovado e isolado. Nenhuma conta, credencial, dado ou banco de produção foi utilizado.
