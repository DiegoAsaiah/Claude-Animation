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

## 4. Melhorias gráficas na cena (27/12/2026, lobo-orca). Padrão para toda cena nova
- **Receita pronta (modelo): `base/estudio-edicao/modelo-cena.html`** — os 15 efeitos ligados por padrão, sem nada de vídeo; copiar como `cena.html` do projeto e trocar o que está marcado "TROCAR". Prova no estúdio: `node base/estudio-edicao/teste-efeitos/prova-modelo.mjs` → `base/estudio-edicao/provas/modelo-*.png`. O lobo-orca é só o exemplo real onde a receita nasceu.
- **Céu HDRI** (Poly Haven, CC0, 1k): `cena.environment` via PMREM, `environmentIntensity` ~.22. Dá reflexo de verdade na pele molhada. Em chão fosco (areia), usar `envMapIntensity` .25, senão clareia demais.
- **Pós-processamento** com EffectComposer: RenderPass → GTAOPass (raio .22, blend .45) → UnrealBloomPass (.28 / .45 / limiar .92) → BokehPass (foco = distância câmera→personagem, abertura .0004) → cópia final. Desliga com `?fx=0` e cada efeito com `?ao=0`, `?bloom=0`, `?dof=0`, `?env=0`.
- **Armadilha das cores:**
  - Com OutputPass a imagem sai lavada: o fundo e os shaders próprios ganham tone mapping duas vezes.
  - Solução: os alvos do compositor se passam por tela (`isXRRenderTarget = true` e `texture.colorSpace = SRGB`), e o último passo é uma cópia simples (ShaderPass(CopyShader)). Assim a cena sai com as mesmas cores do render direto.
  - Não pôr `colorspace_fragment` em ShaderMaterial aditivo (feixes de luz), senão eles somem.
- **Funciona com o split de tesoura (meio ar, meio água):** `r.render` é trocado por `comp.render()`. A cópia final respeita a tesoura da tela.
- **Path tracing (three-gpu-pathtracer):**
  - Continua só com GPU de verdade.
  - Na nuvem (SwiftShader) seriam dezenas de horas, e o pathtracer não anima malha com esqueleto (precisaria assar cada quadro).
  - Esse pipeline acima é o "quase tracing" usado na exportação.
- **5 efeitos novos (27/12/2026, lobo-orca).** Todos ligados com FX; cada um desliga com a sua flag. Com `?fx=0` o quadro fica idêntico ao de antes (0 px, provado).
  - **Reflexo planar na água (`?refl=0`):** câmera espelhada na linha d'água (y .03), mesma conta do `Reflector` (posição e alvo espelhados, "up" refletido, `textureMatrix = bias·proj·viewInv`). Recorte com `renderer.clippingPlanes` para tirar o que está embaixo d'água. Alvo em meia resolução, HalfFloat, também "se passando por tela" (`isXRRenderTarget`, sRGB), e misturado no mar DEPOIS do `colorspace_fragment` (antes do fog). Assim não há dupla tone mapping. Fresnel de Schlick com a normal do mapa de ondinhas amaciada (60%); distorção .035; mistura máx .5 (fr×.6). Com .85 o mar perdia o azul-turquesa. Só acima d'água; esconde mar, espuma, anéis e respingos no passe do reflexo.
  - **Ruído na areia (`?ruido=0`):** `onBeforeCompile` com fbm na posição do mundo: manchas de 3 m (±15%), detalhe de 0,5 m (±7%), grão fino (±5%), marcas de vento na areia seca. Na rugosidade ±10%, e a areia molhada fica menos áspera.
  - **Espalhamento (`?scat=0`):** névoa aérea baixa no mar e na areia, que fica cor de sol na direção do sol (`mix(cinza, laranja, mu³)`, força .22). No passe final: raios de luz de tela (28 amostras rumo ao sol, só pixels com luminância > .8, decaimento .94) e brilho em volta do sol. Só acima d'água (no split, só na metade de cima). Os raios só aparecem quando o sol está na tela ou perto dela.
  - **Desfoque de movimento (`?mblur=0`):** tempo real com borrão barato pelo giro da câmera desde o quadro anterior (9 amostras, máx 1,5% da tela). Só vale se for o quadro seguinte do mesmo plano, senão é 0. Com `?render=1` tem acumulação de verdade: 12 sub-quadros em ±0,25 quadro (5 davam pata em degraus — revisor 27/12) (obturador 180°), sem cruzar corte, e o último é o do meio, para o estado continuar o de `renderAt(t)`. Usa `copyFramebufferToTexture` → soma num alvo HalfFloat (`autoClear = false`, senão escurece 5×) → cópia para a tela. `?mbn=3` usa 3 sub-quadros.
  - **Correção de cor (`?grade=0`):** no passe final, que substitui a cópia: saturação +10%, curva S suave (18%), sombras azul-petróleo, altas quentes, vinheta .16.
  - **Custo (1080x1920, SwiftShader):** antes 3,8 s/quadro → depois 4,3 s/quadro. Com `?render=1` são 21 s/quadro (5×): 60 s de vídeo ≈ 10 h num processo, ~2,7 h com 4. Com `?mbn=3`, ~13 s/quadro.
  - **Armadilhas:** o passe final é ShaderPass sem `colorspace_fragment` (os alvos HalfFloat não decodificam sRGB). Antes de renderizar o reflexo, pegar `r.getRenderTarget()` e devolver depois. Os alvos de render ignoram a tesoura do renderer, então só a cópia final respeita o split.
- **3 efeitos de MATERIAL (27/12/2026, reel de render three.js) — com eles são 15 obrigatórios.** Em `base/estudio-edicao/efeitos.js`, ligam ao vivo e cada um desliga com a sua flag; cena que não marca nada fica 0 px igual.
  - **Recorte por textura / alpha map (`?recorte=0`):** `recorte(malha, { mapa, limiar: .5 })` põe `alphaMap` + `alphaTest` + `alphaToCoverage` (borda lisa com antialias). Para folha, pelo, espuma, grade. A sombra também sai recortada.
  - **Emissivo (`?emissivo=0`):** `emissivo(malha, { cor, forca: 2 })`. Olhos, telas, lâmpadas brilham sem luz; acima de ~1 passam do limiar do bloom.
  - **Verniz / clearcoat (`?verniz=0`):** `verniz(malha, { forca: 1, aspereza: .08 })` troca Standard → `MeshPhysicalMaterial` (copia tudo com `MeshStandardMaterial.prototype.copy` e põe `defines` PHYSICAL) e liga `clearcoat`/`clearcoatRoughness`. Desligado volta o material ORIGINAL (cor idêntica). Pele de orca molhada, carro, fruta.
  - **Automático:** marcar na cena `malha.userData.verniz = true | {…}`, `userData.emissivo`, `userData.recorte = { mapa }`; o `ligaEfeitos` aplica sozinho. Prova: `base/estudio-edicao/provas/material-*-ligado-x-desligado.png`.
