---
name: espectadores-simulados
description: Público simulado (20 personas ponderadas ou painel de 100) para achar ponto fraco em Shorts/Reels/TikTok antes de renderizar ou postar - gancho, queda por segundo, entendimento, ritmo, comentário. Usar quando o Asaiah pedir espectadores, avaliação de público, potencial viral ou análise de retenção de um vídeo ou roteiro.
---

# Espectadores simulados

Criada em 02/01/2027. **Não calibrada** com dado real. Serve para achar defeito, não para prever views.

## Passos
1. `node storyboard.mjs video.mp4 <pasta nova> [narracao.txt]` (só ffmpeg). Roteiro sem vídeo: usar só o texto.
2. Avaliar em 1 passada (ou poucos lotes), nunca 1 chamada por pessoa.
   - Rápido (padrão): `personas.json` (20 arquétipos, peso 5 cada).
   - Completo: `espectadores-100.json` em 5 lotes de 20.
3. Avaliação às cegas: não mostrar nota anterior, intenção nem qual versão é a nova. Persona `com_som: false` vê só as folhas, nunca a narração (separar em lote próprio).
4. Cada persona responde, segundo a segundo:
   `{"id","saiu_em_s","chegou_ao_fim","motivo_curto","queda_interesse_s","entendeu","achou_corrido","nota_0a10","comentaria","compartilharia","reveria","mudaria"}`
5. `node somar.mjs <duracao_s> respostas*.json [--video=v1] [--n=1000]` (um vídeo por vez)
6. Mostrar: passam de 3 s, curva, piores quedas com motivos, com x sem som, e **"corrido"/"entendeu" ao lado da retenção**.

7. Fazer também a ficha de 10 pontos de `references/criterios.md` (ler antes de avaliar) e mostrar ao lado das personas.

## O que olhar
- 0-3 s: primeiro quadro, o que faz parar, dá para entender sem som.
- Meio: segundo exato da queda; trecho sem mudança na tela.
- Fim: a virada paga a promessa? pede comentário de uma palavra? fecha em loop?

## Cuidados
- 37% das cotas têm paciência de 1-3 s: isso premia vídeo acelerado. O Diego achou os Shorts do Tito de 38-42 s curtos e corridos. Não acelerar só para subir a nota.
- Perfis, idades, som e paciência são suposição. O mesmo modelo que cria o vídeo julga: nota tende a ser enviesada.
- Calibrar: 48 h depois de postar, comparar com a curva de retenção do Studio e anotar aqui o erro.
