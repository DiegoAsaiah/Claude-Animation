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

## Ficou aberto (plano mudou: animação vai para o Blender)
- [ ] Deitado (6 s): cursor sobre a mão no peito ainda dá "Quadro"/nada em vez da mão
- [ ] Seta X do quadril não anda no sentido − no teste; seta Y da mão direita em 23 s pega a seta X (sobrepostas na tela)
- [ ] Seleção por clique do tronco e da cadeira no tempo testado cai em outra peça (ponto de teste)
- [ ] Teste do gizmo ajustado para "tamanho constante" (90 px nos 3 zooms; anel em elipse); rodar de novo
- [ ] Revisar sinais de "dois controles iguais" em ombro/quadril/tornozelo/objetos com imagem (só o punho e os nomes da cabeça/tronco foram conferidos)

## Lote 2 (só anotado)
- Atalhos estilo Blender: G/R/S + X/Y/Z + número + Enter/Esc, I / Alt+I, ←→ quadro, ↑↓ chave
- Arrastar losango na linha do tempo, Shift para seleção múltipla
- Interpolação por chave: Bézier / Linear / Constante
- Painel N numérico; Global/Local; anel branco de vista e trackball; ângulo na tela durante o giro
- Levar o editor genérico para base/estudio-edicao/ + base/ESTUDIO-EDICAO.md + registrar em base/LEIA-PRIMEIRO.md
- Regra: toda melhoria futura do estúdio vai para base/
