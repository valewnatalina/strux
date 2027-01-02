# STRUX — Integração experimental, 02/01/2027, 05h

Base imutável `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23); SHA-256 do candidato local `0f6c8981497e853715aff092e197aa1f9e80e935b8756fed0c7db9af44ff4d6e`. Não altera main, não publica HTML nem modifica o banco de dados. Os PRs permanecem rascunhos. Os patches antigos incompatíveis não foram misturados.

| Frente | Avanço verificado |
|---|---|
| Questões, #20 / #25 | Duas figuras de Flexão, sem novos resultados acadêmicos; 2/4 antes, 4/4 após; 6 rótulos dentro da área gráfica. Regressões do laboratório preservadas. |
| Visual, #15 / #24 | Mapa e paridade com capítulos clássicos reconciliados com efeitos dos heróis; 2/22 antes, 22/22 depois; 4/4 hooks/paginação. |
| Jogo, #27 | Habilidades comuns só aplicam benefício após persistência; rollback e captura do rascunho. 2/5 antes, 5/5 depois. |
| Guardiões, #22 | 29 pontos compatíveis; assinatura da coleção distingue perfis locais mesmo com estados iguais. 5/6 antes, 6/6 depois. |
| Erros, #26 | CI compõe a revisão V23 imutável em vez do HTML histórico da branch; 112/112 critérios Chromium em 4 larguras para a fixture isolada. |
| Git e versão, #2 / #4 | Conta V67 corrigida para V340 em patch; metadado, título e conta consistentes (3/3); 8/8 fixtures. Reproduzir o candidato com o roteiro fixado. |

## Evidência integrada local

73/73 grupos Node; 8/8 verificações sintéticas de rótulos; 6/6 integração CSS; 59 verificações de laboratório + 22.302 verificações numéricas em 1.134 configurações. Quatro partes gzip íntegras, 18 scripts do portal + 43 internos, cinco cenários de carregador (56 scripts transformados e 18 de Torção). Fixture de capa da composição gerada e verificada estruturalmente; não executada em navegador local.

## CI da capa

[Execução 53269594948](https://github.com/valewnatalina/strux/actions/runs/53269594948) — commit dbfedffcc26f944b6e20751e24303131ed18833e, job verify 164966848035, Google Chrome 158.0.8127.88. SHA-256 do candidato **isolado** da capa: `4a1b3b639943adaaea77e29c5c9b43178d7bd556df11084e64b7264481753c82`. Logs confirmam 28 critérios em cada viewport: 320, 360, 768 e 1200 px; 112/112. Nenhum login real. Essa execução não é E2E do jogo completo nem comprovação do candidato composto.

## Reprodução e aceite

```sh
python3 scripts/verify_candidate_set_20270102_05h.py --repository /caminho/strux
```

O script exige os 10 commits de entrada listados, compõe em diretório descartável e valida o hash esperado antes dos testes. Não altera o repositório recebido. O próximo gate é E2E isolado de navegação e persistência em candidato composto, não o cadastro real. Fonte dos enunciados, validação de ilustrações restantes e cadastro de produção não concluídos. Revalidar contra nova main antes de qualquer aceite.
