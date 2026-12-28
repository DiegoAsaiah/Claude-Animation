# Lições de animação (leia antes de começar)

Tudo que já deu errado neste projeto e como evitar. Uma linha por item. Ao corrigir nota do cliente ou da revisão, **acrescente a lição aqui**.

## 0. Ranking dos erros que mais voltam (contagem de 24/12, ~110 achados: notas do Asaiah em GOSTO-ASAIAH "Ele sempre pega", tabela da seção 11, REVISAO_PARTE7/8/9 e git log)
Só as notas do PRÓPRIO Asaiah (~30 com tempo marcado):
| # | Tipo | Notas | Exemplos |
|---|---|---|---|
| 1 | **Sobreposição / contato** (atravessa, mão não encosta) | ~11 | 432,2 braço do coronel · 484,6 mão na perna · 670,2/670,4 mão e braço no banco · 676,8 porta · 678,2 grade · 55,1 relógio no armário · 811,86 mãos sem contato · tecido no corpo |
| 2 | **Velocidade / ordem / entrada** (rápido, duro, sem antecipação, surge do nada) | ~8 | 508,4 cadeira · 668,0 e 721,2 resgate duro · 811,86 levanta antes do contato · 817,57 Lara do nada · cabeça indo e voltando · celular entrando de repente |
| 3 | Anatomia da mão/braço (lado, cotovelo, piloto, virar o corpo todo) | ~6 | 521,9 · 629,4 · 702,4 · 641,9 · caderno · copo |
| 4 | Lógica/clareza (memória solta, plano sem história, saída sem porta) | ~4 | 23,6 · 654,7 · 716,8 |
| 5 | Efeito/render falso (sangue bola, relógio piscando, janela pintada) | ~4 | 55,0 · 334,1 |
Somando os achados da revisão: legibilidade/enquadramento (~24) e continuidade de roupa/lugar (~13) também são muito frequentes, mas quase sempre pegos pela revisão; **sobreposição (~20) e velocidade (~11) são os que escapam até o Asaiah**.
Por isso existem os detectores automáticos (base/ferramentas/checa-colisao.mjs e checa-velocidade.mjs) e o skill obrigatório `.claude/skills/animar-cena/SKILL.md`.

## 1. Regras de ouro
- Cadeia de toda ação: CAUSA → alguém PERCEBE (olha) → REAÇÃO no rosto (0,8–1,5 s) → CONSEQUÊNCIA.
- Nada importante dura menos de ~0,6 s; na dúvida, mais longo. Feito para olho humano.
- Nada atravessa nada: mão, perna, braço, cabeça, parede, móvel, câmera.
- Nunca exportar nem publicar sem a palavra exata do cliente.
- Plano no papel (PLANO_PARTEn.md) aprovado antes de animar; som só depois da imagem travada.
- Nenhuma cena (memória/flashback) sem contexto: cartão, fala ou transição que explique.
- Confira você mesmo em quadros renderizados (base/captura.mjs); não aprove pela palavra de outro agente.

## 2. Corpo e mãos
- Contato antes de movimento: objeto só se mexe depois que a mão encosta. Use **uma função de posição compartilhada** para objeto e mão.
- Pegar cadeira: olha → anda → antecipação → agarra → cadeira se move só após o contato → senta.
- Sentado: `P.cadeira` (pés no chão, joelho dobrado); mãos sobre os joelhos, nunca dentro das pernas.
- Segurar caderno/livro: pelas bordas laterais, palmas para dentro (não invertidas).
- Segurar copo: palma virada para o copo (para dentro); confira a mão espelhada.
- Mão em vidro/parede: `P.palma`/`P.palmaL` com a palma no plano da superfície.
- Braços cruzados: um braço por cima do outro com folga; confira de 3 ângulos.
- Mãos livres com casaco (Helena): pose de descanso por fora do casaco, nunca enfiada no quadril.
- Carro/ônibus: interior em escala real (cabeça não bate no teto, perna não atravessa console).
- Celular/objeto na mão: dedos fecham até encostar, sem atravessar (base/pegada.js). Tapa na testa idem: para na pele.
- Mãos com dedos longos e finos, 3 falanges articuladas; respiração move cabeça e ombros.
- Ação com regra (poder) mostra a causa uma vez com calma; montagem depois só lembra.

## 3. Olhos, piscar, cabelo
- Os dois olhos olham o mesmo alvo, com o mesmo desvio; nunca convergentes.
- Se o alvo de gaze não move a pupila, defina as pupilas diretamente.
- Cabeça vira com easing (sem ida-e-volta ao olhar o celular).
- Pálpebra nunca abaixo de ~50% fora de piscada. Piscar a cada 2,5–5 s (0,12–0,15 s); sem piscar em esforço/poder.
- Poder do cabelo: no escuro < ~.55 lê como preto; corrida ~.6–.65; esforço máximo 1,0. Teste em 640x360.
- Fios de cabelo: uma malha só (merge) com balanço na GPU.
- No 1º quadro de cada corte, reposicione o olhar; ele continua igual ao fim do plano anterior (sem salto).
- Cabelo do Téo: fios curvos sem calota, fundo escuro raspado por baixo dos fios (sem buracos); siga guia-cabelo.md.
- Cabelo azul só quando o poder age; tirar o olho do alvo desliga o poder (regra 1) e o cabelo apaga.

