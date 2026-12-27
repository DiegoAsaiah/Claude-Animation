// Prova dos efeitos do estúdio (27/12/2026). Na raiz do repo: node base/estudio-edicao/teste-efeitos/prova.mjs
// 1) cena mínima SEM efeitos aberta pelo estudio.html: efeitos ligados × desligados (provas/teste-efeitos-lado-a-lado.png)
// SO_LOBO=1 pula a parte 1 (só a prova do lobo).
// 2) lobo-orca (efeitos próprios): estúdio antigo × novo, canvas do iframe em 3 tempos, tem que dar 0 px (ANTIGO=pasta com index.html e cena.html antigos)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), PROV = path.join(root, 'base/estudio-edicao/provas'), ANT = process.env.ANTIGO;
fs.mkdirSync(PROV, { recursive: true });
const tipos = { js: 'text/javascript', html: 'text/html', jpg: 'image/jpeg', png: 'image/png', mp3: 'audio/mpeg', hdr: 'application/octet-stream', glb: 'model/gltf-binary' };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
async function abre(mapa, url) {
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } }); p.on('pageerror', e => console.log('ERRO:', e.message));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('pg:', m.text().slice(0, 200)); });
  await p.route('http://local/**', r => { let u = decodeURIComponent(new URL(r.request().url()).pathname); for (const [a, c] of mapa) if (u === a) u = c;
    const f = u.startsWith('/ABS/') ? u.slice(4) : path.join(root, u); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ path: f, contentType: tipos[f.split('.').pop()] || 'text/plain' }); });
  await p.goto('http://local' + url); return p; }
const fr = p => p.frame({ url: /cena\.html/ });
const espera = async (p, comFx) => { await p.waitForFunction(() => { const w = document.getElementById('cena').contentWindow; return w.pronto && w.__cena && document.getElementById('esp').hidden; }, null, { timeout: 300000 });
  if (comFx) await p.waitForFunction(() => !!document.getElementById('cena').contentWindow.__efeitos, null, { timeout: 120000 }); await p.waitForTimeout(500); };
const quadro = async (p, t) => fr(p).evaluate(t => { window.renderAt(t); return document.querySelector('canvas').toDataURL('image/png'); }, t);
async function compara(p, a, b2, saida, rot) { return p.evaluate(async ([a, b2, rot]) => { const im = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const [A, B] = await Promise.all([im(a), im(b2)]), w = A.width, h = A.height, c = document.createElement('canvas'); c.width = w * 2 + 10; c.height = h + 30; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(A, 0, 30); g.drawImage(B, w + 10, 30); g.fillStyle = '#000'; g.font = 'bold 18px sans-serif'; g.fillText(rot[0], 8, 22); g.fillText(rot[1], w + 18, 22);
  const d = (I) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.drawImage(I, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = d(A), db = d(B); let n = 0; for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2]) n++;
  return { n, png: c.toDataURL('image/png') }; }, [a, b2, rot]).then(r => { fs.writeFileSync(path.join(PROV, saida), Buffer.from(r.png.split(',')[1], 'base64')); return r.n; }); }
// ---- 1) cena de teste
const EST = '/base/estudio-edicao/estudio.html', T = '/base/estudio-edicao/teste-efeitos/';
const mT = [[T + 'index.html', EST], [T + 'efeitos.js', '/base/estudio-edicao/efeitos.js']];
if (!process.env.SO_LOBO) {
let p = await abre(mT, T + 'index.html'); await espera(p, true);
const tempos = [1.2, 4.5]; const com = []; for (const t of tempos) com.push(await quadro(p, t));
const info = await p.evaluate(() => [document.getElementById('fxInfo').textContent, document.getElementById('fxLista').children.length]);
console.log('painel:', info);
// desliga pelo painel (checkbox "Todos"), ao vivo
await p.evaluate(() => { const c = document.querySelector('[data-fx=fx]'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
const sem = []; for (const t of tempos) sem.push(await quadro(p, t));
// direto, sem estúdio (render puro da cena) — "sem efeitos" tem que ser igual ao render direto
const p2 = await abre([], T + 'cena.html?w=540&h=960&parado=1'); await p2.waitForFunction('window.pronto');
const dir = []; for (const t of tempos) dir.push(await p2.evaluate(t => { window.renderAt(t); return document.querySelector('canvas').toDataURL('image/png'); }, t));
for (let i = 0; i < tempos.length; i++) {
  console.log(`teste t=${tempos[i]}: com×sem px diferentes =`, await compara(p, com[i], sem[i], `teste-efeitos-t${tempos[i]}.png`, [`COM efeitos (estúdio) t=${tempos[i]}`, 'SEM efeitos (painel: Todos desligado)']));
  console.log(`teste t=${tempos[i]}: sem(estúdio)×render direto px =`, await compara(p, sem[i], dir[i], `teste-sem-x-direto-t${tempos[i]}.png`, ['SEM efeitos no estúdio', 'cena.html direto']));
}
// materiais novos: religa Todos e desliga um de cada vez (verniz, emissivo, recorte), mesmo tempo e câmera
const marca = (n, v) => p.evaluate(([n, v]) => { const c = document.querySelector(`[data-fx=${n}]`); c.checked = v; c.dispatchEvent(new Event('change', { bubbles: true })); }, [n, v]);
await marca('fx', true); const base12 = await quadro(p, 1.2);
for (const n of ['verniz', 'emissivo', 'recorte']) { await marca(n, false); const s1 = await quadro(p, 1.2); await marca(n, true);
  console.log(`material ${n}: ligado×desligado px =`, await compara(p, base12, s1, `material-${n}-ligado-x-desligado.png`, [`${n.toUpperCase()} ligado t=1.2`, `${n.toUpperCase()} desligado`])); }
await p.evaluate(() => localStorage.clear()); await p.close(); await p2.close();
}
// ---- 2) lobo: estúdio antigo × novo
if (ANT) { const L = '/shorts/lobo-orca/edicao/', ts = [3, 30, 55], q = {};
  for (const [nome, mapa] of [['antigo', [[L + 'index.html', '/ABS' + ANT + '/index-antigo.html'], [L + 'cena.html', '/ABS' + ANT + '/cena-antiga.html']]], ['novo', []]]) {
    const pp = await abre(mapa, L + 'index.html'); await espera(pp, nome === 'novo'); q[nome] = []; for (const t of ts) q[nome].push(await quadro(pp, t));
    if (nome === 'novo') console.log('lobo painel:', await pp.evaluate(() => document.getElementById('fxInfo').textContent)); await pp.close(); }
  const pc = await b.newPage(); await pc.goto('about:blank');
  for (let i = 0; i < ts.length; i++) console.log(`lobo t=${ts[i]}: antigo×novo px diferentes =`, await compara(pc, q.antigo[i], q.novo[i], `lobo-antigo-x-novo-t${ts[i]}.png`, ['estúdio ANTIGO', 'estúdio NOVO'])); }
await b.close();
