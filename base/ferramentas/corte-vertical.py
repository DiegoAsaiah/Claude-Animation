# Corte vertical 9:16 de vídeo deitado, SEM barra preta: recorte que segue o personagem plano a plano,
# legenda palavra por palavra (palavra falada em amarelo), gancho no topo, cartão final com chamada falada.
# Uso (rodar DENTRO da pasta do projeto): python3 ../../base/ferramentas/corte-vertical.py cortes.py 1
# cortes.py define VIDEO e CORTES = {'1': dict(ini, fim, gancho, gancho_fim, final, rodape, final_dur, cta, palavras, troca, cam)}
#   palavras: json [[ini, fim, palavra], ...] (faster-whisper); cam: [(t, centro_x), ..., None = corte de câmera]
#   cta: mp3 da chamada (voz da biblioteca, ex. base/voz-gemini.py Puck). Fonte Anton instalada em ~/.fonts.
# Exemplo real: shorts/telecinese-cortes/cortes.py (corte 1 publicado 27/12/2026).
import json, subprocess, sys
cfgv = {}; exec(open(sys.argv[1]).read(), cfgv)
N = sys.argv[2]; CORTES = cfgv['CORTES']; VIDEO = cfgv['VIDEO']
C = CORTES[N]; W = 608  # largura do recorte (1080 * 9/16)

def segs(cam):
    out, cur = [], []
    for k in cam:
        if k is None: out.append(cur); cur = []
        else: cur.append(k)
    out.append(cur); return [s for s in out if s]

def expr():
    # expressão de x (borda esquerda) por partes, linear dentro de cada plano
    parts = []
    for s in segs(C['cam']):
        for (t0, x0), (t1, x1) in zip(s, s[1:] or s):
            if t1 <= t0: t1 = t0 + 0.001
            a = f"({x0}+({x1}-{x0})*(t-{t0})/({t1}-{t0}))"
            parts.append((t0, t1, a))
    e = f"{parts[-1][2]}"
    for t0, t1, a in reversed(parts):
        e = f"if(lt(t,{t1}),{a},{e})"
    return f"min(max(({e})-{W//2},0),{1920-W})"

def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"

def ass():
    pal = [w for w in json.load(open(C['palavras'])) if C['ini'] <= w[0] < C['fim']]
    for w in pal: w[2] = C['troca'].get(w[2], w[2])
    L = ["[Script Info]", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
         "[V4+ Styles]", "Format: Name, Fontname, Fontsize, PrimaryColour, OutlineColour, BackColour, Bold, Outline, Shadow, Alignment, MarginL, MarginR, MarginV",
         "Style: Leg,Anton,104,&H00FFFFFF,&H00000000,&H80000000,0,7,3,2,60,60,560",
         "Style: Gan,Anton,132,&H00FFFFFF,&H00000000,&H80000000,0,9,4,8,50,50,230",
         "Style: Rod,Anton,60,&H00FFFFFF,&H00000000,&H80000000,0,5,2,2,50,50,330", "",
         "[Events]", "Format: Layer, Start, End, Style, Text"]
    # grupos de até 3 palavras; a palavra falada fica amarela
    g, grupos = [], []
    for w in pal:
        g.append(w)
        if len(g) == 3 or w[2][-1:] in ',.?!': grupos.append(g); g = []
    if g: grupos.append(g)
    for gi, g in enumerate(grupos):
        fimg = grupos[gi + 1][0][0] if gi + 1 < len(grupos) else C['fim']
        fimg = min(fimg, g[-1][1] + 0.6)
        for i, w in enumerate(g):
            fw = g[i + 1][0] if i + 1 < len(g) else fimg
            txt = ' '.join(("{\\c&H00D2FF&}" + x[2].upper() + "{\\c&HFFFFFF&}") if j == i else x[2].upper() for j, x in enumerate(g))
            L.append(f"Dialogue: 0,{ts(w[0]-C['ini'])},{ts(fw-C['ini'])},Leg,{txt}")
    a, b = C['gancho']
    L.append(f"Dialogue: 1,{ts(0)},{ts(C['gancho_fim'])},Gan,{{\\fad(0,200)}}{a}\\N{{\\c&H00D2FF&}}{b}")
    d = C['fim'] - C['ini']; f1, f2 = C['final']
    L.append(f"Dialogue: 1,{ts(d)},{ts(d+C['final_dur'])},Gan,{{\\fad(150,0)\\pos(540,700)\\an5}}{f1}\\N{{\\c&H00D2FF&\\fs92}}{f2}")
    L.append(f"Dialogue: 1,{ts(d)},{ts(d+C['final_dur'])},Rod,{{\\fad(150,0)}}{C['rodape']}")
    open(f'saida/corte{N}.ass', 'w').write('\n'.join(L) + '\n')

subprocess.run(['mkdir', '-p', 'saida'])
ass()
d = C['fim'] - C['ini']
vf = (f"crop={W}:1080:'{expr()}':0,scale=1080:1920:flags=lanczos,"
      f"tpad=stop_mode=clone:stop_duration={C['final_dur']},"
      f"eq=brightness=-0.0:enable='gte(t,{d})',boxblur=0:enable=0,"
      f"ass=saida/corte{N}.ass,fade=t=out:st={d+C['final_dur']-0.3}:d=0.3")
fc = (f"[0:v]{vf}[v];[0:a]apad=pad_dur={C['final_dur']},afade=t=out:st={d-0.2}:d=0.5[a0];"
      f"[1:a]adelay={int((d+0.25)*1000)}|{int((d+0.25)*1000)},apad[a1];"
      f"[a0][a1]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(C['ini']), '-t', str(d), '-i', VIDEO, '-i', C['cta'],
                '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', f'saida/corte{N}.mp4'], check=True)
print('ok', f'saida/corte{N}.mp4')
