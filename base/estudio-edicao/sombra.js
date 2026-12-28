// Sombra nítida NATIVA do Estúdio e da exportação (27/12, nota do Asaiah: "sombras quadradas").
// Antes de cada render: toda luz direcional com sombra ganha mapa 8192 e caixa ±8 centrada 4 m à frente da câmera
// (a luz anda junto, mantendo a direção). Assim nenhuma cena precisa lembrar disso. Usado por estudio.html e exportar-ui.js.
export function sombraNitida(C) {
  const r = C && C.renderer; if (!r || r.__sombraNitida) return; r.__sombraNitida = true;
  const T = C.THREE, r0 = r.render.bind(r), V = new T.Vector3(), D = new T.Vector3(), O = new T.Vector3(), Q = new T.Quaternion();
  r.render = (cena, cam) => {
    if (!cam || !cam.isPerspectiveCamera || !cena || !cena.isScene) return r0(cena, cam); // passes de tela cheia não mexem na luz
    cena.traverse(l => { if (!l.isDirectionalLight || !l.castShadow) return; const s = l.shadow, c = s.camera;
      if (s.mapSize.x < 8192) { s.mapSize.set(8192, 8192); if (s.map) { s.map.dispose(); s.map = null; } }
      if (c.right - c.left !== 16 || c.top - c.bottom !== 16) { Object.assign(c, { left: -8, right: 8, top: 8, bottom: -8 }); c.updateProjectionMatrix(); } // sempre ±8: caixa menor mostra a borda da sombra (planta, 28/12)
      cam.getWorldPosition(V); cam.getWorldDirection(D); V.addScaledVector(D, 4); { const q = c.quaternion, tx = 16 / s.mapSize.x; V.applyQuaternion(Q.copy(q).invert()); V.x = Math.round(V.x / tx) * tx; V.y = Math.round(V.y / tx) * tx; V.applyQuaternion(q); } // centro preso na grade de texels: borda não treme com a câmera andando
      O.copy(l.position).sub(l.target.position); { const f = O.length() + 20; if (c.far < f || c.near > .2) { c.near = .1; c.far = f; c.updateProjectionMatrix(); } } l.target.position.copy(V); l.position.copy(V).add(O); l.target.updateMatrixWorld(); l.updateMatrixWorld(); });
    return r0(cena, cam); };
}
