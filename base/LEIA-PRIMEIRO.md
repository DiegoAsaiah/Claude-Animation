# LEIA PRIMEIRO — obrigatório antes de qualquer animação

Vale para toda conversa nova, animação nova, short, episódio ou ajuste.
Leia todos os arquivos abaixo, inteiros, antes de começar e siga-os o tempo todo.

**OBRIGATÓRIO EM TODO VÍDEO NOVO OU CONVERSA SOBRE ANIMAÇÃO (Asaiah, 26/12/2026, sem exceção):** antes de animar, ler inteiros TODOS os arquivos da tabela abaixo (incluindo base/RENDER-FINAL.md e base/PUBLICACAO.md), em especial base/GOSTO-ASAIAH.md, base/LICOES-ANIMACAO.md, base/ESTUDIO-EDICAO.md, base/estudio-edicao/COMO-CONSTRUIR.md e .claude/skills/animar-cena/SKILL.md. Depois construir os 2 estúdios (visualização + edição) do mesmo jeito do Sono e seguir o fluxo inteiro: roteiro → cena → estúdio de visualização → estúdio de edição → o Asaiah anima → aprender as edições (GOSTO "Como ele anima") → render bonito (path tracing ou fallback) → exportar → agendar só com "pode publicar".
Se dois arquivos discordarem, vale o `CLAUDE.md` (raiz) e depois o mais recente.

