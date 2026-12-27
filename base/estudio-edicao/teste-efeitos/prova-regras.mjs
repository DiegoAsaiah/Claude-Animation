// Prova do painel "Regras" do estúdio (27/12/2026). Na raiz: node base/estudio-edicao/teste-efeitos/prova-regras.mjs [modelo|abracos ...]
// Abre o estudio.html com a cena, espera as regras terminarem, imprime os itens e salva o painel (540 px) em provas/regras-<nome>.png.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), E = '/base/estudio-edicao/';
const CENAS = { modelo: E + 'modelo-cena.html', abracos: '/shorts/abracos/cena.html' }, quais = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CENAS);
const tipos = { js: 'text/javascript', html: 'text/html', md: 'text/markdown', mp3: 'audio/mpeg', json: 'application/json' };
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const nome of quais) {
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1000 } }), P = '/prova-regras/', pasta = path.dirname(CENAS[nome]) + '/';
  const mapa = { [P + 'index.html']: E + 'estudio.html', [P + 'cena.html']: CENAS[nome], [P + 'efeitos.js']: E + 'efeitos.js', [P + 'texturas/ceu.js']: E + 'texturas/ceu.js', [P + 'regras-resumo.md']: E + 'regras-resumo.md' };
  await ctx.route('http://local/**', r => { let u = decodeURIComponent(new URL(r.request().url()).pathname); u = mapa[u] || (u.startsWith(P) ? pasta + u.slice(P.length) : u); const f = path.join(root, u);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ path: f, contentType: tipos[f.split('.').pop()] || 'text/plain' }); });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERRO:', e.message)); await p.goto('http://local' + P + 'index.html');
  const t0 = Date.now(); await p.waitForFunction(() => window.__regras && window.__regras.itens.length >= 6 && !window.__regras.rodando, null, { timeout: 900000, polling: 1000 });
  const r = await p.evaluate(() => ({ itens: window.__regras.itens.map(i => i.st + ' | ' + i.nome + ' | ' + i.txt), aviso: document.getElementById('rgAviso').textContent, exp: document.getElementById('rgExp').disabled }));
  console.log(`== ${nome} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n` + r.itens.join('\n') + `\naviso: ${r.aviso}\nrender final bloqueado: ${r.exp}`);
  await p.evaluate(() => { const s = document.querySelector('section.card'); s.style.width = '540px'; document.querySelector('#rgBox details').open = true; document.getElementById('rgBox').scrollIntoView(); });
  const caixa = await p.evaluate(() => { const a = document.getElementById('rgAviso').getBoundingClientRect(), c = document.getElementById('rgBox').getBoundingClientRect(); return { a, c }; });
  await p.setViewportSize({ width: 1500, height: Math.max(1000, Math.ceil(caixa.c.bottom) + 20) });
  const k = await p.evaluate(() => { document.getElementById('rgBox').scrollIntoView(); const c = document.getElementById('rgBox').getBoundingClientRect(); return { x: c.x, y: c.y, width: 540, height: c.height }; });
  await p.locator('#rgBox').screenshot({ path: path.join(root, E, 'teste-efeitos/provas/regras-' + nome + '.png') });
  if (r.aviso) await p.locator('#rgAviso').screenshot({ path: path.join(root, E, 'teste-efeitos/provas/regras-' + nome + '-aviso.png') });
  await ctx.close();
}
await b.close();
