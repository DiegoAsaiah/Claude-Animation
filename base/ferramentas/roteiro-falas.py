#!/usr/bin/env python3
"""Valida e converte um roteiro JSON por falas: legenda usa `text`, TTS e alinhamento usam `say`.

Ideia vinda de haiderfarooq3/toon-pov (voice/script.json e examples/gold-rush/story.js, MIT).
Código escrito do zero para o repositório.

Formato do roteiro:
  {"lead": 0.25, "tail": 1.2,
   "falas": [{"id": "gancho", "text": "Em 1848 ...", "say": "Em mil oitocentos e quarenta e oito ...",
              "after": 0.3, "split": ["Em 1848", "..."]}]}
  (também aceita a chave "lines" no lugar de "falas")
  - id     obrigatório, único, [a-z0-9_-]
  - text   obrigatório: o que aparece na legenda (pode ter dígitos)
  - say    opcional: forma falada para o TTS (sem dígitos); se faltar, usa text (erro se text tiver dígitos)
  - after  opcional: pausa em s depois da fala (0 a 2, padrão 0.25)
  - split  opcional: blocos de legenda; juntos devem dar exatamente o text

Saídas (--saida pasta): tts.txt (falas `say` unidas por linha), mapa.json
  [{id, text, say, after, blocos, palavras_say, palavras_text}] — legenda-blocos usa text/blocos,
  palavras-tempo alinha usando say; os índices palavras_say mapeiam cada palavra falada para a fala.

Uso:
  python3 base/ferramentas/roteiro-falas.py roteiro.json [--saida pasta]
  python3 base/ferramentas/roteiro-falas.py --teste
"""
import argparse
import json
import re
import sys
from pathlib import Path

ID_OK = re.compile(r"^[a-z0-9_-]+$")


def validar(rot):
    erros = []
    falas = rot.get("falas", rot.get("lines"))
    if not isinstance(falas, list) or not falas:
        return ["roteiro sem lista 'falas' (ou 'lines')"], []
    vistos = set()
    saida = []
    for n, f in enumerate(falas, 1):
        onde = f"fala {n}"
        fid = f.get("id")
        if not fid or not isinstance(fid, str) or not ID_OK.match(fid):
            erros.append(f"{onde}: id ausente ou inválido ({fid!r})")
        elif fid in vistos:
            erros.append(f"{onde}: id repetido '{fid}'")
        vistos.add(fid)
        onde = f"fala '{fid}'"
        text = (f.get("text") or "").strip()
        if not text:
            erros.append(f"{onde}: text vazio")
        say = (f.get("say") or "").strip() or text
        if re.search(r"\d", say):
            erros.append(f"{onde}: say tem dígitos ('{say}') — escreva por extenso para o TTS")
        after = f.get("after", 0.25)
        if not isinstance(after, (int, float)) or not 0 <= after <= 2:
            erros.append(f"{onde}: after fora de 0-2 s ({after!r})")
            after = 0.25
        blocos = f.get("split") or [text]
        if " ".join(b.strip() for b in blocos) != " ".join(text.split()):
            erros.append(f"{onde}: split não reconstrói o text")
        extras = set(f) - {"id", "text", "say", "after", "split"}
        if extras:
            erros.append(f"{onde}: campos desconhecidos {sorted(extras)}")
        saida.append({"id": fid, "text": text, "say": say, "after": float(after), "blocos": blocos})
    return erros, saida


def converter(rot):
    erros, falas = validar(rot)
    if erros:
        return erros, None, None
    tts = "\n".join(f["say"] for f in falas) + "\n"
    i = 0
    for f in falas:
        ps = f["say"].split()
        f["palavras_say"] = [i, i + len(ps)]  # intervalo [ini, fim) no fluxo de palavras do TTS
        f["palavras_text"] = len(f["text"].split())
        i += len(ps)
    return [], tts, {"lead": rot.get("lead", 0.25), "tail": rot.get("tail", 1.2), "falas": falas}


def legenda_por_fala(mapa, palavras):
    """Com as palavras alinhadas (ditas, {palavra,inicio,fim}), devolve [{id, text, blocos, inicio, fim}]."""
    out = []
    for f in mapa["falas"]:
        a, b = f["palavras_say"]
        trecho = palavras[a:b]
        if not trecho:
            continue
        out.append({"id": f["id"], "text": f["text"], "blocos": f["blocos"],
                    "inicio": trecho[0]["inicio"], "fim": trecho[-1]["fim"]})
    return out


def _teste():
    bom = {"lead": 0.25, "falas": [
        {"id": "gancho", "text": "Em 1848 acharam ouro.", "say": "Em mil oitocentos e quarenta e oito acharam ouro.",
         "after": 0.3, "split": ["Em 1848", "acharam ouro."]},
        {"id": "fim", "text": "E você foi junto."},
    ]}
    erros, tts, mapa = converter(bom)
    assert not erros, erros
    assert tts.splitlines()[0].startswith("Em mil oitocentos")
    assert mapa["falas"][0]["palavras_say"] == [0, 9]
    assert mapa["falas"][1]["palavras_say"] == [9, 13] and mapa["falas"][1]["after"] == 0.25
    pal = [{"palavra": w, "inicio": k * 0.3, "fim": k * 0.3 + 0.25} for k, w in enumerate(tts.split())]
    leg = legenda_por_fala(mapa, pal)
    assert leg[0]["text"] == "Em 1848 acharam ouro." and leg[0]["fim"] == pal[8]["fim"]
    assert leg[1]["inicio"] == pal[9]["inicio"]
    # aceita "lines" (formato da origem)
    assert not converter({"lines": [{"id": "a", "text": "oi"}]})[0]
    ruins = {"falas": [
        {"id": "x", "text": "300 pessoas"},                       # dígito sem say
        {"id": "x", "text": "ok", "after": 5},                    # id repetido + after
        {"id": "Ruim!", "text": "a b", "split": ["a", "c"]},       # id inválido + split
        {"id": "y", "text": "", "cor": 1},                        # text vazio + campo extra
    ]}
    e = validar(ruins)[0]
    for trecho in ["dígitos", "id repetido", "after fora", "id ausente ou inválido", "split não", "text vazio",
                   "campos desconhecidos"]:
        assert any(trecho in x for x in e), (trecho, e)
    assert validar({})[0]
    print("ok: testes de roteiro-falas.py passaram")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro", nargs="?")
    ap.add_argument("--saida", help="pasta para tts.txt e mapa.json (padrão: ao lado do roteiro)")
    ap.add_argument("--teste", action="store_true")
    a = ap.parse_args()
    if a.teste:
        _teste()
        sys.exit(0)
    if not a.roteiro:
        ap.print_help()
        sys.exit(2)
    rot = json.loads(Path(a.roteiro).read_text(encoding="utf-8"))
    erros, tts, mapa = converter(rot)
    if erros:
        for x in erros:
            print("ERRO:", x)
        sys.exit(1)
    pasta = Path(a.saida) if a.saida else Path(a.roteiro).parent
    pasta.mkdir(parents=True, exist_ok=True)
    (pasta / "tts.txt").write_text(tts, encoding="utf-8")
    (pasta / "mapa.json").write_text(json.dumps(mapa, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"ok: {len(mapa['falas'])} falas -> {pasta}/tts.txt e mapa.json")
