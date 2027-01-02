# STRUX — Boj: feedback e movimento no laboratório

Data: 2027-01-01 (BRT) · Status: correção aplicada e testada na branch; não publicada.
Base: 2a69bdff942231983c8990d69944b425447a90a8
Blob original de index.html: 9f340d588b8c1e138ae8aa52a9354be2f33794e1

## Contexto e decisão técnica
Boj já integra Flexão na main, incluindo disparo incremental e efeitos de impacto. A ação atual anima o disparo mesmo com movimento desativado; o CSS de movimento reduzido cobre apenas o projétil, não o impacto e o flash. O texto do último disparo pode permanecer depois de alterar parâmetros. A instrução também não explicita que o incremento pode ser inferior a 4 kN próximo ao limite de 40 kN.

O patch corrige esses pontos sem alterar a física, a progressão, as poses oficiais, o mapa, a identidade vermelha de Flexão, os perfis, o banco ou o README. É uma frente isolada para não conflitar com a documentação e os perfis em andamento. Não representa nova decisão de produto.

## Implementação e rastreabilidade
- Commit de aplicação: `20694139fac6337d79e07a98a0d1a3f17e96adc4`.
- Blob corrigido: `dc983758707b8d9df7a79f7adaf9148fbdbc9c75`.
- O envio direto do HTML de 26 MB falhou via API de conteúdo e de blob; o GitHub Actions aplicou o patch e fez commit somente do index.html na branch isolada, sem push forçado e sem tocar na main.
- O workflow temporário de escrita foi removido após a aplicação. O workflow permanente `.github/workflows/boj-lab-contract.yml` é exclusivamente de leitura e executa a suíte em PRs relevantes. O patch permanece como referência histórica; não deve ser reaplicado ao HTML já corrigido.

## Validação efetivamente realizada
- Leitura do index.html e identificação de seis âncoras únicas.
- Reconstrução exata das alterações em memória.
- Releitura do patch salvo no GitHub e verificação dos quatro hunks, contexto e contagens de linhas contra o blob original.
- Verificação estrutural da proteção de movimento, das duas chamadas de atualização de status, do limite de carga e do recálculo sem movimento.
- GitHub Actions: `git apply --check`, `git diff --check` e `node --test tests/boj-lab-contract.cjs` executados com sucesso. 9/9 testes de contrato em Node VM com DOM simulado; verificam limites, feedback, preferências de movimento, disparos sucessivos, proteção por tela e ganchos de atualização.
- Execução [53226785716](https://github.com/valewnatalina/strux/actions/runs/53226785716) concluída com sucesso; commit de aplicação confirmado por leitura do blob remoto.
- Não houve teste de navegador, integração real do DOM, Supabase, deploy ou validação visual. A main permanece intacta.

## Aceitação pendente
1. Disparar a partir de 12 kN: atingir 16 kN; reações e diagramas devem refletir a nova carga.
2. Disparar a partir de 38 kN: atingir 40 kN, botão desabilitado. Reduzir P: botão reabilitado e mensagem atualizada.
3. Alterar L, posição (controle e arraste), material, vínculos ou seção após disparo: mensagem não deve continuar descrevendo valores antigos.
4. Testar movimento normal, configuração do jogo desativada, qualidade baixa e preferência de movimento reduzido do sistema: recálculo preservado, efeitos omitidos nos três últimos casos.
5. Reabrir laboratório e verificar ausência de efeitos residuais; verificar console, teclado, leitor de tela e celular.

## Continuidade
Próxima ação: executar os cenários de aceitação no navegador, revisar a PR #9 e integrar após aprovação. Atualizar a memória central após a integração. O próximo trabalho de game design deve respeitar a branch existente dos perfis Kiavi e Rien, sem duplicar alterações.
