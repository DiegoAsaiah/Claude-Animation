---
name: animar-cena
description: Fluxo OBRIGATÓRIO para animar, corrigir ou ajustar qualquer cena/parte (cenaNN-parteN.html, fonte-cenaNN/, personagens 3D, mãos, portas, props, caminhada, câmera). Use sempre que for animar uma cena nova, mexer em tempos ou poses, ou corrigir nota do Asaiah ou da revisão. Evita os 2 erros que mais voltam: SOBREPOSIÇÃO (algo atravessando algo, mão que não encosta) e VELOCIDADE (rápido demais, sem antecipação, coisas surgindo do nada, ordem errada de contato e movimento).
---

# Animar cena (passo a passo obrigatório)

Antes: leia CLAUDE.md, base/FLUXO-EQUIPE.md, base/LICOES-ANIMACAO.md (ranking de erros no topo), base/GOSTO-ASAIAH.md e o PLANO_PARTEn.md aprovado.
Não pule passos. Não entregue à revisão sem a saída dos 2 detectores com **zero achado sem explicação**.

## 0. Gosto do Asaiah aprendido no Estúdio de edição (aplicar SEM ele pedir)
Ler base/GOSTO-ASAIAH.md "Como ele anima" antes de animar. Resumo:
- Mão: palma virada conforme a ação (teclar = palma para baixo); dedos abrem antes do contato e fecham NO contato; objeto anda junto com a mão e fica nela.
- Dedos/polegar só fecham para a palma; polegar dobra para dentro e para frente; nada dobra para trás.
- Gesto ilustra a palavra falada (cérebro → dedo na têmpora).
- Espreguiçar = braço todo esticado acima da cabeça (~0,5 s por chave), mãos FECHAM em punho no topo.
- Palma: cochilar na mesa ±1,25–1,32 rad (mão de lado), teclar ±1,4–1,5 (para baixo), explicar +0,6–0,9 (para cima). Susto = mão na cabeça em ≤0,2 s e segura 3 s. Joinha murcha em ~2,8 s quando é mentira. Celular na mão: dedos fechados (2,0) e punho balançando a cada 0,5–0,9 s.
- Sempre curvas suaves e camada aditiva (ele nunca usou Substituir nem linear); micro chaves de ~1 cm em pose parada.
- Números completos: base/GOSTO-ASAIAH.md "Regras tiradas das 129 chaves do Sono".
- Deitado: pernas nunca totalmente retas (um joelho dobrado de lado ou para cima); queda de cansaço termina com mãos no peito.
- Final com gesto ritmado acompanhando a fala; último quadro = primeiro (loop).
- Boca aberta: interior vermelho escuro com fileira fina de dentes brancos em cima.
- Luz: lâmpadas do cenário acesas de verdade à noite.

## 0b. Técnica do Estúdio de edição e da exportação
- Antes de animar ler, sem exceção: base/GOSTO-ASAIAH.md, base/LICOES-ANIMACAO.md, base/ESTUDIO-EDICAO.md, base/estudio-edicao/COMO-CONSTRUIR.md e este skill.
- Congelar edições: db_list `edicoes` (as_file) → script que roda `objLegado` de edicao/aplicar.js em cada chave (k.u = data.u||data.updatedAt, senão o ms do id) → edicoes.json sem ids sNNNN. Provar editor × export com edicao/teste-export.mjs (8 tempos, 0 px).
- Render final: `cena.html?render=1` (sombras PCFSoft + GTAO + lâmpada ×1,9 e luz quente à noite); sem GPU path tracing não cabe (ver LICOES §8b). Export: shorts/sono/exporta.mjs (4 processos, ~2 s/quadro).

## 1. Folha de tempos (antes de escrever código)
Para CADA ação de cada personagem escreva uma linha (no PLANO ou num comentário `AP={...}` no código):

`quem · ação · olha (t) · antecipação (t–t) · ação (t–t) · contato/segura (t–t) · acompanhamento (t–t) · quem reage (t)`

Regras: um evento só começa depois do anterior terminar (`sobe > puxa > toca > vai > olha`). Os tempos saem de UMA tabela (`AP`, `LA`...) usada por todos os personagens, nunca números soltos.

