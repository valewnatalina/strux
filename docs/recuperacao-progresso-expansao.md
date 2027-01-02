# STRUX — recuperação de partida da expansão

**CHG-012 / RNF-003**, revisão parcial para validação, 31/12/2026.
Base auditada: `c59586e2595d9f42ca714399acabb3312142fcba` (V59).

## Defeito reproduzido

A função `normalize` aceitava partidas locais no modo região sem região válida.
Ao retomar, `play` pressupõe uma região existente para renderizar o título.
Também aceitava IDs herdados do protótipo como se fossem questões e eventos
sem identificador reconhecido. Estes cenários foram reproduzidos em dados
sintéticos; não se verificou perda de dados de jogadores reais.

## Correção proposta

- Validar IDs próprios do catálogo e as referências obrigatórias por modo.
- Descartar somente a partida inconsistente, preservando XP, recompensas,
  regiões e demais campos válidos.
- Guardar cópia íntegra do JSON original junto à chave do perfil antes de
  permitir novo salvamento. Se a cópia falhar, manter o progresso legível sem
  sobrescrever o original; o perfil auxiliar também evita gravação nesse caso.
- Não alterar esquema local, autenticação, pontuação, questão, IDs ou banco.

## Evidências

`node --test tests/expansion-resume.cjs`: 8/8 testes em VM isolada;
3 casos do conjunto inicial falhavam na origem e passam após a alteração.
Inclui região e evento válidos, valores ausentes/inválidos, IDs inexistentes,
partida de treino, backup, falha de backup e ausência de backup desnecessário.
`node --check -` nos scripts inline: 11/11.

Nenhum teste de ponta a ponta com conta real, alteração do banco ou publicação
em produção. A restauração definitiva entre dispositivos continua pendente.

## Aplicação da proposta

Nesta branch de revisão o HTML não foi substituído. Execute `git apply --check patches/expansion-resume-v59.patch`, depois `git apply patches/expansion-resume-v59.patch` em uma cópia de trabalho e `node --test tests/expansion-resume.cjs`. O patch foi validado localmente sobre a base indicada; o push direto do HTML não estava autenticado.

## Revisão 1.1 — efeitos colaterais na leitura do perfil

A revisão do patch (ainda não incorporado) encontrou quatro falhas reproduzíveis
em 15 testes: resumo escrevia backup, crédito duplicado escrevia backup, falha
de backup ocultava XP legível e crédito em estado aberto podia premiar XP
transitório quando salvamento estava pausado ou falhava.

A leitura/normalização passou a ser pura. O backup ocorre na recuperação
explícita ou imediatamente antes de alteração necessária, após a verificação
de duplicidade e capacidade. Crédito aberto só altera estado em memória após
gravação bem-sucedida; falha mantém XP anterior e sinaliza salvamento pausado.
O resultado de resposta já confirmada pelo servidor não é reenviado por
causa de falha do bônus local.

Verificação em checkout limpo da base com patch aplicado: 15/15 ensaios
unitários, incluindo os 8 anteriores, aprovados. O verificador estático
do PR #4 confirma 4/4 partes e 54/54 scripts inline (portal 11, jogo 43).
Continua sendo proposta offline, sem teste no navegador, merge, deploy ou
acesso de produção. Não é reparo de cadastro.
