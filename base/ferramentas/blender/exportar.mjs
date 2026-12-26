// EXPORTAR PARA O BLENDER: gera um .glb com a cena inteira, o personagem como articulações com nome em PT, a animação original gravada
// (keyframes por quadro), câmeras de cada plano e os cortes/rosto em "extras".
// Uso (na raiz do repo, com base/node_modules disponível): node base/ferramentas/blender/exportar.mjs shorts/sono/cena.html shorts/sono/blender/sono.glb [fps=30]
// Lê da página: window.__cena (cena, personagens.tito), window.dbg (estado, C = planos, PL = lista de cortes), window.DUR.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const req = createRequire(path.resolve('base/package.json')); const { chromium } = req('playwright');
const [, , pagina, saida, fpsA] = process.argv; const FPS = +(fpsA || 30); const root = process.cwd();
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 270, height: 480 } }); p.on('pageerror', e => console.log('ERRO:', e.message));
p.on('console', m => { if (m.type() === 'error') console.log('pg:', m.text()); });
await p.route('http://local/**', r => { const f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
  const ext = f.split('.').pop(); r.fulfill({ path: f, contentType: ({ js: 'text/javascript', mjs: 'text/javascript', json: 'application/json', png: 'image/png', css: 'text/css', woff2: 'font/woff2' })[ext] || 'text/html' }); });
