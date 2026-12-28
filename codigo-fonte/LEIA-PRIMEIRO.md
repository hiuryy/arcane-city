# Arcane City: código-fonte e passagem

RPG de mundo aberto em português, para o navegador do celular (alvo: Galaxy S23 Ultra). Uma cidade comum onde a magia existe em segredo.

O site publicado fica na raiz do repositório. Esta pasta, `codigo-fonte`, é de onde ele sai. **Nunca edite o `jogo.js` da raiz:** ele é gerado a partir de `game/src`.

## Antes de mexer

- Uma IA por vez. Se duas mexerem ao mesmo tempo, uma apaga o trabalho da outra.
- Fim do dia de trabalho: envie o fonte para esta pasta, mesmo incompleto, e diga em "Em andamento" o que está pela metade.
- Terminou uma entrega: envie o site gerado para a raiz **e** o fonte para esta pasta, e atualize a seção "Situação" abaixo.
- O repositório é público. Não coloque dados pessoais, senhas nem arte sem licença livre.

## Situação

### Funciona

- Bairro com a rua principal, a Rua do Poente, a Travessa dos Fundos, um quintal, a Praça do Relógio e a Biblioteca do Arco.
- Mago com andar, correr, saltar, voar e pousar, em ruas e telhados. Casaco e cachecol com movimento próprio.
- Telecinese: erguer, mover, aproximar, afastar e arremessar. Enigma das três pedras rúnicas, que abre o arco do largo.
- Doze centelhas no alto do bairro. A cada três, o voo rápido acelera.
- Toque no celular, teclado e mouse no computador, quatro níveis gráficos (Baixa, Média, Alta e Ultra) e medidor de FPS.
- Carros para dirigir (`carro.js`): entrar pela porta, acelerar, frear, ré, freio de mão, buzina, câmera própria e batidas.
- Dois trabalhos com oito tipos de serviço (`trabalhos.js`, endereços em `lugares.js`), dinheiro, níveis e mapa do bairro (`mapa.js`).
- Progresso guardado no aparelho (`guardar.js`): dinheiro, níveis de trabalho e centelhas, em duas cópias alternadas. O enigma das pedras ainda não é guardado.
- Prédios fechados por todos os lados, com colisão que acompanha a forma (`tools/rua/solidos.mjs`), e quarteirões na borda (`tools/rua/borda.mjs`).
- Biblioteca por dentro (`biblioteca.js`, `interior.js`): entra pela porta, com vestíbulo, salão, mezanino e abside. Três páginas soltas completam o Livro das Chamas, que ensina o segundo poder (`chamas.js`). As chamas acendem três piras, e elas abrem a porta do salão de duelo.
- Duelo de treino (`duelo.js`, `esgrima.js`) contra a Sentinela, uma armadura encantada: golpe, defesa, aparada, esquiva, chamas, barra de vida, vitória, derrota e desistência. A cada vitória ela volta mais forte, e o prêmio em dinheiro sobe.
- Alfaiataria da Rua do Arco por dentro (`loja.js`, `interior_loja.js`): provador com espelho de verdade, onde se prova antes de pagar, e balcão com oito amuletos e três poções. As peças e os efeitos ficam em `itens.js`; as cores da roupa, em `roupas.js`.
- Mochila: até dois amuletos em uso ao mesmo tempo, com efeito em corrida, salto, voo, telecinese, chamas, duelo e pagamento. As poções valem por um tempo.
- Floresta afastada, o Bosque Antigo (`floresta.js`, `bosque.js`): entra pelo portal no começo da rua principal. Três provas (`bosque.js`), cinco baús, oito vestígios, sombras e o Guardião. O pacote `floresta.pac` só é baixado na primeira visita.
- Luta fora do salão (`combate.js`), com a mesma espada do duelo, contra sombras e contra o Guardião.
- Raio ancestral (`raio.js`), o terceiro poder, ganho ao vencer o Guardião. Racha pedras marcadas e funciona também na cidade.
- Chamas, raio, provas, baús, páginas, piras, vitórias, roupas, amuletos e poções também ficam guardados.

### Entrega 7, rua viva: pronta

O fonte sobe ao fim de cada dia de trabalho, mesmo incompleto, e por isso esta pasta pode estar adiante do site da raiz. Só leve `dist` para a raiz quando a entrega estiver testada.

**Pronto e testado (Média), por item do escopo:**

