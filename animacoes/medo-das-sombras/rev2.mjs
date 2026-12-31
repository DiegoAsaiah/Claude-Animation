// revisao v2: procura NaN a cada 0,1 s e monta folhas com 4 momentos por trecho entre cortes
import { chromium } from 'playwright-core';
import { execSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { writeFileSync, mkdirSync, rmSync } from 'fs';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url)), out = path.join(dir, 'quadros', 'rev');
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
const nav = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
const erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && erros.push(m.text()));
await pg.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await pg.waitForFunction('window.pronto === true');
const ruins = await pg.evaluate(() => { const r = []; for (let t = 0; t < window.TEMPOS.dur; t += .1) { try { window.renderAt(t); if (/NaN|undefined/.test(document.getElementById('s').innerHTML)) r.push(+t.toFixed(1)); } catch (e) { r.push(t.toFixed(1) + ' ' + e.message); } } return r; });
console.log('quadros com NaN/erro:', ruins.length, ruins.slice(0, 30).join(' '));
const c = await pg.evaluate('window.CORTES'), dur = await pg.evaluate('window.TEMPOS.dur');
const cortes = [...new Set(c.map(x => +x.toFixed(2)))]; console.log('planos:', cortes.length, 'media', (dur / cortes.length).toFixed(2), 'maior', Math.max(...cortes.map((a, i) => (cortes[i + 1] ?? dur) - a)).toFixed(2));
let n = 0; const lista = [];
for (let i = 0; i < cortes.length; i++) {
  const a = cortes[i], b = cortes[i + 1] ?? dur;
  for (const f of [0.18, (b - a) * .35, (b - a) * .65, b - a - .18]) {
    const t = +(a + f).toFixed(2); await pg.evaluate(x => window.renderAt(x), t);
    writeFileSync(path.join(out, `f_${String(n++).padStart(4, '0')}.jpg`), await pg.screenshot({ type: 'jpeg', quality: 80 })); lista.push(t);
  }
}
writeFileSync(path.join(out, 'tempos.txt'), lista.join(' '));
execSync(`ffmpeg -v error -y -i f_%04d.jpg -vf "scale=216:384,tile=8x4:padding=4" s_%02d.png`, { cwd: out });
console.log('erros', [...new Set(erros)].slice(0, 5));
await nav.close();
