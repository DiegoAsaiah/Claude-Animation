# REVISÃO · sono · rodada 6 (edições do Asaiah no Estúdio de edição, sem som)

**Veredito rodada 6: APROVADO fora de 19–35 s; 19–35 s PENDENTE (ele está reanimando o copo agora).** Detectores antes/depois: provas/r6_detectores.txt.

## Rodada 6 (26/12, edicoes.json = banco de 22:17 + correções; banco atualizado com ifVersion)
Antes: colisão 16 achados (0 sem edição), velocidade 9 (3 aceitos). Depois: velocidade só os 3 aceitos (7,00–7,77 · 55,10–55,77 · 57,33–58,00) + 22,43 (trecho do copo, pendente); colisão 7, todos explicados ou no trecho pendente.
1. **5,3–10,9 · grave · objeto** — corpo inteiro dentro do colchão (13,7 cm). Causa: ids dos objetos mudaram +1 depois dos dentes (e25ea04); a chave dele "Lençol" (s1451) virou o Colchão subindo 45 cm; "Mesa" (s1445) virou a Luminária (pulo de 2,2 m no loop). Correção: ids das chaves antigas trocados (s1451→s1452, s1445→s1446) no json e no banco (0 s e 5,58 s). Prova: provas/r6_1_antes|depois (6,0–6,6 s). **Conferido: depois = lençol azul por cima da cama, corpo deitado em cima.** Pendente: chave 19,93 ainda tem s1445 no banco (ele mexeu nela durante a revisão).
2. **6,67 · leve · cotovelo E** parada brusca 39 m/s². Chave 6,20 → 6,05. provas/r6_2_*. Conferido: mesma pose, 0 achado.
3. **9,23 · média · braço E (espreguiçar)** 2,53 m/s, cotovelo travando. Chave 8,56 → 8,35 e mão para frente 10 cm no braço erguido (mL.z 0,12→0,22 em 9,80/9,87). provas/r6_3_* (15 fps). Conferido: braço sobe igual, sem tranco.
4. **17,53 · leve · cotovelo D** 2,58 m/s. mR.z 17,45: 0,034→0 e 17,63: −0,139→−0,10. provas/r6_4_*. Conferido.
5. **5,27–7,20 · média · mão/canela D** dentro do lençol/colchão (até 5,4 cm). mR.z +8 cm em 5,58 e 7,17 (corpo deitado: z = para cima); canR.x 5,03: 0,086→0. provas/r6_8_* (6,4–7,2). Conferido: mão apoiada, não flutua.
6. **55,47–56,0 · leve · mãos** D dentro do lençol, E dentro do peito. antR.x 55,08: 0,77→0,55; mL.z 55,80: 0,11→0,14. provas/r6_7_*. Conferido: mãos no peito iguais.
7. **64,30 · média · loop** pose pulava (5,1 m/s): a chave de 0 s não existia no fim. Chave nova 63,90 = cópia da de 0 s. provas/r6_9_* (63,6–64,3). Conferido: o último quadro casa com o primeiro.
## Explicados (sem correção)
- 25,6–26,9 "mão no celular" folga 20 cm: ele trocou a ação (dedo na têmpora no "freio do cérebro"); a regra de contato é da ação antiga.
- 64,33 mesa: quadro depois do fim do vídeo (o contato é medido pelo tempo sem volta); igual ao quadro 0, coberto pelo contato dos braços na mesa.
## Pendente (trecho que ele está reanimando, 19–35 s)
- 19,0–19,2 erra o copo (mão a 3,2 cm a menos dos 5 cm); 22,53–35 mão dentro do copo 2,6–3,7 cm; 22,43 mão com tranco. Correções testadas (copo 2,7 cm para longe da palma; mão −4 cm) zeram tudo, mas NÃO aplicadas porque ele mudou essas chaves durante a revisão.
- Polegar: o eixo de "Dobrar" mudou (a9e9325); chaves antigas não convertidas. Muda à vista em 19,3 · 20,1 · 22,45 (provas/r6_polegar_19-22.png); quase nada em 10,8 · 23,0 · 55,5 (r6_polegar_outros.png).

---

# REVISÃO · sono · rodada 5 (cena.html, sem som)

