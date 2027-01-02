# STRUX — confirmação do perfil complementar e avatar pessoal

Base de integração **07h de 02/01/2027**, composição 479633168437c51c8cf5c1d55c24b7803d2f0d43c65f912f8fd1bfaff0c7ed44 sobre main 045ca8ee1a688cdd1ca921edddb334554e51eb68 (portal V340, evolução V23).

## Defeito reproduzido
O manipulador de formulário já validava perfil, sessão, tela e objeto de estado, mas duas decodificações de imagem simultâneas no mesmo perfil ou uma troca de formulário na mesma sessão podiam satisfazer essa validação. Uma conclusão antiga ainda podia sobrescrever a escolha mais recente, inclusive depois de remoção do avatar. Além disso, salvar ou remover o avatar ignorava o retorno de `save()`: uma falha de armazenamento deixava a mudança somente em memória, e a submissão afirmava que o perfil estava atualizado.

## Proposta focal
- A revisão da edição e a referência ao formulário original são verificadas antes da decodificação ser aplicada e antes de apresentar erro. Uma nova submissão ou remoção invalida trabalhos antigos; recriar o formulário invalida a edição anterior.
- A remoção também exige perfil, sessão, tela e objeto atuais. A atualização da identidade conserva a referência anterior e a restaura se `save()` retornar falso. Em falha de persistência, o formulário continua aberto e o aviso deixa claro que os dados anteriores foram mantidos.
- O bitmap recebido é fechado em `finally`, inclusive quando a edição se torna obsoleta. A validação existente de MIME, tamanho, imagem WebP e nome continua intacta.
- Não há mudança de identificadores, armazenamento remoto, escolha de herói, poderes, XP, cânone, regras acadêmicas ou pontuação.

Aplique **após** as propostas anteriores da composição 07h; o ramo `clearavatar` pertence à mesma linha de despacho usada também por outros patches históricos.

## Evidência reproduzível
```sh
STRUX_HTML=index.html node --test scripts/test-profile-identity-confirmation.cjs
git apply --check patches/profile-identity-confirmation-v23.patch
git apply patches/profile-identity-confirmation-v23.patch
STRUX_HTML=index.html node --test scripts/test-profile-identity-confirmation.cjs
```

Antes: **2/8**. Depois: **8/8**, incluindo confirmação de alteração sem perda de identidade, rollback de salvar e remover, submissões concorrentes, formulário substituído, remoção durante decodificação, troca de perfil e ações fora da tela. O teste executa os manipuladores reais extraídos em Node VM com estado, formulário, decodificação e armazenamento simulados. As quatro suítes existentes de heróis/onboarding/poderes/narrativa também passaram. Composição isolada após o patch: SHA-256 5c0d725aedcc40f44e0096bb3525542af0cdee9ddb28e525ebb2acb9183e08db.

Não há teste integral em navegador, cadastro real, acesso ao servidor ou implantação. É proposta de correção no candidato integrado, não alteração já publicada.
