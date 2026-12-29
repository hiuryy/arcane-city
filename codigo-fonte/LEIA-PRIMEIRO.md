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
| Progresso guardado, migração do formato da Entrega 6 e código de texto | `guardar.js` | `node tools/testa_salvo.mjs` com `tools/roteiros/salvo_entrega6.json` |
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

### Entrega 7.3, imagem nítida: pronta

DLSS não existe no celular. No lugar dele, a cena é desenhada menor e o último passo da imagem a leva ao tamanho real da tela. Tudo fica em `nitidez.js` e é ligado por `graficos.js` (`G.nitidar`).

| Parte | O que faz |
|---|---|
| Ampliação | segue a direção das bordas, em vez de borrar. Em Média, a cena passou de 80% para 74% da altura de 1080: 14% menos pontos para pintar |
| Realce | afasta cada ponto da média dos vizinhos, preso ao que já existe em volta, para não criar contorno claro |
| Sombra de contato | escurece cantos e encontros (chão com parede, degrau, lenha, cadeira). Lê a profundidade que a cena já escreveu e não desenha nada de novo. Só em Média, porque Alta e Ultra usam MSAA e Baixa é para aparelho fraco |

- **Botão para comparar:** Ajustes, **Imagem nítida**. Liga e desliga na hora e fica guardado. Desligado, a imagem é a da Entrega 7.2.
- **Aparelho que não aceitar o programa** volta sozinho para a imagem comum.
- **Custo:** dois desenhos a mais por quadro. O efeito no FPS do S23 Ultra só pode ser medido no aparelho, com o medidor ligado e o botão nas duas posições.
- **Testes:** roteiro `nitidez` (botão, níveis, ajuste automático, mudança de tela) e roteiro `imagem` (`MODOS=v,n`, `VISTAS=rua,cafe,mata`...), que grava as fotos lado a lado. Use 2400x1080, porque em tamanho menor a cena não encolhe.
- **Cuidado:** o programa de vídeo precisa de `precision highp int`. Sem ele, a conta de posição erra a partir do ponto 1024 e escurece um pedaço da tela.

### Entrega 8, bosque vivo: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Rochas com minério | 10 rochas com cristais. O raio racha e paga em moedas. Rocha comum também racha | `vivo.js` |
| Árvores secas e espinheiros | folhas de cobre marcam o que pega fogo. A árvore vira tronco carbonizado sólido. Quatro espinheiros escondem baús e três fecham o caminho de uma toca | `vivo.js`, `chamas.js` |
| Árvores de fruta | balançam com a telecinese ou de perto. A fruta cura, e até três vão no bolso | `vivo.js`, `telecinese.js` |
| Fadas | convidadas, guiam até um baú fechado e esperam o jogador | `fauna.js` |
| Duendes | roubam até R$ 15 e fogem, um de cada vez. Chama, raio, telecinese ou corrida pegam o duende, que devolve tudo e larga mais um pouco | `fauna.js` |
| Cervos, corvos e vaga-lumes | cervos e corvos fogem de aproximação, voo e magia | `fauna.js`, `bichos_mata.js` |
| Depois do Guardião | mais luz, menos névoa, cogumelos acesos, cervos mansos (carinho cura) e uma harpa ao longe | `O.paz` em `vivo.js` |
| Som próprio | água perto do riacho, grilos, coruja, pássaros, folhas e fogo | `A.mata` em `audio.js` |

- **Renova no dia seguinte** do relógio do jogo: árvores, rochas, espinheiros e frutas. Baú aberto não enche de novo, então o ganho por dia tem limite.
- **Tetos do fogo:** no máximo três fogos ao mesmo tempo, com até 130 partículas de chama e 34 de fumaça cada um.
- **Progresso:** campo `vivo` dentro do bosque. Progresso antigo, sem o campo, abre normalmente.
- **Lugares e modelos:** `tools/floresta/vivo.mjs` gera `vivo.glb` e `vivo.json`.
- **Testes:** `vivo` (`PARTE=magia`, `bichos` ou `fotos`), `mata_som` (sons e mata em paz) e `mata_guarda` (duas rodadas: `GRAVA=arquivo`, depois `SALVO=arquivo`).
- **Peso em Média, nas fotos de teste:** a pior vista teve 129 chamadas de desenho e 464 mil triângulos.

### Entrega 8.1, padaria e relojoaria: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Padaria Forno Velho, da Celeste | as chamas acendem o forno de tijolo; sem elas, um pedido educado também acende. Tirar a fornada no ponto paga e rende um pão dourado | `padaria.js`, `tools/interior/padaria.mjs` |
| Balcão da padaria | pão de nozes (vida e telecinese), sonho (voo) e broa (salto) | `CAFES` em `itens.js` |
| Relojoaria Quarto de Hora, do Anselmo | conserto na bancada: tocar quando o ponteiro passa na marca verde, três vezes, paga até R$ 23 | `relojoaria.js`, `tools/interior/relojoaria.mjs` |
| O Grande Relógio | três engrenagens espalhadas pelo salão voltam ao lugar com a telecinese e pagam R$ 60. Depois, por R$ 5, adianta a hora do jogo | `relojoaria.js`, `relogio.js` |
| Balcão da relojoaria | corda (prazo das entregas), óleo (carro) e areia (rivais lentos) | `CAFES` e `MOD` em `itens.js` |

- **Base comum:** `salas.js` (`criarSalao`) cuida de porta, balcão, dono e luz do café, da padaria e da relojoaria. Loja nova começa por ele, com o modelo em `tools/interior/salao.mjs`.
- **Os relógios da relojoaria** marcam a hora do jogo.
- **Progresso:** campos `padaria` e `relojoaria`. Progresso antigo, sem eles, abre normalmente.
- **Moradores:** quem barra numa quina volta ao ponto da curva, em vez de cortar por fora da calçada, e quem para com o pé fora volta para dentro. O teste `moradores` passou em três de três rodadas.
- **Testes:** `padaria` e `relojoaria`, com a história completa de cada loja. `FOTOS=1` só tira fotos.

### Entrega 9, editor de personagem: pronta

Abre no primeiro acesso, antes de o jogo começar, e depois em Ajustes, **Meu personagem**. Quem já tinha progresso vê a tela uma vez, com um X para deixar o mago como estava.

