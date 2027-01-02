# Perfis de jogador — STRUX

**Versão:** V17 (beta)  
**Data:** 2027-01-01  
**Escopo:** identidade visual selecionável no perfil do jogador.

## Personagens

| Campo | Kiavi | Rien |
|---|---|---|
| Identidade visual | Verde | Azul |
| Poderes | Chute de impacto e teias | Ondas sonoras |
| Personalidade e interesses | Aventureira, exploradora e festeira | Música, mar e artes |
| Arte oficial | `docs/assets/characters/kiavi.jpg` | `docs/assets/characters/rien.jpg` |

Os retratos do repositório são versões JPEG otimizadas para a interface. Os arquivos originais enviados para o projeto permanecem como referência de arte.

## Comportamento da interface

- A seleção fica disponível em **Meu Perfil**, em dois cartões com retrato, nome, poderes e descrição.
- O personagem selecionado recebe indicação visual e passa a aparecer no avatar do perfil.
- A pessoa pode alternar entre Kiavi e Rien a qualquer momento.
- A opção **Usar meu avatar pessoal** limpa somente a escolha oficial e restaura o avatar pessoal, se houver.
- A imagem pessoal continua armazenada como alternativa; escolher um personagem oficial não a apaga.
- A seleção não altera questões, cálculos, pontuação, XP, moedas, conquistas, dificuldade ou progressão das campanhas.

## Persistência e compatibilidade

A escolha usa o estado de identidade já existente no perfil:

- Campo: `identity.character`.
- Valores aceitos: `kiavi`, `rien` ou string vazia.
- Persistência: mecanismo local já utilizado pelo estado de expansão do STRUX.
- Compatibilidade: perfis antigos sem o campo são normalizados para string vazia; nenhuma migração de banco de dados é necessária.
- A seleção não substitui `identity.name` nem `identity.picture`.

**Limite atual:** a escolha segue a persistência local já usada pelo perfil. Sincronização específica dessa preferência entre dispositivos não é declarada nesta versão.

## Critérios de validação

A validação automatizada verifica a sintaxe do script principal com `node --check` e confirma a integridade dos dois arquivos JPEG.

1. Perfil antigo abre sem erro e sem perda de progresso.
2. Selecionar Kiavi atualiza o cartão e o retrato do perfil.
3. Selecionar Rien substitui a escolha anterior e atualiza o retrato.
4. Reabrir o jogo no mesmo dispositivo mantém a escolha.
5. Usar avatar pessoal limpa apenas `identity.character`.
6. Editar nome ou imagem pessoal preserva a escolha do personagem.
7. Layout funciona em desktop e celular e respeita preferência por movimento reduzido.
