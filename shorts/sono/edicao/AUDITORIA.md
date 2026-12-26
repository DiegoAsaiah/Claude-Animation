# Auditoria dos controles do estúdio (gerada por teste-completo.mjs)

Cada alça do gizmo de cada parte (articulação × eixo) foi arrastada 40 px nos dois sentidos com o mouse de verdade (Ctrl+Z entre um e outro). "seleção" = a parte foi pega por clique na tela ou pelo programa (sem ponto visível naquele tempo). Tempos: 25 s (sentado, mãos no teclado), 45 s (pernas/quadril/cadeira), 20 s (copo).

| parte | seleção | alça | controle | + (40 px) | − (40 px) | resultado |
|---|---|---|---|---|---|---|
| cabeca | clique | a:x | ol.x | 1.161 | -1.161 | passou |
| cabeca | clique | a:y | ol.y | 1.173 | -1.000 | passou |
| cabeca | clique / painel | a:z | ol.z | 0.200 | -0.200 | passou |
| cabeca | clique | r:x | eyeOpen | 0.481 | -0.708 | passou |
| tronco | clique | a:x | bodyX | 0.167 | -0.167 | passou |
| tronco | clique | a:y | shrug | 0.673 | -0.673 | passou |
| tronco | clique | r:x | troncoX | 0.500 | -0.500 | passou |
| tronco | clique | r:y | troncoY | 0.800 | -0.800 | passou |
| tronco | clique | r:z | troncoZ | 0.500 | -0.500 | passou |
| quadril | programa | a:x | quad.x | 0.115 | -0.115 | passou |
| quadril | programa | a:y | quad.y | 0.115 | -0.115 | passou |
| quadril | programa | a:z | quad.z | 0.269 | -0.269 | passou |
| quadril | programa | r:y | quad.ry | 0.727 | -0.727 | passou |
| bracoR | clique | a:x | mR.x | 0.020 | -0.020 | passou |
| bracoR | clique | a:y | mR.y | -0.083 | 0.083 | passou |
| bracoR | clique | a:z | mR.z | 0.081 | -0.081 | passou |
| bracoR | clique | r:x | braR.x | 0.898 | -0.898 | passou |
| bracoR | clique | r:y | braR.y | 0.841 | -0.841 | passou |
| bracoR | clique | r:z | braR.z | 0.740 | -0.740 | passou |
| bracoL | clique | a:x | mL.x | 0.010 | -0.010 | passou |
| bracoL | clique | a:y | mL.y | -0.075 | 0.075 | passou |
| bracoL | clique | a:z | mL.z | 0.098 | -0.098 | passou |
| bracoL | clique | r:x | braL.x | 0.898 | -0.898 | passou |
| bracoL | clique | r:y | braL.y | 0.841 | -0.841 | passou |
| bracoL | clique | r:z | braL.z | 0.740 | -0.740 | passou |
| antR | clique | a:x | mR.x | 0.151 | -0.151 | passou |
| antR | clique / painel | a:y | mR.y | 0.200 | -0.200 | passou |
| antR | clique | a:z | mR.z | 0.032 | -0.032 | passou |
| antR | clique | r:x | antR.x | 0.898 | -0.898 | passou |
| antR | clique | r:y | antR.y | 0.841 | -0.841 | passou |
| antR | clique | r:z | antR.z | 0.740 | -0.740 | passou |
| antL | clique | a:x | mL.x | 0.150 | -0.150 | passou |
| antL | clique / painel | a:y | mL.y | 0.200 | -0.200 | passou |
| antL | clique | a:z | mL.z | 0.024 | -0.024 | passou |
| antL | clique | r:x | antL.x | 0.898 | -0.898 | passou |
| antL | clique | r:y | antL.y | 0.841 | -0.841 | passou |
| antL | clique | r:z | antL.z | 0.740 | -0.740 | passou |
| maoR | clique | a:x | mR.x | -0.006 | 0.006 | passou |
| maoR | clique / painel | a:y | mR.y | 0.200 | -0.200 | passou |
| maoR | clique | a:z | mR.z | -0.049 | 0.049 | passou |
| maoR | clique | r:x | maoRx | 0.846 | -0.846 | passou |
| maoR | clique | r:y | poloR | 0.842 | -0.842 | passou |
| maoR | clique | r:z | maoRz | 1.000 | -1.000 | passou |
| maoR | clique | r:p | palmaR | 0.955 | -0.955 | passou |
| maoL | clique | a:x | mL.x | -0.005 | 0.005 | passou |
| maoL | clique / painel | a:y | mL.y | 0.200 | -0.200 | passou |
| maoL | clique | a:z | mL.z | -0.037 | 0.037 | passou |
| maoL | clique | r:x | maoLx | 0.938 | -0.938 | passou |
| maoL | clique | r:y | poloL | 1.379 | -1.000 | passou |
| maoL | clique | r:z | maoLz | 0.824 | -0.824 | passou |
| maoL | clique | r:p | palmaL | 0.936 | -0.936 | passou |
| dedoR3 | programa | r:x | dR3.c | -0.150 | 0.730 | passou |
| dedoR3 | programa | r:y | dR3.g | 0.745 | -0.745 | passou |
| dedoR3 | programa | r:z | dR3.a | 0.800 | -0.800 | passou |
| polL | clique | r:x | dL4.c | 0.751 | -0.170 | passou |
| polL | clique | r:y | dL4.g | 0.728 | -0.728 | passou |
| polL | clique | r:z | dL4.a | 0.737 | -0.170 | passou |
| coxaR | clique | r:x | coxR.x | 0.902 | -0.902 | passou |
| coxaR | clique | r:y | coxR.y | 0.861 | -0.861 | passou |
| coxaR | clique | r:z | coxR.z | 0.794 | -0.794 | passou |
| coxaL | clique | r:x | coxL.x | 0.902 | -0.902 | passou |
| coxaL | clique | r:y | coxL.y | 0.861 | -0.861 | passou |
| coxaL | clique | r:z | coxL.z | 0.794 | -0.794 | passou |
| pernaR | clique | r:x | canR.x | 0.902 | -0.902 | passou |
| pernaR | clique | r:y | canR.y | 0.861 | -0.861 | passou |
| pernaR | clique | r:z | canR.z | 0.794 | -0.794 | passou |
| pernaL | clique | r:x | canL.x | 0.902 | -0.902 | passou |
| pernaL | clique | r:y | canL.y | 0.861 | -0.861 | passou |
| pernaL | clique | r:z | canL.z | 0.794 | -0.794 | passou |
| peR | clique / painel | a:x | pR.x | 0.200 | -0.200 | passou |
| peR | clique | a:y | pR.y | 0.104 | -0.104 | passou |
| peR | clique / painel | a:z | pR.z | 0.200 | -0.200 | passou |
| peR | clique / painel | r:x | peR.x | 0.200 | -0.200 | passou |
| peR | clique | r:y | peR.y | 0.861 | -0.861 | passou |
| peR | clique / painel | r:z | peR.z | 0.200 | -0.200 | passou |
| peL | clique | a:x | pL.x | 0.112 | -0.112 | passou |
| peL | clique | a:y | pL.y | 0.107 | -0.107 | passou |
| peL | clique / painel | a:z | pL.z | 0.200 | -0.200 | passou |
| peL | clique / painel | r:x | peL.x | 0.200 | -0.200 | passou |
| peL | clique | r:y | peL.y | 0.861 | -0.861 | passou |
| peL | clique / painel | r:z | peL.z | 0.200 | -0.200 | passou |
| boca | programa | a:x | mTorto | 1.000 | -1.000 | passou |
| boca | programa | a:y | mCurve | 1.000 | -1.000 | passou |
| boca | programa | r:z | mOpen | 0.738 | 0.000 | passou |
| olho | programa | a:x | ol.x | 1.259 | -1.259 | passou |
| olho | programa | a:y | ol.y | 1.271 | -1.000 | passou |
| olho | programa / painel | a:z | ol.z | 0.200 | -0.200 | passou |
| olho | programa | r:x | eyeOpen | 0.481 | -0.708 | passou |
| copo | clique / painel | a:x | copo.x | 0.200 | -0.200 | passou |
| copo | clique | a:y | copo.y | 0.032 | -0.032 | passou |
| copo | clique | a:z | copo.z | 0.024 | -0.024 | passou |
| copo | clique | r:x | copo.rx | 0.820 | -0.820 | passou |
| copo | clique | r:y | copo.ry | 0.775 | -0.775 | passou |
| copo | clique | r:z | copo.rz | 0.727 | -0.727 | passou |
| notebook | programa | a:x | notebook.x | 0.136 | -0.136 | passou |
| notebook | programa | a:y | notebook.y | 0.137 | -0.137 | passou |
| notebook | programa / painel | a:z | notebook.z | 0.200 | -0.200 | passou |
| notebook | programa | r:x | notebook.rx | 0.898 | -0.898 | passou |
| notebook | programa | r:y | notebook.ry | 0.842 | -0.842 | passou |
| notebook | programa | r:z | notebook.rz | 0.737 | -0.737 | passou |
| cadeira | clique / painel | a:x | cadeira.x | 0.200 | -0.200 | passou |
| cadeira | clique / painel | a:y | cadeira.y | 0.200 | -0.200 | passou |
| cadeira | clique / painel | a:z | cadeira.z | 0.200 | -0.200 | passou |
| cadeira | clique / painel | r:x | cadeira.rx | 0.200 | -0.200 | passou |
| cadeira | clique / painel | r:y | cadeira.ry | 0.200 | -0.200 | passou |
| cadeira | clique / painel | r:z | cadeira.rz | 0.200 | -0.200 | passou |