| Parte | O que faz | Onde |
|---|---|---|
| Tela | 12 abas: nome, corpo, pele, rosto, olhos, nariz, boca, sobrancelhas, cabelo, barba, marcas e roupa de começo. Oito rostos prontos, sortear e desfazer. Um dedo gira o mago, dois aproximam | `editor.js`, `#editor` em `index.html` e `estilo.css` |
| Boneco | dois tipos de corpo, peso, músculos, altura e 42 ajustes de rosto e corpo; 11 cabelos, 4 barbas, cores, sardas, rugas, cicatrizes, maquiagem e marcas mágicas. Pisca os olhos | `rosto.js` |
| Roupa sobre corpos diferentes | casaco, cachecol, calça e botas acompanham o corpo | `roupas.js`, `pano.js` |
| Modelos | gerados do MakeHuman (CC0), com os ajustes em `game/assets_editor` | `tools/hero/editor.py` e depois `tools/hero/editor_jogo.py` |

- **Ficha do mago:** um objeto simples (`FICHA` em `rosto.js`), guardado no campo `mago` do progresso. O formato passou de 2 para 3; progresso antigo sobe sozinho, e o código de texto leva o boneco junto.
- **Roupa de começo:** quatro conjuntos, sem pagar, só no primeiro acesso. As outras roupas continuam à venda na alfaiataria.
- **Enquanto a tela está aberta,** só o mago e a câmera se mexem. Ela não abre dirigindo, voando, lutando ou conversando.
- **Miniaturas:** mudou um rosto pronto, rode o roteiro `retratos` (`PARTE=0` e `PARTE=1`), `python3 tools/hero/retratos.py shots/ret` e o empacotador.
- **Testes:** `editor` (com `EDITOR=1`; `GRAVA=arquivo` grava o progresso), `editor_volta` (`SALVO=arquivo FORMATO=3 EDITOR=1`), `salvo6` com `EDITOR=1`, `poses` (corpos andando, correndo e voando), `rosto` e `testar-salvo`. Sem `EDITOR=1`, os roteiros pulam a tela.

### Entrega 10, casa e missão completa: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Casa do mago | porta na Rua do Arco, perto do portal da floresta. Sala e quarto, espelho para trocar cabelo, barba e roupa que já é dele, cama para descansar, chá no fogão, estante com troféus do que ele já fez | `casa.js`, `tools/interior/casa.mjs`, `game/assets_casa` |
| Missão "A Última Entrega do Dia" | seis partes: carta em casa, encomenda carregada com telecinese, carro até o Sebo do Corvo, fuga por três telhados, três postes antigos acesos com raio, luta na praça e a escolha final | `missao.js` |
| Passo Curto | teletransporte de distância curta, aprendido no Sebo. Sobe em telhado e serve de esquiva na luta | `teleporte.js` |
| Breu | a mariposa que come luz: 300 de vida, golpes no ar e no chão | `mariposa.js` (luta), `breu.js` (modelo e postes), `combate.js`, `game/assets_missao` |

- **Nada obrigatório:** a missão começa por uma carta na escrivaninha de casa, pode ser recusada e pausada, e o resto do jogo continua aberto.
- **Só aparece quando faz sentido:** enquanto o começo do jogo (as três pedras) não terminou, a carta não é sugerida.
- **Raio:** a missão ensina o raio a quem ainda não venceu o Guardião. Quem vencer o Guardião depois ganha o raio mais forte.
- **Perder a luta:** o mago acorda em casa e perde 5% do dinheiro, no máximo R$ 20. Nunca perde itens. Pode tentar de novo.
- **Fim:** acolher ou selar Breu. Muda o poste da praça, a fala dos moradores e a ajuda diária no poste (voo mais rápido ou magias que recarregam antes). Paga R$ 250.
- **Entardecer:** a cidade escurece só durante a missão, e o dia volta com as cores aprovadas.
- **Progresso:** a parte, os telhados, os postes, a escolha e a ajuda do dia ficam guardados no campo `missao`.
- **Testes:** `missao` com `PARTE=0` (carta, caixa, carro e Sebo), `4` (telhados e entardecer), `1` (postes, luta e acolher), `2` (perder, desistir, selar e guardar) e `3` (pausa e progresso estragado); `teleporte` com `PARTE=0` a `3`; `casa`. `FOTO=1` tira fotos da missão e `FOTOS=1`, da casa.

### Entrega 11, rolagem e variedade: pronta

Pedido do dono em 28/12/2026, depois de jogar a Entrega 10: pouca roupa, cabelo e rosto; na alfaiataria, ao passar do forro, a rolagem travava; quer muita variedade (magia, anos 60, 80, 90 e 2000). O limite do Claude estourou no meio e a Noctua assumiu a partir da Entrega 10 — o trabalho pós-feedback dele (rolagem, 34 cabelos, zips) não tinha subido ao GitHub.

| Parte | O que faz | Onde |
|---|---|---|
| Rolagem consertada | A causa era `button{touch-action:none}` global: os botões da fileira de abas da alfaiataria não deixavam arrastar para o lado (travava ao passar do forro, cachecol e calça ficavam fora de alcance), e botões dentro das listas travavam a rolagem vertical. Agora abas são `pan-x` e botões de lista/folha são `pan-y`: alfaiataria (provador e balcão), editor, guarda-roupa da casa, mochila, trabalhos, conversa e ajustes | `estilo.css` |
| Conjuntos por estilo | A alfaiataria abre na aba **Conjuntos**: 12 conjuntos nomeados (Magia do Arco, Magia da Noite, Magia do Bosque, Anos 60, Anos 60 Vinho, Anos 80, Anos 80 Neon, Anos 90, Anos 90 Grunge, Anos 2000, Anos 2000 Noite, Festa na Praça). Provar veste tudo; comprar paga só as peças que ainda não são do jogador, com o desconto da reputação | `ESTILOS` em `roupas.js`, `loja.js` |
| Mais peças de verdade | Blusa, botões e fivelas viraram peças compráveis (antes eram cor fixa na malha). Corte do casaco ganhou **Médio** e **Curtíssimo**. No total: 9 peças e 81 opções (antes 6 peças e 27 opções) | `roupas.js` |
| Cabelos e barbas | 25 cabelos (antes 13) e 10 barbas (antes 7), 19 cores de cabelo (antes 13). As malhas continuam as 11 do pacote: as 12 opções novas são variantes reais da mecha — espelho (de lado/rabo do outro lado), volume e comprimento (crespo volumoso/curto, dreads curtos, moicano alto, coque alto etc.), em `VARIANTES_PELO`. Cabelo com malha nova de verdade exige gerar arte nova (MakeHuman) | `rosto.js` |
| Rostos prontos | 16 rostos prontos no editor (antes 8), com retratos refeitos no próprio jogo; conjuntos de começo: 9 (antes 4), incluindo magia e as quatro décadas, sem pagar no primeiro acesso | `editor.js`, `prontos.webp` |
| Progresso | Progresso da Entrega 10 abre igual: peças novas entram no padrão (blusa creme, botões e fivelas de latão) e nenhum id antigo mudou | `loja.js` (`restaurar` parte do padrão) |

