# "Nesta cidade, mentira vira balão" — vídeo completo (~105 s)

1080x1920, 30 fps, SVG puro, `window.renderAt(t)`. Cada quadro é função pura de t. Proibido Math.random/Date/animação CSS. Scripts clássicos, abrem por file://.
Visual igual ao teste aprovado (`../Teste estilo Vitinho/`, NÃO ALTERAR essa pasta): chapado, contorno #231610 (6–9 px), cabeça grande, olhos grandes com brilho. Personagens originais. Muito movimento (boca, olhos, corpo, câmera); nada parado.
Narração pronta: `voz/voz.wav`; tempo de cada palavra: `voz/tempos.json` = {dur, palavras:[{p,ini,fim}]} (284 palavras, índice 0..283). Ancorar tudo em índice de palavra.

## Lógica da história (todos seguem)
- Cada mentira = um balão no dedo do Tito. "foi o gato" = 1º (vermelho #e8505b), professora = 2º (azul #3d8bfd), padeiro = 3º (roxo #8e5bd6), amigo = 4º (verde #2fb673). Com 4 ele sai voando.
- Na confissão estouram 3 (palavras 173–181); o 4º estoura quando ele cai no colo da mãe (palavra 187).
- A mãe mente "tudo bem": barbantes sobem das costas/mão dela para fora do quadro desde a cena das botas (pista). As botas de ferro a seguram. No 2º "tudo bem" nasce mais um balão, ele puxa, ela crava a bota e o chão racha/afunda. Em "já tinha sumido no céu" a câmera revela o cacho de balões dela. Depois de "saudade" (verdade) os barbantes arrebentam e ela tira as botas.
- Fim: vaso colado torto, gato na janela com balão no rabo.

## Donos e APIs (cada um só edita o SEU arquivo)
### ANIMAÇÃO — `js/personagens.js` (window.Pers.desenha/mao/cabeca, já existe; manter compatível)
Acrescentar: quem 'professora' e 'amigo' (menino da idade do Tito, visual bem diferente); o.pernas = 'parado' (padrão) | 'anda' | 'corre' | 'flutua' (balançando soltas) | 'sentado'; o.botas (bool, botas de ferro grandes e pesadas na mãe, com rebites); 'anda'/'corre' com botas = passo lento e pesado. Joelho natural, fase por o.t. Manter o resto igual.
### OBJETOS — `js/cenarios.js` (window.Cen)
Já há fundo('praca','padaria','ceu','sala','close_quente','close_tenso'), balao, vaso, gatoRiscado.
Acrescentar fundos (1080x1920, folga 200 px): 'escola' (sala de aula), 'rua' (calçada com poste e casas), 'telhados' (céu com telhados embaixo), 'rua_cima' (rua vista de cima, bem de alto), 'mesa' (tampo visto de cima/frente para colar o vaso), 'janela' (parede com janela grande aberta, peitoril em y=1250, vão x 240..840), 'chao_close' (close do assoalho para as botas; linha do chão y=1400).
Objetos: `Cen.bota(x,y,s,afunda 0..1)` par de botas de ferro em close com pernas/barra da saia (x,y = chão entre elas; afunda racha o assoalho); `Cen.vasoColado(x,y,s,prog 0..1)` cacos se juntando até vaso torto com remendos; `Cen.gato(x,y,s,t,miando bool)` gato simpático sentado, rabo mexendo; `Cen.rabo(x,y,s,t) -> [x,y]` ponta do rabo do gato (para amarrar o balão); `Cen.poste(x,y,s)`.
### EFEITOS — `js/efeitos.js` (window.Fx, já existe camera/whip/legenda/circulo/impacto/texto/vinheta)
Acrescentar: `Fx.estouro(x,y,p,cor)` balão estourando (pedaços de borracha + estrelinha, p 0..1, vazio fora de 0<p<1); `Fx.arrebenta(x,y,p)` barbante estalando; `Fx.contador(n,x,y,p)` selo "x2" com pop; `Fx.velocidade(p, ang)` riscos de movimento na tela; `Fx.tom(cor, opacidade)` véu de cor na tela inteira; `Fx.coracao(x,y,p)`. Devolvem string; ids prefixados "fx". Não mudar a assinatura das que existem. A legenda não pode sumir nem mudar de lugar (y≈1520).
### SOM — pasta `som/` (mix.py e eventos.json)
Adaptar mix.py para ~105 s: ler voz/voz.wav e voz/tempos.json; eventos.json = [{t,tipo}] com t calculado do índice da palavra. SFX sintetizados (acrescentar estouro, arrebenta, passo pesado, miau, coração/plim etc.), um a cada 1–3 s amarrado à ação. Trilha em climas: curiosa (0–47), tensa (48–85), agitada e subindo (86–150), corrida (151–164), quase silêncio antes de "Eu gritei" (165), estouros (173–187), suave/emocional (188–241), fecho alegre (242–283). Voz ≥10 dB acima, −14 LUFS, pico −1 dBTP. Gerar som/mix.wav e conferir. Python: qualquer venv com numpy, soundfile, librosa e faster-whisper.

## Planos (índice da 1ª palavra; o integrador escreve js/cena.js)
0 praça com balões | 10 padeiro infla balão | 14 prefeito voando | 20 close Tito sem balão | 24 sala: vaso quebra | 37 close mãe / Tito suando | 39 "foi o gato" balão nasce no dedo | 42 não há gato, "?" riscado | 48 mãe olha balão, depois vaso | 61 close mãe sorrindo triste "tudo bem" | 71 close botas; mãe sai andando pesado, barbantes para cima | 86 escola: professora, 2º balão | 100 padaria: padeiro, 3º | 108 rua: amigo, 4º; 117 pés saem do chão | 124 telhados: Tito subindo | 134 prefeito acena no céu | 151 rua vista de cima: mãe correndo pesado atrás | 165 close do grito | 173 três estouros, caindo | 182 cai no colo | 188 close mãe "tudo bem", balão novo | 198 bota afunda | 205 Tito entende; 208 revela balões da mãe | 221 pergunta, silêncio | 233 close mãe emocionada | 237 abraço, barbantes arrebentam, tira botas | 242 mesa: colando cacos | 253 vaso torto, ela ri | 260 janela: gato | 269 balão no rabo | 275 close Tito desconfiado, gato.
