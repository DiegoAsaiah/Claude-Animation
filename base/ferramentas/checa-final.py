#!/usr/bin/env python3
"""Checa o mp4 final: congelamento, pretos no meio, flash branco, fim seco em preto e lista de cortes.

Ideia vinda de edenfunf/reelmimic (motion_check.py e clip_strip.py, MIT).
Código escrito do zero para o repositório (ffmpeg + numpy + Pillow).

Achados:
  congelado  trecho sem movimento por mais de --congela s (padrão 1.0)
  preto      quadros (quase) pretos no meio do vídeo (fora do 0,2 s inicial e do fim)
  flash      quadros (quase) brancos
  fim_seco   o vídeo termina em preto com corte seco (sem fade)
Para cada achado gera uma tira PNG (10 quadros em volta, com tempo) em --saida.
Sai com código 1 se houver achado.

Uso:
  python3 base/ferramentas/checa-final.py final.mp4 [--saida checagem/] [--congela 1.0]
  python3 base/ferramentas/checa-final.py tira nosso.mp4 --vs ref.mp4 --de 3 --ate 5 [--saida tira.png]
  python3 base/ferramentas/checa-final.py --teste
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

LW, LH = 54, 96  # quadro reduzido para análise (proporção 9:16)


def fps_de(video):
    s = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                 "stream=r_frame_rate", "-of", "csv=p=0", str(video)], text=True).strip()
    n, d = s.split("/")
    return float(n) / float(d)


def quadros_cinza(video, de=None, ate=None, w=LW, h=LH):
    cmd = ["ffmpeg", "-v", "error"]
    if de is not None:
        cmd += ["-ss", f"{de:.3f}"]
    cmd += ["-i", str(video)]
    if ate is not None:
        cmd += ["-t", f"{ate - (de or 0):.3f}"]
    cmd += ["-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32) / 255.0


def analisar(video, congela=1.0, limiar_corte=0.12):
    fps = fps_de(video)
    F = quadros_cinza(video)
    n = len(F)
    t = lambda i: round(i / fps, 3)
    lum = F.mean(axis=(1, 2))
    dif = np.abs(np.diff(F, axis=0)).mean(axis=(1, 2)) if n > 1 else np.zeros(0)
    cortes = [t(i + 1) for i, d in enumerate(dif) if d > limiar_corte]
    congelados, run = [], 0
    for i, d in enumerate(list(dif) + [1.0]):
        if d < 0.002:
            run += 1
        else:
            if run / fps >= congela:
                congelados.append({"de": t(i - run), "ate": t(i), "s": round(run / fps, 2)})
            run = 0
    # preto no meio: ignora 0,2 s iniciais e o trecho escuro final (tratado em fim_seco)
    fim_escuro = n
    while fim_escuro > 0 and lum[fim_escuro - 1] < 0.04:
        fim_escuro -= 1
    pretos = []
    for i in range(n):
        if lum[i] < 0.04 and t(i) > 0.2 and i < fim_escuro:
            if pretos and i - pretos[-1]["_i"] <= 1:
                pretos[-1]["ate"], pretos[-1]["_i"] = t(i), i
            else:
                pretos.append({"de": t(i), "ate": t(i), "_i": i})
    for p in pretos:
        p.pop("_i")
    flashes = []
    for i in range(n):
        if lum[i] > 0.92 and (not flashes or t(i) - flashes[-1] > 0.5):
            flashes.append(t(i))
    fim_seco = False
    if n > 4 and lum[-1] < 0.04 and fim_escuro > 0:
        antes = lum[max(0, fim_escuro - 3):fim_escuro]
        # seco: o último quadro claro ainda era claro e o seguinte já é preto (sem rampa)
        fim_seco = bool(antes[-1] > 0.12)
    return {"video": str(video), "fps": round(fps, 3), "quadros": n, "duracao": t(n),
            "cortes": cortes, "congelados": congelados, "pretos": pretos,
            "flashes": flashes, "fim_seco": fim_seco}


def fonte(tam=14):
    for c in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if Path(c).exists():
            return ImageFont.truetype(c, tam)
    return ImageFont.load_default()


def linha_rgb(video, de, ate, n=10, w=160):
    """n quadros RGB igualmente espaçados entre de e ate, com o tempo de cada um."""
    h = int(w * 16 / 9)
    de = max(0.0, de)
    passo = (ate - de) / n
    out = []
    for k in range(n):
        tt = de + passo * (k + 0.5)
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{tt:.3f}", "-i", str(video), "-frames:v", "1",
                              "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                             capture_output=True).stdout
        if len(raw) < w * h * 3:
            arr = np.zeros((h, w, 3), np.uint8)
        else:
            arr = np.frombuffer(raw[:w * h * 3], np.uint8).reshape(h, w, 3)
        out.append((tt, arr))
    return out


def montar_tira(linhas, destino, rotulos):
    f = fonte(14)
    h, w = linhas[0][0][1].shape[:2]
    img = Image.new("RGB", (w * len(linhas[0]) + 70, h * len(linhas)), (16, 16, 20))
    d = ImageDraw.Draw(img)
    for r, linha in enumerate(linhas):
        d.text((6, r * h + h // 2), rotulos[r], fill=(255, 214, 10), font=f)
        for c, (tt, arr) in enumerate(linha):
            x, y = 70 + c * w, r * h
            img.paste(Image.fromarray(arr), (x, y))
            d.rectangle([x, y, x + 62, y + 18], fill=(0, 0, 0))
            d.text((x + 3, y + 2), f"{tt:.2f}s", fill=(255, 255, 255), font=f)
    img.save(destino)


def tira(nosso, destino, de, ate, vs=None, n=10):
    linhas, rot = [], []
    if vs:
        ref = linha_rgb(vs, de, ate, n)
        escuros = sum(1 for _, a in ref if a.mean() < 10)
        if escuros / len(ref) >= 0.8:
            raise SystemExit(f"erro: linha da referência quase toda preta ({escuros}/{len(ref)}) — arquivo ou trecho errado?")
        linhas.append(ref)
        rot.append("REF")
    linhas.append(linha_rgb(nosso, de, ate, n))
    rot.append("NOSSO")
    montar_tira(linhas, destino, rot)
    return destino


def checar(video, saida, congela=1.0):
    rep = analisar(video, congela)
    saida = Path(saida)
    saida.mkdir(parents=True, exist_ok=True)
    for z in rep["congelados"]:
        tira(video, saida / f"congelado_{z['de']:.2f}.png", z["de"] - 0.5, z["ate"] + 0.5)
    for p in rep["pretos"]:
        tira(video, saida / f"preto_{p['de']:.2f}.png", p["de"] - 0.5, p["ate"] + 0.5)
    for fl in rep["flashes"]:
        tira(video, saida / f"flash_{fl:.2f}.png", fl - 0.5, fl + 0.5)
    if rep["fim_seco"]:
        tira(video, saida / "fim_seco.png", rep["duracao"] - 1.5, rep["duracao"])
    (saida / "checagem.json").write_text(json.dumps(rep, ensure_ascii=False, indent=2), encoding="utf-8")
    achados = len(rep["congelados"]) + len(rep["pretos"]) + len(rep["flashes"]) + int(rep["fim_seco"])
    print(f"cortes {len(rep['cortes'])}: {', '.join(f'{c:.2f}' for c in rep['cortes'])}")
    for z in rep["congelados"]:
        print(f"  CONGELADO {z['de']:.2f}-{z['ate']:.2f}s ({z['s']}s)")
    for p in rep["pretos"]:
        print(f"  PRETO {p['de']:.2f}-{p['ate']:.2f}s")
    for fl in rep["flashes"]:
        print(f"  FLASH {fl:.2f}s")
    if rep["fim_seco"]:
        print("  FIM SECO em preto (sem fade)")
    print(f"{'FALHOU' if achados else 'ok'}: {achados} achado(s) -> {saida}/")
    return rep, achados


def _ff(*a):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *a], check=True)


def _teste():
    base = Path("/tmp/claude-0/s/726547810303/scratchpad/teste-checa-final")
    base.mkdir(parents=True, exist_ok=True)
    vf = "scale=1080:1920"
    bom = base / "bom.mp4"
    # vídeo em movimento constante e fim com fade: nenhum achado
    _ff("-f", "lavfi", "-i", "testsrc2=size=540x960:rate=30:duration=4", "-vf", f"{vf},fade=out:st=3:d=1",
        "-pix_fmt", "yuv420p", str(bom))
    rep, ach = checar(bom, base / "bom")
    assert ach == 0, rep
    # ruim: movimento 2 s, congelado 1,5 s, 0,3 s preto, 0,1 s branco, movimento 1 s, termina seco em preto
    ruim = base / "ruim.mp4"
    _ff("-f", "lavfi", "-i", "testsrc2=size=540x960:rate=30:duration=2",
        "-f", "lavfi", "-i", "color=c=gray:size=540x960:rate=30:duration=1.5",
        "-f", "lavfi", "-i", "color=c=black:size=540x960:rate=30:duration=0.3",
        "-f", "lavfi", "-i", "color=c=white:size=540x960:rate=30:duration=0.1",
        "-f", "lavfi", "-i", "testsrc2=size=540x960:rate=30:duration=1",
        "-f", "lavfi", "-i", "color=c=black:size=540x960:rate=30:duration=0.5",
        "-filter_complex", "[0][1][2][3][4][5]concat=n=6:v=1[v];[v]scale=1080:1920[o]", "-map", "[o]",
        "-pix_fmt", "yuv420p", str(ruim))
    rep, ach = checar(ruim, base / "ruim")
    assert rep["congelados"] and 1.3 <= rep["congelados"][0]["s"] <= 1.6, rep["congelados"]
    assert any(abs(p["de"] - 3.5) < 0.1 for p in rep["pretos"]), rep["pretos"]
    assert any(abs(f - 3.8) < 0.1 for f in rep["flashes"]), rep["flashes"]
    assert rep["fim_seco"] is True
    assert any(abs(c - 2.0) < 0.1 for c in rep["cortes"]), rep["cortes"]
    assert ach >= 4 and list((base / "ruim").glob("*.png"))
    # tira --vs
    p = tira(ruim, base / "vs.png", 0, 2, vs=bom)
    assert Image.open(p).size[1] > 500
    preto = base / "preto.mp4"
    _ff("-f", "lavfi", "-i", "color=c=black:size=540x960:rate=30:duration=3", "-pix_fmt", "yuv420p", str(preto))
    try:
        tira(ruim, base / "vs2.png", 0, 2, vs=preto)
        raise AssertionError("devia abortar com referência preta")
    except SystemExit as e:
        assert "preta" in str(e)
    # código de saída 1 pela linha de comando
    r = subprocess.run([sys.executable, __file__, str(ruim), "--saida", str(base / "cli")], capture_output=True)
    assert r.returncode == 1
    print("ok: testes de checa-final.py passaram")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "tira":
        ap = argparse.ArgumentParser(prog="checa-final.py tira")
        ap.add_argument("video")
        ap.add_argument("--vs", help="vídeo de referência (linha de cima)")
        ap.add_argument("--de", type=float, required=True)
        ap.add_argument("--ate", type=float, required=True)
        ap.add_argument("--n", type=int, default=10)
        ap.add_argument("--saida", default="tira.png")
        a = ap.parse_args(sys.argv[2:])
        print("ok:", tira(a.video, a.saida, a.de, a.ate, vs=a.vs, n=a.n))
        sys.exit(0)
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", nargs="?")
    ap.add_argument("--saida", help="pasta (padrão: checagem/<nome>)")
    ap.add_argument("--congela", type=float, default=1.0)
    ap.add_argument("--teste", action="store_true")
    a = ap.parse_args()
    if a.teste:
        _teste()
        sys.exit(0)
    if not a.video:
        ap.print_help()
        sys.exit(2)
    _, n = checar(a.video, a.saida or Path("checagem") / Path(a.video).stem, a.congela)
    sys.exit(1 if n else 0)
