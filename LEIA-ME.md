# Arcane City

RPG de mundo aberto para o navegador do celular: uma cidade comum e uma magia que quase ninguém vê.

## Entrega 3, carro e trabalhos

- Prédios refeitos: blocos inteiros, com fundos, telhados e terraços fechados. A borda da cidade ganhou quarteirões completos.
- O mago não atravessa mais as paredes, a pé ou voando.
- Cores mais vivas, com céu azul e menos névoa.
- Carros para dirigir, com marcha a ré, freio de mão, faróis e buzina.
- Dois trabalhos que pagam, com oito tipos de serviço. Entregador: comum, frágil, expressa, no telhado e rota de três paradas. Motorista: levar um carro, levar com pressa e volta de revisão.
- Dinheiro, níveis nos trabalhos, mapa do bairro e progresso guardado no aparelho.

Do mapa corrigido da Entrega 2:

- Travessa dos Fundos e quintal entre as casas, com chão, portas, janelas, varais e poço. Ligam a praça, o beco e a rua principal.
- Cidade visível de qualquer altura, também ao descer do voo.
- Portão da praça livre e aviso onde a cidade termina.

Da Entrega 2:

- Bairro: a rua principal, a Rua do Poente, a Praça do Relógio e a Biblioteca do Arco.
- Voo: decolar, subir, descer, acelerar e pousar em ruas e telhados.
- Doze centelhas arcanas no alto do bairro. A cada três, o voo rápido fica mais rápido.
- Personagem com movimento mais solto ao andar, correr, virar, saltar e pousar.

Da Entrega 1: telecinese, as três pedras rúnicas e o arco do largo, gráficos em quatro níveis e medidor de fluidez.

O jogo guarda no aparelho os ajustes, o dinheiro, os níveis de trabalho e as centelhas.

## Como jogar

| Ação | Celular | Computador |
|---|---|---|
| Andar | Dedo do lado esquerdo | W, A, S e D |
| Olhar | Dedo do lado direito | Arrastar com o mouse |
| Correr | Botão Correr | Shift |
| Saltar | Botão Saltar | Espaço |
| Voar e pousar | Botão Voar, ou dois toques em Saltar | F |
| Subir e descer no voo | Subir e Descer | Espaço e C |
| Voo rápido | Botão Correr | Shift |
| Erguer e arremessar | Botão Telecinese | E |
| Soltar | Botão Soltar | Q |
| Aproximar e afastar | Perto e Longe | Roda do mouse |
| Entrar no carro, pegar e entregar | Botão que aparece no meio da tela | E |
| Acelerar, frear e dar ré | Acelerar e Frear | W e S |
| Virar | Dedo do lado esquerdo | A e D |
| Freio de mão | Botão Mão | Espaço |
| Buzina | Botão Buzina | H |
| Sair do carro | Botão Sair | G |
| Trabalhos | Botão da maleta, no alto | T |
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
- `codigo-fonte/`, quando enviada: o projeto completo. Comece por `LEIA-PRIMEIRO.md`.
