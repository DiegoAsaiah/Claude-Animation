# Nesse bairro, o medo aparece como sombra (~147 s, SVG + JS)

1080x1920, 30 fps, `window.renderAt(t)`, gravado por `captura.mjs` (Playwright-core + Edge + ffmpeg).
Narração Gemini (Puck). Primeira versão feita no OpenCode; esta é a versão corrigida (31/12/2026).

## Como rodar
`npm i`, gerar a voz (`voz/gerar.py`, chave em `~/.gemini/config/`) e os tempos, `python som/mix.py`, `node captura.mjs`.
Áudios e vídeo não estão no repo. Se a voz for gerada de novo, os tempos mudam: os cortes são presos ao índice da palavra.

## O que a revisão corrigiu (vale para os próximos)
- Fundo liso genérico atrás de close: usar o cenário real desfocado/ampliado (`lugar()` em `js/cena.js`).
- Um corte a cada 4,5 s ficou lento: cortes secos por índice de palavra (`cortes`), média 2,4 s.
- Câmera sempre de frente: incluir costas, inserts só das mãos e vista de cima.
- Título no primeiro quadro e legenda fora da área coberta pelo app (nada de texto em y<220 ou y>1480).
- Personagens secundários precisam ser bem diferentes dos principais (cabelo, óculos, cor).
- Sombra/objeto que o roteiro cita precisa aparecer em TODOS os planos da cena: conferir plano a plano.
- Conta com string vira NaN e o desenho some sem erro: `rev2.mjs` varre NaN a cada 0,1 s.
- Porta que o texto "abre" precisa abrir de fato na tela.

## Publicação
- Buffer (Instagram/TikTok): limite de upload de 100 MB; 106 MB virou 97 MB com `-b:v 5100k`.
- YouTube: o navegador da IA só anexa até 10 MB; a pessoa arrasta o vídeo e a IA preenche o resto.
- Conferir o canal ativo no Studio antes de enviar (há mais de um na mesma conta).
