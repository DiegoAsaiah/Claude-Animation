// uso: node somar.mjs <duracao_s> <respostas.json...> [--n=100]
// junta respostas por persona, ponderadas pelo campo "peso" de personas.json (1 se for o painel de 100)
import { readFileSync as r } from 'fs';
const a = process.argv.slice(2), N = +(a.find(s => s.startsWith('--n='))?.slice(4) ?? 100);
const [dur, ...arqs] = a.filter(s => !s.startsWith('--'));
const J = f => JSON.parse(r(f, 'utf8')), D = +dur;
const ler = f => J(new URL(f, import.meta.url));
const so20 = new Set(arqs.flatMap(J).map(o => o.id)).size <= 20;
const P = new Map(ler(so20 ? 'personas.json' : 'espectadores-100.json').map(p => [p.id, p]));
const V = a.find(s => s.startsWith('--video='))?.slice(8);
const todas = arqs.flatMap(J).filter(o => !V || o.video === V);
if (new Set(todas.map(o => o.video)).size > 1) { console.error('ha mais de um video: use --video=nome'); process.exit(1); }
const x = todas.filter(o => P.has(o.id)).map(o => ({ ...o, ...{ p: P.get(o.id) }, w: P.get(o.id).peso ?? 1 }));
const sai = o => o.chegou_ao_fim ? D : Math.min(o.saiu_em_s, D);
for (const [nome, f] of [['todos', () => 1], ['com som', o => o.p.com_som], ['sem som', o => !o.p.com_som]]) {
  const g = x.filter(f), W = g.reduce((s, o) => s + o.w, 0); if (!W) continue;
  const pc = h => Math.round(100 * g.filter(h).reduce((s, o) => s + o.w, 0) / W);
  const op = k => g.some(o => k in o) ? pc(o => o[k]) + '%' : 's/d';
  const m = h => (g.reduce((s, o) => s + h(o) * o.w, 0) / W);
  console.log(`## ${nome} (${g.length} respostas)`);
  console.log(`passam de 3s ${pc(o => sai(o) > 3)}% | fim ${pc(o => o.chegou_ao_fim)}% | visto ${Math.round(100 * m(sai) / D)}% | entendeu ${pc(o => o.entendeu)}% | corrido ${op('achou_corrido')} | nota ${m(o => o.nota_0a10).toFixed(1)}`);
  console.log(`comenta ${pc(o => o.comentaria)}% | compartilha ${op('compartilharia')} | reve ${op('reveria')}  (em ${N}: ~${Math.round(N * pc(o => o.chegou_ao_fim) / 100)} chegam ao fim)`);
  console.log('curva: ' + [1, 3, 5, 10, 15, 20, 30, 40, 50, 60].filter(t => t < D).map(t => `${t}s ${pc(o => sai(o) > t)}%`).join(', '));
}
const q = {};
for (const o of x) if (!o.chegou_ao_fim) (q[Math.floor(o.saiu_em_s / 3) * 3] ??= []).push(o);
const s = t => x.reduce((a, o) => a + (sai(o) > t ? o.w : 0), 0) / x.reduce((a, o) => a + o.w, 0);
const perdas = [['abertura (0-3s)', 1 - s(3)], ['meio', s(3) - s(D * 2 / 3)], ['último terço', s(D * 2 / 3) - s(D - 0.1)]];
console.log('## onde perde: ' + perdas.map(([n, v]) => `${n} ${Math.round(100 * v)} pts`).join(' | '));
console.log('## piores quedas');
Object.entries(q).sort((a, b) => b[1].length - a[1].length).slice(0, 3).forEach(([t, l]) =>
  console.log(`${t}-${+t + 3}s: ${l.length} saidas | ` + l.slice(0, 4).map(o => o.motivo_curto).join(' / ')));
console.log('Aviso: publico simulado, nao preve retencao. Numero maior de espectadores nao aumenta a precisao.');
