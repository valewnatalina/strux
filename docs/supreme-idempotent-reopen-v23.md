# STRUX — Reenvio idempotente do Desafio Supremo

Base verificada: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340; evolução V23). Proposta de integridade da jornada, associada ao BL-020.

## Defeito reproduzido

O portal mantém um identificador de requisição para reenviar tentativas cuja resposta não chegou. O fechamento seguido de reabertura do diálogo, porém, descartava esse identificador incondicionalmente. Uma requisição que o servidor possa ter processado, sem que o navegador recebesse a confirmação, era reenviada com outro identificador após reabrir o diálogo. A garantia de não duplicar o reenvio deixava de valer nessa situação.

A causa foi reproduzida no contrato do cliente com RPC simulado; não foi realizado teste no serviço remoto, nem se afirmou que a duplicação ocorreu em produção.

## Correção

- Vincular a tentativa pendente ao identificador do perfil.
- Preservar o identificador da última tentativa não confirmada quando o mesmo perfil reabrir o diálogo e reenviar a mesma entrada.
- Gerar outro identificador se a entrada ou perfil mudar; manter a limpeza original no reset e após resposta confirmada.
- Manter a guarda de época existente para descartar respostas de diálogos já fechados.

O patch altera somente os fluxos de abertura e envio. Não adiciona dicas, códigos de solução ou recompensas locais; a propriedade do colecionável continua dependente de confirmação do servidor.

## Validação

```sh
node --test scripts/test-supreme-idempotent-reopen.cjs
git apply --check patches/supreme-idempotent-reopen-v23.patch
git apply patches/supreme-idempotent-reopen-v23.patch
node --test scripts/test-supreme-idempotent-reopen.cjs
```

| Verificação | Base | Candidata |
|---|---:|---:|
| Contratos de reenvio e isolamento | 4/6 | 6/6 |
| Composição com propostas de recuperação e habilidades | — | 6/6 |
| Suítes de heróis e narrativa na composição acima | — | 4/4 |

A suíte usa entradas e perfis sintéticos, contexto VM sem rede e as funções reais do portal. Valida perda de resposta, fechamento/reabertura, resposta tardia, mudança de entrada, reset e troca de perfil. A alteração mantém todos os bytes exteriores aos dois pontos alterados e acrescenta 93 bytes ao HTML. SHA-256 da candidata isolada: `38cad5112906036ca954e1e49027b71eb9f97ae201b0efe71e27e468df3d4738`.

## Critério pendente

Antes de aceitar a alteração, executar um cenário isolado em navegador com RPC simulado para verificar o fechamento, retorno à capa e reabertura em dispositivos móveis. O servidor deve honrar o identificador de idempotência já existente no contrato; esta proposta não altera nem comprova o comportamento do servidor. Não houve publicação, autenticação real, chamada ao banco ou mudança no cânone.
