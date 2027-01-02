# STRUX · padrão de recursos gráficos

Referência complementar ao [README](../README.md).

## Identidade visual

- Identidade documental em roxo e verde; manter a cor própria de cada campanha (Flexão: vermelho).
- Preservar as artes aprovadas, linguagem de mangá/aventura e identidade individual. Não redesenhar nem remover fundos sem revisão artística.
- Perfil final: PNG RGBA, 512 × 512 px, proporção 1:1, centralizado, sem legenda embutida, transparente quando a arte permitir. Mestre preferencial de 1024 × 1024 px ou maior quando houver resolução nativa; não inventar detalhes por ampliação.
- Poses originais sem recompressão; PNG ou WebP conforme fonte. PNG para derivados com transparência; JPG/WebP para screenshots e banners; SVG para diagramas e ícones vetoriais.
- Nomes em minúsculas, sem acentos, com hífens. Guardar fontes e derivados separadamente.

## Inventário

O [manifesto](assets/characters-manifest.json) registra 11 personagens, caminhos, fontes e estado. Quatro PNGs foram copiados byte a byte para as novas pastas; dimensões, enquadramento e transparência ainda precisam de revisão. Os arquivos legados continuam disponíveis.

As quatro poses de Boj e dez poses dos cães foram extraídas do index.html do commit identificado no manifesto, preservando o WebP original. A numeração dos cães segue a ordem do jogo; a primeira pose é usada provisoriamente como perfil. A escolha definitiva requer revisão visual.

Kiavi e Rien são perfis implementados na revisão de main e9d38f31: Kiavi tem poderes de chute e teias, gosta de festas e aventuras; Rien trabalha com ondas sonoras, gosta de música, mar e artes. Seus JPEGs oficiais otimizados são preservados como fontes provisórias; a versão PNG ideal deve partir das artes-mestre, não de uma ampliação desses JPEGs. Consulte [perfis do jogador](perfis-jogador.md).

## Organização

```text
docs/assets/
  characters/profiles/
  villains/profiles/
  villains/poses/
  companions/profiles/  # quando houver PNGs aprovados
  companions/poses/
  characters-manifest.json
  capa.jpg
```

Pastas futuras: characters/poses/, ui/icons/, ui/badges/, screenshots/, banners/. Criar quando houver arquivos reais. Manter referências legadas enquanto necessárias.

## Conversão reproduzível

Na raiz do clone, com Python 3 e Pillow:

```sh
python -m pip install Pillow
python tools/prepare_profiles.py
python tools/prepare_profiles.py --write
```

Sem --write, o utilitário verifica as fontes; com --write, gera PNGs derivados quadrados para as fontes disponíveis, preservando a proporção e sem ampliar a arte. Margens são transparentes, mas o fundo existente na arte permanece (não há recorte semântico). Os PNGs existentes nas novas pastas podem ser regenerados; revisar o diff antes de versionar. Conversão não recupera detalhes perdidos no WebP. Depois de aprovar, atualizar os caminhos de prévia e estados no manifesto e README.

## Checklist de publicação

1. Confirmar arte oficial e autorização de publicação.
2. Conferir rosto, paleta, proporções, enquadramento e bordas.
3. Conferir transparência em fundos claros e escuros.
4. Verificar caminhos, alt text, formato e tamanho.
5. Atualizar manifesto, galeria e histórico na mesma revisão.
6. Capturar telas reais do jogo para mapas, batalhas e laboratórios, sem dados de usuários.
7. Revisar PR antes de publicar.

## Escopo e limites

Somente documentação, artes já presentes no repositório e ferramenta de preparação local. O index.html, binários e backend não foram alterados. A conversão WebP/JPEG → PNG ainda não foi executada; as prévias originais continuam disponíveis. O código e os testes das alterações paralelas foram preservados na reconciliação com main.