| Item | Onde | Teste |
|---|---|---|
| Moradores (14): corpos, gestos, caminhos e rotina | `gente.js`, `rotas.js`, `passeio.js`, `moradores.js`, `falas.js`, `game/assets_gente` | `moradores` |
| Reações: olhar o voo, acenar de volta, susto com magia, explosão e batida de carro, comentário do dia seguinte | `moradores.js`, `feitos.js` | `reacoes` |
| Pedidos, um por morador, com recompensa e fala nova | `pedidos.js`, `conversa.js` | `pedidos` |
| Reputação: 4 níveis (0, 3, 7 e 12 feitos), desconto de 0, 5, 10 e 20% na alfaiataria | `conversa.js`, `loja.js` | `pedidos` |
| Relógio do jogo com dia da semana, sino, feirinha de sábado, pombos, gato com três segredos, banco para descansar | `relogio.js`, `praca.js`, `bichos.js` | `praca` |
| Desafios da cidade: prova de voo, tiro ao alvo e corrida de carro | `desafios.js` | `desafios` |
| Som por lugar e passos por superfície | `audio.js`, `praca.js` | `praca` |
| Progresso no formato 2, migração do formato da Entrega 6 e código de texto | `guardar.js` | `node tools/testa_salvo.mjs` com `tools/roteiros/salvo_entrega6.json` |
| Média para quem nunca mexeu e rebaixamento abaixo de 40 FPS | `principal.js`, `graficos.js` | |
| Barra do celular: puxar a barra não refaz a imagem; com a cortina de avisos aberta ou em outro aplicativo, jogo e som param e voltam no mesmo ponto | `tela.js` | `node tools/testa_tela.mjs` |
| O que está atrás dos prédios não é desenhado | tabelas `visaoObj` e `visaoMalha` em `mundo.json`, lidas em `mundo.js` | `ocultos` |

**Peso das vistas** (roteiro `peso_gente`, chamadas de desenho e mil triângulos por quadro). Em Média, a pior vista é o arco, com 279 e 760; as outras ficam entre 110 e 259 chamadas. Em Alta, o arco chega a 397 e 1.054, acima da meta.

**Testado pelo dono no S23 Ultra em 27/12:** a travadinha ao puxar a barra sumiu, e a rua cheia parece rodar a 60 FPS.

**Ainda não é guardado:** o enigma das pedras rúnicas.

### Entrega 7 corrigida: pronta

Três consertos pedidos por ele depois de jogar a Entrega 7:

| Conserto | Onde | Teste |
|---|---|---|
| Morador não trava: segue a rotina depois da conversa, entra na própria loja depois de um pedido e sai de novo. Ninguém fica parado à toa: só passa mais tempo no lugar quem está sentado ou conversando com um vizinho | `moradores.js`, `rotas.js`, `conversa.js` | `travados` (`CENA=livre`, `conversa`, `estorvo`, `feira`, `fila` ou `pedido`) |
| Mapa grande: abre ao tocar no mapa do canto (M no teclado), amplia com dois dedos, mostra lugares, moradores e desafios, e marca um caminho. Vale também no bosque | `atlas.js` | `atlas` |
| Magias em um botão só, no canto. O botão Magias, acima dele, troca entre as aprendidas. Magia, corrida e voo só valem num toque parado: passar o dedo por cima gira a câmera | `magias.js`, `controles.js` (`data-toque`) | `atlas`, `toque`, `node tools/testa_hud.mjs` |

### Entrega 7.2, café do Otávio: pronta

O Café Meia-Lua, na Rua do Arco, abre pela porta. Lá dentro o Otávio fica no balcão, cumprimenta e serve, e até dois moradores sentam às mesas. Teste: roteiro `cafe` (`FOTOS=1` grava as fotos).

| Item | Preço | Efeito |
|---|---|---|
| Café da casa | R$ 6 | enche a vida e dá mais 25 de vida nas lutas por 10 minutos |
| Espresso duplo | R$ 9 | chamas e raio recarregam 25% mais rápido por 5 minutos |
| Bolo de canela | R$ 8 | recupera 2 de vida por segundo nas lutas por 10 minutos |
| Café para viagem | R$ 12 | vai para a mochila e devolve 60 de vida no meio da luta |