## Teste completo

| ferramenta | resultado | prova |
|---|---|---|
| Auditoria: 106 alças × 2 sentidos (0 falhas) | passou | AUDITORIA.md |
| Seleção por clique (11/13) | FALHOU | dedoR3→mao/mR/@400,389,notebook→obj//o_notebook_tampa_do_notebook@329,383 |
| Clique na cabeça → cabeça; depois no olho → olho | passou | cabeca / olho |
| Copo na mão: clique seleciona o copo | passou |  |
| Mão no teclado: clique dá a mão | passou | Mão direita / Mão esquerda |
| Deitado/sentado (6, 5, 8, 25 s): clique na mão dá a mão | passou | 6sR:Mão direita / 6sL:Mão esquerda / 5sR:Mão direita / 5sL:Mão esquerda / 8sR:Mão direita / 8sL:escondida / 25sR:Mão direita / 25sL:escondida |
| Virar a palma ±90° nas duas mãos (palma para baixo no teclado, punho fixo) | passou | R-1.57:z.y=-0.99 R0:z.y=-0.08 R1.57:z.y=0.99 L-1.57:z.y=0.99 L0:z.y=-0.06 L1.57:z.y=-0.99 · provas/palma_teclado.png |
| Copo na mão acompanha a palma (não desgruda) | passou | deslocamento 0 |
| Tronco: 3 eixos, pivô no quadril, pernas paradas | passou | {"troncoX":[0.134,0,0],"troncoY":[0.045,0,0],"troncoZ":[0.142,0,0]} · provas/tronco_3x3.png |
| Folha de poses: passo, chute, sentar, agachar, quadril gira, braço frente, braço de lado, braço p/ cima, cotovelo | passou | provas/poses.png |
| Expressão (Feliz) vira chave | passou |  |
| Rosto: mOpen | passou |  |
| Rosto: eyeOpen | passou |  |
| Rosto: palp | passou |  |
| Rosto: ol.x | passou |  |
| Braço → notebook → dedo no mesmo tempo | passou | [1.1,0.4,1] |
| Mesma parte 3× no mesmo tempo (fica a última) | passou |  |
| Tudo no mesmo tempo (299 controles) | passou | todos valem |
| Mudar o tempo e tocar mantém | passou | [[1.1,1.1],[0.4,0.4],[1,1],[0.35,0.35]] [[30,0.155,0.945,[],null],[31,0.135,0.945,[],null]] |
| Recarregar a página mantém (banco) | passou | [[1.1,1.1],[0.4,0.4],[1,1],[0.35,0.35]] |
| Ctrl+Z / Ctrl+Y | passou | 3→4→3→4 |
| Voltar ao original da parte (cabeça) sem mexer no braço | passou |  |
| Linha do tempo: só a parte / todas apagadas / losango / x apaga / Ctrl+Z | passou | {"lt":{"vis":2,"tot":4},"lt0":{"vis":4,"apag":true},"ks":true,"dl":true,"un":true} · provas/linha_do_tempo.png |
| Edição não atravessa corte (12 s → corte 16 s) | passou | antes do corte=1.4 depois=null diferença=0 |
| Trecho: termina aqui | passou |  |
| Câmera: roda (zoom) / direito (desloca) / meio (gira) | passou |  |
| Gizmo do mesmo tamanho na tela com qualquer zoom (~110 px) | passou | 110 / 110 / 110 px |
| Anel sob o mouse destacado (amarelo) | passou |  |
| Punho: dobrar / para os lados / virar a palma mudam a mão em direções diferentes, 6 poses × 2 mãos | passou | 6sR:0.8/1.6 6sL:0.8/1.6 11.5sR:0.8/1.6 11.5sL:0.8/1.6 20sR:0.8/1.6 20sL:0.8/1.6 23sR:0.8/1.6 23sL:0.8/1.6 37sR:0.8/1.6 37sL:0.8/1.6 55sR:0.8/1.6 55sL:0.8/1.6 |
| Camada por cima: no teclar (12–14 s) ombro 20° e mão +5 cm mantêm o teclar (altura da ponta do dedo varia como no original, dedos animados) | passou | ombro 20°: variação 3D 0.96× correlação da altura 0.97 dedos sd 0.000 desloc 0.168 · mão (seta) +5 cm: variação 3D 0.92× correlação da altura 1.00 dedos sd 0.000 desloc 0.057 · provas/teclar_antes.png, teclar_depois_ombro20.png |
| Chave antiga (absoluta) continua como "Substituir" (pose fixa) | passou | variação 0.00000 |
| "Por quê?" salvo na chave + Resumo das mudanças (edicoes/_resumo) | passou | Braço direito — Virar a palma: -69° em 13,00–16,00 s · por quê: palma para baixo para teclar |
| Resumo: fecha no X, Esc, clique fora; minimiza e reabre; editor responde depois | passou | true,true,true,true,true,true,true |
| Multisseleção: braço dir. + Ctrl+clique braço esq., anel gira os dois, 1 chave, 1 Ctrl+Z desfaz os dois, Esc limpa | passou | bracomL+bracomR · dir 0.00→0.73→0.00 · esq 0.00→0.73→0.00 · [1111111111] · provas/multisselecao.png |
| Linha do tempo: Shift+clique seleciona 2 chaves, Delete apaga (pose = original, salvo), Ctrl+Z traz de volta | passou | selecionadas 2 · chaves 1→3→1→3 · nod 0.000 / depois 0.000 |
| Setas Local: antebraço girado 90°, seta = eixo do osso na tela e arrastar segue a seta (< 5°) | FALHOU | seta×eixo x 0.0°, y 0.0°, z 0.0° · arrasto×seta (alvo da mão) x 7.5° (34 px), y 90.0° (0 px), z 1.5° (33 px) |
| Arrastar chave: 12,0 → 11,5 s (encaixa no quadro, dica do tempo, salvo), pose igual, Ctrl+Z volta | passou | t 11.5 (banco 11.5) · nod 0.550/0.550 · dica "11,50 s" · Ctrl+Z → 12 |
| Sem pulo ao clicar e segurar (8 partes, tempo animado com edição): apertar/soltar = 0, 1 px < 1 cm (sem pulo) | passou | bracoR 0e+0/0e+0/0.0005 · antR 0e+0/0e+0/0.0030 · maoR 0e+0/0e+0/0.0073 · coxaR 0e+0/0e+0/0.0008 · pernaR 0e+0/0e+0/0.0070 · peR 0e+0/0e+0/0.0039 · copo 0e+0/0e+0/0.0006 · notebook 0e+0/0e+0/0.0000 |
| Ctrl+C/Ctrl+V de pose (mão + copo, fim de um plano → começo do próximo): mão-copo igual, Ctrl+Z desfaz | passou | corte 17.4 s · 17.2→17.5 s · mão-copo 125.9 mm → antes de colar 110.8 → colado 125.9 mm · Ctrl+Z 110.8 mm · chaves 4→5→4 |
| Setas do teclado: → ×5 = 5 quadros com a mão selecionada, sem editar a mão; Shift+← = 1 s | passou | 20.000 → 20.170 s · chaves 4→4 · mexidas 0 · Shift+← 19.170 |
| Parado não gira: 30 redesenhos + tocar + ir e voltar com 14 partes/objetos editados (variação 0) | passou | variação máx 3.3e-15 em 1285 peças; coxa 4.2e-8 |
| Só mexer a câmera (zoom, deslocar, girar) não muda a pose da peça selecionada | passou | peR:1.9e-16 dedoR3:6.2e-17 coxaR:1.1e-16 bracoR:2.7e-18 |
| Perna: girar coxa/dobrar joelho/arrastar pé/quadril não mudam comprimento (sentado e em pé) | passou | diferença máx 0.0000 m · provas/pernas.png (original, levantar, dobrar, abrir/cruzar, levantar+dobrar) |
| Multisseleção mista: mão + Ctrl+clique no copo, arrastar 10 cm: mão-copo constante, 1 chave, 1 Ctrl+Z volta os dois | passou | seleção objcopo+maomR, arrasto em obj (candidatos no clique: objcopo,objo_mesa) · mão-copo 89.2 mm, desvio máx 0.03 mm durante/depois · copo andou 8.7 cm, mão 8.7 cm · chaves 0→1→0 · Ctrl+Z copo 0.00 mm, mão 0.00 mm · provas/multisselecao_objeto.png |
| Seleção mista: linha do tempo mostra a chave; "Voltar ao original" tira mão e copo | passou | filtro Copo · Braço direito · losangos 1 · depois: copo 0.00 mm do original |
| Polegar: dobrar 0/50/100% aproxima a ponta do centro da palma (as duas mãos) | passou | R: 62 mm→44 mm→25 mm · L: 62 mm→44 mm→25 mm · provas/polegar2.png |
| Polegar: opor 0/50/100% leva a ponta para a FRENTE da palma (as duas mãos) | passou | R: z 18 mm→24 mm→26 mm · L: z 18 mm→24 mm→26 mm |
| Polegar: a ponta nunca fica atrás do dorso da mão (acima do plano de cima) ao dobrar/opor | passou | z mínimo da ponta no espaço da mão 17.6 mm (dorso em -24 mm, palma em +24 mm) |
| Polegar e dedos: arrastar para trás (livre, 4 direções, e valor fora do limite) fica ≥ −10° para trás | passou | polegar (ponta) pior -6.6° · dedos pior 10.0° para trás · 32 tentativas |
| Ctrl+C/Ctrl+V: giro da mão e dedos voltam como copiados (< 1°, < 2 mm), em 3 pares de tempos | passou | R 20→23 s: antes 118°, colado 0.01°, dedos 1.8 mm · L 23→45 s: antes 48°, colado 0.00°, dedos 0.0 mm · R 45→12 s: antes 43°, colado 0.00°, dedos 0.0 mm |
| Tecla H / botão "Raios": esconde setas e anéis, seleção e arrasto livre continuam, não dispara digitando, fica salvo ao recarregar | passou | 11111 |
| Amarelo some ao desmarcar (mão + dedo + cabeça + copo; Esc, vazio, trocar, mudar tempo): materiais iguais aos originais | passou | 11111 |
| Celular iPhone 13: toque seleciona | passou | provas/iphone13.png (tronco) |
| Objetos por nome: com uma malha a mais no personagem, mesmas chaves e "Lençol"/"Mesa" mexem o mesmo objeto | passou | 27 objetos, chaves iguais: true · normal: lençol +30 cm, colchão 0.0 cm, mesa 30 cm · com malha extra: lençol +30 cm, colchão 0.0 cm, mesa 30 cm |
| Chaves antigas sNNNN: antes de 1798321544000 numeração original, depois +1 | passou | k1798317406047 s1451.y → o_cama_lencol.y · k1798317203875 s1445.x → o_mesa.x · k1798323417417 s1446.x → o_mesa.x · k1798323355940 s1445.x → o_luminaria.x · k1798323355940 s1451.y → o_cama_colchao.y |
| Sem erros no console | FALHOU | Failed to load resource: the server responded with a status of 404 (Not Found) / Failed to load resource: the server responded with a status of 404 (Not Found) / Failed to load resource: the server responded with a status of 404 (Not Found) |
