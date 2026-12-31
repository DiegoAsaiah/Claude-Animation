# -*- coding: utf-8 -*-
"""Gera som/eventos.json do short "Nesse bairro, o medo aparece como sombra".
Cada t vem do indice da palavra em voz/tempos.json (plano -> indice, ver CONTRATO.md).
Uso: python som/eventos.py"""
import json, re
from pathlib import Path
AQUI = Path(__file__).resolve().parent
W = json.loads((AQUI.parent / "voz/tempos.json").read_text(encoding="utf-8-sig"))["palavras"]

def i(n, d=0.0): return W[n]["ini"] + d
def f(n, d=0.0): return W[n]["fim"] + d

EV = [
  # ---- 0 (0.00) praca/rua: moradores com sombras + Tito ----
  (0.0, "whoosh"), (i(2), "plim"), (f(9, .05), "plim"),
  # ---- 10 (4.20) close chao/sombras: sombra normal vira sombra do medo ----
  (i(10, -.25), "whoosh"), (i(19), "sobe"), (f(23, .05), "tensao"),
  # ---- 24 (9.06) Tito pequeno, sombra crescendo ate cobrir a tela ----
  (i(24, -.25), "whoosh"), (i(25, -.05), "sobe"), (i(28), "incha"), (f(30, .05), "plim"),
  # ---- 31 (12.24) leiteiro + sombra-cachorro latindo ----
  (i(31, -.25), "whoosh"), (i(32), "latido"), (i(36), "latido"), (i(39), "latido"),
  (i(41), "latido"), (f(41, .05), "latido"),
  # ---- 42 (16.40) padaria: sombra-monstro cobre a vitrine ----
  (i(42, -.25), "whoosh"), (i(45), "sino"), (f(45, .05), "plim"),
  (i(49), "incha"), (i(55), "sobe"), (f(58, .05), "plim"),
  # ---- 59 (21.90) close Tito contando nos dedos ----
  (i(59, -.25), "whoosh"), (f(61, .03), "pop"), (i(64), "pop"), (i(66), "pop"),
  (i(69, .1), "sobe_curta"), (f(71, .05), "plim"),
  # ---- 72 (26.04) close_tenso Tito: escuro, barulho, sozinho ----
  (i(72, -.25), "whoosh"), (i(73), "tensao"), (i(75), "estouro"), (i(79), "sobe"),
  # ---- 80 (28.70) rua: Tito andando, sombra gigante escurece a rua ----
  (i(80, -.25), "whoosh"), (i(81), "passo"), (i(82), "tensao"), (i(84), "passo"),
  (i(87), "passo"), (i(89), "passo"), (i(91), "passo"), (f(93, .05), "plim"),
  # ---- 94 (34.52) praca: varios moradores com sombras ----
  (i(94, -.25), "whoosh"), (i(97), "aranha"), (f(99, .05), "plim"),
  # ---- 100 (37.08) rua_noite: Dona Neide aparece; Tito surpreso ----
  (i(100, -.25), "whoosh"), (i(102), "interrog"), (i(104), "plim"),
  # ---- 106 (40.82) Neide andando rindo com sacola, SEM sombra ----
  (i(106, -.25), "whoosh"), (i(108), "passo"), (i(110), "passo"),
  (i(112), "risada"), (i(115), "plim"),
  # ---- 118 (44.44) close chao atras da Neide: sem sombra; Tito espia ----
  (i(118, -.25), "whoosh"), (i(121), "interrog"), (f(124, .05), "pop"),
  # ---- 125 (47.12) close Neide rindo; Tito confuso ----
  (i(125, -.25), "whoosh"), (f(125, .05), "risada"), (i(131), "interrog"),
  # ---- 133 (49.70) janela: Tito espiando com caderninho ----
  (i(133, -.25), "whoosh"), (51.66, "lapis"), (i(139), "risada"), (f(141, .05), "pop"),
  # ---- 142 (54.02) close: Neide pega barata com a mao; Tito chocado ----
  (i(142, -.25), "whoosh"), (i(142), "interrog"), (i(142, .25), "inseto"),
  (i(144), "pop"),
  # ---- 148 (56.34) rua_noite com chuva e trovão; Neide dança na chuva ----
  (i(148, -.25), "whoosh"), (i(148), "trovao"), (i(148, .02), "chuva"), (f(152, .05), "plim"),
  # ---- 153 (58.82) close_tenso Neide no escuro feliz ----
  (i(153, -.25), "whoosh"), (i(153), "interrog"), (i(155), "tensao"), (f(157, .05), "plim"),
  # ---- 158 (62.04) close Tito cocando a cabeca "?" ----
  (i(158, -.25), "whoosh"), (i(158), "interrog"), (f(162, .05), "torto"),
  (f(167, .05), "interrog"),
  # ---- 168 (65.00) porta: Tito bate (bati 67.10), Neide abre sorrindo; pergunta ----
  (i(168, -.25), "whoosh"), (i(171), "sobe_curta"), (i(172), "batida"),
  (i(176), "plim"), (i(178, -.15), "interrog"), (f(186, .02), "interrog"),
  # ---- 187 (72.32) close Neide: "Medo eu tenho, Tito..." ----
  (i(187, -.25), "whoosh"), (i(191), "coracao"), (f(194, .05), "plim"), (f(201, .05), "plim"),
  # ---- 202 (77.94) sala_neide: lareira, foto; camera sobe ate a foto (79.94) ----
  (i(202, -.25), "whoosh"), (i(204), "passo"), (i(208, -.1), "whoosh"),
  (i(211), "plim"), (f(214, .05), "coracao"), (i(217, .05), "plim"),
  # ---- 221 (85.22) close na lareira/foto + sombrinha pequena ----
  (i(221, -.25), "whoosh"), (i(221), "plim"), (i(226), "sobe_curta"),
  (i(227), "plim"), (i(230), "pop"), (f(232, .05), "plim"),
  (i(235), "coracao"), (i(236), "plim"),
  # ---- 239 (91.02) close Tito entendendo; Neide olha a foto com carinho ----
  (i(239, -.25), "whoosh"), (i(241), "plim"), (i(243), "coracao"),
  (i(248), "coracao"), (f(250, .05), "plim"),
  # ---- 251 (95.44) sala_neide: os dois lado a lado, sombra gigante + sombrinha ----
  (i(251, -.25), "whoosh"), (i(253), "sobe"), (i(257), "coracao"),
  (i(259), "plim"), (i(263), "coracao"),
  # ---- 265 (100.26) close Tito grita: "tenho medo de ficar sozinho!" ----
  (i(265, -.25), "whoosh"), (i(265), "tensao"),
  (i(274), "tensao"), (i(277), "estouro"),
  # ---- 278 (104.76) sombra do Tito cresce (106.4-109.2) e cobre a sala ----
  (i(278, -.25), "whoosh"), (i(278, .05), "sobe"), (i(283), "tensao"),
  (i(286), "incha"), (f(289), "estouro"),
  # ---- 290 (109.52) Neide abraca Tito; coracao ----
  (i(290, -.25), "whoosh"), (i(293), "plim"), (i(298), "interrog"),
  (i(301), "abraco"), (f(303, .05), "coracao"),
  # ---- 304 (114.08) chao/sala: sombra da Neide encosta na dele ----
  (i(304, -.25), "whoosh"), (i(307), "plim"),
  # ---- 310 (116.06) as duas sombras encolhem (116.4-117.9) e viram uma so ----
  (i(310, -.25), "whoosh"), (i(312), "encolhe"), (i(313), "encolhe"),
  (i(314, .5), "plim"), (i(318), "coracao"), (i(319), "plim"), (f(323, .05), "plim"),
  # ---- 324 (121.70) cozinha: gato derruba panela; "Barulho!" (124.90) ----
  (i(324, -.25), "whoosh"), (i(327), "miau"), (i(329, -1.17), "arrasta"),
  (i(325), "pata"), (i(327), "pata"), (i(328), "pata"), (i(330), "queda"),
  (i(334), "susto"), (i(334), "panela"),
  # ---- 335 (125.98) sombra do Tito volta gigante num segundo ----
  (i(335, -.25), "whoosh"), (i(337), "sobe"), (i(339), "tensao"), (i(341), "estouro"),
  # ---- 342 (128.36) Neide rindo: "É só o gato, Tito." ----
  (i(342, -.25), "whoosh"), (i(344), "risada"), (i(347), "risada"),
  (i(351), "miau"), (f(352, .05), "plim"),
  # ---- 353 (132.26) rua_noite: Tito e Neide juntos, sombra unida pequena ----
  (i(353, -.25), "whoosh"), (f(357, .03), "plim"), (f(362, .05), "pop"),
  (i(366), "coracao"), (i(370), "encolhe"),
  # ---- 371 (139.86) close Tito olhando a camera: pergunta A ou B ----
  (i(371, -.25), "whoosh"), (i(371), "interrog"), (i(376), "interrog"),
  (i(378), "interrog"), (i(380), "encolhe"), (f(382, .05), "interrog"),
  # ---- 383 (144.24) final: "A SOZINHO" / "B COM ALGUEM"; plim ----
  (i(383, -.25), "whoosh"), (i(385), "plim"), (i(387), "plim"), (146.40, "coracao"),
]
# acoes e respiros da montagem nova
EV += [(i(178, -.05), "range"), (i(314), "junta"), (i(15), "pop"), (i(183), "coracao")]
# um toque bem leve em cada corte seco de js/cena.js (const cortes), se nao houver outro SFX colado
cena = (AQUI.parent / "js/cena.js").read_text(encoding="utf-8")
bloco = cena.split("const cortes = {")[1].split("const marcas")[0]
for k in map(int, re.findall(r"^  (\d+):", bloco, re.M)):
    t = i(k, -.12)
    if not any(abs(t - x) < .3 for x, _ in EV):
        EV.append((t, "corte"))
# viradas: nenhum SFX dentro da pausa antes da frase (mesmos instantes de VIRADAS em mix.py)
for tv in (i(19), 38.5, i(191), i(233), i(270)):
    EV = [(t, k) for t, k in EV if not tv - .6 < t < tv - .02]
EV += [(38.52, "interrog"), (i(266), "pop"), (102.16, "coracao")]
EV.sort(key=lambda e: (e[0], e[1]))
(AQUI / "eventos.json").write_text("[\n" + ",\n".join(
    f' {{"t":{round(t, 2)},"tipo":"{k}"}}' for t, k in EV) + "\n]\n", encoding="utf-8")
print(len(EV), "eventos")
