# Estúdio pronto (fixo) — NÃO recriar do zero

O estúdio de edição completo fica guardado aqui: `base/estudio-edicao/estudio.html`.
Ele serve para QUALQUER cena 3D (qualquer bicho, boneco, objeto, luz, câmera). Numa conversa nova,
o Claude só COPIA este arquivo; nunca reescreve o estúdio de memória.

## Como ligar num vídeo novo
1. Copiar `estudio.html` para `shorts/<projeto>/edicao/index.html` e trocar só o título e o `src` do áudio.
2. A cena (`cena.html`) precisa ter: `window.pronto`, `window.DUR`, `window.CORTES`, `window.renderAt(t)`,
   `window.__cena = {THREE, cena, camera}` e chamar `window.__edicao?.depois?.(t)` depois de animar
   e `window.__edicao?.cam?.(t)` depois da câmera. (Opcional: `window.__lobo = {lobo}` = alvo da visão livre.)
3. Modelos glTF: no artifact, virar módulo .js em base64 (ver lobo-orca/edicao/para_glb.py e troca_modelo.py).
4. Conferir no visualizador real e atualizar o artifact (coleções `edicoes` e `notas`).

Melhoria no estúdio = mudar ESTE arquivo (e copiar para os projetos), nunca só no projeto.

## Efeitos gráficos (obrigatório, 27/12/2026)
A cena de todo vídeo leva os 15 efeitos de base/RENDER-FINAL.md §4 (ligados por padrão, com flags para desligar), e o estúdio mostra a cena COM eles. Receita pronta (modelo): base/estudio-edicao/modelo-cena.html — os 15 ligados por padrão, conteúdo de exemplo genérico; copiar como cena.html do projeto e trocar o que está marcado "TROCAR". Céu em texturas/ceu.js (HDRI em base64, porque o artifact recusa .hdr). Prova: `node base/estudio-edicao/teste-efeitos/prova-modelo.mjs` (provas/modelo-*.png). Exemplo real com personagem: shorts/lobo-orca/cena.html (ramo do lobo).
Arquivos que o servidor do artifact recusa (415): .gltf/.glb/.bin e também .hdr (céu HDRI). Embrulhar em módulo .js base64 no montar.sh (ver shorts/lobo-orca/edicao/troca_modelo.py e montar.sh) e provar 0 px entre cena.html e edicao/cena.html.

## Efeitos salvos NO estúdio (27/12/2026) — todo vídeo novo já sai com eles
- `efeitos.js` (ao lado do `estudio.html`) é a receita genérica do lobo: céu HDRI, AO (desligado por padrão), brilho, foco, raios de sol (a partir da 1ª luz direcional), desfoque de movimento barato, cor + vinheta, os ajudantes `reflexoPlanar(malha)` e `ruidoChao(material)`, e os de material `verniz()`, `emissivo()`, `recorte()` (ou marcas `userData.verniz/emissivo/recorte` na malha; painel com 3 linhas novas). Respeita a armadilha das cores (RENDER-FINAL §4): com "Todos" desligado o quadro é 0 px igual ao render direto.
- **O estúdio faz sozinho:** se a cena NÃO marcou `window.__efeitos`, ele injeta `efeitos.js` no iframe e chama `ligaEfeitos` (troca o `renderer.render` da cena pelo compositor; animação e poses não mudam). Para isso a cena precisa de `importmap` com `three` e `three/addons/` e de `window.__cena.renderer` (sem ele, procura um WebGLRenderer no `window` da cena).
- Opcional na `__cena`: `hdri` (endereço .hdr ou base64; senão tenta `texturas/ceu.js`), `foco` (objeto do foco), `agua: [malhas]` (ganham reflexo), `chao: [malhas]` (ganham ruído).
- **Painel "Efeitos gráficos"** (embaixo de "Resumo"): liga/desliga cada efeito, salvo no localStorage da página. Cena injetada: vale ao vivo. Cena com efeitos próprios (lobo, `window.__efeitos = true`): a página recarrega com as flags na URL da cena (`?bloom=0`, `?ao=1`...); no padrão a URL fica igual à de antes.
- No projeto: o `montar.sh` copia `base/estudio-edicao/efeitos.js` para `edicao/` (cópia no .gitignore), junto com os passes de `three/examples/jsm/postprocessing` e `HDRLoader` (ver o montar.sh do lobo).
- Prova: `node base/estudio-edicao/teste-efeitos/prova.mjs` (cena mínima em `teste-efeitos/cena.html`; com `ANTIGO=<pasta com index-antigo.html e cena-antiga.html>` compara o lobo). Imagens em `base/estudio-edicao/provas/`.

## Estúdio em HTML único (obrigatório quando o Asaiah pedir "html", 27/12/2026)
Depois do montar.sh: `base/estudio-edicao/html-unico.sh shorts/<video>/edicao shorts/<video>/<video>-estudio.html` (fica fora do git). Mandar como LINK: criar um artifact com esse arquivo como index.html e declarar `db` com as mesmas regras do estúdio. Não mandar o arquivo solto: o celular mostra o código em vez da página.