**Veredito rodada 5: APROVADO para o Estúdio (imagem; som ainda não revisado)** — nenhum achado aberto. 13 **corrigido com prova**.

## Rodada 5
13. Pálpebra (36,4–38,65): **corrigido com prova** — provas/palp_antes_depois.jpg aberta: 730a2df | HEAD quebrado (olho esquerdo aberto) | corrigido (olho meio fechado igual ao aprovado). Aceito.
- Ganchos do editor e do Blender (ef9ae7c..39ad744) não mudam nada visível: renderizei 730a2df e HEAD (39ad744) com base/captura.mjs a 1 q/s, 540×960, vídeo inteiro (64 quadros, 0–63 s): **0 pixel diferente em todos os 64**.
- checa-colisao no vídeo INTEIRO (0–64,30 s a 15 fps), nas duas versões: **0 achado** em ambas. Não há trava: window.DUR=64,3 é lido e o gancho do Blender (fetch sem arquivo) não atrapalha; com os parâmetros padrão o detector cobre 0–64,30. O "5 s" do animador não se reproduz; provável que tenha passado fim=5 ou lido errado a linha "0 achado(s) em 11 s" (tempo de execução, não trecho). Detector sem bug encontrado. Dica: conferir sempre a 1ª linha "0–64.30 s".
- checa-velocidade nas duas versões: idênticos, os 3 já aceitos (7,00–7,77 cabeça 2,40 · 55,10–55,77 3 juntas 4,00 · 57,33–58,00 cabeça 2,14 m/s).

---
# Rodada 4 (histórico) (cena.html, sem som)

**Veredito rodada 4: APROVADO para o Estúdio (imagem; som ainda não revisado)** — nenhum achado aberto. 11 **corrigido com prova**.
Detectores rodados por mim no vídeo inteiro: checa-colisao 0 · checa-velocidade 3 (7,00–7,77 · 55,10–55,77 · 57,33–58,00, os mesmos já aceitos). Folha 1 q/s (provas/r4_folha_1qps.jpg): nada quebrou, nenhum plano com sobrancelha. Loop último x quadro 0 (provas/r4_loop.jpg): diferença média 0,25/255 (ok).

## Rodada 4
11. Ironia no close JOIA (36,2–39,5): **corrigido com prova** — provas/11_r4_vizinhos.jpg (34 | 36,6 | 40): Tito igual nos 3 planos, sem sobrancelha em nenhum. 11_r4_folha (15 fps 36,2–38,87): olho reduzido entra 36,4–36,65 e sai 38,4–38,65 suave, sem salto; pupila inteira, olho não achata estranho; olhos no mesmo alvo; 36,93 é piscada normal dos dois olhos. Boca torta + cabeça inclinada + olho meio fechado leem como "tô ótimo" irônico. Aceito.

---
# Rodada 3 (histórico)

**Veredito rodada 3: REPROVADO** — 1 achado aberto (11, leve). 10 e 12 **corrigidos com prova**.
Detectores rodados por mim no vídeo inteiro: checa-colisao 0 · checa-velocidade 3 (7,00–7,77 · 55,10–55,77 · 57,33–58,00, os mesmos já aceitos). Folha 1 q/s (provas/r3_folha_1qps.jpg): nada quebrou. Loop 64,27 x 0: diferença média 0,15/255 (ok).

