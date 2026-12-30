# Repositórios externos de animação — veredito e o que absorvemos (29/12/2026)

Os 7 repositórios abaixo foram lidos (SKILL.md, READMEs, referências, templates). Este arquivo diz **o que entra, o que fica de fora e por quê**, para nenhuma IA precisar reler.
Tudo aqui é escrita nossa, em resumo. Nada foi copiado. Licenças conferidas.

> Decisão de base: **não migramos o motor**. O nosso renderAt(t) já tem a mesma arquitetura do Remotion e do HyperFrames. Só trazemos técnica e regra.

**Motores do repositório (conferido em 29/12):** o principal é HTML com `window.renderAt(t)` + `window.pronto`, capturado por `base/captura.mjs` (Playwright). Existe também um projeto Remotion 4.0.242 só do episódio "limite" (`animacoes/limite/montagem`). Para todo o resto, as técnicas daqui valem no motor `renderAt(t)`. O `base/RENDER-FINAL.md` já tem desfoque de movimento por 9 amostras (`?mblur`): antes de criar outro, conferir se ele cobre whip-pan.

## Veredito

| Repositório | Licença | Decisão | Motivo |
|---|---|---|---|
| artemnovitckii/claude-animation-skills | MIT | **Absorver técnicas** (o mais útil) | `/stick-figure` é o mais parecido com o nosso caso: explainer narrado em cartoon, shots por tempo da voz, SFX gerados em código |
| haidrrrry/claude-remotion-skill | MIT | **Absorver as regras** (1 SKILL.md curto) | 10 regras de motion design; vale pela regra de *renderizar, ver os frames e corrigir* |
| remotion-dev/skills | Remotion (ver licença) | **Só consulta** | Depende do Remotion; mapas, SaaS, upgrade e licença paga não servem |
| wshuyi/remotion-video-skill | sem licença | **Não copiar** | Só serve a ideia de cena com tempo derivado do áudio; sem licença, reescrever |
| hypit-ai/hypit | Apache modificada (restrições comerciais) | **Só 3 guias de ofício** | O resto é plataforma de anúncio/UGC/"100 variantes" com IA paga |
| nexu-io/openmotion | Apache 2.0 | **Só a ideia de revisão** | App completo com chaves pagas; a skill director rende ~5 linhas de checklist |
| zhuyansen/awesome-claude-video-skills | — | **Ignorar** | Catálogo. Os testes dele mostram que Claude sem skill passa nas mesmas checagens. Indicou reelmimic, style-short e toon-pov como mais próximos do nosso caso |

## O que absorvemos

### Do artemnovitckii (MIT)
- Ajuste automático de tempo: ao trocar a gravação da fala, cortes e SFX se realinham sozinhos.
- Alinhar o roteiro com a transcrição (palavra por palavra) para a legenda de palavra amarela.
- Quebra de legenda: nunca deixar "a", "de", "o" soltos no fim de um bloco; bloco fica na tela até o próximo se o intervalo for < 0,5 s (senão a legenda pisca). **Implementado:** `base/ferramentas/legenda-blocos.py` (feito do zero, 11 testes).
- Whip-pan com cópias deslocadas, grão e vinheta: barato e serve no nosso compositor.
- SFX gerados em código: boing, riser, batimento, clang.
- Cortar o silêncio do começo da voz para o gancho cair no primeiro quadro; loudness −14 LUFS em duas passadas.
- Render em paralelo por shot.
- Expressões de rosto (olho espiral, olho X, sorriso de lado) e a fórmula **impacto = estrela + tremida + flash**.
- Contact sheet com a safe area do Instagram marcada (conferir quadros antes de renderizar).

### Do haidrrrry (MIT)
1. Nunca interpolação linear: todo movimento tem easing; entradas com spring.
2. Entrada anima 2–3 propriedades juntas (opacidade + deslocamento + escala). Fade sozinho é proibido.
3. Escalonar tudo, com 3–6 quadros de diferença entre itens.
4. Saída existe e é mais rápida que a entrada (~10 contra ~20 quadros).
5. Camadas por cena: fundo, elementos, tipografia, cor, grão e vinheta. Nunca fundo chapado.
6. Imagem parada recebe movimento lento de câmera (zoom 1→1.08 e pan).
7. Elemento parado >2 s "respira" (micro-movimento).
8. Todo tempo deriva do fps, sem número mágico de quadro.
9. Um objeto de tema único (cores, easings, fontes).
10. **Renderizar, extrair quadros, olhar, corrigir, renderizar de novo. Nunca entregar render sem ver.**

