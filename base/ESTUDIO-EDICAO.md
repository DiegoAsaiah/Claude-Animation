# Estúdio de edição (o Asaiah anima no navegador)
Pedido do Asaiah (26/12/2026): todo vídeo novo ganha os 2 estúdios — visualização e EDIÇÃO — com tudo o que está aqui, e o resultado tem que ser igual ao do Sono. Implementação de referência: `shorts/sono/edicao/` (index.html, montar.sh, aplicar.js, teste-completo.mjs, PENDENCIAS.md, AUDITORIA.md, provas/). Para um vídeo novo: copiar essa pasta, apontar para a cena nova, rodar montar.sh e o teste completo, criar o artifact (coleção `edicoes`: read view, write owner) e mandar o link.

## Fluxo
1. Cena aprovada pelo revisor → estúdio de visualização (sons em 3 opções) → estúdio de edição.
2. O Asaiah mexe; tudo grava sozinho ao soltar o mouse (coleção `edicoes`, uma chave por tempo).
3. Exportação: baixar `edicoes` (db_list, sem `_resumo`) → `edicoes.json` → cena.html aplica via `edicao/aplicar.js` (cópia da lógica do editor; se o editor mudar, copiar de novo). Sem arquivo = cena idêntica (provar 0 px).
4. Rodar checa-colisao e checa-velocidade no vídeo INTEIRO com as edições; corrigir com ajuste mínimo nas chaves dele (nunca apagar), espelhar no banco, prova antes/depois e revisor. Só exportar com "pode exportar".
5. TODA edição dele vira lição em `GOSTO-ASAIAH.md` → "Como ele anima" (ler `edicoes/_resumo` e os campos `porque`).
6. Esperar ele dizer que terminou de animar antes de revisar/corrigir as edições.

## O que o editor TEM que ter (tudo pedido por ele)
- Clicar direto em qualquer parte do Tito (dedo, mão, cabeça, olho, boca, perna, pé) e em qualquer objeto; Alt+clique pega o de trás; clique na palma = mão.
- Arrasto livre segurando o mouse, seguindo a direção da tela; partes nunca desgrudam (puxar a mão pode puxar a cadeia); NADA muda de tamanho.
- Ao clicar e segurar a peça NÃO pula: parte da pose da tela; clicar e soltar parado = nada muda.
- Gizmo tipo Blender: setas X/Y/Z + anéis, também para objetos; setas em modo Local (seguem a peça; tecla L ou botão alterna Global); tamanho constante na tela; tecla H esconde/mostra os raios. Raios FINOS (linhas ~1,8 px, ponta r=6) para não tapar a vista; a alça sob o mouse engrossa (~5 px, amarela e mais clara); área de clique continua generosa (~10-12 px invisível, por distância na tela).
- Todos os segmentos livres em 3 eixos; perna: coxa (frente/trás, abrir de lado até ~80°, girar), joelho só curva até 150°, canela arrastável, pé só gira se selecionado; perna dobrada de lado; deitado a perna nunca fica toda reta. Punho: dobrar (vertical), desviar (horizontal) e virar a palma — 3 controles diferentes, nos 2 sentidos. Polegar dobra PARA DENTRO da palma. "Fechar a mão" contínuo 0–100%.
- Rotação do tronco pelo quadril sem bugs.
- MÃO ANATÔMICA (pedido do Asaiah, 26/12, afrouxada no mesmo dia: "não consigo nem fazer joinha / abrir os dedos"): só fica bloqueado o que seria dedo quebrado. Polegar: estica reto e abre para fora/para cima (joinha, carona) — "Dobrar" negativo (até −1,2) estica a base (até −0,6 rad), "Opor" negativo (até −1,7; total ≥ −1,2) abre para fora no plano da palma; positivo continua dobrando para a palma e opondo. Só a PONTA do polegar (IP) fica travada em ≥ −10° para trás (DOBRA_MIN). Dedos: abrem/esticam (Dobrar até −0,8) e espalham de lado (±0,8); para trás no máximo ~17° (DEDO_TRAS = 0,3 rad). Joinha = Fechar mão + polegar Dobrar −1,2 e Opor −0,5. Vale para arrasto livre, anéis, painel e chaves antigas, nas duas mãos espelhadas. Mesma conta (polegarQ) em index.html e aplicar.js. Teste: provas/joinha.png (joinha, mão aberta, dedos espalhados; câmera do plano e de lado), joinha pelo painel e pelo arrasto, provas/polegar2.png. Janela Peças: 2º clique na peça selecionada desmarca (com ou sem Ctrl).
- JANELAS LATERAIS (como Outliner e Dope Sheet do Blender), à esquerda e à direita da cena, sem cobrir a cena, recolhíveis (◧), largura ajustável (canto de baixo), estado salvo no navegador (localStorage ed_jan); no celular ficam escondidas.
  - "Peças": árvore do Tito (cabeça → boca/olho, tronco, quadril, braço → antebraço → mão → dedos, coxa → perna → pé) e todos os objetos pelo nome; busca; clique seleciona, Ctrl/Shift soma/tira; ponto vermelho = tem chave; 👁 esconde os raios da peça; 🔒 trava (clique na cena passa para a peça de trás).
  - "Chaves": segue a seleção (cena ou Peças): só as chaves e controles das peças selecionadas (mão inclui os dedos); nada selecionado = todas; "Mostrar todas" liga tudo. Por chave: ir ao tempo, movimento (ease), por quê, 🗑 apagar; por controle ("Peça — controle"): valor digitado (graus nos giros), Somar/Substituir (só posição da mão; troca sem mexer a pose naquele tempo), ✕ tirar só ele. Tudo com Ctrl+Z e salvo no banco.