- **Preços:** o desconto da reputação vale aqui também. Café para viagem e chá dividem o limite de três por luta.
- **Regras e efeitos:** em `itens.js` (`CAFES`) e `loja.js` (`A.servir`). O salão e o balcão ficam em `salas.js`.
- **Guardado:** o que foi comprado e os efeitos em andamento voltam ao reabrir. O progresso da Entrega 7 abre normalmente.
- **Moradores:** depois de uma conversa, o morador não puxa papo com o vizinho ao lado; ele sai dali. Era o que ainda segurava alguns por até 36 segundos. Com o mago parado na frente, ele dá a volta em uns 2 segundos, e na calçada estreita passa espremido em até 6. Quem vê o mago voar e depois pousar no telhado agora lembra das duas coisas.

**Como abrir outro estabelecimento:** modele o salão em `tools/interior/<nome>.mjs` com as peças de `salao.mjs`, copie o caminho do `cafe` em `luz.mjs` e `empacotar.mjs`, e chame `criarSala(...)` com um X livre (1540, 1580 e assim por diante). `criarCafe` é o modelo de porta, balcão, falas e morador hospedado.

### Falta, nesta ordem

Ordem e escopo definidos pelo dono do jogo em 27/12/2026, à noite: consertos (feitos), café do Otávio (feito), melhoria de imagem, bosque vivo e, depois, o editor de personagem.

#### 1. As outras lojas por dentro

Pedido dele: entrar nos estabelecimentos, "sejam jogáveis". O café foi o primeiro. As outras lojas fazem parte do pedido, e o encaixe na ordem está proposto a ele: uma ou duas por entrega, cada uma com algo de verdade para comprar ou fazer. Dono de cada uma: `CASA` em `moradores.js`.

#### 2. Melhoria de imagem

DLSS não existe no celular. A ideia aceita por ele: desenhar um pouco menor, ampliar e realçar a nitidez, e gastar a folga em luz e detalhes, com um botão de ligar e desligar nos ajustes para comparar. Manter 60 FPS em Média, que hoje desenha a 80% com FXAA (`graficos.js`). Se não valer a pena, mostrar a ele as imagens lado a lado.

#### Referência: escopo da Entrega 7, rua viva (feita)

Em ordem de importância:

1. **Morador que reage, não só anda:** olhar para o mago voando, acenar de volta, se assustar com magia e com carros batendo, comentar o que o jogador fez ("vi você no telhado ontem").
2. **Pedidos curtos com as magias que já existem, um por morador:** buscar objeto no telhado com telecinese, acender lamparinas com chamas, rachar pedra com raio, entregar encomenda a pé. Recompensa em dinheiro e fala nova.
3. **Reputação simples:** os moradores conhecem o jogador pelo nome, as falas mudam depois das provas do bosque e do raio, e a alfaiataria dá desconto.
4. **Eventos de rua com relógio:** sino da Praça do Relógio em hora certa, com moradores parando e olhando; feirinha em um dia da semana; revoada de pombos quando o jogador pousa na praça; gato que foge e pode ser seguido até um segredo.
5. **Magia em segredo com reação, sem punição:** usar magia na frente de morador gera espanto e comentário, sem medidor punitivo.
6. **Som da cidade por lugar:** murmúrio perto da praça e da loja, pássaros de manhã, passos que mudam por superfície (pedra, madeira, grama).

Cuidados técnicos da mesma entrega:

- **Desempenho dos moradores:** a cidade já passava da meta nas piores vistas antes deles. Animação por distância, rotina atualizada em passos espaçados, materiais reaproveitados, sem corpo de física por morador e teto de moradores vivos por região.
- **Padrão gráfico:** Média para quem nunca mexeu, e rebaixamento automático mais sensível, perto de 40 FPS e não só abaixo de 26.
- **Progresso guardado:** migração de formato testada com um progresso real da Entrega 6 **antes** de mudar o formato para os pedidos, e código de texto para levar o progresso a outro aparelho.

#### 3. Entrega 8: bosque vivo

**Começado e guardado de lado** em `guardado/bosque-em-andamento.zip`; leia o `LEIA.md` de dentro dele antes de juntar.

- **Cenário que responde às magias existentes:** raio racha pedra comum com minério; chamas queimam arbusto ou árvore morta marcados e revelam baú ou caminho; telecinese balança árvore e derruba fruta que cura.
- **Fogo só em pontos marcados,** com teto de partículas e tronco carbonizado sólido.
- **Fauna com função:** fada guia até um baú, duende rouba moeda e foge, cervo e corvo que fogem, vagalumes.
- **O bosque muda depois do Guardião** e tem som próprio.