## Rodada 3
10. Legenda x cartão: **corrigido com prova** — provas/10_r3_todos_cartoes.jpg: os 6 cartões (19,9–46,6) no começo/meio/fim; legenda sempre em 1 linha, legível, sem encostar no cartão nem no rosto.
11. Sorriso torto/sobrancelha (close JOIA 36,2–39,5): **reprovado** — sorriso e sobrancelha erguida leem, MAS as sobrancelhas só existem nesse close: no close do microssono (34 s), no FREIO FRACO (26–28 s) e no plano aberto logo depois (40 s) ele não tem sobrancelha. Mudança de visual entre planos ("Ele sempre pega"). Prova: provas/11_r3_vizinhos.jpg (34 | 36,6 | 40 s) e r3_joinha_b9.jpg. Correção: sobrancelha por cima da franja no vídeo TODO (todos os planos, mesma espessura/cor), com expressão neutra fora do joinha; refazer a folha 1 q/s para conferir. Alternativa se ficar estranho nos planos abertos: tirar a sobrancelha e fazer a ironia só com a boca torta + cabeça inclinada + pálpebra meio baixa de um lado. · status r4: **corrigido, aguardando revisor** — sobrancelha por cima da franja REMOVIDA (Tito igual em todos os planos). Ironia só com: boca torta (canto esquerdo da tela mais alto, mCurve .4, mTorto -1), cabeça inclinada ~9° para o lado do canto alto (roll -.12 ×1,3 rad, 35,4–38,9 com easing) e pálpebra do mesmo lado em ~0,6 de 36,4 a 38,65 (entra 36,4–36,65, fica 1,75 s, sai 38,4–38,65, easing sm). Olhos no mesmo alvo. Prova: provas/11_r4_depois (37,5 s, mesma câmera do 11_depois), 11_r4_lado (11_antes | 11_depois r2 | 11_r4_depois), 11_r4_vizinhos (34 | 36,6 | 40 s: nenhum plano com sobrancelha) e 11_r4_folha (15 fps, 36,2–38,87). Detectores do vídeo inteiro: colisão 0; velocidade 3 (os mesmos explicados no LEIA.md).
12. b9 53 s: **corrigido com prova** — provas/r3_joinha_b9.jpg (53,0–55,0): cabeça inteira com folga; de costas 53,0–53,6 lê como "chega na cama", vira 3/4 de frente em 54,0 e senta. Aceito.

---
# Rodada 2 (histórico)

**Veredito rodada 2: REPROVADO** — os 9 achados da rodada 1 estão **corrigidos com prova**; 3 achados novos (0 graves · 1 médio · 2 leves).
Detectores rodados por mim no vídeo inteiro: checa-colisao 0 · checa-velocidade 3 (7,00–7,77 cabeça 2,40 · 55,10–55,77 3 juntas 4,00 · 57,33–58,00 cabeça 2,14). As 3 explicações do LEIA.md **aceitas**: deitado→sentado em 2,0 s com easing (b2/b10) e queda de exausto de costas com antecipação (folha 9_lado lisa, sem salto de pose).
Quadros próprios: 1 fps no vídeo todo (provas/r2_folha_1qps.jpg), cortes do joinha e da torrada (provas/r2_cortes_joinha_torrada.jpg: 36,15 · 36,25 · 37,5 · 40,3 · 40,4 · 41,8 · 41,9), 43/45/55,0/55,6, 720 px nos achados novos.

## Rodada 2 · status dos achados da rodada 1
1. Rosto branco: **corrigido com prova** — 1_lado (25,9 s): pele marrom, sem lavado; 5_lado mostra o mesmo no b6. Folha 1 q/s: pele marrom em b1, b4–b7 e b11.
2. Cabeça cortada b8: **corrigido com prova** — 2_lado (40,3 s): cabeça inteira com folga.
3. Cartões no rosto: **corrigido com prova** — 5_lado (MICROSSONO embaixo), 43/45 s e 36,25 (ELE NÃO ESTÁ) embaixo, rosto livre. (Ver achado novo 10: legenda de 2 linhas encosta no cartão.)
4. Chamada b10: **corrigido com prova** — 4_lado (61,8 s): olhos na lente, corpo 3/4, boca visível; folha 1 q/s 58–62 mostra mudança de expressão.
5. Joinha: **corrigido com prova** — 6_lado (36,5 s): close JOIA, polegar legível. Corte 36,15→36,25 sem salto de olhar (olhos na câmera nos dois).
6. Torrada: **corrigido com prova** — 3_lado (41,0 s) insert com a torrada no chão; continuidade 40,3 (torrada na torradeira) → 40,4 (torrada saltando) → 41,8 chão → 41,9 volta com reação. Lê.
7. Microssono olhos: **corrigido com prova** — 5_lado (32,5 s): pupilas iguais, mesmo alvo; 7_folha_depois esquerda→direita ≥1 s.
8. Cama: **corrigido com prova** — 8_lado (6,5 s) ao comprido, cabeça no travesseiro; 8_folha_depois gira as pernas por cima do colchão (colisão 0); espreguiçar em V (b2_espreguica_folha_depois, folha 1 q/s 10 s).
9. Queda b9: **corrigido com prova** — 9_lado: CAMA3 perto, cai de costas, lisa; 55,0/55,6 conferidos.

