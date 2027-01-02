# STRUX — Consolidação UX e qualidade, 02/01/2027

## Candidato materializado
Base V23: 045ca8ee1a688cdd1ca921edddb334554e51eb68.
Fonte do compositor: f809182344dce1ab2e781b069e348441caa08314, scripts/verify_candidate_set_20270102_08h.py.
Commit de materialização: 999e169af44af656ee77c99012625da89a866941.
Blob HTML: 761359e3074cf241566f0dc5690598ea54861044.
SHA-256: 89ee0efa9d6173bcdfebad7e748439118d9c55c17b9d797a4dc52d02e78f8072.
Execução: https://github.com/valewnatalina/strux/actions/runs/53290248642 — validate e materialize aprovados.
Candidato original da frente de CI: https://github.com/valewnatalina/strux/actions/runs/53288714091 — aprovado.

O HTML combinado foi gravado no repositório em branch isolada, não apenas recomposto em diretório temporário. O compositor mantém os commits de origem fixados, verifica o digest e exporta somente HTML e arquivos de entrada explicitamente listados. Binários e README permanecem iguais à base. Workflow temporário de escrita removido. Não há merge na main nem publicação.

## Escopo
A composição reúne as adaptações V23 da capa (#26), mapa e paridade Flexão (#15), duas figuras focadas F05/F26 (#20), seis guias clássicos e duas figuras opcionais (#21), base UX/recompensas/zoom (#24), laboratório simbólico (#25), Boj, guardiões e correções de segurança, perfil, retomada, poderes e Supremo. Não presume integração de todas as propostas históricas. Os patches são fontes de proveniência: não reaplicar ao HTML materializado.

## Validação
Reprodução independente do digest, testes Node e Python, Chromium em fixtures offline, análise estática dos scripts e validação do carregador e dos binários. Evidências incluem 156 critérios mapa/questões, 52 guardiões, 20 autenticação simulada, 32 recompensas, 40 zoom, 84 laboratório; capa 112 critérios. Nenhum acesso a conta real ou backend de produção. Testes isolados não equivalem a inspeção visual integral do jogo autenticado.

## Auditoria inicial Cálculo I
Coleção ClassicGuide: 80 registros, 8 grupos de 10. 29 referências numéricas recalculadas independentemente na sessão, sem divergências no guia (fun-0/4/6; der-1/2/8; def-0/1/2/3/4/5/6/8; area-0/1/2/3/6/8/9; max-0/1/5/7; cond-3/6/7/9). Não equivale à verificação dos índices de alternativas do banco executável original. 70 registros não têm campo eq; isso não é automaticamente um erro, pois algumas perguntas são conceituais. Prioridades: cond-8 resolver sistema por substituição, não integração; ind-8 preservar C arbitrário se nenhum contorno é dado; der-6 explicitar quociente e domínio x != -2; area-7 coerência mm e taxa angular; max-6 incluir extremos e limites laterais; max-9 usar razão de diâmetros. Não houve alteração dos enunciados ou respostas de Cálculo nesta rodada.

## Próximo passo
A main avançou para V24 (8d95c1e3adfdae7873cada8b9fa51223b8c0eb94) durante o trabalho. Conciliar as cinemáticas e cues de preparação sem regressão dos testes, gerar novo digest, validar novamente e revisar em jogo completo antes de publicar. Depois corrigir guias de Cálculo e completar adaptações acadêmicas restantes. Manter PRs de origem e histórico até revisão da integração.