#### 4. Editor de personagem

Abre no primeiro acesso: nome, tipo físico, pele, formato do rosto, olhos, nariz, boca, sobrancelhas, cabelo, barba e roupa inicial. A exportação de rostos, corpos, 11 cabelos e 4 barbas está começada em `tools/hero/editor.py` (dentro de `arte/geradores-de-arte.zip`), ainda sem tela no jogo.

#### 5. Depois

- **Casa por dentro**, canal, dia e noite. Outros prédios por dentro, aos poucos. Prédio sem nada para fazer dentro fica de porta trancada.
- **Magia e combate:** gelo, que pode vir de outro livro em outro lugar, teletransporte e escudo, com três níveis para cada magia, e inimigos na cidade.
- **A missão principal e segredos.**
- **Teste de aprovação**, descrito abaixo.

## O que o dono do jogo já decidiu

- Web, sem Unity, com Babylon.js. Hospedagem no GitHub Pages, com envio manual dos arquivos.
- Visual com o clima de fantasia escolar britânica: luz quente, névoa, pedra antiga e magia brilhante. As cores atuais, com céu azul, pouca névoa e fachadas coloridas, foram aprovadas e são a base. Nada de nome, marca ou personagem de obra existente.
- Prédio é sólido: o personagem só entra pela porta, nunca atravessando a parede, a pé ou voando.
- Vida urbana comum junto com a magia. Muita coisa para fazer, não só um mapa bonito.
- Primeira versão pequena e divertida, com 20 a 30 minutos de conteúdo. A floresta foi pedida por ele como a primeira ampliação do mapa.
- O que ainda não funciona não aparece na tela. Nenhum botão de enfeite.
- Cada etapa é testada antes de seguir, e ele é avisado antes de mudar algo combinado.
- Salvamento no próprio navegador, sem cadastro: personagem, dinheiro, inventário, roupas, magias, missão, segredos, horário e posição. Duas cópias alternadas, dados com versão, e código de texto para levar o progresso a outro aparelho.

**Critério de aprovação da primeira versão:** jogar 20 minutos, dirigir, trabalhar, ganhar dinheiro, entrar em casa, conversar com moradores, usar magia e completar uma missão, sem função falsa nem tela só ilustrativa, e bonito no S23 Ultra.

**Metas:** 60 FPS em Baixa, Média e Alta (mínimo de 45 em Alta) e 40 ou mais em Ultra. Primeira carga de até 25 MB (hoje está perto de 23 MB). Em Alta, até 250 chamadas de desenho e 600 mil triângulos por quadro. No aparelho, medido até agora: 60 FPS em Média, na cidade. O dono jogou a biblioteca e o duelo no aparelho e aprovou, sem anotar o FPS. A loja e a floresta ainda não foram medidas. Alta ainda não foi medida no aparelho, e as piores vistas passam da meta: perto de 430 chamadas de desenho e 1 milhão de triângulos, contando reflexo e sombra. Na floresta, a pior vista em Média tem 151 chamadas e 573 mil triângulos; em Alta, perto de 180 chamadas e 807 mil.

## Como gerar

Precisa de Linux, macOS ou WSL, com Node 20.11 ou mais novo e Python 3. Dentro desta pasta:

```
npm ci
npm run preparar
npm run site
```

- `npm run preparar` abre os zips de `arte/`, refaz a cidade e monta os pacotes de `game/pacote`. Rode de novo sempre que baixar o repositório.
- `npm run site` cria a pasta `dist` e o `site.zip`. O conteúdo de `dist` (17 arquivos, com `gente.pac`) vai para a **raiz** do repositório, por cima dos antigos.
- Para jogar no computador: `cd dist && python3 -m http.server 8000` e abra `http://localhost:8000`.

## Como testar

- No navegador: abra o site local com as ferramentas do desenvolvedor e simule um celular deitado.
- Sem navegador, em Linux com Mesa (`libegl1`, `libgles2`): `node tools/jogar.mjs tools/roteiros/percurso.mjs shots/p 960x448 media`. Os roteiros controlam o jogo de verdade, com física e imagem, e gravam fotos em `shots/`.

Dois roteiros ficam soltos (`basico` e `dirigir`); os outros aparecem em `tools/roteiros` depois de `npm run preparar`.