await p.goto(`http://local/${pagina}?w=270&h=480`); await p.waitForFunction('window.pronto', null, { timeout: 120000 });
const b64 = await p.evaluate(async FPS => {
  const { montaRig, ROSTO } = await import('/base/ferramentas/blender/ponte.js');
  const { GLTFExporter } = await import('/base/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
  const api = window.__cena, THREE = api.THREE, cena = api.cena, tito = api.personagens.tito, D = window.dbg, DUR = window.DUR;
  const rig = montaRig(THREE, cena, tito); const N = Math.round(DUR * FPS) + 1;
  api.renderer.render = () => {}; // amostrar sem desenhar
  // nós extras animados (olhos, pálpebras, cabelo, boca aberta, objetos sem nome que se mexem): nome gerado
  const extras = []; const doRig = new Set(rig.nos.map(n => n.vivo).filter(Boolean)); for (const n of rig.nos) for (const m of n.pecas || []) doRig.add(m);
  tito.grupo.traverse(o => { if (!doRig.has(o) && o !== tito.tronco.parent) extras.push(o); });
  const dados = rig.nos.map(() => []), dx = extras.map(() => []), vis = extras.map(() => []), rosto = Object.fromEntries(Object.keys(ROSTO).map(k => [k, []]));
  const M = () => new THREE.Matrix4(), dec = m => { const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); m.decompose(p, q, s); return [...p.toArray(), ...q.toArray(), ...s.toArray()]; };
  for (let f = 0; f < N; f++) { const t = Math.min(f / FPS, DUR); window.renderAt(t); cena.updateMatrixWorld(true);
    const W = {}; rig.nos.forEach((n, i) => { W[n.nome] = n.mundo(); const L = n.pai ? M().copy(W[n.pai]).invert().multiply(W[n.nome]) : W[n.nome]; dados[i].push(dec(L)); });
    extras.forEach((o, i) => { dx[i].push([...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()]); let v = true; for (let q = o; q; q = q.parent) if (!q.visible) { v = false; break; } vis[i].push(v); });
    const P = D.estado(t).P; for (const k in ROSTO) rosto[k].push(+(P[ROSTO[k]] || 0)); }
  // pose do quadro 0 e reorganização em hierarquia de articulações
  window.renderAt(0); cena.updateMatrixWorld(true);
  const obj = {}; const W0 = {}; rig.nos.forEach(n => W0[n.nome] = n.mundo());
  for (const n of rig.nos) { let o = n.vivo; if (!o) { o = new THREE.Group(); W0[n.nome].decompose(o.position, o.quaternion, o.scale); cena.add(o); o.updateMatrixWorld(true); }
    obj[n.nome] = o; if (!n.objeto) o.name = n.nome; }
  for (const n of rig.nos) { if (n.objeto) continue; const pai = n.pai ? obj[n.pai] : cena; pai.attach(obj[n.nome]); for (const m of n.pecas || []) obj[n.nome].attach(m); }
  const corpo = tito.tronco.parent; if (corpo && corpo.parent && corpo.children.length === 0) corpo.parent.remove(corpo);
  extras.forEach((o, i) => { if (!o.name) o.name = 'Tito_parte_' + i; });
  // limpar o que o Blender não entende: contornos (casco invertido preto), sprites (vapor)
  const tirar = []; cena.traverse(o => { if (o.isSprite) tirar.push(o); if (o.isMesh && o.parent && o.parent.isMesh && o.material && o.material.side === THREE.BackSide && o.material.type === 'MeshBasicMaterial') tirar.push(o); });
  tirar.forEach(o => o.parent.remove(o));
  // trilhas
  const tracks = [], ts = Float32Array.from({ length: N }, (_, f) => Math.min(f / FPS, DUR));
  let lim = 1e-6; const varia = (arr, a, b) => arr.some(v => v.slice(a, b).some((x, k) => Math.abs(x - arr[0][a + k]) > lim));
  const trilha = (o, arr, visA) => { if (!o.parent) return;
    if (varia(arr, 0, 3)) tracks.push(new THREE.VectorKeyframeTrack(o.uuid + '.position', ts, arr.flatMap(v => v.slice(0, 3))));
    if (varia(arr, 3, 7)) { const q = arr.map(v => v.slice(3, 7)); for (let i = 1; i < q.length; i++) if (q[i].reduce((s, x, k) => s + x * q[i - 1][k], 0) < 0) q[i] = q[i].map(x => -x);
      tracks.push(new THREE.QuaternionKeyframeTrack(o.uuid + '.quaternion', ts, q.flat())); }
    const sc = arr.map((v, i) => v.slice(7, 10).map(x => x * (visA && !visA[i] ? 1e-4 : 1)));
    if (sc.some(v => v.some((x, k) => Math.abs(x - sc[0][k]) > 1e-6))) tracks.push(new THREE.VectorKeyframeTrack(o.uuid + '.scale', ts, sc.flat())); };
  rig.nos.forEach((n, i) => trilha(obj[n.nome], dados[i]));
  lim = .01; extras.forEach((o, i) => { if (o.parent) trilha(o, dx[i], vis[i]); }); // .01: o balanço quase invisível dos fios de cabelo fica de fora (arquivo menor)
  // câmeras de cada plano (paradas) — o .py liga cada uma ao seu marcador de corte
  const asp = 9 / 16; for (const k in D.C) { const c = D.C[k], cam = new THREE.PerspectiveCamera(c.f, asp, .05, 60); cam.name = 'Camera_' + k; cam.position.copy(c.p); cam.lookAt(c.a); cena.add(cam); }
  cena.userData = { blender_ponte: 1, fps: FPS, duracao: DUR, quadros: N, cortes: D.PL, rosto, articulacoes: rig.nos.map(n => ({ nome: obj[n.nome].name, pai: n.pai, objeto: !!n.objeto })) };
  const clip = new THREE.AnimationClip('Original', DUR, tracks);
  const glb = await new GLTFExporter().parseAsync(cena, { binary: true, animations: [clip], onlyVisible: false, trs: true });
  const u8 = new Uint8Array(glb); let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s);
}, FPS);
fs.mkdirSync(path.dirname(saida), { recursive: true }); fs.writeFileSync(saida, Buffer.from(b64, 'base64'));
console.log('ok', saida, (fs.statSync(saida).size / 1e6).toFixed(1) + ' MB'); await b.close();
