# ANIMAÇÃO 2D — Bíblia Técnica & Manual Obrigatório (Padrão 10/10)

> **SKILLS OBRIGATÓRIAS NO 2D (30/12/2026):** roteiro com `.claude/skills/estilo-canal` e `revisao-direcao`; toda cena/render fecha com `.claude/skills/checa-final` (checa-colisao, checa-velocidade, checa-quadro e checa-final.py).

> **🚫 NUNCA REUSAR TÍTULO OU PREMISSA DO CANAL REFERÊNCIA (verificado 30/12/2026):** a nossa cena v15 "A Cidade das Trocas" tem **o mesmo título** do Short do Vitinho "A cidade das trocas 🔃" (`dr2tlUtiPSk`, 6,9M). O enredo é outro (o dele: casa das trocas na praça onde se troca parte do corpo, a família perde o que a tornava reconhecível, virada com a voz real do criador; o nosso: troca objeto↔habilidade, regra do pôr do sol, relógio parado, vilão), mas título e gancho "Nesta cidade, você pode trocar…" são próximos demais. A v15 vale **só como referência técnica**. Antes de todo roteiro novo, conferir a lista de títulos do canal (`yt-dlp --flat-playlist` em `@Aprendendocomvitinho/shorts`) e não repetir título, premissa nem gancho.

> **🎙️ UMA VOZ SÓ + PROTAGONISTA FIXO (decisão do Asaiah, 29/12/2026):** todo vídeo 2D usa **uma única voz**, a voz padrão da conta (Gemini **Puck**, a mesma da Cidade das Trocas, da biblioteca e sem notas de estilo). O protagonista também é fixo, o **Tito**, que narra em 1ª pessoa em todos os vídeos. Falas de outros personagens são **contadas pelo Tito** (discurso indireto ou citação na voz dele: "o Seu Valdo riu: o sol ainda não se pôs, garoto!"), nunca com outra voz. A boca só abre no Tito; os outros reagem com rosto e corpo. Elenco de apoio pode variar por história.

> **✍️ NO LUGAR DO CARTÃO: ESCRITA SOBRE A CENA ENQUANTO ACONTECE (decisão do Asaiah, 29/12/2026):** o Asaiah gosta de **texto curto escrito na tela dizendo o que está acontecendo, por cima do take real**, no estilo da tira (`1. TROCA FEITA!`, `2. TRAVADO!`, `3. PÔR DO SOL`). A cena continua rodando com os personagens; a escrita é uma faixa ou etiqueta HQ (2–5 palavras, tinta `#231610`, fundo colorido, entrada com pop) que aparece **no momento exato da ação** e some depois dela, fora da zona vermelha (topo 0–220, base 1480–1920, lateral direita 900–1080) e sem cobrir rosto ou mão. Pode numerar passos quando a regra tem etapas. Nunca trocar o take por um quadro parado.

> **⚠️ SEM EXPLICAÇÃO VIA CARTÃO (decisão do Asaiah, 29/12/2026 — vale acima de qualquer linha abaixo):** regra do mundo, aviso, plano ou virada **nunca** é explicada com **cartão** ("OBJETO ⇄ TALENTO", "REGRA DE OURO", caderninho com texto). Também vetados (29/12): **split-screen com rostos simplificados** (`insert_split`, "PRIII!! / HÃ?!") e **diagrama/mapa visto de cima** (`insert_topdown`, feira da praça) — no lugar, **mostrar um take real do local ou do acontecimento** com os personagens no cenário. A tira (`insert_tira3`) como quadro separado é trocada pela escrita sobre a cena (ver regra acima). Explicar **mostrando dentro da cena**: personagens fazendo a ação e a consequência acontecendo na hora (ex.: trocam o lápis → o traço do outro muda na mão dele), props reais no cenário, close de objeto no mundo (não flutuando), reação de rosto. Os cartões de `cena-2d-referencia.html` (`insert_troca`, `insert_caderno`, `insert_maos_caderno`, `insert_split`, `insert_topdown`) são **exemplo do que NÃO repetir**.


