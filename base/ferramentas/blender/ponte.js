// PONTE BLENDER — define as articulações do personagem 3D (nomes em PT, pivô no lugar certo) e aplica na cena as edições feitas no Blender.
// Usado por exportar.mjs (gera o .glb) e pela cena (gancho: edicoes_blender.json → window.__blender). Sem edições = nada muda.
// Articulação "viva" = um THREE.Group que já existe no personagem (Tronco, Pescoço, Cabeça, Mão, Dedos, Pé).
// Articulação "virtual" = nasce do cilindro do membro (Braço, Antebraço, Coxa, Perna): pivô no começo do osso, eixo Y ao longo dele.
export const LADOS = [[1, 'D'], [-1, 'E']];
export const DEDOS = ['Indicador', 'Medio', 'Anelar', 'Minimo'];
export const ROSTO = { Sorriso: 'mCurve', AbrirBoca: 'mOpen', Torto: 'mTorto', BocaO: 'mO', Olhar_X: 'pupX', Olhar_Y: 'pupY', Palpebra_E: 'palp' };

export function montaRig(THREE, cena, tito) {
  const tronco = tito.tronco, corpo = tronco.parent, cabeca = tito.cabeca, cabecaPiv = cabeca.parent, grupo = tito.grupo;
  const nos = [], por = {};
  const add = n => { nos.push(n); por[n.nome] = n; return n; };
  const M = () => new THREE.Matrix4();
  // osso virtual a partir de um cilindro posicionado por osso(m, a, b): início = centro - eixo*L/2
  const doCilindro = m => () => { m.parent.updateWorldMatrix(true, false);
    const dir = new THREE.Vector3(0, 1, 0).applyQuaternion(m.quaternion), ini = m.position.clone().addScaledVector(dir, -m.scale.y / 2);
    return M().multiplyMatrices(m.parent.matrixWorld, M().compose(ini, m.quaternion, new THREE.Vector3(1, 1, 1))); };
  const vivo = o => () => { o.updateWorldMatrix(true, false); return o.matrixWorld.clone(); };
  add({ nome: 'Tito', pai: null, vivo: grupo, mundo: vivo(grupo) });
  add({ nome: 'Quadril', pai: 'Tito', mundo: () => { corpo.updateWorldMatrix(true, false); return M().multiplyMatrices(corpo.matrixWorld, M().makeTranslation(tronco.position.x, tronco.position.y, tronco.position.z)); }, pecas: [] });
  add({ nome: 'Tronco', pai: 'Quadril', vivo: tronco, mundo: vivo(tronco) });
  add({ nome: 'Pescoco', pai: 'Tronco', vivo: cabecaPiv, mundo: vivo(cabecaPiv) });
  add({ nome: 'Cabeca', pai: 'Pescoco', vivo: cabeca, mundo: vivo(cabeca) });
  for (const [s, L] of LADOS) {
    const b = tito.bracos.find(x => x.s === s);
    add({ nome: 'Ombro.' + L, pai: 'Tronco', mundo: () => { tronco.updateWorldMatrix(true, false); return M().multiplyMatrices(tronco.matrixWorld, M().makeTranslation(b.ombro.position.x, b.ombro.position.y, b.ombro.position.z)); }, pecas: [b.ombro] });
    add({ nome: 'Braco.' + L, pai: 'Ombro.' + L, mundo: doCilindro(b.sup), pecas: [b.sup] });
    add({ nome: 'Antebraco.' + L, pai: 'Braco.' + L, mundo: doCilindro(b.ant), pecas: [b.ant, b.cot, b.punho] });
    add({ nome: 'Mao.' + L, pai: 'Antebraco.' + L, vivo: b.mao, mundo: vivo(b.mao) });
    b.dedos.forEach((d, i) => { const segs = [d, ...d.userData.segs];
      segs.forEach((g, k) => add({ nome: `Dedo_${DEDOS[i]}${k ? '_' + (k + 1) : ''}.${L}`, pai: k ? `Dedo_${DEDOS[i]}${k > 1 ? '_' + k : ''}.${L}` : 'Mao.' + L, vivo: g, mundo: vivo(g) })); });
    [b.pol, ...b.pol.userData.segs].forEach((g, k) => add({ nome: `Dedo_Polegar${k ? '_2' : ''}.${L}`, pai: k ? 'Dedo_Polegar.' + L : 'Mao.' + L, vivo: g, mundo: vivo(g) }));
  }
  // pernas: na mesma ordem de criação [-1, 1]; os cilindros coxa/canela/joelho e o grupo do pé são filhos de "corpo"
  const pernas = corpo.children.filter(o => o.isGroup && o !== tronco); // grupos dos pés, ordem s = -1, 1
  const malhas = corpo.children.filter(o => o.isMesh); // por perna: coxa, canela, joelho
  [[-1, 'E'], [1, 'D']].forEach(([s, L], i) => {
    const [coxa, canela, joelho] = malhas.slice(i * 3, i * 3 + 3);
    add({ nome: 'Coxa.' + L, pai: 'Quadril', mundo: doCilindro(coxa), pecas: [coxa] });
    add({ nome: 'Perna.' + L, pai: 'Coxa.' + L, mundo: doCilindro(canela), pecas: [canela, joelho] });
    add({ nome: 'Pe.' + L, pai: 'Perna.' + L, vivo: pernas[i], mundo: vivo(pernas[i]) });
  });
  // objetos da cena com nome (grupos do Estúdio): animáveis também
  const vistos = new Set(nos.map(n => n.vivo).filter(Boolean));
  cena.traverse(o => { if (o === cena || !o.name || vistos.has(o) || o.isCamera || o.isLight) return; let p = o.parent; while (p && p !== cena && !p.name) p = p.parent;
    if (grupo === o || isDentro(o, grupo)) return; add({ nome: o.name, pai: p && p !== cena ? p.name : null, vivo: o, mundo: vivo(o), objeto: true }); });
  return { nos, por };
}
function isDentro(o, g) { for (let p = o.parent; p; p = p.parent) if (p === g) return true; return false; }