## 4. Ritmo e câmera
- Close não corta o topo da cabeça: recue 0,3 m ou fov +15%.
- Câmera nunca dentro de cabeça, objeto ou parede; confira o 1º quadro após cada corte.
- Efeito grande (campo de força) ≤ ~1/4 do quadro; abra o plano.
- Objeto pequeno importante grande o bastante para ler; detalhe fino (rachadura) largo, borda clara, tempo em quadro.
- Etiquetas/texto longe de postes e estruturas.
- Reação em duas batidas (sério → sorriso), não uma.
- Tempos são de batida: voz mais longa → batida cresce; nunca encolhe abaixo do mínimo.
- Inserts (caderno, papel, tela) ≥ 0,8 s cada; montagem em tela de celular ≥ 1,2 s por item e sempre dentro da moldura.
- Nada novo entra entre câmera e personagem num afastamento: use raycast para tirar carros/placas/cabos da frente.
- Rig assentado no quadro do corte; folga em cima da cabeça no enquadramento.
- Objeto de contexto (caderno etc.) precisa de tempo para ser apresentado antes de importar (+ segundos se preciso).

## 5. Objetos e cenário
- Z-fighting (relógio piscando/atravessando armário): afaste alguns mm do plano do pôster/parede, `polygonOffset` e/ou `renderOrder`.
- Casas são ocas: janela de verdade (buraco, peitoril, cortinas, interior); nada de vizinho em janela “pintada”.
- Interiores em escala humana; meça com o personagem dentro.
- Objeto não sai pela borda sem motivo (colher vai à frente do rosto, não para fora do quadro).
- Sangue de nariz: filete fino escuro; seco = marca plana. Nunca bola vermelha.
- Gráfico/texto fica dentro do papel/tela onde está.
- Colher flutuando: posicionada a cada quadro pela câmera real: ponto boca–queixo → 25 cm para a câmera → 2,5 cm à direita; fica na frente da metade de baixo do rosto, boca livre; cai dentro da tigela, nunca no chão.
- Gráfico em papel: escala que cabe (1×/4×/16×); só sai do papel se for intencional.
- Campo de força e reflexos: azul (e amarelo), nunca verde; confira em quadro de teste.
- Relâmpago: 2 quadros, só no céu, nunca na tela inteira nem sobre cartela.
- Placas recorrentes (REGRA 1/2/3): mesmo estilo, escala, fonte, tempo de entrada e mesmo som; entram antes da fala.
- Objeto que deve ficar parado (prova de regra) não se mexe nem 1 mm.
- Celular: sem rolagem dupla; tela com conteúdo coerente com a cena.

## 6. Continuidade com cenas anteriores
- Plano do gancho repetido depois bate exatamente com a abertura (carro, faróis, porta, posição); compare com cena01-gancho.
- Personagem que aparece num plano está lá desde antes (Caio na moto desde b2).
- Mudou base/personagem-3d.js: renderize partes antigas antes/depois, 0 pixels diferentes.
- Figurino, cabelo, objetos e hora do dia iguais entre cortes.

## 7. Desempenho do player
- Carregar a parte seguinte só nos últimos 12 s da atual.
- Flags só de prévia `?previa=1&px=K`: limita pixel ratio, sombra a cada 3º quadro; render final (captura.mjs) não muda.
- Mesclar geometrias estáticas com BufferGeometryUtils; cabelo numa malha só.
- Conferir draw calls (`renderer.info.render.calls`) e reduzir.
- Prévia sem MSAA e na resolução da tela; busca na linha do tempo com pointer events, sem pausar a reprodução.

- Página nova montada por pedaços (monta.sh): o ÚLTIMO pedaço precisa terminar com `</script></body></html>`. Sem isso o módulo nunca roda, nenhum erro aparece e a captura só dá timeout em `window.pronto` (parte 8).
- Em `printf` para criar monta.sh, não escape `&&` (vira `\&\&` e o cat não roda: página com 0 bytes).

## 8. Estúdio ao vivo (OBRIGATÓRIO em todo projeto — é assim que o Asaiah revisa)
Modelo pronto: revisao/index.html + revisao/montar.sh (copiar e trocar as tabelas). Nunca criar outro tipo de revisão.

**Como funciona**
- Cada cena é uma página HTML com `window.renderAt(t)` e `window.pronto` (t = tempo da página): toca no navegador em tempo real, sem exportar vídeo.
- index.html encadeia as partes em iframes (1280×720 escalados por `ajusta()`) numa linha do tempo global. Tabelas no topo do script: `VIDEOS`, `CEN` (nome, início global), `ARQ` (arquivo), `NOME`, `FIM` (fim de cada parte; o último = fim do vídeo), `existe`, `FALAS` (voz, início global), `TRILHAS` (stem de SFX, início).
- **Relógio mestre** (`tick/ancora/agoraT`): o tempo vem do AudioContext; vozes e stems são agendados em sincronia (`sincSom` corrige deriva > 0,15 s).
- **Controles:** Tocar/pausar, ◀ quadro / quadro ▶ (1/30 s), −1 s / +1 s, velocidades 0,25× 0,5× 1× (áudio só em 1×), volume e mudo, botões das partes com tempo, barra arrastável (mouse, toque, caneta) com dica do tempo, teclado (espaço; ← → 5 s; Shift+← → ou , . um quadro). Efeito REW quando o roteiro pede.
- **Tela cheia:** Fullscreen API + trava paisagem; no iPhone (sem Fullscreen API) gira 90° via CSS usando visualViewport (--W/--H); em tela cheia o vídeo ocupa tudo, controles por cima com degradê, partes e botões de quadro escondidos, toque no vídeo esconde/mostra, somem sozinhos 3,5 s tocando. Testar em iPhone emulado (Playwright devices['iPhone 13']) com e sem requestFullscreen.
- **Otimização (obrigatória):** só a parte atual e as vizinhas ficam carregadas (`gerencia/carrega/descarrega` → `about:blank` nas outras; cada cena tem seu WebGL); carrega a próxima quando faltam 12 s; áudio baixa só o que está perto do ponto atual, até 3 por vez, e solta trilhas longas distantes (`precarrega`); texto/DOM só muda quando o valor muda.
- **Anotações:** botão "Anotar aqui" grava no db `notas` {video,t,texto,feito:false,criado}. Lista por tempo; clicar no tempo pula; marcar feito. O Claude lê `notas` feito=false a CADA mensagem dele e relata no chat; ao corrigir, merge feito:true com ifVersion.
- **Sons:** db `sons` {momento,t,opcoes[3],escolha}: cartão com play de cada opção, botão para pular ao momento, escolha 1-based. Arquivos em revisao/sfx/<id>_opN.mp3 (−18 LUFS, pico −1). Depois da escolha: ESC no stemN.py e remontar a trilha.
- **Diário:** db `diario` {p0001…}: uma frase por evento (≤120 caracteres, sem detalhe técnico), poucas notificações. Agentes escrevem em revisao/diario-pendente.txt; só o Claude principal grava.
- **Publicação do estúdio:** artifact privado do claude.ai com banco (capability db, leitura view / escrita owner). Antes de atualizar: `bash revisao/montar.sh` (copia cenas, áudio, base, three.js para revisao/, que é gitignored) → publish_files em modo patch, caminhos relativos a revisao/, com base_version. Dizer "atualizei", nunca "publiquei". Mandar o mesmo link sempre.

