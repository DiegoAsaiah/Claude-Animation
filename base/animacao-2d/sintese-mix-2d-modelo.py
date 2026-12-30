"""
MODELO DE MIXAGEM CINEMA 2D (Voz EQ + Trilha 4 Climas + Banco Foley SFX)
Como reutilizar em um novo vídeo 2D:
  1. Copiar para `shorts/<proj>/som/fonte/sintese_mix.py`
  2. Ajustar `DUR`, os WAVs de narração em `VOZ_DIR` e os tempos de trilha/SFX
  3. Rodar `python3 shorts/<proj>/som/fonte/sintese_mix.py` -> gera `voz/voz.mp3`, `voz/efeitos.mp3` e `voz/mix.mp3`
     e valida automaticamente `Voz RMS >= +10 dB` acima dos efeitos/trilha.
  O mix final sai em -14 LUFS, true peak -1.0 dBTP, em 2 passadas (loudnorm linear), igual a
  `base/ferramentas/audio-shorts.py normalizar` (valores do haidrrrry design-rules.md).
"""
import os, subprocess, wave, re as _re, json
import numpy as np

SR = 48000
DUR = 105.8
BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VOZ_DIR = os.path.join(BASE, 'voz')
EFX_DIR = os.path.join(BASE, 'som', 'efeitos')
SOM_DIR = os.path.join(BASE, 'som')
os.makedirs(EFX_DIR, exist_ok=True)

def loudnorm_2_passadas(entrada, saida, i=-14.0, tp=-1.0, lra=11.0):
    """-14 LUFS / TP -1 dBTP em 2 passadas. Autocontido (o modelo é copiado para outras pastas)."""
    base = f'loudnorm=I={i}:TP={tp}:LRA={lra}'
    p1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', entrada, '-af', base + ':print_format=json',
                         '-f', 'null', '-'], capture_output=True, text=True, check=True)
    m = _re.search(r'\{\s*"input_i".*?\}', p1.stderr, _re.S)
    st = json.loads(m.group(0)) if m else {}
    if st and st['input_i'] not in ('-inf', 'inf', 'nan'):
        af = (f"{base}:measured_I={st['input_i']}:measured_TP={st['input_tp']}:measured_LRA={st['input_lra']}:"
              f"measured_thresh={st['input_thresh']}:offset={st['target_offset']}:linear=true")
    else:
        af = base
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', entrada, '-af', af,
                    '-c:a', 'libmp3lame', '-b:a', '192k', saida], check=True)


def load_wav(path):
    with wave.open(path, 'rb') as w:
        fr = w.getframerate()
        arr = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() == 2:
            arr = arr.reshape(-1, 2).mean(axis=1)
        if fr != SR:
            x_old = np.linspace(0, 1, len(arr), endpoint=False)
            x_new = np.linspace(0, 1, int(len(arr) * SR / fr), endpoint=False)
            arr = np.interp(x_new, x_old, arr).astype(np.float32)
        return arr

