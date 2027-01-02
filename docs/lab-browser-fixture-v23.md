# STRUX — Contrato offline de navegador: laboratório Flexão/Boj

**Escopo:** rodada 08h, 02/01/2027. Base composta 07h SHA-256 `479633168437c51c8cf5c1d55c24b7803d2f0d43c65f912f8fd1bfaff0c7ed44`; sem alterar o código do jogo, regras acadêmicas, solver ou catálogo. Complementa as verificações numéricas PR #25 e os 12 contratos de feedback/movimento PR #9.

## Construção e segurança

`scripts/verify-lab-browser.py` exige SHA-256 exato e extrai somente os trechos reais de MaterialDB, PhysicsEngine, BeamModels, LabPrecision, estado inicial do laboratório, lab(), setup(), motion() e ação de disparo. Inclui CSS literal e cria uma página isolada, sem carregar o portal, serviços, login, catálogo de perguntas ou respostas. Os únicos pontos de substituição são o contêiner aberto, a configuração/som sintéticos, as poses SVG locais e a agenda de quadros determinística. Os controles, eventos DOM, diagramas SVG, cálculo, labels, detalhes e mutações de classes são reais. O timer de limpeza do disparo permanece o timer nativo. CSP restringe recursos, `connect-src 'none'`; proxy loopback e resolução bloqueada na execução Chromium, perfis novos e temporários por largura. Nenhum dado ou acesso de produção.

O runner recebe o hash da composição que está sendo verificada, falha se âncoras estiverem ausentes/ambíguas ou dependências externas forem detectadas, valida sintaxe do script extraído com Node e exige os 21 resultados booleanos verdadeiros e largura correta. A saída não registra valores de respostas. Os dados da interação são exclusivamente sintéticos.

## Critérios (21 por viewport)

| Grupo | Casos |
|---|---|
| Entrada e interface | Inicialização dos três SVGs, atributos de acessibilidade, layout contido, abertura do painel de Boj. |
| Parâmetros | Entrada deslizante, valor fracionário exato, rejeição fora do limite, preset uniforme, equilíbrio observado nos resultados, cantilever. |
| Diagramas | Salto do cortante no corte da carga, deslocamento do cursor, escala conservada ao reduzir valores e reajuste explícito, símbolos/valores da carga. |
| Boj | Disparo atualiza a carga e feedback, efeitos quando permitidos, limpeza de classes pelo timer, incremento parcial até cap, movimento desabilitado, qualidade baixa. |

São 84 critérios previstos nas larguras 320, 360, 768 e 1200. Não equivale a E2E integral, validação de áudio real/arte final, ergonomia completa do jogo ou revisão acadêmica das fontes. O movimento é testado em estado de configuração, classes e limpeza, não desempenho de animação.

## Evidência nesta rodada

- SHA-256 07h conferido; quatro wrappers e fixture gerados com `--prepare-only`.
- Sintaxe JavaScript aprovada; parser/limites: 7/7 testes Python aprovados.
- Chromium de linha de comando no ambiente local retorna ausência de binário interno. **Resultado de navegador ainda pendente de CI.** Não contar os 84 critérios como aprovados antes de verificar o job e seus logs com hash.

## Reprodução com candidato fixado

```sh
python3 -m unittest discover -s tests -p test_verify_lab_browser.py -v
python3 scripts/verify-lab-browser.py --root /caminho/candidato --expected-sha256 SHA256 --prepare-only /tmp/lab-fixture
python3 scripts/verify-lab-browser.py --root /caminho/candidato --expected-sha256 SHA256
```

Manter `lab-browser-harness.js` e `lab-browser-scenarios.js` junto do script Python. Fixtures derivadas não são artefatos de publicação. Registros aprovados e falhas observadas devem ser reproduzidos em cópia descartável antes de ajustes no código.

### Retificação do cenário de preset

A primeira execução em Chromium (CI 53288190161) verificou 20/21 critérios do viewport de 320 px do laboratório: somente `preset` falhou. O renderer real de `qaLabParams` usa `['q',num(w)+' kN/m']`, pois a intensidade de carga distribuída possui unidade kN/m. O manipulador do preset uniforme define modelo biapoiado, força concentrada nula e intensidade 4 kN/m; o estado e os resultados de equilíbrio estavam corretos. O cenário exigia equivocadamente a cadeia `4 kN`. Retificada apenas a expectativa dimensional para `4 kN/m`, mantendo as demais condições de modelo, estado e controle numérico; nenhum código do jogo alterado e nenhum critério dispensado. As quatro fixtures foram regeneradas e os 7/7 testes Python seguiram aprovados. A retentativa em CI é necessária para confirmar o resultado completo.
