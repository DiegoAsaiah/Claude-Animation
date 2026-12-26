# Auditoria dos controles do estúdio (gerada por teste-completo.mjs)

Cada alça do gizmo de cada parte (articulação × eixo) foi arrastada 40 px nos dois sentidos com o mouse de verdade (Ctrl+Z entre um e outro). "seleção" = a parte foi pega por clique na tela ou pelo programa (sem ponto visível naquele tempo). Tempos: 25 s (sentado, mãos no teclado), 45 s (pernas/quadril/cadeira), 20 s (copo).

| parte | seleção | alça | controle | + (40 px) | − (40 px) | resultado |
|---|---|---|---|---|---|---|
| cabeca | clique | a:x | ol.x | 1.161 | -1.161 | passou |
| cabeca | clique | a:y | ol.y | 1.173 | -1.000 | passou |
| cabeca | clique | a:z | ol.z | 0.800 | -5.700 | passou |
| cabeca | clique | r:x | eyeOpen | 0.481 | -0.708 | passou |
| tronco | clique | a:x | bodyX | 0.167 | -0.167 | passou |
| tronco | clique | a:y | shrug | 0.673 | -0.673 | passou |
| tronco | clique | r:x | troncoX | 0.500 | -0.500 | passou |
| tronco | clique | r:y | troncoY | 0.800 | -0.800 | passou |
| tronco | clique | r:z | troncoZ | 0.500 | -0.500 | passou |
| quadril | programa | a:x | quad.x | 0.115 | 0.000 | FALHOU (pegou a:x) |
| quadril | programa | a:y | s1451.y | 0.142 | -0.142 | passou |
| quadril | programa | a:z | s1451.z | 0.182 | -0.182 | passou |
| quadril | programa | r:y | s1451.ry | 0.727 | -0.727 | passou |
| bracoR | clique / painel | a:x | mR.x | 0.200 | -0.200 | passou |
| bracoR | clique / painel | a:y | mR.y | 0.200 | -0.200 | passou |
| bracoR | clique | a:z | mR.z | 0.415 | -0.415 | passou |
| bracoR | clique / painel | r:x | braR.x | 0.200 | -0.200 | passou |
| bracoR | clique | r:y | braR.y | 0.948 | -0.948 | passou |
| bracoR | clique / painel | r:z | braR.z | 0.200 | -0.200 | passou |
| bracoL | clique / painel | a:x | mL.x | 0.200 | -0.200 | passou |
| bracoL | clique | a:y | mL.y | 0.164 | -0.164 | passou |
| bracoL | clique | a:z | mL.z | 0.432 | -0.432 | passou |
| bracoL | clique | r:x | braL.x | 0.869 | -0.869 | passou |
| bracoL | clique | r:y | braL.y | 0.948 | -0.948 | passou |
| bracoL | clique | r:z | braL.z | 0.772 | -0.772 | passou |
| antR | clique / painel | a:x | mR.x | 0.200 | -0.200 | passou |
| antR | clique | a:y | mR.y | 0.152 | -0.152 | passou |
| antR | clique | a:z | mR.z | 0.401 | -0.401 | passou |
| antR | clique | r:x | antR.x | 0.869 | -0.869 | passou |
| antR | clique | r:y | antR.y | 0.948 | -0.948 | passou |
| antR | clique / painel | r:z | antR.z | 0.200 | -0.200 | passou |
| antL | clique | a:x | mL.x | 0.166 | -0.166 | passou |
| antL | clique | a:y | mL.y | 0.160 | -0.160 | passou |
| antL | clique | a:z | mL.z | 0.420 | -0.421 | passou |
| antL | clique | r:x | antL.x | 0.869 | -0.869 | passou |
| antL | clique | r:y | antL.y | 0.948 | -0.948 | passou |
| antL | clique | r:z | antL.z | 0.772 | -0.772 | passou |
| maoR | clique | a:x | mR.x | 0.154 | -0.154 | passou |
| maoR | clique | a:y | mR.y | -0.000 | -0.000 | FALHOU (pegou a:x) |
| maoR | clique | a:z | mR.z | 0.295 | -0.295 | passou |
| maoR | clique | r:x | maoRx | 0.822 | -0.822 | passou |
| maoR | clique | r:y | poloR | 0.831 | -0.831 | passou |
| maoR | clique | r:z | maoRz | 0.835 | -0.835 | passou |
| maoR | clique | r:p | palmaR | 1.407 | -1.407 | passou |
| maoL | clique | a:x | mL.x | 0.157 | -0.157 | passou |
| maoL | clique | a:y | mL.y | 0.154 | -0.154 | passou |
| maoL | clique | a:z | mL.z | 0.337 | -0.337 | passou |
| maoL | clique | r:x | maoLx | 1.085 | -1.085 | passou |
| maoL | clique | r:y | poloL | 1.098 | -1.000 | passou |
| maoL | clique | r:z | maoLz | 0.807 | -0.807 | passou |
| maoL | clique | r:p | palmaL | 1.259 | -1.259 | passou |
| dedoR3 | clique | r:x | dR3.c | -0.600 | 0.731 | passou |
| dedoR3 | clique | r:y | dR3.g | 0.728 | -0.728 | passou |
| dedoR3 | clique | r:z | dR3.a | 0.800 | -0.800 | passou |
| polL | programa | r:x | dL4.c | -0.600 | 0.730 | passou |
| polL | programa | r:y | dL4.g | 0.800 | -0.800 | passou |
| polL | programa | r:z | dL4.a | -0.800 | 0.800 | passou |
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
| peL | clique | a:x | pL.x | 0.108 | -0.108 | passou |
| peL | clique | a:y | pL.y | 0.107 | -0.107 | passou |
| peL | clique / painel | a:z | pL.z | 0.200 | -0.200 | passou |
| peL | clique / painel | r:x | peL.x | 0.200 | -0.200 | passou |
| peL | clique | r:y | peL.y | 0.861 | -0.861 | passou |
| peL | clique / painel | r:z | peL.z | 0.200 | -0.200 | passou |
| boca | programa / painel | a:x | mTorto | 0.200 | -0.200 | passou |
| boca | programa | a:y | mCurve | 1.000 | -1.000 | passou |
| boca | programa | r:z | mOpen | 0.738 | 0.000 | passou |
| olho | programa / painel | a:x | ol.x | 0.200 | -0.200 | passou |
| olho | programa | a:y | ol.y | 1.248 | -1.000 | passou |
| olho | programa | a:z | ol.z | 0.800 | -5.700 | passou |
| olho | programa | r:x | eyeOpen | 0.481 | -0.708 | passou |
| copo | clique | a:x | copo.x | 0.036 | -0.036 | passou |
| copo | clique | a:y | copo.y | 0.032 | -0.032 | passou |
| copo | clique | a:z | copo.z | 0.024 | -0.024 | passou |
| copo | clique | r:x | copo.rx | 0.820 | -0.820 | passou |
| copo | clique | r:y | copo.ry | 0.775 | -0.775 | passou |
| copo | clique | r:z | copo.rz | 0.759 | -0.759 | passou |
| notebook | clique | a:x | s109.x | 0.128 | -0.128 | passou |
| notebook | clique | a:y | s109.y | 0.130 | -0.130 | passou |
| notebook | clique | a:z | s109.z | 0.741 | -0.740 | passou |
| notebook | clique | r:x | s109.rx | 0.898 | -0.898 | passou |
| notebook | clique | r:y | s109.ry | 0.842 | -0.842 | passou |
| notebook | clique | r:z | s109.rz | 0.737 | -0.737 | passou |
| cadeira | programa / painel | a:x | cadeira.x | 0.200 | -0.200 | passou |
| cadeira | programa / painel | a:y | cadeira.y | 0.200 | -0.200 | passou |
| cadeira | programa / painel | a:z | cadeira.z | 0.200 | -0.200 | passou |
| cadeira | programa / painel | r:x | cadeira.rx | 0.200 | -0.200 | passou |
| cadeira | programa / painel | r:y | cadeira.ry | 0.200 | -0.200 | passou |
| cadeira | programa / painel | r:z | cadeira.rz | 0.200 | -0.200 | passou |