**Dois estúdios (pedido do Asaiah, 26/12):** (1) Estúdio de visualização = este (assistir, notas, sons); (2) Estúdio de edição = ele anima (poses, mão arrastável com IK, expressões e presets, objetos, linha do tempo com chaves e falas; salva no db e a cena lê). O de edição é criado depois do vídeo passar pelo revisor (1º: short sono).

**Como criar num projeto novo (passo a passo)**
1. Copiar revisao/index.html e montar.sh; trocar caminhos `animacoes/<projeto>/` e as tabelas; `existe` = true só nas partes prontas.
2. Parte nova: iframe novo; atualizar VIDEOS, CEN, ARQ, NOME, FIM, existe, os laços com nº de partes (`k<N`, `i>N-1`, lista de HEAD), TRILHAS, FALAS; incluir a cena e dependências no montar.sh.
3. Smoke test com Playwright: clicar no botão da parte, esperar `pronto`, tocar 3 s, conferir som e sem erro no console; testar tela cheia no iPhone emulado.
4. Criar o artifact com db (notas, sons, diario) na primeira vez; depois sempre patch no mesmo slug.
5. Toda melhoria do estúdio volta para este modelo (revisao/ no main) e para esta seção.

**Exportação final** (só com "pode exportar"): `node base/ferramentas/exporta.mjs quadros|audio|monta` lê CEN/ARQ/FIM/FALAS/TRILHAS do index.html, renderiza JPG em blocos de 450 quadros com 4 processos (retoma se cair; ~4 h para 14,5 min em 4 núcleos), recria o REW, mixa a −14 LUFS com limitador a −4 dBFS (o AAC sobe o pico ~3 dB). `CORTE=` corta o fim (fade 0,3 s). MP4 > 100 MB fica fora do git. Para ele assistir: cópia CRF 26 (<500 MB). Para o Buffer: cópia 2-pass ~740k (<100 MB).

**Estúdio de edição (2º estúdio; o Asaiah anima sozinho)** — modelo: shorts/sono/edicao/ (index.html + montar.sh).
- A cena ganha só um gancho de leitura: em renderAt, `window.__edicao?.antes(S,t)` antes de aplica() e `.depois(S,t)` depois; e `dbg.objetos`. Sem edições = cena idêntica.
- Canais: parâmetros do personagem (cabeça faceX/faceY/roll/nod, tronco slouch/bodyX/shrug + giro somado no osso, boca mCurve/mTorto/mOpen/mO/mLarg, pálpebras eyeOpen/palp/pupEsc, pernas agacha/senta), mão = alvo do IK no espaço do corpo (re-anima), cotovelo = polo, fechar mão = grip, olhar = alvo, objetos = posição e giro. Presets de pose e expressão; arrastar a mão na tela (plano da câmera pela mão).
- Chave: grava os canais mexidos no tempo atual com easing (suave, linear, começa/termina devagar, pula). Entre chaves interpola; fora delas mistura 0,4 s com a cena original e depois some (só sobrepõe onde há chave).
- **Manipulação direta (pedido do Asaiah):** clicar na cena seleciona por raycast (cabeça, tronco, braço, antebraço, mão, coxa, perna, boca, olho, qualquer objeto da cena — os de `dbg.objetos` com nome e os outros filhos da cena menores que 2,4 m como "Peça N"); parte fica tingida (objeto: caixa amarela). Arrastar livre: braço/mão = alvo do IK (nunca desgruda, distância ombro–mão ≤ alcance), cabeça/tronco = giro, boca/olho conforme a dica; objeto = plano do chão, Shift altura, Alt/botão direito gira. Gizmo SVG tipo Blender na articulação: setas X vermelha/Y verde/Z azul movem, anéis giram, cada um mexe UM canal (tabela `GZ`). Soltar = chave gravada automática (aviso), Ctrl+Z desfaz, Esc/clique no vazio desmarca, roda sobre o olho = pálpebra. Painel sem rolar a página (100vh): expressões fixas no topo, painel mostra só a parte escolhida. Pointer events (toque). Teste: shorts/sono/edicao (Playwright 1366×768, scrollHeight = innerHeight).
- **Edição 2 (pedidos do Asaiah):** objetos INTEIROS com nome PT na cena (THREE.Group: mesa, cadeira, cama{colchão, lençol, travesseiro}, notebook{tampa}, torradeira, geladeira…; agrupar com `attach` no centro-base = cena idêntica, provado com 5 quadros diff 0); o editor pega o grupo nomeado mais interno e reseta os objetos à pose de carga a cada quadro. Dedos: clique = aquele dedo (4 + polegar), arrastar ↕ dobra as 3 falanges juntas, ↔ abre; anéis vermelho/azul. Objeto na mão (contatos com `mao`+`alvo`, sem `min`) segue a mão editada mantendo a pegada. Sentido dos anéis/setas testado medindo a projeção na tela (shorts/sono/edicao: teste em scratch). Trecho: a última chave SEGURA até "Fim do trecho aqui" (ou o fim do vídeo); mudar o tempo/tocar grava a mexida (nunca descarta). Banco: cada gravação relê do banco e mostra "Salvo ✓"/erro vermelho. Ctrl+Z / Ctrl+Y (Ctrl+Shift+Z), 150 passos, botões ↶ ↷. "Voltar ao original" = só a parte selecionada no trecho atual; "Voltar TUDO…" com confirmação. Câmera livre só no editor: roda = zoom, botão do meio/direito no vazio = girar, Shift+meio = deslocar, pinça/2 dedos no toque, "🎥 Câmera do vídeo" volta.
- db `edicoes` {t, ease, v:{canal:valor}}; desfazer (pilha), voltar ao original (apaga todas, com confirmação). montar.sh copia cena, base, three e som do estúdio de visualização (cópias gitignored).

