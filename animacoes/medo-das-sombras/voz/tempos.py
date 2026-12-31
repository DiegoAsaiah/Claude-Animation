# Tempo de cada palavra do ROTEIRO na narracao (Whisper alinhado ao texto). Gera tempos.json e js/tempos.js
import os, re, json, difflib, soundfile as sf, librosa
from faster_whisper import WhisperModel
C = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(C)
src = open(C + '/gerar.py', encoding='utf-8').read()
R = src.split('T = """')[1].split('"""')[0].split()
x, sr = sf.read(C + '/voz.wav', dtype='float32')
H = [y for s in WhisperModel('small', compute_type='int8').transcribe(librosa.resample(x, orig_sr=sr, target_sr=16000), language='pt', word_timestamps=True, condition_on_previous_text=False)[0] for y in s.words]
n = lambda s: re.sub(r'\W', '', s.lower()).replace('para', 'pra').replace('estava', 'tava')
T = [None] * len(R); dur = len(x) / sr
for a, b, c in difflib.SequenceMatcher(None, [n(a) for a in R], [n(y.word) for y in H], autojunk=False).get_matching_blocks():
    for d in range(c): T[a + d] = (H[b + d].start, H[b + d].end)
sem = sum(t is None for t in T); j = 0
while j < len(R):
    if T[j] is None:
        e = j
        while e < len(R) and T[e] is None: e += 1
        a0 = T[j - 1][1] if j else 0; b0 = T[e][0] if e < len(R) else dur
        for q in range(j, e): T[q] = (a0 + (b0 - a0) * (q - j) / (e - j), a0 + (b0 - a0) * (q - j + 1) / (e - j))
        j = e
    else: j += 1
d = {'dur': round(dur + 1.0, 2), 'palavras': [{'p': p, 'ini': round(float(a), 2), 'fim': round(float(b), 2)} for p, (a, b) in zip(R, T)]}
json.dump(d, open(C + '/tempos.json', 'w', encoding='utf-8'), ensure_ascii=False)
open(P + '/js/tempos.js', 'w', encoding='utf-8').write('window.TEMPOS=' + json.dumps(d, ensure_ascii=False) + ';')
print('palavras', len(R), 'sem par', sem, 'dur', d['dur'])
ini = 0
for i, p in enumerate(d['palavras']):
    if re.search(r'[.!?]$', p['p']) or i == len(R) - 1:
        print(f"{ini:3d}-{i:3d} {d['palavras'][ini]['ini']:6.2f}-{p['fim']:6.2f} " + ' '.join(R[ini:i + 1])); ini = i + 1
# mapa indice -> palavra
print('\nINDICES:')
for i, p in enumerate(d['palavras']): print(i, p['p'], p['ini'], p['fim'])
