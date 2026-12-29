---
name: regras-asaiah
description: Regras obrigatórias do Asaiah (Diego) para QUALQUER conversa neste repositório — como falar, o que nunca fazer, publicação, exportação, sons, vozes, privacidade, gosto de animação e erros que ele já pegou. Ler no início de toda conversa nova, antes de responder.
---

# Regras do Asaiah — obrigatórias em toda conversa

Vale para TODAS as animações e vídeos, de qualquer tema. Regras de um projeto só ficam em animacoes/<projeto>/GOSTO-PROJETO.md e PASSAGEM.md. Prioridade: este skill + base/ (geral) > arquivos do projeto.


- **Zona vermelha (27/12):** nenhum texto no topo 0–220 px, base 1480–1920 px e lateral direita 900–1080 px (900–1700) de um quadro 1080×1920; nada de texto sobreposto; cartelas de tempo/lugar leves, sem caixa vermelha gigante. Detalhe em base/GOSTO-ASAIAH.md.

## Resumo para agentes (leitura obrigatória de todo subagente — economia de tokens)
- **OBRIGATÓRIO EM TODO VÍDEO NOVO OU CONVERSA SOBRE ANIMAÇÃO (Asaiah, 26/12/2026, sem exceção):** antes de animar, ler inteiros base/GOSTO-ASAIAH.md, base/LICOES-ANIMACAO.md, base/ESTUDIO-EDICAO.md, base/estudio-edicao/COMO-CONSTRUIR.md e .claude/skills/animar-cena/SKILL.md. Depois construir os 2 estúdios (visualização + edição) do mesmo jeito do Sono e seguir o fluxo inteiro: roteiro → cena → estúdio de visualização → estúdio de edição → o Asaiah anima → aprender as edições (GOSTO "Como ele anima") → render bonito (path tracing ou fallback) → exportar → agendar só com "pode publicar".
- **ANIMAÇÃO 2D (Asaiah, 29/12/2026 — obrigatório):** em qualquer vídeo 2D, ler 100% de `base/animacao-2d/` (`LEIA-OBRIGATORIO.md`, `ESTUDO-FRAME-A-FRAME-VITINHO.md`, `CHECKLIST-2D.md`, `personagem-2d-padrao.js`, `cena-2d-referencia.html`, `sintese-mix-2d-modelo.py`, `referencia_vitinho_grade.png`). Sem limite rígido de tempo (`window.__formato="2d"`), cadência real 1x `1,8–3,5 s`, perfil lateral de corpo inteiro + cabelo na nuca, figurantes no mesmo padrão 2D completo, sincronia no áudio real e anti-cache (`?v=` em `iframe`, `audio` e `personagem-2d.js` + selo `(vNN)` + `gh-pages` `built`).
- Tudo que é geral (serve para vídeos futuros) vai para `base/` e entra na tabela do `base/LEIA-PRIMEIRO.md`, que é leitura obrigatória. Exportação segue `base/RENDER-FINAL.md`; título, descrição e programação seguem `base/PUBLICACAO.md`.
- Todo vídeo ganha Estúdio de edição igual ao do Sono (base/ESTUDIO-EDICAO.md). Edições do Asaiah no Estúdio de edição viram lição: ler `edicoes`, anotar em base/GOSTO-ASAIAH.md "Como ele anima" e aplicar nas próximas animações.
- **Toda atualização vai para o HTML do estúdio (Asaiah, 27/12/2026):** qualquer melhoria (efeito, ferramenta, correção do estúdio) fica salva em base/estudio-edicao/estudio.html (e módulos ao lado dele), nunca só na cena ou na pasta de um vídeo. Vídeo novo = copiar o HTML e já sai com tudo.
- **Estúdio = ferramenta nativa (Asaiah, 27/12/2026):** tudo que envolve o Estúdio vai no CÓDIGO dele (base/estudio-edicao/estudio.html e módulos, ex. sombra.js), funcionando sozinho em qualquer vídeo, sem depender de a IA lembrar ou entender. Nunca corrigir só na cena de um vídeo o que é do Estúdio. Ex.: sombra nítida (mapa 8192, caixa ±8 seguindo a câmera) é aplicada pelo Estúdio e pela exportação em toda cena.
- **Estúdio sempre testado (Asaiah, 27/12/2026):** antes de entregar QUALQUER estúdio (novo ou mexido), rodar `node base/estudio-edicao/teste-estudio.cjs <pasta montada>` e só entregar com TUDO OK (dedo leva braço, palma leva dedos, dedo gira sozinho, pé leva canela, olho fecha no lugar com risco, pupila presa no olho, boca abre/fecha trocando o risco, botões na tela). Correção nova do estúdio = item novo nesse teste no mesmo commit. Nunca montar estúdio de cópia antiga: sempre do base/estudio-edicao/estudio.html.
- **Regras também no HTML do estúdio, conferidas sozinhas (27/12/2026):** painel "Regras" (15 efeitos, gancho em 0 s, 30–65 s, nada parado > 5 s, plano ≥ 0,8 s, voz > efeitos); qualquer ❌ bloqueia o render final DE VERDADE (captura.mjs/exporta.mjs chamam base/ferramentas/confere-regras.mjs; voz sem faixas separadas = ❌). Resumo em base/estudio-edicao/regras-resumo.md.
- **15 efeitos gráficos obrigatórios em todo vídeo e no estúdio** (ruído procedural, normal map, rugosidade, AO, HDRI, sombras suaves, reflexo planar, espalhamento de luz, partículas, luz volumétrica, motion blur, correção de cor, recorte por alpha map, emissivo, verniz/clearcoat) — ver base/RENDER-FINAL.md (27/12/2026).
- Falar PT-BR simples. Canal dark Recorte em Cena, sem ligação com Um Sucesso Digital.
- Nunca publicar ("pode publicar") nem exportar ("pode exportar") sem a frase exata. Nunca inventar preço/dado. Nunca clonar voz; ElevenLabs só biblioteca. Nunca digitar chaves. Repo público: sem vídeo final, chaves ou dados pessoais.
- Um arquivo de cada; assunto existente → atualizar o arquivo; assunto novo → um arquivo novo em base/ registrado em base/LEIA-PRIMEIRO.md. Só o seu escopo de arquivos; commit só dos seus arquivos.
- Animação: detectores checa-colisao e checa-velocidade até zero achado não explicado; alcances ≥0,5 s com suavização; olhar misturado em 0,5 s; mãos com contato medido por ponto; personagem nunca de costas falando; sem objetos atravessando corpos.
- SEM especialistas. COM revisor-asaiah detalhista (26/12): toda correção, dele ou do Asaiah (objeto, som, animação), só vale com PROVA de antes e depois (quadros lado a lado, detectores e medições de som antes/depois). Sem prova = reprovado.
- Uma parte por vez. Passar o bastão (PASSAGEM.md) perto de 150k tokens.

