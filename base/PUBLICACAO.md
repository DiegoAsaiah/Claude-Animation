# PUBLICAÇÃO — título, descrição e programação (todo vídeo)

Nunca publicar ou programar sem o Asaiah dizer "pode publicar". "Pode fazer" não vale.

## Título e descrição
- Só fatos que o vídeo fala. Não inventar números.
- **YouTube — título:** a pergunta do gancho + 1 emoji. Ex.: "E se você ficasse 24 horas sem dormir? 😵"
- **YouTube — descrição:**
  - a pergunta com emoji;
  - 2–3 frases contando a história com os fatos do vídeo;
  - uma frase de suspense ("E a cura é uma só. 😴");
  - a chamada "Comenta SIM ou NÃO 👇" (a mesma que o personagem fala);
  - as hashtags `#shorts #esevoce #animação #<tema> #curiosidades #recorteemcena`.
- **Instagram:** mais curta, as mesmas hashtags sem #shorts e com `#reels` no fim.
- **TikTok:** uma linha só (pergunta + 2 fatos + chamada), hashtags com `#fyp` no fim.
- Personagem ou filme famoso: só citar como referência ("estilo Uncharted"), nunca copiar.

## Onde programar
- **Buffer** (organização "My organization"):
  - **1 vídeo por dia em cada rede** (YouTube, Instagram e TikTok — inclusive TikTok é 1 por dia às 12h, não vários no mesmo dia);
  - o Buffer precisa de link público do vídeo.
- **Taisly:** o plano grátis tem 5 posts no total, e os 5 já foram usados; publicar não devolve a vaga. Só usar se ele mudar de plano.
- Horário padrão: **12h (meio-dia, Brasília)**, **1 vídeo por dia em cada rede** (YouTube, Instagram e TikTok).
  - Antes de propor data, listar os posts programados no Buffer (`list_posts`, status scheduled) e no Taisly.
  - O próximo dia livre às 12h (meio-dia) em cada rede é a sugestão.
  - Ele também pode programar o YouTube sozinho, em outro horário: perguntar.
- Antes de programar, confirmar com ele: o vídeo, os textos, as redes, o dia e a hora.

## O que funcionou (Sono, 27/12/2026)
- Buffer com vídeo local: `upload_asset` com `file {name, size exato em bytes (stat -c %s)}` → `curl -X PUT --data-binary @arquivo` na URL devolvida (vem `status: ready`) → `create_post` por rede com o id do asset, `customScheduled` + `dueAt` com -03:00. Instagram: `metadata.instagram {type: reel, shouldShareToFeed: true}`.
- Mesmo com o aviso "10 agendados no plano", o Buffer aceitou mais posts.
- (27/12/2026, Asaiah) Tamanho: o MAIOR que o conector do Buffer aceitar (qualidade máxima). Não reduzir para 35 MB de cara: tentar o arquivo final; só se o upload falhar, reencodar o mínimo necessário e anotar aqui o limite real que passou. (Antes: 53 MB falhou no PUT pelo proxy, 35 MB passou.)
- (27/12/2026, Asaiah) NÃO marcar como IA: `isAiGenerated` fica desligado (false) em todas as redes.
- (27/12/2026) Nunca usar `addToQueue`: a fila joga em horários aleatórios (20:48, 22:34, 9:34). Sempre `customScheduled` às **12h (meio-dia)** do próximo dia livre de CADA rede, **1 por dia em cada rede** (YouTube, Instagram e TikTok; atualizado em 28/12/2026).
- Antes de agendar, ver o próximo dia livre às 12h em cada rede (YouTube, Instagram e TikTok podem estar em dias diferentes).

## YouTube no Buffer grátis travou (29/12/2026)
- O Buffer Free **não publica mais sozinho no YouTube** (post novo nem edição): "Automatic publishing to YouTube is not available on the Free plan… Use Notify Me". TikTok e Instagram seguem funcionando no Buffer.
- Enquanto não voltar: **YouTube é programado pelo Asaiah no YouTube Studio** (12h). O Claude entrega título, descrição e configurações prontos (não é para crianças; conteúdo sintético "Não"; categoria Filmes e animação). Miniatura de Short só pelo app do celular.
- Nunca apagar post de YouTube no Buffer para "liberar": não dá para recriar (planta perdeu o post assim).
- Testados e descartados (não são grátis de verdade ou travam YouTube): Taisly free (postLimit 0), JuzPost, Sentworth, Postiz nuvem (só teste 7 dias com cartão), API própria do YouTube/Postiz self-host (app não auditado → vídeos ficam privados). Possível: Metricool Free (20 posts/mês, MCP oficial; YouTube Shorts não confirmado).
- Vídeo exportado perdido? O asset do Buffer tem link público em `assets[].source` (get_post) — dá para baixar de volta.
- Gemini: o Claude não tem acesso; para miniatura, passar o prompt + um quadro do vídeo para ele usar no Gemini.
