// Checagem automática de ENQUADRAMENTO (quadro vertical 1080×1920) — mesmo estilo de checa-colisao.mjs (via comum.mjs).
// Ideia das checagens "text / layout / deterministic" de haiderfarooq3/toon-pov (tools/render.mjs, MIT); código reescrito para a nossa cena.
// Uso (na raiz do repo): node base/ferramentas/checa-quadro.mjs <pagina.html> [fps=10] [ini=0] [fim=DUR] [q=a=1&b=2] [semDet]
// Por t (px de 1080×1920; a página abre em 270×480 e a câmera com aspecto 9:16):
//   texto      legenda/escrita (#leg, #tit, .cbub, [data-escrita] e os seletores de __cena.textos) na zona vermelha:
//              topo 0–220, base 1480–1920, lateral direita 900–1080 (na faixa y 900–1700); e texto cobrindo rosto (> 10% da cabeça)
//   cabeça     cabeça cortada pela borda do quadro (parte dentro, parte fora; cabeça maior que meio quadro = close, ignora)
//   mão        mão levantada (acima do quadril) cortada pela borda
//   lateral    personagem de corpo inteiro (cabeça e pés no quadro) cortado pela borda esquerda/direita
//   segura     __cena.segurados: [{ quem, mao:'D'|'E', obj:Object3D | (t)=>Vector3, max:.06 (m), t0, t1 }] — objeto longe da mão
//              (mão = P.maoPos(lado) do personagem-2d-padrao.js, ou o centro da malha Palma)
//   permitirCorte  __cena.permitirCorte: [{ quem:'tito'|'*', partes:['cabeca','mao','maoD','maoE','corpo'], t0, t1, motivo:'close corta o topo' }]
//              corte INTENCIONAL (close, entrada/saída de quadro, over-the-shoulder, figurante): não vira achado de cabeça/mão/lateral
//              nesse intervalo; 'mao' vale para as duas mãos. Sem motivo = ignorado (vira aviso). Não vale para texto, segura nem tamanho.
//              A saída lista quantos quadros cada permissão escondeu — permissão que não esconde nada é aviso (sobra).
// Por corte (__cena.cortes ou window.CORTES, no meio de cada take): o mesmo personagem muda > 4× de tamanho (altura da cabeça) entre takes vizinhos.
// Determinismo: renderiza 3 t na ordem normal (página já usada) e ao contrário numa página NOVA; compara médias por bloco de 24 px (> 0.75/255 = achado).
// Saída: tabela tempo · personagem · parte · problema · valor. Código de saída 1 se houver achado.
import { abreCena, args, agrupa, tabela } from './comum.mjs';
const o = args(); if (!o.pagina) { console.log('uso: node base/ferramentas/checa-quadro.mjs <pagina> [fps=10] [ini=] [fim=] [q=] [semDet]'); process.exit(2); }
const fps = o.fps || 10, W = 1080, H = 1920, VW = 270, VH = 480;
async function abre() {
  const r = await abreCena(o.pagina, o.q || '');
  await r.p.setViewportSize({ width: VW, height: VH });
  await r.p.evaluate(([w, h]) => { const C = window.__cena; C.camera.aspect = 9 / 16; C.camera.updateProjectionMatrix(); if (C.renderer) C.renderer.setSize(w, h); }, [VW, VH]);
  return r;
}
const { b, p, dur } = await abre();
const ini = o.ini || 0, fim = o.fim ?? dur;
console.log(`checa-quadro · ${o.pagina} · ${ini}–${fim.toFixed(2)} s a ${fps} fps · quadro ${W}×${H}`);

