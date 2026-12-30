# Animação 2D em SVG (motor, técnicas e ferramentas) — 30/12/2026

Teste aprovado no estilo do canal de referência: 2D chapado em SVG, cada quadro é `window.renderAt(t)`. Não usa three.js.
Para uma IA nova: ler este arquivo, `CONTRATO-modelo.md` e a skill `.claude/skills/estilo-vitinho-2d`.

## Arquivos
| Arquivo | O que faz |
|---|---|
| `js/personagens.js` | 7 personagens, cotovelo e mão com dedos, piscar próprio, respiração, suor, bocas e olhos |
| `js/cenarios.js` | 6 fundos com folga para a câmera, balão com barbante, vaso quebrado, gato riscado |
| `js/efeitos.js` | câmera (zoom/tremor), borrão de troca, legenda que acende palavra por palavra, círculo, impacto, onomatopeia, vinheta |
| `js/cena.js` | exemplo de montagem: planos, atuação e conversão de tempos quando a voz muda |
| `captura.mjs` | renderiza `teste.mp4` (30 fps) ou quadros avulsos (`node captura.mjs 1.5 3`) usando o Edge |
| `som/mix.py` | efeitos e trilha sintetizados, voz 10 dB acima, -14 LUFS |
| `voz/gravador.html` | grava a própria voz no navegador |
| `voz/tratar-voz.sh` | limpa microfone comum |
| `voz/narrar.py` | narra com a própria voz clonada (Qwen3-TTS), várias tomadas, escolhe pela transcrição |
| `voz/trocar-trecho-exemplo.py` | troca uma frase clonada por gravação real |
| `voz/montar-narracao.py` | junta blocos gravados com volume igual e limitador |

Rodar: `npm install`, depois `node captura.mjs`. Sem áudio, o vídeo sai mudo.

## O que funcionou
- Dividir por área (som, personagens, cenários, efeitos, revisão), cada um no seu arquivo, com um contrato escrito antes.
- Revisão quadro a quadro pegou balão cortado, barbante solto, boca errada.
- Narração primeiro, tempos por palavra, cena montada em cima deles.
- Gravação real nas falas com emoção; clonagem no resto. O tom da clonagem vem do áudio de referência.
- Voz original, sem mudar o tom (versões engrossadas soaram sintéticas).
- Escalar com limitador: aumentar volume sem limite estoura a narração.

## Regra sobre o canal de referência (atualizada em 30/12/2026)
Pode repetir título, premissa, nomes e ideia que já deram certo, com o nosso tom e sem copiar texto, arte, áudio ou personagens.

## Falta melhorar
Mais ação por plano; legenda às vezes passa sobre o corpo; variedade de efeitos sonoros. Caminho do Edge e da pasta de voz são de Windows.