| Roteiro | O que confere |
|---|---|
| `percurso` | bairro inteiro a pé, ida e volta, pouso em 14 lugares e a borda da cidade |
| `voo`, `fora`, `toque_voo` | voo, telhados, limites e botões de voo |
| `magia`, `enigma`, `arco` | telecinese, pedras rúnicas e arco |
| `dirigir`, `entregas`, `carona` | carro, os oito serviços, dinheiro e progresso |
| `historia_bib`, `duelo`, `dentro` | biblioteca, chamas, duelo completo e paredes do interior |
| `loja`, `peso_loja` | compras, mochila, efeito dos amuletos e poções, progresso guardado e peso da loja |
| `cafe` | café do Otávio: entrada, paredes, compras, efeitos, luta, progresso guardado e saída |
| `volta` | tempo que cada morador leva para contornar o mago parado na frente dele |
| `mata`, `mata_muros`, `mata_salvo` | história completa da floresta, paredes e bordas, e progresso reaberto (`SALVO=tools/roteiros/salvo_floresta.json`) |
| `moradores`, `reacoes`, `pedidos` | rotina, reações, pedidos, reputação e desconto |
| `praca`, `desafios` | relógio, sino, feirinha, pombos, gato e os três desafios da cidade |
| `salvo6` | progresso da Entrega 6 aberto no jogo: `SALVO=arquivo.json`, com o campo `dados` de `salvo_entrega6.json` |
| `ocultos` | compara vistas sorteadas com e sem o recorte do que está escondido; `SEM` muda o sorteio e `VISTAS` a quantidade |
| `predios` | cada prédio da cidade, um a um, a pé e voando |
| `muros`, `olhos`, `buracos`, `aereo` | paredes que não se atravessam, câmera e buracos na cidade |
| `movimento`, `basico`, `toque` | andar, correr, saltar e toque |
| `niveis`, `peso`, `peso_z`, `peso_alta`, `estresse` | níveis gráficos, peso da cena e uso prolongado |

`npm run testar-site` abre o `dist` pronto e confere a carga, inclusive com arquivo faltando. `npm run testar-tela` simula a barra do celular, giro, teclado e troca de aplicativo. `npm run testar-salvo` confere a migração e o código de progresso.

## Onde fica cada coisa

| Caminho | Conteúdo |
|---|---|
| `game/src/principal.js` | início: carrega, monta e liga tudo |
| `game/src/personagem.js`, `pano.js` | corpo, movimento, voo, animação e tecido |
| `game/src/mundo.js` | cidade, objetos, carros e o que aparece de cada ponto |
| `game/src/carro.js`, `trabalhos.js`, `lugares.js`, `mapa.js`, `atlas.js`, `guardar.js` | carro, serviços, endereços, mapa do canto, mapa grande e progresso |
| `game/src/magias.js`, `telecinese.js`, `chamas.js`, `centelhas.js`, `efeitos.js` | botão e troca de magia, e as magias |
| `game/src/interior.js`, `biblioteca.js` | biblioteca por dentro e a história dela |
| `game/src/interior_loja.js`, `loja.js`, `itens.js`, `roupas.js` | loja por dentro, compras, mochila, amuletos, poções e cores da roupa |
| `game/src/salas.js` | estabelecimentos pequenos por dentro: salão, porta, balcão e o café do Otávio |
| `game/src/moradores.js`, `gente.js`, `rotas.js`, `passeio.js` | moradores: rotina, corpos, caminhos |
| `game/src/falas.js`, `pedidos.js`, `conversa.js` | falas, pedidos e painel de conversa |
| `game/src/relogio.js`, `praca.js`, `bichos.js`, `desafios.js`, `feitos.js` | relógio, eventos de rua, gato e pombos, desafios e memória do que o jogador fez |
| `game/src/tela.js` | tamanho da imagem, barra do celular, pausa e volta |
| `game/src/duelo.js`, `esgrima.js` | regras do duelo e movimentos de espada |
| `game/src/floresta.js`, `bosque.js`, `combate.js`, `raio.js` | cenário da floresta, provas e prêmios, luta fora do salão e raio |
| `game/src/graficos.js`, `materiais.js`, `reflexo.js` | luz, qualidade e materiais |
| `game/src/controles.js`, `camera.js`, `interface.js`, `audio.js` | entrada, câmera, telas e som |
| `game/index.html`, `game/estilo.css` | botões e menus |
| `tools/rua/` | modelagem da cidade por código |
| `tools/interior/` | biblioteca, loja, café e Sentinela, feitos por código, e a luz dos interiores. Vem dentro de `arte/geradores-de-arte.zip` |
| `tools/gente/` | receitas, gestos e geradores dos moradores, dentro de `arte/geradores-de-arte.zip` |
| `tools/floresta/` | texturas, árvores, terreno e luz da floresta, dentro de `arte/geradores-de-arte.zip` |
| `tools/mundo/gerar.mjs` | objetos soltos, luzes, limites do mapa e nascimento |
| `tools/luz/` | luz pré-calculada (`gerar.mjs`) e visibilidade por região (`visao.mjs`), dentro de `arte/geradores-de-arte.zip` |
| `tools/pacote/empacotar.mjs`, `filtro.mjs` | junta a arte nos arquivos `.pac`, com um filtro que o jogo desfaz em `game/src/desfazer.js` |
| `tools/build.mjs`, `tools/fonte.mjs` | gera o site e o pacote deste código |
| `guardado/` | trabalho começado que espera a vez. Não entra no jogo |
| `arte/` | texturas, modelos e sons prontos, e os geradores de arte |
| `CONTRATO.md` | regras de arte: escala, materiais e limites |

