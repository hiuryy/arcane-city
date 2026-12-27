# Contrato de arte — Arcane City, Entrega 1
Jogo web 3D (Babylon.js, WebGL2) para celular (Galaxy S23 Ultra). Uma rua de cidade moderna com alma antiga, fim de tarde dourado, névoa, pedra velha, magia. Clima parecido com o de fantasia escolar britânica AAA, mas TUDO original: nenhum nome, brasão, logotipo, marca, personagem ou lugar de obra existente. Textos em português do Brasil. Sem dados pessoais em arquivo nenhum.
Qualidade pedida: realista de verdade (não cartoon, não low-poly estilizado, não "caixas com textura"). Bordas chanfradas, espessura, sujeira, desgaste, variação.

## Mundo
- Mão direita, metros, Y para cima. A rua corre no eixo Z (−60 a +60). Jogador nasce em z≈−45 olhando para +Z.
- ATENÇÃO: olhando para +Z, a direita da tela é −X.
- Direção para o sol: normalize(0.36, 0.5, 0.79) (contraluz dourada para quem anda em +Z). Luz e céu já existem no motor; ninguém embute luz nas texturas (albedo sem sombra dirigida; AO leve no canal R do ORM pode).
- Pista: x de −3.5 a 3.5, topo y=0. Meio-fio e calçadas: |x| de 3.5 a 8, topo y=0.14. Fachadas em x=±8 (podem ter saliências até ~0.5 m sobre a calçada).

## Malhas (GLB sem textura)
- Use `tools/glb.mjs` (`escreverGLB(arquivo, nos)`), Node ES module. Material é só um NOME; os parâmetros ficam no JSON de materiais. Anti-horário = frente. UV em repetições de textura (já dividido pelo tamanho do ladrilho). Cor de vértice opcional (`cor`, RGBA linear 0..1) multiplica o albedo: use para variar tom e sujeira entre peças.
- Depois a luz do ambiente (oclusão, rebote, lâmpadas) é calculada POR VÉRTICE por outro programa. Então paredes, pisos e tampos grandes precisam de vértices a cada ~1 m (pisos perto do jogador 0.8 m, paredes até 1.5 m) e extras perto de cantos. Não calcule essa luz você.
- Ordem dos vértices sem duplicação exagerada (reaproveite vértices com mesma normal/UV).

## Materiais (JSON por área, texturas .webp na MESMA pasta)
{ "nome": { "cor":"x_cor.webp", "normal":"x_nor.webp", "orm":"x_orm.webp", "tinta":[r,g,b linear], "rugosidade":1, "metal":1, "forcaNormal":1, "emissivo":[r,g,b], "emissivoForca":4, "emissivoMapa":"...", "vidro":true, "alfaVidro":0.25, "alfa":"teste"|"mistura", "corte":0.45, "folha":true, "duplaFace":true, "verniz":1, "molhado":true } }
- normal no padrão OpenGL/glTF (verde para cima). orm: R oclusão, G rugosidade, B metal; `rugosidade` e `metal` multiplicam o mapa (sem mapa, são o valor direto, metal 0 por padrão).
- `molhado`: só pisos (ganham poças e reflexo no motor). `folha`: folhagem com luz atravessando. `verniz`: pintura de carro.
- Texturas em potência de 2, até 1024×1024 (atlas até 2048 só se justificar). WebP: cor q≈82, normal q≈88 (ou lossless pequeno), orm q≈80. Poucos materiais: cada material = 1 chamada de desenho.
- Texturas prontas CC0 (Poly Haven, licença conferida) em /tmp/env/fit/*.{col,orm,nor}.webp (512–1024 px, ladrilhos). Folhas de contato: /tmp/env/fit.png. Modelos CC0 em /tmp/dl/packs/fitout-assets. O resto é procedural (numpy + pillow, ou C++). Não use pengcut (CC BY) nem KayKit/Kenney (visual cartoon). Não baixe nada da internet e não instale pacotes.

## Ver o resultado
`cd /tmp/arcane && node tools/bancada.mjs /tmp/arcane/shots/SUAAREA_1.png --cam 3,1.7,-4 --alvo 0,1,0 --fov 50 --tam 960x540 --mat pasta/materiais.json pasta/arquivo.glb game/assets/hero.glb@2,0,1,180`
Mostra com a luz, o céu, a sombra e a névoa reais do jogo (Mesa por CPU, ~15–40 s; rode no máximo 1 por vez, há 4 núcleos divididos por três pessoas). `--semchao` tira o chão de teste. O herói (1,79 m) serve de escala. ABRA cada imagem com a ferramenta Read, critique com dureza como diretor de arte de jogo AAA, corrija e repita: de longe, à altura dos olhos (1,6 m) e de perto (1,5 m). Imagem não vista = não testada.
Não altere arquivos em game/src, tools/*.mjs, nem de outra área; se achar defeito ali, relate. Nunca abra ou instale navegador.

## Entrega
Pasta `/tmp/arcane/game/assets_SUAAREA/` com GLB, materiais_SUAAREA.json, texturas e dados; geradores em `/tmp/arcane/tools/SUAAREA/` reexecutáveis com um comando descrito em README curto. Ao fim: números (triângulos, materiais, bytes), o que você viu nas imagens finais (caminhos), fraquezas honestas.
