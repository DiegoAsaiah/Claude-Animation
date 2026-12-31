/* Montagem: planos ancorados no indice da palavra da narracao (voz/tempos.json).
   "Nesse bairro, o medo aparece como sombra" — 1080x1920, 30 fps, SVG puro. */
(function () {
const { Pers: P, Cen: C, Fx } = window;
const W = window.TEMPOS.palavras, DUR = window.TEMPOS.dur;
const cl = x => Math.max(0, Math.min(1, x));
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const volta = x => { x = cl(x) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
const T = i => W[i].ini;
const ativo = (t, a, b) => W.slice(a, b + 1).some(w => t >= w.ini && t < w.fim + 0.03);
// Narracao em 1a pessoa (Tito). As falas da Dona Neide sao 191-201 e 348-352; risada dela 342-347.
const falaTito = t => ativo(t, 0, 186) || ativo(t, 202, 347) || ativo(t, 353, 387);
const falaNeide = t => ativo(t, 191, 201) || ativo(t, 348, 352);
const lab = t => 0.3 + 0.7 * Math.abs(Math.sin(t * 17));
const bocaT = (t, quieta) => falaTito(t) ? { boca: quieta === 'medo' ? 'fala_medo' : 'fala', abre: lab(t) } : { boca: quieta || 'fechada' };
const bocaN = (t, quieta) => falaNeide(t) ? { boca: 'fala', abre: lab(t) } : { boca: quieta || 'fechada' };
function Tito(o) { o = Object.assign({ quem: 'tito' }, o); return P.desenha(Object.assign(o, bocaT(o.t, o.boca))); }
function Neide(o) { o = Object.assign({ quem: 'neide', sobr: 'alta' }, o); return P.desenha(Object.assign(o, bocaN(o.t, o.boca))); }
const cab = o => { const [x, y] = P.cabeca(Object.assign({ quem: 'tito' }, o)); return { cx: x, cy: y }; };
const cabN = o => { const [x, y] = P.cabeca(Object.assign({ quem: 'neide' }, o)); return { cx: x, cy: y }; };
const txt = (s, x, y, t, t0, d = 1.1) => Fx.texto(s, x, y, (t - t0) / d);
// sombra do medo atras de um personagem
const sombra = (o, forca, tipo, dx, dy) => (forca > 0.01) ? C.sombra(o.x + (dx || 0), o.y + (dy || -14), o.s, forca, o.t, tipo || 'monstro') : '';
// sombra redonda normal (do sol), desenhada no chao
const sombraSol = (x, y, rx, op) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.24}" fill="#141026" opacity="${op}"/>`;
// guarda-chuva simples para o Tito na chuva
function guardaChuva(x, y, s, rot, cor) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke="#231610" stroke-width="9" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="M0 0 V-250" fill="none"/><path d="M-60 -10 q10 30 20 0 q10 30 20 0 q10 30 20 0 q10 30 20 0" fill="none"/>` +
    `<path d="M-210 -245 Q-180 -390 0 -400 Q180 -390 210 -245 Q140 -290 105 -245 Q70 -295 35 -245 Q0 -290 -35 -245 Q-70 -295 -105 -245 Q-140 -290 -210 -245 Z" fill="${cor || '#e8505b'}"/></g>`;
}
// plaquinha arredondada (final A / B)
function placa(x, y, w, cor, texto, p) {
  const k = p <= 0 ? 0 : volta(p);
  if (k <= 0.01) return '';
  return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})" opacity="${cl(p * 4).toFixed(2)}">` +
    `<rect x="${-w / 2}" y="-64" width="${w}" height="128" rx="64" fill="${cor}" stroke="#231610" stroke-width="12"/>` +
    `<text x="0" y="17" font-family="Poppins,'Arial Black',Arial,sans-serif" font-size="46" font-weight="900" text-anchor="middle" fill="#fff" stroke="#231610" stroke-width="9" paint-order="stroke">${texto}</text></g>`;
}

// cenario real atras dos closes (ampliado), escuro so no fundo
const lugar = (nome, t, k = 1.6, cx = 540, cy = 1000, esc = 0) =>
  `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${C.fundo(nome, t)}</g>` +
  (esc ? `<rect x="-200" y="-200" width="1480" height="2320" fill="#0d0a22" opacity="${esc}"/>` : '');

// porta aberta por cima do fundo 'porta' (vao x 415..665, y 900..1520)
const portaAberta = ab => ab <= 0.01 ? '' : `<g opacity="${cl(ab).toFixed(2)}" stroke="#231610" stroke-width="9" stroke-linejoin="round"><rect x="415" y="900" width="250" height="620" fill="#FFE3A3"/><path d="M415 900 L340 935 L340 1550 L415 1520 Z" fill="#2E7C82"/><circle cx="362" cy="1230" r="11" fill="#F2C14E"/></g>`;

// [palavra inicial (ou segundos), funcao(t, u, ini)]
const planos = [
  // 0 — regra: todo mundo com sombra do medo
  [0, (t, u) => {
    const g = [['morador1', 165, 1330, .72, 1.05, 'monstro'], ['morador2', 710, 1300, .72, 1.25, 'monstro'], ['morador3', 850, 1360, .68, .95, 'monstro']]
      .map(([quem, x, y, s, f, tipo], i) => P.desenha({ quem, x, y, s, t, boca: 'sorriso', olhar: [Math.sin(t * 0.8 + i) * 0.3, 0], bracoD: [20 + Math.sin(t * 2 + i) * 6, 20] })).join('');
    const atras = [[165, 1330, 1.05], [710, 1300, 1.25], [850, 1360, .95]].map(([x, y, f], i) => C.sombra(x + 110, y - 10, .72, f, t + i, 'monstro')).join('');
    const o = { x: 440, y: 1720, s: 1.2, t, olhar: [Math.sin(t * 1.4) * 0.5, -0.1], sobr: 'alta', bracoE: [26 + Math.sin(t * 3) * 8, 28], bracoD: [52 + Math.sin(t * 2.4) * 10, 40], inclina: Math.sin(t * 2.1) * 1.5 };
    return { c: C.fundo('praca', t) + atras + sombra(o, 1.55, 'monstro', 138, -16) + g + Tito(o), cam: { z: 1.02 + u * 0.1, cx: 500, cy: 1050 } };
  }],
  // 10 — nao e a sombra do sol: vira sombra do medo
  [10, (t, u, ini) => {
    const vira = T(19); // "É a sombra do medo"
    const p = ease((t - vira) / 0.35);
    const o = { x: 350, y: 1720, s: 1.12, t, olhar: [0.85, 0.25], sobr: p > 0.2 ? 'alta' : 'neutra', bracoE: [15, 10], bracoD: [24, 18], inclina: 2 * p };
    const sol = sombraSol(620, 1712, 235, 0.42 * (1 - p));
    const mon = sombra(o, 1.45 * volta(p), 'monstro', 250, -20);
    return { c: C.fundo('rua', t) + sol + mon + Tito(o), cam: { z: 1.12 + u * 0.22, ...cab(o) }, extra: p > 0 && t < vira + 0.5 ? txt('!', 830, 560, t, vira, 0.9) : '' };
  }],
  // 24 — quanto maior o medo, maior ela fica
  [24, (t, u, ini) => {
    const o = { boca: 'medo', x: 520, y: 1900, s: 1.78, t, olhos: 'susto', sobr: 'triste', olhar: [Math.sin(t * 5) * 0.5, -0.2], suor: true, inclina: Math.sin(t * 3.2) * 1.2 };
    const f = 0.9 + 1.25 * ease((t - ini) / 2.6);
    return { c: lugar('rua', t, 1.6, 540, 1100, .22) + sombra(o, f, 'monstro', 170, -30) + Tito(o), cam: { z: 1.02 + u * 0.16, ...cab(o), tremor: u < 0.25 ? 5 : 0 } };
  }],
  // 31 — leiteiro e a sombra cachorro que late
  [31, (t, u, ini) => {
    const le = { quem: 'morador2', x: 470, y: 1700, s: .95, t, olhos: 'susto', sobr: 'triste', olhar: [0.85, -0.1], bracoD: [32, 22], bracoE: [18, 10], inclina: -2 };
    const o = { x: 235, y: 1660, s: .82, t, olhos: 'susto', sobr: 'alta', olhar: [0.85, -0.2], bracoE: [22, 20] };
    const late = 14.6; // primeiro latido audivel ("AU! AU!"), depois 15.2
    const lat = C.sombra(560, 1720, .92, 1.24, t, 'cachorro') + P.desenha(le) + Tito(o);
    return { c: C.fundo('rua', t) + lat, cam: { z: 1.0 + u * 0.06, cx: 520, cy: 1060, tremor: (t > late && t < late + 0.3) || (t > 15.2 && t < 15.45) ? 6 : 0 },
      extra: txt('AU! AU!', 800, 560, t, late - 0.02, 0.75) + txt('AU!', 880, 420, t, 15.18, 0.7) };
  }],
  // 42 — dona da padaria e a sombra que cobre a vitrine
  [42, (t, u, ini) => {
    const pa = T(52); // "A sombra dela cobre a vitrine inteira"
    const cre = ease((t - pa) / 0.9);
    const do_ = { quem: 'morador1', x: 300, y: 1680, s: .95, t, olhos: 'susto', sobr: 'triste', olhar: [0.9, 0.1], bracoE: [55, -105], bracoD: [30, 20] };
    const pe = { quem: 'padeiro', x: 800, y: 1650, s: .9, t, olhos: 'susto', sobr: 'alta', olhar: [-0.8, -0.2], bracoE: [40, 30] };
    const o = { x: 600, y: 1800, s: .8, t, olhos: 'susto', sobr: 'alta', olhar: [-0.6, -0.5], bracoE: [20, 20] };
    return { c: C.fundo('padaria', t) + C.sombra(140, 1672, .95, 1.3 + 0.75 * cre, t, 'monstro') + P.desenha(do_) + P.desenha(pe),
      cam: { z: 1.02 + u * 0.1, cx: 500 - 60 * cre, cy: 1020, tremor: t > pa && t < pa + 0.25 ? 5 : 0 } };
  }],
  // 59 — e tem eu, o Tito
  [59, (t, u) => {
    const o = { x: 480, y: 1900, s: 1.76, t, olhar: [Math.sin(t * 2) * 0.2, 0.05], sobr: 'alta', bracoD: [64 + Math.sin(t * 6) * 5, 52], bracoE: [22, -58] };
    return { c: lugar('praca', t) + Tito(o), cam: { z: 1.0 + u * 0.1, cx: 500, cy: 950 } };
  }],
  // 72 — de escuro, de barulho... e de ficar sozinho
  [72, (t, u, ini) => {
    const soz = T(76); // "e de ficar sozinho"
    const o = { boca: 'medo', x: 520, y: 1890, s: 1.78, t, olhos: 'susto', sobr: 'triste', olhar: [Math.sin(t * 6) * 0.7, 0.1], suor: true, inclina: Math.sin(t * 5) * 1.1, bracoE: [25 + Math.sin(t * 9) * 8, 30] };
    const f = 0.95 + 1.15 * ease((t - soz) / 0.55);
    const tre = (t > T(74) && t < T(74) + 0.35) ? 9 : 0;
    return { c: lugar('rua', t, 1.6, 540, 1100, .3) + sombra(o, f, 'monstro', 160, -30) + Tito(o), cam: { z: 1.04 + u * 0.2, ...cab(o), tremor: tre } };
  }],
  // 80 — a minha sombra e tao grande que a rua toda escurece
  [80, (t, u, ini) => {
    const anda = ease((t - ini) / 4.4), esc = ease((t - 32.12) / 0.8);
    const o = { boca: 'medo', x: 250 + anda * 330, y: 1720, s: 1.05, t, pernas: 'anda', dir: 1, olhar: [0.4, 0.1], sobr: 'triste', suor: true };
    const boca = t >= 32.12 ? sombraSol(0, 0, 0, 0) : '';
    return { c: C.fundo('rua', t) + sombra(o, 1.95, 'monstro', -150, -18) + Tito(Object.assign(o, { bocaE: undefined })) + boca,
      cam: { z: 1.0 + u * 0.1, cx: 470 + anda * 120, cy: 1020 }, extra: Fx.tom('#110d30', 0.5 * esc) };
  }],
  // 94 — todo mundo aqui tem uma sombra
  [94, (t, u) => {
    const gr = [['morador1', 240, 1420, .9, 1.0, 0], ['morador3', 525, 1470, .84, .85, 1], ['morador2', 790, 1450, .9, 1.12, 2]];
    const sombras = gr.map(([quem, x, y, s, f, i]) => C.sombra(x + 140, y - 12, s, f, t + i, 'monstro')).join('');
    const gente = gr.map(([quem, x, y, s, f, i]) => P.desenha({ quem, x, y, s, t, boca: i === 1 ? 'o' : 'sorriso', olhos: i === 1 ? 'susto' : 'normal', olhar: [Math.sin(t * 0.7 + i) * 0.4, 0], bracoD: [24 + Math.sin(t * 2 + i) * 8, 18] })).join('');
    return { c: C.fundo('praca', t) + sombras + gente, cam: { z: 1.06 + u * 0.06, cx: 520, cy: 1040 } };
  }],
  // 100 — todo mundo... menos a Dona Neide
  [100, (t, u, ini) => {
    const entra = ease((t - (T(102) - 0.15)) / 0.45);
    const ne = { x: 800 - 150 * entra, y: 1690, s: 1.0, t, pernas: entra > 0 ? 'anda' : 'parado', dir: -1, olhos: 'alegre', boca: 'sorriso', olhar: [-0.2, 0.1], bracoE: [20, 12], bracoD: [80, -120], inclina: Math.sin(t * 3) * 1.5 };
    const [mx, my] = P.mao(Object.assign({ quem: 'neide' }, ne), 'D');
    const o = { x: 230, y: 1730, s: .95, t, olhos: 'susto', sobr: 'alta', olhar: [0.9, -0.25], bracoD: [84 + Math.sin(t * 8) * 5, 16] };
    return { c: C.fundo('rua_noite', t) + sombra(o, 1.3, 'monstro', -130) + (entra > 0.02 ? Neide(ne) + C.sacola(mx - 10, my + 219, .72, t) : '') + Tito(o),
      cam: { z: 1.04 + u * 0.1, cx: 480, cy: 1040 }, extra: txt('?', 880, 480, t, T(102) + 0.3, 1.3) };
  }],
  // 106 — ela anda na rua de noite, rindo, com a sacola na mao
  [106, (t, u, ini) => {
    const anda = ease((t - ini) / 3.5);
    const ne = { x: 430 + anda * 170, y: 1760, s: 1.15, t, pernas: 'anda', dir: 1, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [0.2, 0.05], bracoE: [18 + Math.sin(t * 5) * 6, 14], bracoD: [80 + Math.sin(t * 3) * 4, -120], inclina: Math.sin(t * 2.6) * 1.8 };
    const [mx, my] = P.mao(Object.assign({ quem: 'neide' }, ne), 'D');
    return { c: C.fundo('rua_noite', t) + Neide(ne) + C.sacola(mx - 10, my + 219, .72, t),
      cam: { z: 1.14 + u * 0.12, cx: 500 + anda * 120, cy: 1080 } };
  }],
  // 118 — nao tem sombra nenhuma atras dela
  [118, (t, u) => {
    const ne = { x: 760, y: 1760, s: 1.06, t, pernas: 'anda', dir: 1, olhos: 'alegre', boca: 'sorriso', bracoE: [20, 12], bracoD: [80 + Math.sin(t * 3) * 4, -120], inclina: Math.sin(t * 2.6) * 1.5 };
    const o = { x: 190, y: 1800, s: .86, t, olhos: 'desconfiado', sobr: 'alta', olhar: [0.9, -0.2], inclina: 7, bracoE: [30, 60] };
    const [mx, my] = P.mao(Object.assign({ quem: 'neide' }, ne), 'D');
    // chao vazio atras dela: sem sombra
    return { c: C.fundo('rua_noite', t) + sombra(o, 1.3, 'monstro', -130) + Neide(ne) + C.sacola(mx - 10, my + 219, .72, t) + Tito(o), cam: { z: 1.06 + u * 0.12, cx: 560, cy: 1150 } };
  }],
  // 125 — ninguem nunca viu um medo da Dona Neide
  [125, (t, u, ini) => {
    const ne = { x: 740, y: 1970, s: 1.35, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [Math.sin(t * 2) * 0.2, 0.05], inclina: Math.sin(t * 2.2) * 2 };
    const o = { x: 260, y: 1700, s: 1.0, t, olhos: 'desconfiado', sobr: 'brava', olhar: [0.9, -0.35], bracoD: [152 + Math.sin(t * 7) * 6, -24], bracoE: [22, 12] };
    return { c: lugar('rua_noite', t, 1.4, 540, 1200) + sombra(o, 1.3, 'monstro', -130) + Tito(o) + Neide(ne), cam: { z: 1.0 + u * 0.08, cx: 520, cy: 1010 }, extra: txt('?', 880, 470, t, ini + 0.4, 1.4) };
  }],
  // 133 — eu resolvi descobrir: espiando pela janela
  [133, (t, u, ini) => {
    const o = { x: 215, y: 1650, s: 1.0, t, olhos: 'desconfiado', sobr: 'alta', olhar: [0.9, -0.15], inclina: 6, bracoD: [58 + Math.sin(t * 3) * 4, 58], bracoE: [25, 10] };
    const [mx, my] = P.mao(o, 'D');
    const ne = { x: 560, y: 1390, s: .68, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.2, 0.2], bracoD: [140 + Math.sin(t * 5) * 10, 20], inclina: Math.sin(t * 2.5) * 2 };
    const dentro = `<clipPath id="jan_clip"><rect x="240" y="330" width="600" height="920"/></clipPath><g clip-path="url(#jan_clip)">${C.fundo('sala_neide', t)}${Neide(ne)}</g>`;
    return { c: C.fundo('janela', t) + dentro + Tito(o) + C.caderninho(mx + 6, my - 46, .72, 10),
      cam: { z: 1.05 + u * 0.08, cx: 420, cy: 1080 } };
  }],
  // 142 — barata? ela pega com a mao
  [142, (t, u, ini) => {
    const pega = T(144); // "pega"
    const p = cl((t - pega) / 0.3);
    const pul = Math.sin(p * Math.PI);
    const ne = { x: 700, y: 1960, s: 1.5, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [0.15, 0.3], bracoE: [45 + 14 * pul, -160 - 8 * pul + Math.sin(t * 5) * 2], bracoD: [22, 14] };
    const [mx, my] = P.mao(Object.assign({ quem: 'neide' }, ne), 'E');
    const o = { x: 250, y: 1700, s: 1.0, t, olhos: 'susto', sobr: 'alta', olhar: [0.9, -0.1], inclina: -4, bracoD: [128 + Math.sin(t * 8) * 8, 16], bracoE: [20, 10] };
    const bar = C.barata(mx - 2, my + 2 + (1 - p) * 10, .5 - .06 * pul, t);
    return { c: lugar('sala_neide', t) + sombra(o, 1.3, 'monstro', -130) + Neide(ne) + Tito(o) + bar,
      cam: { z: 1.0 + u * 0.06, cx: 530, cy: 1020 }, extra: txt('PLOC!', 330, 520, t, pega, 0.75) };
  }],
  // 148 — trovao? ela danca na chuva
  [148, (t, u, ini) => {
    const tr = T(148);
    const ne = { x: 620, y: 1720, s: 1.14, t, pernas: 'anda', dir: Math.sin(t * 3.2) > 0 ? 1 : -1, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [0, -0.2], bracoE: [140 + Math.sin(t * 8) * 22, 20], bracoD: [130 - Math.sin(t * 8) * 22, 14], inclina: Math.sin(t * 4) * 8 };
    const o = { x: 190, y: 1800, s: .86, t, olhos: 'susto', sobr: 'triste', boca: 'careta', suor: true, olhar: [0.8, -0.3], inclina: 4, bracoD: [152 + Math.sin(t * 12) * 4, 20] };
    const [mx, my] = P.mao(o, 'D');
    const raios = Fx.raio(880, 90, 720, 900, (t - tr) / 0.5) + Fx.raio(250, 60, 330, 820, (t - tr - 1.15) / 0.5) + Fx.raio(840, 80, 700, 880, (t - tr - 1.95) / 0.45);
    const tre = (t > tr && t < tr + 0.35) || (t > tr + 1.15 && t < tr + 1.45) ? 12 : 0;
    return { c: C.fundo('rua_noite', t) + sombra(o, 1.3, 'monstro', -130) + raios + Neide(ne) + guardaChuva(mx, my - 4, .62, Math.sin(t * 9) * 4, '#e8505b') + Tito(o),
      cam: { z: 1.04 + u * 0.1, cx: 520, cy: 1020, tremor: tre }, extra: Fx.chuva(t, 0.85) };
  }],
  // 153 — escuro? quanto mais escuro, melhor
  [153, (t, u, ini) => {
    const ne = { x: 540, y: 1950, s: 1.76, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [Math.sin(t * 2) * 0.3, 0], bracoE: [118 + Math.sin(t * 3) * 6, 12], bracoD: [118 - Math.sin(t * 3) * 6, 12], inclina: Math.sin(t * 2.4) * 2.5 };
    return { c: lugar('sala_neide', t, 1.6, 540, 1000, .5) + sombraSol(540, 1950, 330, .35) + Neide(ne), cam: { z: 1.03 + u * 0.16, ...cabN(ne) },
      extra: Fx.tom('#05040f', 0.42 * ease((t - ini) / 0.5)) };
  }],
  // 158 — como e que uma pessoa nao tem medo de nada?
  [158, (t, u, ini) => {
    const o = { x: 500, y: 1900, s: 1.76, t, olhos: 'desconfiado', sobr: 'alta', olhar: [0.1, -0.8], bracoD: [150 + Math.sin(t * 7) * 6, -42], bracoE: [22, -40], inclina: Math.sin(t * 3) * 1.5 };
    return { c: lugar('porta', t, 1.45, 540, 1100) + sombra(o, 1.3, 'monstro', -130) + Tito(o), cam: { z: 1.0 + u * 0.12, cx: 500, cy: 960 }, extra: txt('?', 840, 450, t, ini + 0.8, 1.5) };
  }],
  // 168 — criei coragem, bati na porta e perguntei
  [168, (t, u, ini) => {
    const bate = T(172), abre = T(178);
    const bat = (t > bate - 0.12 && t < bate + 0.55) ? Math.max(0, Math.sin((t - bate) * 22)) : 0;
    const o = { x: 360, y: 1690, s: .96, t, olhos: 'normal', sobr: 'alta', olhar: [0.9, -0.1], bracoD: [40 + bat * 52, 20 - bat * 25], bracoE: [18, 12], inclina: 3 };
    const ab = ease((t - (abre - 0.12)) / 0.42);
    const ne = { x: 560 + (1 - ab) * 26, y: 1530, s: .96, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.7, 0.2], bracoE: [28 + Math.sin(t * 3) * 4, 20], inclina: Math.sin(t * 2.2) * 1.5 };
    return { c: C.fundo('porta', t) + portaAberta(ab) + sombra(o, 1.3, 'monstro', -130) + (ab > 0.01 ? `<g opacity="${ab.toFixed(2)}">${Neide(ne)}</g>` : '') + Tito(o),
      cam: { z: 1.02 + u * 0.08, cx: 480 + 30 * ease((t - abre) / 0.4), cy: 1080 },
      extra: txt('TOC! TOC!', 300, 560, t, bate - 0.02, 0.65) };
  }],
  // 187 — ela sorriu e disse: medo eu tenho, Tito
  [187, (t, u) => {
    const ne = { x: 760, y: 1960, s: 1.3, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.3, 0.2], inclina: Math.sin(t * 2.1) * 1.6 - 2, bracoE: [24, 16] };
    const o = { x: 270, y: 1700, s: 1.04, t, olhos: 'normal', sobr: 'alta', olhar: [0.9, -0.35], bracoD: [135 + Math.sin(t * 7) * 6, 10], bracoE: [22, 12], inclina: 3 };
    return { c: lugar('porta', t, 1.45, 540, 1100) + `<g transform="translate(540 1100) scale(1.45) translate(-540 -1100)">${portaAberta(1)}</g>` + sombra(o, 1.3, 'monstro', -130) + Neide(ne) + Tito(o), cam: { z: 1.0 + u * 0.08, cx: 520, cy: 1000 } };
  }],
  // 202 — ela me levou ate a sala; a foto em cima da lareira
  [202, (t, u, ini) => {
    const puxa = T(208); // "Em cima da lareira tinha uma foto"
    const p = ease((t - puxa) / 1.3);
    const ne = { x: 745, y: 1710, s: .95, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.8, -0.5], bracoE: [110 + Math.sin(t * 4) * 4, 10] };
    const o = { x: 350, y: 1730, s: .96, t, olhos: 'normal', sobr: 'alta', olhar: [0.8, -0.6], bracoD: [24, 16] };
    return { c: C.fundo('sala_neide', t) + C.foto(540, 892, .62, t) + sombra(o, 1.3, 'monstro', -130) + Neide(ne) + Tito(o),
      cam: { z: 1.0 + p * 0.46 + u * 0.05, cx: 540, cy: 1150 - p * 150 } };
  }],
  // 221 — na frente da foto, uma sombrinha do tamanho de um rato
  [221, (t, u, ini) => {
    const nas = T(226); // "uma sombrinha"
    const f = 0.42 * volta((t - nas) / 0.45);
    const circ = Fx.circulo(705, 995, 105, (t - T(227)) / 0.5);
    return { c: C.fundo('sala_neide', t) + C.foto(540, 892, .62, t) + C.sombra(700, 1002, .68, f, t, 'pequena') + circ,
      cam: { z: 1.9 + u * 0.14, cx: 590, cy: 930 } };
  }],
  // 239 — ai eu entendi: o medo dela era perder a gente
  [239, (t, u, ini) => {
    const o = { x: 320, y: 1900, s: 1.5, t, olhos: t > T(239) ? 'normal' : 'susto', sobr: 'triste', olhar: [0.55, 0.1], bracoE: [20, 12] };
    const ne = { x: 810, y: 1900, s: 1.34, t, olhos: 'normal', boca: 'sorriso', sobr: 'triste', olhar: [-0.85, 0.1], inclina: -2, bracoE: [24, 20] };
    return { c: lugar('sala_neide', t) + sombra(o, 1.3, 'monstro', -130) + Tito(o) + Neide(ne), cam: { z: 1.0 + u * 0.09, cx: 570, cy: 1080 } };
  }],
  // 251 — o meu medo era ficar sozinho; os dois, da mesma coisa
  [251, (t, u) => {
    const o = { x: 330, y: 1710, s: .96, t, olhos: 'normal', sobr: 'triste', olhar: [0.9, -0.1], bracoD: [22, 14] };
    const ne = { x: 750, y: 1710, s: .96, t, olhos: 'normal', boca: 'sorriso', sobr: 'triste', olhar: [-0.9, -0.1], bracoE: [22, 14], inclina: Math.sin(t * 2) * 1.2 };
    return { c: C.fundo('sala_neide', t) + C.sombra(180, 1700, .96, 1.55, t, 'monstro') + C.sombra(880, 1700, .96, .42, t, 'pequena') + C.foto(540, 892, .62, t) + Tito(o) + Neide(ne),
      cam: { z: 1.04 + u * 0.12, cx: 540, cy: 1050 } };
  }],
  // 265 — entao eu falei bem alto: eu tenho medo de ficar sozinho!
  [265, (t, u, ini) => {
    const gr = T(266); // "eu falei bem alto"
    const o = { boca: 'medo', x: 540, y: 1890, s: 1.8, t, olhos: t > gr ? 'normal' : 'normal', sobr: t > gr ? 'brava' : 'alta', olhar: [0, 0.05], suor: true, bracoE: [95 + Math.sin(t * 9) * 8, 22], bracoD: [30, 20], inclina: Math.sin(t * 8) * (t > gr ? 2.2 : 0.8) };
    return { c: lugar('sala_neide', t, 1.6, 540, 1000, .4) + sombra(o, 1.25, 'monstro', 170, -30) + Tito(o),
      cam: { z: 1.04 + u * 0.2, ...cab(o), tremor: t > gr ? 9 : 0 } };
  }],
  // 278 — na hora, a minha sombra cresceu e cobriu o bairro inteiro
  [278, (t, u, ini) => {
    const cre = ease((t - ini) / 1.9), cob = ease((t - T(285)) / 0.8);
    const o = { x: 360, y: 1720, s: .96, t, olhos: 'susto', sobr: 'alta', olhar: [0.55, -0.6], bracoE: [30, 18], bracoD: [44, 26], inclina: -3 };
    const ne = { x: 730, y: 1720, s: .96, t, olhos: 'normal', boca: 'sorriso', sobr: 'alta', olhar: [-0.8, -0.35], bracoE: [20, 14] };
    return { c: C.fundo('sala_neide', t) + C.sombra(230, 1710, .96, 1.15 + 1.35 * cre, t, 'monstro') + C.foto(540, 892, .62, t) + Tito(o) + Neide(ne),
      cam: { z: 1.02 + u * 0.14, cx: 480, cy: 1040 - cob * 60, tremor: u < 0.2 ? 8 : 0 }, extra: Fx.tom('#0d0a22', 0.5 * cob) };
  }],
  // 290 — ela me abracou
  [290, (t, u, ini) => {
    const ab = ease((t - T(301)) / 0.45); // "ela me abraçou" (112.68)
    const tx = 352 + 8 * ab, nx = 748 - 8 * ab;
    const o = { x: tx, y: 1725, s: .94, t, olhos: ab > 0.55 ? 'fechado' : 'normal', sobr: 'triste', olhar: [0.9, -0.15], inclina: 6 * ab, bracoD: [26 + 16 * ab, 16], bracoE: [22, 12] };
    const ne = { x: nx, y: 1725, s: .94, t, olhos: 'alegre', boca: 'sorriso', sobr: 'triste', olhar: [-0.9, -0.1], inclina: -6 * ab, bracoE: [26 + 29 * ab, 20 - 55 * ab], bracoD: [18, 8] };
    return { c: C.fundo('sala_neide', t) + C.sombra(250, 1715, .94, 2.0, t, 'monstro') + C.sombra(930, 1715, .94, .42, t, 'pequena') + C.foto(540, 892, .62, t) + Tito(o) + Neide(ne) + Fx.coracao(545, 760, (t - T(301)) / 1.1),
      cam: { z: 1.02 + u * 0.05, cx: 545, cy: 1080 } };
  }],
  // 304 — a sombra dela encostou na minha
  [304, (t, u, ini) => {
    const enc = ease((t - ini) / 1.1);
    const sx = 900 - 280 * enc;
    const o = { x: 440, y: 1620, s: .9, t, olhos: 'fechado', sobr: 'triste', olhar: [0.9, -0.1], inclina: 6, bracoD: [42, 16], bracoE: [22, 12] };
    const ne = { x: 800, y: 1620, s: .9, t, olhos: 'alegre', boca: 'sorriso', sobr: 'triste', olhar: [-0.9, 0], inclina: -6, bracoE: [55, -35], bracoD: [18, 8] };
    return { c: C.fundo('sala_neide', t) + C.sombra(250, 1610, .9, 1.95, t, 'monstro') + C.sombra(sx, 1610, .9, .45, t, 'pequena') + C.foto(540, 892, .62, t) + Tito(o) + Neide(ne),
      cam: { z: 1.06 + u * 0.06, cx: 525, cy: 1100 } };
  }],
  // 310 — as duas encolheram e viraram uma sombra so, do tamanho de um guarda-chuva
  [310, (t, u, ini) => {
    const enc = ease((t - 116.38) / 1.45);
    const fund = ease((t - T(314)) / 0.5); // "e viraram uma sombra so"
    const o = { x: 600, y: 1600, s: .76, t, olhos: t > T(319) ? 'normal' : 'fechado', sobr: 'triste', olhar: [0.1, 0.75], inclina: 5, bracoD: [42, 16], bracoE: [22, 12] };
    const ne = { x: 890, y: 1600, s: .76, t, olhos: 'alegre', boca: 'sorriso', sobr: 'triste', olhar: [-0.1, 0.75], inclina: -5, bracoE: [55, -35], bracoD: [18, 8] };
    const s1 = C.sombra(430, 1725, .76, 1.95 * (1 - enc), t, 'monstro');
    const s2 = C.sombra(1000, 1725, .76, .45 * (1 - enc), t, 'pequena');
    const su = C.sombra(360, 1740, .76, 0.86 * volta(fund), t, 'unida');
    return { c: C.fundo('sala_neide', t) + s1 + s2 + su + C.foto(540, 892, .62, t) + Tito(o) + Neide(ne) + Fx.coracao(700, 760, (t - 119.9) / 1.3),
      cam: { z: 0.96 + u * 0.02, cx: 550, cy: 1090 }, extra: txt('PLIM!', 420, 520, t, T(314), 0.8) };
  }],
  // 324 — mas ai o gato dela derrubou uma panela no chao. Barulho!
  [324, (t, u, ini) => {
    const cai = T(329), chao = T(334); // 123.12 / 124.90
    const pf = cl((t - cai) / (chao - cai));
    const q = pf * pf;
    const ro = 110 * q;
    const py = 1140 + q * 580;
    const px = 880 - q * 20 + (t < cai ? 6 * Math.sin(t * 9) : 0);
    const pan = C.panela(px, py, .72, ro, t);
    const gato = { x: 830, y: 1215, s: .68, t };
    const o = { x: 300, y: 1790, s: .95, t, olhos: 'susto', sobr: 'alta', olhar: [0.8, -0.2], bracoE: [30, 20] };
    const ne = { x: 510, y: 1770, s: .98, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [0.7, 0.2], bracoE: [22, 14] };
    const bat = t >= chao ? Fx.impacto(860, 1740, (t - chao) / 0.42) : '';
    return { c: C.fundo('cozinha', t) + C.gato(gato.x, gato.y, gato.s, t, t > chao) + pan + Neide(ne) + Tito(o) + bat,
      cam: { z: 1.0 + u * 0.06, cx: 520, cy: 1080, tremor: t > chao && t < chao + 0.45 ? 22 : 0 },
      extra: txt('CLANG!', 690, 560, t, chao, 0.8) };
  }],
  // 335 — a minha sombra voltou gigante num segundo
  [335, (t, u, ini) => {
    const p = ease((t - ini - 0.08) / 0.32);
    const o = { boca: 'medo', x: 430, y: 1580, s: .92, t, olhos: 'susto', sobr: 'triste', olhar: [-0.2, -0.2], inclina: -4, bracoE: [125 + Math.sin(t * 11) * 6, 10], bracoD: [30, 14] };
    const ne = { x: 640, y: 1550, s: 1.04, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.8, -0.1], bracoE: [30, -20], bracoD: [20, 14] };
    return { c: C.fundo('cozinha', t) + C.sombra(210, 1780, .95, 0.45 + 1.7 * p, t, 'monstro') + C.panela(860, 1722, .72, 110, t) + Tito(o) + Neide(ne),
      cam: { z: 1.04 + u * 0.1, cx: 500, cy: 1040, tremor: u < 0.25 ? 10 : 0 }, extra: txt('VRUUM!', 520, 430, t, ini + 0.1, 0.8) };
  }],
  // 342 — a Dona Neide so deu risada: e so o gato, Tito
  [342, (t, u, ini) => {
    const ri = t > 128.5 && t < 129.95; // risada dela
    const ne = { x: 470, y: 1630, s: 1.16, t, olhos: 'alegre', boca: ri ? 'fala' : 'sorriso', sobr: 'alta', olhar: [0.5, 0.25], inclina: Math.sin(t * 10) * (ri ? 4 : 2.4), bracoD: [64 + Math.sin(t * 9) * 8, 26], bracoE: [34, -25] };
    const o = { x: 770, y: 1670, s: .95, t, olhos: 'susto', sobr: 'triste', olhar: [-0.9, -0.2], suor: true, inclina: -4, bracoE: [70, -18] };
    const gato = { x: 330, y: 1590, s: .82, t };
    return { c: C.fundo('cozinha', t) + C.sombra(860, 1660, .95, 1.55, t, 'monstro') + C.panela(860, 1722, .72, 110, t) + C.gato(gato.x, gato.y, gato.s, t, t > T(349)) + Neide(ne) + Tito(o),
      cam: { z: 1.04 + u * 0.1, cx: 540, cy: 1020 } };
  }],
  // 353 — foi assim que eu aprendi... sombra dividida encolhe
  [353, (t, u, ini) => {
    const o = { x: 490, y: 1620, s: .86, t, olhos: 'alegre', sobr: 'alta', olhar: [0.7, -0.15], inclina: 6 + Math.sin(t * 2) * 1.2, bracoD: [42, 16], bracoE: [22, 12] };
    const ne = { x: 815, y: 1620, s: .86, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.7, -0.15], inclina: -6, bracoE: [55, -35], bracoD: [18, 8] };
    const pul = 0.80 + 0.05 * Math.sin(t * 2.4);
    return { c: C.fundo('rua_noite', t) + C.sombra(250, 1620, .86, pul, t, 'unida') + Tito(o) + Neide(ne) + Fx.coracao(650, 720, (t - T(367)) / 1.6),
      cam: { z: 0.98 + u * 0.03, cx: 530, cy: 1080 } };
  }],
  // 371 — e o seu medo: encolhe sozinho ou so encolhe com alguem?
  [371, (t, u, ini) => {
    const al = T(378); // "ou so encolhe com alguem?"
    const olha = ease((t - al) / 0.6);
    const o = { x: 370, y: 1760, s: 1.3, t, olhos: 'normal', sobr: 'alta', olhar: [0.95 * olha, -0.15 * olha], inclina: Math.sin(t * 2.2) * 1.2, bracoD: [72 + Math.sin(t * 5) * 5, 34], bracoE: [24, 16] };
    const ne = { x: 790, y: 1760, s: 1.22, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.6, 0.2], bracoE: [24, 16], inclina: -3 };
    return { c: lugar('rua_noite', t, 1.3, 540, 1200) + Tito(o) + Neide(ne), cam: { z: 1.0 + u * 0.12, cx: 500, cy: 960 } };
  }],
  // 383 — comenta ai: A ou B
  [383, (t, u, ini) => {
    const o = { x: 490, y: 1680, s: .86, t, olhos: 'alegre', sobr: 'alta', olhar: [0.1, -0.2], bracoE: [138 + Math.sin(t * 7) * 6, 20], bracoD: [42, 16], inclina: 4 + Math.sin(t * 2.4) * 1.2 };
    const ne = { x: 815, y: 1680, s: .86, t, olhos: 'alegre', boca: 'sorriso', sobr: 'alta', olhar: [-0.3, -0.2], bracoE: [55, -35], bracoD: [138 + Math.sin(t * 6) * 6, 20], inclina: -4 };
    const pA = (t - (T(385) - 0.05)) / 0.4, pB = (t - (T(385) + 0.45)) / 0.4;
    const botoes = placa(540, 340, 560, '#3d8bfd', 'A · SOZINHO', pA) + placa(540, 490, 560, '#e8505b', 'B · COM ALGUÉM', pB);
    return { c: C.fundo('rua_noite', t) + C.sombra(250, 1772, .86, 0.84 + 0.05 * Math.sin(t * 2.4), t, 'unida') + Tito(o) + Neide(ne), extra: botoes,
      cam: { z: 0.99 + u * 0.02, cx: 540, cy: 1000 } };
  }],
];