- OBJETOS POR NOME ESTÁVEL: chave do objeto = caminho de nomes na cena (o_mesa, o_cama_lencol), NUNCA o id interno do three.js (uma malha nova no personagem muda todos os ids; foi o que fez "Lençol" mexer o colchão). Chaves antigas sNNNN são traduzidas na carga por tabela congelada: marca de tempo da chave (u/updatedAt, senão o número do id k<ms>) antes de 1798321544000 = numeração original (antes da boca com dentes), depois = +1. Teste: malha extra no personagem e conferir que Lençol/Mesa mexem o mesmo objeto.
- Camada ADITIVA por padrão ("Somar à animação"): só muda o que ele mexeu, a animação pronta continua (ex.: teclar). Opção "Substituir (pose fixa)".
- Edição vale até a próxima chave do mesmo canal ou o fim do trecho, NUNCA atravessa corte de cena (cada cena começa zerada).
- Nada gira sozinho: pose recalculada do zero todo quadro (original + desvio, nunca +=); câmera/zoom nunca mexem na pose; arrasto termina em pointerup/cancel/blur.
- Multisseleção: Ctrl/Shift+clique soma QUALQUER coisa (partes e objetos; ex.: mão + copo) e tudo mexe junto; Esc limpa; uma chave e um Ctrl+Z para o grupo.
- Ctrl+C / Ctrl+V de pose: cola a pose FINAL (inclusive giro da mão e punho), mão+copo juntos, entre takes.
- Linha do tempo: só chaves das peças selecionadas; clicar seleciona chave, Ctrl/Shift várias, Del apaga, arrastar muda o tempo (encaixa no quadro, Shift livre, não cruza corte).
- Setas do teclado SEMPRE mexem o tempo: ←/→ quadro, Shift 1 s, ↑/↓ chave.
- Ctrl+Z / Ctrl+Y (150 passos); "Voltar ao original" só para o selecionado; zoom, girar câmera, botão direito = deslocar.
- Painel sem rolagem, expressões prontas sempre visíveis; campo opcional "por quê?"; botão "Resumo das minhas mudanças" (janela com ✕, Voltar, Minimizar, Esc).
- Edições salvas sobrevivem a recarregar (dados do banco vêm congelados: copiar antes de editar).

## Antes de entregar
- Prova do estúdio/modelo em ambiente novo: rodar `npm install` em `base/` antes (node_modules não vem no git). Sem three.js a página espera 5 min e cai em timeout — parece problema de 3D/SwiftShader, mas não é (27/12/2026).
Rodar `teste-completo.mjs` (todas as ferramentas, seleção, parado não gira, câmera não mexe, comprimento fixo, aditivo, sem pulo, multisseleção com objeto, colar pose, chaves, teclado) e mandar a tabela. Uma correção por vez: corrige, atualiza o artifact, commit+push e avisa o Asaiah com como testar.