- **Sombras quadradas (27/12, nota do Asaiah no Abraços):** caixa da sombra do sol grande demais (±14 com 4096 = 0,7 cm por pixel) deixa sombra em blocos/borrada de perto. Regra NATIVA: base/estudio-edicao/sombra.js (no estúdio e na exportação) faz isso sozinho em toda cena: caixa ±8 seguindo a câmera e mapa 8192 (0,2 cm por pixel); conferir folha de contato sem borda reta da sombra no chão. Prova: mesmo quadro de perto, antes sombra das pernas em blocos borrados, depois nítida.
- **Teste do estúdio (27/12):** `node base/estudio-edicao/teste-estudio.cjs <pasta>` (pasta montada como no html-unico) confere membros grudados, dedos, olho, pupila, boca e botões. Só entregar com TUDO OK; correção nova = item novo no teste.

**Estúdio de edição — referência completa:** base/ESTUDIO-EDICAO.md (requisitos) e base/estudio-edicao/COMO-CONSTRUIR.md (construção). Lições técnicas: objetos por NOME (id do three muda); pose do zero a cada quadro (nunca +=); camada aditiva; snapshot no pointerdown; dados do banco congelados; aplicar.js = cópia exata do editor.

- **Estúdio "só carregando" (lobo-orca, 27/12):** o servidor de artefatos recusa .gltf/.glb/.bin (415) e o CSP bloqueia buffer em data: URI. Teste local passa e engana. Solução: converter para GLB e embrulhar em módulo .js (`export default "<base64>"`) e carregar com `GLTFLoader().parseAsync(bytes)` (ver shorts/lobo-orca/edicao/para_glb.py e troca_modelo.py). SEMPRE conferir o estúdio no visualizador real (skill artifact-emulator) antes de mandar o link.

## 8b. Do Estúdio de edição ao vídeo final (Sono, 26/12)
- Congelar: db_list `edicoes` limit 1000 as_file → para cada doc (menos `_resumo`) copiar data, `k.u=data.u||data.updatedAt`, rodar `objLegado` (copiado de edicao/aplicar.js, OBJ_LEG_A antes de 1798321544000, senão OBJ_LEG_B), apagar k.u, ordenar por t → edicoes.json. No Sono: 129 chaves, 1 com id antigo (s1446 = torradeira).
- Prova: shorts/sono/edicao/teste-export.mjs semeia o banco falso do editor com os dados CRUS (o editor traduz sozinho) e compara o canvas do iframe com cena.html+edicoes.json em 8 tempos: 0 px.
- Regra geral de render: ver base/RENDER.md. Path tracing (three-gpu-pathtracer) precisa de GPU; aqui só há SwiftShader (CPU, 4 núcleos). Raster leva 0,25–0,7 s/quadro a 1080x1920; path tracing com ≥200 amostras ficaria >100× isso = dezenas de horas para 1929 quadros, e o material toon do Tito não combina com PT. Fallback usado: `?render=1` = PCFSoftShadowMap (sol 2048, lâmpada 1024), sombra em tudo menos a cabeça (regra do monóculo), GTAOPass (raio .35, blend .8), lâmpada ×1,9 + brilho no vidro + luz quente de preenchimento à noite. 1,7–3,3 s/quadro → ~35–45 min com 4 processos. Prova: shorts/sono/provas/render_comparacao.jpg (provas/compara-render.mjs).
- Gancho de render só por parâmetro de URL: editor/estúdio continuam iguais (0 px).
- Vídeo final fica em shorts/sono/saida/ (no .gitignore), nunca no repo.

## 9. Vozes
- Gemini: sem instrução de estilo (faz inventar palavras via API); emoção vem da pontuação.
- AI Studio: lote por personagem para poupar cota (~10 pedidos/modelo/voz/dia). Gerar cedo, logo após o plano.
- Modelo lite tem clique nos primeiros 10–12 ms: corte o início.
- Cortar nas pausas com DP por frase; verificar por transcrição quando possível.
- Gerar todas as vozes logo após o plano aprovado; anotar tempo de cada frase (palavra a palavra) para encaixar batidas.
- Agente passa de ~150 mil tokens? Escreve PASSAGEM.md e é trocado (agentes chegaram a 160–250 mil).

## 10. Sons
- Página com 3 opções por som; cliente escolhe. Síntese provisória até a escolha.
- Alinhar arquivos de opção pelo momento-chave (impacto), não pelo início.
- Ducking sob a fala: pico ≈ -12,5 dB; limiter sobre toda a janela da voz, incluindo pausas internas.
- Ducking do ambiente 4–6 dB (sob fala -5 dB), subida 150 ms, retorno 400 ms; limiter na soma L+R.
- Opções de SFX em revisao/sfx/<id>_opN.mp3, -18 LUFS, pico -1.
- Nada que soe como chuva em cena seca: sons repetidos (mordidas, passos) são eventos separados com picos limitados, não cama contínua.
- Pulso grave/impacto depois do pico de outro som (trovão), embaixo da cauda, nunca junto.
- Som-chave recorrente (placa REGRA) é o mesmo em todas as aparições; troca em todos os stems quando o cliente escolhe.
- Vozes de fundo/multidão sem palavras.
- Stem só é montado depois que a revisão aprova a animação com tempos finais.

