# STRUX — base visual compartilhada (2027-01-01)

Módulo isolado de apresentação, preparado a partir do index.html V340 com estilos de poderes V22. Não muda o banco de questões, cálculos, saves, personagens, regras de batalha nem as cores de capítulo.

## Aplicação na cópia mais recente
Na raiz do repositório, com Python 3.8 ou superior:
```sh
python3 design/integrate_ux.py
python3 design/integrate_ux.py --check
git diff --stat
git diff -- index.html
```
O integrador insere (ou substitui) somente o bloco de estilo identificado; mantém o HTML restante byte a byte, sem reformatar as artes incorporadas. O modo --check não grava. Depois de testar, versionar index.html junto com a fonte CSS. A publicação existente não executa automaticamente o integrador; sem essa etapa o jogo publicado não muda.

## Aceitação antes de publicar
- Em Carga Axial, Torque e Flexão, percorrer apresentação, mapa, missão, questão, batalha e retorno por teclado.
- Confirmar foco visível nas opções, botões, campos, navegação e detalhes; confirmar o vermelho na Flexão e preservação das demais paletas.
- Verificar em 360, 390, 768 e 1440 px: menus, opções, lista de regiões, diagramas e gráficos sem sobreposição; confirmar mapa centrado e pontos clicáveis.
- Confirmar que a navegação de Flexão fica em duas colunas no celular e que o percurso e os nomes das regiões continuam acessíveis.
- Confirmar que a remoção do brilho decorativo contínuo não remove o mapa, marcadores, feedback ou animações dos poderes.
- Testar movimento reduzido e opção interna de movimento desligado.
- Testar a seleção de Kiavi/Rien, desbloqueio de poderes e flecha de Boj; conferir pontuação, progresso e resultados científicos sem mudanças.
- Executar a suíte de testes existente, se disponível; repetir o integrador e confirmar ausência de diferenças.

## Situação
Módulo e integrador preparados; integração no HTML e testes de navegador pendentes. Não é uma certificação de conformidade WCAG.

## Revalidação na evolução V23 — 02/01/2027

A base `045ca8ee1a688cdd1ca921edddb334554e51eb68` foi integrada localmente: o único delta é o bloco de estilo (+3.303 bytes); sua remoção reproduz o HTML original byte a byte. O integrador continua idempotente e agora recusa declarações alternativas/duplicadas e blocos de estilo malformados antes da escrita. Execute `python3 -m unittest discover -s design -p test_integrate_ux.py` (6 grupos aprovados; 3 casos de regressão antes da correção). As quatro suítes de heróis/narrativa passaram localmente e devem ser repetidas após integração definitiva. O patch da PR #15 não se aplica diretamente nesta base; seus 22 testes não são atestados pelo integrador visual. Navegador real ainda pendente. Nenhuma publicação, alteração de dados ou validação WCAG foi realizada.
