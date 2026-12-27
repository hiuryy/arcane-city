# Arcane City

RPG de mundo aberto para o navegador do celular: uma cidade comum e uma magia que quase ninguém vê.

## Entrega 1

- Uma rua de 120 metros e um largo, com câmera em terceira pessoa.
- Andar, correr e saltar.
- Telecinese: erguer, levar e arremessar objetos.
- As três pedras rúnicas e o arco do largo.
- Gráficos em Baixa, Média, Alta e Ultra, com medidor de fluidez.

Esta entrega guarda os ajustes, mas ainda não guarda o progresso.

## Como jogar

| Ação | Celular | Computador |
|---|---|---|
| Andar | Dedo do lado esquerdo | W, A, S e D |
| Olhar | Dedo do lado direito | Arrastar com o mouse |
| Correr | Botão Correr | Shift |
| Saltar | Botão Saltar | Espaço |
| Erguer e arremessar | Botão Telecinese | E |
| Soltar | Botão Soltar | Q |
| Aproximar e afastar | Perto e Longe | Roda do mouse |
| Pausa e ajustes | Botão do alto, à direita | Esc |

## Como rodar

É um site estático: basta publicar todos os arquivos desta pasta juntos. Para testar no computador, abra um terminal na pasta, rode `python3 -m http.server 8000` e acesse `http://localhost:8000`. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos do jogo.

Precisa de um navegador com WebGL 2, como o Chrome atualizado.

## Arquivos

- `index.html`, `estilo.css`: tela e botões.
- `jogo.js`: o jogo e a engine Babylon.js.
- `cidade.pac`, `objetos.pac`, `mago.pac`: modelos, texturas e sons.
- `fisica.wasm`: física Havok.
- `versao.json`: evita que o celular mostre uma versão antiga.
- `CREDITOS.txt`: autores e licenças.
