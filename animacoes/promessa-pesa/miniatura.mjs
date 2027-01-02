// miniatura 1080x1920 desenhada com o motor do video
import { chromium } from 'playwright-core';
import { pathToFileURL } from 'url';
import path from 'path';
const nav = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
const pg = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
await pg.goto(pathToFileURL(path.resolve('index.html')).href);
await pg.waitForFunction('window.pronto === true');
await pg.evaluate(() => {
  const { Pers: P, Cen: C } = window, D = o => P.desenha(o);
  const o = { quem: 'tito', t: 0.4, x: 540, y: 2060, s: 2.15, segurando: true, olhos: 'susto', boca: 'careta', sobr: 'triste', olhar: [0, 0] };
  const r = 270, py = o.y - 225 * o.s;
  for (const lado of ['E', 'D']) {
    const alvo = [o.x + (lado === 'E' ? -1 : 1) * r * 0.66, py + r * 0.4];
    let dist = 1e9, m;
    for (let a = 12; a <= 70; a += 2) for (let b = -160; b <= 0; b += 2) {
      const [x, y] = P.mao({ ...o, ['braco' + lado]: [a, b] }, lado), d = (x - alvo[0]) ** 2 + (y - alvo[1]) ** 2;
      if (d < dist) { dist = d; m = [a, b]; }
    }
    o['braco' + lado] = m;
  }
  let linhas = '';
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2, abre = 0.012 + (i % 3) * 0.008, p = (ang, raio) => `${540 + Math.cos(ang) * raio} ${1050 + Math.sin(ang) * raio}`;
    linhas += `<path d="M${p(a, 640 + (i * 97) % 220)}L${p(a - abre, 1500)}L${p(a + abre, 1500)}Z" fill="#fff" opacity="${0.35 + (i % 2) * 0.25}"/>`;
  }
  const texto = (s, y, tam, cor, giro) => `<text transform="translate(540 ${y}) rotate(${giro})" text-anchor="middle" font-family="Arial Black" font-weight="900" font-size="${tam}" fill="${cor}" stroke="#14090a" stroke-width="30" stroke-linejoin="round" paint-order="stroke" textLength="940" lengthAdjust="spacingAndGlyphs">${s}</text>`;
  document.getElementById('s').innerHTML = `<defs>
    <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b1d6e"/><stop offset=".45" stop-color="#e2495b"/><stop offset=".75" stop-color="#ffb23e"/><stop offset="1" stop-color="#6a2c1c"/></linearGradient>
    <radialGradient id="sol" cx="540" cy="900" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset=".55" stop-color="#ffb23e" stop-opacity="0"/><stop offset="1" stop-color="#1a0720" stop-opacity=".75"/></radialGradient></defs>
    <g transform="translate(-270 -330) scale(1.5)">${C.fundo('rua_pedra', 0.4)}</g>
    <rect width="1080" height="1920" fill="url(#ceu)" style="mix-blend-mode:multiply" opacity=".8"/><rect width="1080" height="1920" fill="url(#sol)"/>${linhas}
    ${C.rachadura(540, 1830, 1060, 1)}
    ${D({ ...o, semBracos: true })}${C.pedra(540, py, r, -4)}${D({ ...o, soBracos: true })}
    ${texto('PROMESSA', 330, 180, '#FFD60A', -3)}${texto('VIROU PEDRA!', 500, 150, '#FFFFFF', -3)}`;
});
await pg.screenshot({ path: 'miniatura/miniatura.jpg', type: 'jpeg', quality: 92 });
await nav.close();
