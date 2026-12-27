# Mix do short Reflexo (51 s, loop; v2 ritmo lento). Rodar da raiz: python3 shorts/reflexo/som/fonte/mix.py (depois de sintese.py e da voz)
# ===== TABELA DE TEMPOS (s) — ajustar aqui quando a animação travar =====
MUSICA='opcoes/musica_1.wav'   # escolhida: pizzicato "na ponta dos pés" (mistério cômico, a mais leve sob a fala)
VOZ={'f1_ue':2.2,'f3_atrasado':12.5,'f6_imitando':28.0,'f8_reflexo_bomdia':40.0,'f8_bomdia':41.8,'f9_chamada':44.8,'f10_ese':49.2}  # = FALAS da cena.html (v2, 51 s)
FX=[  # (arquivo, tempo, ganho dB, duração máx ou None) — v2: tempos antigos convertidos pela tabela WK da cena
 ('escova', 0.0, -9, 2.6),('plim', 5.15, -12, None),('whoosh', 9.07, -10, None),('comico', 16.66, -8, None),('grave', 20.45, -6, None),('coracao', 25.5, -6, None),('rangido', 31.91, -10, None),('sino_invertido', 33.6, -10, None),('gota', 12.09, -16, None),('gota', 29.39, -16, None),('escova', 48.6, -9, 2.4)]
MUSICA_GANHO=[(0, -18), (20.1, -18), (20.63, -24), (30.34, -24), (31.0, -18), (43.4, -18), (44.8, -27), (48.4, -27), (48.8, -24), (51.0, -24)]  # bem baixa sob a chamada falada
AMBIENTE=-24
# =========================================================================
import numpy as np, subprocess, re, os, tempfile
from scipy.io import wavfile
D='shorts/reflexo/'; SR=48000; T=51.0; N=int(T*SR); TMP=os.path.join(tempfile.gettempdir(),'reflexo_pre.wav')
def load(p,af=None):
    cmd=['ffmpeg','-v','error','-i',D+p]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
db=lambda g:10**(g/20)
def put(buf,x,s,g=0,dur=None,f=0.004):
    x=x.copy()
    if dur: x=x[:int(dur*SR)]
    k=int(f*SR); x[-k:]*=np.linspace(1,0,k)[:,None]
    if s>0: x[:k]*=np.linspace(0,1,k)[:,None]
    i=int(round(s*SR)); e=min(N,i+len(x)); buf[i:e]+=x[:e-i]*db(g)
vox=np.zeros((N,2)); fx=np.zeros((N,2))
for k,s in VOZ.items(): put(vox,load('voz/'+k+'.wav'),s)
for n,s,g,d in FX: put(fx,load('som/efeitos/'+n+'.wav'),s,g,d,f=0.002)
tt=np.arange(N)/SR; a,b=zip(*MUSICA_GANHO)
def laco(x,c=int(1.5*SR)):  # estica um laço de 30 s até N com emendas cruzadas; o fim cruza com o fim original (que emenda no começo) = loop sem salto
    y=x.copy()
    while len(y)<N+c: r=np.linspace(0,1,c)[:,None]; y=np.concatenate([y[:-c],y[-c:]*(1-r)+x[:c]*r,x[c:]])
    y=y[:N].copy(); r=np.linspace(0,1,c)[:,None]; y[-c:]=y[-c:]*(1-r)+x[-c:]*r; return y
mus=laco(load('som/'+MUSICA))*db(np.interp(tt,a,b))[:,None]+laco(load('som/efeitos/ambiente.wav'))*db(AMBIENTE)
env=np.abs(vox).max(1); k=int(.15*SR); env=np.convolve(env>0.003,np.ones(k)/k,'same')
out=(mus+fx)*db(-5*np.clip(env*3,0,1))[:,None]+vox
wavfile.write(TMP,SR,out.astype(np.float32))
r=subprocess.run(['ffmpeg','-nostats','-i',TMP,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]); g=-16.0-I+0.3
# limitador com atraso de 144 amostras: entra o começo de novo no fim (loop) e corta o atraso, sem estalo na emenda
pre=np.concatenate([out,out[:2400]]); wavfile.write(TMP,SR,pre.astype(np.float32))
af=f'volume={g:.2f}dB,alimiter=limit=0.79:attack=3:release=60:level=0,atrim=start_sample=144:end_sample={144+N}'
subprocess.run(['ffmpeg','-y','-v','error','-i',TMP,'-af',af,'-ar',str(SR),'-c:a','pcm_s24le',D+'som/mix.wav'],check=True)
r=subprocess.run(['ffmpeg','-nostats','-i',D+'som/mix.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
print('mix',re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1],'LUFS pico',re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1],'dBFS')
