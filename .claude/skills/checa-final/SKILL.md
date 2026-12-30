---
name: checa-final
description: Checagem automática OBRIGATÓRIA antes de mandar qualquer cena ou vídeo 2D para o Asaiah ou para o revisor: quadro (zona vermelha, partes cortadas, determinismo), colisão, velocidade e o vídeo final (congelado, preto, flash, fim seco), com tira comparativa contra a referência. Use sempre ao terminar uma cena, uma parte ou um render.
---
Responda em PT-BR, curto. Origem: edenfunf/reelmimic e haiderfarooq3/toon-pov (MIT), reescrito por nós.

## Na cena (antes de render)
1. `node base/ferramentas/checa-colisao.mjs <cena.html> [fps=30]` → 0 achados (contato intencional declarado em `__cena.contatos`).
2. `node base/ferramentas/checa-velocidade.mjs <cena.html>` → 0 achados.
3. `node base/ferramentas/checa-quadro.mjs <cena.html> [fps=10]` → legenda/escrita fora da zona vermelha, texto sem cobrir rosto, cabeça/mão/personagem sem corte na borda (corte intencional só declarado em `__cena.permitirCorte = [{quem, partes, t0, t1, motivo}]`, um por take, com o motivo de direção), objeto segurado na mão, sem pulo de tamanho >4× entre cortes, determinismo 0.
- Prova de que o detector enxerga: na cena 2D de referência `q=colisaoTeste=dudu`/`chao` e `q=quadroTeste=texto`/`segura` TÊM que dar achado.

## No vídeo final (depois do render, antes de entregar)
4. `python3 base/ferramentas/checa-final.py final.mp4 --saida pasta` → sem congelado >1 s, preto no meio, flash branco nem fim seco em preto. Olhar as tiras PNG geradas.
5. Comparar o trecho-chave com a referência: `python3 base/ferramentas/checa-final.py tira nosso.mp4 --vs ref.mp4 --de 3 --ate 5 --saida tira.png`.

## Regras
- **Nunca entregar render sem ter aberto os quadros** (tiras / folha de contato). Achado sem explicação = reprovado.
- Não afrouxar detector para zerar: corrigir a cena, ou explicar o achado por escrito.
- Toda correção leva prova antes/depois (regra REVISOR COM PROVA do CLAUDE.md).
- O detector não vê "pop" de pose ou de boca: isso é no olho.
