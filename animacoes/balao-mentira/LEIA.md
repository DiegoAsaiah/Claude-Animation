# "Nesta cidade, mentira vira balão" (30/12/2026) — aprovado ("gostei")

Vídeo 1080x1920, 30 fps, ~105 s, SVG puro. Mídia (mp4/wav/imagens) não fica no repo.
Agendado: TikTok e Instagram 07/01/2027, YouTube 08/01/2027, 12:00.

## Arquivos
ROTEIRO.md · CONTRATO.md (divisão dos 5 subagentes, lógica da história, planos por índice de palavra) · index.html + js/ · voz/ (gerar.py, tempos.py, tempos.json) · som/ (mix.py, eventos.py, passos.py) · captura.mjs · rev.mjs (folhas de contato)

## Refazer
1. `python voz/gerar.py` (Gemini TTS, voz Puck; chave em `~/.gemini/config/gemini_tts_key.txt`, nunca no repo)
2. `python voz/tempos.py` (tempo de cada palavra; gera js/tempos.js)
3. `python som/eventos.py` -> `python som/passos.py` -> `python som/mix.py` (-14 LUFS)
4. `npm i` -> `node rev.mjs` (conferir TODOS os planos) -> `node captura.mjs`

Atenção: uma narração gerada de novo muda os tempos; conferir planos, passos e sons (passos.py tem tempos fixos).

## Processo que foi aprovado
Teste curto (~21 s) aprovado antes do vídeo inteiro -> voz -> 5 subagentes (som, animação, objetos, efeitos, revisão), um dono por arquivo -> revisão por folhas de contato e correções -> prévia -> "gostei" -> publicar.

## Defeitos achados na revisão (não repetir)
Balão cortado na borda ou na cara de alguém · riscos de velocidade parecendo chuva · personagem escondido atrás da mesa · emoção final corrida · balão novo fora do quadro · objeto que quebra precisa aparecer inteiro antes · contagem de balões coerente · passos sincronizados com o pé.

## Publicação
- Miniatura do YouTube: Google (Modo IA) com um quadro do vídeo de referência. A simples (cópia do desenho) foi recusada. Aprovada em uso: personagem gigante em primeiro plano, cara de susto, cidade ao pôr do sol, texto enorme em 2 linhas ("MENTIU? VOOU!"), 1080x1920.
- Título: "Nesta cidade, mentira vira balão 🎈 #shorts". Legenda termina com pergunta.
- IA: TikTok/Instagram marcados como IA; YouTube "Não" (desenho, nada realista).
- Buffer: customScheduled -03:00. YouTube pelo Studio; o Diego escolhe o arquivo grande na tela de envio.
