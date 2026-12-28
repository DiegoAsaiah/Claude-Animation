// EFEITOS GRÁFICOS GENÉRICOS (27/12/2026) — mesma receita do lobo-orca (base/RENDER-FINAL.md §4), para QUALQUER cena three.js.
// Uso na cena:   import { ligaEfeitos, reflexoPlanar, ruidoChao } from './efeitos.js';
//                const fx = await ligaEfeitos({ THREE, renderer, cena, camera, hdri: 'texturas/ceu.hdr' });  window.__efeitos = true;
// Ou nada: o estudio.html injeta este módulo sozinho quando a cena não marcou window.__efeitos.
// Flags de URL (iguais às do lobo): ?fx=0 tudo, ?env=0, ?ao=1 (AO fica DESLIGADO por padrão), ?bloom=0, ?dof=0, ?scat=0, ?mblur=0, ?grade=0, ?refl=0, ?ruido=0, ?verniz=0, ?emissivo=0, ?recorte=0.
// Materiais (27/12/2026): verniz() = clearcoat (brilho molhado), emissivo() = brilha sozinho e acende o bloom, recorte() = alpha map (folha, pelo, espuma).
// Automático: marque na cena userData.verniz / userData.emissivo / userData.recorte (true ou {opções}); sem marca, nada muda.
// Armadilha das cores: os alvos do compositor se passam por tela (isXRRenderTarget + sRGB) e o último passe é um ShaderPass simples
// sem colorspace_fragment; nada de OutputPass. Assim a cena sai com as mesmas cores do render direto (fx desligado = render direto).
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

export const NOMES = ['fx', 'env', 'ao', 'bloom', 'dof', 'scat', 'mblur', 'grade', 'refl', 'ruido', 'verniz', 'emissivo', 'recorte'];
export const ROTULOS = { fx: 'Todos os efeitos', env: 'Céu HDRI', ao: 'Sombra de contato (AO)', bloom: 'Brilho (bloom)', dof: 'Foco (bokeh)', scat: 'Raios de sol', mblur: 'Desfoque de movimento', grade: 'Cor + vinheta', refl: 'Reflexo na água', ruido: 'Ruído no chão', verniz: 'Verniz molhado (clearcoat)', emissivo: 'Brilho próprio (emissivo)', recorte: 'Recorte por textura (alpha map)' };
let atual = null; const pendRefl = [], pendRuido = [], MATS = [], pendVerniz = []; // MATS: {tipo, aplica(bool)}

function flagsDe(search, extra) {
  const Q = new URLSearchParams(search || ''), f = {};
  for (const n of NOMES) f[n] = n === 'ao' ? Q.get('ao') === '1' : Q.get(n) !== '0';
  return Object.assign(f, extra || {});
}
const b64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };

