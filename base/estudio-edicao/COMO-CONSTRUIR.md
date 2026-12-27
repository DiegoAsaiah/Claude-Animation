# Como construir o Estúdio de edição do zero (passo a passo completo)
Complemento de `base/ESTUDIO-EDICAO.md` (o QUE ele tem que ter). Aqui: COMO construir, na ordem, com as armadilhas que já custaram horas. Código de referência: `shorts/sono/edicao/` (index.html ~700 linhas, aplicar.js, montar.sh, teste-completo.mjs, teste-banco.mjs, AUDITORIA.md, PENDENCIAS.md).

## 0. Pré-requisitos na cena
1. A cena já aprovada pelo revisor (`renderAt(t)`, `window.pronto`).
2. Gancho só-leitura em `renderAt`: `window.__edicao?.antes(S,t)` antes de `aplica()` e `window.__edicao?.depois(S,t)` depois; `window.__cena`/`dbg.objetos` expõem personagem e objetos. **Sem edições = cena idêntica: provar com 0 px diferentes (1 fps, vídeo todo).**
3. Objetos agrupados em `THREE.Group` com NOME estável em PT (mesa, cadeira, cama{colchao,lencol,travesseiro}, notebook{tampa}, copo, celular…). Provar pixel-idêntico depois de agrupar.
4. ARMADILHA: ao inserir gancho numa linha, nunca deixar `//` antes de código na mesma linha (já engoliu a pálpebra).
5. O personagem tem que expor `bracos, pernas, olhos, cabeca, tronco, maos` (base/personagem-3d.js).

## 1. Montagem (montar.sh)
Copia a cena (tirando ganchos que não existem no artifact, ex. Blender), base/ (personagem-3d.js, pegada.js, limite-pecas.js), three.module.js + three.core.js e os sons do estúdio de visualização para dentro de `edicao/` (cópias no .gitignore). Caminhos absolutos `/base/` viram `./base/`.

## 2. Modelo de dados (banco do artifact, coleção `edicoes`; leitura view, escrita owner)
- Uma chave = um tempo: `{t, ease, v:{canal:valor}, o:{canal:valorOriginalNaHora}, modo, sub, fim, porque}`.
- Canal = parte + controle (ex. `mR.x`, `palmaR`, `coxL.z`, `dR4.c`, `obj:copo.x`). **Objetos SEMPRE pelo NOME do grupo, nunca pelo id do three.js** — ids mudam quando qualquer malha é acrescentada (a boca com dentes deslocou todos e o lençol passou a mexer o colchão).
- `_resumo`: texto em palavras do que mudou (botão "Resumo das minhas mudanças") para o Claude ler.
- Dados do banco chegam CONGELADOS: copiar (structuredClone) antes de editar, senão "não salva / volta".
- Eco do banco depois de salvar não pode desfazer o Ctrl+Z (ignorar eco da própria escrita).

## 3. Avaliação por quadro (o coração — `valor()`)
1. Toda pose é recalculada DO ZERO a cada quadro: original(t) da cena + desvio. NUNCA `+=` (era o "gira sozinho" e o "câmera mexe a pose").
2. Modo padrão ADITIVO: desvio = valor do usuário − original na hora da chave; a animação pronta continua (teclar). Modo "Substituir" = pose fixa.
3. Validade: da chave até a próxima chave do mesmo canal ou "Fim do trecho aqui"; NUNCA atravessa corte de plano (cada plano começa zerado). Mistura ~0,4 s nas bordas (desvio vai suave a 0).
4. Interpolação com easing (suave, linear, começa/termina devagar, pula).
5. Ordem: gancho `antes` (canais de parâmetro) → cena aplica → gancho `depois` (ossos, IK de mão/pé, dedos, objetos, objeto na mão) — depois dos ajustes finos de pegada/teclar da cena.
6. `aplicar.js` = cópia exata dessa lógica para a exportação. Mudou no editor → copiar e provar export = editor (0 px nos mesmos tempos).

## 4. Seleção (raycast)
- Pega a superfície visível mais próxima; Alt+clique = a de trás; Ctrl/Shift soma/tira (partes E objetos misturados); Ctrl+Alt = soma a de trás (copo atrás da mão).
- Palma → mão; dedo → dedo (pendência: hoje dá a mão).
- Destaque amarelo: guardar a cor original e restaurar ao sair da seleção (nunca subtrair; peça repetida na seleção deixava amarelo).

