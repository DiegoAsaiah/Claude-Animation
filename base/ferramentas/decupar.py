#!/usr/bin/env python3
"""Decupa um vídeo de referência: detecta cortes, alinha a fala e gera grade + tabela.

Ideia vinda do nexu-io/openmotion (Motion.md) e hypit-ai/hypit + artemnovitckii/claude-animation-skills (MIT).
Código escrito do zero para o repositório (usa apenas ffmpeg, ffprobe e Pillow).

Saídas geradas na pasta --saida (padrão: decupagem/<nome-do-video>/):
  - cortes.json   : lista de cortes [{id, inicio, fim, duracao, texto, palavras}]
  - decupagem.md  : tabela por corte no formato Motion.md
  - grade.png     : contact sheet com cada corte, tempo e palavras faladas embaixo
  Por corte também: camera {tipo: avanco|recuo|pan_esq|pan_dir|tilt_cima|tilt_baixo|parada, velocidade,
  zoom_por_s, pan_px_por_s, metodo: opencv|numpy}, densidade_cenario (fração de bordas acima da legenda,
  0-65% da altura), brilho (média 0-1), pretos e brancos (fração de pixels <0.06 / >0.94).
  Movimento de câmera: ideia de edenfunf/reelmimic analyze.py (MIT), reescrita (optical flow OpenCV
  se instalado, senão correlação de fase + busca de escala em numpy).

Uso:
  python3 base/ferramentas/decupar.py video.mp4
  python3 base/ferramentas/decupar.py video.mp4 --transcrever --modelo small
  python3 base/ferramentas/decupar.py video.mp4 --palavras palavras.json --limiar 0.28
  python3 base/ferramentas/decupar.py --teste
"""
import argparse
import json
import math
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

try:
    import numpy as np
except ImportError:  # sem numpy: as métricas novas ficam de fora, o resto funciona
    np = None
try:
    import cv2
except ImportError:
    cv2 = None

AQUI = Path(__file__).resolve().parent


def duracao_video(video):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(video)],
        text=True,
    ).strip()
    return float(out)


def detectar_cortes(video, limiar=0.28, min_duracao=0.4):
    """Retorna lista de (inicio, fim) em segundos usando detecção de cena do ffmpeg."""
    total = duracao_video(video)
    cmd = [
        "ffmpeg", "-hide_banner", "-i", str(video),
        "-vf", f"select='gt(scene,{limiar})',showinfo",
        "-f", "null", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    pontos = [0.0]
    for m in re.finditer(r"pts_time:([\d.]+)", proc.stderr):
        t = float(m.group(1))
        if t - pontos[-1] >= min_duracao and total - t >= min_duracao:
            pontos.append(round(t, 3))
    pontos.append(round(total, 3))
    return [(pontos[i], pontos[i + 1]) for i in range(len(pontos) - 1)]


def transcrever_audio(video, modelo="small", idioma="pt"):
    """Chama palavras-tempo.py usando ~/venv-fw se disponível, senão o Python atual."""
    py_venv = Path.home() / "venv-fw" / "bin" / "python"
    py = str(py_venv) if py_venv.exists() else sys.executable
    script = AQUI / "palavras-tempo.py"
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        wav = tmp.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-i", str(video), "-ac", "1", "-ar", "16000", wav],
            check=True,
        )
        out = subprocess.check_output(
            [py, str(script), wav, "--modelo", modelo, "--idioma", idioma],
            text=True,
        )
        return json.loads(out)
    finally:
        if os.path.exists(wav):
            os.remove(wav)


def associar_palavras(cortes, palavras):
    """Associa cada palavra ao corte em que seu ponto médio cai."""
    resultado = []
    for idx, (ini, fim) in enumerate(cortes, 1):
        do_corte = []
        for w in palavras:
            meio = (w["inicio"] + w["fim"]) / 2.0
            if ini <= meio < fim or (idx == len(cortes) and meio >= fim):
                do_corte.append(w)
        resultado.append({
            "id": f"c{idx:02d}",
            "inicio": round(ini, 3),
            "fim": round(fim, 3),
            "duracao": round(fim - ini, 3),
            "texto": " ".join(w["palavra"] for w in do_corte),
            "palavras": do_corte,
        })
    return resultado


def extrair_quadro(video, instante, destino, largura=270):
    subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-ss", f"{instante:.3f}", "-i", str(video),
         "-frames:v", "1", "-vf", f"scale={largura}:-1", str(destino)],
        check=True,
    )


