# STRUX — figuras conceituais de Flexão

Base: `045ca8ee1a688cdd1ca921edddb334554e51eb68` (portal V340, evolução V23).
Data: 2027-01-02. Estado: proposta de integração, não publicada.

## Escopo

Adaptação parcial da PR #20: duas figuras técnicas SVG para as questões conceituais F05 e F26. Os diagramas apresentam somente as condições geométricas iniciais e não antecipam o fenômeno ou eixo solicitado. A resolução, enunciados, gabaritos, pontuação, IDs, progressão e as outras 88 figuras permanecem intactos. O desenho responsivo usa o renderizador `Renderer.figure(q.art,q.id)`, a classe original `v180-flex-figure` e conserva o botão de ampliação.

## Verificação

Aplicar `patches/flexao-focused-figures-v23.patch` em cópia limpa da base e executar `node --test tests/flexao-focused-figures-v23.cjs`. Antes: 2/4 contratos. Depois: 4/4. Foram exercitados o caminho novo dos dois IDs, a delegação ao renderizador original de todos os 88 IDs restantes e a delegação para ID desconhecido. Em inspeção geométrica por Inkscape com os SVGs reais em viewBox 640 × 252, os seis rótulos ficaram dentro da caixa. CSS original confirma largura de 100% e altura automática. Verificação do Chromium nesta máquina bloqueada pela ausência do binário executável; E2E, zoom efetivo e inspeção humana das questões completas permanecem pendentes.

## Integração

Patch localizado somente no renderizador da ilustração; não reaplicar o patch histórico completo da PR #20 sobre ele. Validar concorrência com outras propostas sobre uma cópia única do portal e executar testes integrados. Rollback: aplicar a reversão do patch na mesma base, sem modificação de dados ou de arquivos de mídia.
