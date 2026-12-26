# PASSAGEM — sono (animador, rodada 1 de correções)

O animador parou pelo limite de ~150 mil tokens antes de corrigir os 9 achados de REVISAO.md. Nenhum achado foi corrigido ainda e nenhuma prova DEPOIS foi gerada.

## Estado
- cena.html no commit 7a75e7b. checa-colisao dá 0 achados e checa-velocidade dá 4, explicados no LEIA.
- Para rodar os detectores, crie o link `ln -s /home/user/claude/base/node_modules base/node_modules` e apague antes do commit.
- Sonda de posições: `/tmp/claude-0/s/726547810303/scratchpad/sonda.mjs <ini> <fim> <passo>` imprime as posições de cabeça, mão direita e mão esquerda (não sobrevive a reinício).

## Onde mexer em cena.html
1. Rosto branco: luz `tela` do notebook (PointLight perto do rosto). Intensidade ≤ .2, distância curta. Escurecer a cor da tampa.
2. b8 corta a cabeça: plano `TOR` em PL/camera (p(.15,1.25,1.65) a(.3,.7,-.1)). Subir `a.y` para ≈.95 e recuar.
3. Cartões tapando o rosto: `#card` está em top 26%. Nos beats b6–b8, mover para a faixa livre ou mudar a câmera.
4. b10 (56–62.8): `P.olhar` = posição da câmera, `yaw` 3/4 (≈ -.6). O aceno e o balanço de cabeça já existem em 60.45 e 60.95; conferir após mudar os tempos.
5. Joinha 36.5: novo plano em PL (insert ≥ 0,8 s), com o corte declarado.
6. Torrada 40.0–41.5: novo plano insert ≥ 1,5 s apontando para o chão em (.72,0,.62).
7. 32.5: olhos no mesmo alvo e olhar da esquerda para a direita ≥ 1 s.
8. b2/b10 deitado: BED.hip e hipD. Deitar ao comprido, cabeça no travesseiro.
9. Queda 55.3: plano mais perto (variante de CAMA2) ou corrigir o texto do LEIA.
- Extra: espreguiçar do b2 com os dois braços para cima (UPL/UPR, ANL/ANR).

## Provas exigidas
Para cada achado N:
- `provas/N_depois.jpg`, no mesmo tempo, câmera e tamanho do `N_antes`;
- `N_lado.jpg`, feito com `ffmpeg -i antes -i depois -filter_complex hstack`.
- Para movimento, folha a 15 fps do trecho, com `base/captura.mjs`.

Depois: rodar os dois detectores no vídeo inteiro e colar as tabelas no LEIA, atualizar TEMPOS.md e marcar no REVISAO.md "corrigido, aguardando revisor".