## Teste completo

| ferramenta | resultado | prova |
|---|---|---|
| Auditoria: 106 alças × 2 sentidos (2 falhas) | FALHOU | AUDITORIA.md |
| Seleção por clique (11/13) | FALHOU | tronco,cadeira |
| Clique na cabeça → cabeça; depois no olho → olho | passou | cabeca / olho |
| Copo na mão: clique seleciona o copo | passou |  |
| Mão no teclado: clique dá a mão | passou | Mão direita / Mão esquerda |
| Virar a palma ±90° nas duas mãos (palma para baixo no teclado, punho fixo) | passou | R-1.57:z.y=-0.98 R0:z.y=0.16 R1.57:z.y=0.98 L-1.57:z.y=0.99 L0:z.y=-0.07 L1.57:z.y=-1 · provas/palma_teclado.png |
| Copo na mão acompanha a palma (não desgruda) | passou | deslocamento 0 |
| Tronco: 3 eixos, pivô no quadril, pernas paradas | passou | {"troncoX":[0.135,0,0],"troncoY":[0.045,0,0],"troncoZ":[0.142,0,0]} · provas/tronco_3x3.png |
| Folha de poses: passo, chute, sentar, agachar, quadril gira, braço frente, braço de lado, braço p/ cima, cotovelo | passou | provas/poses.png |
| Expressão (Feliz) vira chave | passou |  |
| Rosto: mOpen | passou |  |
| Rosto: eyeOpen | passou |  |
| Rosto: palp | passou |  |
| Rosto: ol.x | passou |  |
| Braço → notebook → dedo no mesmo tempo | passou | [1.1,0.4,1] |
| Mesma parte 3× no mesmo tempo (fica a última) | passou |  |
| Tudo no mesmo tempo (145 controles) | passou | todos valem |
| Mudar o tempo e tocar mantém | passou |  |
| Recarregar a página mantém (banco) | passou |  |
| Ctrl+Z / Ctrl+Y | passou | 3→4→3→4 |
| Voltar ao original da parte (cabeça) sem mexer no braço | passou |  |
| Linha do tempo: só a parte / todas apagadas / losango / x apaga / Ctrl+Z | passou | {"lt":{"vis":2,"tot":4},"lt0":{"vis":4,"apag":true},"ks":true,"dl":true,"un":true} · provas/linha_do_tempo.png |
| Edição não atravessa corte (12 s → corte 16 s) | passou | antes do corte=1.4 depois=null diferença=0 |
| Trecho: termina aqui | passou |  |
| Câmera: roda (zoom) / direito (desloca) / meio (gira) | passou |  |
| Gizmo do mesmo tamanho na tela com qualquer zoom (~110 px) | FALHOU | 90 / 90 / 90 px |
| Anel sob o mouse destacado (amarelo) | passou |  |
| Punho: dobrar / para os lados / virar a palma mudam a mão em direções diferentes, 6 poses × 2 mãos | passou | 6sR:0.8/1.6 6sL:0.8/1.6 11.5sR:0.8/1.6 11.5sL:0.8/1.6 20sR:0.8/1.6 20sL:0.8/1.6 23sR:0.8/1.6 23sL:0.8/1.6 37sR:0.8/1.6 37sL:0.8/1.6 55sR:0.8/1.6 55sL:0.8/1.6 |
| Deitado (6 s): cursor sobre a mão no peito dá a mão | FALHOU | - / Quadro |
| Celular iPhone 13: toque seleciona | passou | provas/iphone13.png (tronco) |
| Sem erros no console | passou |  |
