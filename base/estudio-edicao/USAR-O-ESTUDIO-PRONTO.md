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