> **OBRIGATÓRIO:** Sempre que o assunto for **animação 2D**, toda IA (principal ou subagente) DEVE ler este diretório inteiro (`base/animacao-2d/`) antes de criar roteiro, personagens, cenários, áudio, efeitos ou câmera.
> **Referência 100% criativa e benchmark técnico oficial:** `@Aprendendocomvitinho` — estudado **frame a frame com áudio** em 4 Shorts completos (*O Dente*, *A Cidade das Trocas* [6,9M], *O Dia Apagado* [4,6M] e *Nessa cidade, ninguém mente* [4,5M]).
> **Regra de ouro:** **100% compatível no nível técnico, ritmo de cortes, linguagem de câmera, densidade sonora e arquitetura narrativa, mas SEMPRE com histórias, personagens e soluções 100% originais do nosso canal.**
> **Precedência 2D vs 3D (para não gerar conflito com docs 3D antigos):** em qualquer projeto **2D**, as regras desta pasta `base/animacao-2d/` **prevalecem** sobre regras específicas de 3D em `base/RENDER-FINAL.md` e `base/PUBLICACAO.md` — ou seja: em 2D usamos bochecha rosada sutil (`opacity="0.38"`), `receiveShadow = false` nas malhas 2D (zero *flicker*), sem *path tracing* 3D, e **sem CTA genérico** (*"Comenta SIM ou NÃO"* é só para curiosidades 3D; em 2D fechamos com *punchline*/loop narrativo).

---

## 1. A Descoberta Central — Como a Animação REALMENTE é Feita

O estilo de referência **NÃO é um boneco rígido parado de frente num palco fixo**. Ele é **animação 2D vetorial/cutout estilo Motion Graphics (After Effects / Flash 2D)** construída sobre **cenas ilustradas sob medida por batida narrativa**, combinando:
- **Troca rápida de poses (2–3 quadros / *pose-to-pose pop*)** em braços, bocas, olhos e sobrancelhas — sem movimentos robóticos contínuos lentos.
- **Múltiplos ângulos do mesmo personagem:** frente, **costas / over-the-shoulder** (muito usado olhando placas, quadros na parede e multidões), **perfil correndo** (braços bombeando, capa de chuva) e **inserts POV só de mãos** (segurando objeto, escrevendo em caderno `14/03`, amarrando linha na maçaneta, virando página).
- **Câmera cinematográfica em movimento constante:** *whip-pan* com *motion blur* direcional, *punch-in* seco (salto instantâneo de zoom `1.4x–2.0x`), *Ken Burns* contínuo, *pan* vertical/horizontal, *top-down* (vista de cima da praça, mapa, mesa, caderno).
- **Recursos gráficos de quadrinho/cinema:** máscaras recortadas (binóculo duplo, silhueta de objeto), *split-screen* em 2 painéis (ligação telefônica) ou 3 faixas horizontais, grade 3x2 de rostos, pilha de Polaroids entrando em leque, *flashback* em sépia com borda retrô e **isolamento de cor** (multidão inteira vira preto e branco enquanto só 1 personagem fica colorido).

---

## 2. Cadência de Cortes & Linguagem de Câmera (Regra dos 1,8–3,5 s em 1x)

- **Ritmo real medido (velocidade 1x):** **1 troca visual a cada `1,8 s` a `3,5 s`** (45 a 65 batidas visuais em um Short de ~2:00–2:30 min). **NUNCA** deixar a mesma imagem estática sem mudança de enquadramento, pop de prop, corte ou movimento de câmera por mais de `3,5 s`.
- **Cada frase curta da narração = 1 evento visual próprio.**

