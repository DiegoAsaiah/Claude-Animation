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
modelo ouviu (os tempos continuam os do áudio, alinhados palavra a palavra). Assim a legenda sai
com a grafia certa (nomes como "Téo", "senão", "alto-falante").

Testado em 30/12/2026 com voz Puck real (shorts/veridiana/voz/narracao_72s.mp3, 72 s, CPU):
modelo small levou ~26 s, erro ~7% das palavras contra o roteiro (só "Téo"->"Thel", junções
"senão"/"alto-falante"/"meia-verdade" e "das"->"da"); com --roteiro a grafia fica 100% certa.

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


def _chave(p):
    return re.sub(r"[^\w]", "", p.lower())


def _espalhar(palavras, t0, t1):
    """Distribui palavras no intervalo [t0, t1] proporcional ao tamanho de cada uma."""
    pesos = [max(1, len(_chave(a))) for a in palavras]
    total, t, out = sum(pesos), t0, []
    for a, p in zip(palavras, pesos):
        d = (t1 - t0) * p / total
        out.append({"palavra": a, "inicio": round(t, 3), "fim": round(t + d, 3)})
        t += d
    return out


def aplicar_roteiro(ouvidas, texto):
    """Troca a grafia ouvida pela do roteiro, mantendo os tempos do áudio.

    Alinha palavra a palavra (difflib, sem acento de pontuação/maiúscula). Trecho igual ou de
    mesmo tamanho: troca direta. Trecho diferente (ex.: roteiro "senão", modelo "se não"):
    as palavras do roteiro dividem só o tempo daquele trecho. Pontuação solta (" , ") gruda na
    palavra anterior.
    """
    import difflib
    alvo = []
    for a in texto.split():
        if not _chave(a) and alvo:
            alvo[-1] += a
        elif _chave(a):
            alvo.append(a)
    if not ouvidas or not alvo:
        return ouvidas
    sm = difflib.SequenceMatcher(None, [_chave(a) for a in alvo],
                                 [_chave(o["palavra"]) for o in ouvidas], autojunk=False)
    out = []
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        a, o = alvo[i1:i2], ouvidas[j1:j2]
        if not a:
            continue  # palavra ouvida que não está no roteiro: descarta
        if len(a) == len(o):
            out += [{"palavra": x, "inicio": y["inicio"], "fim": y["fim"]} for x, y in zip(a, o)]
        elif o:
            out += _espalhar(a, o[0]["inicio"], o[-1]["fim"])
        else:  # roteiro tem palavra que o modelo não ouviu: entre a anterior e a próxima
            t0 = out[-1]["fim"] if out else ouvidas[0]["inicio"]
            t1 = ouvidas[j1]["inicio"] if j1 < len(ouvidas) else t0
            out += _espalhar(a, t0, max(t0, t1))
    return out


def _teste():
    o = [{"palavra": "toda", "inicio": 0.0, "fim": 0.3},
         {"palavra": "promesa", "inicio": 0.3, "fim": 0.8},
         {"palavra": "vira", "inicio": 0.8, "fim": 1.0}]
    r = aplicar_roteiro(o, "Toda promessa vira")
    assert [x["palavra"] for x in r] == ["Toda", "promessa", "vira"]
    assert [x["inicio"] for x in r] == [0.0, 0.3, 0.8]          # tempos preservados
    r = aplicar_roteiro(o, "Toda promessa vira fita")            # roteiro com palavra a mais
    assert len(r) == 4 and r[0]["inicio"] == 0.0 and r[2]["inicio"] == 0.8
    assert all(a["fim"] <= b["inicio"] + 1e-9 for a, b in zip(r, r[1:]))  # sem sobreposição
    # 3) Modelo separa palavra ("se não" x "senão"): só aquele trecho é redistribuído.
    o2 = [{"palavra": "se", "inicio": 0.0, "fim": 0.2}, {"palavra": "não", "inicio": 0.2, "fim": 0.5},
          {"palavra": "vira", "inicio": 0.6, "fim": 0.9}, {"palavra": "estátua", "inicio": 1.0, "fim": 1.5}]
    r = aplicar_roteiro(o2, "senão vira estátua")
    assert [x["palavra"] for x in r] == ["senão", "vira", "estátua"], r
    assert r[0]["inicio"] == 0.0 and r[0]["fim"] == 0.5 and r[2]["inicio"] == 1.0, r
    # 4) Pontuação solta gruda na palavra anterior.
    r = aplicar_roteiro(o2[2:], "vira estátua ,")
    assert [x["palavra"] for x in r] == ["vira", "estátua,"], r
    print("ok: 4 testes passaram")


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
