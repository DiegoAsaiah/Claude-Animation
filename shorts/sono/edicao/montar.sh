#!/bin/sh
# Copia a cena (com o gancho de edição), a base, o three.js e o som do estúdio de visualização para edicao/ antes de atualizar o Estúdio de edição.
cd "$(dirname "$0")" && B=../../../base
mkdir -p base/node_modules/three/build sons
sed 's#"/base/#"./base/#g; s#'"'"'/base/#'"'"'./base/#g' ../cena.html > cena.html
cp $B/personagem-3d.js $B/pegada.js $B/limite-pecas.js base/
T=$B/node_modules; [ -d $T/three ] || T=/home/user/claude/base/node_modules
cp $T/three/build/three.module.js $T/three/build/three.core.js base/node_modules/three/build/
cp ../estudio/base.mp3 . && cp ../estudio/sons/*.mp3 sons/
