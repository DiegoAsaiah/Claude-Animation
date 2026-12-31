// uso: node captura.mjs            -> video medo-das-sombras.mp4 (30 fps, com som/mix.wav)
//      node captura.mjs 1.5 3 7    -> quadros avulsos em quadros/q_<t>.png
import { chromium } from 'playwright-core';
import { spawn } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';
import { writeFileSync, existsSync } from 'fs';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const nav = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
const erros = [];
pg.on('pageerror', e => erros.push(e.message));
pg.on('console', m => m.type() === 'error' && erros.push(m.text()));
await pg.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await pg.waitForFunction('window.pronto === true', null, { timeout: 20000 });
const tempos = process.argv.slice(2).map(Number);
const foto = async (t, tipo) => { await pg.evaluate(x => window.renderAt(x), t); return pg.screenshot({ type: tipo, ...(tipo === 'jpeg' ? { quality: 94 } : {}) }); };
if (tempos.length) {
  for (const t of tempos) writeFileSync(path.join(dir, 'quadros', `q_${t}.png`), await foto(t, 'png'));
} else {
  const dur = await pg.evaluate('window.TEMPOS.dur');
  const mix = path.join(dir, 'som', 'mix.wav');
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', ...(existsSync(mix) ? ['-i', mix, '-c:a', 'aac', '-b:a', '192k'] : []),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-shortest', path.join(dir, 'medo-das-sombras.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < Math.round(dur * 30); i++) {
    if (!ff.stdin.write(await foto(i / 30, 'jpeg'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}
if (erros.length) console.log('ERROS:', [...new Set(erros)].slice(0, 5));
await nav.close();
