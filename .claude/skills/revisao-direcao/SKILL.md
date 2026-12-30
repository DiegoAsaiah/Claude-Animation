---
name: revisao-direcao
description: Checklist de direção para roteiro e revisão de Shorts 2D narrados (intenção de cada trecho, forma de tempo da ação, cortes, som, legenda). Use ao escrever o roteiro/folha de tempos e de novo na revisão, junto com o revisor-asaiah.
---
Responda em PT-BR, curto. Origem: openmotion-director (Apache-2.0), guias do hypit (Apache mod.), reelmimic (MIT) — tudo reescrito por nós. Completa `base/REPOS-REFERENCIA.md`.

## Antes do roteiro
- [ ] Uma frase: "o que o espectador vai VIVER" (a imagem mostra; o texto não explica — sem cartão).
- [ ] Cada trecho tem papel causal: alguém quer algo, ação gera consequência ou revelação muda o entendimento. Quem age, o que mudou, por que vem o próximo plano.
- [ ] Cada trecho uma intenção, com só 1–2 detalhes decisivos (uma reação marcante), sem coreografar todo gesto.

## Movimento
- [ ] Ação-chave com forma de tempo: antecipação → movimento rápido → contato → follow-through → pausa legível ("ação rápida, significado lento").
- [ ] Ação principal, secundária e texto entram como UMA frase, não cada um com sua entrada. Uma leitura por vez.
- [ ] Nunca "twinning": dois braços, dois olhos ou dois personagens em sincronia.
- [ ] Take não começa nem termina em pose congelada (entra já fazendo algo, sai saindo). Sem tremidinha à toa.
- [ ] Pausa de 0,3–0,75 s antes do clímax.
- [ ] Gag repetida: a 1ª vez estabelece, as próximas mais curtas.

## Câmera e cortes
- [ ] Lei do vetor: a saída da cena define a entrada da próxima (mesmo eixo e direção; zoom com o mesmo sinal); uma direção dominante no filme.
- [ ] Em cada corte anotar: último estado do plano anterior, primeiro do seguinte, som que atravessa.
- [ ] Punch-in não engole a atuação: se câmera e personagem mudam juntos, primeiro um quadro legível.
- [ ] Cortar em fim de frase; ritmo do canal 1,8–3,5 s.

## Som e legenda
- [ ] SFX dispara pela palavra ou evento visível (`audio-shorts.py posicionar-sfx`), 2–3 quadros antes; sem o mesmo SFX por hábito; silêncio planejado vale.
- [ ] Trilha abre espaço em nome, número, piada; −14 LUFS.
- [ ] Legenda sem separar nome, negação, número+unidade; não repetir na legenda o texto já escrito na cena; conferir sobre quadro claro e escuro sem cobrir rosto.

## Ordem da revisão
1. Rascunho animado do filme todo antes de polir (achar tempo morto).
2. Testar primeiro o trecho de maior risco (meio e final, não só a abertura).
3. Corrigir estrutura e expressão antes de ritmo e detalhe. Parar quando estiver bom, sem empilhar efeito.
4. Rodar a skill `checa-final`.