// cortes secos dentro de cada plano: [palavra] = funcao(t, u, base)
const zm = (z, cx, cy, g = .07) => (t, u, r) => ({ c: r.c, extra: r.extra, cam: { z: z + u * g, cx, cy, tremor: (r.cam && r.cam.tremor) || 0 } });
const costas = o => P.desenha(Object.assign({ quem: 'tito', vista: 'costas' }, o));
const cortes = {
  5: zm(1.35, 470, 1150),
  19: zm(1.06, 560, 1000),
  37: zm(1.25, 470, 1200),
  52: (t, u) => ({ c: C.fundo('padaria', t) + C.sombra(520, 1700, 1.25, 2.0, t, 'monstro') + P.desenha({ quem: 'morador1', x: 800, y: 1700, s: .9, t, olhos: 'susto', sobr: 'triste', olhar: [-.8, -.2], bracoE: [40, 30] }) + costas({ x: 420, y: 1800, s: 1.1, t }), cam: { z: 1.05 + u * .1, cx: 500, cy: 1100 } }),
  64: zm(1.35, 480, 1150),
  87: (t, u) => ({ c: C.fundo('rua', t) + C.sombra(640, 1710, 1.3, 2.1, t, 'monstro') + costas({ x: 430, y: 1760, s: 1.05, t, pernas: 'anda' }), cam: { z: 1.04 + u * .1, cx: 520, cy: 1100 }, extra: Fx.tom('#110d30', .4) }),
  97: (t, u) => ({ c: lugar('praca', t, 1.3, 540, 1300) + C.sombra(700, 1690, 1.25, 1.5, t, 'aranha') + P.desenha({ quem: 'morador3', x: 400, y: 1720, s: 1.35, t, olhos: 'susto', sobr: 'triste', boca: 'o', olhar: [.9, -.3], bracoE: [30, 30] }), cam: { z: 1.05 + u * .1, cx: 500, cy: 1100 } }),
  112: zm(1.6, 640, 1150),
  136: (t, u) => ({ c: C.fundo('insert_caderno', t), cam: { z: 1.02 + u * .08, cx: 540, cy: 960 } }),
  172: (t, u) => ({ c: C.fundo('insert_porta', t), cam: { z: 1.02 + u * .06, cx: 540, cy: 960 }, extra: txt('TOC! TOC!', 320, 520, t, T(172), .9) }),
  178: (t, u) => { const ab = ease((t - T(178)) / .12); return { c: C.fundo('porta', t) + portaAberta(ab) + sombra({ x: 380, y: 1740, s: 1.05, t }, 1.3, 'monstro', -130) + `<g opacity="${ab.toFixed(2)}">${Neide({ x: 620, y: 1530, s: .96, t, olhos: 'alegre', boca: 'sorriso', bracoE: [28, 20] })}</g>` + costas({ x: 380, y: 1740, s: 1.05, t }), cam: { z: 1.2 + u * .1, cx: 510, cy: 1150 } }; },
  195: zm(1.08, 520, 1100),
  208: zm(1.2, 560, 1300, .06),
  215: (t, u) => ({ c: C.fundo('sala_neide', t) + C.foto(540, 892, .62, t), cam: { z: 2.6 + u * .15, cx: 540, cy: 892 } }),
  233: zm(2.5, 660, 970, .15),
  248: zm(1.06, 560, 1100),
  258: zm(1.35, 540, 1300),
  270: zm(1.5, 540, 1090, .1),
  284: (t, u) => ({ c: C.fundo('rua_noite', t) + C.sombra(540, 1760, 1.3, 1.5 + .4 * u, t, 'monstro'), cam: { z: 1.14 - u * .1, cx: 540, cy: 900 }, extra: Fx.tom('#0d0a22', .3) }),
  301: zm(1.55, 545, 1200),
  314: (t, u) => { const f = ease((t - T(314)) / .9); return { c: C.fundo('tapete_cima', t) + (f < .98 ? C.sombra(360 + 180 * f, 1150, 1.1, .9 * (1 - f), t, 'monstro') + C.sombra(760 - 220 * f, 1150, 1.1, .5 * (1 - f), t, 'pequena') : '') + (f > .05 ? C.sombra(540, 1180, 1.3, .8 * volta(f), t, 'unida') : ''), cam: { z: 1.02 + u * .1, cx: 540, cy: 960 }, extra: txt('PLIM!', 800, 820, t, T(314) + .5, .8) }; },
  329: (t, u, r) => { const q = cl((t - T(329)) / (T(334) - T(329))); return { c: r.c, extra: r.extra, cam: { z: 1.06, cx: 560, cy: 1150 + 250 * q * q, tremor: (r.cam && r.cam.tremor) || 0 } }; },
  348: zm(1.12, 600, 1100),
  358: zm(1.4, 650, 1250),
  367: zm(1.15, 520, 1250),
  378: zm(1.1, 520, 1150),
};
const marcas = Object.keys(cortes).map(k => [T(+k) - 0.08, cortes[k]]).sort((a, b) => a[0] - b[0]);

