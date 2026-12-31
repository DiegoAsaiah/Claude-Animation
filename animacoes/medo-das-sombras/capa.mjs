// node capa.mjs -> capa.png (miniatura 1080x1920, texto na area central)
import { chromium } from 'playwright-core';
import { pathToFileURL, fileURLToPath } from 'url';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const nav = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await pg.waitForFunction('window.pronto === true');
await pg.evaluate(() => {
  window.renderAt(28.35);
  // tira a legenda do video
  const svg = document.getElementById('s');
  [...svg.querySelectorAll('g')].forEach(g => {
    const tr = g.getAttribute('transform') || '';
    if (tr.indexOf('translate(540 1520) scale') === 0) g.remove();
  });
  const d = document.createElement('div');
  d.id = 'capa';
  d.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:470px;box-sizing:border-box;text-align:center';
  d.innerHTML = '<style>' +
    '.ln{margin:0;font-family:"Arial Black","Segoe UI",Arial,sans-serif;font-weight:900;line-height:1.02;letter-spacing:-1px;' +
    '-webkit-text-stroke:0; paint-order:stroke; text-shadow:none}' +
    '.tudo{position:relative}' +
    '.ln span{display:inline-block;padding:0 8px; -webkit-text-stroke:14px #1b1230; paint-order:stroke fill; filter:drop-shadow(0 8px 0 rgba(10,6,24,.55))}' +
    '.l1{font-size:78px;color:#FFD60A;transform:rotate(-2deg)}' +
    '.l1 .emo{font-family:"Segoe UI Emoji",sans-serif;-webkit-text-stroke:0;font-size:74px;vertical-align:-6px;padding-left:2px}' +
    '.l2{font-size:94px;color:#fff;margin-top:6px}' +
    '.l3{font-size:106px;color:#fff;margin-top:2px}' +
    '.l3 em{font-style:normal;color:#FF6B5E}' +
    '</style>' +
    '<div class="tudo">' +
    '<div class="ln l1"><span>NESSE BAIRRO, <span class="emo">😱</span></span></div>' +
    '<div class="ln l2"><span>O MEDO APARECE</span></div>' +
    '<div class="ln l3"><span>COMO <em>SOMBRA</em></span></div>' +
    '</div>';
  document.body.appendChild(d);
});
await pg.screenshot({ path: path.join(dir, 'capa.png') });
await nav.close();
