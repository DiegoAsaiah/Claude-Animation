#!/bin/sh
# Copia a cena e o que ela usa para estudio/ e gera as faixas (base + opções de som) antes de atualizar o Estúdio ao vivo.
cd "$(dirname "$0")" && R=. && B=../../../base
mkdir -p $R/base/node_modules/three/build $R/sons
sed 's#"/base/#"./base/#g; s#'"'"'/base/#'"'"'./base/#g' ../cena.html > $R/cena.html
cp $B/personagem-3d.js $B/pegada.js $B/limite-pecas.js $R/base/
T=$B/node_modules; [ -d $T/three ] || T=/home/user/claude/base/node_modules
cp $T/three/build/three.module.js $T/three/build/three.core.js $R/base/node_modules/three/build/
(cd ../../.. && python3 shorts/sono/estudio/stems.py)
