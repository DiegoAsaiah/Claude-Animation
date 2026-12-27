# Síntese local (numpy, sem samples de terceiros) dos sons do short Sono. Rodar da raiz:
# python3 shorts/sono/som/fonte/sintese.py -> som/opcoes/*.wav (3 de cada) e som/efeitos/*.wav (apoio), 48 kHz mono
import numpy as np, os
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=48000; D='shorts/sono/som/'; rng=np.random.default_rng(11)
def t(d): return np.arange(int(d*SR))/SR
def env(d,a=.003,r=.1): x=t(d); return np.minimum(1,x/a)*np.exp(-x/r)
def noise(d): return rng.standard_normal(int(d*SR))
def F(x,f,k): return sosfilt(butter(2,f,k,fs=SR,output='sos'),x)
def hz(m): return 440*2**((m-69)/12)
def save(n,y,pasta='efeitos',peak=.89,edge=.004):
    y=np.asarray(y,float); y=y/(np.max(np.abs(y))+1e-9)*peak; f=int(edge*SR)
    y[:f]*=np.linspace(0,1,f); y[-f:]*=np.linspace(1,0,f)
    wavfile.write(f'{D}{pasta}/{n}.wav',SR,y.astype(np.float32))
def mix(n,parts):
    y=np.zeros(int(n*SR))
    for s,x in parts:
        i=int(s*SR); x=x[:len(y)-i]; y[i:i+len(x)]+=x
    return y
