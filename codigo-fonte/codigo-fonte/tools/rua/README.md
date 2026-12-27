# Rua (geradores)

Refaz tudo em `game/assets_rua`:

    cd tools/rua && OPENBLAS_NUM_THREADS=1 python3 texturas.py && node atlas.mjs && node rua.mjs && node testa_colisores.mjs

- `texturas.py [nomes]`: texturas ladrilháveis (cor, normal, orm). `atlas.mjs`: janelas, vitrines, letreiros, grades, fundo.
- `rua.mjs`: monta pisos, largo, beco, portão, escadaria e silhuetas; chama `predios.mjs` (prédios), `pecas.mjs` (janelas, portas, vitrines, varandas, telhados) e `lib.mjs` (malha, sombra, colisor). `V=1` mostra a contagem; `SO=chao,A1` gera só essas partes em /tmp/ruatmp.
- `testa_colisores.mjs`: anda por inundação a partir do nascimento e acusa fuga, buraco ou degrau sem volta.

Origem: tijolo derivado do pacote CC0 em `/tmp/env/fit`; todo o resto é procedural.
