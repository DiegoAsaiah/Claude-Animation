# "Nesse bairro, o medo aparece como sombra" — CONTRATO do vídeo (~147 s)

1080x1920, 30 fps, SVG puro, `window.renderAt(t)`. Cada quadro é função pura de t. Proibido Math.random/Date/animação CSS. Scripts clássicos, abrem por file://.
Visual igual ao motor aprovado (`js/personagens.js`, `js/cenarios.js`, `js/efeitos.js` herdados do "mentira vira balão"): chapado, contorno #231610 (6–9 px), cabeça grande, olhos grandes com brilho. Personagens originais. Muito movimento (boca, olhos, corpo, câmera); nada parado.
Narração pronta: `voz/voz.wav` (Puck, Gemini TTS); tempo de cada palavra: `voz/tempos.json` = {dur: 146.99, palavras:[{p,ini,fim}]} (388 palavras, índice 0..387). Ancorar tudo em índice de palavra. `js/tempos.js` já gerado.

## Lógica da história (todos seguem)
- Nesse bairro, o medo de cada pessoa aparece atrás dela como uma SOMBRA-MONSTRO. Quanto maior o medo, maior a sombra. Sombra é escura, translúcida (#151029, ~0.55), com olhos brancos e dentes; fica atrás do personagem, no chão/parede, NUNCA na frente do rosto.
- Tito: medo gigante (de escuro, barulho e ficar sozinho). A sombra dele é enorme (força 1.5–2.0, cobre a rua).
- Leiteiro (reusar personagem 'morador2', de macacão azul) tem sombra em forma de CACHORRO gigante que late (tipo 'cachorro').
- Dona da padaria (reusar 'morador1', óculos, blusa rosa) tem sombra-monstro gigante que cobre a vitrine da padaria.
- Dona Neide (personagem NOVO 'neide'): vizinha idosa, SEM sombra nenhuma na rua. O medo dela é pequenininho: só aparece na frente da foto da lareira (sombra tipo 'pequena', força ~0.32, do tamanho de um rato). Ela abraça Tito e a sombra dela encosta na dele.
- Arco das sombras: Tito gigante (0–109 s) → confessou, cresce mais e cobre o bairro (104–109 s) → abraço: sombra da Neide (pequena) encosta na dele e as duas encolhem até virar UMA sombra só, forma 'unida' (guarda-chuva, força ~0.55) (114–121 s) → gato derruba panela, "Barulho!" → sombra do Tito volta GIGANTE num segundo (125–132 s) → final: Tito e Neide juntos, sombra unida pequena (132–147 s), Tito fala com a câmera (4ª parede) e pergunta A ou B.
- Gato: `Cen.gato` (já existe, laranja). Derruba panela na cozinha em "derrubou uma panela no chão" (idx 329) e "Barulho!" (idx 334).
- Final: placas/textos "A SOZINHO" e "B COM ALGUÉM" (via Fx.texto/fundo ou legenda) na última cena.

## Arquivos e APIs (cada um só edita o SEU arquivo)
### ANIMAÇÃO — `js/personagens.js` (dono: subagente ANIMAÇÃO; manter tudo compatível)
Acrescentar ao GENTE o personagem `neide`: senhora idosa ~70 anos, mais baixa que adulto (ex.: dim(ADULTO,{hip:-290,sh:-530,hy:-690,rx:158,ry:170,sw:96,ww:118,ua:140,fa:128})), pele #E7B68F, cabelo grisalho claro #D8D4DC (brilho #F2EFF5), óculos redondos (`oculos:true`), blusa/xale roxo #7A4FA0 com listra #F2C14E, saia comprida #4C3B78, sapato #5B3A2A, `cilios:true`, `saia:true`, manga 1.0. Se der, COQUE de cabelo (coque atrás do topo da cabeça) só para neide — sem quebrar os outros. Ela precisa funcionar em todas as poses (parado, anda, sentado, braços variados), piscar, boca, olhos, sobr, suor.
Conferir: renderizar neide sozinha em PNG (parado, anda, braços [55,-105], [140,20], [20,-40], close s=1.8) e OLHAR as imagens. Nada pode atravessar. Relatar API final em poucas linhas.

### OBJETOS — `js/cenarios.js` (dono: subagente OBJETOS; manter tudo que já existe)
Novos FUNDOS (1080x1920 com folga 200 px em todos os lados; registrar em FUNDOS):
- `rua_noite`: rua do bairro à noite: céu azul-escuro estrelado, lua, casas coloridas com janelas acesas (amarelo quente), postes de luz com halo, calçada/chão embaixo (chão aparece a partir de y≈1400) claro o suficiente para a sombra escura aparecer.
- `porta`: fachada da casinha da Dona Neide: parede creme/rosada, porta de madeira azul-petróleo no centro (x≈540, base y≈1520, largura ~250, topo y≈900) com maçaneta, janelinha, planta ao lado, tapete "BEM-VINDO", número 27, luz de varanda acesa, calçada em y≥1520.
- `sala_neide`: sala acolhedora da Neide: parede verde-suave/creme com papel de parede, LAREIRA de tijolos no centro (boca y≈1080–1380, consolo/topo em y≈1010, x 300..780) com fogo animado (luz tremulando), poltrona, tapete, abajur, quadros. Assoalho a partir de y≈1400. Ela NÃO desenha a foto (a cena põe `Cen.foto`).
- `cozinha`: cozinha da Neide: azulejos, armários, fogão, bancada com panelas, janela, chão a partir de y≈1450; lado esquerdo livre para os personagens em pé (y≈1750).
Novos OBJETOS:
- `Cen.sombra(x, y, s, forca, t, tipo)` → string SVG. (x,y) = base no chão. s = escala (1 = adulto). forca 0..2.2 controla o tamanho (0.01 devolve ''); tipo: 'monstro' (padrão: silhueta com chifres/espinhos, olhos brancos, dentes, balança devagar), 'cachorro' (silhueta de cachorro sentado/latindo: focinho, orelhas, abrindo a boca com t), 'pequena' (bolinha fofa com olhinhos, do tamanho de um rato em forca≈0.32), 'unida' (silhueta única em forma de guarda-chuva com dois olhinhos). Cor #151029 com opacidade ~0.55, detalhes internos mais escuros; DEVE parecer sombra (translúcida), não monstro sólido. Desenhada atrás do personagem.
- `Cen.foto(x, y, s, t)` → string SVG: moldura de madeira dourada (centro x,y; ~340x420 em s=1) com retrato: Dona Neide de cabelo grisalho/coque e xale roxo segurando o Tito bebê enrolado em manta laranja, fundo quente; reflexo de vidro diagonal e brilho animado.
- `Cen.barata(x, y, s, t)` → barata marrom escura (~120 px em s=1), vista de cima, antenas e perninhas mexendo com t.
- `Cen.panela(x, y, s, rot, t)` → panela de metal cinza com brilho e cabo preto; (x,y)=centro; rot em graus (0 em pé, 90 tombada). t opcional para oscilação.
- `Cen.sacola(x, y, s, t)` → sacola de feira (papel kraft ou verde) com pão e folhas saindo; (x,y)=base; balança com t.
- `Cen.caderninho(x, y, s, rot)` → caderninho de capa vermelha com espiral e rabiscos (para o Tito espião).
Conferir renderizando cada fundo e objeto em PNG e OLHANDO. Relatar API final e linha do chão de cada fundo.

### EFEITOS — `js/efeitos.js` (dono: subagente EFEITOS; manter tudo que já existe)
Acrescentar:
- `Fx.raio(x1, y1, x2, y2, p)`: relâmpago em ziguezague amarelo-branco com brilho ao redor; p = vida (0..1), vazio fora de 0<p<1; rápido (pico no início).
- `Fx.chuva(t, forca)`: chuva diagonal (linhas ciano-claras translúcidas ~45°) cobrindo a tela toda, determinística em t; forca 0..1 (0 = vazio).
- `Fx.sombrinha(x, y, p)`? NÃO necessário.
Conferir renderizando PNGs de teste (raio em p=0.15/0.5, chuva forca 0.7) e OLHANDO. Relatar API final.

### SOM — pasta `som/` (dono: subagente SOM; edita só som/)
Adaptar `mix.py` e `eventos.py` para 147 s. `eventos.json` = [{t,tipo}] com t vindo do índice de palavra em voz/tempos.json. SFX sintetizados (manter os existentes e acrescentar: latido, trovao, chuva, panela, batida de porta, susto, encolhe, abraco). Trilha em climas: curiosa/leve (0–49), mistério (50–77), emocional suave (78–100), tensão subindo (101–113), calor/emoção (114–121), susto cômico (121–132), emocional/alegre fecho (132–147). Queda quase total antes do "Barulho!" (124.4–125.0). Voz ≥10 dB acima do fundo, −14 LUFS, pico ≤−1.5 dBTP. Gerar `som/mix.wav` (48 kHz) e medir (ffmpeg loudnorm/ebur128: LUFS, true peak, duraçao = dur). Python: `C:\Users\diego\Vídeos Claude\Qwen-TTS\.venv\Scripts\python.exe` (caminho exato: `C:\Users\diego\Videos\Vídeos Claude\Qwen-TTS\.venv\Scripts\python.exe`). Relatar em poucas linhas.

### INTEGRADOR (principal) — `js/cena.js`, `rev.mjs`, `captura.mjs`

## Planos (índice da 1ª palavra → tempo; o integrador escreve js/cena.js)
0 (0.00) praça/rua: moradores com sombras-monstro + Tito na frente, sombra gigante dele
10 (4.20) close chão/sombras: sombra normal vira sombra do medo
24 (9.06) Tito pequeno no centro, sombra-monstro crescendo até cobrir a tela
31 (12.24) rua: leiteiro (morador2) + sombra-cachorro latindo; Tito olhando
42 (16.40) padaria: dona (morador1) + sombra-monstro cobrindo a vitrine; padeiro ao fundo
59 (21.90) close Tito (close_quente) contando nos dedos
72 (26.04) close_tenso Tito suando: escuro, barulho, sozinho; sombra cresce no "sozinho"
80 (28.70) rua: Tito andando, sombra gigante escurece a rua inteira (Fx.tom)
94 (34.52) praça: vários moradores com sombras
100 (37.08) rua_noite: Dona Neide aparece andando; Tito surpreso
106 (40.82) rua_noite: Neide andando rindo com sacola, SEM sombra
118 (44.44) close do chão atrás da Neide: sem sombra; Tito espia
125 (47.12) close Neide (close_quente) rindo; Tito confuso
133 (49.70) janela: Tito espiando com caderninho; Neide lá dentro rindo
142 (54.02) close: Neide pega barata com a mão; Tito chocado
148 (56.34) rua_noite com chuva e trovão: Neide dança na chuva; Tito tremendo com guarda-chuva
153 (58.82) close_tenso: Neide no escuro feliz ("Quanto mais escuro, melhor")
158 (62.04) close Tito (close_quente) coçando a cabeça, "?"
168 (65.00) porta: Tito bate (67.1 bati), Neide abre sorrindo; pergunta
187 (72.32) close Neide (close_quente): "Medo eu tenho, Tito..."
202 (77.94) sala_neide: Neide aponta a lareira, foto; Tito olha (câmera sobe até a foto em 79.94)
221 (85.22) close na lareira/foto + sombrinha pequena ao lado (Fx.circulo em "sombrinha")
239 (91.02) close Tito entendendo; Neide olha a foto com carinho
251 (95.44) sala_neide: os dois lado a lado, sombra gigante do Tito + sombrinha da Neide
265 (100.26) close Tito: "eu tenho medo de ficar sozinho!" (grito, tremor)
278 (104.76) sala_neide: sombra do Tito cresce (106.4–109.2) e cobre a sala inteira; Neide calma
290 (109.52) Neide abraça Tito (112.7 "ela me abraçou"); coração
304 (114.08) chão/sala close: sombra da Neide encosta na dele
310 (116.06) as duas sombras encolhem (116.4–117.9) e viram uma só 'unida' guarda-chuva (117.9–121.7)
324 (121.70) cozinha: gato derruba panela (123.1–124.9), "CLANG!" (124.9 Barulho!)
335 (125.98) cozinha: sombra do Tito volta gigante; Tito se esconde atrás da Neide
342 (128.36) cozinha: Neide rindo; "É só o gato, Tito." (130.42)
353 (132.26) rua_noite (ou praca anoitecendo): Tito e Neide juntos, sombra unida pequena
371 (139.86) close Tito olhando a câmera (4ª parede): pergunta A ou B
383 (144.24) final: Tito e Neide; "A SOZINHO" / "B COM ALGUÉM"; plim

Regras de ouro: rosto sempre visível (nada de sombra/objeto cobrindo rosto), nada cortado na borda, sombras atrás, legenda y≈1520 (Fx.legenda), boca do narrador mexe quando ele fala (índices de palavra), boca de quem é citado só na fala dele, nada parado > 3 s, câmera com zoom lento sempre.

---
# V2 (31/12) — correções. Um dono por arquivo. NUNCA rodar voz/gerar.py nem voz/tempos.py. Trabalhar só nesta pasta.
Zona segura: nada de texto em y<220 nem y>1480; legenda e título com x entre 180 e 900.
- ANIMAÇÃO (js/personagens.js): (1) boca:'fala_medo' (usa o.abre; boca de medo/trêmula falando, sem sorriso) e boca:'medo' (parada); (2) morador1 NÃO pode parecer a neide: outro cabelo (cor e formato), sem óculos; (3) vista:'costas' em Pers.desenha (tito e neide, corpo inteiro de costas, sem rosto, cabelo cobrindo a nuca; mesmas âncoras x,y,s).
- OBJETOS (js/cenarios.js), novos fundos 1080x1920 com folga: 'insert_caderno' (POV: duas mãos do Tito, pele dele e manga laranja, segurando caderno vermelho com desenhos da vizinha sem sombra e um guarda-chuva, lápis riscando com t); 'insert_porta' (close da porta azul-petróleo da Neide com a mão do Tito batendo, batidas em t = T(172) (ler js/tempos.js)); 'tapete_cima' (vista de cima do tapete e assoalho da sala_neide, limpo, para as sombras encolhendo). Cen.sombra tipo 'aranha' (sombra de aranha, mesmo estilo translúcido). Relógio da sala_neide parado num horário só. Informar o retângulo exato do vão da janela do fundo 'janela'.
- EFEITOS (js/efeitos.js): legenda dentro da zona segura (bloco inteiro, 1 ou 2 linhas, com base <=1470, x 180..900); Fx.titulo(t) = título 2 linhas "O MEDO APARECE" / "COMO SOMBRA" (amarelo/branco, contorno preto), visível já em t=0 até ~3.8 s, entre y 240 e 470, x 184..896, sem pop que o esconda no quadro 0.
- INTEGRADOR (js/cena.js): principal.
- SOM (som/) entra depois dos cortes; REVISÃO por último.