- **Testes:** roteiro novo `variedade` (contagens, regra de rolagem no CSS, provar/comprar conjunto, abas depois do forro, save da 10 e da 11, cabelos/barbas novos no boneco, mochila), mais `loja` e `editor` (`EDITOR=1`) atualizados. Retratos: `retratos` em duas metades e `python3 tools/hero/retratos.py shots/ret` (agora junta quantos retratos houver).
- **Peso:** nenhum pacote novo; o `editor.pac` só muda pelo `prontos.webp` maior. FPS no S23 Ultra não medido nesta entrega — conferir no aparelho, principalmente provador e editor.

### Entrega 12, Praça Grande: pronta

Pedido do dono em 28/12/2026: cidade maior, com bairro novo em volta de uma praça pública bem grande, prédios para entrar e eventos (show, feira e festival de magia). Tudo em `expansao.js`, feito em código e juntado em poucas malhas com cor por vértice, sem pacote novo.

| Parte | O que faz | Onde |
|---|---|---|
| Bairro novo | Ao norte da Biblioteca, pela avenida do portão: Praça Grande (raio de 25 m) com fonte, bancos, árvores, postes e palco. Mapa do canto e mapa grande mostram o bairro | `expansao.js`, `mapa.js`, `atlas.js` |
| Sete prédios que abrem | Teatro Lira, Mercado das Lanternas, Torre do Festival, Casa de Chá, Oficina das Rodas, Sebo e Floricultura. Cada um tem interior próprio, dono e algo de verdade para fazer (ensaio, compra, runas, chá, revisão, livro raro, buquê), uma vez por dia quando é prêmio | `expansao.js` (`PREDIOS`) |
| Eventos com hora | Show às 10h (bater palma no ritmo, R$ 30), feira às 12h (seis barracas, preço de feira) e Festival de Magia às 16h (acender dez lanternas, R$ 55). Público presente durante o evento | `expansao.js` (`EVENTOS`) |
| Progresso | Campo `expansao`: visita, prêmios do dia, eventos feitos e lanternas acesas. Progresso da Entrega 11 abre igual | `principal.js`, `expansao.js` |

- **Como o bairro coube:** os quarteirões de borda do norte e as silhuetas de fundo somem quando o mago passa do portão (`M.ocultar` em `mundo.js`), e os colisores/telhados dessa faixa não são criados. Sem isso, a praça nascia dentro dos prédios de fundo. Ao voltar para a cidade antiga, tudo reaparece.
- **Peso (Média, roteiro `praca_grande`):** vistas da praça entre 66 e 120 chamadas de desenho e 285–335 mil triângulos por quadro. FPS de headless não é FPS do celular.
- **Testes:** roteiro novo `praca_grande` (chegada pela avenida, porta/interior/ação/saída dos sete prédios, show, feira, festival, save antigo e novo, peso das vistas novas, fotos conferidas).

### Entrega 13, noite com criaturas nos postes: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Ciclo dia/noite jogável | O relógio não pula mais a noite: dia das 7h às 19h, noite das 19h às 7h, 24 minutos por dia inteiro. Céu escurece com estrelas, postes e janelas acendem, e o dia volta com as cores aprovadas. A treva da missão continua mandando quando está ativa | `relogio.js`, `expansao.js`, `graficos.js` |
| Criaturas nos postes | Onze mariposas de poste (oito na Praça Grande e três nos postes antigos da missão) dormem nos lampiões e acordam à noite quando o mago chega perto. Rondam o poste, mergulham e atiram luz fria | `expansao.js` |
| Luta com o combate existente | Golpe, Chamas, Raio, defesa e aparada valem contra as mariposas (`K.noite` em `combate.js`/`bosque.js`). Vencer paga R$ 16 em pó de luz; perder acorda na porta de casa, sem perder itens | `combate.js`, `expansao.js` |
| Progresso | Hora da noite no save abre normalmente; criaturas vencidas ficam guardadas em `expansao` | `relogio.js`, `expansao.js` |

- **Peso (Média, roteiro `noite`):** Praça Grande à noite 57 chamadas/274 mil triângulos; rua antiga à noite 257/578 mil; Praça do Relógio à noite 130/463 mil. FPS de headless não é FPS do celular.
- **Testes:** roteiro novo `noite` (anoitecer sem pular, meia-noite, amanhecer jogando, save da noite e do dia, criatura acorda, luta engaja, vitória paga, peso e fotos conferidas).

### Entrega 14, moradores à noite e dormir com escolha: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Moradores em casa | Às 19h os 14 moradores se recolhem: quem tem estabelecimento entra nele, os outros somem para casa. Ninguém fica na rua para conversar à noite; às 7h todos voltam à rotina | `moradores.js` (`recolherNoite`/`acordar`) |
| Saudações por hora | Bom dia, boa tarde e boa noite conforme o relógio, inclusive na primeira conversa e nas falas de rua à noite | `conversa.js` (`saudar`) |
| Dormir com escolha | Na cama de casa: dormir até às 7h, 10h, 16h ou 20h (acordar à noite, com as mariposas). Cochilo no mesmo dia não vira o dia; dormir para a manhã vira | `casa.js`, `praca.js`, `relogio.js` (`dormirAte`) |

- **Testes:** roteiro novo `noite_moradores` (14 recolhidos, ninguém para conversar, saudações às 9h/15h/21h/3h, acordar de manhã, dormir até 7h/16h/20h, descansar da praça e escolha na cama até a noite, fotos conferidas).

### Entrega 15, segredos e canal: pronta

| Parte | O que faz | Onde |
|---|---|---|
| Canal | A oeste da Praça Grande: água, caminho de sirga, duas pontes, juncos, eclusa ao norte e barco com passeio de verdade pelo canal (R$ 14 uma vez por dia) | `expansao.js` |
| Seis fragmentos | Canal, poste antigo (só à noite), fonte da Praça Grande, Teatro Lira, Sebo e Torre do Festival. Cada um conta um pedaço da página e o objetivo acompanha a conta | `expansao.js` (`FRAGMENTOS`) |
| Página perdida e sala oculta | Com os seis fragmentos, a fonte abre a descida à sala oculta. Ler a página inteira paga R$ 200 e um pão dourado, uma vez só | `expansao.js` |
| Progresso | Fragmentos e página ficam guardados em `expansao`; progresso antigo abre igual | `expansao.js` |

