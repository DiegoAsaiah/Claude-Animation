# Prévia da mixagem do Sono com a OPÇÃO 1 de cada (o Asaiah escolhe a final). Rodar da raiz:
# python3 shorts/sono/som/fonte/mix.py -> shorts/sono/som/mix_previa.wav (48 kHz)
# Escolha por som (final do Asaiah, 26/12): python3 shorts/sono/som/fonte/mix.py musica=1 despertador=3 microssono=2 torrada=2 saida=mix_final
import numpy as np, subprocess, re, sys
from scipy.io import wavfile
SR=48000; D='shorts/sono/'; N=int(64.3*SR)
A=dict(a.split('=',1) for a in sys.argv[1:] if '=' in a); OP=next((a for a in sys.argv[1:] if '=' not in a),'1')
ESC={k:A.get(k,OP) for k in ('musica','despertador','microssono','torrada')}; SAIDA=A.get('saida','mix_previa')
VOZ={'f1_gancho':.35,'f2_sete':8.45,'f3_seis':12.6,'f4_dezessete':17.7,'f5_irrita':25.1,'f6_apaguei':32.0,'f7_otimo':36.0,'f8_vinte':42.0,'f9_cura':47.7,'f10_chamada':58.3,'f11_ese':63.0}  # = TEMPOS.md
EF=[('opcoes/despertador_'+ESC['despertador'],5.3,-14),('opcoes/microssono_'+ESC['microssono'],30.2,-16),('opcoes/torrada_'+ESC['torrada'],40.0,-13),
    ('efeitos/molas_sentar',6.45,-24),('efeitos/teclado',11.0,-28),('efeitos/copo_pega',19.9,-26),
    ('efeitos/celular_vibra',22.8,-22),('efeitos/celular_desliza',26.1,-26),('efeitos/tranco',31.2,-18),
    ('efeitos/cadeira',49.4,-26),('efeitos/passos',50.6,-24),('efeitos/molas_queda',54.8,-18),('efeitos/molas_sentar',56.7,-24)]
def load(p):
    sr,x=wavfile.read(D+'som/'+p+'.wav' if not p.startswith('voz') else D+p+'.wav'); x=x.astype(float)
    if x.ndim>1: x=x.mean(1)
    return x/32768 if np.abs(x).max()>2 else x
def put(b,x,s,g): i=int(s*SR); x=x[:N-i]; b[i:i+len(x)]+=x*10**(g/20)
def lufs(x):
    wavfile.write('/tmp/_m.wav',SR,x.astype(np.float32))
    r=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/_m.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1])
vox=np.zeros(N)
for k,s in VOZ.items(): put(vox,load('voz/'+k),s,0)
vox*=10**((-17-lufs(vox)[0])/20)
mus=np.zeros(N); put(mus,load('opcoes/musica_'+ESC['musica']),0,0); mus*=10**((-17-12.5-lufs(mus)[0])/20)
tt=np.arange(N)/SR; mus*=np.interp(tt,[0,30.1,30.4,31.25,31.5,64.3],[1,1,.15,0,1,1])  # apagão: música some até o tranco
efx=np.zeros(N)
for p,s,g in EF:
    put(efx,load(p),s,g)
amb=np.zeros(N); put(amb,load('efeitos/ambiente'),0,-46)
m=vox+mus+efx+amb; print('pico antes do limitador',round(20*np.log10(np.abs(m).max()),1),'dBFS')
wavfile.write('/tmp/_pre.wav',SR,m.astype(np.float32))  # limitador -1,5 dBFS (só segura os picos de efeito)
subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_pre.wav','-af','alimiter=limit=0.84:attack=1:release=50:level=false','-ar','48000','-c:a','pcm_f32le',D+'som/'+SAIDA+'.wav'])
sr,m=wavfile.read(D+'som/'+SAIDA+'.wav')
print('escolha',ESC,'->',SAIDA+'.wav');print('voz',lufs(vox),'musica',lufs(mus),'mix',lufs(m))
