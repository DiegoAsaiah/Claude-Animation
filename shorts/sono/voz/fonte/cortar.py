# Corta ../todas.pcm em um WAV por fala (-17 LUFS, 48 kHz) e grava ../falas.json. Rodar da raiz.
import numpy as np,subprocess,json,os,sys
aqui=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,aqui);from falas import FALAS
x=np.fromfile(f"{aqui}/../todas.pcm",'<i2').astype(float)/32767
x[:int(.012*24000)]=0                       # clique inicial
x=x[:len(x)-int(.17*24000)]                 # ruído final do Gemini
# limites (s) por RMS (>0,01, pausa >0,45 s) no take gemini-2.5-flash-preview-tts; conferidos por transcrição
LIM=[(0.28,2.84),(4.32,5.98),(7.14,9.06),(9.9,13.68),(14.54,17.34),(18.32,20.24),(21.18,21.92),(22.94,26.78),(27.74,29.04),(29.98,33.9),(34.76,35.42)]
out=[]
for (id,t,_),(a,b) in zip(FALAS,LIM):
    y=x[max(0,int((a-.05)*24000)):min(len(x),int((b+.1)*24000))].copy();f=240;y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
    arq=f"{aqui}/../{id}.wav"
    subprocess.run(["ffmpeg","-y","-loglevel","error","-f","s16le","-ar","24000","-ac","1","-i","-","-af","apad=pad_dur=0.1,loudnorm=I=-17:TP=-2,aresample=48000",arq],input=(y*32767).astype('<i2').tobytes(),check=True)
    d=float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",arq],capture_output=True,text=True).stdout)
    out.append({"id":id,"texto":t,"arquivo":f"shorts/sono/voz/{id}.wav","duracao":round(d,2)})
json.dump(out,open(f"{aqui}/../falas.json","w"),ensure_ascii=False,indent=1);print(out)