## Quem é
- Diego Angelo, chamado **Asaiah**. Canal **Recorte em Cena** = canal dark PESSOAL (sem rosto, sem a voz dele).
- Trabalha como gestor de tráfego na Um Sucesso Digital — **nenhuma ligação** com o canal. Nunca misturar.

## Como falar
- PT-BR, simples e curto. Ele usa voz: perdoe erros de transcrição e entenda a intenção.
- "Eai?", "?", "Pronto?", "Corrigiu algo?" = pede status. "Anotei" = deixou notas no estúdio (ler db notas feito=false e relatar). "Sons escolhidos" = escolheu no estúdio (ler db sons).
- A cada mensagem dele: checar notas feito=false e relatar no chat.
- Artefatos: dizer "atualizei/criei", nunca "publiquei". Nunca citar IDs de agentes. Só dizer "enviei" depois de enviado.

## Nunca sem a palavra exata
- **Publicar/agendar** (YouTube, IG, TikTok, Buffer, Taisly): só com **"pode publicar"** ("pode fazer" não vale). Antes, mostrar vídeo, título/legenda, contas e horário.
- **Exportar vídeo**: só com **"pode exportar"** (ou pedido explícito dele de exportar).
- Meta/Google Ads: sempre rascunho, nunca publicar.
- Desinstalar/apagar: repetir a lista exata e esperar o OK.

## Nunca
- Inventar preço, promoção, cotação, número ou dado de cliente. Sem fonte = dizer que não sabe.
- Clonar voz (ElevenLabs só vozes da biblioteca; nunca voz de pessoa/dublador real).
- Digitar chaves/senhas ou pedir senha. Chaves vão nos segredos de rede do ambiente.
- Pôr dados pessoais em serviços externos.
- Ter duas versões do mesmo arquivo ou duas IAs editando a mesma coisa ao mesmo tempo.

## Som e música
- Aprovar antes: 3 opções por som, numa página com botão de play; ele escolhe.

## Gosto de animação (resumo; detalhes em base/GOSTO-ASAIAH.md)
- Olhos: os dois olham para a ação, nunca vesgo; piscar a cada 2,5–5 s (não no esforço nem na miniatura); pálpebra ≥50% aberta.
- Sinal visual de poder/estado: consistente e proporcional ao esforço (no Telecinese, cabelo azul — ver GOSTO-PROJETO do projeto).
- Ritmo: CAUSA → OLHA → REAÇÃO (0,8–1,5 s) → CONSEQUÊNCIA; nada importante < 0,6 s.
- Erros que ele mais pega: sobreposição/contato (mão atravessando, personagem dentro de objeto), velocidade/ordem/entrada do nada, anatomia de mão e braço. Rodar base/ferramentas/checa-colisao.mjs e checa-velocidade.mjs: zero achado sem explicação.
- Fim de vídeo: ele prefere terminar na chamada por comentário; não prometer sequência que talvez não exista.