| Arquivo | O que tem |
|---|---|
| `../CLAUDE.md` | Regras que valem por cima de tudo (revisão é do Asaiah, economia de tokens) |
| `../.claude/skills/regras-asaiah/SKILL.md` | Regras do Asaiah: como falar, o que nunca fazer, publicação, fluxo |
| `GOSTO-ASAIAH.md` | Gosto e decisões dele; "Ele sempre pega" |
| `LICOES-ANIMACAO.md` | Erros já cometidos e técnicas; §8 Estúdio ao vivo |
| `../.claude/skills/animar-cena/SKILL.md` | Como animar (tempos, easing, detectores) |
| `FLUXO-EQUIPE.md` | Fluxo da equipe e subagentes de criação |
| `CHECKLIST-REVISAO.md` | Checklist antes de mandar para o Estúdio |
| `APRENDIZADOS.md` | Estilo visual, ritmo, técnico e lições de cada short |
| `ESTRATEGIA-SHORTS.md` | Gancho, retenção, final e checklist de Shorts |
| `ESTRATEGIA-VIDEO-LONGO.md` | Gancho e retenção para vídeos longos (~12 min) |
| `CABELO.md` | Como fazer o cabelo dos personagens |
| `BLENDER.md` | Levar uma cena para o Blender (o Asaiah anima lá) e trazer de volta — ferramentas em `ferramentas/blender/` |
| `RENDER.md` | Render final bonito: path tracing (regra), luz de noite acesa, prova antes de exportar, o que usar com e sem GPU, modelos prontos |
| `ESTUDIO-EDICAO.md` | Estúdio de edição (o Asaiah anima no navegador): o que ele tem que ter, fluxo até a exportação, testes — usar em TODO vídeo. Construção passo a passo: `estudio-edicao/COMO-CONSTRUIR.md` |
| `RENDER-FINAL.md` | Render da exportação: path tracing ou substituto, sombras que já bugaram e como evitar |
| `PUBLICACAO.md` | Título, descrição, hashtags e onde/quando programar (Buffer, 12h meio-dia, 1/dia em cada rede: YouTube, Instagram e TikTok) |
| `../.claude/skills/prever-short/SKILL.md` + `metricas/` | Previsão em faixa de views/engajamento com os números reais do canal (Buffer) e aprendizado 48 h depois |
| `ANALISE-CANAL.md` | O que funcionou e não funcionou no canal, mercado de animação simples no BR e vídeo ideal (27/12) |
| `REPOS-REFERENCIA.md` | Veredito dos 7 repositórios externos de animação (o que entra, o que não entra), técnicas absorvidas e checklist de som, causalidade e revisão (29/12) |
| `animacao-2d/` | **OBRIGATÓRIO em toda animação 2D:** `LEIA-OBRIGATORIO.md`, `ESTUDO-FRAME-A-FRAME-VITINHO.md`, `CHECKLIST-2D.md`, `personagem-2d-padrao.js`, `cena-2d-referencia.html`, `sintese-mix-2d-modelo.py` e `referencia_vitinho_grade.png` — 100% da referência criativa, técnica, design, narrativa e fluxo de exportação. **Sem limite de tempo** (Asaiah 29/12: o estúdio não bloqueia por duração em vídeo 2D) |
| `../animacoes/balao-mentira/` | **Último vídeo 2D aprovado (30/12):** `CAPACIDADES.md`, `LEIA.md`, `PROMPTS-SUBAGENTES.md`, `CONTRATO.md` e o motor completo. Copiar este processo em todo vídeo 2D novo |
| `ferramentas/confere-regras.mjs` | Trava do render final: roda o painel Regras do estúdio sem janela; com ❌ a exportação não começa |
| `ferramentas/corte-vertical.py` | Cortar vídeo longo deitado em shorts 9:16 sem barra preta (recorte segue o personagem, legenda palavra a palavra, gancho, chamada falada). Exemplo no ramo claude/previsao-shorts: `shorts/telecinese-cortes/cortes.py` |
| `ferramentas/legenda-blocos.py` | Agrupa palavras com tempo em blocos de legenda de até 3 palavras, sem artigo/preposição solta no fim; não separa negação, número+unidade nem nome composto; quebra em pontuação, pausa e citação; bloco fica até o próximo se o intervalo for < 0,5 s. `--teste` roda 11 testes. Entrada: `[{palavra,inicio,fim}]` (por exemplo da transcrição por palavra) |
| `ferramentas/palavras-tempo.py` | Áudio da fala -> JSON com tempo de cada palavra (faster-whisper, roda em CPU, sem GPU). `--roteiro texto.txt` troca a grafia ouvida pela do roteiro. Alimenta `legenda-blocos.py`. `--roteiro` alinha palavra a palavra. Testado com voz Puck real (modelo `small`, ~7% de erro antes do roteiro, 100% com ele); instalação no cabeçalho do arquivo |
| `ferramentas/decupar.py` | Decupa um `.mp4` de referência: detecta cortes (`ffmpeg`), alinha fala por palavra (`--transcrever`) e gera `cortes.json`, `decupagem.md` (tabela Motion.md) e `grade.png`; por corte mede câmera (avanço/recuo/pan e velocidade), densidade do cenário e brilho/pretos/brancos |
| `ferramentas/audio-shorts.py` | Corte de silêncio inicial, normalização −14 LUFS / true peak −1 dBTP em 2 passadas, SFX em código (`boing`, `riser`, `batimento`, `clang`), antecipação 2–3 quadros (30 fps) antes do impacto, SFX posicionado por palavra/evento (`posicionar-sfx`), ducking da trilha mais forte em palavra-chave (`ducking`) e ajuste automático de tempo |
| `ferramentas/checa-colisao.mjs` | Atravessamento e mão que não encosta, quadro a quadro (lê `window.__cena`, sonda em `ferramentas/sonda.js`). 3D: cápsulas do boneco x cenário/personagens/próprio corpo. **2D** (`personagem-2d-padrao.js`): acha as ~21 partes pelo nome das malhas (cápsula no desenho real da SVG) e checa no plano da tela personagem x personagem (ignora se \|Δz\| ≥ `zSep` 0,3 m), corpo x chão e x `solidos2D`; o próprio corpo 2D não conta. Prova: `q=colisaoTeste=dudu` ou `=chao` na cena 2D de referência TEM que dar achado |
| `ferramentas/captura-paralela.mjs` | Render paralelo em N workers sobre `base/captura.mjs` (aceita `WORKERS=4`, `FINAL=1`) |
| `animacao-2d/movimento-2d.js` | Easings, springs, `zoomPerceptual`, pausa pós-movimento, `entradaSaida` 3-props, `whipPan` 9 cópias, `impacto` (estrela + tremida + flash) e expressões (`olhoEspiral`, `olhoX`, `sorrisoDeLado`). O personagem 2D tem também `footPlant` (pé plantado), `moodBlink`/`humor()` (troca de expressão no piscar), `headLead` (cabeça antes do corpo) e `grip` (segurar objeto) |
| `../.claude/skills/estilo-canal/SKILL.md` | **OBRIGATÓRIO antes de todo roteiro 2D:** duas pilhas (estilo medido do canal × o que é nosso), regra de 3 vídeos, `STYLE.md`, mapa de beats, `REVISIONS.md` (30/12) |
| `../.claude/skills/checa-final/SKILL.md` | **OBRIGATÓRIO ao fim de toda cena/render:** checa-colisao + checa-velocidade + checa-quadro + checa-final.py, provas e tira comparativa (30/12) |
| `../.claude/skills/revisao-direcao/SKILL.md` | **OBRIGATÓRIO no roteiro e na revisão:** checklist de direção (intenção, forma de tempo, lei do vetor, cortes, som, legenda) (30/12) |
| `ferramentas/checa-quadro.mjs` | Por quadro: legenda/escrita na zona vermelha ou sobre rosto, cabeça/mão/personagem cortado na borda, objeto segurado longe da mão (`__cena.segurados`); corte de borda intencional (close, over-the-shoulder, entrada/saída por pan) se declara na cena em `__cena.permitirCorte = [{quem, partes, t0, t1, motivo}]` (sem motivo não vale; a saída lista quantos quadros cada permissão escondeu), pulo de tamanho >4× entre cortes e teste de determinismo. `node base/ferramentas/checa-quadro.mjs <pagina> [fps=10] [ini=] [fim=] [q=...] [semDet]`. Prova: `q=quadroTeste=texto`/`segura` dá achado |
| `ferramentas/checa-final.py` | No mp4 final: congelado >1 s, preto no meio, flash branco, fim seco em preto e cortes, com tira PNG de cada problema (código 1 se achar). `tira nosso.mp4 --vs ref.mp4 --de --ate`: referência em cima, nosso embaixo |
| `ferramentas/fechar-pausas.py` | Encurta pausas longas da voz com `atempo` (máx. 1,15×), guarda `voz_orig`/`palavras_orig` e reajusta o JSON de palavras. Sem `--aplicar` só mostra o plano |
| `ferramentas/roteiro-falas.py` | Roteiro por falas com id: `text` (legenda, com dígitos), `say` (forma falada, sem dígitos, vai ao TTS), `after` (pausa), `split`. Gera `tts.txt` e `mapa.json` |
| `fontes/` | Notas brutas da pesquisa (só consulta, não precisa ler) |
| `../.claude/skills/espectadores-simulados/` | Público simulado (20 personas ou 100) e ficha de 10 pontos para achar ponto fraco antes de renderizar ou postar; não prevê views |

