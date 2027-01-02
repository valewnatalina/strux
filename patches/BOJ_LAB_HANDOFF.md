# STRUX — Boj: feedback e movimento no laboratório

Data: 2027-01-01 (BRT) · Status: patch preparado, não aplicado ao jogo.
Base: 2a69bdff942231983c8990d69944b425447a90a8
Blob original de index.html: 9f340d588b8c1e138ae8aa52a9354be2f33794e1

## Contexto e decisão técnica
Boj já integra Flexão na main, incluindo disparo incremental e efeitos de impacto. A ação atual anima o disparo mesmo com movimento desativado; o CSS de movimento reduzido cobre apenas o projétil, não o impacto e o flash. O texto do último disparo pode permanecer depois de alterar parâmetros. A instrução também não explicita que o incremento pode ser inferior a 4 kN próximo ao limite de 40 kN.

O patch corrige esses pontos sem alterar a física, a progressão, as poses oficiais, o mapa, a identidade vermelha de Flexão, os perfis, o banco ou o README. É uma frente isolada para não conflitar com a documentação e os perfis em andamento. Não representa nova decisão de produto.

## Aplicação local (em uma branch de desenvolvimento)
Com o repositório limpo e na branch deste patch:
```sh
git apply --check patches/boj-lab-feedback-accessibility.patch
git apply patches/boj-lab-feedback-accessibility.patch
git diff --check
git diff --stat
```
Se a verificação falhar, não force: confronte os pontos modificados com a versão atual. Depois de validar no navegador, faça commit apenas das alterações pretendidas.

## Validação efetivamente realizada
- Leitura do index.html e identificação de seis âncoras únicas.
- Reconstrução exata das alterações em memória.
- Releitura do patch salvo no GitHub e verificação dos quatro hunks, contexto e contagens de linhas contra o blob original.
- Verificação estrutural da proteção de movimento, das duas chamadas de atualização de status, do limite de carga e do recálculo sem movimento.
- Nenhum teste de navegador, execução de JavaScript do jogo, banco ou deploy efetuado. O envio integral de index.html pela conexão falhou; a tentativa não alterou o blob na branch.

## Aceitação pendente
1. Disparar a partir de 12 kN: atingir 16 kN; reações e diagramas devem refletir a nova carga.
2. Disparar a partir de 38 kN: atingir 40 kN, botão desabilitado. Reduzir P: botão reabilitado e mensagem atualizada.
3. Alterar L, posição (controle e arraste), material, vínculos ou seção após disparo: mensagem não deve continuar descrevendo valores antigos.
4. Testar movimento normal, configuração do jogo desativada, qualidade baixa e preferência de movimento reduzido do sistema: recálculo preservado, efeitos omitidos nos três últimos casos.
5. Reabrir laboratório e verificar ausência de efeitos residuais; verificar console, teclado, leitor de tela e celular.

## Continuidade
Próxima ação: aplicar o patch localmente, executar os cenários acima e registrar resultados na documentação central após integração. Não mesclar esta branch como se já contivesse a correção aplicada ao runtime. O patch é a única entrega de código nesta etapa.