## 11. Erros que o cliente pegou
| Erro | Causa | Como evitar |
|---|---|---|
| Colher sai da tela | trajetória sem alvo | animar até a frente do rosto, conferir no quadro |
| Cena de memória sem explicação | sem contexto narrativo | cartão/fala/transição |
| Relógio bugando, atravessando armário, piscando | z-fighting no plano do pôster | afastar do plano, polygonOffset, renderOrder |
| Vizinho em janela bugada | casa maciça, janela pintada | casa oca, janela real, peitoril, cortinas |
| Mãos invertidas no caderno | rotação errada | bordas laterais, palmas para dentro |
| Cabeça indo e voltando ao olhar celular | sem easing; gaze não movia pupila | easing na cabeça, pupilas direto |
| Bola vermelha sob o nariz | sangue como esfera | filete fino escuro; seco = marca plana |
| Braços cruzados do Vargas se atravessando | poses sem folga | camadas com folga, vários ângulos |
| Mãos do Téo dentro das pernas | pose de pé reaproveitada | mãos sobre os joelhos |
| Mão virada no copo | mão espelhada | palma para dentro, conferir os dois lados |
| Mãos da Helena enfiadas no casaco | pose atravessa roupa | descanso por fora do casaco |
| Pegar cadeira ruim | objeto andava sem contato | olha→anda→antecipa→agarra→move→senta; posição compartilhada |
| Player pesado/travando | tudo carregado, sombras, draw calls | carregar nos últimos 12 s, ?previa=1, px limitado, sombra 1/3, merges |
| Gancho não batia (revisão) | plano refeito sem comparar | comparar com cena01-gancho |
| Perna no console / cabeça no teto (revisão) | carro pequeno, pose de pé | P.cadeira, interior em escala |
| Pupilas convergindo (revisão) | cada olho com alvo próprio | mesmo desvio nos dois olhos |
| Câmera dentro de cabeça/objeto (revisão) | não conferido após corte | 1º quadro após cada corte |
| Rachadura invisível (revisão) | linha fina escura | larga, borda clara, lascas |
| Cabelo sem azul no escuro (revisão) | poder baixo | ≥ .6 na corrida |
| Etiqueta em cima de poste (revisão) | posição fixa | área livre |
| Close justo demais (revisão) | fov apertado | recuar 0,3 m / fov +15% |
| Campo de força em 1/3 do quadro (revisão) | plano fechado | abrir o plano, efeito na borda |

## Parte 7 — rodada 2 (notas do cliente)
- **Veículo x boneco**: veículos andam para −z, o boneco olha para +z em ry=0. Quem pilota/dirige precisa de `ry = veiculo.ry + π`, e as mãos vão em `veiculo.localToWorld(guidão)` (chame `updateMatrixWorld` antes).
- **Virar sentado**: nunca gire o corpo inteiro (o quadril atravessa o banco). Use `P.giro` (gira só o tronco, em `base/personagem-3d.js`) e mais `faceX` para a cabeça. Vale também em pé, para gritar por cima do ombro.
- **Plano que conta causa e efeito**: se a fala é "o comboio contra o ônibus", o plano mostra os dois. Um plano só do ônibus é um plano errado.
- **Mão perto de encosto/apoio de cabeça**: mire no vão entre os bancos ou ao lado do apoio, com a palma aberta. Nunca mire atrás dele.
- **Carro de fora menor que o cenário de dentro**: o boneco sentado de dentro vaza pelo teto no plano externo. Abaixe-o (`agacha`) nos planos externos.
- **Chão real**: todo boneco usa `chao(x)` (pista y=0, calçada y=.18) e fica entre as grades. Confira a câmera também: ela não pode ficar fora da grade.
- **Carro na calçada**: alargue o mundo (ponte 6,4 → 8,4 m) em vez de espremer o carro. Depois confira o gancho (cena01-gancho).
- **Cotovelo para dentro**: ao empurrar ou estender os braços, defina `P.poloR = V(1,-.7,-.2)` e `P.poloL = V(-1,-.7,-.2)`.
- **Figurantes instanciados variados**: guarde traços por instância (altura, largura, idade, roupa, calça, pele, 4 cabelos, cor, curvatura). Ponha os mais diferentes nos índices que aparecem de perto. Use 10 chamadas de desenho para todos.
- **Ninguém nasce de trás de objeto**: quem sai de um ônibus sai por uma porta real (vão escuro + folha que gira), começando *dentro* dele.
- **Ajuda de mão em mão**: as mãos dos dois saem da **mesma função** (`pasMao`/`macaneta`), para que não haja folga nem atravessamento. O ciclo é: alcança → segura → puxa dando um passo para trás → solta → volta. Cada ajuda dura 1,2 s. A multidão rápida sai sem ajuda num plano aberto.
- **Forçar uma porta**: 2 trancos falhos (porta −0,07 rad, corpo para trás) e no 3º ela abre com desaceleração e um leve balanço.
- **Campo/esfera que envolve o veículo**: se alguém precisa alcançar a porta, encolha o campo naquele eixo durante a ação.
- **Mudança na base**: prove com diferença zero (`compare -metric AE`) em 2 quadros de cada parte, renderizando com o arquivo antigo (`git show <commit>~1:arquivo`). O `git stash` não serve se a mudança já estiver commitada.
- **Braço atravessando o banco (rodada 3)**: não basta a mão estar livre. O braço inteiro (ombro → cotovelo → mão) precisa de um caminho livre. Ponha chaves intermediárias: subir na frente do peito e passar POR CIMA do encosto. Confira todos os quadros do gesto a 15 fps, não só a pose final.
- **Atravessou a porta**: a folha abre TODA (≈1,5 rad) antes de o boneco se mexer. Se a folha aberta bloqueia o caminho seguinte (correr para a frente), ele a empurra de volta antes. Verifique com uma câmera de cima (`&cam=x,y,z,alvoX,alvoY,alvoZ,fov`: posição + ponto olhado, não ângulos).
- **Rosto de lado em POV**: um POV colado no rosto de quem olha deixa o outro rosto enorme e cortado. Recue a câmera ~1 m na linha entre os dois e faça o personagem girar o corpo para o outro (`RY(p, alvo)`) no fim do movimento.
- Som (parte 8): bip de monitor gerado no stem a partir da MESMA função bpm da cena (c09_f_cam.js), então o bip cai no pico da linha verde e acelera junto; vibração do celular passa por um "gate" com os pulsos exatos da animação (sfx8.py).

