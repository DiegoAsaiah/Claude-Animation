/* Montagem: planos ancorados no indice da palavra da narracao (voz/tempos.json). */
(function () {
const { Pers: P, Cen: C, Fx } = window;
const W = window.TEMPOS.palavras, DUR = window.TEMPOS.dur;
const cl = x => Math.max(0, Math.min(1, x));
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const volta = x => { x = cl(x) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
const T = i => W[i].ini;
// fala na boca: so quando o personagem e citado (indices de palavra)
const diz = (t, a, b) => W.slice(a, b + 1).some(w => t >= w.ini && t < w.fim + 0.04);
const lab = t => 0.3 + 0.7 * Math.abs(Math.sin(t * 17));
const voz = (t, a, b, quieta) => diz(t, a, b) ? { boca: 'fala', abre: lab(t) } : { boca: quieta || 'fechada' };
const COR = ['#e8505b', '#3d8bfd', '#8e5bd6', '#2fb673'];
const NASCE = [16.49, 37.94, 40.94, 44.60], ESTOURA = [68.92, 67.06, 65.78, 64.67]; // por balao 0..3
const POS = [[-70, -420], [80, -500], [-150, -580], [60, -670]];

// Tito com os baloes da hora presos na mao direita da tela
function tito(o, t, k = 1) {
  o = Object.assign({ quem: 'tito', t }, o);
  if (!o.bracoD) o.bracoD = t >= NASCE[0] && t < ESTOURA[0] ? [65, 60] : [0, 0];
  const [mx, my] = P.mao(o, 'D');
  let b = '', fx = '';
  POS.forEach(([dx, dy], i) => {
    if (t < NASCE[i]) return;
    const x = mx + dx * k, y = my + dy * k, r = 88 * k * Math.max(0.05, volta((t - NASCE[i]) / 0.45));
    if (t < ESTOURA[i]) b += C.balao(x, y, r, COR[i], t, mx, my);
    else fx += Fx.estouro(x, y, (t - ESTOURA[i]) / 0.65, COR[i], 88 * k);
  });
  return b + P.desenha(o) + fx;
}
// barbantes/baloes da mae (as mentiras dela)
function cacho(o, n, t, alto, r, k = 1) {
  const [mx, my] = P.mao(o, 'E');
  let s = '';
  for (let i = 0; i < n; i++) {
    const dx = (((i * 0.618) % 1) * 420 - 210) * k, dy = -alto - ((i % 4) * 85 + (i % 3) * 30) * k;
    s += C.balao(mx + dx, my + dy, r, ['#c9b8d8', '#f2c14e', '#e8899a', '#8fc7d8'][i % 4], t + i, mx, my);
  }
  return s;
}
const mae = o => Object.assign({ quem: 'mae', botas: true }, o);
const vasoInteiro = (x, y, s, giro) => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${s})" stroke="#231610" stroke-width="9" stroke-linejoin="round"><path d="M-10 -250 Q-60 -340 -95 -320" fill="none"/><circle cx="-100" cy="-325" r="30" fill="#e8899a"/><path d="M10 -250 Q40 -350 80 -360" fill="none"/><circle cx="85" cy="-365" r="30" fill="#ffd23f"/><path d="M-55 -260 H55 L45 -215 Q130 -160 110 -80 Q95 -10 55 0 H-55 Q-95 -10 -110 -80 Q-130 -160 -45 -215 Z" fill="#3d8fb5"/><path d="M-112 -105 Q0 -80 112 -105 L108 -72 Q0 -47 -108 -72 Z" fill="#fff4de" stroke-width="5"/></g>`;
const banco = (x, y) => `<g stroke="#231610" stroke-width="8" fill="#8a5a3a"><rect x="${x - 105}" y="${y}" width="30" height="290"/><rect x="${x + 75}" y="${y}" width="30" height="290"/><rect x="${x - 140}" y="${y - 20}" width="280" height="44" rx="12"/></g>`;
const bota1 = (x, y, giro) => `<g transform="translate(${x} ${y}) rotate(${giro})" fill="#6f7b86" stroke="#231610" stroke-width="8" stroke-linejoin="round"><path d="M-40 -130 H40 V-45 Q95 -40 95 0 H-45 Z"/><rect x="-46" y="-138" width="92" height="26" rx="8" fill="#4a535c"/></g>`;
const cabeca = o => { const [x, y] = P.cabeca(o); return { cx: x, cy: y }; };
const txt = (s, x, y, t, t0, d = 1.1) => Fx.texto(s, x, y, (t - t0) / d);

// [palavra inicial (ou segundos), funcao(t, u, ini)]
const planos = [
  [0, (t, u) => {
    const g = [['morador1', 170, 1330, .72, [132, 25], -10, -340, 'D'], ['morador2', 705, 1300, .72, [130, 25], -10, -360, 'E'], ['morador3', 825, 1360, .68, [138, 22], -30, -390, 'D']]
      .map(([quem, x, y, s, br, dx, dy, lado], i) => { const o = { quem, x, y, s, t, boca: 'sorriso', ['braco' + lado]: br }; const [mx, my] = P.mao(o, lado); return C.balao(mx + dx, my + dy, 80, COR[i], t, mx, my) + P.desenha(o); }).join('');
    const e = ease((t - 2.6) / 0.5);
    const o = { x: 440, y: 1700, s: 1.05, olhar: e > 0.5 ? [-0.9, -0.1] : [Math.sin(t * 1.6), -0.5], boca: 'sorriso', sobr: 'alta', bracoE: [62 * e, 80 * e + Math.sin(t * 7) * 6 * e], bracoD: [0, 0], inclina: Math.sin(t * 2.1) * 1.5 };
    return { c: C.fundo('praca', t) + g + tito(o, t), cam: { z: 1.02 + u * 0.13, cx: 500, cy: 1050 } };
  }],
  [10, (t, u) => {
    const tres = T(13);
    const o = { quem: 'padeiro', x: 370, y: 1680, s: 1, t, boca: t > tres ? 'o' : 'sorriso', olhos: t > tres ? 'susto' : 'alegre', bracoD: [60, 50], olhar: [0.6, -0.7] };
    const [mx, my] = P.mao(o, 'D');
    const b = [[-130, -520], [20, -670], [110, -420]].map(([dx, dy], i) => i < 2 || t > tres ? C.balao(mx + dx, my + dy, 95 * (i < 2 ? 1 : Math.max(0.05, volta((t - tres) / 0.45))), COR[i], t, mx, my) : '').join('');
    return { c: C.fundo('padaria', t) + b + P.desenha(o), cam: { z: 1.0 + u * 0.14, cx: 560, cy: 1000 }, extra: txt('PUF!', 290, 560, t, tres, 0.8) };
  }],
  [14, (t, u) => {
    const o = { quem: 'prefeito', x: 430 + u * 60, y: 1700 - ease(u) * 330 + Math.sin(t * 2.4) * 16, s: .72, t, boca: 'o', olhos: 'susto', sobr: 'triste', pernas: 'flutua', bracoD: [150, 10], bracoE: [70 + Math.sin(t * 11) * 25, 40], inclina: Math.sin(t * 2) * 7 };
    const [mx, my] = P.mao(o, 'D');
    const b = [[-190, -380], [-60, -500], [90, -520], [180, -390], [10, -340]].map(([dx, dy], i) => C.balao(mx + dx, my + dy, 92, COR[i % 4], t + i, mx, my)).join('');
    return { c: C.fundo('ceu', t) + b + P.desenha(o), cam: { z: 1.0 + u * 0.1, cx: 540, cy: 900 } };
  }],
  [20, (t, u, ini) => {
    const pulo = Math.abs(Math.sin((t - ini) * 6)) * 30;
    const o = { x: 480, y: 2080 - pulo, s: 1.8, olhos: u > 0.55 ? 'fechado' : 'alegre', boca: 'sorriso', sobr: 'alta', bracoD: [96 + Math.sin(t * 9) * 5, 55] };
    return { c: C.fundo('close_quente', t) + tito(o, t), cam: { z: 1.0 + u * 0.1, cx: 540, cy: 1000 }, extra: txt('ZERO!', 700, 420, t, ini + 0.35, 1.2) };
  }],
  [24, (t, u) => {
    const q = t > 13.02;
    const m = mae({ x: 270, y: 1620, s: .95, t, ...(t < 14 ? { boca: 'o' } : { boca: 'careta' }), sobr: q ? 'brava' : 'alta', olhos: q ? 'desconfiado' : 'susto', olhar: [1, 0.4], bracoE: q ? [55, -105] : [20, 20], bracoD: q ? [55, -105] : [80, 20] });
    const o = { x: 830, y: 1660, s: .95, boca: q ? 'careta' : 'fechada', olhar: [-1, q ? 0.6 : 0.2], sobr: 'alta', olhos: q ? 'susto' : 'normal', bracoE: [Math.sin(t * 3) * 6, 0] };
    const cai = cl((t - 12.55) / 0.47); const vaso = banco(555, 1500) + (q ? C.vaso(555, 1800, .75) : vasoInteiro(555 + cai * 40, 1480 + cai * cai * 300, .8, cai * 110));
    return { c: C.fundo('sala', t) + P.desenha(m) + tito(o, t) + vaso + Fx.impacto(555, 1730, (t - 13.02) / 0.45), cam: { z: 1.0 + u * 0.12, cx: 540, cy: 1150, tremor: q && t < 13.4 ? 14 : 0 } };
  }],
  [37, (t, u) => {
    const o = { x: 540, y: 2080, s: 1.85, boca: 'careta', olhos: 'normal', olhar: [Math.sin(t * 6) * 0.9, 0.1], sobr: 'triste', suor: true, inclina: Math.sin(t * 5) * 0.8, bracoD: [0, 0] };
    return { c: C.fundo('close_tenso', t) + tito(o, t), cam: { z: 1.02 + u * 0.22, ...cabeca({ quem: 'tito', ...o }) } };
  }],
  [39, (t, u) => {
    const nasce = t >= NASCE[0];
    const o = { x: 420, y: 1780, s: 1.35, ...voz(t, 39, 41, 'careta'), olhos: nasce ? 'susto' : 'normal', olhar: nasce ? [0.9, -0.6] : [-0.8, 0.3], sobr: 'triste', suor: true, bracoD: [70, 60], bracoE: [20, -40] };
    return { c: C.fundo('sala', t) + tito(o, t), cam: { z: 1.15 + u * 0.1, cx: 560, cy: 1050, tremor: t > NASCE[0] && t < NASCE[0] + 0.3 ? 12 : 0 }, extra: txt('PUF!', 800, 420, t, NASCE[0], 0.8) };
  }],
  [42, (t, u) => {
    const o = { x: 720, y: 1660, s: .95, boca: 'careta', olhos: 'susto', sobr: 'triste', suor: true, olhar: [-0.6, 0] };
    const m = mae({ x: 250, y: 1620, s: .9, t, boca: 'careta', sobr: 'brava', olhos: 'desconfiado', olhar: [Math.sin((t - 17) * 5), 0.4], bracoE: [55, -105], bracoD: [55, -105], inclina: Math.sin((t - 17) * 5) * 3 });
    return { c: C.fundo('sala', t) + P.desenha(m) + tito(o, t) + C.vaso(470, 1790, .75) + C.gatoRiscado(360, 470, 0.75, cl((t - T(46)) / 0.4)), cam: { z: 1.0 + u * 0.08, cx: 500, cy: 1000 } };
  }],
  [48, (t, u) => {
    const m = mae({ x: 540, y: 2350, s: 1.6, t, boca: 'fechada', sobr: 'alta', olhar: t < T(52) ? [0, 0] : [0.9, -0.8] });
    return { c: C.fundo('close_quente', t) + P.desenha(m) + C.balao(900, 480, 110, COR[0], t, 1150, 1500), cam: { z: 1.0 + u * 0.14, ...cabeca(m) } };
  }],
  [54, (t, u) => {
    return { c: C.fundo('chao_close', t) + C.vaso(540, 1450, 1.6) + Fx.circulo(540, 1300, 330, (t - T(56)) / 0.5), cam: { z: 1.0 + u * 0.15, cx: 540, cy: 1250 } };
  }],
  [58, (t, u) => {
    const m = mae({ x: 540, y: 2500, s: 1.8, t, boca: 'sorriso', sobr: 'triste', olhos: 'normal', olhar: [0, 0.5] });
    const o = { x: 230, y: 1980, s: 1.0, boca: diz(t, 64, 70) ? 'o' : 'careta', olhos: 'susto', olhar: [0.8, -0.8], sobr: 'alta' };
    if (t >= T(61)) { o.x = 150; o.y = 1760; o.s = .9; o.boca = 'careta'; }
    if (t < T(61)) return { c: C.fundo('close_quente', t) + P.desenha(m), cam: { z: 1.05 + u * 0.3, ...cabeca(m) } };
    Object.assign(m, { x: 770, y: 2150, s: 1.3 }, voz(t, 64, 70, 'sorriso'), { inclina: Math.sin(t * 2) * 2 - 3, bracoE: [25, 40] });
    return { c: C.fundo('sala', t) + cacho(m, 2, t, 1500, 80) + P.desenha(m) + tito(o, t, 0.6), cam: { z: 1.0 + ease((t - T(61)) / 4) * 0.12, cx: 540, cy: 1050 } };
  }],
  [71, (t, u, ini) => {
    const a = cl((t - ini) / (T(78) - ini));
    const m = mae({ x: 540 + a * 330, y: 1640, s: .95, t, pernas: 'anda', boca: 'fechada', sobr: 'triste', olhar: [1, 0.2] });
    const o = { x: 180, y: 1690, s: .85, boca: 'careta', olhar: [1, -0.3], sobr: 'triste' };
    return { c: C.fundo('sala', t) + cacho(m, 3, t, 1350, 80) + P.desenha(m) + tito(o, t), cam: { z: 1.0 + u * 0.06, cx: 540, cy: 1100, tremor: (t * 1.6) % 1 < 0.12 ? 7 : 0 } };
  }],
  [78, (t, u) => {
    return { c: C.fundo('chao_close', t) + C.bota(540, 1400, 1, 0) + Fx.circulo(540, 1270, 430, (t - T(79)) / 0.6), cam: { z: 1.0 + u * 0.16, cx: 540, cy: 1150, tremor: (t * 1.5) % 1 < 0.12 ? 10 : 0 } };
  }],
  [86, (t, u) => {
    const pr = { quem: 'professora', x: 260, y: 1550, s: .9, t, boca: 'careta', sobr: t > NASCE[1] ? 'brava' : 'alta', olhos: t > NASCE[1] ? 'desconfiado' : 'normal', olhar: [1, 0.2], bracoD: [20, -30] };
    const o = { x: 620, y: 1600, s: 1.0, boca: diz(t, 89, 97) && t < NASCE[1] ? 'fala' : 'sorriso', abre: lab(t), olhar: [-0.9, -0.2], sobr: 'alta', suor: true, bracoE: [40 + Math.sin(t * 8) * 25, 60] };
    return { c: C.fundo('escola', t) + P.desenha(pr) + tito(o, t, 0.8), cam: { z: 1.0 + u * 0.12, cx: 560, cy: 1100 }, extra: Fx.contador(2, 230, 450, (t - NASCE[1]) / 0.4) };
  }],
  [100, (t, u) => {
    const pa = { quem: 'padeiro', x: 250, y: 1640, s: .9, t, boca: t > NASCE[2] ? 'o' : 'fechada', olhos: t > NASCE[2] ? 'susto' : 'desconfiado', olhar: [1, 0.2], bracoE: [55, -105], bracoD: [55, -105] };
    const o = { x: 620, y: 1660, s: 1.0, boca: diz(t, 100, 106) ? 'fala' : 'careta', abre: lab(t), olhar: [-0.9, -0.2], sobr: 'alta', suor: true, bracoE: [30 + Math.sin(t * 9) * 30, 70] };
    return { c: C.fundo('padaria', t) + P.desenha(pa) + tito(o, t, 0.8), cam: { z: 1.0 + u * 0.12, cx: 580, cy: 1050 }, extra: Fx.contador(3, 230, 450, (t - NASCE[2]) / 0.4) };
  }],
  [108, (t, u) => {
    const sobe = ease((t - NASCE[3]) / 2.4);
    const am = { quem: 'amigo', x: 260, y: 1520, s: .95, t, boca: t > NASCE[3] ? 'o' : 'sorriso', olhos: t > NASCE[3] ? 'susto' : 'alegre', olhar: [1, -sobe], bracoD: t > NASCE[3] ? [110, 20] : [0, 0] };
    const o = { x: 610, y: 1520 - sobe * 330, s: .95, boca: diz(t, 108, 116) && t < NASCE[3] ? 'fala' : 'careta', abre: lab(t), olhar: [-0.6, sobe], sobr: 'triste', suor: true, pernas: sobe > 0.05 ? 'flutua' : 'parado', inclina: Math.sin(t * 4) * 5 * sobe };
    return { c: C.fundo('rua', t) + P.desenha(am) + tito(o, t, 0.8), cam: { z: 1.0 + u * 0.1, cx: 560, cy: 1000 }, extra: Fx.contador(4, 230, 450, (t - NASCE[3]) / 0.4) };
  }],
  [124, (t, u) => {
    const o = { x: 480 + Math.sin(t * 2) * 30, y: 1750 - ease(u) * 420, s: .85, boca: 'o', olhos: 'susto', sobr: 'triste', olhar: [0, 1], pernas: 'flutua', bracoE: [90 + Math.sin(t * 12) * 30, 30], inclina: Math.sin(t * 2.5) * 9 };
    return { c: C.fundo('telhados', t) + tito(o, t), cam: { z: 1.14 - u * 0.12, cx: 540, cy: 1000 } };
  }],
  [134, (t, u) => {
    const pf = { quem: 'prefeito', x: 290, y: 1250 + Math.sin(t * 2) * 25, s: .6, t, pernas: 'flutua', boca: 'sorriso', olhos: 'alegre', olhar: [1, 0.5], bracoE: [150 + Math.sin(t * 9) * 25, 20], bracoD: [150, 10], inclina: Math.sin(t * 1.7) * 6 };
    const [mx, my] = P.mao(pf, 'D');
    const b = [[-120, -250], [20, -340], [130, -240], [-50, -230], [60, -200]].map(([dx, dy], i) => C.balao(mx + dx, my + dy, 70, COR[i % 4], t + i, mx, my)).join('');
    const o = { x: 730, y: 1620 - ease(u) * 120, s: .75, boca: 'careta', olhos: 'normal', olhar: [-1, -0.5], pernas: 'flutua', sobr: 'alta', inclina: Math.sin(t * 2.2) * 7 };
    const faz = t >= T(142);
    return { c: C.fundo('ceu', t) + b + P.desenha(pf) + (faz ? '' : tito(o, t, 0.8)), cam: faz ? { z: 1.35 + (t - T(142)) * 0.05, ...cabeca(pf) } : { z: 1.0 + u * 0.08, cx: 540, cy: 950 }, extra: txt('VOLTO JÁ!', 640, 380, t, T(148), 1.3) };
  }],
  [151, (t, u) => {
    const m = mae({ x: 540, y: 1780 - u * 420, s: .5, t, pernas: 'corre', boca: 'o', sobr: 'triste', olhar: [0, -1], bracoE: [140 + Math.sin(t * 8) * 15, 20], bracoD: [140 - Math.sin(t * 8) * 15, 20] });
    const o = { x: 520 + Math.sin(t * 1.5) * 60, y: 760 - u * 120, s: .42, boca: 'o', olhos: 'susto', olhar: [0, 1], pernas: 'flutua', inclina: Math.sin(t * 3) * 10 };
    return { c: C.fundo('rua_cima', t) + cacho(m, 3, t, 420, 40, 0.4) + P.desenha(m) + tito(o, t, 0.45), cam: { z: 1.05 + u * 0.15, cx: 540, cy: 1050 } };
  }],
  [160, (t, u) => {
    const m = mae({ x: 540, y: 1650, s: 1.15, t, pernas: 'corre', boca: 'careta', sobr: 'triste', olhar: [0, -1], suor: true, bracoD: [110 + Math.sin(t * 6) * 10, 40] });
    if (t < T(161)) return { c: C.fundo('rua', t) + cacho(m, 3, t, 800, 75) + P.desenha(m), cam: { z: 1.35, ...cabeca(m) } };
    return { c: C.fundo('rua', t) + C.bota(540, 1400 - Math.abs(Math.sin(t * 4)) * 40, 1, 0), cam: { z: 1.05 + u * 0.1, cx: 540, cy: 1200, tremor: Math.abs(Math.sin(t * 4)) < 0.25 ? 14 : 0 } };
  }],
  [165, (t, u) => {
    const grita = t >= T(167) && t < W[172].fim + 0.1;
    const o = { x: 480, y: 1950, s: 1.7, boca: grita ? 'fala' : 'careta', abre: diz(t, 167, 172) ? 1 : 0.5, olhos: grita ? 'fechado' : 'susto', sobr: grita ? 'brava' : 'triste', inclina: Math.sin(t * 9) * (grita ? 2.5 : 0.6), bracoD: [80, 70], bracoE: grita ? [120, 30] : [0, 0] };
    return { c: C.fundo('ceu', t) + tito(o, t, 0.75), cam: { z: grita ? 1.2 + (t - T(167)) * 0.05 : 1.0 + u * 0.06, ...cabeca({ quem: 'tito', t, ...o }), tremor: grita ? 12 : 0 } };
  }],
  [173, (t, u) => {
    const q = ease((t - ESTOURA[3]) / 4.2);
    const o = { x: 460 + Math.sin(t * 5) * 25, y: 1250 + q * 500, s: .85, boca: 'o', olhos: 'susto', sobr: 'alta', pernas: 'flutua', bracoE: [130 + Math.sin(t * 14) * 30, 20], inclina: Math.sin(t * 6) * 12 };
    return { c: C.fundo('telhados', t) + tito(o, t, 0.75), cam: { z: 1.0 + u * 0.06, cx: 540, cy: 1000, tremor: ESTOURA.some(e => t > e && t < e + 0.25) ? 16 : 0 }, extra: txt('POC!', 300, 450, t, ESTOURA[3], 0.7) + txt('POC!', 760, 550, t, ESTOURA[2], 0.7) + txt('POC!', 420, 380, t, ESTOURA[1], 0.7) };
  }],
  [182, (t, u, ini) => {
    const q = cl((t - ini) / (ESTOURA[0] - ini)), caiu = t >= ESTOURA[0];
    const fecha = ease((t - ESTOURA[0] + 0.25) / 0.25);
    const m = mae({ x: 500, y: 1620, s: 1.05, t, boca: caiu ? 'sorriso' : 'o', sobr: 'alta', olhos: caiu ? 'fechado' : 'susto', olhar: [0.4, -1 + fecha * 1.5], bracoE: [70 - 30 * fecha, 30 - 150 * fecha], bracoD: [70 - 30 * fecha, 30 - 150 * fecha] });
    const o = { x: 520 + 330 * (1 - q * q * q), y: 640 + q * q * 850, s: .56, boca: caiu ? 'sorriso' : 'o', olhos: caiu ? 'fechado' : 'susto', pernas: caiu ? 'sentado' : 'flutua', inclina: caiu ? -8 : Math.sin(t * 8) * 12 };
    return { c: C.fundo('rua', t) + cacho(m, 3, t, 900, 70) + P.desenha(m) + tito(o, t, 0.8) + Fx.impacto(520, 1430, (t - ESTOURA[0]) / 0.3), cam: { z: 1.0 + u * 0.14, cx: 520, cy: 1100, tremor: caiu && t < ESTOURA[0] + 0.3 ? 18 : 0 } };
  }],
  [188, (t, u) => {
    const puxa = ease((t - 71.26) / 0.35);
    const m = mae({ x: 640, y: 2150 - 90 * puxa, s: 1.3, t, ...voz(t, 192, 197, puxa > 0 ? 'o' : 'sorriso'), sobr: puxa > 0 ? 'alta' : 'triste', olhar: [-0.6, puxa > 0 ? -0.8 : 0.6], bracoE: [60 + 80 * puxa, 60 - 45 * puxa], inclina: -5 * puxa });
    const o = { x: 230, y: 2150, s: 1.1, boca: 'careta', olhar: [0.9, -0.6], sobr: 'triste' };
    const [mx, my] = P.mao(m, 'E'), r = 120 * Math.max(0.05, volta((t - 71.26) / 0.5));
    return { c: C.fundo('sala', t) + cacho(m, 3, t, 1500, 80) + (t > 71.26 ? C.balao(330, 560 - 60 * puxa, r, '#f2c14e', t, mx, my) : '') + P.desenha(m) + tito(o, t), cam: { z: 1.02 + u * 0.08, cx: 540, cy: 950 }, extra: txt('PUF!', 760, 420, t, 71.58, 0.8) };
  }],
  [198, (t, u) => {
    const a = ease((t - 73.6) / 0.5);
    return { c: C.fundo('chao_close', t) + C.bota(540, 1400, 1, a), cam: { z: 1.0 + u * 0.16, cx: 540, cy: 1250, tremor: t > 73.78 && t < 74.2 ? 18 : 0 }, extra: txt('CRAC!', 540, 420, t, 73.78, 0.9) };
  }],
  [205, (t, u) => {
    const o = { x: 540, y: 2080, s: 1.85, boca: u > 0.5 ? 'o' : 'fechada', olhos: u > 0.5 ? 'susto' : 'normal', olhar: [0.4, u > 0.5 ? -0.9 : 0.8], sobr: 'alta' };
    return { c: C.fundo('close_tenso', t) + tito(o, t), cam: { z: 1.05 + u * 0.3, ...cabeca({ quem: 'tito', t, ...o }) } };
  }],
  [208, (t, u, ini) => {
    const sem = t >= T(215);
    const m = mae({ x: 540, y: 1700 - (sem ? 0 : 0), s: .62, t, boca: 'sorriso', sobr: 'triste', olhar: [0, -1] });
    const sobe = ease((t - ini) / 2);
    return { c: C.fundo('rua', t) + cacho(m, 11, t, 620, 82, 1.9) + P.desenha(m), cam: { z: 1.45 - sobe * 0.45, cx: 540, cy: 1250 - sobe * 350 }, extra: Fx.tom('#2b2250', 0.12 * ease((t - T(215)) / 0.6)) };
  }],
  [221, (t, u) => {
    const o = { x: 330, y: 1900, s: 1.35, ...voz(t, 223, 227, 'careta'), olhar: [0.9, -0.6], sobr: 'triste', bracoD: [20, -30] };
    const m = mae({ x: 800, y: 1900, s: 1.05, t, boca: 'fechada', sobr: 'triste', olhar: [-0.8, 0.6] });
    return { c: C.fundo('sala', t) + cacho(m, 11, t, 1300, 75) + P.desenha(m) + tito(o, t), cam: { z: 1.02 + u * 0.14, cx: 520, cy: 1250 } };
  }],
  [228, (t, u) => {
    const m = mae({ x: 540, y: 2500, s: 1.8, t, ...voz(t, 233, 241, 'triste'), sobr: 'triste', olhos: t > T(231) && t < T(233) ? 'fechado' : 'normal', olhar: [Math.sin(t) * 0.2, t < T(233) ? 0.9 : 0.1], inclina: -2 * ease((t - T(233)) / 1) });
    return { c: C.fundo(t < T(233) ? 'close_tenso' : 'close_quente', t) + P.desenha(m), cam: { z: 1.05 + u * 0.32, ...cabeca(m) }, extra: Fx.tom('#2b2250', t < T(233) ? 0.16 : 0.06) };
  }],
  [237, (t, u) => {
    const semBota = t > 88.62, junto = ease((t - 88.55) / 0.35);
    const m = mae({ x: 640, y: 1640, s: 1.0, t, botas: !semBota, ...voz(t, 237, 241, 'sorriso'), sobr: 'alta', olhos: semBota ? 'fechado' : 'alegre', bracoE: [60 - 10 * junto, 40 - 110 * junto], inclina: -5 * junto });
    const o = { x: 260 + 170 * junto, y: 1660, s: .95, boca: 'sorriso', olhos: semBota ? 'fechado' : 'alegre', inclina: 9 * junto, bracoD: [75 * junto, 20 * junto] };
    const [mx, my] = P.mao(m, 'E');
    const SOLTA = [87.5, 87.85, 88.18, 88.38];
    let fios = '';
    for (let i = 0; i < 11; i++) {
      const rel = SOLTA[i % 4], voa = Math.max(0, t - rel);
      const x = mx - 260 + ((i * 0.618) % 1) * 560 + voa * (i % 2 ? 90 : -90), y = my - 520 - (i % 4) * 85 - voa * 700;
      fios += C.balao(x, y, 72, ['#c9b8d8', '#f2c14e', '#e8899a', '#8fc7d8'][i % 4], t + i, voa ? x + 30 : mx, voa ? y + 260 : my);
    }
    const estalos = SOLTA.map((q, i) => Fx.arrebenta(mx - 60 + i * 40, my - 110 - (i % 2) * 60, (t - q) / 0.45)).join('');
    const botas = semBota ? bota1(800 + 60 * cl((t - 88.62) / 0.25), 1680, 18 * junto) + bota1(900 + 70 * cl((t - 88.62) / 0.25), 1700, 75 * junto) : '';
    return { c: C.fundo('sala', t) + fios + botas + P.desenha(m) + tito(o, t) + estalos + Fx.coracao(540, 640, (t - 88.75) / 1.0), cam: { z: 1.02 + u * 0.08, cx: 540, cy: 1100 }, extra: txt('TAC!', 850, 330, t, 87.5, 0.6) };
  }],
  [89.5, (t, u) => {
    const prog = 0.25 * ease((t - 89.78) / 0.4) + 0.35 * ease((t - 90.57) / 0.4) + 0.4 * ease((t - 91.57) / 0.4);
    const m = mae({ x: 780, y: 1250, s: .9, t, botas: false, boca: 'sorriso', olhar: [-0.7, 0.9], bracoE: [40, -40 + Math.sin(t * 6) * 15] });
    const o = { x: 290, y: 1070, s: .95, boca: 'sorriso', olhar: [0.7, 0.9], bracoD: [40, -40 - Math.sin(t * 6) * 15] };
    const mesa = '<defs><clipPath id="atras"><rect x="-200" y="-200" width="1480" height="1000"/></clipPath></defs>';
    return { c: C.fundo('mesa', t) + mesa + '<g clip-path="url(#atras)">' + P.desenha(m) + tito(o, t) + '</g>' + C.vasoColado(540, 1320, 1.3, prog), cam: { z: 1.0 + u * 0.14, cx: 540, cy: 1000 } };
  }],
  [251, (t, u) => {
    if (t < T(253)) return { c: C.fundo('mesa', t) + C.vasoColado(540, 1320, 1.3, 1) + Fx.circulo(560, 1100, 300, (t - T(252)) / 0.5), cam: { z: 1.1 + u * 0.3, cx: 540, cy: 1100 } };
    const m = mae({ x: 640, y: 2150, s: 1.3, t, botas: false, boca: diz(t, 253, 257) ? 'fala' : 'sorriso', abre: lab(t), olhos: 'alegre', sobr: 'alta', inclina: Math.sin(t * 9) * 2.5 });
    const o = { x: 250, y: 2150, s: 1.15, boca: 'sorriso', olhos: 'alegre', inclina: Math.sin(t * 9 + 1) * 3, bracoD: [20, 0], bracoE: t >= T(258) ? [95, 75] : [0, 0] };
    return { c: C.fundo('sala', t) + P.desenha(m) + tito(o, t), cam: { z: 1.0 + u * 0.12, cx: 500, cy: 1100 } };
  }],
  [260, (t, u) => {
    const pula = ease((t - T(264)) / 0.45);
    const miau = t > 98.96 && t < 99.6;
    return { c: C.fundo('janela', t) + (t > T(264) ? C.gato(540 + (1 - pula) * 620, 1250 - Math.sin(pula * Math.PI) * 120, 1, t, miau) : ''), cam: { z: 1.0 + u * 0.18, cx: 540, cy: 1050 }, extra: txt('MIAU!', 780, 520, t, 98.96, 0.8) };
  }],
  [269, (t, u) => {
    const [ax, ay] = C.rabo(540, 1250, 1, t), r = 110 * Math.max(0.05, volta((t - 99.7) / 0.45));
    return { c: C.fundo('janela', t) + C.gato(540, 1250, 1, t, false) + (t > 99.7 ? C.balao(ax + 90, ay - 430, r, COR[0], t, ax, ay) : ''), cam: { z: 1.12 - u * 0.08, cx: 600, cy: 950 }, extra: txt('PUF!', 280, 450, t, 99.7, 0.8) };
  }],
  [275, (t, u) => {
    const miau = t > 103.74;
    const [ax, ay] = C.rabo(690, 1250, 0.85, t);
    const o = { x: 300, y: 1950, s: 1.3, boca: miau ? 'sorriso' : 'careta', olhos: 'desconfiado', sobr: miau ? 'alta' : 'brava', olhar: miau ? [0, 0] : [0.9, -0.1], bracoE: t > T(280) ? [30, 120] : [0, 0], bracoD: [0, 0] };
    return { c: C.fundo('janela', t) + C.gato(690, 1250, 0.85, t, miau) + C.balao(ax + 10, ay - 420, 90, COR[0], t, ax, ay) + tito(o, t), cam: { z: 1.0 + u * 0.1, cx: 540, cy: 1100 }, extra: txt('MIAU!', 760, 480, t, 103.74, 1) };
  }],
];
const inicio = planos.map(p => p[0] === 0 ? 0 : Number.isInteger(p[0]) ? Math.max(0, T(p[0]) - 0.08) : p[0]);
const comWhip = new Set([10, 14, 24, 42, 71, 86, 100, 108, 124, 151, 182, 89.5, 260]);
window.PLANOS = inicio;
window.renderAt = function (t) {
  let i = 0; while (i + 1 < planos.length && t >= inicio[i + 1]) i++;
  const fim = i + 1 < planos.length ? inicio[i + 1] : DUR;
  const r = planos[i][1](t, cl((t - inicio[i]) / (fim - inicio[i])), inicio[i]);
  let cena = Fx.camera(r.c, { tremor: 0, t, ...r.cam }) + (r.extra || '');
  for (let k = 1; k < planos.length; k++) {
    const d = t - inicio[k];
    if (comWhip.has(planos[k][0]) && Math.abs(d) < 0.11) cena = Fx.whip(cena, 1 - Math.abs(d) / 0.11, k % 2 ? 1 : -1);
  }
  document.getElementById('s').innerHTML = cena + Fx.vinheta() + Fx.legenda(t);
};
window.renderAt(0);
window.pronto = true;
})();