### Dicionário Obrigatório de Takes & Transições
1. ***Whip-pan / Swish-pan* com *motion blur*:** transição rápida lateral ou vertical entre cômodos, casas ou quadros da mesma cena (sempre acompanhada de SFX *whoosh*).
2. ***Punch-in* seco (corte de zoom instantâneo):** salto seco de `1.0x → 1.5x–2.0x` no rosto ou objeto na sílaba exata da revelação ou piada.
3. ***Ken Burns* contínuo:** aproximação lenta constante (`+4%` a `+12%`) em falas de emoção, explicação ou suspense.
4. ***Pan* / *Tilt* vertical e horizontal:** descer uma torre de relógio, subir uma prateleira de potes, correr por uma lista comprida de suspeitos.
5. **Plano *Top-Down* (vista de cima):** multidão na praça em volta da fonte, mapa da cidade/rio, mesa de madeira com objetos alinhados, folha de caderno sendo escrita.
6. **Plano *Over-the-Shoulder* / Costas:** protagonista e amigo vistos de costas encarando um quadro na parede, uma placa, uma loja ou a multidão.
7. **Inserts POV (só mãos + objeto):** segurar dente/papel/pote, escrever data, lupa dando zoom em detalhe, foto Polaroid caindo na mesa.
8. **Composições gráficas especiais:**
   - **Tira de quadrinho (3 faixas horizontais)** para sequências rápidas de ação.
   - ***Split-screen* (2 painéis)** para ligações ou ações simultâneas.
   - **Máscara de forma / íris** (ex.: binóculo duplo, fechadura, recorte de objeto).
   - **Grade 3x2 / mosaico de rostos** para mostrar a reação da cidade inteira.
   - **Isolamento de cor (*Color Isolation*):** cidade/multidão dessaturada em cinza enquanto apenas o personagem-chave permanece colorido.
   - ***Flashback* em sépia / tom quente envelhecido** com vinheta nas memórias do passado.
   - ***Screen shake* + *flash* branco** em trovões, sustos, batidas de porta e estalos mentais.

---

## 3. Design de Personagens 2D, Expressões & Onomatopeias

- **Proporções:** Cabeça grande oval/redonda (`~45–50%` da altura), tronco compacto arredondado, braços e pernas tubulares limpos. Crianças (`escala 0.80–0.84`) claramente mais baixas que adultos (`escala 1.10–1.14`), pés sempre ancorados no chão.
- **Traço e cor:** Vetor 2D *flat* com contorno escuro uniforme (`#231610`, equivalente a `3–4 px` em 1080p, pontas arredondadas), preenchimentos limpos sem sombreamento 3D poluído (`receiveShadow = false` em 2D para **zero flicker**), e *glow* radial suave apenas em elementos mágicos, lanternas, olhos no escuro ou clímax.
- **Rosto superexpressivo:**
  - Olhos brancos grandes com **íris colorida variada por personagem** + brilho especular branco; em choque/medo as **pupilas encolhem para pontinhos minúsculos**.
  - **Sobrancelhas grossas e muito móveis** (arqueadas, caídas em tristeza, inclinadas em raiva/desconfiança).
  - **Nariz curvo de traço fino**, orelhas pequenas (`r = 12`), boné/chapéu sempre acima dos olhos.
  - **Bocas grandes de quadrinho:** sorriso largo, oval vertical de choque com dentes, careta quadrada cerrada, língua pra fora, cadeado/efeito visual na boca quando a regra do mundo exige.
  - **Barba/bigode sempre na camada correta** (nunca deixar boca renderizando por cima do bigode).
- **Anatomia 2D sem bugs:** Ombros ancorados dentro do tronco (`sx = ±0.104`, `pivY = 0.86`), separação Z limpa entre camadas, **zero sobreposição de 2 personagens no mesmo X/Z**, zero *flicker* na cintura.
- **Onomatopeias & Ícones Visuais em Cena:** Texto desenhado no estilo HQ pulando na tela (`"POC!"`, `"PLOC!"`, `"OPA!"`, `"TIC"`, `"TUM"`, balões `"?"` e `"!"`), gotas de suor, lágrimas, linhas pontilhadas de movimento, raios de tempestade e olhos brilhando no breu.

---

## 4. Narração, Tom de Voz, Trilha & Densidade Sonora (SFX a cada 1–2 s)

- **Voz (1ª pessoa):** Voz masculina brasileira limpa, calma, natural e **ágil** (o próprio criador confirmou usar voz de IA limpa — timbre médio, dicção cristalina, **nem cansada/arrastada, nem gritada/caricata**). O contraste entre a entrega **calma e segura** e os absurdos/viradas da história multiplica o impacto cômico e emocional.
- **Ritmo da fala:** Zero "ar morto" entre frases (`0,0–0,25 s`). Usar **pausa cirúrgica de `0,35–0,50 s`** apenas imediatamente antes da palavra da reviravolta (*"era um P... com cárie"*, *"Fui eu."*).
- **Densidade de SFX (DIFERENCIAL CRÍTICO):**
  - Inserir **SFX pontual em praticamente TODA ação visual (a cada `1–2 s`)**: *whoosh* em todo *whip-pan*, *pop* em todo surgimento de texto/prop/expressão, *plim/ding* em pistas e datas, trovão/chuva, batida de porta, telefone tocando, *click* de cadeado, rabisco de lápis, clique de câmera Polaroid, *tick* de relógio, suspiro de multidão.