- Estúdio de edição (sono, 26/12): gizmo pega a alça mais PERTO do cursor na tela (distância à curva projetada), não a última desenhada; tamanho fixo na tela (projeção linear nos eixos da câmera); anéis do punho no espaço da mão (dobrar = x, lados = z, palma = y, rotação local aplicada depois da pose da cena); tronco gira por quaternion nos eixos do corpo, pivô no quadril (nunca somar no Euler da pose); cada articulação tem 3 eixos (ombro, cotovelo, quadril, joelho, tornozelo) por rotação da cadeia em torno do pivô; quadril/pé com IK das pernas no editor; edição nunca atravessa CORTE de plano (window.__cena.cortes); snapshot do banco ignorado durante salvamento (senão Ctrl+Z logo após gravar volta). Teste: shorts/sono/edicao/teste-completo.mjs (gera AUDITORIA.md).

## Parte 8 — rodada 1 (revisor)
- Regra do tamanho: objeto ou gesto que conta a história precisa de ≥ ~1/10 da altura do quadro; se não tiver, insert (copo ≥ 1,5 s, batida na porta ≥ 0,8 s). Medir no quadro 640x360 antes de entregar.
- Antes de animar, abrir o último quadro da parte anterior e copiar roupa/cores de cada personagem (recolorir com `matsDe(grupo,'hex')` sobre as cores do estilo em personagem-3d.js; tons toon claream, escolher mais escuro que o alvo).
- Close de fala: câmera do lado para onde o personagem olha (rosto 3/4), girar o corpo (`ry`) uns 0,45 rad para a câmera; expressão em 3 fases (`raiva→cans→lemb` com sm) mexendo mCurve, browDet, browSad, eyeOpen, nod e o olhar.
- Dois personagens juntos: gire os dois ~0,45 rad para a câmera e posicione o terceiro fora da silhueta deles.
- Trocar câmera de várias linhas com script: apague o resto do `case` antigo (sobrou um `else` solto e a página não carregou).
- Mão em insert 2D (canvas): punho grande saindo da borda + indicador com unha + nós dobrados; nada de retângulo.

## Parte 8 — rodada 2 (revisor)
- Closes de rosto: tirar sombra da cabeça dos personagens (`cab.traverse(o=>{if(o.isMesh){o.receiveShadow=false;o.castShadow=false;}})`). A sombra do olho/sobrancelha (luz direcional com sombra) vira um disco claro em volta de UM olho. Revisar closes a 1280 px, não em miniatura.
- Para descobrir o que é um artefato: copie a página, exponha `window.__pick(x,y)` com Raycaster(camK) e liste geometria/material/cor do que está no pixel. Se nada bate, é sombra/luz.
- Acessório no rosto (curativo): pequeno (≈ 1/5 do olho), na ponte do nariz, na superfície da cabeça com lookAt para fora.
- Cenário que volta: copiar o bloco do mundo da parte original (cores, rodapé, porta, objetos) e mudar só a luz.
- Contraplano: câmera na direção para onde o personagem olha (vetor de frente pelo `ry`), um pouco de lado, fov ~40.
- Em `sed`, `&` na substituição vira o texto achado: use python para inserir código com `&&`.

## Parte 8 — notas do Asaiah (811,86 e 817,57)
- Contato entre personagens: o IK estica o braço até o limite e PARA, sem avisar. Sempre medir a distância real das mãos (expor `window.__mao()` com getWorldPosition das mãos) em vários quadros; aperto bom = distância ≈ 2 × meia mão (0,04–0,05). Se não alcança: aproximar o corpo (passo), dobrar (`agacha`+`slouch`) ou mudar o ponto, nunca aceitar o vão.
- Aperto de mão: modo de mão novo `'aperto'` em base/personagem-3d.js (palma para a esquerda do dono, polegar por cima, `P.apertoCurl` 0..1+ fecha os dedos). Cada mão fica meia mão para a DIREITA do dono a partir do ponto comum (`maoAperto` na cena 09) → palmas encostadas sem atravessar.
- Ordem de ação a dois numa tabela de tempos (`AP={ofer,olha,vai,toca,puxa,sobe}`): um evento só começa depois do anterior terminar; a subida usa `sobe > puxa > toca`.
- Personagem que entra: começar visível ANTES (andando, saindo da porta), câmera do lado que deixa a porta livre da silhueta, e o olhar de alguém do quadro levando até ela.
- Comentário `//` numa linha de `case` com várias instruções engole o resto da linha (página não carrega). Em linha única de câmera use `/* */`.
- `agacha` para quem está de pé (Téo) também: quem chama baixa o grupo `.22*ESC*agacha` e chama `anima` de novo (ver prepara da cena 09).