### Dos 3 guias do hypit (ler só o princípio)
**Som e mix**
- A fala manda. Música e efeitos abrem espaço em nome, número, afirmação e piada, e ocupam mais espaço nas pausas.
- Cada som adicionado precisa de um motivo. Não repetir o mesmo efeito a cada corte; variar quando muda o papel dramático do evento.
- Atar o som ao evento que ele responde (um SFX que segue a palavra, e não um tempo fixo).
- Corte de imagem não precisa cortar o som: o ambiente pode continuar entre planos do mesmo lugar.
- Silêncio planejado também é recurso.
- Ouvir o filme final com tudo junto. Normalizar prepara a fonte; o equilíbrio é decidido na mixagem.
- SFX dispara pela palavra ou pelo evento visível que ele responde (`posicionar_sfx` no `audio-shorts.py`), nunca por tempo fixo; a trilha abaixa mais nas palavras-chave (`trechos_ducking`).

**Legenda (guia lido inteiro)**
- Nunca separar em dois blocos: nome próprio composto, negação + palavra seguinte, artigo + substantivo, preposição + objeto, número + unidade. Implementado em `legenda-blocos.py`.
- Conferir a legenda sobre quadro claro **e** sobre quadro escuro, e que ela nunca cobre rosto.

**Direção (guia lido inteiro)**
- Cada trecho tem uma intenção, com 1–2 detalhes decisivos (não encher de detalhe).
- Take não começa nem termina em pose congelada: o personagem já está em movimento quando o plano abre e ainda está quando corta.
- Cortar em fim de frase, não no meio da fala.

**Motion graphics**
- Derivar movimentos relacionados da relação que eles mostram (o ponteiro chega no botão; a etiqueta segue o objeto). Aplicado à fita: ela sai da mão de quem prometeu e termina na mão de quem recebeu.
- Julgar no tamanho de entrega e no quadro seguinte, inclusive logo depois do movimento mais forte.

**Short drama (só o princípio)**
- Cada trecho tem um papel dramático: alguém quer algo, outra pessoa muda o sentido, uma ação gera consequência, ou uma revelação muda o que o público entende.
- Conferir **causalidade**: quem age, o que mudou e por que o próximo plano vem.

### Do openmotion (checklist de revisão)
- Testar primeiro o trecho de maior risco, incluindo o meio e o final, e não só a abertura.
- A mudança importante do personagem/objeto precisa ficar legível mesmo quando enquadramento, oclusão e câmera mudam.
- Conferir fases visíveis da ação contra eventos reais de áudio. Quadros e carimbos de tempo não provam sincronia percebida.
- Se só a cor mudou e nenhuma relação mudou, não chame de animação concluída.

**Da skill director (lida inteira)**
- Antes de animar, escrever uma frase: "o que o espectador vai viver" neste trecho.
- Ação-chave com forma de tempo: antecipação → movimento → contato → follow-through → pausa.
- Punch-in (zoom de ênfase) não pode engolir a atuação: rosto e gesto continuam inteiros no quadro.
- Em cada corte, anotar: último estado do plano A, primeiro estado do plano B e o som que atravessa o corte.
- Rascunho animado (tempo e poses) antes de polir; não polir quadro de cena que ainda pode mudar.
- Revisão: estrutura antes de detalhe. Quando funciona, parar; não empilhar efeito.
- Gag repetida volta mais curta a cada vez.
- Não repetir na legenda o texto que a cena já encena.

