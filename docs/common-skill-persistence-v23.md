# STRUX — Integridade das habilidades comuns na jornada

**Base de verificação:** `045ca8ee1a688cdd1ca921edddb334554e51eb68` (evolução V23; portal V340).
**Situação:** proposta local; não publicada.

## Defeito

O acionador `use` do combate atual altera energia, escudo, tempo ou dica e registra a habilidade como usada antes de chamar `save()`; ignora o resultado da escrita. Em caso de quota ou indisponibilidade do armazenamento local, o benefício fica ativo na sessão apesar de não ter sido gravado. Além disso, o rascunho da resposta só é capturado quando a tela é reconstruída, após a primeira escrita. O acionador também não verifica se a tela atual é a de partida.

## Proposta

`patches/common-skill-persistence-v23.patch` altera somente esse acionador:
- exige a tela `play` e mantém os modos restritos, a regra de uma ativação e os limites de energia e tempo;
- captura o rascunho atual da questão antes de persistir;
- se a escrita falhar, restaura os campos e a lista de habilidades utilizadas; mantém o rascunho capturado e mostra aviso, sem som nem reconstrução da tela.

Não altera o cálculo de respostas, XP, pontuação, regras acadêmicas, personagens, IDs de saves ou contratos remotos.

## Evidência

A suíte `scripts/test-common-skill-persistence.cjs` executa o bloco real de acionamento com dependências simuladas. Resultados: 2/5 grupos aprovados na base e 5/5 após aplicar a proposta, incluindo os quatro tipos de habilidade, falha de escrita, acionamento fora da tela, restrições e limites. A proposta também foi aplicada em cópia do candidato integrado anterior (#3, #22, #24, #25, #26, #27), onde os mesmos 5 grupos passaram. Os quatro scripts preexistentes de heróis e narrativa passaram na base corrigida. Não houve acesso remoto a banco de dados, cadastro ou alteração de progresso de usuários reais.

## Reprodução

```sh
node scripts/test-common-skill-persistence.cjs
patch -p1 < patches/common-skill-persistence-v23.patch
node scripts/test-common-skill-persistence.cjs
```

A confirmação de interface em navegador, com formulário de resposta em preenchimento e falha de quota simulada, é critério pendente para publicação; verificar também se a tentativa frustrada mantém o aviso de armazenamento e não reproduz um som de êxito.
