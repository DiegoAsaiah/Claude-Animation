#!/usr/bin/env python3
"""Agrupa palavras com tempo em blocos de legenda (2-3 palavras), sem palavra solta no fim.

Regras (base/animacao-2d/CHECKLIST-2D.md, item 12 + ideia de quebra do artemnovitckii/claude-animation-skills, MIT):
  - no máximo MAX_PALAVRAS por bloco (padrão 3) e MAX_CHARS caracteres (padrão 22);
  - nunca terminar um bloco em artigo/preposição/conjunção ("a", "de", "o", "que"...):
    essa palavra vai para o começo do bloco seguinte;
  - quebra depois de pontuação final (. ! ? , ; :) e em pausas longas da fala;
  - a palavra ativa de cada instante é a que recebe o destaque amarelo (#FFD60A) no render.

Entrada (JSON): lista de {"palavra": "...", "inicio": 0.0, "fim": 0.4}  (segundos)
Saída (JSON):   lista de {"inicio", "fim", "palavras": [{"palavra","inicio","fim"}]}

Uso:
  python3 base/ferramentas/legenda-blocos.py palavras.json > blocos.json
  python3 base/ferramentas/legenda-blocos.py --teste
"""
import json
import sys

MAX_PALAVRAS = 3
MAX_CHARS = 22
PAUSA_LONGA = 0.35  # segundos entre palavras que força quebra
FIM_DE_FRASE = (".", "!", "?", ",", ";", ":", "…")

# Palavras que não podem ficar sozinhas no fim de um bloco (português).
SOLTAS = {
    "a", "o", "as", "os", "um", "uma", "uns", "umas",
    "de", "da", "do", "das", "dos", "em", "na", "no", "nas", "nos",
    "por", "pra", "para", "com", "sem", "sob", "ao", "aos", "à", "às",
    "e", "ou", "mas", "que", "se", "eu", "me", "te", "lhe", "seu", "sua", "meu", "minha",
}


def _limpa(p):
    return p.lower().strip(".,;:!?…\"'()-—")


def _termina_frase(p):
    return p.rstrip().endswith(FIM_DE_FRASE)


def _chars(grupo):
    return len(" ".join(w["palavra"] for w in grupo))


def agrupar(palavras, max_palavras=MAX_PALAVRAS, max_chars=MAX_CHARS, pausa=PAUSA_LONGA):
    blocos, atual = [], []

    def fechar(grupo):
        if grupo:
            blocos.append({
                "inicio": grupo[0]["inicio"],
                "fim": grupo[-1]["fim"],
                "palavras": list(grupo),
            })

    for i, w in enumerate(palavras):
        if atual:
            cabe = len(atual) < max_palavras and _chars(atual + [w]) <= max_chars
            pausou = w["inicio"] - atual[-1]["fim"] >= pausa
            if not cabe or pausou or _termina_frase(atual[-1]["palavra"]):
                # Não deixar palavra solta no fim: ela passa para o bloco seguinte.
                carga = []
                while len(atual) > 1 and _limpa(atual[-1]["palavra"]) in SOLTAS \
                        and not _termina_frase(atual[-1]["palavra"]) and not pausou:
                    carga.insert(0, atual.pop())
                fechar(atual)
                atual = carga
        atual.append(w)
    fechar(atual)
    return blocos


def _teste():
    def mk(frase):
        t, out = 0.0, []
        for p in frase.split():
            out.append({"palavra": p, "inicio": round(t, 2), "fim": round(t + 0.3, 2)})
            t += 0.32
        return out

    # 1) Máximo 3 palavras por bloco.
    b = agrupar(mk("toda promessa vira fita nesta cidade"))
    assert all(len(x["palavras"]) <= 3 for x in b), b
    # 2) Nenhum bloco termina em palavra solta.
    b = agrupar(mk("eu fiquei pra apresentação que ninguém viu de verdade"))
    for x in b:
        ultima = _limpa(x["palavras"][-1]["palavra"])
        assert ultima not in SOLTAS or len(x["palavras"]) == 1, (ultima, b)
    # 3) Quebra depois de pontuação final.
    b = agrupar(mk("A segunda apertou. A última lâmpada acendeu"))
    assert b[0]["palavras"][-1]["palavra"] == "apertou.", b
    # 4) Pausa longa quebra o bloco.
    p = mk("tive pressa") + [{"palavra": "demais", "inicio": 2.0, "fim": 2.3}]
    b = agrupar(p)
    assert len(b) == 2 and b[1]["palavras"][0]["palavra"] == "demais", b
    # 5) Não perde nem repete palavra e mantém a ordem.
    frase = "levei o regador e a vermelha continuou na praça"
    b = agrupar(mk(frase))
    assert " ".join(w["palavra"] for x in b for w in x["palavras"]) == frase
    print("ok: 5 testes passaram")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--teste":
        _teste()
    elif len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8") as f:
            print(json.dumps(agrupar(json.load(f)), ensure_ascii=False, indent=2))
    else:
        print(__doc__)
        sys.exit(1)
