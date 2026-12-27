#!/usr/bin/env python3
"""Gera base.mp3 (voz + apoios fixos) e sons/<id>_<1..3>.mp3 para o Estúdio de visualização."""
import json
import os
import re
import subprocess
import numpy as np
from scipy.io import wavfile

SR = 48000
RAIZ = "shorts/planta/"
OUT = RAIZ + "estudio/"
os.makedirs(OUT + "sons", exist_ok=True)

with open(RAIZ + "voz/falas.json", "r", encoding="utf-8") as f:
    META = json.load(f)
DUR = float(META["dur"])
N = int(round(DUR * SR))


def load_wav(p):
    sr, x = wavfile.read(p)
    x = x.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if np.abs(x).max() > 2.0:
        x /= 32768.0
    if sr != SR:
        x = np.interp(np.linspace(0, len(x) - 1, int(round(len(x) * SR / sr))), np.arange(len(x)), x)
    return x


def put(buf, x, s, db=0.0):
    i = int(round(s * SR))
    if i >= len(buf):
        return
    x = x[: len(buf) - i]
    buf[i : i + len(x)] += x * (10.0 ** (db / 20.0))


def mp3(x, path):
    tmp = "/tmp/_st.wav"
    wavfile.write(tmp, SR, np.clip(x, -0.95, 0.95).astype(np.float32))
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-codec:a", "libmp3lame", "-b:a", "128k", path], check=True)


# base.mp3 = voz (-17 LUFS) + apoios fixos + ambiente bem leve
vox = load_wav(RAIZ + "som/voz.wav")
base = vox.copy()
for arq, tempo, db in [
    ("efeitos/whoosh_cartao", 5.20, -24),
    ("efeitos/regador_pega", 8.05, -23),
    ("efeitos/passos", 11.20, -25),
    ("efeitos/passos", 20.45, -24),
    ("efeitos/caneca_pega", 35.50, -22),
    ("efeitos/passos", 36.25, -25),
    ("efeitos/cha_despeja", 38.05, -21),
    ("efeitos/passos", 41.20, -24),
    ("efeitos/piscada", 44.25, -21),
    ("efeitos/whoosh_cartao", 49.10, -24),
    ("efeitos/ambiente", 0.0, -36),
]:
    put(base, load_wav(RAIZ + "som/" + arq + ".wav"), tempo, db)
mp3(base, OUT + "base.mp3")

# 3 opções de cada grupo, já no nível de reprodução no estúdio
for k in (1, 2, 3):
    m = load_wav(RAIZ + f"som/opcoes/musica_{k}.wav") * (10.0 ** (-18.0 / 20.0))
    mp3(m, OUT + f"sons/musica_{k}.mp3")
    for nome, db in [("agua", -16.0), ("susto", -14.0), ("brilho", -15.0)]:
        s = load_wav(RAIZ + f"som/opcoes/{nome}_{k}.wav") * (10.0 ** (db / 20.0))
        mp3(s, OUT + f"sons/{nome}_{k}.mp3")

print("Stems do Estúdio de visualização prontos em", OUT)
