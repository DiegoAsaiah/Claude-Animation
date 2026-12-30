#!/usr/bin/env python3
"""Agrupa palavras com tempo em blocos de legenda (2-3 palavras), sem palavra solta no fim.

Regras (base/animacao-2d/CHECKLIST-2D.md, item 12 + ideia de quebra do artemnovitckii/claude-animation-skills, MIT):
  - no máximo MAX_PALAVRAS por bloco (padrão 3) e MAX_CHARS caracteres (padrão 22);
  - nunca terminar um bloco em artigo/preposição/conjunção ("a", "de", "o", "que"...):
    essa palavra vai para o começo do bloco seguinte;
  - quebra depois de pontuação final (. ! ? , ; :) e em pausas longas da fala;
  - nunca separar (hypit captions.md): negação + palavra seguinte ("não vai", "nunca mais"),
    número/numeral por extenso + unidade ("3 reais", "dois anos") e nome próprio composto
    (maiúsculas seguidas: "João Pedro");
  - cada bloco fica na tela até o próximo se o intervalo for < 0,5 s (artemnovitckii main.js),
    para a legenda não piscar.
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


NEGACOES = {"não", "nem", "nunca", "jamais", "nenhum", "nenhuma", "ninguém", "nada", "tampouco"}
NUMERAIS = {
    "um", "uma", "dois", "duas", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez",
    "onze", "doze", "treze", "quatorze", "catorze", "quinze", "dezesseis", "dezessete", "dezoito",
    "dezenove", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta",
    "noventa", "cem", "cento", "duzentos", "trezentos", "quinhentos", "mil", "milhão", "milhões",
    "meio", "meia",
}
SEGURA_ATE = 0.5  # se o próximo bloco começa em menos que isso, o atual fica até ele


def _limpa(p):
    return p.lower().strip(".,;:!?…\"'()-—")


def _termina_frase(p):
    return p.rstrip().endswith(FIM_DE_FRASE)


def _numero(p):
    q = _limpa(p)
    return q in NUMERAIS or any(c.isdigit() for c in q)


def _preso(a, b):
    """True se a palavra a não pode ser separada da palavra b (vem logo depois)."""
    if _termina_frase(a):
        return False
    la, lb = _limpa(a), _limpa(b)
    if la in NEGACOES:
        return True
    if _numero(a) and lb not in SOLTAS:  # "3 reais" sim; "sete da" não (unidade é substantivo)
        return True
    ca, cb = a.strip("\"'(—-"), b.strip("\"'(—-")
    gritado = len(ca) > 1 and ca.isupper()  # "EU SOU UM ELEFANTE" é grito, não nome
    return bool(ca[:1].isupper() and cb[:1].isupper() and la not in SOLTAS and not gritado)


def _chars(grupo):
    return len(" ".join(w["palavra"] for w in grupo))


def agrupar(palavras, max_palavras=MAX_PALAVRAS, max_chars=MAX_CHARS, pausa=PAUSA_LONGA, segura=SEGURA_ATE):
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
            abre_fala = w["palavra"][:1] in "\"'“‘—"  # citação começa bloco novo
            if not cabe or pausou or abre_fala or _termina_frase(atual[-1]["palavra"]):
                # Não deixar palavra solta no fim: ela passa para o bloco seguinte.
                # Idem para negação, número+unidade e nome composto.
                carga = []
                # Limite: o que passa adiante + a palavra nova cabem num bloco (evita efeito dominó).
                while len(atual) > 1 and not pausou and not _termina_frase(atual[-1]["palavra"]) \
                        and len(carga) + 2 <= max_palavras:
                    seguinte = (carga[0] if carga else w)["palavra"]
                    ultima = atual[-1]["palavra"]
                    if _limpa(ultima) in SOLTAS or _preso(ultima, seguinte):
                        carga.insert(0, atual.pop())
                    else:
                        break
                fechar(atual)
                atual = carga
        atual.append(w)
    fechar(atual)
    for b, prox in zip(blocos, blocos[1:]):
        if 0 <= prox["inicio"] - b["fim"] < segura:
            b["fim"] = prox["inicio"]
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
    def junto(blocos, a, b):
        for x in blocos:
            ps = [w["palavra"] for w in x["palavras"]]
            if a in ps:
                i = ps.index(a)
                return i + 1 < len(ps) and ps[i + 1] == b
        return False

    # 6) Negação fica com a palavra seguinte.
    b = agrupar(mk("ele disse que nunca mais volta"))
    assert junto(b, "nunca", "mais"), b
    b = agrupar(mk("ela olhou e não respondeu nada"))
    assert junto(b, "não", "respondeu"), b
    # 7) Número (dígito ou por extenso) fica com a unidade.
    b = agrupar(mk("paguei caro por 3 reais"))
    assert junto(b, "3", "reais"), b
    b = agrupar(mk("ficou esperando lá dois anos"))
    assert junto(b, "dois", "anos"), b
    # 8) Nome próprio composto não se separa.
    b = agrupar(mk("quem ganhou foi João Pedro"))
    assert junto(b, "João", "Pedro"), b
    # 9) Bloco fica na tela até o próximo se o intervalo for < 0,5 s; senão mantém o fim.
    p = mk("tive pressa.") + [{"palavra": "demais", "inicio": 0.94, "fim": 1.2},
                             {"palavra": "agora", "inicio": 3.0, "fim": 3.3}]
    b = agrupar(p)
    assert b[0]["fim"] == b[1]["inicio"] == 0.94, b
    assert b[1]["fim"] == 1.2, b
    # 10) Grito em maiúsculas não vira "nome composto" nem gera bloco de 1 palavra em série.
    b = agrupar(mk("e gritou EU SOU UM ELEFANTE ROSA E A REPRESA VAI"))
    assert sum(len(x["palavras"]) == 1 for x in b) <= 1, b
    # 11) Citação começa bloco novo.
    b = agrupar(mk("mentisse dizendo 'Está tudo ótimo!'"))
    assert b[1]["palavras"][0]["palavra"] == "'Está", b
    print("ok: 11 testes passaram")


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--teste":
        _teste()
    elif len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8") as f:
            print(json.dumps(agrupar(json.load(f)), ensure_ascii=False, indent=2))
    else:
        print(__doc__)
        sys.exit(1)