// roda dentro da página: textos visíveis (caixa justa do texto) + caixas dos personagens + segurados
const mede = ([t, W, H]) => {
  window.renderAt(t);
  const C = window.__cena, k = W / innerWidth, sel = ['#leg', '#tit', '.cbub', '[data-escrita]', ...(C.textos || [])];
  const vis = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false; } return true; };
  const textos = [];
  for (const el of new Set(sel.flatMap(s => [...document.querySelectorAll(s)]))) {
    if (!vis(el) || !el.textContent.trim()) continue;
    const r = document.createRange(); r.selectNodeContents(el); let bx = null;
    for (const q of r.getClientRects()) { if (!q.width || !q.height) continue; bx = bx ? { x0: Math.min(bx.x0, q.left), y0: Math.min(bx.y0, q.top), x1: Math.max(bx.x1, q.right), y1: Math.max(bx.y1, q.bottom) } : { x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; }
    if (bx) textos.push({ nome: el.id || el.className || el.tagName, txt: el.textContent.trim().slice(0, 24), x0: bx.x0 * k, y0: bx.y0 * k, x1: bx.x1 * k, y1: bx.y1 * k });
  }
  const pers = window.__sonda.caixas({ W, H });
  const seg = [];
  for (const s of (C.segurados || [])) {
    if ((s.t0 !== undefined && t < s.t0) || (s.t1 !== undefined && t > s.t1)) continue;
    const P = C.personagens[s.quem]; if (!P) continue; const T = C.THREE; let m;
    if (P.maoPos) m = P.maoPos(s.mao || 'D'); else { (P.grupo || P).traverse(x => { if (!m && x.isMesh && new RegExp('Palma_' + ((s.mao || 'D') === 'D' ? 'dir' : 'esq'), 'i').test(x.name)) m = x.getWorldPosition(new T.Vector3()); }); }
    const alvo = typeof s.obj === 'function' ? s.obj(t) : s.obj && s.obj.getWorldPosition(new T.Vector3());
    if (!m || !alvo) continue; seg.push({ quem: s.quem, mao: s.mao || 'D', d: Math.hypot(m.x - alvo.x, m.y - alvo.y), max: s.max ?? .06 });
  }
  return { textos, pers, seg };
};

