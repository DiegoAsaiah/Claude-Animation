# Corta ../todas.pcm em um WAV por fala (-17 LUFS, 48 kHz) e grava ../falas.json. Rodar da raiz.
import numpy as np,subprocess,json,os,sys
aqui=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,aqui);from falas import FALAS
x=np.fromfile(f"{aqui}/../todas.pcm",'<i2').astype(float)/32767
x[:int(.012*24000)]=0                       # clique inicial
x=x[:len(x)-int(.17*24000)]                 # ruído final do Gemini
# limites (s) medidos por RMS no take gemini-2.5-flash-preview-tts, conferidos por transcrição
LIM=[(0.19,0.49),(1.85,3.51),(4.66,6.94),(8.01,8.73),(10.12,10.75),(12.03,13.5)]
# reflexo: mesma voz, pitch ~+1 semitom (asetrate, sem rubberband) + eco curto de vidro
REF="asetrate=25440,aresample=24000,highpass=f=180,aecho=0.8:0.5:23|41:0.35|0.2,"
out=[]
# f9_chamada vem de take próprio (../f9_chamada.pcm, SO=f9_chamada gerar.py): fala 0,13–4,20 s, pausa depois de "espelho?" e depois de "Comenta" encurtadas (tira 2,08–2,33 e 2,96–3,08)
c=np.fromfile(f"{aqui}/../f9_chamada.pcm",'<i2').astype(float)/32767;c[:int(.012*24000)]=0;c=c[:len(c)-int(.17*24000)]
c=np.concatenate([c[:int(2.08*24000)],c[int(2.33*24000):int(2.96*24000)],c[int(3.08*24000):]])
TAKES=[(f,x,l) for f,l in zip([f for f in FALAS if f[0]!="f9_chamada"],LIM)]+[(f,c,(0.13,3.83)) for f in FALAS if f[0]=="f9_chamada"]
for (id,t,_),x,(a,b) in TAKES:
    y=x[max(0,int((a-.05)*24000)):min(len(x),int((b+.1)*24000))].copy();f=240;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
    af=(REF if "reflexo" in id else "")+"apad=pad_dur=0.1,loudnorm=I=-17:TP=-2,aresample=48000"
    arq=f"{aqui}/../{id}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","s16le","-ar","24000","-ac","1","-i","-","-af",af,arq],input=(y*32767).astype('<i2').tobytes(),check=True)
    d=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",arq],capture_output=True,text=True).stdout)
    out.append({"id":id,"texto":t,"arquivo":f"shorts/reflexo/voz/{id}.wav","duracao":round(d,2)})
json.dump(out,open(f"{aqui}/../falas.json","w"),ensure_ascii=False,indent=1);print(out)