## Rodada 2 · achados novos
10. **27,5 e 45 (b5, b8) · média · texto** — legenda de 2 linhas ("freio do cérebro / enfraquece.", "reflexo até cinquenta / por") cai em cima do cartão (FREIO FRACO, ≈0,10%/ATÉ 50%): a 2ª linha encosta/entra no cartão e fica ilegível. Correção: limitar a legenda a 1 linha nesses trechos ou subir os cartões para não cruzar a legenda (nem o rosto). · Prova: provas/10_antes (27,5 | 45 s) · status: **corrigido, aguardando revisor** · prova depois: provas/10_depois e 10_lado (27,5 | 45 s): com cartão na tela a legenda fica em 1 linha (encolhe para caber), sem encostar no cartão; vale para os 6 cartões (19,9–46,6)
11. **37,5 (b7, close JOIA) · leve · rosto** — pendência do animador: o sorriso é simétrico/fino, não "torto" (convencido); a ironia do "tô ótimo" não se lê. Correção: canto da boca de um lado só mais alto + sobrancelha do mesmo lado sobe ≥0,5 s. · Prova: provas/11_antes (37,5 s) · status: **corrigido, aguardando revisor** · prova depois: provas/11_depois, 11_lado (37,5 s) e 11_folha_depois (15 fps, 36,2–38,87): canto esquerdo (da tela) da boca sobe (mTorto -1, mCurve .3) e a sobrancelha do mesmo lado sobe 36,4–36,9 (0,5 s, com easing), desce 38,4–38,9; no close as sobrancelhas são desenhadas por cima da franja (antes ficavam escondidas)
12. **53,0 (b9, antes da CAMA3) · leve · câmera** — Tito de costas grande no quadro com a cabeça cortada pelo topo, sem rosto (folha 1 q/s, 53 s). Correção: recuar/subir a câmera ou cortar para CAMA3 com a cabeça inteira. · Prova: provas/12_antes (53 s) · status: **corrigido, aguardando revisor** · prova depois: provas/12_depois e 12_lado (53 s): corte para CAMA3 em 53,0 (antes 54,0); CAMA3 subiu e abriu (f 55→78): cabeça inteira com folga, ele chega de 3/4 de costas e vira de 3/4 de frente até 54; a queda (55,5) segue no mesmo plano

Conferido sem problema na rodada 2: loop 64,28 x 0 diferença média 0,17/255 (ok); colisão 0 no giro das pernas e na queda; relógio legível; olhos na câmera no b10.

---
# Rodada 1 (histórico)

**Veredito: REPROVADO** — 9 achados: 2 graves · 5 médios · 2 leves.
Detectores rodados por mim: checa-colisao 0 · checa-velocidade 3 (7,30 · 55,30 · 57,50; o 10,27 não aparece mais).
Quadros próprios: 1 fps em 64 s, closes 1280 px (18 tempos), folha 15 fps em 7,2–8,0 e 55,2–56,0.

