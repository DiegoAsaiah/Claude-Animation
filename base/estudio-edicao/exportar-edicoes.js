// Exportar: aplica as chaves do edicoes.json (pasta edicao do vídeo) em CADA quadro, igual ao estúdio.
// A lógica NÃO é escrita aqui: o exportar-navegador.sh cola o aplicar-edicoes.js (a mesma do estudio.html) na marca abaixo.
// Sem edicoes.json → lista vazia → nada muda no vídeo.
const DOCS = __EDICOES__;
let TH, chaves = [], mex = {}, mexSub = new Set(), t = 0, cortes = [], DUR = 0, PECAS = new Map(), ORIG = new Map(), APLIC = [];
//__APLICAR_EDICOES__
export function ligaEdicoes(W) {
  if (!DOCS.length || W.__edicoesLigadas) return 0; W.__edicoesLigadas = true;
  const C = W.__cena; TH = C.THREE; DUR = W.DUR || 0; cortes = W.CORTES || C.cortes || [];
  chaves = DOCS.filter(d => d.id !== '_resumo').map(d => normalizaChave(d, d.id));
  C.cena.traverse(o => { if (o !== C.cena && !o.isScene) PECAS.set(chaveObj(o), { o, tipo: o.isBone ? 'osso' : 'obj' }); });
  PECAS.set('o_camera', { o: C.camera, tipo: 'cam' });
  W.__edicao = { cam() { ORIG.delete('o_camera'); aplicaPeca('o_camera', C.camera, true); }, depois() { aplica(); } };
  const r0 = W.renderAt; W.renderAt = x => { desfaz(); t = x; return r0(x); };
  return chaves.length;
}
