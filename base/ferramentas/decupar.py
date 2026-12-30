#!/usr/bin/env python3
"""Decupa um vídeo de referência: detecta cortes, alinha a fala e gera grade + tabela.

Ideia vinda do nexu-io/openmotion (Motion.md) e hypit-ai/hypit + artemnovitckii/claude-animation-skills (MIT).
Código escrito do zero para o repositório (usa apenas ffmpeg, ffprobe e Pillow).

Saídas geradas na pasta --saida (padrão: decupagem/<nome-do-video>/):
  - cortes.json   : lista de cortes [{id, inicio, fim, duracao, texto, palavras}]
  - decupagem.md  : tabela por corte no formato Motion.md
  - grade.png     : contact sheet com cada corte, tempo e palavras faladas embaixo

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
    (saida / "cortes.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
    (saida / "decupagem.md").write_text(gerar_markdown(video.name, info), encoding="utf-8")
    montar_grade(video, info, saida / "grade.png", colunas=args.colunas)
    print(f"ok: {len(info)} cortes -> {saida}/ (cortes.json, decupagem.md, grade.png)")
