#!/bin/sh
# uso: sh tratar-voz.sh entrada saida.wav   (limpa microfone comum: ruido, grave, clareza, volume)
ffmpeg -y -v error -i "$1" -ac 1 -af "highpass=f=75,afftdn=nr=10:nf=-55:tn=1,equalizer=f=220:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=2.5,treble=g=1.5:f=8500,deesser=i=0.25,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=150:makeup=2,silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-18:TP=-2" -ar 24000 "$2"
