// Sonda que roda DENTRO da página da cena (injetada por comum.mjs). Lê window.__cena:
//   { THREE, cena, camera, renderer?, personagens:{nome: P|grupo}, contatos?:[...], ignorar?:[Object3D], cortes?:[t], soCortes?:bool, fps? }
// Partes do boneco de base/personagem-3d.js achadas pela geometria (sem mexer na base):
//   cilindros abertos de altura 1: coxa .062/.066 · canela .054/.06 · braço .05/.055 · antebraço .042/.05 (1º achado = lado E, 2º = lado D).
// Personagem 2D (cutout SVG de base/animacao-2d/personagem-2d-padrao.js): partes achadas pelo nome das malhas
//   (Malha_Cabeca/Cabeca_Perfil/Cabeca_Costas, Malha_Tronco*, Malha_Quadril*, Malha_Braco/Antebraco/Palma/Coxa/Canela/Pe*).
//   Cada malha vira uma cápsula no retângulo do DESENHO (bbox do alfa >= .12 da textura SVG, não do plano inteiro), por t, em metros de mundo.
//   Checagens 2D (no plano XY da tela, z ignorado): personagem x personagem (só se |Δz| < C.zSep, padrão .3 m — mais que isso é
//   profundidade intencional), corpo x chão (C.chaoY ou topo de C.chao[0]; padrão 0) e corpo x C.solidos2D:[Object3D] (caixa achatada).
//   O próprio corpo 2D NÃO é checado (braço na frente do tronco é desenho normal). Contatos declarados de mão medem achatado em 2D.
(() => {
  const C = window.__cena; if (!C || !C.THREE) throw new Error('window.__cena sem THREE');
  const T = C.THREE, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const RAIOS = { '0.066/0.062': 'coxa', '0.06/0.054': 'canela', '0.055/0.05': 'braco', '0.05/0.042': 'antebraco' };

  // ---------- partes de cada personagem ----------
  const RX2D = /^(Malha_(Cabeca|Tronco|Tronco_Perfil|Quadril|Quadril_Perfil|Braco|Antebraco|Palma|Coxa|Canela|Pe|Pe_Perfil)(_|$)|Cabeca_(Perfil|Costas)$)/;
  const NOME2D = { Cabeca: 'cabeca', Tronco: 'tronco', Tronco_Perfil: 'tronco', Quadril: 'quadril', Quadril_Perfil: 'quadril', Braco: 'braco', Antebraco: 'antebraco', Palma: 'mao', Coxa: 'coxa', Canela: 'canela', Pe: 'pe', Pe_Perfil: 'pe' };
  const LADO2D = l => /^(esq|E$)/i.test(l) ? 'E' : /^(dir|D$)/i.test(l) ? 'D' : '';
  // retângulo do desenho (alfa) da textura, em coordenadas locais da malha (cache por textura)
  const ALFA = new Map();
  function retDesenho(m) {
    const geo = m.geometry; if (!geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, img = m.material.map && m.material.map.image;
    let u0 = 0, u1 = 1, v0 = 0, v1 = 1;
    if (img && img.complete && img.naturalWidth) {
      let r = ALFA.get(img); if (!r) {
        const w = img.naturalWidth, h = img.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0); const d = cx.getImageData(0, 0, w, h).data;
        let x0 = w, x1 = -1, y0 = h, y1 = -1;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] >= 31) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        r = x1 < 0 ? null : { u0: x0 / w, u1: (x1 + 1) / w, v0: 1 - (y1 + 1) / h, v1: 1 - y0 / h }; ALFA.set(img, r);
      }
      if (!r) return null; ({ u0, u1, v0, v1 } = r);
    }
    const X = u => bb.min.x + u * (bb.max.x - bb.min.x), Y = v => bb.min.y + v * (bb.max.y - bb.min.y);
    return { x0: X(u0), x1: X(u1), y0: Y(v0), y1: Y(v1) };
  }
  const pers = Object.entries(C.personagens || {}).map(([nome, P]) => {
    const g = P.grupo || P, maos = P.maos || null, seg = {}, cont = {};
    const m2d = []; g.traverse(o => { if (o.isMesh && RX2D.test(o.name)) m2d.push(o); });
    if (m2d.length) return { nome, g, maos: null, seg: {}, cabeca: null, tronco: null, d2: m2d.map(m => {
      const mm = m.name.match(/^(?:Malha_)?(Cabeca|Tronco_Perfil|Tronco|Quadril_Perfil|Quadril|Antebraco|Braco|Palma|Coxa|Canela|Pe_Perfil|Pe)(?:_(\w+))?$/) || [];
      const base = mm[1] === 'Cabeca' || /^Cabeca_/.test(m.name) ? 'cabeca' : NOME2D[mm[1]] || m.name;
      return { m, parte: base + (/^Cabeca_/.test(m.name) ? '' : LADO2D(mm[2] || '')) };
    }) };
    g.traverse(o => {
      if (!o.isMesh || (o.parent && o.parent.isMesh)) return; // pula contornos (filhos de malha)
      const gp = o.geometry && o.geometry.parameters;
      if (o.geometry.type !== 'CylinderGeometry' || !gp || gp.height !== 1 || !gp.openEnded) return;
      const k = RAIOS[`${+gp.radiusTop.toFixed(3)}/${+gp.radiusBottom.toFixed(3)}`]; if (!k) return;
      cont[k] = (cont[k] || 0) + 1; seg[k + (cont[k] === 1 ? 'E' : 'D')] = { m: o, r: Math.max(gp.radiusTop, gp.radiusBottom) };
    });
    let cabeca = null, tronco = null;
    g.traverse(o => { if (!cabeca && o.isGroup && o.parent && o.parent.isGroup && Math.abs(o.position.y - .17) < 1e-6 && Math.abs(o.position.z - .01) < 1e-6) cabeca = o; });
    if (cabeca) tronco = cabeca.parent.parent; // cabeca → cabecaPiv → tronco
    // personagem com esqueleto (GLB, bicho): P.capsulas=[[parte, ossoA, ossoB, raio]] e P.juntas={nome: Object3D}
    // (nome da junta = tipo do limite: cabeca, joelho, tornozelo, punho, cotovelo + E/D); P.escala = escala do boneco (padrão 1 = metros reais)
    if (P.capsulas || P.juntas) return { nome, g, maos, seg, cabeca: null, tronco: null, osso: { caps: P.capsulas || [], j: P.juntas || {}, esc: P.escala || 1 } };
    return { nome, g, maos, seg, cabeca, tronco };
  });
  const ehDePersonagem = new Set(); pers.forEach(p => p.g.traverse(o => ehDePersonagem.add(o)));
  const ignorar = new Set(); (C.ignorar || []).forEach(o => o && o.traverse(x => ignorar.add(x)));

  const visivel = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  const escala = g => g.getWorldScale(V()).x;
  const ponta = (m, y) => m.localToWorld(V(0, y, 0)); // y=-.5 início do osso, +.5 fim

  // cápsulas (segmento a–b + raio) em coordenadas do mundo
  function capsulas(p) {
    if (p.d2) {
      p.g.updateMatrixWorld(true); const out = [];
      for (const { m, parte } of p.d2) {
        if (!visivel(m) || (m.material.opacity !== undefined && m.material.opacity < .25)) continue;
        const R = retDesenho(m); if (!R) continue;
        const w = R.x1 - R.x0, h = R.y1 - R.y0, cx = (R.x0 + R.x1) / 2, cy = (R.y0 + R.y1) / 2, rl = Math.min(w, h) / 2 * .9;
        const a = w > h ? V(R.x0 + rl, cy, 0) : V(cx, R.y0 + rl, 0), b = w > h ? V(R.x1 - rl, cy, 0) : V(cx, R.y1 - rl, 0);
        const s = m.getWorldScale(V()); out.push({ parte, a: m.localToWorld(a), b: m.localToWorld(b), r: rl * Math.min(Math.abs(s.x), Math.abs(s.y)), d2: true });
      }
      return out;
    }
    if (p.osso) { p.g.updateMatrixWorld(true); return p.osso.caps.filter(([, a]) => visivel(a)).map(([parte, a, b, r]) => ({ parte, a: a.getWorldPosition(V()), b: (b || a).getWorldPosition(V()), r })); }
    const s = escala(p.g), out = [];
    p.g.updateMatrixWorld(true);
    for (const [k, { m, r }] of Object.entries(p.seg)) if (visivel(m)) out.push({ parte: k, a: ponta(m, -.5), b: ponta(m, .5), r: r * s });
    if (p.maos) for (const [lado, mo] of [['D', p.maos.dir], ['E', p.maos.esq]]) if (mo && visivel(mo)) { const c = mo.localToWorld(V(0, -.045, 0)); out.push({ parte: 'mao' + lado, a: c, b: c.clone(), r: .045 * s }); }
    if (p.cabeca && visivel(p.cabeca)) { const c = p.cabeca.localToWorld(V(0, 0, 0)); out.push({ parte: 'cabeca', a: c, b: c.clone(), r: .17 * s }); }
    if (p.tronco && p.cabeca && visivel(p.tronco)) { const a = p.tronco.localToWorld(V(0, .05, 0)), b = p.cabeca.parent.localToWorld(V(0, -.08, 0)); out.push({ parte: 'tronco', a, b, r: .12 * s }); }
    return out;
  }
  // articulações para a sonda de velocidade (em unidades do boneco: dividir por escala)
  function juntas(p) {
    if (p.d2) { const j = {}; for (const c of capsulas(p)) { j[c.parte + 'A'] = c.a; j[c.parte + 'B'] = c.b; } j.raiz = p.g.getWorldPosition(V()); return { j, s: escala(p.g), vis: visivel(p.g) }; }
    if (p.osso) { p.g.updateMatrixWorld(true); const j = {}; for (const [n, o] of Object.entries(p.osso.j)) j[n] = o.getWorldPosition(V()); j.raiz = p.g.getWorldPosition(V()); return { j, s: p.osso.esc, vis: visivel(p.g) }; }
    p.g.updateMatrixWorld(true); const j = {}, sg = p.seg;
    const add = (n, v) => { j[n] = v; };
    for (const L of ['E', 'D']) {
      if (sg['braco' + L]) add('cotovelo' + L, ponta(sg['braco' + L].m, .5));
      if (sg['antebraco' + L]) add('punho' + L, ponta(sg['antebraco' + L].m, .5));
      if (sg['coxa' + L]) add('joelho' + L, ponta(sg['coxa' + L].m, .5));
      if (sg['canela' + L]) add('tornozelo' + L, ponta(sg['canela' + L].m, .5));
    }
    if (p.maos) { add('maoD', p.maos.dir.localToWorld(V(0, -.045, 0))); add('maoE', p.maos.esq.localToWorld(V(0, -.045, 0))); }
    if (p.cabeca) add('cabeca', p.cabeca.localToWorld(V()));
    add('raiz', p.g.getWorldPosition(V()));
    return { j, s: escala(p.g), vis: visivel(p.g) };
  }

  // ---------- geometria do cenário ----------
  function malhasCenario() {
    const L = [];
    C.cena.traverse(o => {
      if (!o.isMesh || o.isSprite || o.isInstancedMesh || ehDePersonagem.has(o) || ignorar.has(o) || o.userData.semColisao) return;
      if (o.parent && o.parent.isMesh && o.geometry === o.parent.geometry) return; // contorno
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (!m || m.side === T.BackSide || (m.transparent && m.opacity < .25) || m.depthWrite === false && m.transparent) return;
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      L.push(o);
    });
    return L;
  }
  const DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]].map(d => V(...d).normalize());
  const FECHADAS = /^(Box|RoundedBox|Sphere|Cylinder|Capsule|Icosahedron|Dodecahedron|Torus)Geometry$/;
  const rc = new T.Raycaster(); const bx = new T.Box3();
  // distância da superfície mais próxima (negativa = ponto dentro de um sólido fechado)
  // grade de triângulos por geometria (feita uma vez): a busca do ponto mais próximo só olha as células perto
  const GRADES = new Map();
  function grade(geo) {
    let g = GRADES.get(geo.uuid); if (g) return g;
    const pos = geo.attributes.position, idx = geo.index, n = (idx ? idx.count : pos.count) / 3, bb = geo.boundingBox;
    const sz = bb.getSize(V()), cel = Math.max(.05, Math.max(sz.x, sz.y, sz.z) / Math.max(1, Math.cbrt(n) * 1.5));
    const cells = new Map(), tri = [];
    const P = i => V().fromBufferAttribute(pos, idx ? idx.getX(i) : i);
    for (let t = 0; t < n; t++) {
      const A = P(3 * t), B = P(3 * t + 1), Cc = P(3 * t + 2); tri.push([A, B, Cc]);
      const lo = A.clone().min(B).min(Cc), hi = A.clone().max(B).max(Cc);
      for (let x = Math.floor(lo.x / cel); x <= Math.floor(hi.x / cel); x++) for (let y = Math.floor(lo.y / cel); y <= Math.floor(hi.y / cel); y++) for (let z = Math.floor(lo.z / cel); z <= Math.floor(hi.z / cel); z++) {
        const k = x + ',' + y + ',' + z; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(t);
      }
    }
    g = { cel, cells, tri }; GRADES.set(geo.uuid, g); return g;
  }
  const triT = new T.Triangle(), cp = V(), inv = new T.Matrix4();
  // distância da superfície mais próxima (negativa = ponto dentro de um sólido fechado)
  function distSuperficie(p, lista, alcance) {
    let best = { d: Infinity };
    for (const o of lista) {
      bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).expandByScalar(alcance); if (!bx.containsPoint(p)) continue;
      const g = grade(o.geometry); inv.copy(o.matrixWorld).invert();
      const pl = p.clone().applyMatrix4(inv), sc = o.getWorldScale(V()), rl = alcance / Math.max(1e-6, Math.min(sc.x, sc.y, sc.z));
      const vistos = new Set();
      for (let x = Math.floor((pl.x - rl) / g.cel); x <= Math.floor((pl.x + rl) / g.cel); x++) for (let y = Math.floor((pl.y - rl) / g.cel); y <= Math.floor((pl.y + rl) / g.cel); y++) for (let z = Math.floor((pl.z - rl) / g.cel); z <= Math.floor((pl.z + rl) / g.cel); z++) {
        const c = g.cells.get(x + ',' + y + ',' + z); if (!c) continue;
        for (const t of c) { if (vistos.has(t)) continue; vistos.add(t);
          const [A, B, Cc] = g.tri[t]; triT.set(A, B, Cc); triT.closestPointToPoint(pl, cp);
          const w = cp.clone().applyMatrix4(o.matrixWorld), d = w.distanceTo(p);
          if (d < best.d && d <= alcance) { const n = triT.getNormal(V()).transformDirection(o.matrixWorld); const m = Array.isArray(o.material) ? o.material[0] : o.material;
            best = { d, obj: o, dentro: m.side === T.FrontSide && FECHADAS.test(o.geometry.type) && !(o.geometry.parameters || {}).openEnded && n.dot(p.clone().sub(w)) < 0 }; }
        }
      }
    }
    if (best.dentro) best.d = -best.d;
    return best;
  }
  const nomeObj = o => { if (!o) return '?'; for (let x = o; x; x = x.parent) if (x.name) return x.name; const g = o.geometry ? o.geometry.type.replace('Geometry', '') : 'obj'; const m = Array.isArray(o.material) ? o.material[0] : o.material; return g + (m && m.color ? '#' + m.color.getHexString() : ''); };

  // distância entre segmentos (para cápsulas)
  function distSeg(p1, q1, p2, q2) {
    const d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
    const a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r); let s, t;
    if (a < 1e-9 && e < 1e-9) return p1.distanceTo(p2);
    if (a < 1e-9) { s = 0; t = Math.min(1, Math.max(0, f / e)); }
    else { const c = d1.dot(r); if (e < 1e-9) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else { const b = d1.dot(d2), den = a * e - b * b; s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } } }
    return p1.clone().addScaledVector(d1, s).distanceTo(p2.clone().addScaledVector(d2, t));
  }
  const frust = new T.Frustum(), pm = new T.Matrix4();
  function noQuadro(p, r = 0) { const c = C.camera; c.updateMatrixWorld(true); pm.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); frust.setFromProjectionMatrix(pm); return frust.intersectsSphere(new T.Sphere(p, r + .05)); }

  // o ponto está escondido atrás de cenário (visto da câmera)?
  function oculto(q, r, lista, alvo) {
    const c = C.camera.getWorldPosition(V()), dir = q.clone().sub(c), dist = dir.length(); rc.set(c, dir.normalize()); rc.near = 0; rc.far = Math.max(0, dist - r - .3);
    const h = rc.intersectObjects(lista.filter(o => o !== alvo), false)[0]; return !!h;
  }
  // pares do próprio corpo que não podem se cruzar (mão na perna, antebraço no tronco/perna)
  const PROPRIO = [[/^mao/, /^(coxa|canela|tronco)/], [/^antebraco/, /^(coxa|canela)/], [/^mao/, /^cabeca$/]];
  const chata = v => V(v.x, v.y, 0);
  // contato declarado que libera parte 2D de chão/sólido: { quem, partes:/re/, com:'chao'|Object3D, t0, t1 }
  const liberado = (t, quem, parte, com) => (C.contatos || []).some(k => t >= k.t0 && t <= k.t1 && k.com === com && (!k.quem || k.quem === quem) && (!k.partes || k.partes.test(parte)));
  const contatoAtivo = (t, a, b) => (C.contatos || []).some(k => t >= k.t0 && t <= k.t1 && k.livre && k.livre.some(([x, y]) => (x === a && y === b) || (x === b && y === a)));

  window.__sonda = {
    personagens: pers.map(p => ({ nome: p.nome, formato: p.d2 ? '2d' : '3d', partes: p.d2 ? p.d2.length : p.osso ? p.osso.caps.length : Object.keys(p.seg).length + (p.maos ? 2 : 0) + (p.cabeca ? 2 : 0) })),
    colisoes(t, opt) {
      C.cena.updateMatrixWorld(true); const tol = opt.tol, todos = opt.todos, achados = [];
      const lista = malhasCenario(); const caps = {};
      for (const p of pers) caps[p.nome] = visivel(p.g) ? capsulas(p) : [];
      // 1) corpo x cenário: amostras ao longo de cada osso
      for (const p of pers) for (const c of caps[p.nome]) {
        const n = c.a.distanceTo(c.b) > 1e-6 ? 3 : 1;
        let pior = null;
        for (let i = 0; i < n; i++) {
          const q = n === 1 ? c.a : c.a.clone().lerp(c.b, (i + .5) / n);
          if (!todos && !noQuadro(q, c.r)) continue;
          const h = distSuperficie(q, lista, c.r + .15); if (!isFinite(h.d)) continue;
          const pen = c.r - h.d; if (pen > tol && (!pior || pen > pior.v)) pior = { v: pen, o: h.obj, dentro: h.dentro, q };
        }
        if (pior && !(C.contatos || []).some(k => t >= k.t0 && t <= k.t1 && liberaCenario(k, p.nome, c.parte, pior.o) && pior.v <= tol + (k.maxEntra ?? .03)))
          achados.push({ quem: p.nome, parte: c.parte, prob: 'atravessa ' + nomeObj(pior.o) + (oculto(pior.q, c.r, lista, pior.o) ? ' (oculto)' : ''), v: pior.v });
      }
      // 1b) 2D: corpo x chão e corpo x sólidos 2D declarados (achatado no plano da tela)
      const chaoY = C.chaoY ?? (C.chao && C.chao[0] ? (bx.setFromObject(C.chao[0]), bx.max.y) : 0);
      const sol = (C.solidos2D || []).filter(o => o && visivel(o)).map(o => ({ o, b: new T.Box3().setFromObject(o) }));
      for (const p of pers) if (p.d2) for (const c of caps[p.nome]) {
        if (!todos && !noQuadro(c.a.clone().lerp(c.b, .5), c.r)) continue;
        const pen = chaoY - (Math.min(c.a.y, c.b.y) - c.r);
        if (pen > tol && !liberado(t, p.nome, c.parte, 'chao')) achados.push({ quem: p.nome, parte: c.parte, prob: 'afunda no chão', v: pen });
        for (const { o, b } of sol) {
          let dm = Infinity; for (let k = 0; k <= 4; k++) { const q = c.a.clone().lerp(c.b, k / 4); const dx = Math.max(b.min.x - q.x, 0, q.x - b.max.x), dy = Math.max(b.min.y - q.y, 0, q.y - b.max.y); let d = Math.hypot(dx, dy); if (!dx && !dy) d = -Math.min(q.x - b.min.x, b.max.x - q.x, q.y - b.min.y, b.max.y - q.y); dm = Math.min(dm, d); }
          const pn = c.r - dm; if (pn > tol && !liberado(t, p.nome, c.parte, o)) achados.push({ quem: p.nome, parte: c.parte, prob: 'atravessa ' + nomeObj(o) + ' (2D)', v: pn });
        }
      }
      // 2) personagem x personagem e 3) próprio corpo
      for (let i = 0; i < pers.length; i++) for (let j = i; j < pers.length; j++) {
        const A = caps[pers[i].nome], B = caps[pers[j].nome], mesmo = i === j, d2 = !!(pers[i].d2 || pers[j].d2);
        if (d2 && mesmo) continue; // 2D: o próprio corpo se sobrepõe por desenho
        if (d2 && Math.abs(pers[i].g.getWorldPosition(V()).z - pers[j].g.getWorldPosition(V()).z) >= (C.zSep ?? .3)) continue; // profundidade intencional
        for (const a of A) for (const b of B) {
          if (mesmo && !PROPRIO.some(([x, y]) => (x.test(a.parte) && y.test(b.parte)))) continue;
          if (mesmo && a.parte.slice(-1) === b.parte.slice(-1) && /^antebraco/.test(a.parte) && /^mao/.test(b.parte)) continue;
          const qa = pers[i].nome + '.' + a.parte, qb = pers[j].nome + '.' + b.parte;
          if (contatoAtivo(t, qa, qb)) continue;
          const pen = a.r + b.r - (d2 ? distSeg(chata(a.a), chata(a.b), chata(b.a), chata(b.b)) : distSeg(a.a, a.b, b.a, b.b));
          if (pen > tol * (mesmo ? (/^mao/.test(a.parte) && /^tronco/.test(b.parte) ? 2 : 5) : 1)) {
            if (!todos && !noQuadro(a.a.clone().lerp(a.b, .5), a.r)) continue;
            achados.push({ quem: pers[i].nome, parte: a.parte, prob: (mesmo ? 'atravessa o próprio ' : 'atravessa ' + pers[j].nome + '.') + b.parte, v: pen });
          }
        }
      }
      // 4) medidor de contato declarado (mão que tem que encostar)
      for (const k of (C.contatos || [])) {
        if (t < k.t0 || t > k.t1 || !k.mao) continue;
        const f2 = window.__formato === '2d' || k.plano2D ? chata : (v => v);
        const pm_ = f2(k.mao.localToWorld(V(0, -.045, 0))); let d;
        if (k.alvo && k.alvo.isObject3D && k.alvoMao) d = f2(k.mao.getWorldPosition(V())).distanceTo(f2(k.alvo.getWorldPosition(V()))); // mão com mão: origem dos grupos (como window.__mao)
        else if (k.alvo && k.alvo.isObject3D) { bx.setFromObject(k.alvo); if (f2 === chata) { bx.min.z = -1e9; bx.max.z = 1e9; } d = bx.distanceToPoint(pm_); }
        else if (typeof k.alvo === 'function') d = pm_.distanceTo(f2(k.alvo(t)));
        if (d === undefined) continue;
        if (d > k.max) achados.push({ quem: k.nome || 'contato', parte: 'mao', prob: 'mão não encosta (folga)', v: d - k.max });
        if (k.min !== undefined && d < k.min) achados.push({ quem: k.nome || 'contato', parte: 'mao', prob: 'mão entra demais', v: k.min - d });
      }
      return achados;
    },
    // caixas na TELA (px de um quadro W×H, padrão 1080×1920) de cada parte visível de cada personagem (usado por checa-quadro.mjs).
    // 2D: retângulo do desenho de cada malha (as 4 quinas projetadas); 3D/esqueleto: cápsulas (pontas ± raio).
    // Retorno: [{ nome, partes:{ cabeca:{x0,y0,x1,y1}, maoD, maoE, ... }, corpo:{x0,y0,x1,y1}, prof }] (só quem está visível e na frente da câmera).
    caixas(opt = {}) {
      const W = opt.W || 1080, H = opt.H || 1920, c = C.camera; C.cena.updateMatrixWorld(true); c.updateMatrixWorld(true);
      const px = v => { const q = v.clone().project(c); return q.z > 1 || q.z < -1 ? null : [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
      const une = (bx_, x, y) => { if (!bx_) return { x0: x, y0: y, x1: x, y1: y }; bx_.x0 = Math.min(bx_.x0, x); bx_.y0 = Math.min(bx_.y0, y); bx_.x1 = Math.max(bx_.x1, x); bx_.y1 = Math.max(bx_.y1, y); return bx_; };
      const out = [];
      for (const p of pers) {
        if (!visivel(p.g)) continue; p.g.updateMatrixWorld(true);
        const partes = {}; let corpo = null;
        const poe = (parte, pts) => { for (const v of pts) { const s = px(v); if (!s) continue; partes[parte] = une(partes[parte], s[0], s[1]); corpo = une(corpo, s[0], s[1]); } };
        if (p.d2) for (const { m, parte } of p.d2) {
          if (!visivel(m) || (m.material.opacity !== undefined && m.material.opacity < .25)) continue;
          const R = retDesenho(m); if (!R) continue;
          poe(parte, [V(R.x0, R.y0, 0), V(R.x1, R.y0, 0), V(R.x0, R.y1, 0), V(R.x1, R.y1, 0)].map(v => m.localToWorld(v)));
        } else for (const k of capsulas(p)) {
          const cam = c.getWorldPosition(V()), up = V(0, 1, 0).applyQuaternion(c.quaternion), rt = V(1, 0, 0).applyQuaternion(c.quaternion);
          poe(k.parte.replace(/^cabeca.*/, 'cabeca'), [k.a, k.b].flatMap(q => [q.clone().addScaledVector(up, k.r), q.clone().addScaledVector(up, -k.r), q.clone().addScaledVector(rt, k.r), q.clone().addScaledVector(rt, -k.r)]));
          void cam;
        }
        if (corpo) out.push({ nome: p.nome, partes, corpo, prof: p.g.getWorldPosition(V()).distanceTo(c.getWorldPosition(V())) });
      }
      return out;
    },
    estado(t) {
      C.cena.updateMatrixWorld(true); const c = C.camera; c.updateMatrixWorld(true);
      const cam = { p: c.getWorldPosition(V()).toArray(), q: c.getWorldQuaternion(new T.Quaternion()).toArray(), fov: c.fov };
      const ps = {}; for (const p of pers) { const r = juntas(p); ps[p.nome] = { s: r.s, vis: r.vis, j: Object.fromEntries(Object.entries(r.j).map(([k, v]) => [k, v.toArray()])) }; }
      // objetos do cenário: filhos diretos da cena (e grupos de 1º nível) — visível no quadro, opacidade, posição
      const obs = {};
      C.cena.children.forEach((o, i) => {
        if (o.isLight || o.isCamera || ehDePersonagem.has(o) || ignorar.has(o)) return;
        const id = (o.name || o.type) + '#' + i; let vis = visivel(o), op = 1, q = false;
        if (vis) { bx.setFromObject(o); if (!bx.isEmpty()) { const sz = bx.getSize(V()).length(); if (sz < 40) q = noQuadro(bx.getCenter(V()), sz / 2); } }
        o.traverse(x => { if (x.material && !Array.isArray(x.material) && x.material.transparent) op = Math.min(op, x.material.opacity); });
        obs[id] = { vis: vis && q, liga: vis, op, p: o.getWorldPosition(V()).toArray(), s: o.getWorldScale(V()).x };
      });
      return { cam, ps, obs };
    },
  };
  // contato declarado com o cenário: { quem:'vargas', partes:/^(mao|antebraco)D/, alvoCor:'a8b0b8' | alvo:Object3D, t0, t1 }
  function liberaCenario(k, quem, parte, obj) {
    if (!obj || (k.quem && k.quem !== quem) || (k.partes && !k.partes.test(parte))) return false;
    if (k.alvoCor) { const m = Array.isArray(obj.material) ? obj.material[0] : obj.material; return !!(m && m.color && [].concat(k.alvoCor).includes(m.color.getHexString())); }
    if (!k.alvo || !k.alvo.isObject3D || k.alvoMao) return false; let dentro = false; k.alvo.traverse(x => { if (x === obj) dentro = true; }); return dentro;
  }
})();
