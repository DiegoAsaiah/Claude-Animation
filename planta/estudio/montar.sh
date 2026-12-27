#!/bin/bash
set -e
cd "$(dirname "$0")/../../.."
D=shorts/planta/estudio
mkdir -p $D/base/node_modules/three/build $D/base/node_modules/three/examples/jsm $D/texturas $D/som
cp base/personagem-3d.js base/pegada.js base/limite-pecas.js $D/base/
cp base/estudio-edicao/efeitos.js $D/
cp base/estudio-edicao/texturas/ceu.js $D/texturas/
cp -r base/node_modules/three/build/three.module.js base/node_modules/three/build/three.core.js $D/base/node_modules/three/build/
cp -r base/node_modules/three/examples/jsm/postprocessing base/node_modules/three/examples/jsm/shaders base/node_modules/three/examples/jsm/loaders base/node_modules/three/examples/jsm/environments base/node_modules/three/examples/jsm/math base/node_modules/three/examples/jsm/utils $D/base/node_modules/three/examples/jsm/
cp shorts/planta/som/voz.mp3 shorts/planta/som/efeitos.mp3 $D/som/
sed -e 's|/base/estudio-edicao/|./|g' -e 's|/base/|./base/|g' shorts/planta/cena.html > $D/cena.html
python3 shorts/planta/estudio/stems.py
echo "Estúdio de visualização montado em $D"
