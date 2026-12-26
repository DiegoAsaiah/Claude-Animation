# Reflexo — estado

Short de 51 s (v2 ritmo lento; era 30 s): o reflexo de Tito se atrasa 1 s, depois se adianta 1 s, acena sozinho e dá "Bom dia!". Loop: o último quadro é igual ao quadro 0.

- `cena.html`: cena 3D (Reflector de verdade, Tito + reflexo espelhado), título e legendas (a chamada para comentar é FALADA, sem cartão). A tabela `FALAS` no topo = tabela `VOZ` de `som/fonte/mix.py` (inícios) + `voz/falas.json` (durações). Mudou um tempo? Mude nos dois e rode `python3 shorts/reflexo/som/fonte/mix.py`.
- `som/mix.wav`: mix final (-16 LUFS, pico -2 dBFS), já sincronizado com as FALAS.
- `estudio/`: Estúdio ao vivo. Rode `sh shorts/reflexo/estudio/montar.sh` depois de mexer na cena ou no som.
- `PLANO.md`: roteiro em 10 beats.

## Detectores (última rodada)
- checa-colisao (v1, 30 s): 0 achados. O gancho declara os 2 Titos, a mão direita segurando a escova (contato) e ignora a escova do reflexo (ocupa o mesmo lugar da do Tito, só aparece no espelho). O cabelo 'fios' é marcado `semColisao` (nascia depois do gancho e virava "cenário": era isso que deixava o detector lento demais).
- checa-velocidade: só "some de repente" de peças paradas do cenário (bancada, pia, copo, tapete) saindo pela borda do quadro com a câmera andando devagar nos planos; nada liga/desliga. Os trancos da mão esq. (5,6 s e 8,1 s) foram resolvidos trocando o modo da mão só com a mão no alto (6,2–7,6 s).
- O reflexo fica invisível fora do espelho, então os detectores só medem o Tito real; o reflexo usa a mesma tabela com t deslocado.

## Expressividade (26/12)
- Camada expressiva em `estado()` ("CAMADA EXPRESSIVA"): sobrancelhas 1,7x, uma sobrancelha só no "Ué?" e no "Tá… atrasado?", encolhe→salta p/ trás com squash nos sustos (3,5–5,5 · 10,1–11,3 · 19,6–21), pupila menor, boca O, careta larga, ombros de medo e boca tremida (12,8–14,6 e "...Bom dia?"), desconfiança com olhos a 55%. Reflexo: sorriso malicioso torto (12,3–13,45), aceno com sorriso largo, "Bom dia!" exagerado. Tempos das falas e som intactos.
- Detectores depois disso: colisão 0; velocidade só os "some de repente" do cenário (explicados acima).
- Atenção: o cabelo 'fios' cobre parte das sobrancelhas nos closes; se o Asaiah achar fraco, descer as sobrancelhas no personagem.

## Chamada falada (26/12)
- Nota do Asaiah: chamada para comentar tem que ser dita, não escrita. Cartão removido. Fala `f9_chamada` (Achird, take próprio: `SO=f9_chamada python3 shorts/reflexo/voz/fonte/gerar.py`, depois `cortar.py`; pausas encurtadas no corte; transcrição conferida) em 24,25 s (3,73 s).
- Cena 24,2–28,55: meio passo para trás (braço esq. não varre a bancada), vira 3/4 (YAW_C) para o plano novo C_PUBLICO, olhar tipo 'camera' (mistura 0,5 s), sobrancelha levantada/boca torta, acena no "sim", balança no "não"; corte para o plano do loop passou de 27,5 para 28,0. O reflexo (t+1) vira 1 s antes, coerente com o "adianta".
- Mix: música -27 dB sob a fala; -15,7 LUFS, pico -2,0. Detectores 22–30 s: colisão 0; velocidade só "some de repente" do cenário.
- Legenda amarela segue proporção de letras: "Comenta" fica aceso um pouco além do áudio (~0,2 s).

## v2 ritmo lento (26/12) — nota "muito rápido, mal dá pra entender"
- Cena de 30 → 51 s pela tabela v2 do PLANO. Técnica: a atuação antiga ficou em `estado0(t antigo, T real)`; a tabela `WK` [antigo, novo] estica cada trecho (causa ≥1 s, olhar ≥1,2 s, reação 1,5 s, careta/sorriso segurados). Falas, respiração, piscar, escovar e tremidos usam o tempo REAL (frequências fechadas em 51 s → loop sem salto); chaves do braço convertidas com `Wi()`. Reflexo segue com atraso de 1 s real (F0 = Wi(18)+1, F1 = Wi(21,6)).
- Novo: olha a própria mão subindo (b3, 9,3–10,9) antes de olhar o espelho. Câmera: 16 planos parados (sem andar), no máximo 1 corte dentro de cada batida. Título 0–4 s.
- Som: `mix.py` com os novos tempos; música e ambiente esticados em laço com emenda cruzada (fim cruza com o fim original → emenda no começo). -15,7 LUFS, pico -2,0.
- Detectores v2: colisão 0 (51 s, 15 fps); velocidade 0 (havia 1 arranque da cabeça em 17,9 por quebra da tabela no meio do susto: nó movido para 10,1→17,8). Folha de contato 1 q/s conferida.

## Publicação (26/12)
- Exportado (51 s, 1080x1920, 60 fps, CRF 16, AAC 320k; arquivo fora do repo, que é público).
- Buffer: Instagram (reel) e TikTok agendados 31/12 08h. YouTube recusado (limite de 1 por dia já usado hoje): o Asaiah posta o Short à mão hoje.

## Pendente
- Asaiah ligar os Shorts ao vídeo longo da telecinese no Studio ("Vídeo relacionado"); se ele mandar o link, pôr na descrição dos posts agendados.


- Estúdio ao vivo: https://claude.ai/artifact/Pa1tfRNmGNacxDnLTgMUHv (artifact b6c524d4-2b7c-496c-994e-981a39d716b1, db de notas). Aguardando revisão do Asaiah.
