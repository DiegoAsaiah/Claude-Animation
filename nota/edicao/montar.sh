#!/bin/bash
set -e
cd "$(dirname "$0")"
RAIZ=../../..
EST=$RAIZ/base/estudio-edicao

# Copia o Estúdio de Edição pronto (nunca recriar de memória) e troca só o título
sed 's|<title>Edição · [^<]*</title>|<title>Edição · Nota das Pessoas</title>|' "$EST/estudio.html" > index.html

# Copia a cena ajustando /base/ para ./base/
sed 's|"/base/|"./base/|g; s|'"'"'/base/|'"'"'./base/|g' ../cena.html > cena.html

# Copia módulos nativos do estúdio, efeitos, Effekseer e HDRI
cp "$EST/efeitos.js" "$EST/efeitos-effekseer.js" "$EST/sombra.js" "$EST/aplicar-edicoes.js" "$EST/regras-resumo.md" .
mkdir -p effekseer texturas voz base/node_modules/three
cp "$EST/effekseer/pacote.js" effekseer/
cp "$EST/texturas/ceu.js" texturas/

# Copia base necessária
cp "$RAIZ/base/personagem-3d.js" "$RAIZ/base/pegada.js" "$RAIZ/base/limite-pecas.js" base/
cp -r "$RAIZ/base/node_modules/three/build" "$RAIZ/base/node_modules/three/examples" base/node_modules/three/

# Copia faixas de áudio (mix principal + faixas separadas para conferência Voz > efeitos)
cp ../som/mix.mp3 voz/mix.mp3
cp ../voz/mix.mp3 voz/voz.mp3
cp ../som/efeitos.mp3 voz/efeitos.mp3

echo "montar.sh OK em $(pwd)"
