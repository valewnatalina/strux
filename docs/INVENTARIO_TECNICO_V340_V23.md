# STRUX — Inventário técnico do portal
**Data/base:** 02/01/2027, `045ca8ee1a688cdd1ca921edddb334554e51eb68`, runtime V340, evolução V23. Evidência estática, proposta de continuidade (BL-001 / BL-025 / BL-026).

## 1. Componentes e fronteiras
| Área | Símbolos e interfaces observáveis | Responsabilidade / regressão |
|---|---|---|
| Portal/conta | `__struxPortal`, `__struxCoverState`, `__struxCoverAction`, `struxCoverAccountMenu` | Autenticação, acesso e navegação; não confundir sessão simulada com produção. PR #1, #26. |
| Distribuição | carregador dos quatro binários, `struxV18Patch`, `struxV20Patch`, `struxV21Patch`, `struxV190Library` | Validar manifesto, hashes, gzip, transformação e iframe, em ordem; PR #4. |
| Carga Axial/Torção | `ClassicGuide`, `GuidedSolutions`, `ClassicAtlas`, `__struxAxialArt32`, `__struxTorsionArt40` | Resolução, ilustrações, navegação e prática; preservar IDs e conteúdo acadêmico. PR #21. |
| Flexão/laboratório | `Flexao`, `Renderer`, `__struxV200Art` | Fases, mapa, questão, modelos e gráficos; PR #5/#9/#15/#20/#25. |
| Jornada/expansão | `MissionHub`, `JourneyFlow`, `Exploration`, `Environment`, `ArenaDirector`, `Museum` | Progressão local, recuperação e recompensas; PR #3/#27. |
| Heróis | `HeroAV21`, `HeroOnboarding19`, `HeroPowers22`, `PlayerNarrative18`, `StoryEngine`, `MissionNarrative` | Personagens, narrativa, efeitos e benefícios; preservar regra acadêmica, preferência de movimento e consistência do save. |
| Guardiões | `GuardianPortraits`, `struxV67Guardians`, `struxV67FrameGuardians`, eventos de atualização | Interações, pistas, coleção e mapa; preservar quatro cães e quinto inativo; PR #22. |
| Desafio Supremo | `__struxSupremeOpen`, `__struxSupremeCollection`, `__struxRefreshSupreme` | Consulta/desbloqueio pelo servidor; tentativas correlacionadas por identificador, nunca inferir confirmação local. PR #28. |
| Sincronização | `__struxGameStorage`, `__struxRecordAnswer`, `__struxStartBoss`, `__struxFinishBoss`, `__struxLatestAttempt`, `__struxQueueStudy` | Guardar dados e reconciliar respostas; testes locais não atestam autorização remota. |
| Contratos de estudo | `Lab69`, `AdaptiveTraining`, `AcademicAnalytics`, `LearningPaths` | Estratégia pedagógica, laboratório e análises; não publicar respostas ou registros. |

## 2. Evidência automatizada
`scripts/inventory_portal.py` é um scanner léxico somente-leitura do HTML de entrada. Usa HTMLParser para scripts inline executáveis, isola nomes por padrão e deduplica/ordena. Produz JSON com SHA-256 e identificadores, sem valores, corpos de funções, endpoints, segredos, payloads ou respostas. Não executa JavaScript e não acessa rede.

Snapshot `docs/inventario-portal-v340-v23.json`, SHA-256 `e4a0da79bebb2ca9a49c6ddfb367e9de27aea3267b316c56832f778354687a09`: 18 scripts inline, 25 IIFEs nomeadas, 36 atribuições window, 28 funções com nomes selecionados, 27 tipos de listener, seis tipos literais de mensagens, três nomes RPC literais e um nome de tabela literal. Esses números são contagens de assinaturas observadas, não total de módulos, RPCs ou superfície de ataque. Expressões dinâmicas, bibliotecas externas e o HTML interno compactado não estão integralmente abrangidos; texto em strings/comments pode casar o padrão. A interface completa deve ser validada por AST/execução isolada e documentação autorizada do backend.

```sh
python3 scripts/inventory_portal.py index.html --output inventory.json
python3 -m unittest discover -s tests -p test_inventory_portal.py -v
```

Cinco testes sintéticos aprovados: seleção inline, ordenação/deduplicação, exclusão de valores, eventos/bridge e ausência de scripts. Atualizar o snapshot só após conferir nova base. O inventário não é prova de segurança, completude, implementação em produção ou aceite. Cruzar com a matriz de integração e os testes de distribuição antes de qualquer liberação.
