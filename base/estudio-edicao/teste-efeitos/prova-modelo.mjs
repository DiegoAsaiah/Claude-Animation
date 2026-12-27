// Prova do modelo-cena.html (27/12/2026). Na raiz do repo: node base/estudio-edicao/teste-efeitos/prova-modelo.mjs
// Abre o estudio.html com o iframe na modelo-cena.html, lista o estado dos 15, erros de console, e salva ligado×desligado (Todos) em provas/modelo-*.png.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), E = '/base/estudio-edicao/', PROV = path.join(root, E, 'provas'), P = '/prova-modelo/';
const mapa = { [P + 'index.html']: E + 'estudio.html', [P + 'cena.html']: E + 'modelo-cena.html', [P + 'efeitos.js']: E + 'efeitos.js', [P + 'texturas/ceu.js']: E + 'texturas/ceu.js' };
const tipos = { js: 'text/javascript', html: 'text/html', png: 'image/png' }, erros = [];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await b.newContext({ viewport: { width: 1500, height: 1000 } });
/* AVISO (27/12): sem 3D (WebGL/SwiftShader) a cena nunca fica pronta e a prova parecia travada. Checa antes e para com mensagem clara. */
{ const t = await ctx.newPage(); const gl = await t.evaluate(() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2') || c.getContext('webgl'); return g ? (g.getParameter(g.RENDERER) || 'ok') : null; }); await t.close();
  if (!gl) { console.error('AVISO: este navegador não tem 3D (WebGL). A prova não roda aqui.\nUse o Chromium do Playwright com SwiftShader (args --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader) ou rode numa sessão na nuvem.'); await b.close(); process.exit(2); }
  console.log('3D ok:', gl, '| carregando a cena (até ~1 min; avisa a cada 15 s)'); }
const _tic = setInterval(() => console.log('... ainda carregando'), 15000); _tic.unref();
await ctx.route('http://local/**', r => { let u = decodeURIComponent(new URL(r.request().url()).pathname); u = mapa[u] || u; const f = path.join(root, u);
  if (!fs.existsSync(f)) { console.log('404:', u); return r.fulfill({ status: 404, body: '' }); } r.fulfill({ path: f, contentType: tipos[f.split('.').pop()] || 'text/plain' }); });
const nova = async url => { const p = await ctx.newPage(); p.on('pageerror', e => erros.push('ERRO: ' + e.message)); p.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text().slice(0, 200)); }); await p.goto('http://local' + url); return p; };
const fr = p => p.frame({ url: /cena\.html/ });
const espera = p => p.waitForFunction(() => { const w = document.getElementById('cena').contentWindow; return w.pronto && w.__cena && document.getElementById('esp').hidden; }, null, { timeout: 120000 }).then(() => p.waitForTimeout(500));
const quadro = (p, t) => fr(p).evaluate(t => { window.renderAt(t); return document.querySelector('canvas').toDataURL('image/png'); }, t);
async function lado(p, a, c, saida, rot) { const r = await p.evaluate(async ([a, c, rot]) => { const im = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = s; });
  const [A, B] = await Promise.all([im(a), im(c)]), w = A.width, h = A.height, k = document.createElement('canvas'); k.width = w * 2 + 10; k.height = h + 30; const g = k.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.drawImage(A, 0, 30); g.drawImage(B, w + 10, 30); g.fillStyle = '#000'; g.font = 'bold 18px sans-serif'; g.fillText(rot[0], 8, 22); g.fillText(rot[1], w + 18, 22);
  const d = I => { const z = document.createElement('canvas'); z.width = w; z.height = h; const x = z.getContext('2d'); x.drawImage(I, 0, 0); return x.getImageData(0, 0, w, h).data; };
  const da = d(A), db = d(B); let n = 0; for (let i = 0; i < da.length; i += 4) if (da[i] !== db[i] || da[i + 1] !== db[i + 1] || da[i + 2] !== db[i + 2]) n++; return { n, png: k.toDataURL('image/png') }; }, [a, c, rot]);
  fs.writeFileSync(path.join(PROV, saida), Buffer.from(r.png.split(',')[1], 'base64')); return r.n; }
const p = await nova(P + 'index.html'); await espera(p);
const est = await fr(p).evaluate(() => ({ fx15: window.__fx15, efeitos: window.__efeitos, src: location.search }));
const painel = await p.evaluate(() => [document.getElementById('fxInfo').textContent, [...document.querySelectorAll('[data-fx]')].map(c => c.dataset.fx + '=' + c.checked).join(' ')]);
console.log('estado dos 15 (no estúdio):', JSON.stringify(est.fx15)); console.log('__efeitos:', est.efeitos, '| painel:', painel[0]); console.log('painel:', painel[1]);
const ts = [1.2, 4.5], com = []; for (const t of ts) com.push(await quadro(p, t));
// desliga "Todos" no painel (cena com efeitos próprios: recarrega com ?fx=0)
await p.evaluate(() => { const c = document.querySelector('[data-fx=fx]'); c.checked = false; c.dispatchEvent(new Event('change', { bubbles: true })); });
await p.waitForLoadState('load'); await espera(p);
console.log('desligado:', JSON.stringify(await fr(p).evaluate(() => [location.search, window.__fx15])));
for (let i = 0; i < ts.length; i++) { const sem = await quadro(p, ts[i]); console.log(`t=${ts[i]} ligado×desligado px diferentes =`, await lado(p, com[i], sem, `modelo-todos-t${ts[i]}.png`, [`15 efeitos LIGADOS t=${ts[i]}`, 'Todos DESLIGADO (painel)'])); }
await p.evaluate(() => localStorage.clear());
// motion blur de exportação: cena.html?render=1 sozinha (sem estúdio)
const q = await nova(P + 'cena.html?w=540&h=960&parado=1&render=1&mbn=12'); await q.waitForFunction('window.pronto', null, { timeout: 300000 });
const mb = await q.evaluate(() => { window.renderAt(1.2); return [window.__mbSub, document.querySelector('canvas').toDataURL('image/png')]; });
const q2 = await nova(P + 'cena.html?w=540&h=960&parado=1'); await q2.waitForFunction('window.pronto', null, { timeout: 300000 });
const sb = await q2.evaluate(() => { window.renderAt(1.2); return document.querySelector('canvas').toDataURL('image/png'); });
console.log('render=1 sub-quadros =', mb[0], '| render=1×tempo real px =', await lado(q, mb[1], sb, 'modelo-render1-mblur-t1.2.png', ['?render=1 (12 sub-quadros)', 'tempo real']));
console.log('erros de console:', erros.length ? erros : 'nenhum');
await b.close();
