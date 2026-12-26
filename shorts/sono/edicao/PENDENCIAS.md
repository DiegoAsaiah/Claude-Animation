# Pendências do estúdio de edição (sono)

## Lote 1 (em andamento)
- [x] 1. Anéis sobrepostos: escolher pelo ponto mais próximo do cursor na tela; anel sob o mouse amarelo; anéis/setas mais grossos (pegar ≥10 px)
- [x] 2. Gizmo com tamanho constante na tela (~110 px) em qualquer zoom
- [x] 3. Seleção: clique na cabeça seleciona a cabeça (olho só bem no olho ou com a cabeça já selecionada); copo na mão seleciona o copo
- [x] 4. Eixo VIRAR A PALMA (eixo do antebraço, ±90°): anel amarelo próprio, no painel, Shift+arrasto livre; sem desgrudar; pegada do copo não quebra
- [x] 5. Auditoria de todos os controles nos dois sentidos + eixos que faltam (palma, girar coxa, girar pé, inclinar tronco de lado) → AUDITORIA.md
- [x] 6. Linha do tempo: só chaves da parte selecionada (sem seleção: todas apagadas); losango por chave; clique seleciona; x/Delete apaga (com histórico)
- [x] 7. Teste completo com banco congelado (teste-completo.mjs, provas/)

- [x] 8. Pedidos durante o lote: mão no teclado pega a mão (não o tronco); palma para baixo teclando; cada articulação nos 3 eixos (ombro, cotovelo, quadril, joelho, tornozelo, dedos girar); quadril (descer/subir/lados/girar com pés no chão, IK das pernas); arrastar o pé (IK); tronco gira inteiro no pivô do quadril nos eixos do corpo (não soma no Euler da pose); edição nunca atravessa corte de plano (cortes na linha do tempo); Ctrl+Z logo após gravar não é desfeito pelo eco do banco

- [x] 9. Punho em 3 eixos distintos no espaço da mão (dobrar cima/baixo, para os lados, virar a palma), valendo em qualquer pose; nomes duplicados renomeados (cabeça, tronco)

## Fechado nesta rodada (o Asaiah voltou do Blender para o nosso editor)
- [x] Nada gira sozinho: a edição do quadro anterior é desfeita antes de cada quadro (antes os += em dedos/pés/ossos acumulavam a cada redesenho, inclusive ao mexer a câmera). Teste "Parado não gira" (1284 peças, variação 0) e "Só mexer a câmera não muda a pose" (pé, dedo, coxa, braço)
- [x] Arrasto termina também em lostpointercapture, blur da janela e pointerup fora do canvas
- [x] Perna: arrasto livre na coxa = girar no quadril (cima/baixo = frente/trás, lados = abrir/fechar, Shift = girar); na canela = dobrar o joelho; nunca muda comprimento (medido: 0,0000 m sentado e em pé; provas/pernas.png). "senta"/"agacha" saíram do arrasto
- [x] Camada por cima (ADITIVA) para a posição da mão: a chave guarda o desvio (k.o = original no tempo da chave); teclar continua (variação 3D 0,96×, provas/teclar_antes.png e teclar_depois_ombro20.png). Painel: "Somar à animação" (padrão) / "Substituir (pose fixa)". Chaves antigas sem original = "Substituir" (nada perdido). Rotações já eram desvio
- [x] "Por quê?" opcional ao gravar (campo porque) + botão "Resumo das minhas mudanças" salvo em edicoes/_resumo
- [x] Mão deitado/sentado: clique na palma dá a mão (6/5/8/25 s; mão escondida atrás do corpo não conta)
- [x] Setas quase paralelas na tela (< 25°) ou vistas de ponta: só a mais comprida aparece, a outra fica no anel/painel (quadril X e mão Y em 23 s passam)
- [x] Teste do tronco/cadeira: ponto de teste corrigido (tronco sem braços; cadeira em 25 s, onde aparece)
- [x] Grava sozinho ao soltar: confirmado (solta → gravar(true)); giro segue o arrasto na tangente do anel nos dois sentidos (auditoria 106 alças × 2 sentidos passa)

- [x] Perna dobrada de lado: coxa abre até 80° e gira ±80°, joelho até 150° dobrando no plano da coxa já girada (nada desfaz; comprimento 0,260 m fixo); deitado com joelho de lado ou levantado (provas/perna_de_lado.png)

## Fechado nesta entrega (multisseleção e pedidos juntos)
- [x] Multisseleção: Ctrl/Shift+clique soma/tira peças; clique simples volta a uma; Esc limpa. Arrasto livre, setas e anéis mexem todas (mesmo delta, cada uma no seu pivô); painel "N peças"; uma chave; um Ctrl+Z; linha do tempo e "Voltar ao original" valem para todas (provas/multisselecao.png)
- [x] Chaves na linha do tempo: clique seleciona, Ctrl/Shift+clique várias, Delete/Backspace apaga (salva no banco, Ctrl+Z volta). Arrastar chave(s) muda o tempo (encaixa no quadro, Shift livre, dica com o tempo, não cruza corte nem cai em outra chave do mesmo canal)
- [x] Resumo das mudanças: janela com ✕, Voltar, Minimizar (barrinha para reabrir), Esc e clique fora fecham, texto rola dentro
- [x] Setas do gizmo em modo Local (padrão; botão "Setas: Local/Global" no painel, tecla L): seguem o osso/objeto na pose ao vivo e o arrasto vai na direção desenhada. Anéis continuam como antes (punho e dedo já no espaço da peça)
- [x] Sem pulo ao clicar e segurar: a mão/braço anda o mesmo tanto que o mouse a partir de onde estava (antes pulava para o cursor); apertar e soltar sem mexer = 0
- [x] Ctrl+C / Ctrl+V de pose: copia as peças selecionadas; cola como "Substituir"; objeto junto com a mão volta na mão (relativo à mão); um Ctrl+Z. Limite: giros do corpo são colados como o mesmo desvio (não a pose final); espelhar (Ctrl+Shift+V) não feito
- [x] Setas do teclado sempre andam no tempo: ←/→ 1 quadro, Shift 1 s, ↑/↓ chave anterior/próxima

