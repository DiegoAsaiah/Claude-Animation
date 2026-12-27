---
name: prever-short
description: Prevê em FAIXA (nunca número exato) views, curtidas, comentários e engajamento de um short do Recorte em Cena antes de publicar, usando os números reais do canal (Buffer) e uma nota de checklist; depois de 48 h compara com o real e aprende. Use quando o Asaiah pedir previsão, "quanto vai dar", "vale postar?", ou antes de agendar um short.
---

# Prever short (Recorte em Cena)

Regra de ouro: **nunca inventar número**. A previsão é uma faixa tirada dos shorts parecidos do próprio canal. Com poucos dados, a faixa é larga, e isso tem que ser dito.

## 1. Atualizar os dados (sempre antes de prever)
1. Buffer: `get_account` → `list_posts` (status sent, `includeMetrics: true`, first 100). O resultado é grande: salvar e extrair com python para `base/metricas/historico.csv` (colunas: data, rede, texto, views, reach, reactions, comments, shares, saves, engagementRate, averageTimeWatched, totalTimeWatched).
2. O Buffer atualiza 1x por dia. Post com menos de 48 h não entra na base de comparação.
3. Commit do CSV atualizado (o repo é público: só métricas e título, nada de dado pessoal).

## 2. Nota do short (0–10, antes de publicar)
Cada item vale 1 ponto (base/ESTRATEGIA-SHORTS.md e GOSTO-ASAIAH):
1. Gancho visual + falado nos primeiros 2 s (pergunta "E se…" ou situação estranha já em cena).
2. Personagem fixo do canal (Tito, Dona Neide) e rosto legível.
3. Tema novo (não repete o tema dos últimos 3 posts).
4. ~5 s por batida, câmera calma, entendível sem som (legenda em amarelo).
5. Revelação a cada poucos segundos (nada parado > 5 s).
6. Duração de 30 a 65 s.
7. Final com chamada FALADA e escolha simples (comentar A ou B).
8. Emoção clara (medo, cuidado/afeto, humor): no canal, as que mais retêm são afeto e mistério (ver §4).
9. Legenda do post com pergunta e o gancho na 1ª linha.
10. Um post por rede por dia, às 8h (base/PUBLICACAO.md), sem dois vídeos no mesmo dia.

## 3. Como dar a faixa
1. Achar os 3–5 shorts mais parecidos no CSV (mesma rede, mesmo tipo de tema/gancho e nota parecida).
2. Faixa = do menor ao maior desses parecidos. Ajuste: nota ≥8 puxa para a metade de cima; ≤5 puxa para baixo. Nunca passar do máximo do canal sem dizer "acima do que o canal já fez, pouco provável".
3. Dizer a confiança: baixa (<10 posts na rede), média (10–30), alta (>30).
4. Formato da resposta (curto, PT-BR):
   `Instagram: 900–1.600 views · 40–90 curtidas · 0–3 comentários · engaj. 5–8% (confiança baixa, parecido com: Dona Neide, Varinha)`
5. Anotar a previsão em `base/metricas/previsoes.md` (data, short, faixa por rede, nota).

## 4. Base atual (27/12/2026 tarde, 38 posts de 18–26/12, todos do Buffer; os 3 de 27/12 ainda sem dado)
| Rede | Posts | Views mediana | Faixa típica (p25–p75) | Máx | Engaj. mediano |
|---|---|---|---|---|---|
| Instagram | 13 | 1.270 | 157–1.467 | 1.688 (Dona Neide) | 5,8% |
| YouTube | 16 | 1.210 | 715–1.267 | 2.920 (Bateria das pessoas, 19/12, 4 comentários) | 2,0% |
| TikTok | 9 | 0 | 0–60 | 266 (Não olha pra trás) | 0% |
- Instagram é bimodal: ou ~1.100–1.700 (alcance ~1.100) ou ~130–260. Os altos: varinha, carregador, Dona Neide, regra, Tito invisível.
- Mais engajamento/retenção no IG: varinha (9,4%, 66 s vistos), carregador (8,1%, 65 s), Dona Neide (8,2%) = histórias de afeto/escolha.
- YouTube: a "queda desde 22/12" era em boa parte falta de dados (o Buffer só passou a trazer em 27/12 os posts de 23–25/12, que deram 1.100–1.350). Os baixos de verdade: 22/12 (376 e 72) e "Coisas se mexendo" (39). Os de 26/12 tarde também subiram depois: Dona Neide 0 → 1.188, Reflexo 97 → 828, Coisas se mexendo 39 → 140. Padrão real: YouTube é bimodal (~1.100–1.350 ou < 400) e demora 1–2 dias para os números aparecerem no Buffer; não julgar YouTube antes de 48 h.
- TikTok: conta nova, quase tudo 0 view (provável fase de teste/restrição da conta nova).
- Comentários ~0 em tudo: a chamada final ainda não converte (exceção: Bateria, 4 no YouTube).

## 5. Aprender (48 h depois de publicar)
1. Atualizar o CSV (§1) e comparar com `previsoes.md`: acertou a faixa? Anotar o erro.
2. Se errou: escrever 1 linha do porquê provável e ajustar os itens/pesos da §2 ou o texto da §4.
3. Commit e push (skill + CSV + previsoes.md), também no main.