## Como atualizar
- Assunto que já tem arquivo → atualize esse arquivo (sem apagar o que ainda vale).
- Assunto novo → crie UM arquivo aqui em `base/`, nome curto em MAIÚSCULAS (ex.: `SOM.md`), e acrescente uma linha na tabela acima.
- Regra geral fica só em `base/` (e nos skills). Cada projeto guarda só o próprio estado (`LEIA.md`/`PASSAGEM.md`).
- Conversa nova (/lembrar): ler tudo o que é geral (planos, estratégias, revisões aprovadas, gostos, skills, ferramentas aprovadas). NÃO ler nem cobrar o estado do vídeo anterior (onde parou, pendências, próximos passos): o /clear só vem com o vídeo pronto. Por isso, ao fechar um vídeo, tudo que ele ensinou e serve para outros vídeos tem que estar em base/ ou nos skills (Asaiah, 27/12/2026).
- Commit e push depois de cada atualização; conhecimento geral também no `main`.

- **Estúdio de edição pronto:** `base/estudio-edicao/estudio.html` + `USAR-O-ESTUDIO-PRONTO.md`. COPIAR, nunca recriar de memória.

## Animação 2D em SVG (30/12/2026)
Motor, técnicas e ferramentas do teste aprovado: `base/animacao-2d-svg/LEIA.md`.