- **Trilha sonora dinâmica (4 climas):**
  1. *Pizzicato* / marimba leve e curiosa (Atos 1–2: premissa e montagem cômica).
  2. Pulso grave / cordas tensas (Atos 3–4: crise e erro).
  3. Piano / violão emocional quente (Ato 5: revelação / coração da história).
  4. Batida leve / nota irônica (Ato 6: *punchline* final).
  - Sempre com *ducking* limpo sob a voz (`Voz RMS` ≥ 10 dB acima de trilha/SFX).
- **Legendas:** Centro-inferior (`~80%` da altura, zona segura), sans-serif bold arredondada, **branco com contorno preto grosso**, **2–3 palavras por bloco**, **sem caixa amarela**, palavra ativa destacada em **amarelo quente (`#FFD60A`)**.

---

## 5. Arquitetura Narrativa de Alta Retenção (6 Atos · Sem Limite Rígido de Tempo)

> **Duração (Asaiah, 29/12/2026):** vídeos 2D **não têm limite rígido de tempo** — o vídeo dura o tempo que a história precisar para ser bem contada (o estúdio reconhece `personagem-2d` ou `window.__formato = "2d"` automaticamente e não bloqueia por duração). Os tempos abaixo (`~2:00–2:45 min`) são apenas a referência típica do canal.

Todo Short 2D narrativo é um **mini-filme completo** com humor, mistério, lógica impecável e emoção:

1. **Ato 1 — Gancho de Regra Impossível (`0:00–0:10`):**
   - Abre direto na regra absurda (*"Nesta cidade, [regra impossível]..."*) já ilustrada visualmente no quadro `0,00 s`.
2. **Ato 2 — Montagem de *Worldbuilding* (`0:10–0:35`) — ESSENCIAL!**
   - **3 a 4 exemplos rápidos, visuais e engraçados/tocantes** de como aquela regra molda o cotidiano da cidade (ex.: quadro da mãe, carro do pai, dentadura da avó; ou padeiro, professora e vizinho trocando características; ou esconde-esconde que acaba em 2 minutos + festa surpresa arruinada).
   - É esse ato que gera identificação, humor e faz o espectador "morar" naquela cidade antes do conflito começar.
3. **Ato 3 — Conflito Pessoal + *Chekhov's Gun* (`0:35–1:05`):**
   - Apresenta o objetivo emocional do protagonista e **planta 1 ou 2 pistas aparentemente banais** (uma dica da avó, uma letra borrada, uma data no caderno `14/03`, um desenho na parede, um visitante de fora da cidade) que serão **exatamente a chave da virada**.
4. **Ato 4 — Crise & Falsa Conclusão (`1:05–1:45`):**
   - O protagonista age, interpreta a pista do jeito óbvio/errado (ou usa a regra de forma impulsiva) e paga o preço: o plano falha, alguém querido sofre ou o protagonista perde algo valioso.
5. **Ato 5 — Estalo Mental & Reviravolta Lógica (`1:45–2:20`):**
   - A pista do Ato 3 se revela genialmente (ex.: a chuva lava o dente e o `F` vira um `P` com cárie; ou o dia "pior" era o dia em que conheceu o melhor amigo; ou o protagonista confessa *"Fui eu"* revelando o plano secreto do bem).
   - O espectador sente *"CARAMBA, fazia 100% de sentido desde o começo!"*.
6. **Ato 6 — Clímax Emocional + *Punchline* Irônica / Loop (`2:20–2:45`):**
   - **Proibido CTA genérico** ("deixa o like e se inscreve").
   - Fecha com **1 frase final genial** (cômica ou emocionante) que amarrada ao gancho inicial gera **loop perfeito** ou comentários imediatos.

