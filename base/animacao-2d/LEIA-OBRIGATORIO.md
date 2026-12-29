# ANIMAÇÃO 2D — Bíblia Técnica & Manual Obrigatório (Padrão 10/10)

> **OBRIGATÓRIO:** Sempre que o assunto for **animação 2D**, toda IA (principal ou subagente) DEVE ler este diretório inteiro (`base/animacao-2d/`) antes de criar roteiro, personagens, cenários, áudio, efeitos ou câmera.
> **Referência 100% criativa e benchmark técnico oficial:** `@Aprendendocomvitinho` — estudado **frame a frame com áudio** em 4 Shorts completos (*O Dente*, *A Cidade das Trocas* [6,9M], *O Dia Apagado* [4,6M] e *Nessa cidade, ninguém mente* [4,5M]).
> **Regra de ouro:** **100% compatível no nível técnico, ritmo de cortes, linguagem de câmera, densidade sonora e arquitetura narrativa, mas SEMPRE com histórias, personagens e soluções 100% originais do nosso canal.**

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

## 5. Arquitetura Narrativa de Alta Retenção (6 Atos · 2:00 a 2:45 min)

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
