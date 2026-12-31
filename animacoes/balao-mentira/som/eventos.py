# -*- coding: utf-8 -*-
"""Gera som/eventos.json: cada t vem do indice da palavra (voz/tempos.json). Uso: python som/eventos.py"""
import json
from pathlib import Path
AQUI = Path(__file__).resolve().parent
W = json.loads((AQUI.parent / "voz/tempos.json").read_text(encoding="utf-8-sig"))["palavras"]

def i(n, d=0.0): return W[n]["ini"] + d
def f(n, d=0.0): return W[n]["fim"] + d

EV = [
  (0.0,"whoosh"), (i(6),"incha"), (f(9),"plim"),
  (i(10,-.25),"whoosh"), (f(11),"incha"), (f(13,.05),"pop"),
  (i(14,-.25),"whoosh"), (i(17),"sobe"), (f(19,.08),"plim"),
  (i(20,-.2),"whoosh"), (f(23,.1),"interrog"),
  (i(24,-.25),"whoosh"), (i(34),"crash"),
  (i(37,-.25),"whoosh"), (f(38,.02),"incha"), (f(41,.03),"pop"),          # balao 1
  (i(42,-.2),"whoosh"), (f(47,.05),"risco"), (f(47,.4),"interrog"),
  (f(53,.03),"plim"), (f(57,.03),"tensao"), (f(60,.05),"coracao"),
  (i(61,-.25),"whoosh"), (f(63,.03),"coracao"), (f(66,.05),"range"),
  (f(70,.05),"whoosh"), (i(72,.05),"passo"), (f(74,.02),"passo"), (i(77),"passo"),
  (i(83),"passo"), (f(85,.03),"range"),
  (i(86,-.3),"whoosh"), (f(88,.05),"sino"), (f(97,.02),"incha"), (f(99,.04),"pop"),   # balao 2
  (i(100,-.3),"whoosh"), (f(106,.02),"incha"), (f(107,.04),"pop"),       # balao 3
  (i(108,-.25),"whoosh"), (f(116,.02),"incha"), (f(117,.04),"pop"),      # balao 4
  (i(119),"sobe"), (f(123,.05),"decola"),
  (i(126),"vento"), (f(133,.05),"whoosh"), (i(136),"plim"), (f(141,.05),"vento"),
  (i(146),"interrog"), (i(151,-.15),"queda"),
  (f(151,.02),"passo"), (i(155),"passo"), (i(157),"passo"), (f(159,.02),"passo"), (f(160,.05),"passo"),
  (i(162),"passo"), (f(164,.03),"coracao"), (f(168,.05),"coracao"),
  (i(172,.1),"sobe_curta"),
  (f(175,.03),"estouro"), (f(177,.04),"estouro"), (f(181,.04),"estouro"),
  (f(181,.2),"queda"), (f(187,.06),"estouro"), (f(187,.12),"baque"),
  (f(191,.02),"range"), (f(193,.02),"incha"), (f(193,.34),"pop"),        # balao da mae
  (f(197,.05),"range"), (i(202),"racha"),
  (i(205,-.3),"whoosh"), (f(207,.05),"plim"), (i(208,-.4),"sobe"), (i(212),"range"),
  (f(218,.03),"revela"), (i(221,-.35),"whoosh"), (f(227,.08),"coracao"),
  (f(236,.04),"coracao"), (f(236,.45),"pano"),
  (f(241,.04),"arrebenta"), (f(241,.24),"arrebenta"), (f(241,.48),"botasolta"),
  (i(242,-.12),"whoosh"), (i(246),"caco"), (i(248,-.17),"caco"), (f(250,.03),"caco"),
  (f(252,.07),"torto"), (f(257,.05),"risada"),
  (f(259,.05),"plim"), (f(259,.35),"whoosh"), (f(268,.04),"miau"),
  (i(271),"incha"), (f(274,.03),"pop"),
  (i(275,-.25),"whoosh"), (i(279),"interrog"), (f(283,.1),"miau"), (f(283,.8),"plim"),
]
EV.sort()
(AQUI / "eventos.json").write_text("[\n" + ",\n".join(
    f' {{"t":{round(t,2)},"tipo":"{k}"}}' for t, k in EV) + "\n]\n", encoding="utf-8")
print(len(EV), "eventos")