const FIN = { uniforms: { tDiffuse: { value: null }, uSol: { value: null }, uSolK: { value: 0 }, uAsp: { value: 1 }, uBlur: { value: null }, uGrade: { value: 1 } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `uniform sampler2D tDiffuse;uniform vec2 uSol,uBlur;uniform float uSolK,uAsp,uGrade;varying vec2 vUv;
const vec3 LW=vec3(.2126,.7152,.0722);
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;
if(dot(uBlur,uBlur)>1e-9){vec3 s=c;for(int i=0;i<8;i++){float f=(float(i)+.5)/8.-.5;s+=texture2D(tDiffuse,vUv+uBlur*f).rgb;}c=s/9.;}
if(uSolK>0.){vec2 d=vUv-uSol;float L=length(d*vec2(uAsp,1.));vec2 st=d*min(1.,.55/max(L,1e-4))/28.;vec2 q=vUv;float a=0.,w=1.;
for(int i=0;i<28;i++){q-=st;vec3 s=texture2D(tDiffuse,clamp(q,0.,1.)).rgb;a+=smoothstep(.80,1.,dot(s,LW))*w;w*=.94;}
float gl=exp(-L*2.2);c+=vec3(1.,.74,.45)*(a/28.*.55*(.35+.65*gl)+gl*.07)*uSolK;}
if(uGrade>0.){float l=dot(c,LW);c=mix(vec3(l),c,1.1);
c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.18);
l=dot(c,LW);c+=vec3(-.012,.008,.016)*(1.-smoothstep(0.,.45,l))+vec3(.022,.008,-.014)*smoothstep(.55,1.,l);
vec2 v=(vUv-.5)*vec2(uAsp,1.)*1.6;c*=1.-.16*smoothstep(.45,1.05,length(v));}
gl_FragColor=vec4(c,1.);}` };

const RUIDO_GLSL = `float rz_h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rz_n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rz_h(i),rz_h(i+vec2(1,0)),f.x),mix(rz_h(i+vec2(0,1)),rz_h(i+vec2(1,1)),f.x),f.y);}
float rz_fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*rz_n(p);p*=2.03;a*=.5;}return s;}`;

/** Monta os efeitos. Devolve { liga(nome, bool), flags, composer, desliga() }. */
export async function ligaEfeitos({ THREE, renderer, cena, camera, hdri = null, hdriForca = .12, foco = null, sol = null, flags = null, janela = globalThis } = {}) {
  if (!renderer) renderer = Object.values(janela).find(v => v && v.isWebGLRenderer);
  if (!THREE || !renderer || !cena || !camera) throw new Error('ligaEfeitos: precisa de THREE, renderer, cena e camera (window.__cena = {THREE, cena, camera, renderer})');
  const F = flagsDe(janela.location && janela.location.search, flags), r = renderer;
  const sz = r.getSize(new THREE.Vector2()), W = sz.x, H = sz.y, pr = r.getPixelRatio();
  // céu HDRI (só se a cena ainda não tem ambiente)
  let envTex = null; const envAntes = cena.environment, envIntAntes = cena.environmentIntensity;
  if (hdri && !cena.environment) { try { const ld = new HDRLoader(); ld.setDataType(THREE.HalfFloatType);
    const tx = hdri.length < 2000 /* curto = endereço; longo = base64 */ ? await ld.loadAsync(hdri) : (() => { const d = ld.parse(b64(hdri.replace(/^data:[^,]*,/, ''))); const t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.needsUpdate = true; return t; })();
    tx.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(r); envTex = pm.fromEquirectangular(tx).texture; tx.dispose(); pm.dispose(); } catch (e) { console.warn('efeitos: HDRI não carregou', e); } }
  // compositor
  const comp = new EffectComposer(r); comp.setPixelRatio(pr); comp.setSize(W, H);
  const rp = new RenderPass(cena, camera), ao = new GTAOPass(cena, camera, W, H); ao.blendIntensity = .45; ao.updateGtaoMaterial({ radius: .22 });
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .14, .35, .96), bokeh = new BokehPass(cena, camera, { focus: 3, aperture: .0004, maxblur: .005 });
  const U = THREE.UniformsUtils.clone(FIN.uniforms); U.uSol.value = new THREE.Vector2(); U.uBlur.value = new THREE.Vector2(); U.uAsp.value = W / H;
  const fin = new ShaderPass({ ...FIN, uniforms: U });
  [rp, ao, bloom, bokeh, fin].forEach(p => comp.addPass(p));
  for (const rt of [comp.renderTarget1, comp.renderTarget2]) { rt.isXRRenderTarget = true; rt.texture.colorSpace = THREE.SRGBColorSpace; }
  // esconde do AO o que faz faixa escura (sprites, contornos BackSide, Basic): o GTAOPass já ignora o que não é Mesh opaco; o resto é a cena.
  // NATIVO (28/12, nota do Asaiah: "sombra quadrada só no Tito"): o AO enxergava o contorno preto (casco BackSide) dos
  // personagens e pintava uma caixa escura atrás deles. Agora, só durante o AO, somem: contornos BackSide, materiais Basic,
  // transparentes e aditivos (feixes, halos, partículas). Vale para toda cena que usa ligaEfeitos.
  { const fora = m => { const x = [].concat(m.material)[0]; return !x || x.side === THREE.BackSide || x.isMeshBasicMaterial || x.transparent || x.blending === THREE.AdditiveBlending || /contorno/i.test(m.name || ''); };
    const rAO = ao.render.bind(ao); ao.render = (...a) => { const esc = []; cena.traverse(o => { if ((o.isMesh || o.isPoints || o.isSprite || o.isLine) && o.visible && (!o.isMesh || fora(o))) { o.visible = false; esc.push(o); } });
      try { return rAO(...a); } finally { esc.forEach(o => o.visible = true); } }; }
  const ctx = { THREE, r, cena, camera, F, refl: [], ruido: [], uRuido: { value: 1 }, solDir: new THREE.Vector3(6, 7, -4).normalize() };
  const reflRT = new THREE.WebGLRenderTarget(Math.round(W * pr / 2), Math.round(H * pr / 2), { type: THREE.HalfFloatType }); reflRT.isXRRenderTarget = true; reflRT.texture.colorSpace = THREE.SRGBColorSpace; ctx.reflRT = reflRT;
  const rr = r.render.bind(r); ctx.rr = rr; let dentro = false;
  const achaSol = () => { if (sol) return sol; let s = null; cena.traverse(o => { if (!s && o.isDirectionalLight) s = o; }); return s; };
  const vA = new THREE.Vector3(), vB = new THREE.Vector3(), mbP = new THREE.Vector3(), BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
  const reflCam = new THREE.PerspectiveCamera(); let mbPrev = null, tAgora = 0;
  const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function antes(ca) {
    const s = achaSol(); if (s) { s.updateMatrixWorld(); s.target.updateMatrixWorld(); ctx.solDir.setFromMatrixPosition(s.matrixWorld).sub(vA.setFromMatrixPosition(s.target.matrixWorld)).normalize(); }
    // foco: distância até o alvo (função, objeto ou número); sem alvo, o centro da cena à frente da câmera
    let f = typeof foco === 'function' ? foco() : foco; if (f && f.isObject3D) f = ca.position.distanceTo(f.getWorldPosition(vA)); bokeh.uniforms.focus.value = typeof f === 'number' ? f : 3;
    // reflexos planares
    for (const R of ctx.refl) { R.u.uReflK.value = 0; if (!F.refl || !R.malha.visible) continue; const Y = R.y;
      ca.updateMatrixWorld(); reflCam.copy(ca); reflCam.position.y = 2 * Y - ca.position.y;
      ca.getWorldDirection(vA).add(ca.position); vA.y = 2 * Y - vA.y; vB.set(0, 1, 0).applyQuaternion(ca.quaternion); vB.y = -vB.y; reflCam.up.copy(vB); reflCam.lookAt(vA);
      reflCam.updateMatrixWorld(); reflCam.projectionMatrix.copy(ca.projectionMatrix); reflCam.projectionMatrixInverse.copy(ca.projectionMatrixInverse);
      R.u.uReflM.value.copy(BIAS).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
      const esc = [R.malha, ...R.esconder].filter(o => o.visible); esc.forEach(o => o.visible = false);
      const rtAnt = r.getRenderTarget(), cp = r.clippingPlanes; r.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -Y + .005)]; r.setRenderTarget(reflRT); rr(cena, reflCam); r.setRenderTarget(rtAnt); r.clippingPlanes = cp;
      esc.forEach(o => o.visible = true); R.u.tRefl.value = reflRT.texture; R.u.uReflK.value = 1; }
    // raios de sol (só com o sol na tela ou perto)
    mbP.copy(ctx.solDir).multiplyScalar(200).add(ca.position).project(ca);
    const fora = Math.max(Math.abs(mbP.x), Math.abs(mbP.y)); U.uSolK.value = F.scat && s && mbP.z < 1 ? 1 - sm((fora - 1.2) / 1.3) : 0; U.uSol.value.set(mbP.x * .5 + .5, mbP.y * .5 + .5);
    // desfoque de movimento barato: giro da câmera desde o quadro anterior (só no quadro seguinte do mesmo plano)
    U.uBlur.value.set(0, 0); const tn = janela.__tn ?? tAgora, cortes = janela.CORTES || [];
    if (F.mblur && mbPrev && tn > mbPrev.t && tn - mbPrev.t < .1 && !cortes.some(c => c > mbPrev.t && c <= tn)) {
      ca.getWorldDirection(mbP).multiplyScalar(60).add(ca.position); const a = mbP.clone().applyMatrix4(mbPrev.vp), b = mbP.clone().project(ca);
      U.uBlur.value.set((b.x - a.x) * .5, (b.y - a.y) * .5); const L = U.uBlur.value.length(); if (L > .015) U.uBlur.value.multiplyScalar(.015 / L); }
    ca.updateMatrixWorld(); mbPrev = { t: tn, vp: new THREE.Matrix4().multiplyMatrices(ca.projectionMatrix, ca.matrixWorldInverse) };
    U.uGrade.value = F.grade ? 1 : 0; ctx.uRuido.value = F.ruido ? 1 : 0; aplicaMats(F);
    ao.enabled = F.ao; bloom.enabled = F.bloom; bokeh.enabled = F.dof;
    cena.environment = F.env && envTex ? envTex : envAntes; if (F.env && envTex) cena.environmentIntensity = hdriForca; else cena.environmentIntensity = envIntAntes;
  }
  function semFx() { aplicaMats(null); for (const R of ctx.refl) R.u.uReflK.value = 0; ctx.uRuido.value = 0; cena.environment = envAntes; cena.environmentIntensity = envIntAntes; }
  r.render = (sc, ca) => { if (dentro || sc !== cena || !ca || !ca.isCamera) return rr(sc, ca);
    if (!F.fx) { semFx(); return rr(sc, ca); }
    dentro = true; try { rp.camera = ao.camera = bokeh.camera = ca; antes(ca); comp.render(); } finally { dentro = false; } };
  // guarda o tempo do quadro (para o desfoque saber se é o quadro seguinte)
  if (typeof janela.renderAt === 'function' && !janela.renderAt.__fx) { const ra = janela.renderAt; janela.renderAt = t => { tAgora = t; return ra(t); }; janela.renderAt.__fx = true; }
  atual = ctx; pendRefl.splice(0).forEach(a => reflexoPlanar(...a)); pendRuido.splice(0).forEach(a => ruidoChao(...a)); pendVerniz.splice(0).forEach(a => verniz(...a));
  // a cena pode dizer onde há água/chão: __cena.agua = [malhas], __cena.chao = [malhas]
  const C = janela.__cena || {}; (C.agua || []).forEach(m => reflexoPlanar(m)); (C.chao || []).forEach(m => ruidoChao(m.material || m));
  // marcas de material na cena (userData): só o que estiver marcado muda
  cena.traverse(o => { const u = o.userData || {}; if (!o.isMesh) return;
    if (u.verniz) verniz(o, u.verniz === true ? {} : u.verniz); if (u.emissivo) emissivo(o, u.emissivo === true ? {} : u.emissivo); if (u.recorte) recorte(o, u.recorte === true ? {} : u.recorte); });
  aplicaMats(F.fx ? F : null);
  return { flags: F, composer: comp, ctx,
    liga(n, v) { if (n in F) F[n] = !!v; },
    desliga() { r.render = rr; semFx(); } };
}

