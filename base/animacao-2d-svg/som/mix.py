# -*- coding: utf-8 -*-
"""Mixagem: voz + trilha sintetizada (curiosa/tensa/fecho) + SFX.
Uso: python som/mix.py [pasta_base]
Le voz/voz.wav, voz/tempos.json, som/eventos.json. Escreve som/mix.wav (-14 LUFS, -1 dBTP)."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

SR = 48000
BASE = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent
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
    return None  # silencio e tratado na trilha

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

def clima(nome, dur):
    """Gera um trecho de trilha com 'dur' segundos."""
    y = np.zeros(int(dur * SR) + SR)
    if dur <= 0:
        return y[:0]
    if nome == "curiosa":  # pizzicato saltitante em do maior, 112 bpm
        p = 60 / 112 / 2
        mel = [72, None, 76, 79, None, 76, 74, None, 72, None, 77, 81, None, 79, 74, 71]
        for i in range(int(dur / p) + 1):
            if mel[i % len(mel)]:
                soma(y, nota(mel[i % len(mel)], .4), i * p, .5)
            if i % 2 == 0:
                soma(y, nota([48, 55, 53, 55][(i // 2) % 4], .45, "baixo"), i * p, .7)
    elif nome == "tensa":  # pulso grave em semitons + cordas
        p = 0.34
        for i in range(int(dur / p) + 1):
            soma(y, nota(38 if i % 8 < 6 else 39, .32, "baixo"), i * p, .8)
            if i % 4 == 3:
                soma(y, nota(74 + (i // 4) % 2, .25), i * p, .25)
        for m, g in ((50, .25), (56, .18), (63, .1)):
            soma(y, nota(m, dur, "pad"), 0, g)
    else:  # fecho: acorde suspenso e arpejo que sobe
        for m in (48, 55, 64, 71):
            soma(y, nota(m, dur, "pad"), 0, .16)
        for i, m in enumerate([72, 76, 79, 83, 84, 88] * (int(dur / 1.8) + 1)):
            if i * .3 < dur - .2:
                soma(y, nota(m, .7), i * .3, .35)
    n = int(dur * SR)
    return y[:n] * env(n, 0.08, 0.15)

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

    # inicio da ultima frase (depois da penultima pontuacao final)
    fins = [i for i, p in enumerate(palavras[:-1]) if re.search(r"[.!?…]\W*$", p["p"])]
    sil = sorted(e["t"] for e in eventos if e["tipo"] == "silencio")
    if fins:
        ultima = palavras[fins[-1] + 1]["ini"]
        antes = palavras[fins[-1]]["fim"]
    else:
        ultima = (sil[-1] + 0.6) if sil else dur * 0.85
        antes = ultima - 0.6
    ini_sil = min([antes] + [t for t in sil if ultima - 2.5 <= t < ultima])
    ini_sil = max(0.0, min(ini_sil, ultima - 0.25))
    tensas = [e["t"] for e in eventos if e["tipo"] in ("crash", "tensao") and e["t"] < ini_sil]
    t_tensa = min(tensas) if tensas else ini_sil * 0.6

    trilha = np.zeros(N)
    soma(trilha, clima("curiosa", t_tensa), 0)
    soma(trilha, clima("tensa", ini_sil - t_tensa), t_tensa)
    soma(trilha, clima("fecho", dur - ultima), ultima)

    # trilha: nivel base 9 dB abaixo da voz, mais 9 dB de reducao enquanto ha fala
    trilha *= db(-27) / max(rms(trilha[np.abs(trilha) > 1e-4]), 1e-6)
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
    # quase silencio antes da ultima frase (trilha e caudas de efeito)
    t = np.arange(N) / SR
    corte = np.interp(t, [ini_sil, ini_sil + .12, ultima - .05, ultima + .1], [1, .02, .02, 1])
    bed *= corte

    # garante voz pelo menos 10 dB (usa 11) acima do fundo em cada palavra
    ganho = np.ones(N)
    for p in palavras:
        a, b = int(p["ini"] * SR), min(N, int(p["fim"] * SR))
        v, f = rms(voz[a:b]), rms(bed[a:b])
        if v > db(-45) and f > v * db(-11):
            a2, b2 = max(0, a - int(.02 * SR)), min(N, b + int(.02 * SR))
            ganho[a2:b2] = np.minimum(ganho[a2:b2], v * db(-11) / f)
    bed *= ganho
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
          f"voz-fundo_min={min(margens or [0]):.1f} dB silencio={ini_sil:.2f}-{ultima:.2f}s tensa={t_tensa:.2f}s")

if __name__ == "__main__":
    main()
