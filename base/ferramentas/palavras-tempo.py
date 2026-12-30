#!/usr/bin/env python3
"""Transcrição por palavra (tempo de cada palavra) -> JSON para legenda-blocos.py.

Usa faster-whisper (roda em CPU, sem PyTorch). Alternativa leve ao WhisperX.
Ideia vinda do artemnovitckii/claude-animation-skills (MIT); código feito do zero.

Instalar (uma vez):
  python3 -m venv ~/venv-fw && ~/venv-fw/bin/pip install faster-whisper "av>=14,<16"
  (o av precisa ser <16: com av 19 o faster-whisper 1.2.1 falha com 'metadata_errors')
  sudo apt-get install ffmpeg        # só se o áudio não for WAV/MP3 comum

Uso:
  ~/venv-fw/bin/python base/ferramentas/palavras-tempo.py fala.wav > palavras.json
  ~/venv-fw/bin/python base/ferramentas/palavras-tempo.py fala.wav --modelo small --idioma pt
  python3 base/ferramentas/legenda-blocos.py palavras.json > blocos.json

Se já existe o roteiro exato, passe --roteiro roteiro.txt: o texto do roteiro substitui o que o
modelo ouviu (os tempos continuam os do áudio). Assim a legenda sai com a grafia certa.

Saída: [{"palavra": "...", "inicio": 0.0, "fim": 0.4}, ...]  (segundos)
"""
import argparse
import json
import os
import re
import sys


def transcrever(audio, modelo="small", idioma="pt"):
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper não instalado. Veja 'Instalar' no topo deste arquivo.")
    # Nome curto vira id completo: "base" sozinho seria lido como a pasta local base/ deste repositório.
    if "/" not in modelo and not os.path.isabs(modelo):
        modelo = f"Systran/faster-whisper-{modelo}"
    m = WhisperModel(modelo, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, language=idioma, word_timestamps=True, vad_filter=True)
    out = []
    for s in segs:
        for w in s.words or []:
            t = w.word.strip()
            if t:
                out.append({"palavra": t, "inicio": round(w.start, 3), "fim": round(w.end, 3)})
    return out


def aplicar_roteiro(ouvidas, texto):
    """Troca a grafia ouvida pela do roteiro, mantendo os tempos.

    Alinha por sequência: se a contagem de palavras bate, é troca direta. Se não bate,
    distribui as palavras do roteiro pelo intervalo de tempo total, proporcional ao
    tamanho de cada palavra (aproximação, avisa no stderr).
    """
    alvo = texto.split()
    if not ouvidas or not alvo:
        return ouvidas
    if len(alvo) == len(ouvidas):
        return [{"palavra": a, "inicio": o["inicio"], "fim": o["fim"]} for a, o in zip(alvo, ouvidas)]
    print(f"aviso: roteiro tem {len(alvo)} palavras, áudio tem {len(ouvidas)}; "
          "tempos distribuídos por proporção. Confira.", file=sys.stderr)
    t0, t1 = ouvidas[0]["inicio"], ouvidas[-1]["fim"]
    pesos = [max(1, len(re.sub(r"\W", "", a))) for a in alvo]
    total, t, out = sum(pesos), t0, []
    for a, p in zip(alvo, pesos):
        d = (t1 - t0) * p / total
        out.append({"palavra": a, "inicio": round(t, 3), "fim": round(t + d, 3)})
        t += d
    return out


def _teste():
    o = [{"palavra": "toda", "inicio": 0.0, "fim": 0.3},
         {"palavra": "promesa", "inicio": 0.3, "fim": 0.8},
         {"palavra": "vira", "inicio": 0.8, "fim": 1.0}]
    r = aplicar_roteiro(o, "Toda promessa vira")
    assert [x["palavra"] for x in r] == ["Toda", "promessa", "vira"]
    assert [x["inicio"] for x in r] == [0.0, 0.3, 0.8]          # tempos preservados
    r = aplicar_roteiro(o, "Toda promessa vira fita")            # contagem diferente
    assert len(r) == 4 and r[0]["inicio"] == 0.0 and abs(r[-1]["fim"] - 1.0) < 1e-6
    assert all(a["fim"] <= b["inicio"] + 1e-9 for a, b in zip(r, r[1:]))  # sem sobreposição
    print("ok: 2 testes passaram")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio", nargs="?")
    ap.add_argument("--modelo", default="small", help="tiny, base, small (padrão), medium")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--roteiro", help="arquivo .txt com o texto exato da fala")
    ap.add_argument("--teste", action="store_true")
    a = ap.parse_args()
    if a.teste:
        _teste()
        sys.exit(0)
    if not a.audio:
        ap.print_help()
        sys.exit(1)
    palavras = transcrever(a.audio, a.modelo, a.idioma)
    if a.roteiro:
        palavras = aplicar_roteiro(palavras, open(a.roteiro, encoding="utf-8").read())
    print(json.dumps(palavras, ensure_ascii=False, indent=2))