---

## 6. Padrão de Engenharia para Reprodução 10/10 no Nosso Repositório

Para atingir 100% de compatibilidade técnica no nosso estúdio/renderizador 2D:
- **Personagens multi-ângulo:** todo personagem principal deve suportar pelo menos `frente`, `costas` e `perfil` (além de *inserts* POV de mãos).
- **Motor de câmera & transição:** incluir *helpers* nativos para `whipPan(dir, blur)`, `punchIn(scale)`, `kenBurns(s0, s1)`, `screenShake(amp)`, `splitScreen(panels)`, `shapeMask(type)`, `colorIsolation(target)` e `sepiaFlashback(on)`.
- **Camada de quadrinho:** suporte a pop-ups de onomatopeia (`POC!`, `PLOC!`, `OPA!`, `?`, `!`) com *pop* elástico e sincronização no `mix.mp3`.
- **Banco denso de SFX:** cada corte/transição/pop já dispara o SFX correspondente no script de mixagem (mínimo 1 SFX a cada 2 s de vídeo).
- **Elenco original recorrente:** Protagonista narrador (**Tito**), Melhor amigo (**Dudu**), **Pai** (**Seu Marcos**), **Ancião/Avó/Antagonista** da cidade — sempre com visual próprio do nosso canal.

---

## 7. Regras de Ouro de Revisão & Polimento (NUNCA Violar)

1. **Braços estáveis e naturais:** NUNCA deixar braço balançando freneticamente como pêndulo durante a fala (`sin(t * 7.6) * 0.095` é proibido). Usar poses estáveis (`pose-to-pose` suave) com respiração mínima (`<= 0.015`); o braço só levanta quando há gesto narrativo real.
2. **Proporção, margem e leitura de cartões/inserts:** TODO cartão/insert deve caber com folga confortável no quadro `9:16` (margem mínima de `12–15%` nas laterais, nunca colado na lente), **nenhuma palavra pode encostar ou sair da borda do cartão**, e cada cartão precisa de **pelo menos `+0,5 s` extras de leitura** (`2,5–3,2 s` mínimo).
3. **Ilustração limpa e clara:** Proibido desenhar mãos ou objetos com formas geométricas toscas (mão POV sempre com dedos anatômicos curvados); todo insert deve ser **100% autoexplicativo** no contexto da frase falada naquele segundo.
4. **Sincronia medida no áudio REAL:** NUNCA chutar tempos de `FALAS`, flashes de luz, contagens regressivas, apitos, sinos ou soluços. Sempre ouvir/medir o áudio real (`voz.mp3`) segundo a segundo para cravar cada evento visual na sílaba exata.
5. **Continuidade de props citados:** Se a fala diz *"levantou o apito"* ou *"estendi o patinete"*, o prop TEM que estar visivelmente na mão/cena naquele exato segundo, no tamanho e gesto certos.
6. **Coerência emocional do rosto:** Personagem furioso, frustrado ou em choque **NUNCA** pode ficar com a boca de sorriso padrão — usar expressão de raiva/careta (`mouthAngry` / `mouthGrimace`) e sobrancelhas inclinadas.
7. **Perfil lateral = CORPO INTEIRO + cabelo na nuca:** Quando um personagem entra em perfil lateral (`sideView`), **NUNCA** girar só a cabeça deixando o corpo de frente. Obrigatório: ocultar `cabecaFrente` (e óculos frontais), trocar tronco (`troncoPerfil`), quadril (`quadrilPerfil`) e tênis (`pePerfil`) para perfil, alinhar braços (um na frente e outro atrás do tronco) e pernas no eixo lateral, e desenhar cabelo cobrindo a nuca sob o boné/chapéu com orelha sutil em arco sobre a linha do cabelo.
8. **Figurantes/multidão no MESMO padrão 2D dos protagonistas:** **PROIBIDO** desenhar figurantes simplistas (cápsulas, olhos de pontinho preto, sem braços/pernas). Todo morador de fundo deve ter olhos brancos + íris colorida + brilho, sobrancelhas, nariz curvo fino, cabelos/roupas variadas, braços/mãos, pernas e tênis apoiados na linha do chão (modelo pronto `fazMoradorSvg` em `base/animacao-2d/cena-2d-referencia.html`).
9. **Boca só mexe em quem está falando:** Durante flashbacks ou diálogos com outro personagem (ex.: Pai falando, antagonista falando), a boca do protagonista DEVE permanecer fechada enquanto apenas a boca do falante real abre.

