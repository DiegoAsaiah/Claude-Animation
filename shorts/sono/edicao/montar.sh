#!/bin/sh
# Copia a cena (com o gancho de edição), a base, o three.js e o som do estúdio de visualização para edicao/ antes de atualizar o Estúdio de edição.
cd "$(dirname "$0")" && B=../../../base
mkdir -p base/node_modules/three/build sons
sed '/ponteBlender/d; /^\/\/ BLENDER:/d; s#"/base/#"./base/#g; s#'"'"'/base/#'"'"'./base/#g' ../cena.html > cena.html
cp $B/personagem-3d.js $B/pegada.js $B/limite-pecas.js base/
T=$B/node_modules; [ -d $T/three ] || T=/home/user/claude/base/node_modules
cp $T/three/build/three.module.js $T/three/build/three.core.js base/node_modules/three/build/
cp ../estudio/base.mp3 . && cp ../estudio/sons/*.mp3 sons/
# o editor precisa de pernas e olhos do boneco (só expõe, não muda o visual): ajuste na CÓPIA, a base fica intacta
sed -i 's/return { grupo, anima, bracos, cabeca, tronco, maos:/return { grupo, anima, bracos, pernas, olhos, cabeca, tronco, maos:/' base/personagem-3d.js
