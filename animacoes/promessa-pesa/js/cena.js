/* Montagem: planos ancorados no indice da palavra da narracao (voz/tempos.json). */
(function () {
const { Pers: P, Cen: C, Fx } = window;
const W = window.TEMPOS.palavras, DUR = window.TEMPOS.dur;
const cl = x => Math.max(0, Math.min(1, x));
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const T = i => W[i].ini, F = i => W[i].fim;
const L = (a, b, k) => a + (b - a) * k;
const lab = t => 0.3 + 0.7 * Math.abs(Math.sin(t * 17));
const fala = (t, a, b, quieta) => W.slice(a, b + 1).some(w => t >= w.ini && t < w.fim + 0.04) ? { boca: 'fala', abre: lab(t) } : { boca: quieta || 'fechada' };
const tito = o => Object.assign({ quem: 'tito' }, o);
const neide = o => Object.assign({ quem: 'neide' }, o);
const D = o => P.desenha(o);
const txt = (s, x, y, t, t0, d = 0.9) => Fx.texto(s, x, y, (t - t0) / d);
const g = (x, y, giro, s) => `<g transform="translate(${x} ${y}) rotate(${giro || 0})">${s}</g>`;
// queda com quique leve
const cai = (t, t0, de, ate, d = 0.35) => { const k = cl((t - t0) / d); return L(de, ate, k * k) - (k >= 1 ? Math.abs(Math.sin((t - t0 - d) * 18)) * 40 * cl(1 - (t - t0 - d) * 4) : 0); };
// Tito segurando a pedra no colo: um par de maos so. Os bracos sao desenhados por cima da pedra.
function comPedra(o, t, r) {
  o = tito(Object.assign({ t, segurando: true }, o));
  const py = o.y - 225 * o.s, treme = Math.sin(t * 23) * 4;
  // acha o angulo de cada braco para a ponta da mao pousar na frente da pedra
  const braco = lado => {
    const alvo = [o.x + (lado === 'E' ? -1 : 1) * r * 0.62, py + r * 0.55];
    let melhor = [30, -60], dist = 1e9;
    for (let a = 12; a <= 70; a += 3) for (let b = -160; b <= 0; b += 3) {
      const [x, y] = P.mao(Object.assign({}, o, { ['braco' + lado]: [a, b] }), lado), d = (x - alvo[0]) ** 2 + (y - alvo[1]) ** 2;
      if (d < dist) { dist = d; melhor = [a, b]; }
    }
    return melhor;
  };
  o.bracoE = braco('E'); o.bracoD = braco('D');
  return D(Object.assign({}, o, { semBracos: true })) + C.pedra(o.x + treme, py, r, treme) + D(Object.assign({}, o, { soBracos: true }));
}

// o chao continua para baixo: copia so do fundo, por baixo, para poder subir o quadro sem sobrar vazio
const fundo0 = C.fundo;
C.fundo = (n, t) => { const f = fundo0(n, t); return `<g transform="translate(0 400)">${f}</g>` + f; };

const sobe = (c, d) => `<g transform="translate(0 ${-d})">${c}</g>`;

const planos = [
  [0, (t, u) => {
    const o = tito({ t, x: 330, y: 1620, s: 1.2, inclina: 12 + Math.sin(t * 9) * 3, olhos: 'susto', boca: t < 2 ? 'o' : 'careta', sobr: 'alta', olhar: [0.9, 0.5], bracoE: [120 + Math.sin(t * 11) * 25, 25], bracoD: [45, -10] });
    const bate = T(5), py = cai(t, bate - 0.3, 1360, 1420, 0.3);
    return { c: sobe(C.fundo('rua_pedra', t) + C.rachadura(700, 1580, 850, 0.55 + 0.45 * ease((t - bate) / 0.5)) + D(o) + C.pedra(740, py, 220, Math.sin(t * 21) * 3) + Fx.poeira(740, 1600, t / 0.7) + Fx.poeira(740, 1600, (t - bate) / 0.7), 170), cam: { z: 1.04 + u * 0.14, cx: 540, cy: 1150, tremor: t < 0.35 || (t >= bate && t < bate + 0.35) ? 18 : 0 }, extra: txt('TUM!', 800, 520, t, bate, 0.8) };
  }],
  [9, (t, u) => {
    const o = { x: 540, y: 1600, s: 1.15, olhos: 'normal', olhar: [0, 0.9], sobr: 'triste', boca: 'careta' };
    return { c: C.fundo('rua_pedra', t) + comPedra(o, t, 140), cam: { z: 1.15 + u * 0.2, cx: 540, cy: 1200 } };
  }],
  [19, (t, u) => {
    const x = L(620, 720, u);
    const m = { quem: 'prefeito', t, x, y: 1640, s: 1.0, pernas: 'anda', dir: 1, inclina: 9, boca: 'careta', sobr: 'triste', olhar: [1, 0.3], bracoE: [45, 5] };
    const [hx, hy] = P.mao(m, 'E'), sm = 0.8;
    return { c: C.fundo('praca', t) + C.mala(hx - 225 * sm, hy + 250 * sm, sm, t) + D(m), cam: { z: 1.04 + u * 0.08, cx: 540, cy: 1180, tremor: (t * 2) % 1 < 0.12 ? 7 : 0 } };
  }],
  [24, (t, u) => {
    const q = T(28), a = ease((t - q) / 0.3);
    const m = { quem: 'padeiro', t, x: 540, y: 1600 + 150 * a, s: 1.0, boca: t < q ? 'sorriso' : 'o', olhos: t < q ? 'alegre' : 'susto', sobr: 'alta', bracoE: [60 + 60 * a, 40], bracoD: [60 + 60 * a, 40] };
    return { c: C.fundo('padaria', t) + C.rachadura(540, 1610, 620, a) + D(m) + (t >= q - 0.3 ? C.pedra(760, cai(t, q - 0.3, -200, 1510), 100, 0) : '') + Fx.poeira(540, 1620, (t - q) / 0.8), cam: { z: 1.02 + u * 0.14, cx: 540, cy: 1200, tremor: t >= q && t < q + 0.4 ? 18 : 0 }, extra: txt('CRAC!', 280, 520, t, q, 0.8) };
  }],
  [30, (t, u) => {
    const tristeza = t >= T(38);
    const o = { x: 540, y: L(1530, 1460, ease(u * 2)), s: 1.05, olhos: 'normal', olhar: tristeza ? [0, 0.9] : [0, -0.8], sobr: 'triste', boca: 'careta' };
    const z = 1.0 + ease(u) * 0.12;
    return { c: C.fundo('ponte', t) + comPedra(o, t, 135), cam: { z, cx: 540, cy: 520 } };
  }],
  [45, (t, u) => {
    const voa = cl((t - T(47) + 0.1) / 0.55), px = L(420, 830, voa), py = L(1300, 1460, voa) - Math.sin(voa * Math.PI) * 520;
    const o = tito({ t, x: 300, y: 1610, s: 1.0, inclina: voa > 0 ? 10 : -8, boca: 'sorriso', sobr: 'brava', olhar: [1, -0.2], bracoD: voa > 0 ? [100, 20] : [40, -30], bracoE: [30, -20] });
    // antes de jogar ele segura a pedra nas maos
    const quem = voa > 0 ? D(o) + (voa < 1 ? C.pedra(px, py, 130, voa * 300) : '') : comPedra({ x: 300, y: 1610, s: 1.0, boca: 'sorriso', sobr: 'brava', olhar: [1, -0.2], inclina: -8 }, t, 120);
    return { c: C.fundo('rio', t) + quem + Fx.respingo(830, 1450, (t - T(47) - 0.45) / 0.7), cam: { z: 1.04 + u * 0.08, cx: 560, cy: 1150 }, extra: txt('TCHIBUM!', 760, 760, t, T(47) + 0.45, 0.7) };
  }],
  [51, (t, u, ini) => {
    const v = ease((t - ini) / 0.4), px = L(860, 420, v), py = L(1450, 1360, v) - Math.sin(v * Math.PI) * 480;
    const o = tito({ t, x: 400, y: 1610, s: 1.0, olhos: 'susto', boca: 'o', sobr: 'alta', inclina: -10 * v, bracoD: [50, -50], bracoE: [50, -50] });
    return { c: C.fundo('rio', t) + Fx.respingo(860, 1450, (t - ini) / 0.6) + D(o) + C.pedra(px, py, 130, -v * 260), cam: { z: 1.2, cx: 480, cy: 1250, tremor: v >= 1 && t < ini + 0.6 ? 14 : 0 } };
  }],
  [52, (t, u, ini) => {
    const volta = t >= T(53);
    if (!volta) {
      const o = tito({ t, x: 400, y: 1620, s: 1.05, boca: 'sorriso', olhos: 'desconfiado', olhar: [Math.sin(t * 7), 0], bracoD: [60, -10], inclina: 7 });
      return { c: sobe(C.fundo('quintal', t) + C.pedra(L(640, 760, ease((t - ini) / 0.7)), 1440, 130, 0) + C.moita(790, 1620, 1.0, t) + D(o), 190), cam: { z: 1.06 + u * 0.1, cx: 540, cy: 1250 } };
    }
    const o = { x: 480, y: 1620, s: 1.05, olhos: 'normal', olhar: [0, 0.9], sobr: 'triste', boca: 'careta' };
    return { c: C.fundo('quintal', t) + C.moita(840, 1600, 1.0, t) + comPedra(o, t, 120), cam: { z: 1.3, cx: 500, cy: 1230, tremor: t < T(53) + 0.25 ? 14 : 0 }, extra: txt('DE NOVO?!', 780, 620, t, T(53), 0.7) };
  }],
  [54, (t, u, ini) => {
    const devolve = t >= T(57);
    const k = devolve ? ease((t - T(57)) / 0.8) : ease((t - ini) / 0.7);
    const px = devolve ? L(640, 420, k) : L(390, 640, k);
    const o = tito({ t, x: 280, y: 1640, s: 1.0, boca: devolve ? 'careta' : 'sorriso', olhos: 'normal', sobr: devolve ? 'triste' : 'alta', olhar: [0.9, 0.6], bracoD: [55, -25] });
    const c = { x: L(800, 690, devolve ? k : 0), y: 1650 };
    return { c: sobe(C.fundo('quintal', t) + D(o) + C.cachorro(c.x, c.y, 1.1, t) + C.pedra(px, 1520, 110, k * (devolve ? -200 : 200)) + Fx.coracao(780, 1150, (t - F(59)) / 0.8), 200), cam: { z: 1.1 + u * 0.1, cx: 540, cy: 1350 }, extra: txt('AU!', 800, 800, t, T(57), 0.7) };
  }],
  [60, (t, u) => {
    const ve = t >= T(65);
    const n = neide({ t, x: 590, y: 1650, s: 1.0, boca: 'fechada', sobr: 'triste', olhar: [0, 0.6] });
    const o = tito({ t, x: 230, y: 1880, s: 0.92, boca: ve ? 'o' : 'careta', olhar: [0.9, -0.8], sobr: 'alta', olhos: 'normal' });
    return { c: C.fundo('janela_neide', t) + D(n) + C.parapeito() + C.xicaras(540, 1300, 1.0, t, false) + D(o) + C.pedra(400, 1790, 90, 0), cam: { z: 1.0 + u * 0.16, cx: 500, cy: 1150 } };
  }],
  [69, (t, u) => {
    const fria = t >= T(70);
    return { c: C.fundo('janela_neide', t) + D(neide({ t, x: 590, y: 1650, s: 1.0, boca: 'fechada', sobr: 'triste', olhos: 'fechado' })) + C.parapeito() + C.xicaras(540, 1300, 1.0, t, false) + Fx.circulo(640, 1250, 105, (t - T(70)) / 0.5), cam: { z: 1.9 + u * 0.35, cx: 540, cy: 1210 } };
  }],
  [71, (t, u) => {
    const o = tito({ t, x: 320, y: 1650, s: 1.0, ...fala(t, 76, 81, 'sorriso'), olhos: 'alegre', bracoD: [120 + Math.sin(t * 10) * 25, 30] });
    const n = neide({ t, x: 780, y: 1650, s: 0.9, boca: 'sorriso', olhos: 'alegre', olhar: [-1, 0], bracoE: [40, 20] });
    return { sepia: true, c: C.fundo('praca', t) + D(n) + D(o), cam: { z: 1.08 + u * 0.14, cx: 540, cy: 1200 }, extra: txt('HÁ 3 MESES', 540, 420, t, T(71), 2.2) };
  }],
  [82, (t, u) => {
    const r = L(110, 250, ease((t - T(89)) / (F(92) - T(89)))), trem = t >= T(89) ? 8 : 0;
    const o = tito({ t, x: 370, y: 1620, s: 1.05, boca: 'careta', olhos: t >= T(89) ? 'susto' : 'fechado', sobr: 'triste', olhar: [0.9, 0.4], inclina: t >= T(89) ? -8 : 6, bracoD: [25, -10], bracoE: [20, -10] });
    return { c: sobe(C.fundo('rua_pedra', t) + C.rachadura(720, 1570, 800, ease((t - T(89)) / 1)) + D(o) + C.pedra(730 + Math.sin(t * 31) * trem / 2, 1570 - r, r, Math.sin(t * 25) * 3), 160), cam: { z: 1.3 - u * 0.2, cx: 500, cy: 1200, tremor: trem } };
  }],
  [93, (t, u) => {
    const a = ease((t - T(94)) / 0.6);
    const o = tito({ t, x: 350, y: 1600, s: 0.95, boca: 'o', olhos: 'susto', sobr: 'alta', olhar: [1, 0.7], inclina: -12, bracoD: [80, 20], bracoE: [80 + Math.sin(t * 14) * 20, 30] });
    return { c: sobe(C.fundo('rua_pedra', t) + C.cratera(730, 1600, 760, a) + D(o) + C.pedra(730, 1330 + 270 * a, 250, a * 25) + Fx.poeira(730, 1600, (t - T(94)) / 0.9), 170), cam: { z: 1.05 + u * 0.12, cx: 540, cy: 1150, tremor: t >= T(94) && t < T(94) + 0.6 ? 22 : 0 }, extra: txt('CRAAAC!', 360, 560, t, T(94), 0.9) };
  }],
  [97, (t, u) => {
    const p = 0.8 * ease((t - T(103)) / (F(105) - T(103) + 0.5));
    const n = neide({ t, x: 590, y: 1650, s: 1.0, boca: 'fechada', sobr: 'triste', olhar: [0, 0.6] });
    return { c: C.fundo('janela_neide', t) + D(n) + C.parapeito() + C.xicaras(540, 1300, 1.0, t, false) + C.venezianas(p, t), cam: { z: 1.1 + u * 0.22, cx: 540, cy: 1050 } };
  }],
  [106, (t, u) => {
    const o = tito({ t, x: 250, y: 1800, s: 1.05, ...(fala(t, 108, 113, 'fechada').boca === 'fala' ? { boca: 'grito' } : { boca: 'careta' }), olhos: t >= T(108) ? 'fechado' : 'susto', sobr: t >= T(108) ? 'brava' : 'triste', inclina: Math.sin(t * 13) * 3, bracoE: [84, 137], bracoD: [84, 137], maosFrente: true });
    const c = P.cabeca(o);
    const n = neide({ t, x: 590, y: 1650, s: 1.0, boca: 'fechada', sobr: 'alta', olhar: [-0.8, 0.5] });
    return { c: C.fundo('janela_neide', t) + D(n) + C.parapeito() + C.xicaras(540, 1300, 1.0, t, false) + C.venezianas(0.65, t) + D(o), cam: { z: 1.12 + u * 0.14, cx: 500, cy: 1150, tremor: t >= T(108) ? 9 : 0 }, extra: txt('DONA NEIDE!!', 540, 430, t, T(108), 1.6) };
  }],
  [114, (t, u) => {
    const p = 0.8 * (1 - ease((t - T(117)) / 0.5)), abriu = t >= T(118);
    const n = neide({ t, x: 590, y: 1650, s: 1.0, boca: abriu ? 'sorriso' : 'fechada', sobr: 'alta', olhos: abriu ? 'alegre' : 'normal', olhar: [-0.8, 0.5] });
    return { c: C.fundo('janela_neide', t) + D(n) + C.parapeito() + C.xicaras(540, 1300, 1.0, t, false) + C.venezianas(p, t), cam: { z: 1.35 - u * 0.15, cx: 540, cy: 1060 } };
  }],
  [119, (t, u) => {
    const vira = T(125), pronto = t >= vira;
    const n = neide({ t, x: 790, y: 1750, s: 0.95, pernas: 'sentado', cadeira: true, boca: 'sorriso', olhos: pronto ? 'alegre' : 'normal', olhar: [-0.5, 0.7], bracoE: [35, -75 + Math.sin(t * 5) * 8] });
    const o = tito({ t, x: 290, y: 1750, s: 1.1, pernas: 'sentado', cadeira: true, boca: pronto ? 'o' : 'careta', olhos: pronto ? 'susto' : 'normal', olhar: [0.7, 0.9], sobr: pronto ? 'alta' : 'triste' });
    const obj = pronto ? C.torrao(540, 1340, 1.0) : C.pedra(540 + Math.sin(t * 30) * 8 * ease((t - T(119)) / 1), 1290, 100, 0);
    return { c: C.fundo('cozinha', t) + D(n) + D(o) + C.mesa() + C.xicaras(540, 1390, 1.1, t, false) + obj + Fx.brilho(540, 1300, (t - vira + 0.15) / 0.9), cam: { z: 1.08 + u * 0.2, cx: 540, cy: 1200 }, extra: txt('PLIM!', 540, 620, t, vira, 0.9) };
  }],
  [129, (t, u) => {
    const n = neide({ t, x: 540, y: 2300, s: 1.6, ...fala(t, 132, 133, 'sorriso'), sobr: 'alta', olhar: [-0.2, 0.1], inclina: Math.sin(t * 2) * 2 });
    const c = P.cabeca(n);
    return { c: C.fundo('cozinha', t) + D(n), cam: { z: 1.05 + u * 0.22, cx: c[0], cy: c[1] } };
  }],
  [134, (t, u) => {
    const bate = Math.sin(t * 12), perg = t >= T(140);
    const o = tito({ t, x: 540, y: 1720, s: 1.6, ...fala(t, 134, 143, 'sorriso'), olhos: 'normal', olhar: [0, 0], sobr: 'alta', inclina: bate * 1.5, bracoD: [45, 95 + bate * 8], bracoE: perg ? [45, 95 - bate * 8] : [12, 0] });
    const c = P.cabeca(o);
    return { c: C.fundo('cozinha', t) + D(o), cam: { z: 1.12 + u * 0.1, cx: 540, cy: c[1] + 190 }, extra: perg ? C.placaSimNao(540, 360, 1.0, t - T(140)) : '' };
  }],
];
const inicio = planos.map(p => p[0] === 0 ? 0 : Math.max(0, T(p[0]) - 0.08));
const comWhip = new Set([9, 19, 24, 30, 45, 54, 60, 71, 82, 106, 119]);
window.PLANOS = inicio;
window.renderAt = function (t) {
  let i = 0; while (i + 1 < planos.length && t >= inicio[i + 1]) i++;
  const fim = i + 1 < planos.length ? inicio[i + 1] : DUR;
  const r = planos[i][1](t, cl((t - inicio[i]) / (fim - inicio[i])), inicio[i]);
  // sobe o enquadramento para a legenda (y 1230-1470) nao cobrir a acao
  const LIFT = { 0: 190, 9: 260, 19: 150, 24: 110, 30: 180, 45: 290, 51: 290, 52: 110, 53: 60, 54: 170, 60: 230, 69: 200, 82: 200, 93: 190, 97: 130, 106: 220, 114: 130, 119: 250, 129: 180 };
  let cena = Fx.camera(r.c, { tremor: 0, t, ...r.cam });
  const lift = LIFT[planos[i][0]] || 0;
  // a faixa de baixo repete a propria cena, para nao sobrar vazio depois de subir
  if (lift) cena = `<g transform="translate(0 ${-lift})">${cena}</g>`; if (r.sepia) cena = Fx.sepia(cena); cena += r.extra || '';
  for (let k = 1; k < planos.length; k++) {
    const d = t - inicio[k];
    if (comWhip.has(planos[k][0]) && Math.abs(d) < 0.11) cena = Fx.whip(cena, 1 - Math.abs(d) / 0.11, k % 2 ? 1 : -1);
  }
  document.getElementById('s').innerHTML = cena + Fx.vinheta() + Fx.legenda(t);
};
window.renderAt(0);
window.pronto = true;
})();