- **Peso (Média, roteiro `segredos_canal`):** canal 31 chamadas/180 mil triângulos; do alto, 37/239 mil.
- **Testes:** roteiro novo `segredos_canal` (ponte, fragmento do canal, passeio de barco pago, fonte, poste de dia/noite, três fragmentos de interior, sala oculta, página lida e paga, save, peso e fotos conferidas).

### Entrega 16, roteiro de aprovação: pronta

- Roteiro automatizado longo `aprovacao`, equivalente ao teste de 20 minutos: cidade antiga a pé, avenida e Praça Grande, show participado, três prédios que abrem, feira, festival, passeio de barco, noite com moradores em casa, luta com mariposa de poste, dormir e acordar, save voltando igual e peso das piores vistas.
- Roteiro manual de 20 minutos para o S23 Ultra em `docs/TESTE-20-MINUTOS.md`, com o que observar: FPS em Média/Alta nas vistas marcadas, toque, rolagem da alfaiataria, eventos, canal, noite, luta, saudações e reabertura com o progresso guardado.
- **Peso (Média, roteiro `aprovacao`):** arco 271 chamadas/672 mil triângulos de média (291/785 mil no máximo); Praça Grande 51/288 mil; Praça Grande do alto 54/311 mil; canal 31/187 mil. A pior vista continua sendo a cidade antiga, não o bairro novo. FPS de headless não é FPS do celular.
- **Fica para depois, registrado:** escudo e evolução das magias (depois do desempenho em Alta), as outras lojas antigas por dentro e o desempenho em Alta. Nada disso foi prometido nesta entrega.

### Entrega 17, qualidade de imagem: pronta

Pedido do dono em 28/12/2026: melhoria de gráficos "tipo uma DLSS ou algo equivalente para celular". DLSS de verdade não existe no navegador; o equivalente prático aqui é ampliação espacial estilo FSR 1 (a cena é desenhada menor e ampliada seguindo a direção das bordas, em `nitidez.js`, desde a Entrega 7.3) com realce adaptativo ao contraste (ideia do RCAS, código próprio: mexe só no brilho, força cai onde o contraste já é alto para não criar contorno, detalhe miúdo não vira ruído). Anti-aliasing temporal de verdade ficou de fora: sem vetores de movimento, acumular quadros borraria a imagem em movimento; a alternativa entregue é desenhar a cena maior no preset padrão e deixar a resolução dinâmica proteger a fluidez.

- **Presets em Ajustes → Qualidade de imagem** (`IMAGENS` em `graficos.js`, botões em `interface.js`/`index.html`): **Nítida** (padrão novo: teto interno de 1260 px no lado curto, sem o desconto de 7,5%, anisotropia 16, sombra de contato em todos os níveis), **Equilibrada** (o comportamento da 7.3: teto 1080, desconto, anisotropia 8), **Desempenho** (teto 900 com desconto maior, realce forte, sem sombra de contato, anisotropia 4) e **Desligada** (sem ampliação nem realce). Ajuste antigo abre igual: quem tinha desligado continua desligado, quem nunca mexeu cai em Nítida.
- **FXAA desligado com a ampliação ligada** (Baixa/Média): ele borrava a cena antes de ampliar; as bordas ficam com o passo de nitidez. Desligando a ampliação, o FXAA do nível volta.
- **Resolução dinâmica mais rápida** (`G.medir`): janela de 30 quadros e queda proporcional ao tombo de FPS (a 38 FPS em Média a escala cai de 0,80 para 0,67 numa janela, contra 0,08 a cada 45 quadros antes), subida após ~3 s bons, com a histerese de antes (não tenta de novo o tamanho que não aguentou) e o mínimo de cada nível respeitado.
- **Tamanho interno medido** (roteiro `graficos`, Média, tela 1280×600, DPR 2,42): Nítida 896×420, Equilibrada 710×333, Desempenho 544×255 — Nítida desenha 59% mais pixels que o comportamento anterior e amplia só 1,43× em vez de 1,80×. No S23 Ultra a conta dá cerca de 1009 px de altura interna contra ~800 antes; a resolução dinâmica encolhe se a fluidez cair.
- **Testes:** roteiro novo `graficos` (presets, ajustes antigos, tamanho interno, FXAA, anisotropia, contato, resolução dinâmica e fotos dos quatro presets em rua, Praça Grande, noite e café, conferidas: sem contorno claro, paralelepípedo e parede mais limpos em Nítida, cardápio do café legível), `aprovacao`, `testar-tela` e `testar-salvo` — tudo certo. Peso das vistas igual ao da Entrega 16 (arco 269/672 mil de média, Praça Grande 50/288 mil); o custo novo é pixel, não chamada de desenho, e FPS de headless não é FPS do celular — o roteiro de 20 minutos ganhou um item para comparar os presets no aparelho.

### Falta, nesta ordem

Ordem e escopo definidos pelo dono do jogo em 27/12/2026, à noite: consertos (feitos), café do Otávio (feito), melhoria de imagem (feita), bosque vivo (feito), padaria e relojoaria (feitas), editor de personagem (feito), casa por dentro e missão completa (feitas). Em 28/12/2026 ele pediu e aprovou a Entrega 11 (rolagem e variedade, feita) e o **mundo maior** (Entrega 12, Praça Grande, feita). Noite com criaturas (13), moradores em casa (14) e segredos e canal (15) feitos. Depois: escudo e evolução das magias, outras lojas por dentro, desempenho em Alta e o teste de aprovação de 20 minutos no S23 Ultra.

#### 1. As outras lojas por dentro

Pedido dele: entrar nos estabelecimentos, "sejam jogáveis". Café, padaria, relojoaria e alfaiataria já abrem. As demais entram aos poucos, sempre com algo de verdade para comprar ou fazer. Dono de cada uma: `CASA` em `moradores.js`.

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

#### 2. Depois

- **Canal, dia e noite.** Outros prédios por dentro, aos poucos. Prédio sem nada para fazer dentro fica de porta trancada.
- **Magia e combate:** gelo, que pode vir de outro livro em outro lugar, e escudo, com três níveis para cada magia, e inimigos na cidade.
- **Segredos:** seis fragmentos, uma página perdida e uma sala oculta.
- **Desempenho em Alta.**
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

