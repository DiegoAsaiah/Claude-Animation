# -*- coding: utf-8 -*-
"""Mixagem: voz + trilha sintetizada (climas por indice de palavra, ver SECOES) + SFX.
Uso: python som/mix.py [pasta_base]
Le voz/voz.wav, voz/tempos.json, som/eventos.json. Escreve som/mix.wav (-14 LUFS, -1 dBTP)."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
BASE = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 and sys.argv[1] != "--tabela" else Path(__file__).resolve().parent.parent
RNG = np.random.default_rng(7)

def db(x):
    return 10 ** (x / 20)

def rms(x):
    return float(np.sqrt(np.mean(x * x))) if len(x) else 0.0

def ffmpeg(*args, data=None):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin" if data is None else "-y", *args],
                       input=data, capture_output=True)
    if r.returncode:
        raise SystemExit(r.stderr.decode("utf-8", "replace")[-2000:])
    return r

# ---------- sintese ----------
def tt(d):
    return np.arange(int(d * SR)) / SR

def env(n, a=0.005, r=0.05):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] *= np.linspace(0, 1, na)
    e[n - nr:] *= np.linspace(1, 0, nr)
    return e

def filtro(x, f_lo, f_hi):
    """Passa-faixa por FFT com bordas suaves."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (f_lo / np.maximum(f, 1)) ** 4) / (1 + (f / f_hi) ** 4)
    return np.fft.irfft(X * g, len(x))

def varre(f):
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def norm(x, pico):
    return x * (pico / (np.max(np.abs(x)) + 1e-9))