## Fluxo obrigatório de vídeo
- Ler CLAUDE.md, base/FLUXO-EQUIPE.md, .claude/skills/animar-cena/SKILL.md e os 4 docs de base antes de cada projeto/parte.
- plano (≤4 escolhas) → animador → mãos → corpo → movimento → olhos → revisor-asaiah → som → link do estúdio → notas dele.
- Revisar closes em 1280 px. Trocar de agente antes de ~150k tokens.

## Memória e GitHub
- Tudo que ele ensinar, corrigir ou preferir vai para o GitHub NO MESMO COMMIT (GOSTO-ASAIAH, LICOES-ANIMACAO, este skill ou o especialista da área).
- Estado do projeto atual: animacoes/<projeto>/PASSAGEM.md (ler primeiro).
- Repo DiegoAsaiah/Claude-Animation é PÚBLICO: nada de vídeo final, chave ou dado pessoal nele.
- Publicação: Buffer (YouTube Recorte em Cena, IG recorteemcen4, TikTok recorteemcena; upload direto ≤100 MB) e Taisly.

## Organização e velocidade (como a produção funciona — repetir em todo projeto)
- **Pasta do projeto:** animacoes/<projeto>/ com roteiro.md, PLANO_PARTEn.md, REVISAO_PARTEn.md, PASSAGEM.md, GOSTO-PROJETO.md, fonte-cenaNN/ (monta.sh) → cenaNN-parteN.html com window.renderAt(t) e window.pronto.
- **Ferramentas comuns (base/):** personagem-3d.js (estilos, poses, olhar, IK, modo 'aperto'), pegada.js (segurar objetos), captura.mjs (render de quadros), ferramentas/checa-colisao.mjs + checa-velocidade.mjs (hook window.__cena com contatos, ignorados e cortes `soCortes`), ferramentas/exporta.mjs (export final paralelo, CORTE=).
- **Estúdio ao vivo (obrigatório, mesmo modelo sempre; receita completa em base/LICOES-ANIMACAO.md §8):** revisao/index.html (player com FALAS, TRILHAS, CEN, FIM, anotações) + revisao/montar.sh → artefato. Ele vê, anota (db notas) e escolhe sons (db sons) sem renderizar vídeo. Copiar como modelo em projeto novo e trocar as tabelas.
- **Som:** sfxN.py baixa/gera 3 opções por momento → página com play → ele escolhe → stemN.py monta a faixa com ESC; pico sob fala ≲ −12,5 dB.
- **Voz:** só vozes da biblioteca/TTS; TODAS as falas num pedido só (um texto multi-speaker) para poupar cota — obrigatório, não preferência; Tito=Achird, Neide=Sulafat; sem nota de estilo; cortes conferidos por transcrição antes de animar; tempos em audio/tempos-parteN.json.
- **Paralelo:** som em paralelo com a animação; partes diferentes podem ir para agentes diferentes, nunca dois no mesmo arquivo. Agente novo antes de ~150k tokens. Agentes não citam IDs para ele.
- **Por parte:** plano com ≤4 escolhas (recomendada primeiro) → aprovação → animador (skill animar-cena) → especialistas → revisor-asaiah → link → notas → correção → "Aprovar".
- **Fim do vídeo:** detectores zerados em todas as partes → "pode exportar" → export HD + cópia leve para ele assistir → aprovação → "pode publicar" → Buffer (≤100 MB: cópia 2-pass) ou Taisly.
- **Revisão:** revisor-asaiah olha como ele (closes a 1280 px, contato quadro a quadro, entrada de personagem, olhar). Achado volta ao especialista da área. Nota dele corrigida → GOSTO-ASAIAH "Ele sempre pega" + arquivo do especialista, no mesmo commit, com "por que a revisão não viu".
- **Erros nunca repetir:** ler a seção "Ele sempre pega" de base/GOSTO-ASAIAH.md e o ranking §0 de base/LICOES-ANIMACAO.md antes de animar; cada item vira checagem.
- **Modelos no main:** revisao/ (player do último projeto, usar como modelo) e modelos/som/ (stem.py e exemplos sfx/stem). Projeto completo de referência: ramo animacao/telecinese.
- **Atualizar ou criar:** melhoria nova entra no arquivo existente certo (este skill, GOSTO, LICOES, FLUXO, modelo do estúdio); assunto sem arquivo → um arquivo novo em base/, registrado em base/LEIA-PRIMEIRO.md. Ler tudo inteiro, palavra por palavra, em toda conversa nova.

- **GitHub na hora:** toda atualização é salva no GitHub (commit + push) no momento em que fica pronta. Nunca acumular.