## Itens implementados a partir dos repositórios (todos na main)
Vieram dos relatórios de leitura dos repositórios; cada linha diz onde está o código.
- **Decupagem de referência:** **implementado** em `base/ferramentas/decupar.py` (testado em `A.cidade.das.trocas.mp4`: 37 cortes, `decupagem.md` e `grade.png`).
- **Transcrição por palavra:** **implementado** em `base/ferramentas/palavras-tempo.py` com faster-whisper (CPU), no lugar do WhisperX (que pede PyTorch/GPU). Testado em 30/12 com voz Puck real (`shorts/veridiana/voz/narracao_72s.mp3`, modelo `small`, CPU, ~26 s para 72 s de fala, ~7% de palavras diferentes do roteiro); `--roteiro` agora alinha palavra a palavra e deixa a grafia 100% certa.
- **Tabela de easing e springs:** **implementado** em `base/animacao-2d/movimento-2d.js` (`EASINGS`, `SPRINGS`, `spring()`).
- **Whip-pan / motion blur 2D:** **implementado** em `base/animacao-2d/movimento-2d.js` (`whipPan` com 9 cópias deslocadas para Canvas 2D; `?mblur` do `RENDER-FINAL.md` cobre câmera 3D).
- **Escala perceptual nos zooms:** **implementado** em `base/animacao-2d/movimento-2d.js` (`zoomPerceptual`).
- **Pausa imóvel depois de movimento rápido:** **implementado** em `base/animacao-2d/movimento-2d.js` (`tempoComPausa`).
- **SFX 2 a 3 quadros antes do impacto (30 fps) + SFX em código + −14 LUFS / true peak −1 dBTP em 2 passadas + corte de silêncio + realinhamento + SFX por palavra/evento + ducking em palavra-chave:** **implementado** em `base/ferramentas/audio-shorts.py` (`antecipar_sfx`, `gerar_sfx`, `normalizar_lufs`, `medir_lufs`, `cortar_silencio`, `reajustar_tempos`, `posicionar_sfx`, `trechos_ducking`). O modelo `animacao-2d/sintese-mix-2d-modelo.py` também saiu de −16 para −14 LUFS / TP −1 em 2 passadas.

## Checklist único para a revisão (usar junto com `CHECKLIST-REVISAO.md`)
- [ ] A fita (ou objeto simbólico) nasce de quem promete e termina em quem recebe; passa na frente ou atrás de forma consistente entre planos.
- [ ] Nenhum plano corta rosto ou personagem; legenda sem palavra solta no fim e sem texto cortado.
- [ ] Cada cena tem um papel: quem quer o quê, o que mudou, por que o próximo plano vem.
- [ ] O trecho de maior risco foi testado primeiro (meio e final, não só a abertura).
- [ ] Entradas com 2–3 propriedades, saídas mais rápidas, sem movimento linear.
- [ ] SFX 2–3 quadros antes do impacto e pausa parada depois do movimento rápido; sem o mesmo SFX repetido por hábito.
- [ ] Fala clara nas palavras importantes; voz 10–15 dB acima da trilha; música abre mais espaço nas palavras-chave; −14 LUFS e true peak ≤ −1 dBTP (2 passadas).
- [ ] Cada SFX amarrado a uma palavra ou evento visível (não a tempo fixo).
- [ ] Legenda não separa nome, negação, artigo+substantivo, preposição+objeto, número+unidade; legível em quadro claro e escuro; não cobre rosto; não repete o texto que a cena já mostra.
- [ ] Cada trecho tem uma frase "o que o espectador vai viver" e uma intenção com 1–2 detalhes decisivos.
- [ ] Ação-chave com antecipação → movimento → contato → follow-through → pausa; take não começa/termina congelado; corte em fim de frase.
- [ ] Punch-in não corta rosto nem gesto.
- [ ] Em cada corte: último estado / primeiro estado / som que atravessa anotados.
- [ ] Rascunho animado aprovado antes de polir; revisão de estrutura antes de detalhe; parou sem empilhar efeito.
- [ ] Gag repetida volta mais curta.
- [ ] Contact sheet com safe area conferida e quadros extraídos e olhados antes de entregar.

## O que NÃO entra
Remotion como base, hypit e openmotion como sistemas, geração por IA paga, clonagem de voz, mapas, cartões de promo, estilos de visual de outros canais (Roblox, Sims, Vox, 3D), 30 fps fixo e a voz Kokoro/ElevenLabs.

## Aviso
Skills de terceiros executam scripts. Antes de instalar qualquer uma, ler os `.sh` e `.py`. As cópias de trabalho da leitura não foram guardadas aqui: reclonar os repositórios originais se precisar conferir.

## Links
- https://github.com/artemnovitckii/claude-animation-skills
- https://github.com/haidrrrry/claude-remotion-skill
- https://github.com/remotion-dev/skills
- https://github.com/wshuyi/remotion-video-skill
- https://github.com/hypit-ai/hypit
- https://github.com/nexu-io/openmotion
- https://github.com/zhuyansen/awesome-claude-video-skills