## Fechado nesta entrega (seleção mista, polegar, colar exato, raios)
- [x] Multisseleção MISTA (partes do Tito + objetos, vários objetos): Ctrl/Shift+clique soma; Ctrl+Alt+clique soma a peça de trás (copo atrás da mão); clicar sem Ctrl numa peça já selecionada arrasta o grupo (soltar parado = fica só ela). Arrasto livre, setas e anéis: o mesmo deslocamento NO MUNDO para todas (mão por IK e objeto por posição); o objeto anda o que a mão mais perto andou de verdade (copo não desgruda: desvio 0,03 mm em 8,7 cm). Anel: objeto gira em volta do pivô da peça principal. Uma chave, um Ctrl+Z; linha do tempo e "Voltar ao original" valem para tudo (provas/multisselecao_objeto.png)
- [x] Polegar: "Dobrar" agora atravessa a palma rumo ao mindinho (antes ia para cima/para fora), espelhado nas duas mãos; "Fechar mão" editado também fecha o polegar (provas/polegar.png). Mesma conta em aplicar.js (exportação). Chaves antigas do polegar (dR4.c) agora dobram para dentro: não convertidas (banco não mexido)
- [x] Ctrl+V cola a pose FINAL: giro da mão no mundo (palma/punho calculados = pose sem punho⁻¹ · giro copiado), posição real da mão, fechar mão e dedos falange por falange (canais novos "Falange 1/2/3 (ajuste)"); erro 0,01° e 0,0 mm em 3 pares de tempos. Objeto colado relativo à mão MAIS PERTO (duas mãos + copo), posição e giro
- [x] Tecla H / botão "Raios: mostrar/ocultar" (salvo no navegador); raios finos (1,8 px, ponta menor), alça sob o mouse engrossa (5 px)
- [x] Amarelo da seleção some ao desmarcar (materiais voltam ao original guardado, sem empilhar)
- [ ] Já falhavam antes desta entrega (iguais no HEAD): "Setas Local" eixo y (0 px) e clique no indicador em 23 s dá a mão; 404 de recurso no console

## Fechado nesta entrega (polegar anatômico, limites, objetos por nome)
- [x] Polegar ainda "pedindo carona" em 19,6 s: causa = chaves dele dR4.a=+0,8 (abrir para fora, no máximo), dR4.c≈−0,5/−0,6 (dobrar PARA TRÁS) e dR4.g=−0,8; com o eixo de a9e9325 o c negativo jogava a ponta para cima/fora. Novo modelo anatômico (Dobrar = para a palma, Opor = frente da palma), limites ≥ −10° para trás em dedos e polegar, arrasto livre segue a ponta na tela, anéis nos eixos reais, Ctrl+V do polegar resolvido no mesmo modelo (provas/polegar2.png). Banco não mexido
- [x] Objetos com chave por nome (o_mesa...), chaves antigas sNNNN traduzidas por tabela congelada (regra no base/ESTUDIO-EDICAO.md); teste com malha extra no personagem

- [x] Janelas laterais "Peças" e "Chaves" (Chaves segue a seleção; editar valor, modo, ease, porquê; apagar chave/controle; 👁/🔒; recolher e largura salvos) — provas/janelas.png

## Ficou aberto (próximas entregas, uma por vez)
- [ ] Anéis em modo Local de verdade para ombro/quadril/tornozelo/objetos (hoje só as setas)
- [ ] Ctrl+Shift+V colar espelhado
- [ ] Pé no colchão: hoje não há trava contra atravessar ao levantar o joelho deitado (na prova não atravessa); teste completo não rodado depois desta entrega
- [ ] Seleção do dedo: com a regra da palma, clicar no indicador em 23 s sem a mão selecionada dá a MÃO (teste 12/13). Decidir: dedo só depois da mão selecionada (como no zoom) ou palma menor
- [ ] Arrasto livre seguir a tela (direita/esquerda/cima/baixo pela câmera atual: eixo = vista × arrasto), teste em 4 direções × 3 câmeras
- [ ] Fechar a mão contínuo 0–100% (hoje "grip" é 0/1 na cena), % na tela, dedo a dedo sobre essa base
- [ ] Camada aditiva também para rosto/olhar/objetos (hoje absolutos = "Substituir")
- [ ] Revisar com imagem os "dois controles iguais" em ombro/quadril/tornozelo/objetos

## Lote 2 (só anotado)
- ←/→ quadro, ↑/↓ chave anterior/próxima, número digitado no painel, ângulo em graus durante o giro (nada de G/R/S estilo Blender)
- Arrastar losango na linha do tempo, Shift para seleção múltipla
- Interpolação por chave: Bézier / Linear / Constante
- Painel N numérico; Global/Local; anel branco de vista e trackball; ângulo na tela durante o giro
- Levar o editor genérico para base/estudio-edicao/ + base/ESTUDIO-EDICAO.md + registrar em base/LEIA-PRIMEIRO.md
- Regra: toda melhoria futura do estúdio vai para base/
