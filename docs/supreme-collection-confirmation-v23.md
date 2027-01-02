# Desafio Supremo — estado de confirmação do colecionável

Base verificada: main `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23).

## Defeito observado
A função de consulta da coleção devolvia `null` tanto quando o servidor confirmava que o avião ainda não estava desbloqueado quanto durante o carregamento, falha de consulta ou troca de perfil. O componente convertia os dois casos em um único estado visual bloqueado. Assim, um jogador que já conquistou o colecionável podia ver o item representado como secreto enquanto o status estava desconhecido. Não há confirmação de perda real de recompensa ou falha do servidor.

## Proposta focal
- `null`: não há confirmação para o perfil ativo. Mostrar estado de consulta, sem reivindicar bloqueio ou desbloqueio; botão consulta o desafio.
- `{unlocked:false}`: servidor confirmou bloqueio para o perfil ativo; preservar o cartão secreto.
- `{unlocked:true,art}`: servidor confirmou desbloqueio para o perfil ativo; preservar avião, arte e botão de visualização.

A propriedade `unlocked` continua sendo o único sinal de recompensa confirmada; o consumidor da Jornada usa apenas seu valor booleano. Em mudança de estado, o cartão substitui os elementos antigos, eliminando a arte quando a confirmação deixa de existir. Não há mudanças em RPC, identificadores, persistência, pontuação, XP, habilidades, regras acadêmicas ou resposta do enigma.

## Evidência
`scripts/test-supreme-collection-confirmation.cjs` executa API e componente reais em Node VM com DOM e perfis sintéticos. Antes: 1/4; depois: 4/4. Verifica três estados, troca de perfil, descarte de confirmação malformada, ação de consulta, visibilidade e remoção de arte antiga. Aplicação limpa também confirmada no candidato integrado das 06h (`55d56bf`); os mesmos 4/4 e os 6/6 testes de idempotência do PR #28 foram aprovados. SHA-256 isolado: `907fcb327fa4c7d3b1a39464248e25090296e0ba4eade2daaf3aa6e35862c430`.
 
## Reprodução
Em cópia descartável do portal na base fixada:
```sh
node scripts/test-supreme-collection-confirmation.cjs index.html # falhas de regressão esperadas
git apply --check patches/supreme-collection-confirmation-v23.patch
git apply patches/supreme-collection-confirmation-v23.patch
node scripts/test-supreme-collection-confirmation.cjs index.html
```
A validação é local, com respostas simuladas; testes em navegador e confirmação efetiva do status remoto permanecem pendentes. Sem acesso ao banco, publicação ou contas reais.
