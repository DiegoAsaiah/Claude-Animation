# troca a frase "Eu respondi: foi o gato." pela gravacao real do dono do canal e refaz tempos/eventos
import json, wave, numpy as np
def ler(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768, w.getframerate()
v, sr = ler('voz/voz-normal.wav'); g, sr2 = ler('voz/gato-gravado.wav'); assert sr == sr2
d = json.load(open('voz/tempos-clonada.json', encoding='utf-8')); P = d['palavras']
i = next(k for k, w in enumerate(P) if w['p'].startswith('respondi')) - 1   # "Eu"
ini = P[i]['ini'] - 0.05; fim = P[i+5]['ini'] - 0.7          # P[i+5] = "E" da frase seguinte
g0, g1 = 14.08, 17.05
x = g[int(g0*sr):int(g1*sr)].copy(); x *= 0.09/max(1e-6, np.sqrt(np.mean(x[np.abs(x) > 0.01]**2)))
lim = 0.45   # limitador suave: nada passa de ~0.6, sem corte seco
x = np.where(np.abs(x) > lim, np.sign(x)*(lim + 0.15*np.tanh((np.abs(x)-lim)/0.15)), x).astype(np.float32)
print('pico do trecho', round(float(np.abs(x).max()), 2), 'pico do resto', round(float(np.abs(v).max()), 2))
k = int(0.03*sr); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
out = np.concatenate([v[:int(ini*sr)], x, v[int(fim*sr):]])
m = np.abs(out) > 0.6   # limitador suave na voz inteira (tira os estouros)
out[m] = np.sign(out[m])*(0.6 + 0.2*np.tanh((np.abs(out[m])-0.6)/0.2))
with wave.open('voz/voz.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes())
delta = len(x)/sr - (fim - ini)
tempos = [('Eu', 14.16, 14.28), ('respondi...', 14.28, 14.86), ('foi', 15.44, 15.7), ('o', 15.7, 16.4), ('gato.', 16.4, 16.72)]
for k2, (p, a, b) in enumerate(tempos): P[i+k2] = {'p': p, 'ini': round(ini+a-g0, 2), 'fim': round(ini+b-g0, 2)}
for w_ in P[i+5:]: w_['ini'] = round(w_['ini']+delta, 2); w_['fim'] = round(w_['fim']+delta, 2)
d['dur'] = round(d['dur']+delta, 2)
json.dump(d, open('voz/tempos.json', 'w', encoding='utf-8'), ensure_ascii=False)
open('js/tempos.js', 'w', encoding='utf-8').write('window.TEMPOS=' + json.dumps(d, ensure_ascii=False) + ';')
base = json.load(open('voz/tempos-base.json', encoding='utf-8'))
xb = [0]+[p['ini'] for p in base['palavras']]+[base['dur']]; xn = [0]+[p['ini'] for p in P]+[d['dur']]
ev = json.load(open('som/eventos-base.json', encoding='utf-8'))
json.dump([{'t': round(float(np.interp(e['t'], xb, xn)), 2), 'tipo': e['tipo']} for e in ev], open('som/eventos.json', 'w', encoding='utf-8'))
print('dur', d['dur'], 'delta', round(delta, 2))