---

## 8. Arquivos Prontos Reutilizáveis & Fluxo Técnico (Zero Retrabalho em Novos Chats)

Todo novo chat sobre animação 2D **NÃO precisa recriar motor, estudo ou exportador do zero**. Usar diretamente os arquivos desta pasta e de `base/estudio-edicao/`:

- **`base/animacao-2d/ESTUDO-FRAME-A-FRAME-VITINHO.md`**: Estudo forense completo frame a frame com áudio dos 4 Shorts de referência (`@Aprendendocomvitinho`), ritmo real 1x, linguagem de câmera, efeitos HQ e arquitetura dos 6 atos.
- **`base/animacao-2d/movimento-2d.js`**: Módulo 2D pronto (`window.Mov2D`) com tabela de *easings* e *springs*, `zoomPerceptual`, `tempoComPausa`, `entradaSaida` (3 propriedades), `whipPan` (9 cópias), `impacto` (estrela + tremida + flash) e expressões (`olhoEspiral`, `olhoX`, `sorrisoDeLado`).
- **`base/animacao-2d/personagem-2d-padrao.js`**: Motor 2D pronto e validado (`v15`) com 3 ângulos completos (`frente`, `costas`, `perfil` de corpo inteiro + tênis/tronco/quadril/braços/pernas de lado), 6 bocas de quadrinho, `pupilShock`, gota de suor, piscar automático, props na mão e zero *flicker*.
- **`base/animacao-2d/cena-2d-referencia.html`**: Cena 2D de referência completa (`v15`, pronta na `main`) com 5 cenários ilustrados ricos, `fazMoradorSvg` (multidão 2D completa), speed-lines HQ (`#fx-speed`), onda dourada expansiva (`#fx-wave`), balões flutuantes de reação (`#cb1`/`#cb2`), sépia, isolamento de cor, lupa, *whip-pan* e Effekseer.
- **`base/animacao-2d/sintese-mix-2d-modelo.py`**: Modelo pronto de mixagem cinema em Python: EQ de voz de estúdio, trilha dinâmica em 4 climas e banco de SFX Foley (sino multi-harmônico, apito com ar, catraca de relógio, passos em pedra, torcida/aplausos, risadas, soluços, *whoosh*, *pop*, papel), com proteção contra `NaN` (`np.maximum(0.0, ...)` em potências) e medição automática garantindo `Voz RMS ≥ +10 dB` sobre efeitos/trilha.
- **`base/animacao-2d/decupagens/`**: Decupagem automática (cortes, tempos, fala alinhada e `grade.png`) dos 3 vídeos de referência do canal (`A.cidade.das.trocas`, `Nesta.cidade.ninguem.mente`, `O.dia.apagado`) gerada com `base/ferramentas/decupar.py`.
- **`base/animacao-2d/referencia_vitinho_grade.png`**: Grade visual de referência do canal.

### Validação Obrigatória (Comandos Exatos)
- Sempre sincronizar cópias (`cp shorts/<proj>/cena.html shorts/<proj>/edicao/cena.html` e `personagem-2d.js`) antes de validar ou publicar.
- Detectores rodam sobre `edicao/cena.html` (onde existe o symlink `./base`) com `fps=4`:
  ```bash
  node base/ferramentas/checa-colisao.mjs shorts/<proj>/edicao/cena.html fps=4
  node base/ferramentas/checa-velocidade.mjs shorts/<proj>/edicao/cena.html fps=4
  node base/estudio-edicao/teste-estudio.cjs shorts/<proj>/edicao
  ```
- **Prova visual obrigatória:** Antes de mandar qualquer revisão ao Asaiah, renderizar folha de contato dos momentos alterados em Playwright (`window.pronto === true`, `window.renderAt(t)`) e inspecionar com os próprios olhos.