### Mudou a cidade

Rode nesta ordem. A luz e a visibilidade precisam de `g++`.

```
node tools/rua/rua.mjs
node tools/rua/testa_colisores.mjs
node tools/rua/vazados.mjs
node tools/luz/visao.mjs
node tools/mundo/gerar.mjs
node tools/luz/gerar.mjs 220
node tools/pacote/empacotar.mjs
node tools/luz/visao_objetos.mjs
node tools/mundo/gerar.mjs
node tools/luz/visao_raios.mjs 9600
node tools/pacote/empacotar.mjs
```

`visao_objetos.mjs` e `visao_raios.mjs` levam perto de meia hora cada. Depois, confira com o roteiro `ocultos`. Sem refazê-lo depois de mudar a cidade, objetos ou paredes podem sumir de vista.

A luz é gravada por vértice: mudou qualquer malha em `tools/rua`, é preciso refazer `luz/gerar.mjs`, senão as cores saem trocadas. `luz.bin`, `sonda.bin` e `visao.json` ficam em `game/assets_rua` e vão dentro de `arte/arte-cidade.zip`.

### Mudou a biblioteca por dentro

```
node tools/interior/biblioteca.mjs
node tools/interior/luz.mjs 200
node tools/pacote/empacotar.mjs
```

O interior fica a 1000 m da cidade, no eixo X, e só aparece quando o mago entra.

### Mudou a loja por dentro

```
node tools/interior/loja.mjs
node tools/interior/luz.mjs 200 loja
node tools/pacote/empacotar.mjs
```

A loja fica a 2000 m da cidade, também no eixo X.

### Mudou o café por dentro

```
node tools/interior/cafe.mjs
node tools/interior/luz.mjs 256 cafe
node tools/pacote/empacotar.mjs
```

O café fica a 1500 m da cidade, no eixo X.

### Mudou a floresta

```
node tools/floresta/bosque.mjs 160
node tools/pacote/empacotar.mjs
```

Ela fica a 3000 m da cidade, no eixo X. As peças vêm de `tools/floresta/modelos.mjs`, que esse comando já lê.

### Mudou só o jogo

Editou `game/src`, `index.html` ou `estilo.css`: basta `npm run site`.

### Devolver o fonte ao GitHub

`node tools/fonte.mjs codigo-fonte.zip` monta esta pasta de novo, com menos de 100 arquivos.

## Cuidados que já custaram tempo

- Confira prédio novo também do alto e por trás. O jogador voa, e uma fachada sem fundo aparece.
- Ande com `E.y = 1` para frente. O mundo é de mão direita, em metros, com Y para cima. A rua corre no eixo Z.
- A malha `sombra.glb` também vira colisão acima de 3,6 m, para pousar nos telhados. Uma face de sombra grande demais vira parede invisível.
- Trocar de versão: os endereços levam `?v=`, e o `versao.json` avisa o celular. Não tire isso.
- Os geradores do personagem e de parte das texturas dependem de bibliotecas de arte gratuitas que não estão aqui (MakeHuman, Quaternius e Poly Haven). O resultado pronto está em `arte/`, então só faz falta para refazer essas peças.

## Licenças

Toda a arte de terceiros é de domínio público (CC0). Babylon.js usa Apache 2.0 e Havok, MIT. A lista completa está em `docs/CREDITOS.txt`.