### Durações mínimas (a 30 fps; na dúvida, mais longo)
| Ação | Mínimo |
|---|---|
| Olhar para algo antes de reagir | ≥ 0,4 s de olhar parado, depois reação no rosto 0,8–1,5 s |
| Antecipação (recuo antes de um gesto, agachar antes de pular) | ≥ 0,2 s (gesto grande ≥ 0,35 s) |
| Alcançar (braço até o objeto/mão) | ≥ 0,5 s |
| Segurar ANTES de mover/puxar (contato parado) | ≥ 0,3 s |
| Soltar e voltar a pose de descanso | ≥ 0,4 s |
| Virar a cabeça | ≥ 0,3 s (90° ≥ 0,5 s) |
| Virar o corpo/tronco | ≥ 0,6 s |
| Levantar (sentado → de pé) | ≥ 1,0 s (com ajuda/peso ≥ 1,2 s) |
| Sentar | ≥ 0,8 s |
| Um passo | ≥ 0,45 s; arranque e parada da caminhada com 1 passo mais lento |
| Porta | abre TODA (≈1,5 rad) em ≥ 0,8 s ANTES de alguém passar |
| Entrada de personagem | visível ≥ 0,8 s (andando, saindo pela porta) antes de virar foco; alguém olha para ele primeiro |
| Prop que importa | no quadro desde o início do plano ou entra em ≥ 0,5 s (nunca "aparece") |
| Insert / tela de celular | ≥ 0,8 s / ≥ 1,2 s por item |
| Nada importante | < 0,6 s |

## 2. Easing e limites de movimento
- Nada linear: toda chave usa `sm()` (ease-in-out). Partida lenta, parada lenta. Use `pulso()` só para ida-e-volta.
- Trocar de pose = interpolar. **Nunca** `P.armL=[[0,pose]]` (tempo 0 = pose nova no mesmo quadro): use `[[bt(k,t0),antiga],[bt(k,t0+0.3),nova]]`.
- Limites que o detector cobra (m/s na escala 1 do boneco, relativos ao corpo): mão/punho ≤ 3,0 · cotovelo ≤ 2,2 · cabeça ≤ 1,6 · joelho ≤ 3,2 · tornozelo ≤ 4,0. Salto de pose > 0,18 m num quadro = erro. Aceleração > ~45 m/s² na mão = tranco sem easing.
- Gesto rápido de propósito (tapa, susto) pode passar, mas precisa de antecipação e ser explicado no relatório.

## 3. Contato e sobreposição (regras de construção)
- Contato antes de movimento: o objeto/a outra mão só se move depois do contato parado ≥ 0,3 s. Mão e objeto saem da MESMA função de posição.
- Mão com mão: meça (`window.__mao()` ou o medidor do detector): folga ≤ 7 cm entre as origens das mãos; o IK para no limite sem avisar: aproxime o corpo.
- Braço que passa por banco/encosto/porta: chaves intermediárias para o braço inteiro (ombro → cotovelo → mão) passar POR CIMA.
- Personagem sai de veículo/quarto por uma abertura real (porta aberta, vão). Nunca de dentro de um sólido.
- Sentado: `P.cadeira`; virar sentado: `P.giro` + `faceX`; mãos sobre os joelhos, não dentro.

## 4. Bloquear → checar → polir
1. **Bloqueio**: poses-chave e tempos da folha, câmera simples. Rode os 2 detectores já aqui.
2. **Checar**: corrija todo achado; o que for intencional entra no gancho (`contatos` ou `ignorar`) com um comentário do porquê.
3. **Polir**: acompanhamento, respiração, olhos, piscar, cabelo. Rode os detectores de novo (polimento também cria atravessamento).