## Parte 9 — rodada 1 (revisor)
- Personagem que volta: copiar o visual da ÚLTIMA cena em que ele apareceu (cores, roupa, acessórios como as bochechas da P2) e comparar lado a lado um quadro dela com um quadro novo, no mesmo tamanho. Mesmo estilo não basta: a luz muda a cor (luz de celular forte deixou o rosto branco e o moletom azul-claro).
- Lugar que volta: reaproveitar o construtor dele (bloco do mundo da cena original) E o enquadramento-chave (relógio, cacto, janela no quadro); a pose também (sentado à mesa).
- Luz pontual perto do rosto (luz do celular): no máximo ~.2; acima disso estoura a pele e tinge a roupa.
- Olho sem monóculo no estilo 'teo': o bojo branco do olho (MeshBasic '#dedad0') pega outra faixa de luz que o rosto. Melhor: esconder esse bojo (`o.visible=false`) e deixar só a íris com o anel; vale para todo personagem toon com esse olho. Conferir a 1280 px.
- Cabelo novo `cabeloTipo:'franja'` em base/personagem-3d.js: curto com franja reta (menina de Osaka).
- Objeto perto do foco num insert vira "traço preto" sem leitura (canto do caderno): tirar do campo do insert.
- Cartão de pergunta e resposta (SIM/NÃO) entram juntos, na fala da pergunta certa.
- Comentário `//` colado no meio de uma linha que o python/sed insere engole o resto: usar `/* */` também em inserções por script.

## Parte 9 — rodada 2 (revisor)
- POV segurando celular com o rig toon: a pegada põe o antebraço NA FRENTE da tela vista do olho. Solução: câmera no eixo da tela (normal do celular, ~.45 m), alvo um pouco acima (celular na borda de baixo) e esconder só no POV a manga direita (cilindros/esfera do moletom perto da mão, `mangaVisivel`); o punho fica fora do quadro, então não aparece o corte.
- Mão no POV pega sol de frente e vira "luva branca": com a cabeça escondida, dá para esquentar o tom do material de pele só nesse plano.
- Parâmetros de câmera/objeto na URL (`&pd=&py=&lx=&lz=`) para testar várias versões num render sem editar o fonte; depois fixar o valor bom como padrão.
- Objeto da tela final: mover no mundo E conferir os planos em que ele aparece de novo (a luminária no centro da mesa ficou na frente da menina no vídeo). Conferir `?guias=1` no início e no fim do empurrão.
- Figurante a partir do estilo de outro personagem: dá para mudar o visual só na cena (casca de cabelo `SphereGeometry` aberta na frente + toro nas pontas, `pup.scale`, cílios no pivô do olho, esconder a sobrancelha), sem tocar em base/personagem-3d.js (nenhum diff nas outras partes).

## Detectores automáticos (24/12)
- `node base/ferramentas/checa-colisao.mjs <cena>` e `checa-velocidade.mjs <cena>`: precisam do gancho `window.__cena` (skill animar-cena, exemplo em fonte-cena09/c09_f_cam.js). Sem ele há gancho automático pelos nomes padrão (sem contatos).
- Pegaram de primeira: Lara atravessando a folha da porta (cena09 t 75,1–75,8), Lara surgindo no meio do plano (t 75,07) e pulo de pose (t 77,27) no trecho que o Asaiah anotou em 817,57; braço do Caio trocando de pose em 1 quadro (t 71,9 e 73,27, `P.armL=[[0,...]]`); nós do Vargas 8 cm dentro do batente (t 39,5). Na versão ANTIGA da cena08 acharam o braço do Vargas no banco (t 45,1, nota 670,2/46,2) e o Téo atravessando a porta (t 52,3–52,7, nota 676,8), que somem na versão corrigida.
- O detector não troca o olho: roupa, cabelo, mão invertida e rosto ainda se conferem em quadros.
- Correção da parte 8 (25/12): troca de pose, de caminho ou de alvo do olhar dentro de `if`/`?:` sem chaves é a causa nº 1 dos saltos do checa-velocidade. Sempre interpole (chaves bt, Bezier com sm, pesos sm). Rodapé contínuo no vão de porta vira atravessamento de canela.
- Correção da parte 7 (25/12): (1) câmera que anda exige `cortes`+`soCortes:true` no gancho, senão o checa-velocidade acusa centenas de cortes falsos; (2) objeto que o personagem tem que atravessar (carro, porta) precisa ser oco de verdade; (3) mistura de vários alvos de mão: lerp em sequência, não média; (4) quando a mão troca de "dono" (porta → resgate, resgate → descanso), a mistura parte de onde a mão está.

**Regras novas chegam pelo main (26/12):** outra conversa pode mudar regras no main a qualquer hora. Antes de /lembrar, de começar um projeto ou parte, faça `git fetch origin main` e traga `CLAUDE.md`, `base/` e `.claude/` do main. Erro real: o /lembrar leu a cópia local e perdeu "revisor com prova" e "dois estúdios".
- Expressão cartoon (26/12, short Reflexo): personagem-3d.js aceita opcionais `P.browK` (força das sobrancelhas), `P.browUpL/R` (uma só), `P.browArcoK`, `P.pupEsc` (pupila menor no susto), `P.mLarg`, `P.mTorto` (sorriso torto), `P.mTreme` (boca de medo), `P.mO` (boca O) e `P.squash` (take de susto); padrões = comportamento antigo. Monte como camada somada por batida (envelopes tk) sem mexer nos tempos; susto = encolhe ≥0,3 s antes e salta em ≥0,4 s (menos que isso o detector acusa cabeça/cotovelo rápidos).
- Gancho numa linha existente (26/12, sono achado 13): NUNCA termine o trecho inserido com um comentário `//` antes de código que já estava na linha — o resto vira comentário sem erro nenhum (a pálpebra da ironia sumiu assim). Comentário vai no fim da linha ou numa linha própria; confira com diff do quadro antes/depois.

