# BLENDER — o Asaiah anima no Blender, a cena usa o que ele fez

Fluxo geral para qualquer projeto com personagem 3D (`base/personagem-3d.js`). Ferramentas em `base/ferramentas/blender/`.
Precisa de `base/node_modules` (three + playwright) e do `bpy` do pip (`pip install bpy`, Python 3.13 — é o Blender sem janela; já testado com bpy 5.3.1).

## Ida (cena → Blender)
1. `node base/ferramentas/blender/exportar.mjs <projeto>/cena.html <projeto>/blender/<nome>.glb` — cena inteira, personagem como articulações em PT
   (Tito > Quadril > Tronco > Pescoco > Cabeca; Ombro/Braco/Antebraco/Mao/Dedo_*.D e .E; Coxa/Perna/Pe.D e .E), animação original quadro a quadro
   (30 fps), câmeras `Camera_<PLANO>`, e nos *extras* da cena: cortes, duração e os controles do rosto. A cena precisa expor `window.__cena`
   (cena, personagens.tito), `window.dbg` (estado, C = planos, PL = cortes) e `window.DUR`. Contornos pretos e vapor (sprites) ficam de fora.
2. `ffmpeg -i som/mix_previa.wav -b:a 128k blender/som_previa.mp3` (o .wav deixava o .blend com mais de 20 MB).
3. `python3 base/ferramentas/blender/montar_cena.py <glb> <mp3> <projeto>/blender/<nome>.blend` — vira esqueleto (bones) com a animação assada,
   IK automático ligado (G na mão puxa o braço), empty `Rosto` com propriedades animáveis, marcadores dos cortes já ligados às câmeras e som embutido.
   O .blend sai no formato do Blender 5.3: ele precisa do Blender 5.3 ou mais novo (o .glb abre no 4.2+).
4. Tutorial para ele: modelo em `shorts/sono/blender/COMO-USAR.md`.

## Volta (Blender → cena)
1. Ele manda o `.blend` (melhor: leva o rosto) ou um `.glb` exportado do Blender.
2. `python3 base/ferramentas/blender/ler_animacao.py <arquivo dele> <projeto>/blender/<nome>.glb <projeto>/blender/edicoes_blender.json`
   — compara com o original e grava só o que mudou (quadros iguais = null). Mostra "mudou: Braco.D".
3. A cena tem o gancho (2 linhas): carrega `blender/edicoes_blender.json` e `ponte.js` aplica por cima da animação original
   (filhos seguem o pai: mexer o Braço leva a mão). Arquivo vazio `{"articulacoes":{},"rosto":{}}` = cena idêntica.
   O arquivo precisa EXISTIR (vazio): `base/captura.mjs` quebra quando a página pede um arquivo que não existe.
4. Rodar os detectores (checa-colisao, checa-velocidade) e o revisor com prova antes/depois, como qualquer correção.

## Limites
- Rosto: só pelo empty `Rosto` (Sorriso, AbrirBoca, Torto, BocaO, Olhar_X/Y, Palpebra_E). No Blender a boca/olhos NÃO mudam ao vivo
  (a boca é refeita por código a cada quadro); o efeito aparece na cena. Só volta pelo .blend (glTF não leva propriedades animadas).
- Olhos, pálpebras, cabelo e boca aberta vão como peças animadas, mas não voltam (o rosto volta só pelos controles).
- Objetos na mão (copo, celular) não seguem a mão editada: mexer o objeto junto. Câmeras editadas não voltam (planos ficam os da cena).
- Mudar o tamanho (S) de um osso volta, mas estica a peça; evitar.
- Prova feita no sono (26/12/2026): ida e volta sem mexer = 0 de diferença (5 quadros, pixel máximo 0); braço girado 40° entre 18 e 22 s = só esses quadros mudam.
