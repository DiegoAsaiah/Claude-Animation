# -*- coding: utf-8 -*-
"""Gera som/eventos.json: cada t vem do indice da palavra (voz/tempos.json). Uso: python som/eventos.py"""
import json
from pathlib import Path
AQUI = Path(__file__).resolve().parent
W = json.loads((AQUI.parent / "voz/tempos.json").read_text(encoding="utf-8-sig"))["palavras"]

def i(n, d=0.0): return W[n]["ini"] + d
def f(n, d=0.0): return W[n]["fim"] + d

EV = [
  (0.0,"pedra"), (0.08,"crack"), (i(2),"incha"), (i(5),"pedra"), (i(5,.12),"crack"), (f(8,.02),"crack"),
  (i(12),"range"), (i(15),"pedra"), (i(18,.2),"baque"),
  (i(19,-.25),"whoosh"), (i(21),"arrasta"), (i(23),"baque"),
  (i(24,-.15),"whoosh"), (i(27),"crack"), (i(28),"crack"), (i(28,.1),"crash"), (f(29,.15),"baque"),
  (i(30,-.25),"whoosh"), (i(34),"passo"), (i(36),"revela"), (i(39),"sino"), (i(44),"pedra"), (f(44,.25),"interrog"),
  (i(45,.1),"whoosh"), (i(47),"arremesso"), (f(49),"respingo"), (i(51,-.2),"volta"), (f(51,.05),"baque"),
  (i(52),"moita"), (f(52,.05),"moita"), (i(53,-.2),"volta"), (f(53,.05),"torto"),
  (i(54),"arremesso"), (i(56),"latido"), (i(57),"latido"), (i(57,.35),"latido"),
  (i(60,.1),"whoosh"), (i(65),"sino"), (i(67),"coracao"), (i(69),"xicara"), (i(70),"xicara"), (f(70,.15),"vapor"),
  (i(71,-.15),"lembra"), (i(73),"coracao"), (i(76),"plim"), (i(81),"xicara"),
  (i(82,-.2),"whoosh"), (i(86),"coracao"), (i(89),"pedra"), (i(90),"incha"), (i(92),"crack"),
  (i(94),"crack"), (i(95),"crash"), (f(96,.1),"pedra"),
  (i(99),"interrog"), (i(101),"range"), (i(103),"range"),
  # silencio curto antes do grito, depois sobe junto
  (f(108,-.15),"sobe_curta"), (f(113,.05),"pano"),
  (i(115),"coracao"), (i(116),"baque"), (i(117),"range"), (i(117,.4),"revela"),
  (i(119,-.15),"whoosh"), (i(121),"xicara"), (i(121,.4),"vapor"), (i(125),"transforma"), (f(128,.1),"plim"),
  (i(129),"xicara"), (f(131,.1),"coracao"), (i(132),"plim"), (f(133,.1),"xicara"),
  (i(134,-.2),"whoosh"), (i(139),"interrog"), (f(143,.03),"pop"),
]
EV.sort()
(AQUI / "eventos.json").write_text("[\n" + ",\n".join(
    f' {{"t":{round(t,2)},"tipo":"{k}"}}' for t, k in EV) + "\n]\n", encoding="utf-8")
print(len(EV), "eventos, maior intervalo", round(max(b[0]-a[0] for a, b in zip(EV, EV[1:])), 2))