**Metas:** 60 FPS em Baixa, Média e Alta (mínimo de 45 em Alta) e 40 ou mais em Ultra. Primeira carga de até 25 MB (hoje são perto de 23 MB para entrar e mais 3,5 MB dos moradores logo depois). Em Alta, até 250 chamadas de desenho e 600 mil triângulos por quadro. No aparelho, medido até agora: 60 FPS em Média, na cidade. O dono jogou a biblioteca e o duelo no aparelho e aprovou, sem anotar o FPS. A loja e a floresta ainda não foram medidas. Alta ainda não foi medida no aparelho, e as piores vistas passam da meta: perto de 430 chamadas de desenho e 1 milhão de triângulos, contando reflexo e sombra. Na floresta, a pior vista em Média tem 151 chamadas e 573 mil triângulos; em Alta, perto de 180 chamadas e 807 mil.

## Como gerar

Precisa de Linux, macOS ou WSL, com Node 20.11 ou mais novo e Python 3. Dentro desta pasta:

```
npm ci
npm run preparar
npm run site
```

- `npm run preparar` abre os zips de `arte/`, refaz a cidade e monta os pacotes de `game/pacote`. Rode de novo sempre que baixar o repositório. Dentro desses zips, os arquivos terminados em `.br` são modelos e luz em Brotli: o comando os abre sozinho, e `tools/fonte.mjs` os grava assim para o zip caber no envio.
- `npm run site` cria a pasta `dist` e o `site.zip`. O conteúdo de `dist` (18 arquivos, com `gente.pac`) vai para a **raiz** do repositório, por cima dos antigos.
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
| `variedade` | Entrega 11: rolagem das telas com lista, conjuntos por estilo, cabelos/barbas novos, save da 10 e da 11 |
| `praca_grande` | Entrega 12: bairro novo, sete prédios que abrem, show/feira/festival, save e peso das vistas |
| `noite` | Entrega 13: ciclo dia/noite, criaturas nos postes, luta, save da noite e peso |
| `noite_moradores` | Entrega 14: moradores em casa, saudações por hora e dormir com escolha |
| `segredos_canal` | Entrega 15: canal com barco, seis fragmentos, página perdida e sala oculta |
| `aprovacao` | Entrega 16: percurso longo equivalente ao teste de 20 minutos, com peso das piores vistas |
| `graficos` | Entrega 17: presets de qualidade de imagem, ajustes antigos, tamanho interno, FXAA, anisotropia, resolução dinâmica e fotos comparando |
| `cafe` | café do Otávio: entrada, paredes, compras, efeitos, luta, progresso guardado e saída |
| `padaria`, `relojoaria` | lojas da Celeste e do Anselmo: entrada, paredes, trabalho, compras, efeitos, progresso guardado e saída |
| `casa` | casa do mago: porta, paredes, espelho, cama, troféus e progresso |
| `missao`, `teleporte` | missão completa em cinco partes (`PARTE`) e o Passo Curto |
| `volta` | tempo que cada morador leva para contornar o mago parado na frente dele |
| `mata`, `mata_muros`, `mata_salvo` | história completa da floresta, paredes e bordas, e progresso reaberto (`SALVO=tools/roteiros/salvo_floresta.json`) |
| `vivo`, `mata_som`, `mata_guarda` | bosque vivo: magias, seres, sons, mata depois do Guardião e progresso |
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
| `game/src/salas.js` | estabelecimentos pequenos por dentro: salão, porta e balcão; café, `padaria.js` e `relojoaria.js` partem dele |
| `game/src/casa.js`, `missao.js`, `teleporte.js`, `mariposa.js`, `breu.js` | casa do mago, missão, teletransporte e a criatura |
| `game/src/moradores.js`, `gente.js`, `rotas.js`, `passeio.js` | moradores: rotina, corpos, caminhos |
| `game/src/falas.js`, `pedidos.js`, `conversa.js` | falas, pedidos e painel de conversa |
| `game/src/relogio.js`, `praca.js`, `bichos.js`, `desafios.js`, `feitos.js` | relógio, eventos de rua, gato e pombos, desafios e memória do que o jogador fez |
| `game/src/tela.js` | tamanho da imagem, barra do celular, pausa e volta |
| `game/src/duelo.js`, `esgrima.js` | regras do duelo e movimentos de espada |
| `game/src/floresta.js`, `bosque.js`, `combate.js`, `raio.js` | cenário da floresta, provas e prêmios, luta fora do salão e raio |
| `game/src/vivo.js`, `fauna.js`, `bichos_mata.js` | bosque vivo: rochas, fogo, frutas, baús escondidos e os seres da mata |
| `game/src/graficos.js`, `nitidez.js`, `materiais.js`, `reflexo.js` | luz, qualidade, imagem nítida e materiais |
| `game/src/controles.js`, `camera.js`, `interface.js`, `audio.js` | entrada, câmera, telas e som |
| `game/index.html`, `game/estilo.css` | botões e menus |
| `tools/rua/` | modelagem da cidade por código, dentro de `arte/geradores-de-arte.zip` |
| `tools/interior/` | biblioteca, loja, café, padaria, relojoaria e Sentinela, feitos por código, e a luz dos interiores. Vem dentro de `arte/geradores-de-arte.zip` |
| `tools/missao/` | asas da criatura, dentro de `arte/geradores-de-arte.zip` |
| `tools/gente/` | receitas, gestos e geradores dos moradores, dentro de `arte/geradores-de-arte.zip` |
| `tools/floresta/` | texturas, árvores, terreno e luz da floresta, dentro de `arte/geradores-de-arte.zip` |
| `tools/mundo/gerar.mjs` | objetos soltos, luzes, limites do mapa e nascimento, dentro de `arte/geradores-de-arte.zip` |
| `tools/luz/` | luz pré-calculada (`gerar.mjs`) e visibilidade por região (`visao.mjs`), dentro de `arte/geradores-de-arte.zip` |
| `tools/pacote/empacotar.mjs`, `filtro.mjs` | junta a arte nos arquivos `.pac`, com um filtro que o jogo desfaz em `game/src/desfazer.js` |
| `tools/build.mjs`, `tools/fonte.mjs` | gera o site e o pacote deste código |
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

O café fica a 1500 m da cidade, no eixo X. A padaria (1540 m) e a relojoaria (1580 m) seguem os mesmos três comandos, trocando `cafe` por `padaria` ou `relojoaria`.

### Mudou a floresta

