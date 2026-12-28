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

## 4. Base atual (28/12/2026, 45 posts no Buffer, 18–28/12; tabela só com posts de 48 h+)
| Rede | Posts | Views mediana | Faixa típica (p25–p75) | Máx | Engaj. mediano |
|---|---|---|---|---|---|
| Instagram | 12 | 860 | 155–1.447 | 1.699 (Dona Neide, 26/12) | 7,0% |
| YouTube | 14 | 1.235 | 542–1.276 | 2.920 (Bateria das pessoas) | 2,1% |
| TikTok | 9 | 1 | 0–60 | 496 (Não olha pra trás) | 6,7% |
- Instagram é bimodal: ou ~1.100–1.700 (alcance ~1.100) ou ~130–450. Os altos: varinha, carregador, Dona Neide, regra, Tito invisível, placa NÃO APERTE.
- Instagram pode crescer depois de 48 h: "Mão cibernética" foi de 260 para 449 em 1 dia. Conferir de novo antes de dar a previsão como errada.
- Mais engajamento/retenção no IG: varinha (9,4%, 66 s vistos), carregador (8,1%, 65 s), Dona Neide (8,7%) = histórias de afeto/escolha.
- YouTube: a maioria fica em ~1.000–1.400; os fracos (72–376) foram dias com 2–3 vídeos parecidos (22/12) e "Coisas se mexendo" (140). Os de 27–28/12 ainda estão em 0–56 (menos de 48 h).
- TikTok: conta nova, quase tudo 0–66 views; só "Não olha pra trás" passou (496, mistério/medo).
- Comentários ~0 em tudo (no máximo 1 por post desde 25/12): a chamada final ainda não converte.

## 5. Aprender (48 h depois de publicar)
1. Atualizar o CSV (§1) e comparar com `previsoes.md`: acertou a faixa? Anotar o erro.
2. Se errou: escrever 1 linha do porquê provável e ajustar os itens/pesos da §2 ou o texto da §4.
3. Commit e push (skill + CSV + previsoes.md), também no main.
