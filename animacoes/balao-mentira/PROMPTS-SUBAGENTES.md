# Instruções dadas aos subagentes (texto usado neste vídeo)

Troque o nome do projeto e o conteúdo do CONTRATO; o resto serve como está. A ferramenta precisa rodar subagentes; sem isso, fazer as 5 áreas em sequência.

## Revisão quadro a quadro do teste

Revisão final do vídeo em "<pasta-do-canal>/Teste estilo Vitinho/" (ler CONTRATO.md; fontes em js/ e som/; render: `node captura.mjs` gera teste.mp4, `node captura.mjs 1.2 3 ...` gera quadros/q_t.png). Extraia com ffmpeg folhas de contato de teste.mp4 (pelo menos 4 quadros por segundo, mais 10 por segundo nas trocas de plano) e olhe todas com Read. Procure: rosto coberto, texto/balão cortado na borda, coisas atravessando corpo, barbante solto da mão, boca sem combinar com a fala (narração em 1ª pessoa: boca só mexe em fala de personagem), piscadas, legenda, trocas bruscas, planos parados demais, bordas vazias. Corrija você mesmo nos arquivos, renderize de novo (rode som/mix.py antes se mudar eventos) e reconfira os trechos alterados. Não publique nada. Responda em até 8 linhas: o que corrigiu e o que ficou pendente.

## Animação dos personagens

Você é o dono da ANIMAÇÃO. Leia <pasta-do-canal>/Video balao completo\CONTRATO.md e implemente a sua parte em js/personagens.js dessa pasta (edite só esse arquivo). Mantenha a API existente compatível. Teste renderizando cada novo personagem/pose em PNG (playwright-core já instalado na pasta, Edge em C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe; use um html/script de teste dentro de uma subpasta _teste_anim/) e olhe as imagens: joelhos naturais, botas pesadas, nada atravessando. Relate em poucas linhas a API final.

## Cenários e objetos

Você é o dono dos OBJETOS e cenários. Leia <pasta-do-canal>/Video balao completo\CONTRATO.md e implemente a sua parte em js/cenarios.js dessa pasta (edite só esse arquivo; mantenha o que já existe). Cenários ricos e coloridos no mesmo estilo dos atuais. Teste renderizando cada fundo e objeto em PNG (playwright-core instalado na pasta, Edge em C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe; script de teste em _teste_obj/) e olhe as imagens. Relate em poucas linhas a API final e onde fica o chão/pontos de encaixe de cada fundo.

## Efeitos visuais

Você é o dono dos EFEITOS. Leia <pasta-do-canal>/Video balao completo\CONTRATO.md e implemente a sua parte em js/efeitos.js dessa pasta (edite só esse arquivo; mantenha as funções existentes). Teste renderizando em PNG (playwright-core instalado na pasta, Edge em C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe; script em _teste_fx/) e olhe as imagens. Relate em poucas linhas a API final.

## Som e trilha

Você é o dono do SOM. Leia <pasta-do-canal>/Video balao completo\CONTRATO.md e implemente a sua parte na pasta som/ (edite só som/). Gere som/eventos.json e som/mix.wav. Meça LUFS, pico, margem voz/fundo e duração e relate em poucas linhas.

## Revisão do vídeo completo

Você é o REVISOR (quinto subagente). Não edite arquivos do projeto; só relate. Projeto: <pasta-do-canal>/Video balao completo (leia CONTRATO.md). Vídeo final: balao.mp4 (105 s, 30 fps). Extraia quadros com ffmpeg numa subpasta _revisao/ (cerca de 2 por segundo em folhas de contato, e sequências densas nas trocas de cena e ações: balões nascendo/estourando, queda no colo, bota afundando, barbantes arrebentando, gato) e olhe as imagens. Confira: número de balões coerente em cada plano, barbante preso na mão, nada atravessando corpo/rosto, legenda igual à narração (voz/tempos.json) e sem cobrir rosto, boca só mexe quando o personagem é citado, saltos estranhos, quadros pretos ou congelados. Áudio: só dá para medir (LUFS, pico, silêncios) e comparar tempos de som/eventos.json com a imagem. Relate em lista curta só defeitos reais, com o segundo exato e sugestão, ordenados por gravidade.