def montar_grade(video, cortes_info, destino_png, colunas=5, largura_celula=270):
    """Gera contact sheet com rótulo (c01 · 0.0-1.5s) no topo e texto falado embaixo."""
    if not cortes_info:
        return
    fonte = ImageFont.load_default()
    quadros = []
    with tempfile.TemporaryDirectory() as tmpd:
        for c in cortes_info:
            # Pega o quadro em 35% do corte (cena já assentada após o corte).
            t_amostra = c["inicio"] + c["duracao"] * 0.35
            arq = Path(tmpd) / f"{c['id']}.png"
            extrair_quadro(video, t_amostra, arq, largura=largura_celula)
            quadros.append((c, Image.open(arq).convert("RGB")))

        w, h = quadros[0][1].size
        rodape = 42
        linhas = math.ceil(len(quadros) / colunas)
        grade = Image.new("RGB", (colunas * w, linhas * (h + rodape)), (18, 18, 22))
        draw = ImageDraw.Draw(grade)

        for i, (c, img) in enumerate(quadros):
            col = i % colunas
            lin = i // colunas
            x0, y0 = col * w, lin * (h + rodape)
            grade.paste(img, (x0, y0))

            # Tarja de tempo no topo esquerdo.
            etiqueta = f"{c['id']}  {c['inicio']:.1f}-{c['fim']:.1f}s ({c['duracao']:.1f}s)"
            draw.rectangle([x0, y0, x0 + w, y0 + 18], fill=(0, 0, 0))
            draw.text((x0 + 6, y0 + 3), etiqueta, fill=(255, 214, 10), font=fonte)

            # Texto falado no rodapé da célula (até 2 linhas curtas).
            txt = c["texto"] or "(sem fala)"
            if len(txt) > 68:
                txt = txt[:65] + "..."
            l1, l2 = txt[:34], txt[34:68]
            draw.text((x0 + 6, y0 + h + 4), l1, fill=(235, 235, 240), font=fonte)
            if l2:
                draw.text((x0 + 6, y0 + h + 20), l2, fill=(190, 190, 200), font=fonte)

        grade.save(destino_png)


def gerar_markdown(video_nome, cortes_info):
    linhas = [
        f"# Decupagem — {video_nome}",
        "",
        f"Total de cortes: **{len(cortes_info)}** · Duração: **{cortes_info[-1]['fim']:.2f}s**",
        "",
        "| Corte | Início | Fim | Duração | Fala no corte |",
        "|---|---:|---:|---:|---|",
    ]
    for c in cortes_info:
        txt = c["texto"].replace("|", "\\|") if c["texto"] else "*(sem fala)*"
        linhas.append(
            f"| `{c['id']}` | {c['inicio']:.2f}s | {c['fim']:.2f}s | {c['duracao']:.2f}s | {txt} |"
        )
    linhas.append("")
    return "\n".join(linhas)


# ---------- métricas por plano (câmera, cenário, luz) ----------
AW, AH = 108, 192  # resolução de análise (9:16)
LEGENDA_Y = 0.65   # acima disto é cenário; abaixo fica a legenda


def _quadros_cinza(video, inicio, fim, n=6):
    passo = (fim - inicio) / (n + 1)
    out = []
    for k in range(1, n + 1):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{inicio + passo * k:.3f}", "-i", str(video),
                              "-frames:v", "1", "-vf", f"scale={AW}:{AH},format=gray", "-f", "rawvideo", "-"],
                             capture_output=True).stdout
        if len(raw) >= AW * AH:
            out.append(np.frombuffer(raw[:AW * AH], np.uint8).reshape(AH, AW).astype(np.float32) / 255.0)
    return out, passo