## 5. Manipulação
- Pointerdown: SNAPSHOT da pose exibida + ponto na tela; só o delta a partir dali muda (sem pulo). Nada grava até andar ~3 px. Termina em pointerup/pointercancel/lostpointercapture/blur.
- Arrasto livre: eixo = vista × direção do arrasto (segue a tela). Coxa: cima/baixo = frente/trás, lados = abrir, Shift = girar. Canela = dobra o joelho. Mão = IK de 2 ossos, nunca desgruda; comprimentos SEMPRE fixos (medir).
- Gizmo tipo Blender: setas + anéis, modo Local (segue o osso; L troca p/ Global), tamanho constante na tela (~90–110 px), linhas finas 1,8 px que engrossam a 5 px no hover, área de clique ~10 px, H esconde. Alça escolhida pela menor distância em pixels; setas quase paralelas na tela → mostra só uma.
- Limites anatômicos: dedos e polegar só fecham para a palma (máx. ~−10° para trás); polegar dobra para dentro e para frente; joelho 0–150°; punho 3 controles (dobrar vertical, desviar horizontal, virar a palma) nos 2 sentidos.
- Multisseleção: mesmo delta no espaço; objeto anda o que a mão mais perto andou de verdade (copo não desgruda).

## 6. Linha do tempo e atalhos
Chaves só das peças selecionadas; clicar seleciona, Ctrl/Shift várias, Del apaga, arrastar muda o tempo (encaixa no quadro, Shift livre, não cruza corte). Teclado: ←/→ quadro, Shift 1 s, ↑/↓ chave (setas nunca mexem peça nem rolam a página). Ctrl+Z/Y 150 passos. Ctrl+C/V cola a pose FINAL (inclusive giro da mão), mão+objeto juntos. Esc limpa. Nenhum atalho dispara digitando em campo.

## 7. Painel
Sem rolagem; expressões prontas sempre visíveis; controles da peça selecionada; "Somar à animação"/"Substituir"; "Voltar ao original" (só seleção); campo "por quê?"; Resumo (janela com ✕/Voltar/Minimizar/Esc).

## 8. Testes (teste-completo.mjs, Playwright) — rodar antes de TODA entrega
Auditoria (cada alça × 2 sentidos), seleção por clique, deitado/sentado, parado não gira (variação 0), câmera não mexe a pose, comprimento fixo, aditivo no teclar, sem pulo, multisseleção (partes e mão+copo), colar pose (<1°), chaves (Del, arrastar), teclado, raios H, amarelo some, polegar, limites, recarregar mantém, console sem erro, iPhone. Prova em imagem em `provas/`.

## 9. Publicar e entregar
`sh montar.sh` → artifact (get_artifact/list_files → publish_files só do que mudou). UMA correção por vez: corrige → teste → atualiza → commit+push → avisa o Asaiah com 1–3 passos de como testar. Esperar ele dizer que terminou de animar antes de revisar/corrigir as edições dele.

## 9b. Tudo o que entrou em 26/12 (obrigatório no próximo estúdio)
- "Sem limites" LIGADO por padrão: rotação ilimitada em qualquer direção, em todo canal (dedo para cima/baixo/lados, olho, cabelo, tampa do notebook). Os limites anatômicos ficam só como opção.
- TODA malha, luz e câmera da cena é peça: mover/girar/tamanho e mostrar/esconder (👁 ocultar vai para a chave e para a exportação).
- Peças do Tito com nome: olhos (branco, pupila, pálpebras), boca, cabelo — clicáveis e na lista.
- Janela "Peças": em grupos (Tito, objetos, luzes, câmera), com busca e lista virtual (rápida com milhares de malhas).
- Janela "Chaves": segue a seleção; por chave ir/ease/por quê/apagar; por controle valor digitado, Somar/Substituir, ✕.
- Clicar de novo numa peça já selecionada (cena ou Peças) DESMARCA (toggle).
- Botão "Punho reto": zera dobrar/desviar/virar do punho no tempo atual.
- "Substituir" vence TODO movimento automático (piscar, grip, dedos de teclar, olhar): pose fixa de verdade.
- Objetos sempre pela chave de nome (o_mesa, o_cama_lencol); ids sNNNN antigos só via tabela OBJ_LEG congelada.
- Provas LEVES: uma checagem rápida por correção (um quadro ou um teste curto), não a bateria inteira a cada mudança — o Asaiah reclamou da lentidão. Teste completo só antes da entrega final.