// interpolação de uma trilha {t:[...], v:[[px,py,pz,qx,qy,qz,qw,sx,sy,sz]...]} no tempo t
function amostra(THREE, tr, t, fps) { const f = t * fps, i = Math.max(0, Math.min(tr.v.length - 1, Math.floor(f))), j = Math.min(tr.v.length - 1, i + 1), u = Math.max(0, Math.min(1, f - i));
  const a = tr.v[i], b = tr.v[j] || a; if (!a) return null; const p = new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u);
  const q = new THREE.Quaternion(a[3], a[4], a[5], a[6]).slerp(new THREE.Quaternion(b[3], b[4], b[5], b[6]), u);
  const s = new THREE.Vector3(a[7] + (b[7] - a[7]) * u, a[8] + (b[8] - a[8]) * u, a[9] + (b[9] - a[9]) * u); return new THREE.Matrix4().compose(p, q, s); }

// gancho da cena: ED = conteúdo de edicoes_blender.json → { antes(S,t), depois(t) }
export function ponteBlender(api, ED) {
  const { THREE, cena } = api, tito = api.personagens.tito, rig = montaRig(THREE, cena, tito), fps = ED.fps || 30;
  const tr = ED.articulacoes || {}, ro = ED.rosto || {};
  const nomes = Object.keys(tr).filter(n => rig.por[n]);
  return {
    antes(S, t) { for (const k in ro) { const f = Math.round(t * fps), v = ro[k]; if (ROSTO[k] && v && v.length) S.P[ROSTO[k]] = v[Math.max(0, Math.min(v.length - 1, f))]; } },
    depois(t) {
      if (!nomes.length) return;
      cena.updateMatrixWorld(true);
      const Wo = {}, Wn = {}, pecasO = new Map();
      for (const n of rig.nos) { Wo[n.nome] = n.mundo(); for (const m of n.pecas || []) pecasO.set(m, m.matrixWorld.clone()); }
      const mudou = new Set();
      for (const n of rig.nos) { const pw = n.pai ? Wn[n.pai] : null, pwo = n.pai ? Wo[n.pai] : null;
        let L = pwo ? new THREE.Matrix4().copy(pwo).invert().multiply(Wo[n.nome]) : Wo[n.nome].clone();
        const Le = tr[n.nome] ? amostra(THREE, tr[n.nome], t, fps) : null; if (Le) L = Le;
        Wn[n.nome] = pw ? new THREE.Matrix4().multiplyMatrices(pw, L) : L;
        if (Le || (n.pai && mudou.has(n.pai))) mudou.add(n.nome); }
      const poe = (o, W) => { o.parent.updateWorldMatrix(true, false); new THREE.Matrix4().copy(o.parent.matrixWorld).invert().multiply(W).decompose(o.position, o.quaternion, o.scale); o.updateMatrixWorld(true); };
      for (const n of rig.nos) { if (!mudou.has(n.nome)) continue;
        if (n.vivo) poe(n.vivo, Wn[n.nome]);
        const D = new THREE.Matrix4().multiplyMatrices(Wn[n.nome], new THREE.Matrix4().copy(Wo[n.nome]).invert());
        for (const m of n.pecas || []) poe(m, new THREE.Matrix4().multiplyMatrices(D, pecasO.get(m))); }
    } };
}