```
node tools/floresta/bosque.mjs 160
node tools/pacote/empacotar.mjs
```

Só rochas de minério, árvores secas, espinheiros e fruteiras: `node tools/floresta/vivo.mjs` no lugar do primeiro comando.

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

Toda a arte de terceiros é de domínio público (CC0). Babylon.js usa Apache 2.0 e Havok, MIT. A ampliação da imagem nítida segue o método do FidelityFX Super Resolution 1, da AMD, também MIT. A lista completa está em `docs/CREDITOS.txt`.

### Entrega 18, pacote rápido: pronta

Pedido do dono em 28/12/2026 (todas as propostas da auditoria aprovadas). Trabalhos alcançando a Praça Grande e o canal (endereços novos em `lugares.js`, vagas e volta de revisão estendidas) e **entrega noturna** nível 3+, só das 19h às 7h, pagando mais. Calendário da semana: estreia de sexta no Teatro e no show (mais palmas, prêmio maior), feira grande de sábado (até 16h30, preços 20% menores, mais público), Festival de Magia só em dias pares (em dia ímpar o jogo avisa quando volta) e piquenique de domingo no canal. Acessibilidade em Ajustes: tamanho e opacidade dos botões, modo canhoto, tremor de câmera, vibração, tamanho do texto e câmera automática — padrão igual ao comportamento anterior. Save: enigma das pedras guardado e restaurado (pedras nos pedestais e arco montado), backup do código de texto copiado ao fechar a missão (com aviso honesto se o navegador recusar) e "Meu progresso" em Ajustes. Testes: roteiro novo `pacote_rapido` — tudo certo; foto da Praça Grande conferida (58 chamadas/347 mil triângulos em Média).

### Entrega 19, consequência e bairro vivo: pronta

Pedido do dono em 28/12/2026: barra de consequência — magia em público gera reação e dá para destruir objetos nas ruas. Novo módulo `consequencia.js`: barra de reputação no HUD (-100 temido a +100 querido, com marcador e rótulo), aviso a cada mudança com número de testemunhas, decaimento de 2/dia em direção ao zero. Magia testemunhada pesa (raio -6, fogo -4, telecinese -2; com reputação alta o bairro aplaude e sobe), sem testemunha nada acontece. Moradores comentam em balão, aplaudem ajuda e fogem de destruição. **24 objetos destrutíveis** nas ruas e na Praça Grande (caixas, barris, vasos, bancos, cercas, lampiões) quebram com chamas, raio e arremesso, com destroços; reparo pago no local sobe a barra, a prefeitura repara no dia seguinte, e destruição testemunhada com barra baixa chama a guarda (multa de R$ 60, pagável depois na Praça do Relógio). Consequências escalonadas: reputação má piora preços, moradores evitam e donos fecham a conversa; reputação boa melhora preços, dá serviço por conta da casa 1x/dia, barraca extra na feira, público/bônus maior no show e donos chamam pelo nome. Junto vieram pedidos rotativos (3 por dia, na maleta), os 7 donos da Praça Grande conversando, amizade e presentes (buquê, livro, pão dourado; segredo de cada dono com amizade 3+) e evento de agradecimento ao fechar os 14 pedidos. Tudo guardado no campo `consequencia` do save. Testes: roteiro novo `consequencia` — tudo certo (49 chamadas/331 mil triângulos na Praça Grande em Média; objetos só desenham a menos de 70 m).

### Entrega 20, dinheiro com destino e polish: pronta

Novo módulo `vida.js`. **Destino para o dinheiro** (na maleta, seção "Sua casa e a cidade"): seis móveis compráveis que aparecem de verdade na casa (sofá, quadro, planta, tapete, estante, luminária), reforma da Floricultura com toldo e floreiras visíveis na Praça Grande (+reputação) e patrocínio do Festival de Magia com bandeirolas sobre a praça (+reputação). **Game feel de combate**: números de dano projetados na tela (desligáveis nos Ajustes), anel dourado sob o alvo atual, mariposas de poste ganharam telegraph (brilho, som e corpo pulsando 0,55 s antes do mergulho/tiro); o Guardião já tinha fase 2 furiosa com aviso. **Onboarding**: maleta abre com "O que fazer agora" (3 sugestões vivas conforme pedidos, calendário, noite, reputação e dinheiro), diário de conquistas e dicas contextuais únicas da Praça Grande, da noite e do canal. **Som**: música gerada da noite e do festival, sino da Praça Grande a cada hora, passos de madeira no píer do canal e volumes separados de música e efeitos nos Ajustes. Save ganhou o campo `vida`. Testes: roteiro novo `vida` — tudo certo (58 chamadas/348 mil triângulos na Praça Grande em Média).

### Entrega 21, escudo, evolução e vigília: pronta

Novo módulo `evolucao.js`. Cada magia sobe de nível com o uso (nível 2 aos 15 usos, nível 3 aos 40), com progresso na maleta. Terceiros usos no nível 3: **Chamas** acendem uma luz que acompanha o mago à noite; **Raio** carrega carros (perto de um carro, motor 35% mais forte por 2 minutos ao dirigir); **Passo Curto** atravessa a grade do canal; **Telecinese** arremessa com onda de choque que fere mariposas perto do impacto. **Escudo arcano** novo (aprender por R$ 200 na maleta): bolha visível que absorve golpes de luta e duelo até a energia acabar, recarregando fora de luta. **Vigília da noite**: uma vez por semana, à noite na Praça Grande, proteger os postes por 60 segundos das mariposas em ondas, com prêmio em dinheiro e reputação. Save ganhou o campo `evolucao`. Testes: roteiro novo `evolucao` — tudo certo.

### Entrega 22, correção visual de personagens: pronta

Correção pedida pelo dono em 28/12/2026 após testar a produção: os personagens novos estavam com "gráfico de boneco", abaixo do padrão original. Auditoria confirmou: os 7 donos da Praça Grande e o público dos eventos eram figuras procedurais (corpo em cilindro, cabeça e cabelo em esferas, braços em caixas, sem pernas, rosto, mãos nem animação), enquanto os moradores originais usam malha com ossos, rosto, cabelo, roupa com cores por vértice, gestos, piscada, boca que fala e cabeça que acompanha (`gente.js`). Correção: `gente.js` ganhou `clonar(base, id, tint)` e `moradores.js` ganhou `Ge.clonar`/`Ge.extras`, que criam personagens novos do mesmo sistema original, com variação de cor; donos e público da Praça Grande foram refeitos assim (donos com gestos e olhar para o mago dentro dos interiores, público aplaudindo/falando nos eventos, sem o pulinho de boneco). O jogador/editor da Entrega 11 já usava o sistema original do herói e foi mantido. **Regra permanente: todo personagem novo segue o padrão visual original; nada de figura simplificada de enfeite.** Testes: roteiro novo `personagens` — tudo certo, fotos conferidas (dona do teatro, público do show 65 chamadas/337 mil triângulos em Média, original ao lado do público).