## 10. Da edição ao vídeo final
db_list `edicoes` → `edicoes.json` → cena aplica via aplicar.js → detectores no vídeo INTEIRO → corrigir com ajuste mínimo nas chaves dele (nunca apagar), espelhar no banco, prova antes/depois + revisor → cada edição vira lição em GOSTO-ASAIAH "Como ele anima" → exportar só com "pode exportar" (render final: path tracing se houver GPU; senão `?render=1` com sombras suaves + AO + luzes acesas — ver LICOES §8b). Congelar e provar 0 px: edicao/teste-export.mjs.

## 11. Efeitos gráficos (27/12/2026)
- Cena nova, jeito simples: não fazer nada; o estúdio injeta `efeitos.js`. Basta `importmap` (three e three/addons), `window.__cena = {THREE, cena, camera, renderer}` e, se tiver, `agua`, `chao`, `foco`, `hdri` na `__cena`.
- Para a exportação (`cena.html` sozinha, sem estúdio) a cena chama ela mesma:
  `import { ligaEfeitos, reflexoPlanar, ruidoChao } from './efeitos.js'; await ligaEfeitos({ THREE, renderer: r, cena, camera, hdri: 'texturas/ceu.hdr', foco: () => personagem }); window.__efeitos = true;`
  e depois `reflexoPlanar(mar, { esconder: [espuma] })`, `ruidoChao(areia.material)` (podem ser chamados antes também: ficam na fila).
- Flags de URL: `?fx=0` (tudo; fica igual ao render direto, 0 px), `?env=0`, `?ao=1`, `?bloom=0`, `?dof=0`, `?scat=0`, `?mblur=0`, `?grade=0`, `?refl=0`, `?ruido=0`, `?verniz=0`, `?emissivo=0`, `?recorte=0`. `ligaEfeitos` devolve `{liga(nome, bool), flags, composer, desliga()}`.
- Materiais (15 efeitos, 27/12/2026): marcar `userData.verniz`, `userData.emissivo`, `userData.recorte = { mapa, limiar }` nas malhas (ou chamar `verniz(m, {forca, aspereza})`, `emissivo(m, {cor, forca})`, `recorte(m, {mapa, limiar})`). Sem marca, nada muda. Cada um guarda o original e volta a ele quando desligado.
- Desfoque de movimento só vale no quadro seguinte do mesmo plano (usa `window.__tn` ou o `t` do `renderAt`, e `window.CORTES`). O acumulado de verdade (`?render=1`, 12 sub-quadros, `?mbn=N`) está pronto em `base/estudio-edicao/modelo-cena.html` (a receita: os 15 ligados, inclusive normal map, aspereza, sombras suaves, partículas e luz volumétrica, que não estão no efeitos.js; flags extras `?normal=0 ?aspereza=0 ?sombra=0 ?part=0 ?vol=0`; AO ligado por padrão no modelo, `?ao=0`, com feixes/partículas escondidos do AO para não fazer faixa escura). Comece TODA cena nova copiando o modelo. Exemplo real: shorts/lobo-orca/cena.html.
- Split de tesoura (meio ar, meio água) funciona: só a cópia final respeita a tesoura. Névoa aérea colorida pelo sol do lobo é material da cena; não está no genérico.
- Regras no estúdio (27/12/2026): o painel "Regras" lê `window.__fx15`, `DUR`, `CORTES`, `#leg/#tit` e (opcional) `window.FAIXAS={voz,efeitos}` da cena. Cena nova: expor esses nomes, senão o item vira ❌/⚠. Só o canvas conta para "parado" (legenda trocando não conta como movimento). Ao copiar o estúdio, copiar também `regras-resumo.md` (ou deixar a cópia embutida); depois de editar o .md, o `html-unico.sh` já embute; para o estudio.html, recopiar o bloco `#rgTexto`.
