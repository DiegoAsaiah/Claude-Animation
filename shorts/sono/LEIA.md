# sono — status

Animação pronta para o revisor-asaiah (sem som mixado, sem vídeo exportado).
Rodar: abrir `shorts/sono/cena.html` no player (`?t=` para pular). Tempos em TEMPOS.md.

## Detectores (vídeo inteiro, rodada 4 de correções — achado 11 sem sobrancelha extra, 26/12 — mesmos números das rodadas 1 e 2)
- checa-colisao (15 fps, tol 2 cm): **0 achados**.

```
checa-colisao · shorts/sono/cena.html · 0–64.30 s a 15 fps · tol 2 cm
  personagens: tito(12 partes)
  0 achado(s)
  (nenhum achado)
```
Obs.: o travesseiro entrou em `ignorar` (a cabeça afunda ~10 cm nele quando ele está deitado, de propósito: travesseiro macio). As canelas que passavam pelo colchão ao girar as pernas para fora (7,3–7,7 e 57,5–58,1) foram corrigidas: os pés sobem por cima do colchão no meio do giro.

- checa-velocidade (30 fps, 30 cortes declarados): 3 achados, todos explicados:

```
  tempo (pág.)    | pior em | personagem | parte       | problema | valor
    7.00–7.77    |    7.37 | tito       | cabeca      | rápido demais | 2.40 m/s
   55.10–55.77   |   55.47 | tito       | 3 juntas    | rápido demais | 4.00 m/s
   57.33–58.00   |   57.67 | tito       | cabeca      | rápido demais | 2.14 m/s
```

| tempo | parte | valor | explicação |
|---|---|---|---|
| 7,00–7,77 | cabeça | 2,40 m/s | b2: sai de deitado ao comprido para sentado na beira, girando as pernas para fora (2,0 s, com sm()); a cabeça anda ~1,4 m do travesseiro até sentado. Mesmo valor que o revisor já aceitou na rodada 1. |
| 55,10–55,77 | 3 juntas | 4,00 m/s | b9: queda de exausto de costas na cama, girando para deitar ao comprido (1,2 s, antes 0,85 s; antecipação 54,6–54,8). Intencional. Não há mais "salto de pose". |
| 57,33–58,00 | cabeça | 2,14 m/s | b10: mesmo movimento do b2 (deitado → sentado, 2,0 s). Caiu de 2,40 para 2,14. |

Sumiram: 8,77 (arranque dos cotovelos no espreguiçar), 10,9 (braços voltando rápido antes do corte), 35,8/38,57 (cotovelo no joinha) e o salto de pose de 55,3.

