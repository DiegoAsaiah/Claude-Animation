// EFEITOS EFFEKSEER NATIVOS (28/12/2026): fogo, raio, faísca, brilho mágico em tempo real (EffekseerForWebGL 1.62e, MIT).
// Uso na cena (uma linha de import + toca):
//   import { ligaEffekseer } from './efeitos-effekseer.js';
//   const efk = await ligaEffekseer(window.__cena);          // depois de window.__cena = {THREE, cena, camera, renderer}
//   efk.toca('fogo', { pos:[0,0,0], ini:2.0, escala:1, rot:[0,0,0], dur:4 });   // começa em t=2 s da cena
// Efeitos prontos (effekseer/efeitos/): brilho_magico, fogo, raio, faisca. Novo efeito: pôr o .efk e as texturas em
// effekseer/efeitos/ e rodar effekseer/gera-pacote.py (tudo vai embutido em effekseer/pacote.js -> funciona offline nos HTML únicos).
// DETERMINÍSTICO: a cada renderAt(t) o estado é recalculado do zero (para tudo, toca de novo e avança em passos fixos de 1/60 s
// de ini até t). Assim o quadro t é o mesmo em qualquer ordem (export, estúdio, pular para trás).
// Desenha DEPOIS do render da cena (embrulha window.renderAt), por cima de tudo (sem oclusão; {oclusao:true} usa a profundidade
// que estiver no canvas — só serve sem compositor de pós-efeitos).
import { RUNTIME, WASM, EFEITOS } from './effekseer/pacote.js';

let efkLib = null;
const carregaRuntime = () => efkLib || (efkLib = new Promise((ok, erro) => {
  // o runtime não tem semente de sorteio: para ser determinístico guardamos a memória do wasm e a restauramos a cada quadro
  const fonte = RUNTIME.replace('return new Effekseer();}();', 'var __e=new Effekseer();__e.__modulo=function(){return Module};return __e;}();');
  if (fonte === RUNTIME) throw new Error('efeitos-effekseer: não achei onde expor o Module no runtime');
  const lib = new Function(fonte + '\n;return effekseer;')();
  lib.initRuntime(WASM, () => ok(lib), () => erro(new Error('effekseer.wasm não carregou')));
}));
const b64buf = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };

// textura embutida -> blob: com '#.png' no fim (o runtime decide imagem x binário pela extensão do caminho)
const blobUrl = d => URL.createObjectURL(new Blob([b64buf(d.split(',')[1])], { type: d.slice(5, d.indexOf(';')) })) + '#.' + (d.includes('jpeg') ? 'jpg' : 'png');

export async function ligaEffekseer(C, opc = {}) {
  const W = (C && C.renderer && C.renderer.domElement.ownerDocument.defaultView) || window;
  if (W.__efk) return W.__efk;
  const lib = await carregaRuntime(), r = C.renderer, gl = r.getContext();
  const ctx = lib.createContext(); ctx.init(gl, { instanceMaxCount: 4000, squareMaxCount: 10000 });
  ctx.setRestorationOfStatesFlag(true);
  const efs = {};
  const carrega = (nome, dados) => new Promise((ok, erro) => {
    const e = ctx.loadEffect(b64buf(dados.efk), opc.escala ?? .25, () => queueMicrotask(() => ok(e)), (m, p) => erro(new Error('efeito ' + nome + ': ' + m + ' ' + p)),
      p => { const k = p.replace(/^undefined/, ''), d = dados.tex[k] || dados.tex[k.replace(/^.*?(Texture\/)/, '$1')]; return d ? blobUrl(d) : 'data:,'; }); // som (.wav) e o que não veio no pacote: vazio, nunca rede
  });
  for (const n in EFEITOS) efs[n] = await carrega(n, EFEITOS[n]);
  // aquece (toca e desenha cada efeito uma vez: cria shaders/buffers) e tira a foto da memória do wasm
  { const mod = lib.__modulo(); for (const n in efs) ctx.play(efs[n], 0, 0, 0); ctx.update(1); ctx.draw(); ctx.stopAll(); ctx.update(1); r.resetState();
    var foto = mod.HEAP8.slice(), volta = () => { const H = mod.HEAP8; H.set(H.length >= foto.length ? foto : foto.subarray(0, H.length)); if (H.length > foto.length) H.fill(0, foto.length); }; }
  const lista = []; // {ef, pos, rot, escala, ini, dur}
  // marcador na cena: o estúdio lista como efeito de luz (não selecionável, não rouba clique)
  const marca = new C.THREE.Group(); marca.name = 'efeitos effekseer'; marca.userData.semColisao = true; C.cena.add(marca);
  const M = new Float32Array(16);
  function desenha(t) {
    const cam = C.camera; if (!cam) return;
    volta(); // mesmo estado inicial (inclusive o sorteio) em todo quadro
    const vivos = lista.filter(e => t >= e.ini && t < e.ini + e.dur).map(e => ({ e, f: Math.round((t - e.ini) * 60 * 1000) / 1000 })).sort((a, b) => b.f - a.f);
    const anda = n => { while (n > 1e-6) { const s = Math.min(1, n); ctx.update(s); n -= s; } };
    for (let i = 0; i < vivos.length; i++) {
      const { e, f } = vivos[i], h = ctx.play(e.ef, e.pos[0], e.pos[1], e.pos[2]);
      if (e.rot) h.setRotation(e.rot[0], e.rot[1], e.rot[2]);
      if (e.escala != null) { const s = [].concat(e.escala); h.setScale(s[0], s[1] ?? s[0], s[2] ?? s[0]); }
      anda(f - (vivos[i + 1] ? vivos[i + 1].f : 0));
    }
    if (!vivos.length) return;
    cam.updateMatrixWorld(); M.set(cam.projectionMatrix.elements); ctx.setProjectionMatrix(M);
    M.set(cam.matrixWorldInverse.elements); ctx.setCameraMatrix(M);
    r.setRenderTarget(null); if (!opc.oclusao) { r.state.buffers.depth.setMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); }
    ctx.draw(); r.resetState();
  }
  // embrulha renderAt (já definido ou definido depois)
  const embrulha = f => { if (!f || f.__efk) return f; const g = t => { const v = f(t); desenha(t); return v; }; g.__efk = true; return g; };
  let atual = embrulha(W.renderAt);
  Object.defineProperty(W, 'renderAt', { configurable: true, get: () => atual, set: f => { atual = embrulha(f); } });
  const api = {
    nomes: Object.keys(efs),
    toca(nome, o = {}) { const ef = efs[nome]; if (!ef) throw new Error('efeito Effekseer desconhecido: ' + nome + ' (há: ' + Object.keys(efs).join(', ') + ')');
      const e = { ef, pos: o.pos || [0, 0, 0], rot: o.rot, escala: o.escala, ini: +o.ini || 0, dur: o.dur ?? 5 }; lista.push(e); return e; },
    limpa() { lista.length = 0; },
    desenha, lista,
  };
  W.__efk = api; return api;
}