## Achados
1. **0–5 · 20,5–35 · 63 (b1, b4–b7, b11) · grave · corpo/rosto** — luz do notebook à noite deixa o rosto do Tito BRANCO/lavado (pele some, parece outra pessoa; "Ele sempre pega": rosto branco com luz forte perto do rosto). É o gancho. Correção: baixar a intensidade/alcance da luz da tela (ou tirar a luz do rosto), manter a pele marrom do b2; comparar lado a lado com 8,5 s. · Prova: provas/1_antes (31,3 s) · status: **corrigido, aguardando revisor** · prova depois: provas/1_antes|1_depois|1_lado (25,9 s, o quadro do 1_antes é do b5 "Tudo me irrita")
2. **39,5–42 (b8) · grave · câmera/rosto** — cabeça cortada pelo topo do quadro: olhos encostados na borda, sem testa/cabelo, no momento da torrada (reação tarde não se lê). Correção: subir/recuar a câmera para a cabeça inteira com folga. · Prova: provas/2_antes (40,3 s) · status: **corrigido, aguardando revisor** · prova depois: provas/2_lado (40,3 s)
3. **42–46 (b8) · média · texto** — cartões "≈0,10%" e "ATÉ 50%" tapam o rosto dele (só sobram os olhos). Também "ELE NÃO ESTÁ" (b7) e "MICROSSONO" (b6, 32,5 s) cobrem rosto. Correção: cartões na faixa livre abaixo do relógio/acima da mesa, sem cruzar o rosto. · Prova: provas/3_antes (41 s), provas/7_antes (32,5 s) · status: **corrigido, aguardando revisor** · prova depois: provas/3_lado (41,0 s: agora é o insert da torrada, sem cartão) e 5_lado (32,5 s: MICROSSONO embaixo, rosto livre); cartões em top 78%
4. **58–62 (b10) · média · olhos/rosto** — chamada falada: olhos dos dois virados para cima-esquerda, não para a câmera; corpo de frente, não 3/4. A chamada tem que ser olhando para quem assiste. Correção: alvo do olhar = câmera, giro de cabeça 3/4, 2–3 mudanças de expressão (aceno no "sim", balança no "não"). · Prova: provas/4_antes (61,8 s) · status: **corrigido, aguardando revisor** · prova depois: provas/4_lado (61,8 s)
5. **36,5 (b7) · média · mãos/plano** — joinha em plano aberto: mão pequena perto do queixo, o polegar não se lê a 1280 px. Correção: insert/close ≥0,8 s do joinha + sorriso torto. · Prova: provas/5_antes · status: **corrigido, aguardando revisor** · prova depois: provas/6_lado (36,5 s: o arquivo 6_antes é o do joinha) — close JOIA 36,2–39,5
6. **40,3–41 (b8) · média · objeto** — torrada pequena no plano e cai fora do que se lê; "ele olha devagar" pouco visível. Correção: insert ≥1,5 s da torradeira/torrada no chão (sem aumentar escala). · Prova: provas/6_antes (40,3 s) · status: **corrigido, aguardando revisor** · prova depois: provas/3_lado (41,0 s, insert TORC 40,35–41,85 com a torrada no chão)
7. **32,5 (b6) · média · olhos** — saída do microssono com pupilas de tamanhos/alturas diferentes e rosto meio atrás do cartão; olhar "em volta sem saber" pouco legível. Correção: olhos juntos no mesmo alvo, olhar esquerda→direita ≥1 s com rosto livre. · Prova: provas/7_antes · status: **corrigido, aguardando revisor** · prova depois: provas/5_lado (32,5 s: o arquivo 5_antes é o do microssono) e 7_folha_depois (15 fps 32,4–33,6: esquerda→direita)
8. **5–7 e 56–57 (b2/b10) · leve · corpo/cenário** — Tito deitado atravessado na cama com as pernas para fora (dúvida do animador): estranho, ninguém dorme assim. Correção: deitado ao comprido, cabeça no travesseiro; ao acordar gira as pernas para fora e senta. · Prova: provas/8_antes (6,5 s) · status: **corrigido, aguardando revisor** · prova depois: provas/8_lado (6,5 s) e 8_folha_depois (15 fps 6,8–7,6, gira as pernas e senta); espreguiçar: b2_espreguica_folha_depois (15 fps 9,0–9,8)
9. **55,3–55,8 (b9) · leve · movimento** — a explicação diz "cair de costas", mas a folha mostra ele tombando de BRUÇOS, pequeno e longe; 4,55 m/s em ~0,5 s. Como queda de exausto passa, mas é ação pequena em plano aberto. Correção: aproximar câmera ou insert do rosto afundando no travesseiro; corrigir a explicação. · Prova: provas/9_antes (folha 15 fps) · status: **corrigido, aguardando revisor** · prova depois: provas/9_lado (folha 15 fps 55,2–56,0, antes em cima, depois embaixo) e 7_lado (55,9 s: o arquivo 7_antes é o da queda vista de longe)
13. **36,4–38,65 (close do joinha) · grave · rosto · 13 · pálpebra desligada por comentário (regressão do gancho)** — no commit ef9ae7c (gancho do Estúdio de edição; mantido em 75f315c) a linha `palpLado = S.P.palp || 0; palpebra();` foi colada depois do `// edição do Asaiah...` e virou comentário: o olho meio fechado da ironia (aprovado r4) sumiu. Única linha engolida na cena (conferido o diff 730a2df..HEAD). Correção: quebra de linha, nada mais. Prova: 37,5 s 730a2df×HEAD = 1728 px diferentes, 730a2df×corrigido = 0; 2, 18,5, 33, 50, 60 s = 0 nas três (gancho com JSON vazio não muda nada). provas/palp_antes_depois.jpg (730a2df | HEAD quebrado | corrigido). Detectores: colisão 0 achados; velocidade só os 3 já conhecidos (7,4 · 55,5 · 57,7). **Status: corrigido com prova** (conferido r5).

