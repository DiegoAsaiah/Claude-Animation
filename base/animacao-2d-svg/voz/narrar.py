# Narra o teste com a voz do dono do canal, frase a frase (3 tomadas, fica a que a transcricao mais bate) e refaz os tempos.
import os, re, json, difflib, numpy as np, soundfile as sf, torch, librosa
from faster_whisper import WhisperModel
from qwen_tts import Qwen3TTSModel
P = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); G = os.environ.get('VOZ_REF', P + '/../_Geral/Vozes Qwen')  # pasta com minha-voz-<tom>.wav (NUNCA subir ao git)
w = WhisperModel('small', compute_type='int8')
m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-0.6B-Base', device_map='cpu', dtype=torch.float32)
refs = {}
for t in ['normal', 'suspense']:
    a, _ = librosa.load(f'{G}/minha-voz-{t}.wav', sr=16000)
    txt = ' '.join(s.text.strip() for s in w.transcribe(a, language='pt')[0])
    open(f'{G}/minha-voz-{t}.txt', 'w', encoding='utf-8').write(txt); refs[t] = txt
frases = [('normal', 'Nesta cidade, toda mentira vira um balão amarrado no dedo.'), ('normal', 'O padeiro tem três.'),
          ('normal', 'O prefeito saiu voando na terça.'), ('normal', 'Eu nunca tive nenhum.'),
          ('suspense', 'Até o dia em que a minha mãe perguntou quem quebrou o vaso.'), ('suspense', 'Eu respondi: foi o gato.'),
          ('suspense', 'E a gente não tem gato.')]
n = lambda s: re.sub(r'\W', '', s.lower())
pecas, pal, t = [], [], 0.0
for i, (tom, f) in enumerate(frases):
    R = f.split(); best = None
    for seed in range(1, 6):
        torch.manual_seed(1000 * i + seed)
        wav, sr = m.generate_voice_clone(text=f, language='Portuguese', ref_audio=f'{G}/minha-voz-{tom}.wav', ref_text=refs[tom])
        x = np.asarray(wav[0], np.float32); x, _ = librosa.effects.trim(x, top_db=38)
        H = [y for s in w.transcribe(librosa.resample(x, orig_sr=sr, target_sr=16000), language='pt', word_timestamps=True)[0] for y in s.words]
        nota = difflib.SequenceMatcher(None, ' '.join(n(a) for a in R), ' '.join(n(y.word) for y in H), autojunk=False).ratio()
        dur = len(x) / sr
        if dur > 0.62 * len(R) + 1.2: nota -= 0.5   # tomada arrastada/repetida
        print(i, seed, round(nota, 3), round(dur, 2), ' '.join(y.word.strip() for y in H), flush=True)
        if best is None or nota > best[0]: best = (nota, x, H, dur)
        if nota > 0.995: break
    _, x, H, dur = best
    x = x / max(1e-6, np.sqrt(np.mean(x ** 2))) * 0.09
    k = int(sr * 0.04); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    T = [None] * len(R)
    for a, b, c in difflib.SequenceMatcher(None, [n(a) for a in R], [n(y.word) for y in H], autojunk=False).get_matching_blocks():
        for d in range(c): T[a + d] = (H[b + d].start, H[b + d].end)
    j = 0
    while j < len(R):
        if T[j] is None:
            e = j
            while e < len(R) and T[e] is None: e += 1
            a0 = T[j - 1][1] if j else 0; b0 = T[e][0] if e < len(R) else dur
            for q in range(j, e): T[q] = (a0 + (b0 - a0) * (q - j) / (e - j), a0 + (b0 - a0) * (q - j + 1) / (e - j))
            j = e
        else: j += 1
    pal += [{'p': p, 'ini': round(float(t + a), 2), 'fim': round(float(t + b), 2)} for p, (a, b) in zip(R, T)]
    pausa = 0.75 if i == 5 else 0.3
    pecas += [x, np.zeros(int(sr * pausa), np.float32)]; t += dur + pausa
sf.write(P + '/voz/voz.wav', np.clip(np.concatenate(pecas), -0.97, 0.97), sr, subtype='PCM_16')
d = {'dur': round(t + 0.9, 2), 'palavras': pal}
json.dump(d, open(P + '/voz/tempos.json', 'w', encoding='utf-8'), ensure_ascii=False)
open(P + '/js/tempos.js', 'w', encoding='utf-8').write('window.TEMPOS=' + json.dumps(d, ensure_ascii=False) + ';')
base = json.load(open(P + '/voz/tempos-base.json', encoding='utf-8'))
xb = [0] + [p['ini'] for p in base['palavras']] + [base['dur']]; xn = [0] + [p['ini'] for p in pal] + [d['dur']]
ev = json.load(open(P + '/som/eventos-base.json', encoding='utf-8'))
json.dump([{'t': round(float(np.interp(e['t'], xb, xn)), 2), 'tipo': e['tipo']} for e in ev], open(P + '/som/eventos.json', 'w', encoding='utf-8'))
print('FIM', d['dur'])