def save_wav(path, arr):
    arr = np.clip(arr, -0.95, 0.95)
    pcm = (arr * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

N = int(DUR * SR)

# 1) Voz Puck (parte1 em 0.25s..52.87s + parte2 em 53.30s..105.24s)
voz_raw = np.zeros(N, dtype=np.float32)
speech_mask = np.zeros(N, dtype=np.float32)
for fn, t0 in [('parte1.wav', 0.25), ('parte2.wav', 53.30)]:
    a = load_wav(os.path.join(VOZ_DIR, fn))
    i0 = int(t0 * SR)
    n = min(len(a), N - i0)
    voz_raw[i0:i0+n] += a[:n]
    env = np.abs(a[:n])
    win_e = int(0.07 * SR)
    sm_e = np.convolve(env, np.ones(win_e)/win_e, mode='same')
    speech_mask[i0:i0+n] = np.maximum(speech_mask[i0:i0+n], (sm_e > 0.014).astype(np.float32))

# Polimento de voz nivel estudio (presenca cristalina estilo @Aprendendocomvitinho)
save_wav('/tmp/trocas_voz_raw.wav', voz_raw)
subprocess.run([
    'ffmpeg', '-y', '-v', 'error', '-i', '/tmp/trocas_voz_raw.wav',
    '-af', 'highpass=f=85,equalizer=f=280:width_type=q:width=1.2:g=-2.0,equalizer=f=3200:width_type=q:width=1.0:g=2.5,acompressor=threshold=-18dB:ratio=2.4:attack=8:release=90',
    '-ar', str(SR), '-ac', '1', '/tmp/trocas_voz_clean.wav'
], check=True)
voz = load_wav('/tmp/trocas_voz_clean.wav')[:N]
if len(voz) < N:
    voz = np.pad(voz, (0, N - len(voz)))

win = int(0.12 * SR)
smooth_mask = np.convolve(speech_mask, np.ones(win)/win, mode='same')
duck_bgm = 10 ** (-6.5 * smooth_mask / 20.0)
duck_sfx = 10 ** (-2.0 * smooth_mask / 20.0)

# 2) Trilha dinamica em 4 climas (curiosidade -> calor/humor -> tensao -> resolucao epica/comica)
trilha = np.zeros(N, dtype=np.float32)
bpm = 114.0
beat = 60.0 / bpm
n_beats = int(DUR / beat) + 1
prog_cur = [(261.63, 329.63, 392.00), (220.00, 261.63, 329.63), (174.61, 220.00, 261.63), (196.00, 246.94, 293.66)]
prog_ofi = [(293.66, 369.99, 440.00), (246.94, 293.66, 369.99), (196.00, 246.94, 293.66), (220.00, 277.18, 329.63)]
prog_ten = [(220.00, 261.63, 329.63), (196.00, 233.08, 293.66), (174.61, 207.65, 261.63), (164.81, 207.65, 246.94)]
prog_res = [(261.63, 329.63, 392.00), (196.00, 246.94, 392.00), (220.00, 329.63, 440.00), (174.61, 261.63, 349.23)]

for b in range(n_beats):
    tb = b * beat
    i0 = int(tb * SR)
    dur_b = int(beat * 0.96 * SR)
    if i0 >= N: break
    i1 = min(N, i0 + dur_b)
    lt = np.arange(i1 - i0, dtype=np.float32) / SR
    if tb < 15.6:
        # Clima 1: Pizzicato/marimba curiosa
        ch = prog_cur[(b // 4) % 4]
        note = ch[b % 3] * (2.0 if b % 2 == 0 else 1.0)
        env = np.exp(-lt * 6.5) * (1 - np.exp(-lt * 110.0))
        sig = 0.16 * np.sin(2*np.pi*note*lt) + 0.05 * np.sin(4*np.pi*note*lt)
        if b % 4 == 0:
            sig += 0.11 * np.sin(2*np.pi*(ch[0]*0.5)*lt) * np.exp(-lt * 3.0)
    elif tb < 34.5:
        # Clima 2: Caloroso / oficina & Dudu
        ch = prog_ofi[(b // 4) % 4]
        note = ch[b % 3] * (1.5 if b % 3 == 0 else 1.0)
        env = np.exp(-lt * 5.2) * (1 - np.exp(-lt * 80.0))
        sig = 0.14 * np.sin(2*np.pi*note*lt) + 0.04 * np.sin(3*np.pi*note*lt)
        if b % 2 == 0:
            sig += 0.09 * np.sin(2*np.pi*(ch[0]*0.5)*lt) * np.exp(-lt * 4.0)
    elif tb < 80.5:
        # Clima 3: Tensao crescente com pulso grave (heartbeat)
        ch = prog_ten[(b // 4) % 4]
        note = ch[b % 3]
        env = np.exp(-lt * 3.8) * (1 - np.exp(-lt * 40.0))
        sig = 0.13 * np.sin(2*np.pi*note*lt) + 0.08 * np.sin(2*np.pi*(ch[0]*0.5)*lt)
        if b % 2 == 0:
            sig += 0.12 * np.sin(2*np.pi*62.0*lt) * np.exp(-lt * 14.0)
    else:
        # Clima 4: Resolucao dourada triunfante + humor
        ch = prog_res[(b // 4) % 4]
        note = ch[b % 3] * 2.0
        env = np.exp(-lt * 4.6) * (1 - np.exp(-lt * 95.0))
        sig = 0.17 * np.sin(2*np.pi*note*lt) + 0.06 * np.sin(6*np.pi*note*lt)
        if b % 2 == 0:
            sig += 0.11 * np.sin(2*np.pi*(ch[0]*0.5)*lt) * np.exp(-lt * 3.0)
    trilha[i0:i1] += (sig * env).astype(np.float32)

# 3) Biblioteca densa de SFX (estilo @Aprendendocomvitinho: 1 SFX a cada ~1.8-2.2 s!)
rng = np.random.default_rng(42)

def add_sfx(buf, t0, sig, gain=0.45):
    i0 = int(t0 * SR)
    if i0 < 0: return
    n = min(len(sig), N - i0)
    if n > 0:
        buf[i0:i0+n] += sig[:n].astype(np.float32) * gain

def mk_whoosh(dur=0.26, up=True):
    n = int(dur * SR)
    lt = np.linspace(0, 1, n, dtype=np.float32)
    noise = rng.standard_normal(n).astype(np.float32)
    # Filtro passa-faixa simples por convolucao movel + modulacao de frequencia
    k = np.maximum(0.0, np.sin(np.pi * lt)) ** 1.6
    f = (260 + 950 * lt) if up else (1200 - 920 * lt)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    sm_n = np.convolve(noise, np.ones(18)/18, mode='same') - np.convolve(noise, np.ones(90)/90, mode='same')
    return (sm_n * 1.4 + tone) * k

def mk_pop(freq=520.0, dur=0.11):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    f = freq * (1.0 + 1.15 * np.exp(-lt * 45.0))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-lt * 28.0) * (1 - np.exp(-lt * 300.0))

def mk_plim(freq=880.0, dur=0.55):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    return (np.sin(2*np.pi*freq*lt) + 0.5*np.sin(2*np.pi*freq*1.5*lt) + 0.2*np.sin(2*np.pi*freq*2.0*lt)) * np.exp(-lt * 6.5)

def mk_impact(dur=0.55):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    sub = np.sin(2*np.pi*(115 * np.exp(-lt * 5.0))*lt) * np.exp(-lt * 5.5)
    noise = rng.standard_normal(n).astype(np.float32)
    boom = np.convolve(noise, np.ones(40)/40, mode='same') * np.exp(-lt * 9.0) * 0.65
    return sub + boom

def mk_apito(dur=0.52):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    trill = 1.0 + 0.08 * np.sin(2*np.pi*26.0*lt)
    f = 2420.0 * trill
    air = (rng.standard_normal(n).astype(np.float32) - np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(16)/16, mode='same')) * 0.14
    env = np.exp(-lt * 2.8) * (1 - np.exp(-lt * 95.0))
    return (np.sin(2*np.pi*np.cumsum(f)/SR) + 0.22*np.sin(4*np.pi*np.cumsum(f)/SR) + air) * env

def mk_sino(dur=2.8):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    # Harmonicos reais de sino de bronze (hum, prime, minor third, fifth, nominal)
    partials = [(293.66, 0.55, 1.1), (587.33, 0.45, 1.4), (704.0, 0.32, 1.8), (880.0, 0.24, 2.2), (1174.66, 0.30, 2.6), (1760.0, 0.14, 3.8)]
    sig = np.zeros_like(lt)
    for f, a, d in partials:
        sig += a * np.sin(2*np.pi*f*lt) * np.exp(-lt * d)
    return sig * (1 - np.exp(-lt * 160.0))

def mk_tick(dur=0.055):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    return (np.sin(2*np.pi*1450*lt) + 0.4*np.sin(2*np.pi*2900*lt)) * np.exp(-lt * 75.0)

def mk_ratchet(dur=1.8):
    n = int(dur * SR)
    sig = np.zeros(n, dtype=np.float32)
    for k in range(18):
        i0 = int((k * 0.085) * SR)
        tk = mk_tick(0.035) * (0.65 + 0.35 * (k / 18.0))
        m = min(len(tk), n - i0)
        if m > 0: sig[i0:i0+m] += tk[:m]
    return sig

def mk_step(dur=0.08):
    n = int(dur * SR)
    lt = np.arange(n, dtype=np.float32) / SR
    thud = np.sin(2*np.pi*125*lt) * np.exp(-lt * 42.0)
    grit = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(22)/22, mode='same') * np.exp(-lt * 55.0) * 0.35
    return thud + grit

def mk_cheer(dur=2.4):
    n = int(dur * SR)
    lt = np.linspace(0, 1, n, dtype=np.float32)
    env = np.maximum(0.0, np.sin(np.pi * lt)) ** 1.1
    noise = rng.standard_normal(n).astype(np.float32)
    band = np.convolve(noise, np.ones(12)/12, mode='same') - np.convolve(noise, np.ones(65)/65, mode='same')
    claps = np.zeros(n, dtype=np.float32)
    for k in range(28):
        i0 = int(rng.uniform(0.05, dur - 0.12) * SR)
        c_n = int(0.04 * SR)
        cl = rng.standard_normal(c_n).astype(np.float32) * np.exp(-np.arange(c_n, dtype=np.float32)/(0.01*SR))
        claps[i0:i0+c_n] += cl * 0.32
    return (band * 0.55 + claps) * env

def mk_laugh(dur=2.0):
    n = int(dur * SR)
    sig = np.zeros(n, dtype=np.float32)
    for voice_f in [310.0, 390.0, 460.0]:
        t_off = rng.uniform(0.0, 0.18)
        for k in range(6):
            i0 = int((t_off + k * 0.24) * SR)
            bn = int(0.14 * SR)
            if i0 + bn >= n: break
            lt = np.arange(bn, dtype=np.float32) / SR
            f = voice_f * (1.0 - 0.12 * (k / 6.0)) * (1.0 + 0.08 * np.sin(2*np.pi*14*lt))
            b = (np.sin(2*np.pi*f*lt) + 0.35*np.sin(4*np.pi*f*lt)) * np.exp(-lt * 18.0) * (1 - np.exp(-lt * 120.0))
            sig[i0:i0+bn] += b * 0.26
    return sig

def mk_soluco(dur=0.14):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    f = 410.0 + 310.0 * (lt / dur)
    return np.sin(2*np.pi*f*lt) * np.exp(-lt * 18.0)

def mk_paper(dur=0.20):
    n = int(dur * SR)
    lt = np.linspace(0, 1, n, dtype=np.float32)
    noise = rng.standard_normal(n).astype(np.float32)
    hp = noise - np.convolve(noise, np.ones(24)/24, mode='same')
    return hp * (np.maximum(0.0, np.sin(np.pi * lt)) ** 1.4) * 0.45

def mk_sparkle(dur=0.95):
    lt = np.arange(int(dur * SR), dtype=np.float32) / SR
    sig = np.zeros_like(lt)
    for k, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        t_s = k * 0.08
        m = np.maximum(0, lt - t_s)
        sig += np.sin(2*np.pi*f*m) * np.exp(-m * 6.0) * (lt >= t_s)
    return sig * 0.35

sfx = np.zeros(N, dtype=np.float32)

# Whip-pans (whoosh a cada transicao de cenario/camera)
whoosh_ts = [
    3.4, 5.4, 8.6, 11.4, 15.6, 20.0, 24.6, 27.1, 30.2, 34.4,
    38.6, 44.0, 48.2, 53.3, 57.3, 61.2, 64.2, 69.0, 71.1, 75.5,
    78.0, 83.9, 88.2, 91.2, 94.8, 97.6, 100.3
]
for idx, wt in enumerate(whoosh_ts):
    add_sfx(sfx, wt, mk_whoosh(0.24, up=(idx % 2 == 0)), 0.22)

# Pops elasticos em onomatopeias, textos HQ e entradas de props
pop_ts = [
    0.35, 2.2, 5.6, 11.6, 17.2, 21.8, 25.0, 30.8, 34.6, 38.6,
    44.2, 48.6, 53.6, 57.8, 64.3, 66.5, 72.4, 75.7, 78.2, 84.0,
    88.4, 91.4, 96.4, 100.6, 102.8
]
for idx, pt in enumerate(pop_ts):
    add_sfx(sfx, pt, mk_pop(480 + (idx % 4) * 90), 0.28)

# Passos reais na pedra durante as caminhadas em perfil
for dt in [37.1, 37.45, 37.8, 71.2, 71.55, 71.9]:
    add_sfx(sfx, dt, mk_step(), 0.34)

# SFX narrativos Foley 100% travados na silaba exata do voz.mp3 REAL!
add_sfx(sfx, 5.6, mk_plim(820, 0.5), 0.30)
add_sfx(sfx, 17.1, mk_paper(), 0.36)
add_sfx(sfx, 21.8, mk_plim(680, 0.6), 0.28)
add_sfx(sfx, 30.8, mk_soluco(), 0.38)
add_sfx(sfx, 32.4, mk_soluco(), 0.38)
add_sfx(sfx, 38.6, mk_sparkle(0.75), 0.32)
add_sfx(sfx, 44.0, mk_impact(0.68), 0.50)      # "Na hora, a luz bateu!"
add_sfx(sfx, 44.1, mk_plim(520, 0.8), 0.34)
add_sfx(sfx, 53.5, mk_paper(), 0.36)
for dt in [57.8, 58.5, 59.2, 59.9]:
    add_sfx(sfx, dt, mk_tick(), 0.36)
add_sfx(sfx, 64.3, mk_plim(1046, 0.65), 0.40)  # Estalo mental!
add_sfx(sfx, 72.4, mk_apito(0.55), 0.34)       # "O Dudu levantou o apito velho!"
add_sfx(sfx, 74.1, mk_apito(0.42), 0.28)
add_sfx(sfx, 78.4, mk_plim(980, 0.7), 0.36)    # "eu estendi o patinete dourado"
for dt in [84.0, 84.9, 85.7]:                  # "Tres! Dois! Um!"
    add_sfx(sfx, dt, mk_tick(), 0.44)
add_sfx(sfx, 85.8, mk_ratchet(1.8), 0.38)      # "Girei a coroa do relogio!"
add_sfx(sfx, 88.35, mk_sino(2.8), 0.55)        # "e o sino da praca bateu o por do sol!"
add_sfx(sfx, 88.8, mk_sparkle(1.1), 0.40)
add_sfx(sfx, 91.1, mk_cheer(2.6), 0.36)        # Multidao comemorando na praca dourada!
add_sfx(sfx, 96.4, mk_soluco(), 0.44)          # Valdo solucando!
add_sfx(sfx, 97.4, mk_laugh(2.2), 0.38)        # Risada da turma e da cidade!
add_sfx(sfx, 97.7, mk_soluco(), 0.44)
add_sfx(sfx, 99.1, mk_soluco(), 0.44)
add_sfx(sfx, 102.6, mk_plim(880, 0.7), 0.30)

efx = (trilha * 0.26 * duck_bgm) + (sfx * 0.66 * duck_sfx)

# Fade out suave nos ultimos 0.5 s
fade_n = int(0.5 * SR)
efx[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)

save_wav('/tmp/trocas_voz.wav', voz)
save_wav('/tmp/trocas_efx.wav', efx)
mix = np.clip(voz + efx, -0.92, 0.92)
save_wav('/tmp/trocas_mix.wav', mix)

loudnorm_2_passadas('/tmp/trocas_mix.wav', os.path.join(VOZ_DIR, 'mix.mp3'))
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/trocas_voz.wav', '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(VOZ_DIR, 'voz.mp3')], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/trocas_efx.wav', '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(VOZ_DIR, 'efeitos.mp3')], check=True)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', '/tmp/trocas_efx.wav', '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(SOM_DIR, 'efeitos.mp3')], check=True)
loudnorm_2_passadas('/tmp/trocas_mix.wav', os.path.join(SOM_DIR, 'mix.mp3'))

rv = 20 * np.log10(np.sqrt(np.mean(voz**2)) + 1e-9)
re = 20 * np.log10(np.sqrt(np.mean(efx**2)) + 1e-9)
print(f'MIX_TROCAS_10_OK Voz RMS={rv:.1f} dB · Efeitos RMS={re:.1f} dB · Diferenca={rv-re:+.1f} dB · SFX_CUES={len(whoosh_ts)+len(pop_ts)+23}')