- Deitado = pernas nunca totalmente retas: um joelho levemente dobrado para o lado ou levantado (pé apoiado no colchão, sem atravessar). No editor: coxa "de lado" (até ~80°) + "girar" e joelho dobra no plano da coxa já girada (prova shorts/sono/edicao/provas/perna_de_lado.png).

## Bicho com modelo pronto (lobo-orca, 27/12)
- Clipe de caminhada pisa em y=0 local: em chão inclinado (praia descendo) o pé afunda. Corrigir subindo o corpo pelo pé que mais entra (osso da ponta da pata x altura do chão), só enquanto não bóia.
- Câmera na linha d'água: render em dois recortes (scissor) — de cima com névoa de ar e céu, de baixo com névoa azul e SEM a malha do mar (senão a superfície tampa tudo). Câmera acompanha a altura da onda + 1,5 cm.
- Comentário `//` no meio de uma linha engole o resto do código (aconteceu de novo: câmera e `split` sumiram). Em linha com várias instruções, use `/* */`.
- Pose de osso somada (tremer, levantar cabeça): restaurar a pose de repouso de todos os ossos antes de `mixer.update(0)` em cada quadro, senão acumula.
- Transformar um bicho em outro sem modelo novo (lobo → orca): escala de osso com desconto do pai (cada filho recebe escala_desejada/escala_do_pai, senão engorda tudo em cadeia); peça nova (nadadeira, barbatana, cauda) é malha filha do osso, nasce com escala 0; parte que some (orelha, perna) = escala 0,01 no primeiro osso. Restaurar escala E rotação de todos os ossos a cada quadro.
- Cor nova desenhada na pele (preto e branco, cinza): `onBeforeCompile` com a posição do vértice ANTES do esqueleto (`position`) → o desenho gruda na pele em qualquer pose. Com o uniforme em 0 o quadro fica idêntico (provado pixel a pixel).
- Vários bichos com a mesma pose: `SkeletonUtils.clone` e copiar rotação/escala/posição de cada osso pelo nome a cada quadro (peças presas nos ossos vêm junto).
- Câmera embaixo d'água tem de ficar ABAIXO da superfície (y < −0,05); acima dela, olhando para baixo pela névoa, tudo fica turvo. Câmera dividida na linha d'água: olhar NIVELADO (a divisão da tela é a linha do horizonte).
- Salto (orca, golfinho): parábola com emendas de velocidade contínua (Hermite) e inclinação = atan(vy/vz) suavizada em ±0,15 s; girar em volta do meio do corpo, não dos pés. Mesmo em câmera lenta passa do limite → fator no detector só nesse trecho, explicado no arquivo de provas.
- Centro do bicho ≠ posição do grupo: medir com Box3 antes de mirar a câmera (o lobo estava 0,4 m fora do alvo).
- Puxar regras do main (27/12): `git checkout origin/main -- base .claude` pode APAGAR linhas mais novas que só o ramo tem (aconteceu em GOSTO, regras-asaiah e previsoes). Sempre `git diff --cached` depois; se o main está atrás, voltar esses arquivos com `git checkout HEAD -- <arq>` e levar o que falta para o main.
- Céu HDRI sumia no estúdio (lobo-orca, 27/12): o servidor do artifact recusa .hdr (415) igual ao .gltf. Embrulhar em .js base64 e `HDRLoader().parse(buffer)`; conferir no visualizador real (errors vazio).
- Motion blur por acumulação com 5 sub-quadros deu pata em degraus (revisor, 27/12): usar 12 (`?mbn=N`).
- **Caixa escura atrás dos personagens (28/12, "sombra quadrada só no Tito"):** não era sombra, era o AO (GTAOPass) enxergando o contorno BackSide. Regra NATIVA em `base/estudio-edicao/efeitos.js`: durante o AO somem contornos, Basic, transparentes e aditivos. Prova: `base/provas/ao-caixa-escura-antes-depois.png`.
- **Edições do estúdio no vídeo exportado (28/12):** o `exportar-navegador.sh` lê sozinho `shorts/<video>/edicao/edicoes.json` (lista de chaves `{id,t,ease,v,sub,fim}` da coleção `edicoes`) e aplica em todo quadro com a MESMA lógica do estúdio: fonte única `base/estudio-edicao/aplicar-edicoes.js` (o estudio.html leva cópia exata entre `// <aplicar-edicoes>`; o teste-estudio.cjs confere a cópia e que a pose do export = pose do estúdio). Sem o arquivo, o vídeo sai igual. Nunca usar o antigo aplicar.js manual.

### Vídeo exportado SEM LEGENDA (28/12/2026)
A exportação pelo navegador gravava só o canvas 3D; título, legenda e selos são texto da página (#tit, #leg, #card) e ficavam de fora. Correção nativa: `exportar-navegador.sh` monta a página no tamanho do vídeo (vw → px de 1080, fixed → absolute) e `camada-texto.js` copia cada caixa e palavra para o quadro antes do VideoFrame (`window.__quadro(t)` dá o quadro final para conferir). Conferir sempre um quadro do MP4 com fala antes de programar.

- **Efeitos Effekseer (28/12):** partícula de raio/brilho/faísca/anel/laser é nativa: na cena `import { ligaEffekseer } from './efeitos-effekseer.js'; const efk = await ligaEffekseer(window.__cena); efk.toca('brilho_magico',{pos:[x,y,z],ini:t})`. Arquivos em `base/estudio-edicao/effekseer/` (runtime MIT + `efeitos/` + `pacote.js` gerado por `gera-pacote.py`); estúdio e os dois exportadores embutem sozinhos; determinístico (memória do wasm restaurada a cada quadro). Detalhes, limites e teste: `base/estudio-edicao/USAR-O-ESTUDIO-PRONTO.md` §Effekseer.