### Entrega 23, clima: pronta

Novo módulo `clima.js`: chuva leve e vento vêm e vão em blocos de 3 horas (determinístico pelo dia, cerca de 28% dos blocos com chuva). Gotas em um único desenho com instâncias finas e teto por nível gráfico (90/190/340), som de chuva gerado, céu fechado com exposição menor e chão molhado brilhando também em Média, moradores apertando o passo (pressa ×1,4), feira da Praça Grande cancelada na chuva com aviso, e correnteza no canal. Testes: roteiro novo `clima` — tudo certo (49 chamadas/333 mil triângulos na Praça Grande em Média, chuva incluída).

### Entrega 24, performance e carga: pronta

Carga inicial: `bab.js` deixou de fazer `export * from '@babylonjs/core'` e passou a exportar só as 79 classes que o jogo usa, para o esbuild descartar o resto do Babylon. O `jogo.js` caiu de 9,75 MB para 8,88 MB (-9%, -0,86 MB) sem mudar comportamento (roteiros `clima` e `performance` verdes). Sombras, espelho molhado e distância já estavam ajustados por nível gráfico (Média: sombra 1024 com 2 cascatas e refresh espaçado; Alta: 1536/3 cascatas). Não foi feito TAA/DLSS/ray tracing/4K, conforme combinado. Peso medido em Média: cidade antiga e Praça Grande no roteiro `performance` (fotos em `shots/perf24_*`).

### Entrega 25, segunda missão e lojas antigas por dentro: pronta

Novos módulos `lojas2.js` e `missao2.js`. As seis lojas antigas restantes ganharam interior de verdade: **Livraria Página Velha, Musgo & Flor, Violas do Poente, Antiquário Bússola, Chapelaria Vento Norte e Faísca Elétrica**, cada uma com mobília própria, dono no padrão original dos moradores (clone de `gente.js`, gestos e olhar para o mago) e uma ação paga por dia. **Segunda missão, "A Noite das Lanternas Apagadas"**: à noite, Íris na porta da Torre do Festival pede para acender as cinco lanternas da Praça Grande, buscar o óleo reserva no píer do canal e voltar; prêmio de R$ 180 e reputação, com progresso na maleta e no save (`lojas2`/`missao2`). Magia de gelo ficou registrada como próximo passo: só entra junto de uma área ou inimigo que a justifique, para não virar enfeite. Testes: roteiro novo `lojas_missao` — tudo certo (interior da livraria 27 chamadas/123 mil triângulos em Média).

### Entrega 26, Praça Grande no padrão da cidade antiga: pronta

Correção pedida pelo dono em 28/12/2026 após testar a produção (25-3ffad): a Praça Grande estava com gráfico chapado e diferente da cidade antiga. **Regra permanente ampliada: todo cenário e personagem novo segue o padrão visual original — nada de primitiva chapada, cor pastel lisa ou objeto sem textura/detalhe.** A praça e o canal foram refeitos com os materiais PBR `r_*` de `materiais_rua.json` (paralelepípedo, laje, reboco tingido, silhar, granito, telha, ardósia, madeira, pedra, janela/vitrine emissivos, fundo) e as peças originais de `objetos.glb` mescladas por material (árvores com folhagem, postes/lampiões, bancos, floreiras, barracas de feirinha com toldo listrado e mercadoria de verdade, fonte, palco, barco). Os 7 interiores e a sala oculta usam os mesmos materiais e mobília original. Auditoria do mapa todo: interiores das 6 lojas antigas (`lojas2.js`), móveis da casa/reforma da floricultura/bandeirolas (`vida.js`) e objetos destrutíveis (`consequencia.js`) também ganharam textura de madeira/reboco no padrão; bosque, casa e cidade antiga já estavam no padrão original. Entrada a pé sinalizada: portão de pedra com placa "Praça Grande", placa no início da avenida, avenida de paralelepípedo com lampiões, dica ao se aproximar e marcador no mapa. Vida de todo dia: 8 moradores do sistema original passeando, parando e conversando na praça e no canal das 7h às 19h30, recolhendo à noite (eventos mantêm o público de 12). Carregamento informativo: barra com etapa e porcentagem, dica rotativa, botão de música (toca após o primeiro toque, tema diurno novo em `audio.js`) e entrada em um toque; aquecimento de shaders limitado para entrar mais rápido. FPS escondido por padrão, opção "Mostrar FPS" em Ajustes (chave nova `mostrarFps`, quem tinha o padrão antigo ligado volta a esconder). Barra de consequência reposicionada sem sobrepor objetivo/FPS. Testes: roteiro novo `entrada26` (chegada a pé, vida sem evento, recolher à noite, FPS padrão/ligável, carregamento) e `praca_grande` verdes; fotos conferidas lado a lado com a cidade antiga.

### Entrega 26.1, hotfix de abertura e música: pronta

A 26 publicada (26-6bfe0) não abria no aparelho do dono: `ReferenceError: p is not defined` em `Ex.marca` (`expansao.js`), que usava `p` sem definir ao montar as marcas do mapa — o mapa do canto chama `extras()` todo quadro no navegador. Os roteiros não pegaram porque no headless o canvas do mapa é nulo e `extras()` nunca roda; o roteiro `entrada26` agora chama `Ex.marca()` direto, como o mapa faz. Correção: `const p=eu()` em `Ex.marca`. Varredura `no-undef` (ESLint) em todo `game/src`: limpa, sem outro caso do mesmo tipo. Música da tela inicial: o botão só ganhava ouvinte depois de baixar e montar o mundo (toque cedo se perdia) e o `resume()` do AudioContext não era aguardado; agora o áudio é criado no início, o botão ouve desde o primeiro toque e alterna tocar/pausar com estado no texto, `A.iniciar` aguarda o `resume` e devolve se está tocando, o decode dos efeitos não segura mais a música e a melodia ficou audível no alto-falante do celular.

### Entrega 27, QA sênior e correções dos prints do dono: pronta

