# O que uma IA precisa para repetir a qualidade deste vídeo

## Ferramentas no PC
Terminal · Node + playwright-core + Edge · ffmpeg/ffprobe · Python com numpy, soundfile, librosa, faster-whisper · chave do Gemini (TTS) em arquivo local · capacidade de VER imagens (indispensável para a revisão) · subagentes (ideal) · navegador logado (miniatura e YouTube) · Buffer (TikTok/Instagram).

## Ordem
1. Ler `base/LEIA-PRIMEIRO.md`, a skill `estilo-vitinho-2d` e esta pasta.
2. Roteiro e teste de ~20 s; só seguir com o "aprovado" dele.
3. Voz (Puck) e tempo de cada palavra; toda a animação se ancora no índice da palavra.
4. CONTRATO.md antes dos subagentes: estilo, lógica da história, um dono por arquivo, planos por índice de palavra.
5. Som, animação, objetos, efeitos (PROMPTS-SUBAGENTES.md); integrador escreve js/cena.js.
6. Cada subagente renderiza e OLHA os próprios PNGs.
7. Revisor separado que não edita; integrador corrige e revê só o que mudou.
8. Prévia 720p para ele; final 1080x1920 só o aprovado.

## Critério de aprovado
Nada atravessando ou cortado · rosto sempre visível · algo se mexe o tempo todo · objetos/balões coerentes entre planos · legenda igual à fala · voz ≥10 dB acima do fundo, -14 LUFS, pico ≤-1 dBTP. O áudio só é medido pela IA: quem julga o som é ele.

## Limite honesto
Isto reproduz o processo e o motor, não garante resultado idêntico: depende do modelo, de ele enxergar os quadros e de revisar de verdade. Comparar sempre com o vídeo publicado do canal.
