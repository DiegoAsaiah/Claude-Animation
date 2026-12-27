# Como animar o short do sono no Blender (passo a passo, do zero)

Os nomes dos menus estão em **português / inglês** (o Blender costuma abrir em inglês).

## 1. Baixar e abrir
1. Entre em **blender.org** > **Download**. É grátis. Baixe a versão **5.3 ou mais nova** (o arquivo foi salvo nela; versões antigas, inclusive a LTS 4.x, não abrem o .blend).
2. Baixe o arquivo **sono.blend** (pasta `shorts/sono/blender/` do GitHub, botão "Download raw"). O som já vem dentro.
3. Abra o Blender > **Arquivo / File** > **Abrir / Open** > escolha `sono.blend`.
4. (Opcional) Português: **Editar / Edit** > **Preferências / Preferences** > **Interface** > **Tradução / Translation** > Idioma Português.

## 2. Tela de animação
- Lá em cima, clique na aba **Animação / Animation**. Aparecem: a cena, a câmera pequena, e embaixo a **Dope Sheet** (as chaves) e a **Linha do tempo / Timeline**.
- **Espaço** = tocar / parar (com som). Setas **←/→** = um quadro; **↑/↓** = pula de chave em chave.
- Os nomes lá embaixo na linha do tempo (COZ, CAMA, LADO, CLOSE...) são os **cortes**: cada um troca de câmera sozinho.
- 30 quadros = 1 segundo. Ex.: 18 s = quadro 540.

## 3. Andar pela cena (mouse em cima da cena)
- **Rodinha** = zoom. **Apertar a rodinha e arrastar** = girar a vista. **Shift + rodinha arrastando** = deslocar.
- Teclado numérico: **1** frente, **3** lado, **7** de cima, **0** = ver pela câmera do corte (aperte de novo 0 para sair). Sem teclado numérico: **`** (crase/til) abre um menu de vistas.
- **Numpad .** (ponto) = aproxima no que está selecionado.

## 4. Escolher a parte do corpo (modo Pose)
1. Clique no esqueleto (as varetas por cima do Tito, objeto **Rig_Tito**).
2. **Ctrl + Tab** = entra no **modo Pose / Pose Mode** (as varetas ficam azuis). Ctrl + Tab de novo sai.
3. Clique numa vareta para escolher a parte. Nomes: Quadril, Tronco, Pescoco, Cabeca, Ombro.D, Braco.D, Antebraco.D, Mao.D, Dedo_Indicador.D (e _2, _3), Dedo_Polegar.D, Coxa.D, Perna.D, Pe.D. **.D = direita do Tito, .E = esquerda**.
   O nome escolhido aparece no canto da cena e no painel da direita (**N** abre/fecha o painel).

## 5. Mexer
- **R** = girar, **G** = mover, **S** = tamanho (evite S). Depois do R/G, aperte **X**, **Y** ou **Z** para travar num eixo; aperte o mesmo eixo **2 vezes** para usar o eixo da própria parte (o mais natural).
- Digite um número para ser exato: **R Y 90 Enter** = gira 90° no eixo Y. **Clique direito ou Esc** = cancela.
- **Virar a palma da mão**: escolha **Mao.D** > **R** > **Y Y** (eixo do próprio braço) > mova o mouse > clique.
- **Puxar a mão e o braço ir junto (IK)**: escolha **Mao.D** > **G** > arraste. O IK automático já está ligado (painel à direita, aba da ferramenta: **Opções de pose / Pose Options** > **IK automático / Auto IK**). Se puxar o corpo inteiro, **durante o G gire a rodinha** para encurtar a corrente (só braço).
- Pés: o mesmo com **Pe.D** (G puxa a perna).
- **Alt + R** = zera a rotação da parte (volta ao jeito do esqueleto, não ao original; use Ctrl+Z se for o caso).

## 6. Gravar a chave (keyframe)
- Vá para o quadro, mexa a parte e aperte **I** (mouse em cima da cena). Pronto: a chave aparece como losango na Dope Sheet.
- A animação original já tem uma chave em cada quadro. Para mudar um trecho, o jeito mais simples: apague as chaves do trecho (abaixo) e crie as suas no começo, no meio e no fim do trecho.

## 7. Linha do tempo / Dope Sheet (as chaves)
- Clique num losango para escolher; **B** = caixa para escolher vários; **G** = arrastar chaves no tempo; **X** ou **Delete** = apagar.
- **Ctrl + Z** = desfazer, **Ctrl + Shift + Z** = refazer.
- **T** (com chaves escolhidas) = **Interpolação / Interpolation**: **Bézier** (suave, o melhor), **Linear**, **Constante / Constant** (pula).

## 8. Rosto
- Na lista de objetos (canto de cima à direita, **Outliner**) clique em **Rosto**. Painel **Propriedades / Properties** (embaixo à direita) > aba laranja **Objeto / Object** > **Propriedades personalizadas / Custom Properties**:
  **Sorriso** (−1 bravo, +1 sorriso), **AbrirBoca** (0 fechada, 1 aberta), **Torto** (sorriso de um lado), **BocaO** (boca em "O"), **Olhar_X / Olhar_Y** (para onde olha), **Palpebra_E**.
- Mude o número e, com o mouse em cima dele, aperte **I** para gravar a chave.
- Atenção: no Blender a boca e os olhos **não mudam na tela**; o efeito só aparece quando eu passo para a cena.

## 9. Ouvir e ver pela câmera
- O som já toca com **Espaço**. Se estiver mudo: **Linha do tempo / Timeline** > **Reprodução / Playback** > **Sincronizar / Sync** = **Sincronizar com áudio / Sync to Audio**, e veja se o alto-falante não está desligado.
- Sem som? **Editor de vídeo / Video Sequencer** > **Adicionar / Add** > **Som / Sound** > escolha `som_previa.mp3`, começando no quadro 0.
- **Numpad 0** = ver pela câmera do corte daquele momento.

## 10. Salvar e me mandar
1. **Ctrl + S** salva o `sono.blend` (é esse que eu prefiro: leva o rosto).
2. Ou, se preferir: **Arquivo / File** > **Exportar / Export** > **glTF 2.0 (.glb/.gltf)** > Formato **glTF Binário (.glb)** > aba **Animação / Animation** marcada > **Exportar**. (O .glb não leva o rosto.)
3. Na conversa comigo, clique no **clipe / +** e mande o arquivo. Diga o que mexeu (ex.: "virei a palma no 18 s").
   Eu leio, coloco na cena e mostro o antes e depois.
