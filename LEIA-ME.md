# Arcane City

RPG de mundo aberto para o navegador do celular: uma cidade comum e uma magia que quase ninguém vê.

## Entrega 6, floresta e magia ancestral

- Um portal de pedra no começo da rua principal leva ao Bosque Antigo, uma floresta com trilhas, riacho, ruínas e árvores gigantes.
- Três provas: voar pelos anéis do vento, acender os braseiros e devolver as pedras aos pedestais. Cada uma paga e acende um monolito.
- Com os três monolitos acesos, o Guardião da floresta aceita o desafio. Vencer ensina o Raio ancestral.
- Sombras guardam os acampamentos, e a luta acontece ali mesmo, com espada, chamas e raio.
- Cinco baús e oito vestígios de magia para achar. Um dos baús só abre caminho com o raio.
- O raio também funciona na cidade.
- Primeira abertura mais leve: cerca de 20 MB, no lugar de 28.

Da Entrega 5:

- A alfaiataria da Rua do Arco abre pela porta. No provador, você vê a roupa no espelho antes de pagar: casaco, modelo, forro, cachecol, calça e botas.
- No balcão há oito amuletos, com efeito de verdade em corrida, salto, voo, magia, luta ou pagamento, e três poções.
- Mochila no alto da tela, para trocar os dois amuletos em uso e tomar poções.
- Biblioteca maior, com o teto mais alto e mesas de leitura.
- Arena do duelo nova, com colunas de mármore, cúpula de estrelas e arquibancada.

Da Entrega 4:

- A Biblioteca do Arco abre pela porta da frente. Dentro há salão, mezanino e estantes para explorar.
- Três páginas perdidas completam o Livro das Chamas, que ensina um poder novo.
- As chamas acendem as piras da biblioteca e abrem o salão de duelo.
- Duelo de treino contra a Sentinela, com espada, defesa, esquiva e chamas. Ela volta mais forte a cada vitória, e cada vitória paga.

Da Entrega 3:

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

O jogo guarda no aparelho os ajustes, o dinheiro, os níveis de trabalho, as centelhas, as chamas, as vitórias no duelo, o que você fez na floresta, o raio, as roupas, os amuletos e as poções.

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
| Lançar chamas, depois de aprender | Botão Chamas | R |
| Lançar o raio, depois de aprender | Botão Raio | V |
| Duelo: golpe | Botão Golpe | J |
| Duelo: defender | Segurar Defender | Segurar K |
| Duelo: esquivar | Botão Esquiva | L ou Espaço |
| Duelo: tomar chá | Botão Chá | H |
| Entrar no carro, em portas, pegar e entregar | Botão que aparece no meio da tela | E |
| Acelerar, frear e dar ré | Acelerar e Frear | W e S |
| Virar | Dedo do lado esquerdo | A e D |
| Freio de mão | Botão Mão | Espaço |
| Buzina | Botão Buzina | H |
| Sair do carro | Botão Sair | G |
| Trabalhos | Botão da maleta, no alto | T |
| Mochila | Botão da mochila, no alto | I |
| Pausa e ajustes | Botão do alto, à direita | Esc |

## Como rodar

É um site estático: basta publicar todos os arquivos desta pasta juntos. Para testar no computador, abra um terminal na pasta, rode `python3 -m http.server 8000` e acesse `http://localhost:8000`. Abrir o `index.html` com dois cliques não funciona, porque o navegador bloqueia a leitura dos arquivos do jogo.

Precisa de um navegador com WebGL 2, como o Chrome atualizado.

## Arquivos

- `index.html`, `estilo.css`: tela e botões.
- `jogo.js`: o jogo e a engine Babylon.js.
- `cidade.pac`, `interior.pac`, `objetos.pac`, `mago.pac`: modelos, texturas e sons.
- `floresta.pac`: a floresta. Só é baixado na primeira vez que você atravessa o portal.
- `fisica.wasm`: física Havok.
- `versao.json`: evita que o celular mostre uma versão antiga.
- `CREDITOS.txt`: autores e licenças.
- `codigo-fonte/`, quando enviada: o projeto completo. Comece por `LEIA-PRIMEIRO.md`.
