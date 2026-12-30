# junta abertura (voz.wav do teste) + partes gravadas, com volume igual e limitador suave
import wave, os, subprocess, numpy as np
def ler(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)/32768, w.getframerate()
a, sr = ler('voz.wav'); pecas = [a, np.zeros(int(sr*0.6), np.float32)]; faltam = []
for k in ['2','3','4','5a','5b','6']:
    p = f'roteiro/parte{k}.wav'
    if not os.path.exists(p): faltam.append(k); continue
    x, _ = ler(p)
    forte = np.where(np.abs(x) > 0.02)[0]; x = x[max(0, forte[0]-int(.08*sr)):forte[-1]+int(.15*sr)].copy()
    x *= 0.09/np.sqrt(np.mean(x[np.abs(x) > 0.01]**2))
    m = np.abs(x) > 0.6; x[m] = np.sign(x[m])*(0.6+0.2*np.tanh((np.abs(x[m])-0.6)/0.2))
    f = int(.02*sr); x[:f] *= np.linspace(0,1,f); x[-f:] *= np.linspace(1,0,f)
    pecas += [x, np.zeros(int(sr*0.6), np.float32)]
o = np.concatenate(pecas)
with wave.open('roteiro/narracao-completa.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(o,-.95,.95)*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-y','-v','error','-i','roteiro/narracao-completa.wav','-af','loudnorm=I=-16:TP=-1.5','-ar','48000','-b:a','192k','roteiro/narracao-completa.mp3'], check=True)
print('dur', round(len(o)/sr,1), 'faltam', faltam, 'estouros', int((np.abs(o)>0.95).sum()))