### Protocolo Anti-Cache no GitHub Pages (`gh-pages`)
- **NUNCA** mudar só `?v=` na URL externa: o navegador mantém `iframe#cena`, `audio#voz` e `personagem-2d.js` em cache antigo!
- Em **toda** revisão:
  1. Atualizar `?v=YYYYMMDDHHMM` dentro de `edicao/index.html` (`iframe#cena` **e** `audio#voz`) **e** dentro de `cena.html` (`import ... from './personagem-2d.js?v=...'`).
  2. Incrementar o selo verde **`(vNN)`** no título `<h2>` do `edicao/index.html`.
  3. Publicar na branch `gh-pages` e aguardar `gh api repos/DiegoAsaiah/Claude-Animation/pages/builds/latest` retornar `built <SHA>` antes de enviar o link.

### Exportação Final (`1080×1920` · `30 fps`, regra de 30/12/2026) & Publicação
- **Só exportar com autorização explícita `"pode exportar"` do Asaiah.**
- Usar o exportador nativo já pronto em `base/estudio-edicao/exportar-navegador.sh` (já inclui WebCodecs H.264 + AAC, som `mix.mp3` embutido, `camada-texto.js` para legendas/selos HQ, visualização ajustada à tela, WakeLock contra inatividade e suporte a `?v=` em imports locais):
  ```bash
  bash base/estudio-edicao/exportar-navegador.sh shorts/<proj>/edicao shorts/<proj>/edicao/exportar.html 60
  ```
- Publicar `exportar.html` no `gh-pages` para o Asaiah exportar na GPU do PC em ~2–4 minutos (na nuvem sem GPU, SwiftShader leva ~25–30 min em 30 fps / ~50–55 min em 60 fps em 1 passada, ou ~14 h com `?render=1`).
- **Publicação/Agendamento:** Só com `"pode publicar"` explícito; horário padrão atualizado pelo Asaiah: **12:00 BRT (meio-dia)**, 1 vídeo por dia em cada rede (YouTube, Instagram e TikTok).

### Passo a Passo Rápido para um Chat Novo Replicar 100% Este Padrão
1. **Roteiro & Storyboard:** Criar história 100% original em **6 atos** (com **Ato 2 de *Worldbuilding* Cômico** e *Chekhov's Gun* sem CTA genérico) e mostrar imagem/resumo dos atos para aprovação do Asaiah.
2. **Áudio real primeiro:** Gerar a narração em 1ª pessoa (voz masculina BR limpa, calma e ágil, zero ar morto), ouvir/medir `voz.mp3` segundo a segundo e mixar com `base/animacao-2d/sintese-mix-2d-modelo.py` (trilha em 4 climas + SFX Foley a cada 1–2 s + `Voz RMS ≥ +10 dB`).
3. **Montar a cena a partir do modelo pronto:** Copiar `base/animacao-2d/cena-2d-referencia.html` → `shorts/<proj>/cena.html` e `base/animacao-2d/personagem-2d-padrao.js` → `shorts/<proj>/personagem-2d.js`, e montar o estúdio a partir de `base/estudio-edicao/estudio.html` (symlink `edicao/base → ../../../base`).
4. **Cravar sincronia & visuais:** Adaptar cenários, personagens (frente/costas/perfil de corpo inteiro), figurantes no padrão completo (`fazMoradorSvg`), `FALAS`, `CORTES`, efeitos HQ (`#fx-speed`, `#fx-wave`, `#cb1`/`#cb2`, sépia, lupa, *whip-pan*) e Effekseer exatamente nos segundos reais do áudio.
5. **Validar com prova visual:** Sincronizar cópias em `edicao/`, zerar `checa-colisao` (`0`) + `checa-velocidade` (`0`) + `teste-estudio` (`16/16`), renderizar folha de contato em Playwright e conferir todos os 18 itens de `CHECKLIST-2D.md`.
6. **Publicar com anti-cache & exportar só após aprovação:** Atualizar `?v=YYYYMMDDHHMM` (`iframe`, `audio`, `personagem-2d.js`) + selo `(vNN)`, publicar no `gh-pages` e confirmar `status: built` antes de mandar o link. Só rodar `exportar-navegador.sh` após `"pode exportar"` explícito.