def _desloc_fase(a, b):
    """Deslocamento (dx, dy) de a para b por correlação de fase."""
    A, B = np.fft.fft2(a - a.mean()), np.fft.fft2(b - b.mean())
    r = np.conj(A) * B
    r /= np.abs(r) + 1e-9
    c = np.abs(np.fft.ifft2(r))
    y, x = np.unravel_index(np.argmax(c), c.shape)
    h, w = a.shape
    return (x - w if x > w // 2 else x), (y - h if y > h // 2 else y)


def _escala_numpy(a, b):
    """Escala s em que b ~ zoom(a, s): s>1 = avanço."""
    h, w = a.shape
    melhor, sm = 1e9, 1.0
    def zoom(img, z):
        cw, ch = w / z, h / z
        x0, y0 = (w - cw) / 2, (h - ch) / 2
        r = Image.fromarray((img * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR,
                                                                 box=(x0, y0, x0 + cw, y0 + ch))
        return np.asarray(r, np.float32) / 255.0
    m = 8
    for s in np.linspace(0.90, 1.10, 41):
        if s >= 1:
            e = np.abs(zoom(a, s) - b)[m:-m, m:-m].mean()
        else:
            e = np.abs(a - zoom(b, 1 / s))[m:-m, m:-m].mean()
        if e < melhor - 1e-6:
            melhor, sm = e, s
    return float(sm), float(melhor)


def _mov_par(a, b):
    if cv2 is not None:
        fl = cv2.calcOpticalFlowFarneback((a * 255).astype(np.uint8), (b * 255).astype(np.uint8),
                                          None, 0.5, 3, 15, 3, 5, 1.2, 0)
        h, w = a.shape
        ys, xs = np.mgrid[0:h, 0:w]
        rx, ry = xs - w / 2, ys - h / 2
        dx, dy = float(np.median(fl[..., 0])), float(np.median(fl[..., 1]))
        rad = ((fl[..., 0] - dx) * rx + (fl[..., 1] - dy) * ry) / (rx * rx + ry * ry + 1e-6)
        return dx, dy, 1.0 + float(np.median(rad)), "opencv"
    s, e_esc = _escala_numpy(a, b)
    dx, dy = _desloc_fase(a, b)
    m = 8 + max(abs(dx), abs(dy))
    e_pan = np.abs(np.roll(a, (dy, dx), axis=(0, 1)) - b)[m:-m, m:-m].mean() if m < min(a.shape) // 3 else 1e9
    if abs(s - 1) > 0.006 and e_esc < e_pan:
        return 0.0, 0.0, s, "numpy"
    return float(dx), float(dy), 1.0, "numpy"


def medir_plano(video, inicio, fim):
    if np is None or fim - inicio < 0.2:
        return {}
    Q, passo = _quadros_cinza(video, inicio, fim)
    if len(Q) < 2:
        return {}
    dxs, dys, ss, met = [], [], [], "numpy"
    for a, b in zip(Q, Q[1:]):
        dx, dy, s, met = _mov_par(a, b)
        dxs.append(dx); dys.append(dy); ss.append(s)
    # px na resolução final de 1080 de largura
    k = 1080 / AW
    vx, vy = float(np.median(dxs)) * k / passo, float(np.median(dys)) * k / passo
    zps = (float(np.median(ss)) - 1) / passo  # variação de escala por segundo
    pan = (vx * vx + vy * vy) ** 0.5
    if abs(zps) > 0.02 and abs(zps) * 1080 > pan * 0.5:
        tipo = "avanco" if zps > 0 else "recuo"
    elif pan > 15:
        tipo = ("pan_dir" if vx < 0 else "pan_esq") if abs(vx) >= abs(vy) else ("tilt_baixo" if vy < 0 else "tilt_cima")
    else:
        tipo = "parada"
    vel = "lenta" if max(pan, abs(zps) * 1080) < 120 else ("media" if max(pan, abs(zps) * 1080) < 400 else "rapida")
    if tipo == "parada":
        vel = "-"
    meio = Q[len(Q) // 2]
    cen = meio[: int(AH * LEGENDA_Y)]
    gx, gy = np.abs(np.diff(cen, axis=1))[:-1], np.abs(np.diff(cen, axis=0))[:, :-1]
    dens = float(((gx + gy) > 0.08).mean())
    todos = np.stack(Q)
    return {"camera": {"tipo": tipo, "velocidade": vel, "zoom_por_s": round(zps, 4),
                       "pan_px_por_s": [round(vx, 1), round(vy, 1)], "metodo": met},
            "densidade_cenario": round(dens, 3), "brilho": round(float(todos.mean()), 3),
            "pretos": round(float((todos < 0.06).mean()), 3), "brancos": round(float((todos > 0.94).mean()), 3)}


def gerar_markdown_planos(info):
    linhas = ["", "## Câmera, cenário e luz por corte", "",
              "| Corte | Câmera | Velocidade | Densidade cenário | Brilho | Pretos | Brancos |",
              "|---|---|---|---:|---:|---:|---:|"]
    for c in info:
        if "camera" not in c:
            continue
        linhas.append(f"| `{c['id']}` | {c['camera']['tipo']} | {c['camera']['velocidade']} | "
                      f"{c['densidade_cenario']:.2f} | {c['brilho']:.2f} | {c['pretos']:.2f} | {c['brancos']:.2f} |")
    return "\n".join(linhas) + "\n" if len(linhas) > 5 else ""


def _teste_planos():
    pasta = Path("/tmp/claude-0/s/726547810303/scratchpad/teste-decupar")
    pasta.mkdir(parents=True, exist_ok=True)
    fonte_img = pasta / "fonte.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i",
                    "testsrc2=size=1600x2400:rate=30:duration=2", "-pix_fmt", "yuv420p", str(fonte_img)], check=True)
    casos = {
        "avanco": "zoompan=z='1+0.004*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=540x960:fps=30",
        "pan": "crop=900:1600:x='300*t':y=400,scale=540:960",
        "parada": "crop=900:1600:x=300:y=400,scale=540:960",
    }
    res = {}
    for nome, vf in casos.items():
        v = pasta / f"{nome}.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(fonte_img), "-vf", vf, "-t", "2",
                        "-pix_fmt", "yuv420p", str(v)], check=True)
        res[nome] = medir_plano(v, 0.0, 2.0)
        print(f"  {nome}: {res[nome]['camera']}")
    assert res["avanco"]["camera"]["tipo"] == "avanco", res["avanco"]
    assert res["pan"]["camera"]["tipo"] in ("pan_dir", "pan_esq"), res["pan"]
    assert res["parada"]["camera"]["tipo"] == "parada", res["parada"]
    preto = pasta / "preto.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "color=c=black:size=540x960:rate=30:d=1",
                    "-pix_fmt", "yuv420p", str(preto)], check=True)
    m = medir_plano(preto, 0, 1)
    assert m["pretos"] > 0.95 and m["densidade_cenario"] < 0.01 and m["brilho"] < 0.1
    assert res["parada"]["densidade_cenario"] > 0.02


