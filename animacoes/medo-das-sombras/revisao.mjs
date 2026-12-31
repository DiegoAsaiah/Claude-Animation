// REVISOR — script próprio (não sobrescreve arquivos alheios).
// uso:
//   node revisao.mjs                 -> 6 quadros/plano em quadros/rev/pXX_k.jpg (540x960) + folhas quadros/rev/folha_XX.jpg
//   node revisao.mjs full 12.3 45.6  -> quadros em resolução cheia 1080x1920 em quadros/rev/full/f_<t>.png
//   node revisao.mjs planos 3 17 42  -> só esses planos (regera folhas só com eles)
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const rev = path.join(dir, 'quadros', 'rev');
const fullDir = path.join(rev, 'full');
mkdirSync(fullDir, { recursive: true });

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const url = pathToFileURL(path.join(dir, 'index.html')).href;
const erros = [];
const ligaErros = pg => {
  pg.on('pageerror', e => erros.push('pageerror: ' + e.message));
  pg.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
};
const FRAC = [0.08, 0.25, 0.45, 0.62, 0.80, 0.94];

const args = process.argv.slice(2);
const modo = args[0] || 'folhas';

async function abrir(w, h) {
  const nav = await chromium.launch({ executablePath: EDGE });
  const pg = await nav.newPage({ viewport: { width: w, height: h } });
  ligaErros(pg);
  await pg.goto(url);
  await pg.waitForFunction('window.pronto === true', null, { timeout: 20000 });
  return { nav, pg };
}

if (modo === 'full') {
  const { nav, pg } = await abrir(1080, 1920);
  for (const a of args.slice(1)) {
    const t = Number(a);
    await pg.evaluate(x => window.renderAt(x), t);
    const buf = await pg.screenshot({ type: 'png' });
    writeFileSync(path.join(fullDir, `f_${t}.png`), buf);
    console.log('full', t);
  }
  await nav.close();
} else {
  // 1) captura
  const { nav, pg } = await abrir(540, 960);
  await pg.evaluate(() => { const s = document.getElementById('s'); s.style.width = '540px'; s.style.height = '960px'; });
  const ini = await pg.evaluate('window.PLANOS');
  const dur = await pg.evaluate('window.TEMPOS.dur');
  let quais = ini.map((_, i) => i);
  if (modo === 'planos') quais = args.slice(1).map(Number);
  const quadros = []; // {p, k, t, file}
  for (const i of quais) {
    const a = ini[i], b = i + 1 < ini.length ? ini[i + 1] : dur;
    for (let k = 0; k < FRAC.length; k++) {
      const t = Math.min(dur - 0.01, a + (b - a) * FRAC[k]);
      await pg.evaluate(x => window.renderAt(x), t);
      const file = `p${String(i).padStart(2, '0')}_${k}.jpg`;
      writeFileSync(path.join(rev, file), await pg.screenshot({ type: 'jpeg', quality: 85 }));
      quadros.push({ p: i, k, t: +t.toFixed(2), file, ini: a, fim: b });
    }
    process.stdout.write(`p${i} `);
  }
  console.log('\ncapturados', quadros.length, 'erros:', erros.length ? [...new Set(erros)].slice(0, 8) : 'nenhum');
  await nav.close();

  // 2) folhas de contato (6 colunas x 4 linhas = 4 planos por folha), montadas em HTML e fotografadas
  const nav2 = await chromium.launch({ executablePath: EDGE });
  const pg2 = await nav2.newPage({ viewport: { width: 1236, height: 800 } });
  const cw = 196, ch = 348, cap = 20, pad = 4;
  const porFolha = 4;
  for (let f = 0; f * porFolha < quais.length; f++) {
    const ps = quais.slice(f * porFolha, (f + 1) * porFolha);
    let html = `<html><body style="margin:0;background:#111;font-family:Arial;color:#eee"><div style="display:grid;grid-template-columns:repeat(6,${cw}px);gap:${pad}px;padding:${pad}px;width:max-content">`;
    for (const p of ps) {
      const qs = quadros.filter(q => q.p === p);
      html += qs.map(q => `<div style="width:${cw}px"><div style="font-size:11px;line-height:${cap}px;height:${cap}px;white-space:nowrap;overflow:hidden">P${q.p} ${q.t.toFixed(2)}s (${(q.ini).toFixed(1)}-${(q.fim).toFixed(1)})</div><img src="${pathToFileURL(path.join(rev, q.file)).href}" style="width:${cw}px;height:${ch}px;display:block"></div>`).join('');
    }
    html += '</div></body></html>';
    const tmp = path.join(rev, '_folha.html');
    writeFileSync(tmp, html);
    await pg2.goto(pathToFileURL(tmp).href);
    await pg2.waitForLoadState('load');
    const nomeFolha = modo === 'planos' ? `folha_rev_${String(f + 1).padStart(2, '0')}.jpg` : `folha_${String(f + 1).padStart(2, '0')}.jpg`;
    const buf = await pg2.screenshot({ fullPage: true, type: 'jpeg', quality: 84 });
    writeFileSync(path.join(rev, nomeFolha), buf);
    console.log('folha', nomeFolha, 'planos', ps.join(','));
  }
  await nav2.close();
}
if (erros.length) console.log('ERROS:', [...new Set(erros)].slice(0, 10));