const achados = [], inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const area = a => (a.x1 - a.x0) * (a.y1 - a.y0), dentro = a => inter(a, { x0: 0, y0: 0, x1: W, y1: H }) / Math.max(1, area(a));
const perm = await p.evaluate(() => (window.__cena.permitirCorte || []).map(x => ({ ...x }))), usoPerm = perm.map(() => 0);
const permitido = (t, quem, parte) => { let ok = false; perm.forEach((x, i) => { if (!x.motivo) return; if ((x.quem === '*' || x.quem === quem) && (x.partes || []).some(q => q === parte || (q === 'mao' && /^mao/.test(parte))) && t >= x.t0 - 1e-6 && t <= x.t1 + 1e-6) { ok = true; usoPerm[i]++; } }); return ok; };
const t0 = Date.now();
for (let i = Math.round(ini * fps); i <= Math.round(fim * fps); i++) {
  const t = i / fps, r = await p.evaluate(mede, [t, W, H]);
  const add = (quem, parte, prob, v) => { if (quem !== 'texto' && /cortad/.test(prob) && permitido(t, quem, parte)) return; achados.push({ t, quem, parte, prob, v }); };
  for (const x of r.textos) {
    if (x.y0 < 220) add('texto', x.nome + ' "' + x.txt.slice(0, 14) + '"', 'na zona vermelha (topo)', 220 - x.y0);
    if (x.y1 > 1480) add('texto', x.nome + ' "' + x.txt.slice(0, 14) + '"', 'na zona vermelha (base)', x.y1 - 1480);
    if (x.x1 > 900 && x.y1 > 900 && x.y0 < 1700) add('texto', x.nome + ' "' + x.txt.slice(0, 14) + '"', 'na zona vermelha (lateral dir.)', x.x1 - 900);
    for (const pe of r.pers) { const c = pe.partes.cabeca; if (c && dentro(c) > .5 && inter(x, c) > .1 * area(c)) add('texto', x.nome + ' "' + x.txt.slice(0, 14) + '"', 'cobre o rosto de ' + pe.nome, 100 * inter(x, c) / area(c)); }
  }
  for (const pe of r.pers) {
    const c = pe.partes.cabeca, f = c ? dentro(c) : 0;
    if (c && f > .05 && f < .95 && c.y1 - c.y0 < H / 2) add(pe.nome, 'cabeca', 'cabeça cortada na borda', 100 * (1 - f));
    const quad = Math.min(pe.partes.quadril?.y0 ?? Infinity, pe.partes.quadril?.y1 ?? Infinity);
    for (const L of ['D', 'E']) { const m = pe.partes['mao' + L]; if (!m) continue; const fm = dentro(m); if (fm > .05 && fm < .9 && (m.y0 + m.y1) / 2 < quad) add(pe.nome, 'mao' + L, 'mão levantada cortada na borda', 100 * (1 - fm)); }
    const k = pe.corpo, pes = [pe.partes.peE, pe.partes.peD].filter(Boolean);
    if (c && f > .95 && pes.length && pes.every(q => q.y1 < H && q.y0 > 0) && (k.x0 < 0 || k.x1 > W)) { const fc = dentro(k); if (fc > .15 && fc < .97) add(pe.nome, 'corpo', 'personagem cortado na lateral', 100 * (1 - fc)); }
  }
  for (const s of r.seg) if (s.d > s.max) add(s.quem, 'mao' + s.mao, 'objeto segurado longe da mão', s.d - s.max);
}
// tamanho entre cortes vizinhos
const cortes = await p.evaluate(() => (window.__cena.cortes || window.CORTES || []).slice());
const bordas = [0, ...cortes.filter(c => c > 0 && c < dur), dur], tam = [];
for (let i = 0; i + 1 < bordas.length; i++) {
  const tm = (bordas[i] + bordas[i + 1]) / 2; if (tm < ini || tm > fim) { tam.push(null); continue; }
  const r = await p.evaluate(mede, [tm, W, H]), m = {};
  for (const pe of r.pers) { const c = pe.partes.cabeca; if (c && dentro(c) > .5) m[pe.nome] = c.y1 - c.y0; }
  tam.push({ t: tm, m });
}
for (let i = 1; i < tam.length; i++) { const a = tam[i - 1], c = tam[i]; if (!a || !c) continue; for (const n in c.m) if (a.m[n]) { const k = Math.max(a.m[n] / c.m[n], c.m[n] / a.m[n]); if (k > 4) achados.push({ t: bordas[i], quem: n, parte: 'cabeca', prob: `muda de tamanho entre cortes (${a.t.toFixed(1)}→${c.t.toFixed(1)} s)`, v: k }); } }
// determinismo
let det = '';
if (!o.semDet) {
  const ts = [Math.min(dur, .5), dur * .37, dur * .71].map(t => +t.toFixed(3));
  const sig = (pg, t) => pg.evaluate(t => {
    const C = window.__cena, T = C.THREE; // comum.mjs desliga o render da cena: desenha num renderizador próprio (sem pós-efeitos)
    if (!window.__rDet) { window.__rDet = new T.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); window.__rDet.setPixelRatio(1); window.__rDet.setSize(innerWidth, innerHeight); window.__rDet.shadowMap.enabled = !!(C.renderer && C.renderer.shadowMap.enabled); }
    const r = window.__rDet; window.renderAt(t); r.render(C.cena, C.camera);
    const src = r.domElement, cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0); const d = x.getImageData(0, 0, cv.width, cv.height).data, B = 24 * src.width / 1080 * 4 | 0 || 6, out = [];
    for (let by = 0; by < cv.height; by += B) for (let bx = 0; bx < cv.width; bx += B) { let s = 0, n = 0; for (let y = by; y < Math.min(by + B, cv.height); y++) for (let xx = bx; xx < Math.min(bx + B, cv.width); xx++) { const i = (y * cv.width + xx) * 4; s += d[i] + d[i + 1] + d[i + 2]; n += 3; } out.push(s / n); }
    return out;
  }, t);
  const h1 = []; for (const t of ts) h1.push(await sig(p, t));
  const B2 = await abre(), h2 = []; for (const t of [...ts].reverse()) h2.unshift(await sig(B2.p, t)); await B2.b.close();
  let pior = 0, tp = 0; h1.forEach((a, i) => a.forEach((v, j) => { const d = Math.abs(v - h2[i][j]); if (d > pior) { pior = d; tp = ts[i]; } }));
  det = ` · determinismo: maior diferença ${pior.toFixed(3)}/255`;
  if (pior > .75) achados.push({ t: tp, quem: 'quadro', parte: 'pixels', prob: 'não determinístico (ordem/página nova muda o quadro)', v: pior });
}
if (perm.length) { console.log(`  permitirCorte: ${perm.length} permissão(ões)`); perm.forEach((x, i) => console.log(`    ${x.t0}–${x.t1} ${x.quem} [${(x.partes || []).join(',')}] ${x.motivo ? x.motivo : 'SEM MOTIVO — ignorada'} · escondeu ${usoPerm[i]} quadro(s)${!usoPerm[i] && x.motivo && x.t0 >= ini && x.t1 <= fim ? ' (sobra: remover?)' : ''}`)); }
const g = agrupa(achados, 1 / fps);
console.log(`  ${g.length} achado(s) em ${((Date.now() - t0) / 1000).toFixed(0)} s${det}`);
tabela(g, (v, l) => /tamanho|determin/.test(l.prob) ? v.toFixed(2) + (/tamanho/.test(l.prob) ? '×' : '') : /longe/.test(l.prob) ? (v * 100).toFixed(1) + ' cm' : /rosto|cortad/.test(l.prob) ? v.toFixed(0) + '%' : v.toFixed(0) + ' px');
await b.close(); process.exit(g.length ? 1 : 0);
