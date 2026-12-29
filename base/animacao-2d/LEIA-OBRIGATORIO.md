# ANIMAÇÃO 2D — Manual Obrigatório & Fator de Comparação Criativa

> **OBRIGATÓRIO:** Sempre que o assunto for **animação 2D**, toda IA (principal ou subagente) DEVE ler este diretório inteiro (`base/animacao-2d/`) antes de criar roteiro, personagens, cenários, áudio ou câmera.
> **Referência 100% criativa e benchmark oficial:** `@Aprendendocomvitinho` (270K inscritos · 133 vídeos · 147,4M de views · média >1,1M views/Short).
> Nossa regra de ouro: **100% inspirado na estrutura, ritmo, clareza visual e emoção dessa referência, mas sempre com histórias, personagens e soluções 100% originais do nosso canal.**

---

## 1. Estrutura Narrativa Obrigatória (6 Atos · 1:45 a 2:35 min)

Todo Short 2D narrativo segue a fórmula de mini-filme completo em **1ª pessoa**:

1. **Ato 1 — Gancho de Premissa (`0:00–0:15`):**
   - Abre direto na regra absurda do mundo ou mistério local (*"Nessa cidade..."* / *"Neste mundo..."*).
   - Zero introdução, zero "oi galera", título visual já no quadro `0,00 s`.
2. **Ato 2 — Pista Escondida / *Chekhov's Gun* (`0:15–0:40`):**
   - Planta 1 ou 2 detalhes aparentemente simples (uma frase do pai, um objeto esquisito de um amigo, uma placa, um caderno) que serão **exatamente a chave da solução no clímax**.
3. **Ato 3 — Escalada do Problema & Falha (`0:40–1:15`):**
   - A regra do mundo se volta contra o protagonista ou alguém querido (pai, amigo, cidade).
   - A primeira tentativa óbvia falha e aumenta a tensão.
4. **Ato 4 — Conquista de Conhecimento / Estalo Mental (`1:15–1:35`):**
   - O protagonista **conecta as pistas do Ato 2** (*"foi aí que eu lembrei..."*, *"só que ele esqueceu de uma coisa..."*) e descobre como usar a própria regra do mundo a seu favor.
5. **Ato 5 — Clímax Cinematográfico Seco (`1:35–2:00`):**
   - Frases curtas, cortes mais rápidos (2–3 s), contagem regressiva ou progressiva (*"3… 2… 1…"*), virada visual com brilho/efeito marcante.
6. **Ato 6 — Reviravolta + *Punchline* Final Memorável (`2:00–2:25`):**
   - **Proibido terminar com CTA genérico** ("deixa o like e se inscreve").
   - Termina sempre com uma **última frase de impacto** (irônica, engraçada ou emocionante) que fecha o arco e convida comentários naturalmente.

---

## 2. Elenco Fixo 2D & Regras Visuais (ver `referencia_vitinho_grade.png`)

- **Traço:** 2D flat-vector limpo, contorno escuro uniforme (`#231610`), preenchimentos sólidos/suaves e **glow pontual** só em objetos mágicos/energia/clímax.
- **Proporções & Altura:**
  - Crianças (`escala 0.80–0.84`) claramente mais baixas que adultos (`escala 1.10–1.14`), pés sempre no chão.
  - Cabeça oval/redonda expressiva, orelhas pequenas (`r = 12`), boné/chapéu sempre acima dos olhos (zero sobreposição), olhos grandes com **íris colorida variada por personagem** e brilho duplo, **nariz curvo de traço fino**, roupas 100% próprias do canal.
  - Ombros bem ancorados dentro do tronco (`sx = ±0.104`, `pivY = 0.86`) e separação Z firme entre tronco e quadril (zero *flicker* na cintura, zero ombro soltando).
- **Expressões obrigatórias (troca visível por emoção):** normal, surpreso/choque (olhos arregalados + boca "O"), desconfiado (sobrancelha inclinada), concentrado, nervoso/suando (gotas de suor), triste/emocionado, feliz/comemorando.
- **Elenco recorrente:** Protagonista narrador (**Tito**), Melhor amigo (**Dudu**), **Pai** sábio (**Seu Marcos**), **Antagonista/Ancião** marcante da cidade.

---

## 3. Takes, Câmeras & Inserts (20–35 takes por vídeo)

- **Nunca ficar no mesmo enquadramento parado por > 4 s.**
- Alternar sempre entre **5 tipos de plano**:
  1. **Plano aberto** (rua, praça, feira, oficina) para situar a cidade.
  2. **Plano médio** (2–3 personagens interagindo).
  3. **Close-up no rosto** (choque, estalo mental, emoção).
  4. **Insert de objeto / texto legível** (placa da cidade, caderninho aberto, jornal, relógio parado, calendário) — cria imersão instantânea!
  5. **Movimento suave de câmera (Ken Burns):** zoom-in lento em tensão, pan lateral acompanhando caminhada real, leve *shake* no impacto.
- **Clima por cor/iluminação:** cenas leves em tons claros/pastéis; cenas de crise/mistério com vinheta e luz fria/azulada; clímax/resolução com luz dourada quente.

---

## 4. Narração, Áudio & Legendas

- **Voz (1ª pessoa):** Calma, natural e cinematográfica (contador de histórias, nunca gritada). Usar **micro-pausas dramáticas** antes das palavras-chave, mas **sem pausas mortas > 0,8 s** entre falas.
- **Trilha em 3 fases:** curiosidade leve (Atos 1–2) → tensão crescente (Atos 3–4) → resolução quente/alegre (Atos 5–6), sempre com ducking de `-5 dB` sob a voz (`Voz RMS` ≥ 10 dB acima de efeitos/trilha).
- **SFX pontuais:** `plim` mágico, passos reais, tique-taque de relógio, apito, sino, brilho dourado.
- **Legendas:** Centro-inferior (~80–85% da altura, dentro da zona segura), fonte sans-serif bold arredondada, **branco + destaque palavra-a-palavra em amarelo (`#FFD60A`)** com contorno preto grosso, **2 a 4 palavras por bloco**.
- **Publicação:** Títulos curtos (`"A Cidade das Trocas 🔃"`) ou premissa direta (`"Nessa cidade, ..."`), **Auto-Dubbing** ativado no YouTube Studio.