Teste do dono na 26.1 (28/12 20:36) achou: barra de consequência no centro da tela, passeio de barco sem barco e água prendendo, ainda sem entrada na Praça Grande e portal sem entrada; ele pediu QA sênior completo de jogabilidade, mapa, gráficos e prédios vazados. Causas e correções:

- **Barra no centro**: a regra `@media(max-width:900px)` mandava a barra para `bottom:118px` — no celular deitado (largura CSS ~811) ela caía sobre o personagem. Agora é topo central compacta e fina em qualquer largura, sem sobrepor objetivo nem dinheiro/botões.
- **Barco invisível**: dois defeitos somados — `juntaGrupos` congela a matriz no mundo (o barco nascia preso na origem) e o aquecimento de shaders em `principal.js` desliga `Ex.malhas` sem religar as malhas-filhas do barco. Corrigido descongelando, religando as filhas no `passo` (lanternas do festival restauradas idem) e redesenhando o barco (casco escuro, proa/popa, bordas, bancos, mastro com bandeira e lampião; sem cobertura sobre o jogador).
- **Água prendendo / pontes intransitáveis**: a parede do canal atravessava as pontes, o tabuleiro não tinha colisão (caía na água) e depois virou parede de 0,72 m sem acesso. Agora: parede segmentada com vãos nas pontes, tabuleiro com colisão, rampas de madeira dos dois lados (degrau não sobe neste controlador), e quem cai na água recebe dica e botão "Subir na margem do canal" — nunca fica preso.
- **Sem entrada na Praça Grande**: a avenida x=20 batia na fileira contínua de prédios do norte (z 100–109 e borda z 113–123); o portão abria numa parede. Aberta a **travessa coberta**: `mundo.js` corta a geometria da rua no corredor x 17–23 (z 99–124, y 0,25–5,2) e parte os colisores em laterais+topo, `fisica.js` exclui o corredor da malha de telhados (triângulo grande da fachada bloqueava), e `expansao.js` reveste o túnel de silhar com vigas, lampiões e arcos com placa "Praça Grande" nas duas bocas. Caminhada real centro antigo → praça → centro testada.
- **Portal sem entrada**: o véu verde nascia a y=3,85 (acima da passagem) porque `filme()` soma 1,95 e `PORTAL[1]` já é o meio da moldura; os colisores dos postes flutuavam e a interação exigia y perto de 1,9. Véu na passagem, colisores no chão, interação alcançável a pé; ida e volta ao bosque testadas andando.
- **QA de navegação** (andando com colisão real): Rua do Arco e Rua do Poente ponta a ponta, travessa ida/volta, pontes z=140/164 ida/volta, cair na água e subir, embarcar/passear/desembarcar, portal ida/volta, os 7 interiores da Praça Grande e as 6 lojas antigas entrando e saindo pela porta — tudo no roteiro novo `correcoes27`. Fundo a oeste do canal ganhou chão, quarteirão distante e postes (antes era vazio). Fotos de dia/noite da praça, travessa e barco conferidas.
- **Pendências conhecidas (honesto)**: a cortina do palco e alguns prédios da praça ainda leem mais chapados que a cidade antiga em foto de perto; o chão molhado da chuva quadricula em Média; placa da travessa só desenha o texto no navegador de verdade (headless sem canvas). FPS e toque final só no S23 Ultra do dono.

### Entrega 28, interiores no padrão da Alfaiataria, multa e reputação: pronta

Teste do dono na 27 (28/12 21:38): os interiores da Praça Grande estavam como casca vazia — sem teto (céu dentro do prédio), paredes lisas, janelas como colagem, lampiões flutuando, Teatro Lira com cortina-parede roxa e assentos-caixa rosa; a Alfaiataria não vendia roupa; reputação em -64 sem como pagar multa nem recuperar.

- **Interiores refeitos** (`expansao.js`, `lojas2.js`): os 7 prédios da Praça Grande, a sala oculta e as 6 lojas antigas ganharam casca completa no padrão da Alfaiataria — forro com vigas e medalhão, lustre preso por corrente, arandelas na parede, lambril com rodapé e moldura dourada, janelas com caixilho, vitral e cortina com dobras, chão de tábuas, tapete e luz quente própria (ponto de luz só aceso dentro). Mobília por ramo com peças originais: Teatro com palco de tábuas, boca de cena, cortina de veludo com dobras e amarras, ribalta, 24 poltronas, camarotes com apoio e bilheteria; Mercado com estantes de lampiões e frascos; Torre com pedestal de runas, telescópio, escada caracol e estantes; Casa de Chá com mesas, cadeiras e balcão de bolos; Oficina com bancadas, pneus, painel de ferramentas e bicicleta; Sebo com estantes, escada e mesa de leitura; Floricultura com bancadas em degraus, vasos e plantas penduradas por corrente. Mobília sólida tem colisor. Auditoria com foto de todos os interiores (7 da praça, 6 lojas antigas, casa e alfaiataria) no roteiro `interiores28`.
- **Alfaiataria vendendo de novo**: com reputação -64 o preço sobe 25%, mas o título dizia "-25% de desconto" e a compra não dava retorno. Agora o título avisa "preços 25% maiores pela sua reputação", comprar confirma com dica e preço, saldo insuficiente recusa com "Faltam R$ X", e o contexto do provador/balcão ficou mais generoso ("Provar e comprar roupas"). Reputação baixa fecha a conversa dos donos, mas nunca a compra: mercado, chá e flores vendem com o preço da fama aplicado.
- **Multa e recuperação** (`consequencia.js`): multa proporcional à gravidade (R$ 60 + R$ 2 por ponto abaixo de -20; a -64 são R$ 148), pagável na Praça do Relógio, na cena da guarda ou direto na maleta — pagar limpa a ficha e traz a barra até -20, com recibo em dica. Doação diária de R$ 30 à fonte da Praça Grande sobe +4; pedidos do dia, reparo, presentes e patrocínio do Festival continuam valendo e agora estão explicados na maleta e ao tocar na barra de consequência.
- **Testes**: roteiro novo `interiores28` (comprar roupa a -64 de ponta a ponta, saldo insuficiente, multa e doação, entrar/sair/reentrar nos 7 com teto/luz/dono conferidos, comprar em mercado/chá/flores, teto nas 6 lojas antigas, fotos de auditoria) — tudo certo. Pendência da 27 riscada: cortina do palco e prédios da praça por dentro no padrão. Restam: chão molhado da chuva quadricula em Média; placa da travessa só desenha no navegador de verdade; FPS e toque final só no S23 Ultra do dono.