## 5. Detectores automáticos (obrigatório)
A página precisa do gancho `window.__cena` (veja abaixo). Na raiz do repo:
```
node base/ferramentas/checa-colisao.mjs animacoes/<proj>/cenaNN-parteN.html          # 15 fps, tol 2 cm
node base/ferramentas/checa-velocidade.mjs animacoes/<proj>/cenaNN-parteN.html       # 30 fps
# opções: ini=40 fim=60 (trecho) · fps=30 · tol=0.03 · todos (inclui fora do quadro) · fator=1.5 (velocidade)
```
Saída: tabela `tempo · pior em · personagem · parte · problema · valor`. Código de saída 1 se houver achado.
- `atravessa X` = parte do corpo entrou X cm no objeto. `(oculto)` = atrás de cenário: corrija mesmo assim se o público pode ver no plano; senão explique.
- `atravessa o próprio ...` = mão/antebraço dentro da própria perna/tronco.
- `mão não encosta (folga)` = contato declarado com vão.
- `salto de pose` / `rápido demais` / `arranque/parada brusca` = falta easing ou tempo.
- `surge do nada` / `some` / `aparece de repente` = personagem ou objeto sem entrada no meio do plano.
Cortes de câmera são detectados e ignorados. Cole as DUAS tabelas no relatório para a revisão; cada linha restante tem uma frase de explicação.

### Gancho `window.__cena` (opt-in, só leitura)
No último pedaço da cena, antes de `window.pronto=true` (exemplo real: animacoes/telecinese/fonte-cena09/c09_f_cam.js):
```js
window.__cena={THREE,cena,camera:camK,renderer:r,          // renderer: o detector desliga o desenho (mais rápido)
  personagens:{teo:PK,caio:PC},                            // o que criaPersonagem3D devolveu
  cortes:[...],soCortes:true,                              // tempos dos cortes; soCortes: só esses contam (câmera em movimento NÃO vira corte)
  ignorar:[lencol],                                        // malhas atravessadas DE PROPÓSITO (comente o porquê)
  contatos:[
   {nome:'aperto',mao:PK.maos.dir,alvo:PC.maos.dir,alvoMao:true,t0,t1,max:.07,   // medidor: mão TEM que encostar
    livre:[['teo.maoD','caio.maoD'],['teo.antebracoD','caio.maoD']]},             // pares liberados nesse tempo
   {nome:'batida',quem:'vargas',partes:/^(mao|antebraco)D/,alvoCor:'a8b0b8',t0,t1,maxEntra:.03}]}; // encostar no cenário (até 3 cm)
```
Partes: `coxaE/D canelaE/D bracoE/D antebracoE/D maoE/D cabeca tronco`. Com câmera que anda (travelling, grua), declare TODOS os cortes (início de batida + trocas de câmera dentro da batida) e `soCortes:true`: sem isso a parte 7 dava 222 "cortes" falsos. O detector dá 1 quadro de folga depois de cada corte declarado e não acusa "aparece/some" quando só o enquadramento mudou com a câmera andando (só quando o `visible` do próprio objeto troca). Grupo de fundo distante (morros, cidade) vai em `ignorar`: a caixa da malha mesclada engloba a cena toda e dá "dentro" falso. **Bicho/modelo com esqueleto (glTF pronto, ex. shorts/lobo-orca):** em vez do que criaPersonagem3D devolve, passe `lobo:{grupo, capsulas:[[parte, ossoA, ossoB|null, raio]], juntas:{cabeca:Osso, joelhoE:..., tornozeloE:...}, escala:1}` — as cápsulas vêm dos ossos (getWorldPosition), as juntas usam os nomes de limite (cabeca/joelho/tornozelo/punho/cotovelo + E/D). Inclua os PÉS (ossos da ponta, ex. FFL/FFBL) senão o pé atravessa o chão sem acusar. O GLTFLoader tira o ponto dos nomes dos ossos (`FrontUpperLeg.L` vira `FrontUpperLegL`): liste `Object.keys` antes de escrever. Água: malha do mar em `ignorar` (líquido). Sem o gancho, o detector tenta um automático (nomes padrão `cena`, `camK`, `r`, `const X=criaPersonagem3D`), sem contatos.

## 6. Conferir com os olhos
Quadros próprios (base/captura.mjs) a 15–30 fps em toda ação e contato, 1280 px nos closes, e o 1º quadro de cada corte. O detector não vê roupa/cabelo nem mão invertida.

## 7. Entregar à revisão
Só agora: relatório com folha de tempos, as duas tabelas dos detectores (zero achado sem explicação) e os quadros. Depois os especialistas e o revisor-asaiah (base/FLUXO-EQUIPE.md). Lição nova → base/LICOES-ANIMACAO.md no mesmo commit.