## Mudanças da rodada 1 de correções (ver REVISAO.md e provas/)
- Luz da tela do notebook à noite: 1,6 → 0,2, alcance 1,6 → 0,9 m; tampa mais escura (#6f8fb8). Pele marrom volta.
- Plano TOR (b8) subiu e recuou: cabeça inteira.
- Cartões passaram para a faixa de baixo (top 78%), menores: nunca cobrem o rosto.
- b10: corpo 3/4 (yaw 0,5) e olhos na lente (mistura 0,5 s, 58,3–58,8); aceno menor no "sim".
- Joinha: close JOIA 36,2–39,5 (insert 3,3 s), punho de lado e polegar para cima.
- Torrada: insert TORC 40,35–41,85 (1,5 s) da torrada caindo no chão; a reação dele passou para depois do insert.
- Microssono 32,5: olhos juntos (alvo longe), abertura máx. 1,1, olhar esquerda → direita 32,4–33,5 (1,1 s).
- Cama: deitado ao comprido, cabeça no travesseiro (b2, fim do b9, b10); ao acordar gira as pernas para fora e senta.
- Queda (b9): plano CAMA3 perto da cama a partir de 54,0. A queda é DE COSTAS (texto antigo dizia isso, mas a pose antiga tombava errado).
- Espreguiçar (b2): os dois braços para cima em V, em cima 9,4–10,35.

## Sons (tempos da página)
- despertador 5,3–7,0; bocejo/espreguiçar ~8,3
- digitação 11,4–13,9 e 15,4–16,0
- copo arrastado/pego 19,9
- vibração do celular 22,8–24,0; bufada 24,2; empurra celular 26,1
- tranco do microssono 31,25
- "plim" da torradeira 40,0; torrada no chão 40,95
- cadeira arrastando 49,6–50,6; passos 51,1–53,2
- molas da cama 54,0 e queda 54,8–56,0
- música que desacelera conforme o cansaço cresce

## Mudanças da rodada 2 de correções (achados 10–12, ver REVISAO.md e provas/)
- Legenda: quando há cartão na tela, 1 linha só (encolhe para caber); nunca encosta no cartão.
- Close JOIA: sorriso torto (mTorto -1, mCurve .3) + sobrancelha do mesmo lado sobe 36,4–36,9; sobrancelhas desenhadas por cima da franja só nesse close.
- b9: corte para CAMA3 em 53,0; CAMA3 p (1,6 1,5 -1,4), alvo (,35 ,85 -2,5), f 78: cabeça inteira, rosto 3/4.
- Detectores depois: colisão 0; velocidade os mesmos 3 explicados (7,00 · 55,10 · 57,33).

## Som (26/12) — prévia, nada escolhido
- 3 opções de música, despertador, microssono e torrada em `som/opcoes/` (README com fonte/licença/duração). Todos gerados por `som/fonte/sintese.py` (numpy, obra própria, sem samples, sem ElevenLabs).
- Apoio em `som/efeitos/` (sem escolha): molas_sentar (6,45 e 56,7), teclado (11), copo_pega (19,9), celular_vibra (22,8), celular_desliza (26,1), tranco (31,2), cadeira (49,4), passos (50,6), molas_queda (54,8), ambiente.
- Prévia `som/mix_previa.wav` (opção 1 de cada; `mix.py`): voz -17,0 LUFS (pico -1,4), música -29,5 LUFS (12,5 dB abaixo), some no apagão 30,1–31,25. Mix: -19,2 LUFS integrado, true peak -1,5 dBTP, LRA 13,8 (loudnorm/ebur128). O mix fica abaixo de -17 porque a medida inclui os trechos sem fala.
- Falta: bocejo (precisa voz; não gerado) e plim da torradeira separado (está dentro da torrada). Sem vídeo exportado.

## Estúdio ao vivo (26/12)
- Slug `7791f7b5-c0ff-4320-803e-b9a55d241def` · https://claude.ai/artifact/FmNamVHUB19BB2uyR1HoqQ (privado, db notas/sons/diario).
- Atualizar: `sh shorts/sono/estudio/montar.sh` (cena + base + three + `stems.py` gera base.mp3 e sons/<id>_N.mp3) → publish_files patch no mesmo slug.
- db `sons/{musica,despertador,microssono,torrada}` {escolha:null até ele escolher}; a página toca a escolhida (ou a 1, com aviso "sem escolha").

- **Estúdio de edição** (o Asaiah anima): shorts/sono/edicao/ · artifact slug a912fb05-427d-48f9-9148-4a3eabf01a51 · https://claude.ai/artifact/MsvaYfgVEmY1iyGKpwy8Hv (db edicoes). Atualizar: `sh shorts/sono/edicao/montar.sh` e publish_files patch.

## Estado final (27/12/2026)
- Pronto e exportado: `saida/sono_final.mp4` (fora do git), sombras corrigidas, olheiras sutis, editor "Sem limites".
- Estúdio de edição (artifact): a912fb05-427d-48f9-9148-4a3eabf01a51.
- Programado no Buffer: Instagram (Reels) e TikTok, 01/01/2027 08:00. YouTube: o Asaiah programa, 28/12 12h.
- Tudo juntado no main. Falta: nada, só acompanhar a publicação.