# ---------- MÚSICA (64,3 s): o andamento vai ficando lento e "arrastado" (cansaço) até 47 s, volta normal em 56 s
N=64.3
def bpm(s): return 96 if s<16 else 96-34*min(1,(s-16)/31) if s<56 else 96
def notas(acordes,sub=2):  # devolve lista (início, nota) seguindo o andamento variável
    ev=[];s=0;k=0
    while s<N:
        a=acordes[(k//(4*sub))%len(acordes)]; ev.append((s,a[k%len(a)],k)); s+=60/bpm(s)/sub; k+=1
    return ev
AC=[[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65]]  # Cmaj7 Am7 Fmaj7 G7
def voz_piano(m,d=1.2,det=0):
    x=t(d); f=hz(m)*(1+det); return (np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x)+.1*np.sin(6*np.pi*f*x))*env(d,.004,.45)
def voz_pizz(m,d=.5): x=t(d); f=hz(m); return F(np.sign(np.sin(2*np.pi*f*x))*.4+np.sin(2*np.pi*f*x),2500,'low')*env(d,.002,.09)
def voz_pad(m,d=2.5): x=t(d); f=hz(m); return sum(np.sin(2*np.pi*f*(1+dt)*x) for dt in(-.004,0,.004))*np.minimum(1,x/.4)*np.exp(-x/1.6)
def baixo(m,d=.6): x=t(d); return np.sin(2*np.pi*hz(m)*x)*env(d,.005,.25)
p=[(s,voz_piano(m,det=.002*(bpm(s)<80))) for s,m,k in notas(AC)]+[(s,.8*baixo(m-24)) for s,m,k in notas(AC,1) if k%4==0]
save('musica_1',mix(N,p),'opcoes')
p=[(s,voz_pizz(m+12 if k%2 else m)) for s,m,k in notas(AC)]+[(s,.6*voz_pizz(m-12,.4)) for s,m,k in notas(AC,1) if k%2==0]
save('musica_2',mix(N,p),'opcoes')
p=[(s,voz_pad(m,3.0)) for s,m,k in notas(AC,1) if k%4==0]+[(s,voz_pad(a,3.0)) for s,_,k in notas(AC,1) if k%4==0 for a in [AC[(k//4)%4][1],AC[(k//4)%4][2]]]
p+=[(s,.25*F(noise(.05),6000,'high')*env(.05,.001,.015)) for s,m,k in notas(AC,2)]  # chimbal lo-fi
save('musica_3',mix(N,p),'opcoes')
# ---------- DESPERTADOR (1,7 s, toca 5,3–7,0)
d=1.7;x=t(d)
save('despertador_1',np.sign(np.sin(2*np.pi*2000*x))*.5*((x%.5)<.08)*(((x%.5)<.03)|((x%.5)>.05)),'opcoes')  # bip-bip digital
save('despertador_2',F(sum(np.sin(2*np.pi*f*x) for f in(2600,3900,5200))*(np.sin(2*np.pi*24*x)>0)*(.6+.4*np.sin(2*np.pi*24*x)**2),1500,'high'),'opcoes')  # campainha mecânica de sino
save('despertador_3',mix(d,[(i*.12,voz_piano(m+12,.4)) for i,m in enumerate([72,76,79,84,79,76,72,76,79,84,79,76,72,76])]),'opcoes')  # melodia de celular
# ---------- MICROSSONO (tomba 30,2 → tranco 31,25; som de 30,2 a 31,6 = 1,4 s)
d=1.4;x=t(d)
z=np.sin(2*np.pi*(80+260*(x/1.05)**2)*x)*np.minimum(1,x/.3)*(x<1.05); save('microssono_1',z+.0*x,'opcoes')  # zumbido subindo e corte seco
f=9000*np.exp(-x*3)+200; tv=np.sin(np.cumsum(2*np.pi*f)/SR)*np.exp(-x*1.2)*(x<1.05); tv+=mix(d,[(1.05,F(noise(.03),3000,'high')*env(.03,.0005,.008)*3)])
save('microssono_2',tv,'opcoes')  # "TV desligando" (apito descendo + estalo)
ab=F(noise(d),800,'low')*np.minimum(1,x/.4)*(x<1.05)*.6+mix(d,[(s,F(np.sin(2*np.pi*55*t(.2))*env(.2,.003,.06),200,'low')*1.5) for s in(.1,.32,.75,.97)])
save('microssono_3',ab,'opcoes')  # ouvido abafando + coração, corte no tranco
# ---------- TORRADA (pula 40,0; chão 40,95): plim da torradeira + queda, 1,6 s
d=1.6
def mola_t(): x=t(.25); return np.sin(2*np.pi*(900-500*x)*x)*env(.25,.001,.05)
def tuc(f=180,r=.03,g=1): x=t(.15); return g*(F(noise(.15),f*6,'low')*env(.15,.001,r)+np.sin(2*np.pi*f*x)*env(.15,.001,r*1.5))
save('torrada_1',mix(d,[(0,mola_t()),(.95,tuc())]),'opcoes')  # mola + tuc seco no chão
save('torrada_2',mix(d,[(0,mola_t()),(.95,tuc(240,.02)),(1.12,tuc(260,.015,.45)),(1.22,tuc(280,.01,.2))]),'opcoes')  # quique duplo
x=t(.35); sp=F(noise(.35),1200,'low')*env(.35,.004,.07)+.3*F(noise(.35),3000,'high')*np.exp(-x*12)*np.minimum(1,x/.02)
save('torrada_3',mix(d,[(0,mola_t()),(.95,sp)]),'opcoes')  # pancada macia + raspão (miolo pra baixo)
# ---------- APOIO (melhor opção, sem escolha)
def rangido(d=.6): x=t(d); f=380+60*np.sin(2*np.pi*3*x); return F(np.sin(np.cumsum(2*np.pi*f)/SR)*(1+.5*np.sign(np.sin(2*np.pi*40*x))),3000,'low')*np.sin(np.pi*x/d)
def boing(d=.5): x=t(d); return sum(np.sin(2*np.pi*f*x)*np.exp(-x/.12) for f in(310,470,620))*(1+.3*np.sin(2*np.pi*11*x))
save('molas_sentar',mix(2.0,[(0,rangido(.7)),(.9,.7*rangido(.5)),(1.5,.5*rangido(.4))]))
save('molas_queda',mix(1.2,[(0,F(noise(.3),400,'low')*env(.3,.005,.08)),(0.02,boing()),(.35,.5*boing(.4)),(.6,.6*rangido(.5))]))
save('tranco',mix(.5,[(0,F(noise(.3),3000,'band' if 0 else 'low')*np.sin(np.pi*t(.3)/.3)**2),(.05,.6*tuc(120,.04))]))
save('passos',mix(2.6,[(s,tuc(110,.035,.8+.2*(i%2))) for i,s in enumerate(np.arange(0,2.5,.5))]))
save('cadeira',mix(1.2,[(0,F(noise(.8),[300,1800],'band')*np.sin(np.pi*t(.8)/.8)*(1+.6*np.sin(2*np.pi*35*t(.8))))]))
tq=mix(5.0,[(s,F(noise(.04),[1500,6000],'band')*env(.04,.001,.008)*(.6+.4*rng.random())) for s in np.cumsum(rng.uniform(.07,.16,60)) if s<4.9])
save('teclado',tq)
x=t(1.2); save('celular_vibra',F(np.sign(np.sin(2*np.pi*170*x)),600,'low')*((x%.5)<.35))
save('celular_desliza',F(noise(.5),[800,4000],'band')*np.sin(np.pi*t(.5)/.5))
save('copo_pega',mix(.4,[(0,np.sin(2*np.pi*2400*t(.3))*env(.3,.001,.06)*.5+F(noise(.3),2000,'high')*env(.3,.001,.01))]))
save('ambiente',F(noise(N),[60,500],'band')+.3*np.sin(2*np.pi*60*t(N)),edge=.5)  # geladeira/sala quieta
print('ok')
