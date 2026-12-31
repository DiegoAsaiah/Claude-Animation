---
name: estilo-vitinho-2d
description: Como fazer um Short 2D narrativo no estilo do canal @Aprendendocomvitinho (ritmo, roteiro, câmera, som, legenda, motor do repo Claude-Animation). Usar antes de criar roteiro ou animação 2D "estilo Vitinho" para o Recorte em Cena.
---
# Estilo Vitinho (2D) — estudado em 30/12/2026

Fonte: repo `DiegoAsaiah/Claude-Animation`, `base/animacao-2d/`. Ler `LEIA-OBRIGATORIO.md` e `CHECKLIST-2D.md` (18 itens) antes de produzir; decupagens em `decupagens/*/decupagem.md` + `grade.png`.

## Regra sobre repetir o canal
Pode repetir título, premissa, nomes e ideia que deram certo, com nosso tom e sem copiar texto, arte, áudio ou personagens.

## Números medidos (3 vídeos)
| Vídeo | Duração | Cortes | Média | Gancho |
|---|---|---|---|---|
| A cidade das trocas | 146,5 s | 37 | 3,96 s | "Nesta cidade, você pode trocar…" + lupa |
| Nesta cidade ninguém mente | 174,7 s | 45 | 3,88 s | zíper na boca, plano de 0,6 s |
| O dia apagado | 159,2 s | 55 | 2,89 s | "todo aniversário, você pode apagar um dia" |
Fala: ~206 a 242 palavras/min. Alvo visual do repo: algo muda a cada 1,8–3,5 s (planos longos têm zoom/pop dentro).

## Roteiro (6 atos)
1. Regra impossível nos primeiros 0–4 s ("Nesta cidade…").
2. 2–3 exemplos cômicos da cidade vivendo a regra.
3. Meta pessoal e emocional + pista plantada (Chekhov).
4. Protagonista age pelo jeito óbvio e erra/perde.
5. Silêncio e virada que usa a pista.
6. Payoff emocional + frase final esperta. Sem "deixa o like".
Narração em 1ª pessoa, calma e ágil; pausa de 0,35–0,5 s só antes da palavra da virada. Truques vistos: quarta parede com voz real (Trocas); confissão "eu não menti, só nunca disse que não fui eu"; dois cachorros tortos (escada de 3).

## O que se vê na imagem
2D vetorial chapado, contorno escuro, cabeça grande (~metade do corpo), olhos grandes com brilho, pupila encolhe no susto. Pose a pose (troca seca), não braço balançando. Um assunto grande no centro; fundo simples e rico.
Recursos: close extremo; círculo vermelho no detalhe; lupa; inserts POV só das mãos; vista de cima do objeto; costas olhando a multidão; multidão em P&B com 1 colorido; sépia no passado; whip-pan com borrão; mosaico 3x2; máscara de binóculo; pilha de Polaroids; placa/etiqueta/calendário/barra de carregar; balão de pensamento; contador "x2".
Legenda: 2–3 palavras, branca com contorno preto, palavra ativa amarela (#FFD60A), ~80% da altura.

## Som
SFX a cada 1–2 s amarrado à ação (whoosh no whip, pop, lápis, obturador, sino, tique). Trilha em 4 climas (curiosa, tensa, emocional, fecho). Queda quase total do som no choque. Voz ≥10 dB acima; −14 LUFS, pico −1 dBTP em 2 passadas.

## Motor pronto no repo (`base/animacao-2d/`)
- `movimento-2d.js` (`window.Mov2D`): EASINGS, spring, zoomPerceptual, entradaSaida, whipPan/whipPanCSS, respiracao, impacto, olhoEspiral, olhoX, sorrisoDeLado. Atenção: `tempoComPausa` ignora `durPausa`.
- `personagem-2d-padrao.js`: `criaPersonagem2D(fnPose, cfg)`, frente/costas/perfil, `humor()`, footPlant, headLead, grip.
- `cena-2d-referencia.html`: CORTES, FALAS, setCam, sépia, whip, legenda, `renderAt(t)`.
- `sintese-mix-2d-modelo.py`: banco `mk_*` e loudnorm em 2 passadas.
- Ferramentas: `base/ferramentas/decupar.py`, `checa-colisao/velocidade/quadro`, `legenda-blocos.py`, `palavras-tempo.py`. No Windows `comum.mjs`/`exporta.mjs`/`confere-regras.mjs` montam caminho errado (usar `fileURLToPath`; não testado).

## Decisões registradas no repo (confirmar com ele se mudar)
30 fps; uma voz só (Puck) e Tito narrador; explicar mostrando a ação, não com cartão explicativo; publicar 12:00; só exportar com "pode exportar".

## Originais (vistos em 30/12/2026)
Release `videos-vitinho-ref` do repo (`gh release download videos-vitinho-ref -R DiegoAsaiah/Claude-Animation`): os 3 mp4, 720x1280, 30 fps. Áudio: -13,9 / -16,0 / -16,8 LUFS, picos -1,3 a -2,0 dBFS. Apagar depois de usar.
Visto em quadros (1 por segundo e trechos a 10 por segundo): câmera com aproximação lenta quase sempre; troca de plano com borrão forte de ~0,2 s; punch-in no detalhe com círculo vermelho que cresce; boca com poucas formas; cada personagem pisca por conta própria; braço muda de pose em 2-3 quadros com transição; porta/objeto animados de verdade; legenda em bloco de 2-3 palavras que surge com fade e acende palavra por palavra (fica salmão no trecho de voz real); fonte tipo Poppins (aparência); marca d'água no canto superior direito; cenário desenhado sob medida para quase toda batida.
## Limite
Áudio não é ouvido por mim (só medido): voz, trilha e efeitos o dono do canal precisa julgar. Quadros amostrados, não os ~14 mil. personagem-2d, cena de referência e mix lidos em parte.

## Motor SVG (30/12/2026)
Ver `base/animacao-2d-svg/LEIA.md`: motor novo em SVG puro, aprovado em teste; preferir ele para Shorts neste estilo.

## Vídeo aprovado de referência: `animacoes/balao-mentira/` (30/12/2026)
Ler o `LEIA.md` e o `CONTRATO.md` de lá antes de produzir um novo: processo, 5 subagentes, voz Puck, revisão, miniatura e publicação. Copiar o motor de lá.
