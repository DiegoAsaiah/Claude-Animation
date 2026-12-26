# Gera as faixas do Estúdio a partir do mix.py (mesmos ganhos). Rodar da raiz: python3 shorts/sono/estudio/stems.py
# base.mp3 = voz + efeitos fixos + ambiente; sons/<id>_N.mp3 = cada opção já no ganho da mixagem (a página toca a escolhida no tempo certo).
import sys, subprocess, numpy as np
from scipy.io import wavfile
sys.argv=[sys.argv[0],'1']; src=open('shorts/sono/som/fonte/mix.py').read().split('m=vox+mus+efx+amb')[0]
exec(src)  # define vox, mus, efx, amb, EF, load, lufs...
O='shorts/sono/estudio/'
def mp3(x,p):
    wavfile.write('/tmp/_s.wav',SR,x.astype(np.float32))
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_s.wav','-af','alimiter=limit=0.84:attack=1:release=50:level=false','-c:a','libmp3lame','-b:a','128k',O+p],check=True)
fx=np.zeros(N)
for p,s,g in EF:
    if p.startswith('efeitos/'): put(fx,load(p),s,g)
mp3(vox+fx+amb,'base.mp3')
for k in '123':
    m=np.zeros(N); put(m,load('opcoes/musica_'+k),0,0); m*=10**((-29.5-lufs(m)[0])/20); m*=np.interp(tt,[0,30.1,30.4,31.25,31.5,64.3],[1,1,.15,0,1,1]); mp3(m,'sons/musica_'+k+'.mp3')
    for nome,g in (('despertador',-14),('microssono',-16),('torrada',-13)):
        mp3(load('opcoes/'+nome+'_'+k)*10**(g/20),'sons/'+nome+'_'+k+'.mp3')