## Dúvidas do animador (respostas)
- 7,30 e 57,50 (sentar): folha a 15 fps lisa, com easing — **explicação aceita**.
- 10,27: não aparece mais no detector — ok.
- 55,30: ver achado 9.
- Duração 64,3 s: 11 batidas, várias de 6–9 s; dentro da regra (~5 s/batida, Asaiah pediu mais lento). OK.
- Relógio b10 "15:00 · dormiu 8 h": coerente (7h + 8 h). OK.
- Tampa do notebook azul forte à noite: sim, ajuda a lavar o rosto — resolver junto com o achado 1.
- Espreguiçar do b2 com um braço só: lê como "coçar a cabeça" (9,6 s). Pedir os dois braços para cima ≥1 s (junto com achado 8).

## Conferido sem problema
- Loop: quadro 64,28 x quadro 0 diferença média 0,26/255 (só legenda) — ok.
- Relógio e cartões dentro do quadro e legíveis a 360 px; fatos batem com o PLANO ("como quem bebeu", "desempenho de quem bebeu", "até 50%"), sem "bêbado".
- Mão no copo 20,5 s: contato, sem atravessar.
- Boca abre nas falas (closes 26, 31,3, 58,6, 61,8); pálpebras ≥50% fora do microssono; olheira e cabelo pioram de b4 a b8 (cansaço progressivo coerente).
- Som: não revisado (sem mixagem).

## Nota do animador (rodada 1 de correções)
Os arquivos N_antes não batem todos com o número do achado: 5_antes é o microssono (32,5), 6_antes é o joinha (36,5), 7_antes é a queda vista de longe (~55,9) e 1_antes é 25,9 s (b5). Cada N_depois foi feito no MESMO tempo, câmera e tamanho do N_antes do mesmo número; o status acima diz qual lado prova qual achado. Detectores do vídeo inteiro: LEIA.md.

## Achado: boca aberta vermelha com dentes (pedido do Asaiah, 26/12) — APROVADO com prova
- Pedido: interior da boca vermelho escuro + faixa fina branca em cima (dentes), em todas as bocas.
- Prova: provas/boca_antes_depois.png (close no mesmo tempo e câmera: fechada 8,0; pequena 8,7; média 9,4; larga 10,0; bocejo 60; sorriso irônico 20,9) e provas/boca_falas_antes_depois.png (quadros de fala 2,0; 9,8; 26,0).
- Conferido: faixa branca ~15% da altura, segue o lábio de cima, cresce com a abertura; sem contorno novo, estilo toon mantido.
- Boca fechada: quadros 8,0, 18,5, 40 e 50 s idênticos pixel a pixel antes/depois (diferença = nenhuma). Diferenças só na região da boca nos quadros de boca aberta.
- Observação pequena: alguns pixels serrilhados na borda inferior da boca larga (encontro com a pele), invisível no tamanho do vídeo.
- base/personagem-3d.js = shorts/sono/edicao/base/personagem-3d.js (cmp idêntico).

## 26/12 — "2 bolas roxas no rosto do Tito" (revisor)
- Origem: as 2 manchas de bochecha (blush) do personagem-3d.js (CircleGeometry .032, cor '#c76a50', opacidade .35). Sobre a pele escura, com a luz da noite, ficavam roxas. Não é ajudante do editor: aparecem na cena e no export.
- Correção: nova opção `bochecha: false` no personagem-3d.js (sem blush); Tito do Sono usa `bochecha: false` em cena.html e edicao/cena.html. Outros personagens não mudam. Cópia idêntica em edicao/base/.
- Nomes: as bochechas não tinham nome e ficam dentro do grupo do Tito, que o Estúdio não indexa como objeto; chaves das edições inalteradas.
- Prova: provas/bolas_antes_depois.png (t=9, 13, 26 s). Diferença de pixels só dentro da área das bochechas; fora dela, idêntico. APROVADO.
