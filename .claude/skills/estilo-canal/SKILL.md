---
name: estilo-canal
description: Medir o estilo de um canal de referência (ex.: Vitinho) a partir de 3 vídeos dele e escrever um Short NOSSO nesse estilo, sem copiar título, premissa, personagens nem mundo. Use antes de todo roteiro novo de Short 2D e sempre que o Asaiah pedir "no estilo do canal X".
---
Responda em PT-BR, curto. Origem das ideias: kelano86/style-short (MIT), reescrito por nós.

## 1. Duas pilhas (regra central)
- **Pilha DELES (medida, pode imitar):** ritmo de cortes, forma da história (atos, gancho, virada, final), palavras por minuto, fração do tempo com narração, tempo e agrupamento de legenda, tipos e velocidade de câmera, mix (voz × trilha × SFX, LUFS), acabamento (brilho, densidade de cenário).
- **Pilha NOSSA (nunca vem dos vídeos deles):** título, premissa, gancho escrito, personagens (Tito fixo narrando em 1ª pessoa), nomes, mundo, cores, música, voz (Puck da biblioteca, sem clonar).
- Escrever `PILES.md` no projeto com as duas listas. Nenhuma rodada pode puxar item da pilha nossa para a deles.

## 2. Três vídeos, não um
- O que aparece nos 3 = estilo. O que aparece em 1 só = tema daquele vídeo → NÃO usar.
- Antes do roteiro: `yt-dlp --flat-playlist @Aprendendocomvitinho/shorts` e conferir que título, premissa e gancho não repetem nenhum (regra do LEIA-OBRIGATORIO 2D).

## 3. Medir (ferramentas nossas)
- `python3 base/ferramentas/decupar.py video.mp4 --transcrever` nos 3 → cortes, câmera por plano, densidade, brilho, fala por palavra. Já há decupagens em `base/animacao-2d/decupagens/`.
- Gerar `STYLE.md`: cada alvo com valor e marca **medido** (número da ferramenta) ou **visto** (olho). Ex.: média de corte 2,9 s (medido), palavras/min, narração % do tempo.

## 4. Roteiro a partir do mapa de beats
- Tabela beat · tempo · função · o que a tela mostra · recurso (whip, punch-in, onomatopeia), tirada das decupagens.
- Orçamento de palavras = duração × palavras/min medido.
- Cada fala tem que ser encenável pela imagem (nada de explicação por cartão).
- Roteiro em `roteiro.json` validado por `base/ferramentas/roteiro-falas.py` (`text` legenda, `say` para o TTS, `after` pausa).

## 5. Rodadas
- Uma lacuna por rodada, anotada em `REVISIONS.md` com número antes e depois (mesma ferramenta e mesma medida usadas na referência).
- Correção que não move o número é desfeita.
- Nota 0–10 em: visual, movimento, ritmo, legenda, som, história. Voz e música vão para a lista "Para o Asaiah julgar".
- Fechar com a skill `checa-final` e a `revisao-direcao`.
