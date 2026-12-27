#!/bin/bash
set -e
cd "$(dirname "$0")/../../.."
D=shorts/planta/edicao
mkdir -p $D/base/node_modules/three/build $D/base/node_modules/three/examples/jsm $D/texturas $D/voz $D/som
# COPIAR o estúdio pronto (base/estudio-edicao/estudio.html), nunca recriar de memória!
sed -e 's|<title>.*</title>|<title>Estúdio de Edição · A Planta que Respondeu (Tito \& Dona Neide)</title>|' \
    -e 's|<h2>Edição[^<]*</h2>|<h2>Edição · A Planta que Respondeu (Tito \& Dona Neide)</h2>|' \
    -e 's|placeholder="ex.: aqui o lobo[^"]*"|placeholder="ex.: ajustar mão no regador"|' \
    base/estudio-edicao/estudio.html > $D/index.html
cp base/estudio-edicao/efeitos.js base/estudio-edicao/regras-resumo.md $D/
cp base/estudio-edicao/texturas/ceu.js $D/texturas/
cp base/personagem-3d.js base/pegada.js base/limite-pecas.js $D/base/
cp base/node_modules/three/build/three.module.js base/node_modules/three/build/three.core.js $D/base/node_modules/three/build/
cp -r base/node_modules/three/examples/jsm/postprocessing base/node_modules/three/examples/jsm/shaders base/node_modules/three/examples/jsm/loaders base/node_modules/three/examples/jsm/environments base/node_modules/three/examples/jsm/math base/node_modules/three/examples/jsm/utils $D/base/node_modules/three/examples/jsm/
cp shorts/planta/som/mix_previa.mp3 $D/voz/mix.mp3
cp shorts/planta/som/voz.mp3 shorts/planta/som/efeitos.mp3 $D/som/
sed -e 's|/base/estudio-edicao/|./|g' -e 's|/base/|./base/|g' shorts/planta/cena.html > $D/cena.html
echo "Estúdio de edição montado em $D"