/** Reflexo planar numa malha plana (água). y = altura da linha d'água (padrão: a da malha). esconder = coisas que ficam na água (espuma, anéis). */
export function reflexoPlanar(malha, { y = null, esconder = [], mistura = .5, distorcao = .035 } = {}) {
  if (!atual) { pendRefl.push([malha, { y, esconder, mistura, distorcao }]); return; }
  const { THREE } = atual, mat = malha.material; malha.updateMatrixWorld();
  const R = { malha, esconder, y: y ?? new THREE.Vector3().setFromMatrixPosition(malha.matrixWorld).y, u: { tRefl: { value: atual.reflRT.texture }, uReflM: { value: new THREE.Matrix4() }, uReflK: { value: 0 } } };
  atual.refl.push(R); const ant = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, rd) => { ant && ant(sh, rd); Object.assign(sh.uniforms, R.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uReflM;varying vec4 vReflP;varying vec3 vReflW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvReflW=(modelMatrix*vec4(transformed,1.)).xyz;vReflP=uReflM*vec4(vReflW,1.);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl;uniform float uReflK;varying vec4 vReflP;varying vec3 vReflW;')
      .replace('#include <fog_fragment>', `if(uReflK>0.){vec3 nW=normalize(inverseTransformDirection(normal,viewMatrix));if(nW.y<0.)nW=-nW;nW=normalize(mix(vec3(0.,1.,0.),nW,.6));
vec3 vv=normalize(cameraPosition-vReflW);float fr=.02+.98*pow(1.-clamp(dot(nW,vv),0.,1.),5.);
vec2 ru=vReflP.xy/vReflP.w+nW.xz*${distorcao.toFixed(4)};vec3 rf=texture2D(tRefl,ru).rgb;float k=clamp(fr*uReflK*.6,0.,${mistura.toFixed(3)});
gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,k);gl_FragColor.a=mix(gl_FragColor.a,1.,k*.8);}
#include <fog_fragment>`); };
  mat.needsUpdate = true; return R;
}

