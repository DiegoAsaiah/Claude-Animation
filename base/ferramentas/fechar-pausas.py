#!/usr/bin/env python3
"""Fecha pausas longas da voz esticando cada frase com ffmpeg atempo (NÃO rubberband).

Ideia vinda de kelano86/style-short (scripts/tighten.py, MIT). Código escrito do zero para o repositório.
Cada frase mantém o início (os cortes que caem em começo de frase ficam no lugar); a pausa depois dela
é preenchida desacelerando a frase até no máximo --max (padrão 1.15, teto 1.15). Pausa dramática
(> 0,3 s) guarda --guarda s. atempo (domínio do tempo) preserva consoantes; rubberband deixou voz robótica.
OUVIR o resultado ao lado de voz_orig.wav antes de usar.

Uso:
  python3 base/ferramentas/fechar-pausas.py voz.wav palavras.json            (simulação: mostra o plano)
  python3 base/ferramentas/fechar-pausas.py voz.wav palavras.json --aplicar  (grava voz.wav e palavras.json;
                                     originais guardados como voz_orig.wav e palavras_orig.json)
  python3 base/ferramentas/fechar-pausas.py --teste
Palavras: lista [{palavra, inicio, fim}] (saída de palavras-tempo.py).
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

TETO = 1.15
SEPARA = 0.15   # intervalo entre palavras acima disso = pausa
CAUDA = 0.04    # áudio mantido depois da última palavra da frase


def dur(arq):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                          "-of", "csv=p=0", str(arq)], text=True).strip())


def planejar(pal, total, maximo=TETO, guarda=0.22, folga=0.0):
    maximo = min(maximo, TETO)
    inicios = [0] + [i + 1 for i in range(len(pal) - 1) if pal[i + 1]["inicio"] - pal[i]["fim"] > SEPARA]
    fr = []
    for k, i0 in enumerate(inicios):
        i1 = inicios[k + 1] - 1 if k + 1 < len(inicios) else len(pal) - 1
        a = 0.0 if k == 0 else pal[i0]["inicio"]
        if k + 1 < len(inicios):
            prox = pal[i1 + 1]["inicio"]
            b = min(pal[i1]["fim"] + CAUDA, prox)
            fica = guarda if prox - pal[i1]["fim"] > 0.3 else folga
            novo = max(b - a, min((prox - fica) - a, (b - a) * maximo))
            fr.append({"i0": i0, "i1": i1, "a": a, "b": b, "novo": novo, "resto": prox - a - novo})
        else:
            fr.append({"i0": i0, "i1": i1, "a": a, "b": total, "novo": total - a, "resto": 0.0})
    return fr


def mapear(fr):
    def f(t):
        for p in fr:
            if p["a"] - 1e-9 <= t <= p["b"] + 1e-9:
                return p["a"] + (t - p["a"]) * p["novo"] / max(p["b"] - p["a"], 1e-9)
        return t  # dentro do silêncio que sobrou: o início de cada frase não muda
    return f


def reajustar(pal, fr):
    f = mapear(fr)
    return [{**w, "inicio": round(f(w["inicio"]), 3), "fim": round(f(w["fim"]), 3)} for w in pal]


def _ff(*a):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *a], check=True)


def aplicar(voz, palavras_json, maximo=TETO, guarda=0.22):
    voz, pj = Path(voz), Path(palavras_json)
    orig = voz.with_name(voz.stem + "_orig" + voz.suffix)
    porig = pj.with_name(pj.stem + "_orig" + pj.suffix)
    src = orig if orig.exists() else voz
    pal = json.loads((porig if porig.exists() else pj).read_text(encoding="utf-8"))
    total = dur(src)
    fr = planejar(pal, total, maximo, guarda)
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        partes = []
        for k, p in enumerate(fr):
            seg = td / f"p{k:03d}.wav"
            tempo = (p["b"] - p["a"]) / p["novo"]
            af = f"atrim={p['a']:.4f}:{p['b']:.4f},asetpts=PTS-STARTPTS"
            if abs(tempo - 1) > 0.002:
                af += f",atempo={tempo:.5f}"
            af += f",apad=whole_dur={p['novo']:.4f},atrim=0:{p['novo']:.4f}"
            _ff("-i", str(src), "-af", af, "-ar", "48000", "-ac", "1", str(seg))
            partes.append(seg)
            if p["resto"] > 0.001:
                sil = td / f"s{k:03d}.wav"
                _ff("-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{p['resto']:.4f}", str(sil))
                partes.append(sil)
        lista = td / "lista.txt"
        lista.write_text("".join(f"file '{x.as_posix()}'\n" for x in partes), encoding="utf-8")
        novo = td / ("novo" + voz.suffix)
        _ff("-f", "concat", "-safe", "0", "-i", str(lista), str(novo))
        if not orig.exists():
            shutil.copy(voz, orig)
        if not porig.exists():
            shutil.copy(pj, porig)
        shutil.copy(novo, voz)
    pj.write_text(json.dumps(reajustar(pal, fr), ensure_ascii=False, indent=2), encoding="utf-8")
    return fr


def mostrar(fr, pal):
    for p in fr:
        print(f"{p['a']:6.2f}-{p['b']:6.2f} x{p['novo'] / max(p['b'] - p['a'], 1e-9):.3f} pausa restante "
              f"{p['resto']:.2f}s  '{pal[p['i0']]['palavra']} .. {pal[p['i1']]['palavra']}'")


def _teste():
    base = Path("/tmp/claude-0/s/726547810303/scratchpad/teste-fechar-pausas")
    if base.exists():
        shutil.rmtree(base)
    base.mkdir(parents=True)
    voz = base / "voz.wav"
    # 3 "frases" de tom (0-1, 1.6-2.6, 3.6-4.6) separadas por pausas de 0,6 e 1,0 s
    _ff("-f", "lavfi", "-i", "sine=f=440:d=1", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=0.6",
        "-f", "lavfi", "-i", "sine=f=550:d=1", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=1.0",
        "-f", "lavfi", "-i", "sine=f=660:d=1",
        "-filter_complex", "[0]aresample=48000[a];[2]aresample=48000[b];[4]aresample=48000[c];"
        "[a][1][b][3][c]concat=n=5:v=0:a=1", "-ac", "1", str(voz))
    pal = [{"palavra": "um", "inicio": 0.0, "fim": 0.5}, {"palavra": "dois", "inicio": 0.55, "fim": 1.0},
           {"palavra": "tres", "inicio": 1.6, "fim": 2.6}, {"palavra": "quatro", "inicio": 3.6, "fim": 4.6}]
    pj = base / "palavras.json"
    pj.write_text(json.dumps(pal), encoding="utf-8")
    total0 = dur(voz)
    fr = planejar(pal, total0)
    mostrar(fr, pal)
    for p in fr:
        assert p["novo"] / (p["b"] - p["a"]) <= TETO + 1e-6
    assert len(fr) == 3
    # teto respeitado mesmo pedindo mais
    assert all(p["novo"] / (p["b"] - p["a"]) <= TETO + 1e-6 for p in planejar(pal, total0, maximo=2.0))
    aplicar(voz, pj)
    assert (base / "voz_orig.wav").exists() and (base / "palavras_orig.json").exists()
    novas = json.loads(pj.read_text(encoding="utf-8"))
    assert novas[0]["inicio"] == 0.0 and novas[2]["inicio"] == 1.6 and novas[3]["inicio"] == 3.6
    assert novas[1]["fim"] > 1.0 and novas[1]["fim"] <= 1.04 * 1.15 + 0.01, novas
    assert abs(dur(voz) - total0) < 0.05, (dur(voz), total0)
    # silêncio diminuiu: mede energia em 1.1-1.15 (antes silêncio, agora fim esticado da frase 1)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", "1.05", "-t", "0.08", "-i", str(voz), "-f", "s16le",
                          "-ac", "1", "-"], capture_output=True).stdout
    import array
    amost = array.array("h", raw)
    assert max(abs(x) for x in amost) > 1000, "a frase devia ter sido esticada sobre a pausa"
    # rodar de novo parte dos originais (idempotente)
    aplicar(voz, pj)
    assert json.loads(pj.read_text(encoding="utf-8")) == novas
    print("ok: testes de fechar-pausas.py passaram")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("voz", nargs="?")
    ap.add_argument("palavras", nargs="?")
    ap.add_argument("--max", type=float, default=TETO, help="fator máximo de esticada (teto 1.15)")
    ap.add_argument("--guarda", type=float, default=0.22, help="o que uma pausa > 0,3 s mantém")
    ap.add_argument("--aplicar", action="store_true")
    ap.add_argument("--teste", action="store_true")
    a = ap.parse_args()
    if a.teste:
        _teste()
        sys.exit(0)
    if not (a.voz and a.palavras):
        ap.print_help()
        sys.exit(2)
    if a.max > TETO:
        print(f"aviso: --max {a.max} acima do teto; usando {TETO}")
    if a.aplicar:
        fr = aplicar(a.voz, a.palavras, a.max, a.guarda)
        print(f"ok: {len(fr)} frases; originais em *_orig. OUVIR ao lado de voz_orig antes de usar.")
    else:
        pal = json.loads(Path(a.palavras).read_text(encoding="utf-8"))
        mostrar(planejar(pal, dur(a.voz), a.max, a.guarda), pal)
