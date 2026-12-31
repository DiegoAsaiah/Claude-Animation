// folhas de contato: node rev.mjs [planos...]  (4 quadros por plano, 6 planos por folha)
import { chromium } from 'playwright-core';
import { execFileSync } from 'child_process';
import { writeFileSync, mkdirSync, rmSync } from 'fs';
const nav = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
const erros = []; pg.on('pageerror', e => erros.push(e.message)); pg.on('console', m => m.type() === 'error' && erros.push(m.text()));
await pg.goto(new URL('index.html', import.meta.url).href);
await pg.waitForFunction('window.pronto === true', null, { timeout: 20000 });
const ini = await pg.evaluate('window.PLANOS'), dur = await pg.evaluate('window.TEMPOS.dur');
const quais = process.argv.length > 2 ? process.argv.slice(2).map(Number) : ini.map((_, i) => i);
rmSync('quadros', { recursive: true, force: true }); mkdirSync('quadros');
let n = 0;
for (const i of quais) {
  const a = ini[i], b = ini[i + 1] ?? dur;
  for (const f of [.15, .42, .68, .93]) {
    await pg.evaluate(x => window.renderAt(x), a + (b - a) * f);
    writeFileSync(`quadros/r_${String(n++).padStart(3, '0')}.jpg`, await pg.screenshot({ type: 'jpeg', quality: 80 }));
  }
}
await nav.close();
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', 'quadros/r_%03d.jpg', '-vf', 'scale=270:480,tile=8x3:padding=6:color=red', '-q:v', '4', 'quadros/folha_%02d.jpg']);
console.log('planos', ini.length, 'quadros', n, erros.slice(0, 5), ini.map((x, i) => i + ':' + x.toFixed(1)).join(' '));
