(function () {
const { Pers: P, Cen: C, Fx } = window;
const cl = x => Math.max(0, Math.min(1, x));
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const volta = x => { x = cl(x) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
const BASE = window.TEMPOS_BASE, NOVO = window.TEMPOS;
const W = BASE.palavras; // as cenas usam o tempo da narracao original; a nova voz e convertida para ele
const XN = [0, ...NOVO.palavras.map(w => w.ini), NOVO.dur], XB = [0, ...BASE.palavras.map(w => w.ini), BASE.dur];
const paraBase = t => { let i = 0; while (i < XN.length - 2 && t >= XN[i + 1]) i++; return XB[i] + (XB[i + 1] - XB[i]) * cl((t - XN[i]) / Math.max(1e-6, XN[i + 1] - XN[i])); };
const falando = t => W.find(w => t >= w.ini && t < w.fim + 0.04);
const lab = t => falando(t) ? 0.25 + 0.75 * Math.abs(Math.sin(t * 17)) : 0;
// pessoa com balão(ões) amarrado(s) na mão direita
function comBaloes(o, lista, t, lado = 'D') {
  const [mx, my] = P.mao(o, lado);
  return lista.map(([dx, dy, r, cor]) => C.balao(mx + dx, my + dy, r, cor, t, mx, my)).join('') + P.desenha(o);
}
const cores = ['#e8505b', '#3d8bfd', '#8e5bd6', '#2fb673', '#ff9f1c'];

const planos = [
  [0, (t, u) => {
    // [quem, x, y, s, braço do balão, dx, dy, lado]
    const g = [['morador1', 170, 1330, .72, [132, 25], -10, -340], ['morador2', 705, 1300, .72, [130, 25], -10, -360, 'E'], ['morador3', 825, 1360, .68, [138, 22], -30, -390]]
      .map(([quem, x, y, s, braco, dx, dy, lado = 'D'], i) => comBaloes({ quem, x, y, s, t, olhos: 'normal', ['braco' + lado]: braco, boca: 'sorriso' }, [[dx, dy, 80, cores[i]]], t, lado)).join('');
    const e = ease((t - 1.9) / 0.5);
    const tito = { quem: 'tito', x: 440, y: 1700, s: 1.05, t, olhar: e > 0.5 ? [-0.9, -0.1] : [Math.sin(t * 1.6), -0.5], boca: 'sorriso', sobr: 'alta', bracoE: [62 * e, 80 * e + Math.sin(t * 7) * 6 * e], inclina: Math.sin(t * 2.1) * 1.5 };
    return { c: C.fundo('praca', t) + g + P.desenha(tito), cam: { z: 1.02 + u * 0.12, cx: 500, cy: 1050 } };
  }],
  [4.3, (t, u) => {
    const olha = t > 6.2 ? [0.8 * Math.cos((t - 6.2) * 5), -0.8] : [0.8, -0.8];
    const pad = { quem: 'padeiro', x: 340, y: 1680, s: 1, t, boca: t > 5.6 ? 'o' : 'sorriso', olhos: t > 5.6 ? 'susto' : 'alegre', bracoD: [60, 50], olhar: t > 5.6 ? olha : [0, 0], inclina: t > 5.6 ? Math.sin((t - 5.6) * 4) * 2.5 : 0 };
    const n = volta((t - 5.45) / 0.45);
    const b = [[-130, -520, 95, cores[0]], [20, -670, 95, cores[1]], [110, -420, 95 * Math.max(0.01, n), cores[4]]];
    return { c: C.fundo('padaria', t) + comBaloes(pad, t > 5.45 ? b : b.slice(0, 2), t) + (t > 5.55 ? Fx.texto('PUF!', 290, 560, (t - 5.55) / 0.8) : ''), cam: { z: 1.0 + u * 0.12, cx: 560, cy: 1000 } };
  }],
  [7.35, (t, u) => {
    const sobe = ease(u);
    const o = { quem: 'prefeito', x: 430 + sobe * 50, y: 1620 - sobe * 230 + Math.sin(t * 2.4) * 16, s: .72, t, boca: 'o', olhos: 'susto', sobr: 'triste', bracoD: [150, 10], bracoE: [70 + Math.sin(t * 11) * 25, 40], inclina: Math.sin(t * 2) * 7 };
    const b = [[-190, -380, 90, cores[0]], [-60, -500, 100, cores[1]], [90, -520, 95, cores[2]], [180, -390, 90, cores[3]], [10, -340, 85, cores[4]]];
    return { c: C.fundo('ceu', t) + comBaloes(o, b, t), cam: { z: 1.0 + u * 0.08, cx: 540, cy: 900 } };
  }],
  [10.6, (t, u) => {
    const pulo = t > 11.4 ? Math.abs(Math.sin((t - 11.4) * 5)) : 0;
    const o = { quem: 'tito', x: 480, y: 2080 - pulo * 35, s: 1.8, t, olhos: t > 11.4 ? 'fechado' : 'alegre', boca: 'sorriso', sobr: 'alta', bracoD: [96 + Math.sin(t * 9) * 4, 55], inclina: t > 11.4 ? Math.sin((t - 11.4) * 5) * 3 : 0 };
    return { c: C.fundo('close_quente', t) + P.desenha(o) + (t > 11.35 ? Fx.texto('ZERO!', 700, 420, (t - 11.35) / 1.3) : ''), cam: { z: 1.0 + u * 0.06, cx: 540, cy: 1000 } };
  }],
  [12.8, (t, u) => {
    const quebra = t > 14.9;
    const mae = { quem: 'mae', x: 270, y: 1620, s: .95, t, boca: t >= 14.74 ? 'fala' : 'careta', abre: lab(t), sobr: 'brava', olhos: 'desconfiado', olhar: [1, 0.3], bracoE: [55, -105], bracoD: [55, -105], inclina: Math.sin(t * 2.6) * 1.2 };
    const tito = { quem: 'tito', x: 830, y: 1660, s: .95, t, boca: quebra ? 'careta' : 'fechada', olhar: [-1, quebra ? 0.6 : 0], sobr: 'alta', olhos: quebra ? 'susto' : 'normal' };
    return { c: C.fundo('sala', t) + C.vaso(555, 1790, .75) + P.desenha(mae) + P.desenha(tito) + Fx.impacto(555, 1730, (t - 14.9) / 0.45), cam: { z: 1.0 + u * 0.1, cx: 540, cy: 1150, tremor: quebra && t < 15.2 ? 12 : 0 } };
  }],
  [15.55, (t) => {
    const mae = { quem: 'mae', x: 540, y: 2500, s: 1.8, t, boca: t < 15.88 ? 'fala' : 'careta', abre: lab(t), sobr: 'brava', olhos: 'desconfiado' };
    const [hx, hy] = P.cabeca(mae);
    return { c: C.fundo('close_tenso', t) + P.desenha(mae), cam: { z: 1.0 + ease((t - 15.55) / 1.1) * 0.22, cx: hx, cy: hy } };
  }],
  [16.66, (t) => {
    const mentiu = t > 17.9;
    const tito = { quem: 'tito', x: 540, y: 2080, s: 1.85, t, boca: mentiu && falando(t) ? 'fala' : 'careta', abre: lab(t), olhos: mentiu ? 'susto' : 'normal', olhar: mentiu ? [Math.sin(t * 4) * 0.25, 0] : [-0.9, 0.2], sobr: 'triste', suor: true, inclina: Math.sin(t * 5) * (mentiu ? 1.6 : 0.8) };
    const [hx, hy] = P.cabeca(tito);
    return { c: C.fundo('close_tenso', t) + P.desenha(tito), cam: { z: mentiu ? 1.25 + (t - 17.9) * 0.06 : 1.02 + (t - 16.66) * 0.08, cx: hx, cy: hy + 60, tremor: mentiu && t < 18.4 ? 14 : 0 }, extra: Fx.texto('GATO?!', 540, 330, (t - 18.2) / 1.6) };
  }],
  [19.5, (t) => {
    const sobe = ease((t - 20.9) / 1.2), depois = t > 20.6;
    const tito = { quem: 'tito', x: 610, y: 1660 - sobe * 370 + Math.sin(t * 3) * 10 * sobe, s: .95, t, boca: 'careta', olhos: 'susto', sobr: 'triste', suor: true, bracoD: [112, 30], bracoE: [10 + Math.sin(t * 10) * 8 * sobe, 12], olhar: [-0.6, -0.6], inclina: sobe * 8 + Math.sin(t * 4) * 3 * sobe };
    const mae = { quem: 'mae', x: 240, y: 1620, s: .9, t, boca: depois ? 'careta' : 'o', sobr: t > 20.2 ? 'brava' : 'alta', olhos: depois ? 'desconfiado' : 'normal', olhar: depois ? [1, -0.8 * sobe] : [Math.sin((t - 19.6) * 6), 0.2], bracoE: depois ? [55, -105] : [0, 0], bracoD: depois ? [55, -105] : [0, 0] };
    const r = 40 + 105 * volta((t - 19.55) / 0.9);
    return { c: C.fundo('sala', t) + C.vaso(470, 1790, .75) + P.desenha(mae) + comBaloes(tito, [[-10, -400, r * 0.85, cores[0]]], t) + (t > 20.35 ? C.gatoRiscado(340, 470, 0.7, cl((t - 20.6) / 0.35)) : ''), cam: { z: 1.0 + (t - 19.5) * 0.025, cx: 540, cy: 1000 } };
  }],
];
const comWhip = new Set([4.3, 7.35, 12.8, 19.5]);
function quadro(i, t) {
  const [ini, f] = planos[i], fim = planos[i + 1] ? planos[i + 1][0] : BASE.dur;
  const r = f(t, cl((t - ini) / (fim - ini)));
  return Fx.camera(r.c, { tremor: 0, t, ...r.cam }) + (r.extra || '');
}
window.renderAt = function (t) {
  const tReal = t; t = paraBase(tReal);
  let i = 0; while (planos[i + 1] && t >= planos[i + 1][0]) i++;
  let cena = quadro(i, t);
  // borrão de ~0,2 s em volta das trocas marcadas
  for (let k = 1; k < planos.length; k++) {
    const d = t - planos[k][0];
    if (comWhip.has(planos[k][0]) && Math.abs(d) < 0.12) cena = Fx.whip(cena, 1 - Math.abs(d) / 0.12, k % 2 ? 1 : -1);
  }
  document.getElementById('s').innerHTML = cena + Fx.vinheta() + Fx.legenda(tReal);
};
window.renderAt(0);
window.pronto = true;
})();