/** Ruído procedural no chão (manchas 3 m, detalhe 0,5 m, grão fino; rugosidade ±10%). Material Standard/Physical. */
export function ruidoChao(material, { escala = 1 } = {}) {
  if (!atual) { pendRuido.push([material, { escala }]); return; }
  const u = atual.uRuido, ant = material.onBeforeCompile;
  material.onBeforeCompile = (sh, rd) => { ant && ant(sh, rd); sh.uniforms.uRuido = u;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRzW;').replace('#include <project_vertex>', '#include <project_vertex>\nvRzW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRuido;varying vec3 vRzW;' + RUIDO_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec2 rzP=vRzW.xz/${(+escala).toFixed(3)};float rzA=rz_fbm(rzP*.32),rzB=rz_fbm(rzP*2.1+7.3),rzC=rz_n(rzP*23.);
if(uRuido>0.)diffuseColor.rgb*=(.85+.30*rzA)*(.93+.14*rzB)*(.95+.10*rzC);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
if(uRuido>0.)roughnessFactor=clamp(roughnessFactor*(.9+.2*rzB),.05,1.);`); };
  material.needsUpdate = true;
}

// ---------- MATERIAIS: verniz, emissivo, recorte. Cada um guarda o original e liga/desliga ao vivo pela flag.
function aplicaMats(F) { for (const M of MATS) M.aplica(!!(F && F.fx && F[M.tipo])); }
const matsDe = alvo => alvo.isMesh ? [].concat(alvo.material) : [alvo];
/** Verniz (clearcoat): camada de brilho molhado por cima (pele de orca molhada, carro, fruta). Converte Standard→Physical copiando tudo (cor igual). */
export function verniz(alvo, { forca = 1, aspereza = .08, THREE = null } = {}) {
  const regs = [];
  const troca = (m, novo) => { if (alvo.isMesh) { if (Array.isArray(alvo.material)) alvo.material = alvo.material.map(x => x === m ? novo : x); else alvo.material = novo; } };
  for (const m of matsDe(alvo)) { if (!m.isMeshStandardMaterial) continue; let ph = m;
    if (!m.isMeshPhysicalMaterial) { const T = THREE || (atual && atual.THREE); if (!T) { pendVerniz.push([alvo, { forca, aspereza }]); return []; }
      ph = new T.MeshPhysicalMaterial(); T.MeshStandardMaterial.prototype.copy.call(ph, m); ph.defines = { STANDARD: '', PHYSICAL: '' };
      ph.onBeforeCompile = m.onBeforeCompile; ph.customProgramCacheKey = m.customProgramCacheKey; ph.clearcoat = 0; ph.clearcoatRoughness = 0; troca(m, ph); }
    const orig = { cc: ph.clearcoat, cr: ph.clearcoatRoughness }; regs.push({ m, ph });
    MATS.push({ tipo: 'verniz', aplica(on) { const cc = on ? forca : orig.cc; if (ph.clearcoat !== cc) { if ((ph.clearcoat > 0) !== (cc > 0)) ph.needsUpdate = true; ph.clearcoat = cc; } ph.clearcoatRoughness = on ? aspereza : orig.cr;
      if (alvo.isMesh && ph !== m) troca(on ? m : ph, on ? ph : m); } }); }
  if (atual) aplicaMats(atual.F.fx ? atual.F : null); return regs.map(r => r.ph);
}
/** Emissivo: olhos, telas, lâmpadas brilham sozinhos (sem luz) e, acima de ~1, acendem o bloom. */
export function emissivo(alvo, { cor = null, forca = 2, mapa = null } = {}) {
  for (const m of matsDe(alvo)) { if (!m.emissive) continue; const o = { c: m.emissive.clone(), k: m.emissiveIntensity, map: m.emissiveMap };
    const c = cor != null ? m.emissive.clone().set(cor) : (m.color ? m.color.clone() : m.emissive.clone().setRGB(1, 1, 1));
    MATS.push({ tipo: 'emissivo', aplica(on) { if (on) { m.emissive.copy(c); m.emissiveIntensity = forca; if (mapa && m.emissiveMap !== mapa) { m.emissiveMap = mapa; m.needsUpdate = true; } }
      else { m.emissive.copy(o.c); m.emissiveIntensity = o.k; if (mapa && m.emissiveMap !== o.map) { m.emissiveMap = o.map; m.needsUpdate = true; } } } }); }
  if (atual) aplicaMats(atual.F.fx ? atual.F : null);
}
/** Recorte (alpha map): textura em tons de cinza decide onde a malha existe (folha, pelo, espuma, grade). Borda lisa com alphaToCoverage (precisa antialias). */
export function recorte(alvo, { mapa = null, limiar = .5, cobertura = true } = {}) {
  for (const m of matsDe(alvo)) { const o = { am: m.alphaMap, at: m.alphaTest, ac: m.alphaToCoverage, side: m.side }; const am = mapa || m.alphaMap; if (!am) { console.warn('recorte: sem mapa'); continue; }
    MATS.push({ tipo: 'recorte', aplica(on) { const n = on ? { am, at: limiar, ac: cobertura } : o; if (m.alphaMap !== n.am || m.alphaTest !== n.at || m.alphaToCoverage !== n.ac) { m.alphaMap = n.am; m.alphaTest = n.at; m.alphaToCoverage = n.ac; m.needsUpdate = true; } } }); }
  if (atual) aplicaMats(atual.F.fx ? atual.F : null);
}