def sfx(tipo):
    if tipo == "whoosh":
        t = tt(0.45); ruido = RNG.standard_normal(len(t))
        p = t / t[-1]
        y = filtro(ruido, 200, 900) * (1 - p) + filtro(ruido, 1200, 5000) * p
        return norm(y * np.sin(np.pi * p) ** 2, 0.45)
    if tipo == "pop":
        t = tt(0.12)
        return 0.5 * varre(250 + 900 * np.exp(-t * 45)) * np.exp(-t * 32) * env(len(t), 0.002, 0.02)
    if tipo == "incha":  # borracha enchendo
        t = tt(0.7); p = t / t[-1]
        f = 180 + 420 * p ** 1.5 + 18 * np.sin(2 * np.pi * 14 * t)
        y = varre(f) + 0.3 * varre(2 * f) + 0.5 * filtro(RNG.standard_normal(len(t)), 900, 3500)
        return norm(y * (0.25 + 0.75 * p) * env(len(t), 0.05, 0.06), 0.35)
    if tipo == "plim":
        t = tt(0.9)
        y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d)
                for f, a, d in ((1568, 1, 5), (2349, .6, 6), (3136, .35, 8)))
        return norm(y * env(len(t), 0.002, 0.1), 0.35)
    if tipo == "crash":  # vaso quebrando
        t = tt(1.0)
        y = 2.0 * filtro(RNG.standard_normal(len(t)), 700, 9000) * np.exp(-t * 11)
        y += 0.8 * np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18)
        for _ in range(22):  # cacos
            ini = int(RNG.uniform(0.01, 0.55) * SR); n = len(t) - ini
            f = RNG.uniform(1800, 7000)
            y[ini:] += RNG.uniform(.08, .35) * np.sin(2 * np.pi * f * t[:n]) * np.exp(-t[:n] * RNG.uniform(25, 60))
        return norm(y * env(len(t), 0.001, 0.15), 0.65)
    if tipo == "tensao":  # batida grave + drone dissonante
        t = tt(1.6)
        y = sum(np.sin(2 * np.pi * f * t) for f in (73.4, 77.8, 146.8, 207.7))
        y = y * (0.3 + 0.7 * t / t[-1]) * (1 + 0.3 * np.sin(2 * np.pi * 7 * t))
        y += 5 * varre(45 + 60 * np.exp(-t * 20)) * np.exp(-t * 7)
        return norm(y * env(len(t), 0.005, 0.3), 0.4)
    if tipo == "sobe":
        t = tt(1.4); p = t / t[-1]
        f = 220 * 2 ** (2.2 * p)
        y = varre(f) + 0.35 * varre(f * 1.5) + 0.25 * filtro(RNG.standard_normal(len(t)), 800, 6000) * p
        return norm(y * p ** 0.8 * env(len(t), 0.05, 0.12), 0.35)
    if tipo == "estouro":  # balao de borracha
        t = tt(0.3)
        y = 3 * filtro(RNG.standard_normal(len(t)), 500, 7000) * np.exp(-t * 38)
        y += 1.5 * varre(90 + 420 * np.exp(-t * 60)) * np.exp(-t * 18)
        return norm(y * env(len(t), 0.001, 0.05), 0.8)
    if tipo == "arrebenta":  # barbante: estalo + corda solta
        t = tt(0.35)
        y = varre(300 + 900 * np.exp(-t * 25)) * np.exp(-t * 14) * (1 + np.sin(2 * np.pi * 55 * t))
        y += 4 * filtro(RNG.standard_normal(len(t)), 2000, 8000) * np.exp(-t * 90)
        return norm(y * env(len(t), 0.001, 0.05), 0.45)
    if tipo in ("passo", "baque", "botasolta"):  # peso de ferro
        t = tt(0.4)
        y = varre(48 + 90 * np.exp(-t * 30)) * np.exp(-t * 12)
        y += 0.5 * filtro(RNG.standard_normal(len(t)), 100, 1200) * np.exp(-t * 30)
        y += 0.12 * (np.sin(2 * np.pi * 620 * t) + np.sin(2 * np.pi * 947 * t)) * np.exp(-t * 16)
        return norm(y * env(len(t), 0.002, 0.05), {"passo": .4, "baque": .55, "botasolta": .4}[tipo])
    if tipo == "racha":  # assoalho rachando
        t = tt(0.8)
        y = varre(40 + 60 * np.exp(-t * 12)) * np.exp(-t * 7)
        for k in range(14):
            ini = int(RNG.uniform(0, .4) * SR); n = int(.03 * SR)
            y[ini:ini + n] += filtro(RNG.standard_normal(n), 600, 4000) * np.exp(-tt(.03) * 120) * 1.5
        return norm(y * env(len(t), 0.002, 0.1), 0.55)
    if tipo == "coracao":
        t = tt(0.55)
        y = varre(45 + 40 * np.exp(-t * 30)) * np.exp(-t * 18)
        b = int(.2 * SR); y[b:] += 0.7 * y[:-b]
        return norm((y + 0.15 * np.sin(2 * np.pi * 180 * t) * np.exp(-t * 14)) * env(len(t), 0.004, 0.08), 0.4)
    if tipo == "miau":
        t = tt(0.42); p = t / t[-1]
        f = 520 + 330 * np.sin(np.pi * np.minimum(1, p * 1.25)) - 120 * p
        y = sum(a * varre(f * h) for h, a in ((1, 1), (2, .6), (3, .45 ), (4, .15)))
        return norm(y * np.sin(np.pi * p) ** 0.6 * env(len(t), 0.02, 0.06), 0.3)
    if tipo == "interrog":
        t = tt(0.3); p = t / t[-1]
        return 0.22 * varre(330 + 520 * p ** 2) * env(len(t), 0.01, 0.08)
    if tipo == "risco":
        t = tt(0.3); p = t / t[-1]
        y = filtro(RNG.standard_normal(len(t)), 2000, 7000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 9 * t)))
        return norm(y * env(len(t), 0.01, 0.06), 0.24)
    if tipo == "range":  # barbante esticando
        t = tt(0.45); p = t / t[-1]
        y = varre(130 + 110 * p) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (25 + 30 * p) * t)))
        return norm(filtro(y, 300, 2500) * np.sin(np.pi * p), 0.3)
    if tipo == "sino":
        t = tt(0.7)
        y = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((1047, 1), (1319, .7), (2637, .2)))
        return norm(y * np.exp(-t * 5) * env(len(t), 0.002, 0.08), 0.3)
    if tipo in ("decola", "queda"):
        t = tt(0.8); p = t / t[-1]
        q = p if tipo == "decola" else 1 - p
        y = varre(300 + 900 * q ** 1.5) + 0.4 * filtro(RNG.standard_normal(len(t)), 500, 4000)
        return norm(y * np.sin(np.pi * p) * env(len(t), 0.02, 0.05), 0.3)
    if tipo == "sobe_curta":
        t = tt(0.55); p = t / t[-1]
        y = varre(180 * 2 ** (1.8 * p)) + 0.3 * filtro(RNG.standard_normal(len(t)), 1000, 6000)
        return norm(y * p ** 2 * env(len(t), 0.02, 0.02), 0.35)
    if tipo == "vento":
        t = tt(2.2); p = t / t[-1]
        y = filtro(RNG.standard_normal(len(t)), 250, 1100) * (1 + 0.5 * np.sin(2 * np.pi * 1.3 * t))
        return norm(y * np.sin(np.pi * p) ** 2, 0.34)
    if tipo == "revela":
        y = np.zeros(int(1.3 * SR))
        for k, m in enumerate((76, 79, 83, 88)):
            soma(y, nota(m, .8), k * .1, .6)
        return norm(y, 0.35)
    if tipo == "pano":  # abraco
        t = tt(0.5); p = t / t[-1]
        return norm(filtro(RNG.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * p) ** 2, 0.34)
    if tipo == "caco":
        t = tt(0.18)
        y = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((2400, 1), (3900, .6), (5600, .3))) * np.exp(-t * 40)
        return norm(y * env(len(t), 0.001, 0.02), 0.3)
    if tipo == "torto":  # boing
        t = tt(0.5)
        return 0.3 * varre(220 + 110 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5)) * np.exp(-t * 6) * env(len(t), 0.005, 0.08)
    if tipo == "risada":  # risinho em notas
        y = np.zeros(int(.8 * SR))
        for k, m in enumerate((84, 81, 84, 79)):
            soma(y, nota(m, .25), k * .12, .7)
        return norm(y, 0.3)
    if tipo == "pedra":  # pedra caindo pesada
        t = tt(0.9)
        y = varre(36 + 110 * np.exp(-t * 20)) * np.exp(-t * 6)
        y += 1.2 * filtro(RNG.standard_normal(len(t)), 80, 900) * np.exp(-t * 14)
        return norm(y * env(len(t), 0.002, 0.1), 0.7)
    if tipo == "crack":
        t = tt(0.45)
        y = 3 * filtro(RNG.standard_normal(len(t)), 1200, 8000) * np.exp(-t * 60)
        for ini in (.05, .09, .15, .22):
            i = int(ini * SR); n = int(.025 * SR)
            y[i:i + n] += 2 * filtro(RNG.standard_normal(n), 700, 5000) * np.exp(-tt(.025) * 150)
        return norm(y * env(len(t), 0.001, 0.08), 0.55)
    if tipo == "arrasta":  # mala de pedras raspando
        t = tt(0.9); p = t / t[-1]
        y = filtro(RNG.standard_normal(len(t)), 150, 1500) * (0.55 + 0.45 * np.sin(2 * np.pi * 11 * t))
        for _ in range(12):
            i = int(RNG.uniform(0, .8) * SR); n = int(.05 * SR)
            y[i:i + n] += 1.5 * varre(np.full(n, RNG.uniform(300, 800))) * np.exp(-tt(.05) * 90)
        return norm(y * np.sin(np.pi * p) ** 0.5, 0.4)
    if tipo == "respingo":
        t = tt(1.0)
        y = filtro(RNG.standard_normal(len(t)), 500, 6000) * np.exp(-t * 5) * np.minimum(1, t / .03)
        y += 1.4 * varre(70 + 200 * np.exp(-t * 25)) * np.exp(-t * 14)
        for _ in range(9):  # gotas
            i = int(RNG.uniform(.2, .8) * SR); d = tt(.07)
            y[i:i + len(d)] += .5 * varre(700 + 9000 * d) * np.exp(-d * 45) * env(len(d), .003, .01)
        return norm(y * env(len(t), 0.002, 0.15), 0.6)
    if tipo == "volta":  # whoosh da pedra voltando: sobe e acelera
        t = tt(0.4); p = t / t[-1]
        y = varre(250 + 700 * p ** 2) + 2 * filtro(RNG.standard_normal(len(t)), 600, 4000)
        return norm(y * p ** 2 * env(len(t), 0.02, 0.02), 0.5)
    if tipo == "arremesso":
        t = tt(0.3); p = t / t[-1]
        return norm(filtro(RNG.standard_normal(len(t)), 700, 3500) * np.sin(np.pi * p) ** 2, 0.4)
    if tipo == "latido":
        t = tt(0.2); p = t / t[-1]
        f = 300 + 260 * np.sin(np.pi * p) - 100 * p
        y = sum(a * varre(f * h) for h, a in ((1, 1), (2, .8), (3, .6), (4, .3)))
        y += filtro(RNG.standard_normal(len(t)), 600, 2500)
        return norm(y * np.sin(np.pi * p) ** 0.5 * env(len(t), 0.008, 0.05), 0.45)
    if tipo == "moita":  # folhas
        t = tt(0.45); p = t / t[-1]
        y = filtro(RNG.standard_normal(len(t)), 2000, 7000) * np.abs(np.sin(2 * np.pi * 9 * t))
        return norm(y * np.sin(np.pi * p), 0.3)
    if tipo == "xicara":  # louca
        t = tt(0.5)
        y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, a, d in ((2093, 1, 14), (3322, .5, 22), (5100, .25, 35)))
        return norm(y * env(len(t), 0.001, 0.05), 0.28)
    if tipo == "vapor":
        t = tt(1.0); p = t / t[-1]
        return norm(filtro(RNG.standard_normal(len(t)), 2500, 8000) * np.sin(np.pi * p) ** 2, 0.16)
    if tipo in ("lembra", "transforma"):  # arpejo cintilante
        y = np.zeros(int(1.5 * SR))
        notas = (72, 76, 79, 84) if tipo == "lembra" else (84, 88, 91, 96, 100)
        for k, m in enumerate(notas):
            soma(y, nota(m, .9), k * (.13 if tipo == "lembra" else .07), .6)
        return norm(y, 0.3 if tipo == "lembra" else 0.38)
    raise SystemExit(f"tipo de SFX desconhecido: {tipo}")