def _teste():
    cortes = [(0.0, 2.0), (2.0, 5.0)]
    palavras = [
        {"palavra": "Toda", "inicio": 0.1, "fim": 0.4},
        {"palavra": "promessa", "inicio": 0.5, "fim": 1.1},
        {"palavra": "vira", "inicio": 2.2, "fim": 2.6},
        {"palavra": "fita.", "inicio": 2.7, "fim": 3.2},
    ]
    res = associar_palavras(cortes, palavras)
    assert len(res) == 2
    assert res[0]["id"] == "c01" and res[0]["texto"] == "Toda promessa"
    assert res[1]["id"] == "c02" and res[1]["texto"] == "vira fita."
    md = gerar_markdown("teste.mp4", res)
    assert "| `c01` | 0.00s | 2.00s | 2.00s | Toda promessa |" in md
    if np is not None:
        _teste_planos()
    print("ok: testes de decupar.py passaram")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", nargs="?", help="arquivo .mp4 de referência")
    ap.add_argument("--saida", help="pasta de saída (padrão: decupagem/<nome>)")
    ap.add_argument("--limiar", type=float, default=0.28, help="sensibilidade do detector de corte (0.15 a 0.45)")
    ap.add_argument("--min-dur", type=float, default=0.4, help="duração mínima de corte em segundos")
    ap.add_argument("--palavras", help="JSON já pronto de palavras-tempo.py")
    ap.add_argument("--transcrever", action="store_true", help="roda palavras-tempo.py no áudio do vídeo")
    ap.add_argument("--modelo", default="small", help="modelo faster-whisper quando --transcrever")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--colunas", type=int, default=5)
    ap.add_argument("--teste", action="store_true")
    args = ap.parse_args()

    if args.teste:
        _teste()
        sys.exit(0)
    if not args.video:
        ap.print_help()
        sys.exit(1)

    video = Path(args.video)
    saida = Path(args.saida) if args.saida else Path("decupagem") / video.stem
    saida.mkdir(parents=True, exist_ok=True)

    cortes = detectar_cortes(video, limiar=args.limiar, min_duracao=args.min_dur)
    palavras = []
    if args.palavras:
        palavras = json.loads(Path(args.palavras).read_text(encoding="utf-8"))
    elif args.transcrever:
        palavras = transcrever_audio(video, modelo=args.modelo, idioma=args.idioma)

    info = associar_palavras(cortes, palavras)
    for c in info:
        c.update(medir_plano(video, c["inicio"], c["fim"]))
    (saida / "cortes.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    (saida / "decupagem.md").write_text(gerar_markdown(video.name, info) + gerar_markdown_planos(info), encoding="utf-8")
    montar_grade(video, info, saida / "grade.png", colunas=args.colunas)
    print(f"ok: {len(info)} cortes -> {saida}/ (cortes.json, decupagem.md, grade.png)")
