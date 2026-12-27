# RENDER FINAL — obrigatório na exportação de todo vídeo

Vale para toda cena three.js. Fica só na exportação (`cena.html?render=1`); editor e estúdios ficam sem isso, para continuarem rápidos e iguais.

## 1. Path tracing ou substituto
- Path tracing (three-gpu-pathtracer) só se houver GPU de verdade. No contêiner da nuvem só há CPU (SwiftShader): seriam dezenas de horas para ~2000 quadros, e o material toon do personagem não combina com ele.
- Sem GPU, usar o substituto, que é o padrão:
  - PCFSoftShadowMap: sol com 2048 e raio 4; lâmpada com 1024 e raio 5;
  - GTAOPass com raio .35, blendIntensity .55 (.8 escurece cantos e bordas da tela);
  - OutputPass no fim (sem ele a imagem sai escura);
  - à noite: lâmpada ×1,9, um brilho no vidro (esfera Basic com opacidade .35) e uma luz de preenchimento quente (#ffc070, .55).
- Tempo: 1,7–3,3 s por quadro, ~35–45 min com 4 processos.
- Antes de exportar, testar 3 quadros (dia, noite, apagão), com e sem o render, numa só imagem.

## 2. Sombras que já bugaram (Sono, 27/12) — fazer assim desde o início
- Paredes, rodapé, batente, porta, janela, chão e planos grandes só RECEBEM sombra (`castShadow = false`). Uma parede jogava uma faixa diagonal dura no outro cômodo.
- A câmera de sombra do sol tem que cobrir a caixa do cenário inteiro. Calcular left/right/top/bottom/near/far a partir dos 8 cantos da caixa, no espaço da câmera de sombra, e recalcular a cada quadro. Uma caixa fixa de ±3,5 m na origem cortava a sombra em blocos.
- Bias: sol −.0004 com normalBias .03; lâmpada −.001 com normalBias .03, e near .05 / far 6.
- O rosto (cabeça) não faz nem recebe sombra própria (regra do "monóculo").
- No AO, esconder sprites, contornos (BackSide), materiais Basic e tecidos finos (lençol). Eles fazem faixas escuras.
- Nada de manchas no rosto: blush desligado (`bochecha: false`); olheiras só bem embaixo do olho e disfarçadas (ver GOSTO).

## 3. Conferir
- ffprobe: resolução, fps, número de quadros, duração e áudio.
- Olhar 1 quadro de cada plano (dia/noite/apagão) antes de entregar.
- O vídeo nunca vai para o git (`saida/` no gitignore).