const inicio = planos.map(p => p[0] === 0 ? 0 : Number.isInteger(p[0]) ? Math.max(0, T(p[0]) - 0.08) : p[0]);
const comWhip = new Set([10, 24, 42, 59, 80, 94, 106, 125, 133, 142, 148, 158, 168, 187, 202, 221, 239, 265, 290, 304, 324, 335, 353, 371, 383]);
window.PLANOS = inicio;
window.CORTES = [...inicio, ...marcas.map(m => m[0])].sort((a, b) => a - b);
window.renderAt = function (t) {
  let i = 0; while (i + 1 < planos.length && t >= inicio[i + 1]) i++;
  const fim = i + 1 < planos.length ? inicio[i + 1] : DUR;
  let r = planos[i][1](t, cl((t - inicio[i]) / (fim - inicio[i])), inicio[i]);
  let k0 = -1;
  marcas.forEach((m, k) => { if (m[0] >= inicio[i] && m[0] < fim && t >= m[0]) k0 = k; });
  if (k0 >= 0) {
    const a = marcas[k0][0], b = Math.min(fim, k0 + 1 < marcas.length ? marcas[k0 + 1][0] : DUR);
    r = marcas[k0][1](t, cl((t - a) / (b - a)), r);
  }
  // sobe o quadro um pouco para a legenda ficar livre do rosto (sem abrir borda)
  let cena = `<g transform="translate(-43 -150) scale(1.08)">${Fx.camera(r.c, { tremor: 0, t, ...r.cam })}</g>` + (r.extra || '');
  for (let k = 1; k < planos.length; k++) {
    const d = t - inicio[k];
    if (comWhip.has(planos[k][0]) && Math.abs(d) < 0.11) cena = Fx.whip(cena, 1 - Math.abs(d) / 0.11, k % 2 ? 1 : -1);
  }
  document.getElementById('s').innerHTML = cena + Fx.vinheta() + (Fx.titulo ? Fx.titulo(t) : '') + Fx.legenda(t);
};
window.renderAt(0);
window.pronto = true;
})();