def nota(midi, d, tipo="pluck"):
    t = tt(d); f = 440 * 2 ** ((midi - 69) / 12)
    if tipo == "pluck":
        y = (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) + .12 * np.sin(6 * np.pi * f * t))
        return y * np.exp(-t * 9) * env(len(t), 0.004, 0.03)
    if tipo == "baixo":
        return (np.sin(2 * np.pi * f * t) + .2 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * env(len(t), 0.008, 0.05)
    return (np.sin(2 * np.pi * f * t) + np.sin(2 * np.pi * f * 1.004 * t)) * 0.5 * env(len(t), min(.4, d / 3), min(.5, d / 3))

def soma(buf, x, t0, g=1.0):
    i = int(round(t0 * SR))
    if i < 0:
        x, i = x[-i:], 0
    n = min(len(x), len(buf) - i)
    if n > 0:
        buf[i:i + n] += g * x[:n]

def clima(nome, dur, tom=0):
    """Gera um trecho de trilha com 'dur' segundos; 'tom' transpoe em semitons."""
    y = np.zeros(int(dur * SR) + 4 * SR)
    def acorde(notas, g, ini=0.0, d=None):
        for m in notas:
            soma(y, nota(m + tom, d or dur - ini, "pad"), ini, g)
    if nome == "curiosa":  # pizzicato saltitante em do, 112 bpm
        p = 60 / 112 / 2
        mel = [72, None, 76, 79, None, 76, 74, None, 72, None, 77, 81, None, 79, 74, 71]
        for i in range(int(dur / p)):
            if mel[i % 16]:
                soma(y, nota(mel[i % 16], .4), i * p, .5)
            if i % 2 == 0:
                soma(y, nota([48, 55, 53, 55][(i // 2) % 4], .45, "baixo"), i * p, .7)
    elif nome == "comica":  # fagote saltitante, notas curtas
        p = 0.22
        mel = [67, None, 66, 67, 70, None, 67, None, 65, None, 64, 65, 68, None, 61, None]
        for i in range(int(dur / p)):
            if mel[i % 16]:
                soma(y, nota(mel[i % 16] - 7, .22), i * p, .6)
            if i % 4 in (0, 2):
                soma(y, nota([43, 38, 41, 36][(i // 4) % 4], .3, "baixo"), i * p, .8)
    elif nome == "tensa":  # pulso grave em semitons + cordas
        p = 0.34
        for i in range(int(dur / p)):
            soma(y, nota(38 if i % 8 < 6 else 39, .32, "baixo"), i * p, .8)
            if i % 4 == 3:
                soma(y, nota(74 + (i // 4) % 2, .25), i * p, .25)
        acorde((50,), .25); acorde((56,), .18); acorde((63,), .1)
    elif nome in ("agitada", "corrida"):  # ostinato; a corrida tem bumbo
        p = 60 / (132 if nome == "agitada" else 164) / 2
        mel = [69, 72, 76, 72, 71, 74, 77, 74]
        for i in range(int(dur / p)):
            soma(y, nota(mel[i % 8] + tom, .25), i * p, .45)
            if i % 2 == 0:
                soma(y, nota([45, 45, 41, 43][(i // 8) % 4] + tom, .3, "baixo"), i * p, .8)
            if nome == "corrida" and i % 2 == 0:
                k = tt(.2); soma(y, varre(45 + 90 * np.exp(-k * 35)) * np.exp(-k * 20), i * p, 1.1)
        acorde((57, 64), .1)
    elif nome in ("quieto", "estouros"):  # so um drone
        acorde((38, 45), .4); acorde((62,), .08)
    elif nome == "suave":  # piano lento, fa maior
        prog = ((53, 60, 69, 72), (52, 60, 67, 72), (50, 57, 65, 69), (46, 58, 62, 70))
        for k in range(int(dur / 2.4) + 1):
            c = prog[k % 4]; t0 = k * 2.4
            if t0 >= dur:
                break
            acorde(c[:2], .12, t0, 2.9)
            for j, m in enumerate((c[0] + 12, c[2], c[3], c[2])):
                soma(y, nota(m, 1.1), t0 + j * .6, .35)
    else:  # alegre: fecho em do maior, 120 bpm
        p = 0.25
        mel = [72, 76, 79, 76, 77, 81, 84, 81, 79, 83, 86, 83, 84, None, 79, None]
        for i in range(int(dur / p)):
            if mel[i % 16]:
                soma(y, nota(mel[i % 16], .45), i * p, .45)
            if i % 2 == 0:
                soma(y, nota([48, 53, 55, 48][(i // 4) % 4], .4, "baixo"), i * p, .65)
        soma(y, nota(84, .5), dur - .7, .7)
    n = int(dur * SR)
    return y[:n] * env(n, 0.35, 0.35)

# (clima, palavra inicial, nivel em dB, transposicao)
SECOES = [("curiosa", 0, 0, 0), ("tensa", 19, -3, 0), ("comica", 45, 0, 0), ("suave", 60, -3, 0),
          ("tensa", 82, -1, 0), ("tensa", 93, 1, 1), ("quieto", "105f", -30, 0),
          ("suave", 115, -2, 2), ("alegre", 134, -3, 0)]

def limita(x, teto, janela=0.004):
    """Limitador com antecipacao, sem distorcer."""
    w = int(janela * SR) | 1
    g = np.minimum(1.0, teto / (np.abs(x) + 1e-12))
    pad = np.pad(g, w, mode="edge")
    g = np.lib.stride_tricks.sliding_window_view(pad, w).min(axis=1)[w // 2 + 1:][:len(x)]
    c = np.cumsum(np.pad(g, (w // 2 + 1, w // 2), mode="edge"))
    g = (c[w:] - c[:-w]) / w
    return np.clip(x * g[:len(x)], -teto, teto)

def salva(caminho, x):
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(caminho), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.repeat(pcm, 2).tobytes())

def loudnorm_medir(arq):
    r = ffmpeg("-i", str(arq), "-af", "loudnorm=I=-14:TP=-1.3:LRA=11:print_format=json", "-f", "null", "-")
    return json.loads(re.findall(r"\{[^{}]*\}", r.stderr.decode("utf-8", "replace"))[-1])

def main():
    r = ffmpeg("-i", str(BASE / "voz/voz.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-")
    voz = np.frombuffer(r.stdout, "<f4").astype(float)
    tempos = json.loads((BASE / "voz/tempos.json").read_text(encoding="utf-8-sig"))
    eventos = json.loads((BASE / "som/eventos.json").read_text(encoding="utf-8-sig"))
    palavras = tempos["palavras"]
    dur = float(tempos.get("dur") or len(voz) / SR)
    N = int(round(dur * SR))
    voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]

    # voz: nivel de referencia -18 dBFS nas palavras
    mask = np.zeros(N, bool)
    for p in palavras:
        mask[int(p["ini"] * SR):int(p["fim"] * SR)] = True
    ref = rms(voz[mask]) if mask.any() else rms(voz)
    voz = limita(filtro(voz, 60, 16000) * (db(-18) / max(ref, 1e-6)), db(-4))

    def quando(w):  # indice = inicio da palavra; "Nf" = fim da palavra N
        return palavras[int(w[:-1])]["fim"] if isinstance(w, str) else palavras[w]["ini"]
    ini = [0.0 if w == 0 else quando(w) for _, w, _, _ in SECOES] + [min(dur, palavras[-1]["fim"] + .3)]
    trilha = np.zeros(N)
    for k, (nome, _, nivel, tom) in enumerate(SECOES):
        a = max(0.0, ini[k] - .18)
        b = min(ini[-1], ini[k + 1] + .18)
        y = clima(nome, b - a, tom)
        y *= db(-27 + nivel) / max(rms(y[np.abs(y) > 1e-4]), 1e-6)
        soma(trilha, y, a)

    # trilha: 9 dB abaixo da voz, mais 9 dB de reducao enquanto ha fala
    fala = np.zeros(N)
    for p in palavras:
        fala[max(0, int((p["ini"] - .08) * SR)):int((p["fim"] + .18) * SR)] = 1
    w = int(.16 * SR)
    c = np.cumsum(np.pad(fala, (w // 2 + 1, w - w // 2 - 1)))
    fala = (c[w:] - c[:-w]) / w
    trilha *= db(-9 * fala)

    efeitos = np.zeros(N)
    for e in eventos:
        x = sfx(e["tipo"])
        if x is not None:
            soma(efeitos, x, float(e["t"]))
    efeitos *= db(-5 * fala)

    bed = trilha + efeitos
    k = int((palavras[-1]["fim"] + .05) * SR)
    bed[k:] *= np.pad(np.linspace(1, 0, int(.35 * SR)), (0, N), mode="constant")[:N - k]

    # garante voz pelo menos 11 dB acima do fundo em cada palavra, com ganho sem degrau
    passo = SR // 1000
    ganho = np.ones(N // passo + 1)
    for p in palavras:
        a, b = int(p["ini"] * SR), min(N, int(p["fim"] * SR))
        v, f = rms(voz[a:b]), rms(bed[a:b])
        if v > db(-45) and f > v * db(-11.2):
            a2, b2 = max(0, a // passo - 15), b // passo + 15
            ganho[a2:b2] = np.minimum(ganho[a2:b2], v * db(-11.2) / f)
    jan = 81
    g = np.lib.stride_tricks.sliding_window_view(np.pad(ganho, jan // 2, mode="edge"), jan).min(axis=1)
    g = np.convolve(np.pad(g, jan // 2, mode="edge"), np.ones(jan) / jan, "valid")
    ganho_s = np.interp(np.arange(N) / passo, np.arange(len(g)), g)
    bed *= ganho_s
    fim = env(N, 0.01, 0.25)
    mix = (voz + bed) * fim

    margens = []
    for p in palavras:
        a, b = int(p["ini"] * SR), min(N, int(p["fim"] * SR))
        v, f = rms(voz[a:b]), rms(bed[a:b])
        if v > db(-45):
            margens.append(20 * np.log10(v / max(f, 1e-9)))

    # -14 LUFS / -1 dBTP: ajusta ganho+limitador e depois loudnorm linear (2 passadas)
    saida, tmp = BASE / "som/mix.wav", BASE / "som/_premix.wav"
    salva(tmp, mix)
    for _ in range(3):
        m = loudnorm_medir(tmp)
        g = -14 - float(m["input_i"])
        if abs(g) < .2 and float(m["input_tp"]) <= -1.3:
            break
        mix = limita(mix * db(g), db(-1.8))
        salva(tmp, mix)
    m = loudnorm_medir(tmp)
    af = ("loudnorm=I=-14:TP=-1.3:LRA=20:linear=true:"
          f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    ffmpeg("-y", "-i", str(tmp), "-af", af, "-ar", str(SR), "-c:a", "pcm_s16le", str(saida))
    tmp.unlink()
    f = loudnorm_medir(saida)
    print(f"ok {saida} dur={dur:.2f}s LUFS={f['input_i']} TP={f['input_tp']} dBTP "
          f"voz-fundo_min={min(margens or [0]):.1f} dB mediana={np.median(margens):.1f} dB eventos={len(eventos)}")
    if "--tabela" in sys.argv:  # pico de cada SFX (janela 30 ms) contra a voz media e a trilha local
        def alto(x):
            n = int(.03 * SR)
            return max(rms(x[i:i + n]) for i in range(0, max(1, len(x) - n), n // 2))
        ref = rms(voz[mask])
        for e in eventos:
            a = int(e["t"] * SR); b = min(N, a + int(.6 * SR))
            s_, t_ = 20 * np.log10(alto(efeitos[a:b] * ganho_s[a:b]) / ref + 1e-9), 20 * np.log10(alto(trilha[a:b] * ganho_s[a:b]) / ref + 1e-9)
            print(f'{e["t"]:7.2f} {e["tipo"]:11s} sfx-voz={s_:6.1f} trilha-voz={t_:6.1f}')

if __name__ == "__main__":
    main()