## Painel "Regras" (conferido sozinho, 27/12/2026)
Ao abrir, o estúdio confere a cena e mostra ✅/❌/⚠: 15 efeitos (`window.__fx15`; sem ele, os 12 do efeitos.js = ⚠), legenda/gancho visível em 0,00 s (`#leg`, `#tit`, `[id*=leg]`, `[class*=legenda]`) e quadro não preto, duração 30–65 s, nada parado > 5 s (quadros 36×64 a cada 0,5 s, em segundo plano, pausa enquanto toca), plano ≥ 0,8 s entre `CORTES`, voz acima dos efeitos (só se a cena expõe `window.FAIXAS={voz,efeitos}`; senão "⚠ não medido"). Qualquer ❌ = aviso vermelho no topo e o botão "Render final" bloqueado com o motivo; estado em `window.__regras`. Abaixo, o resumo das regras vem de `base/estudio-edicao/regras-resumo.md` (editar lá; o estúdio tenta `regras-resumo.md` ao lado e cai na cópia embutida; o `html-unico.sh` embute a versão atual). Prova: `node base/estudio-edicao/teste-efeitos/prova-regras.mjs` → `teste-efeitos/provas/regras-*.png`.

### Trava real da exportação (27/12/2026)
- O render final NÃO começa com ❌: `base/captura.mjs` (com `render=1` no EXTRA ou `FINAL=1`) e `shorts/<video>/exporta.mjs quadros` chamam `base/ferramentas/confere-regras.mjs`, que roda o painel sem janela e sai com erro. Rodar sozinho: `node base/ferramentas/confere-regras.mjs shorts/<video>/cena.html` (resultado em `.regras.json` ao lado da cena, refeito quando a cena, edicoes.json ou o estúdio mudam; `DENOVO=1` força). Pular só com ordem do Asaiah: `REGRAS=pular`. Exporta novo de projeto: copiar a linha `exigeRegras` do shorts/sono/exporta.mjs.
- Voz × efeitos: sem `window.FAIXAS={voz,efeitos}` (faixas separadas, mesmo tempo do vídeo) = ❌ "não medido". O montar.sh/som entrega `voz.wav` e `efeitos.wav` além da mistura.
- Nada parado: amostra 72×128 a cada 0,5 s; "mudou" = ≥ 0,2% dos pixels com diferença > 24 (antes: média do quadro > 0,6, que chamava close falando de parado).

- **Edições do estúdio no vídeo exportado (28/12):** o `exportar-navegador.sh` lê sozinho `shorts/<video>/edicao/edicoes.json` (lista de chaves `{id,t,ease,v,sub,fim}` da coleção `edicoes`) e aplica em todo quadro com a MESMA lógica do estúdio: fonte única `base/estudio-edicao/aplicar-edicoes.js` (o estudio.html leva cópia exata entre `// <aplicar-edicoes>`; o teste-estudio.cjs confere a cópia e que a pose do export = pose do estúdio). Sem o arquivo, o vídeo sai igual. Nunca usar o antigo aplicar.js manual.

## Efeitos Effekseer nativos (fogo de energia, raio, faísca, brilho mágico) — 28/12/2026
- **Na cena (1 import + toca):** `import { ligaEffekseer } from './efeitos-effekseer.js';` e, depois de `window.__cena = {THREE, cena, camera, renderer}`:
  `const efk = await ligaEffekseer(window.__cena); efk.toca('raio', { pos:[0,1,0], ini:2, escala:1, rot:[0,0,0], dur:5 });` (`ini` = segundo da cena; `dur` padrão 5 s; `escala` 1 ≈ tamanho de 1 m).
- Efeitos prontos (`efk.nomes`): `anel`, `brilho_magico`, `faisca`, `laser`, `raio`, `rastro` (amostras oficiais do Effekseer, MIT). Prova: `base/provas/effekseer-demo.png`.
- Funciona sozinho no estúdio, no `html-unico.sh` e no `exportar-navegador.sh`: o módulo embrulha `window.renderAt` e desenha DEPOIS do render da cena, por cima (sem oclusão; `ligaEffekseer(C,{oclusao:true})` usa a profundidade do canvas, só sem compositor). Os builders copiam `efeitos-effekseer.js` + `effekseer/pacote.js` sozinhos quando a `cena.html` importa o módulo; no projeto o `montar.sh` copia `base/estudio-edicao/efeitos-effekseer.js` e `base/estudio-edicao/effekseer/pacote.js` para `edicao/` (ao lado da cena, como o efeitos.js).
- **Determinístico:** a cada `renderAt(t)` a memória do wasm volta à foto inicial e cada efeito é tocado e avançado em passos de 1/60 s de `ini` até `t` → o mesmo t dá os mesmos pixels em qualquer ordem (export a 60 fps).
- **Arquivos:** `base/estudio-edicao/effekseer/` = runtime `effekseer.min.js` + `effekseer.wasm` (EffekseerForWebGL 1.62e, MIT), `efeitos/*.efk` + `efeitos/Texture/*.png`, `pacote.js` (GERADO: tudo em base64, offline). Efeito novo: pôr o `.efk` (formato até 1.62) e as texturas em `effekseer/efeitos/` e rodar `python3 base/estudio-edicao/effekseer/gera-pacote.py`.
- Estúdio: o grupo "efeitos effekseer" conta como efeito de luz (`efeitoDeLuz`), não entra na lista e não rouba clique.
- **Teste:** `node base/estudio-edicao/teste-effekseer.cjs [prova.png]` (também roda no fim do `teste-estudio.cjs`; `SEM_EFK=1` pula): some antes de `ini`, aparece em `ini+0,5`, mesmo t = mesmos pixels, e os dois HTML únicos mostram o efeito em file:// sem rede.
- Limite: o runtime não toca som do .efk e não há fogo de verdade entre as amostras compatíveis (o `Simple_Ring_Shape2` trava o wasm 1.62); fogo exige um .efk feito no editor Effekseer (grátis) salvo para 1.62.
