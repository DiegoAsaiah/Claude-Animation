---
name: lembrar
description: Relembra as regras, aprendizados e onde o trabalho parou. Use quando o Asaiah digitar /lembrar ou no começo de uma conversa nova.
---
Responda em PT-BR, curto.
0. PRIMEIRO puxe o main: `git fetch origin main` e traga as regras novas para o ramo atual (`git checkout origin/main -- CLAUDE.md base .claude`, sem apagar o que o ramo tem de mais novo; confira com `git diff`). Outra conversa pode ter mudado regras no main. Nunca leia só a cópia local.
1. Leia `base/LEIA-PRIMEIRO.md` e TODOS os arquivos que ele lista, e o `LEIA.md`/`PLANO.md` do projeto mais recente (veja `git log` e os branches `animacao/*`).
2. Siga as regras de lá durante toda a conversa (nunca exportar sem "pode exportar", nunca publicar sem "pode publicar", nunca clonar voz, nunca digitar chaves, commit e push de tudo, usar subagentes).
3. **OBRIGATÓRIO EM TODO VÍDEO NOVO OU CONVERSA SOBRE ANIMAÇÃO (Asaiah, 26/12/2026, sem exceção):** antes de animar, ler inteiros base/GOSTO-ASAIAH.md, base/LICOES-ANIMACAO.md, base/ESTUDIO-EDICAO.md, base/estudio-edicao/COMO-CONSTRUIR.md e .claude/skills/animar-cena/SKILL.md. Depois construir os 2 estúdios (visualização + edição) do mesmo jeito do Sono e seguir o fluxo inteiro: roteiro → cena → estúdio de visualização → estúdio de edição → o Asaiah anima → aprender as edições (GOSTO "Como ele anima") → render bonito (path tracing ou fallback) → exportar → agendar só com "pode publicar".
4. Diga a ele em até 5 linhas: projeto atual, onde parou e o próximo passo.
