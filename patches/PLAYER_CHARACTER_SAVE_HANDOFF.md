# STRUX — Persistência da seleção de personagens

Data: 2027-01-01 (BRT)
Status: implementado e testado na branch; não publicado.
Base: b1e244e50b7279aae34e0231816dcc53091c04d9
Commit da correção: 216a3149c701206559471653454733cf2152e6ff
Blob corrigido: 02a599bef67b8d38d421269c5df0db6c5135bd9e

## Contexto
A main já contém Kiavi e Rien, seus retratos e a escolha local. O manipulador anterior ignorava o retorno de save() e anunciava sucesso mesmo quando a persistência falhava. A frente de perfis original permanece preservada.

## Decisão técnica
Restringir a ação de seleção à tela de perfil. Ao escolher Kiavi, Rien ou o avatar pessoal, guardar o identificador anterior, tentar salvar e restaurar o identificador anterior se a operação falhar. Informar a falha sem anunciar sucesso. Não alterar os retratos, poderes, nome, imagem pessoal, formato de dados, XP, conquistas ou regras de progressão. A escolha continua local; não foi criada sincronização em nuvem.

## Implementação
O patch foi aplicado no index.html por workflow temporário restrito à branch, com hash de base conferido, aplicação exata e push sem força. O workflow de escrita foi removido. O arquivo de patch é registro histórico; não deve ser reaplicado ao HTML corrigido.

Arquivos:
- index.html: manipulador de seleção.
- tests/player-character-save-contract.cjs: nove testes de contrato sobre o manipulador real extraído do HTML.
- .github/workflows/player-character-save-contract.yml: verificação de leitura em PRs relevantes.

## Validação
GitHub Actions [53231237688](https://github.com/valewnatalina/strux/actions/runs/53231237688): sucesso.
git apply --check e git diff --check aprovados; nove testes aprovados, zero falhas. Incluem escolha de Kiavi, troca por Rien, retorno ao avatar pessoal, três situações de falha de persistência, entrada inválida, chamada fora do perfil e ação não relacionada. A suíte utiliza Node VM e um ambiente simulado, não um navegador real. O blob remoto corrigido foi confirmado.

## Continuidade
Verificar em navegador real a seleção e recarga, armazenamento indisponível, leitura da mensagem de erro, navegação por teclado e visualização em dispositivos móveis. Revisar o diff e a compatibilidade com outras PRs antes de integrar. Não houve alteração na main, no banco, no README ou publicação por esta frente. As habilidades descritas no perfil permanecem narrativas; não se presume a implementação de combate específico ou efeitos de poderes. Próxima frente proposta: validar as duas correções em navegador e avaliar o refinamento visual dos capítulos, sem repetir a implementação de perfis.
