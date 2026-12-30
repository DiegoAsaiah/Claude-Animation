/**
 * MOTOR DE PERSONAGEM 2D PADRÃO (v15 · 3 ângulos completos, zero flicker)
 * Copiar para `shorts/<proj>/personagem-2d.js` e adaptar estilos de roupa/cabelo se necessário.
 *
 * criaPersonagem2D(fnPose, cfg):
 * - cfg: { nome, escala (criança ~0.82, adulto ~1.12), estilo ('tito'|'dudu'|'pai'|'valdo'|novo),
 *          pele, peleSombra, cabelo, corOlho, blusa, blusaEsc, calca, sapato }
 * - fnPose(t) retorna:
 *   walk, walkAmp, lean, legL, legR, armR: [ombro, ant, mao], armL: [ombro, ant, mao],
 *   headRot, lookX, lookY, browUp, browTilt, eyeClosed, sweat, pop, flipX, whistle,
 *   mouthOpen (0..1), mouthCurve (< -0.15 triste), mouthShock, mouthGrimace, mouthAngry,
 *   pupilShock (pupila minúscula de susto), backView (costas), sideView ('right'|'left' — gira CORPO INTEIRO!)
 *   eyeSpiral (olhos em espiral girando: tontura/confusão), eyeX (olhos em X: nocaute/derrota),
 *   mouthSmirk (sorriso de lado: 1 = canto direito sobe, -1 = canto esquerdo; 0/omitido = desligado)
 *   Todos os campos novos são opcionais e desligados por padrão (poses antigas não mudam).
 *   Prioridade dos olhos: eyeClosed/piscada > eyeX > eyeSpiral > olho normal.
 *   Prioridade da boca: mouthOpen > mouthShock > mouthAngry > mouthGrimace > mouthSmirk > triste > lábios.
 *
 * MOVIMENTO (v16, tudo opcional e DESLIGADO por padrão — poses antigas não mudam):
 *   footPlant (true): pé plantado na caminhada — o pé de apoio fica parado no chão enquanto o corpo passa (IK de 2 ossos
 *     coxa+canela, sola reta). Use com sideView. O avanço vem de walkDist (metros de MUNDO andados para a frente, a cena
 *     calcula da própria posição, ex.: Math.abs(x(t) - x0)); sem walkDist, a fase vem de walk e a cena tem que mover o
 *     boneco a velocidadeCaminhada(rate, escala, stride) m/s (rate = quanto walk cresce por segundo). stride (local, padrão
 *     .16 × walkAmp até 1) = comprimento de um passo; walkAmp continua ligando/desligando a caminhada.
 *   moodBlink (t ou [t...]): instantes em que a expressão troca — os olhos fecham 1 quadro antes, no quadro e 1 depois
 *     (cfg.fps, padrão 30) e escondem o "pulo" da troca. Helper: ...humor(t, [[0, {mouthCurve:.3}], [12.3, {mouthAngry:1}]]).
 *   headLead (s, ou cfg.headLead): a CABEÇA vira (sideView/flipX/backView) esse tempo ANTES do corpo; ~.12–.2 s = 1 beat.
 *     A pose é lida de novo em t + headLead, então fnPose tem que ser função pura de t.
 *   grip ({ D: {obj, grip, ancora, angulo, reto, legivel, para}, E: {...} }): objeto na mão, seguindo o pulso.
 *     grip 'wrap' (punho fechado por cima: cabo, alça; padrão), 'pinch' (ponta dos dedos, objeto na frente: folha, prato),
 *     'rest' (apoiado na palma aberta, fica em pé). ancora [x, y] = ponto do OBJETO (coords locais dele) que vai na pegada;
 *     angulo (rad) gira o objeto em volta da âncora; reto (padrão só em 'rest') mantém o objeto em pé no mundo; legivel
 *     desfaz o espelho de flipX (texto no objeto). Sem a chave do lado, solta (vai para 'para' mantendo a posição, ou some
 *     da mão). Mesma coisa por código: P.segura(obj, { mao:'D', grip, ancora }), P.solta('D'), P.maoPos('D') → Vector3 do
 *     ponto da pegada no mundo (use em __cena.segurados do checa-quadro.mjs).
 *   Ideias de haiderfarooq3/toon-pov (SKILL.md: Motion, Grips) e edenfunf/reelmimic (paper-cutout/src/cast.js: IK de perna,
 *   moods() com troca no piscar, walkSpeed), ambos MIT; código reescrito para este motor.
 */
import * as THREE from 'three';

const INK = '#231610';

function svgTex(svgBody, w = 256, h = 256) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${svgBody}</svg>`;
  const img = new Image();
  const tex = new THREE.Texture(img);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  img.onload = () => { tex.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return tex;
}

function svgMesh(name, svgBody, wWorld, hWorld, pivX = 0.5, pivY = 0.5, svgW = 256, svgH = 256, z = 0, cast = true) {
  const geo = new THREE.PlaneGeometry(wWorld, hWorld);
  geo.translate((0.5 - pivX) * wWorld, (0.5 - pivY) * hWorld, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: svgTex(svgBody, svgW, svgH),
    transparent: true,
    alphaTest: 0.12,
    roughness: 0.78,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.position.z = z;
  m.castShadow = cast;
  m.receiveShadow = false;
  return m;
}

// Velocidade (m/s de mundo) que a cena deve mover o boneco com footPlant SEM walkDist, para o pé não deslizar.
// rate = quanto p.walk cresce por segundo; stride = o mesmo da pose (padrão .16 × walkAmp até 1).
export function velocidadeCaminhada(rate, escala = 1, stride = 0.16) { return rate * stride / Math.PI * escala; }

// Troca de expressão escondida no piscar: chaves = [[t0, {campos}], [t1, {campos}], ...] (em ordem).
// Retorna os campos da chave atual + moodBlink com os instantes de troca. Uso: return { ...base, ...humor(t, chaves) }.
export function humor(t, chaves) {
  let i = 0; while (i + 1 < chaves.length && t >= chaves[i + 1][0]) i++;
  return { ...chaves[i][1], moodBlink: chaves.slice(1).map(c => c[0]) };
}

function grp(name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  return g;
}

export function criaPersonagem2D(fnPose, cfg = {}) {
  const pele = cfg.pele || '#c8865c';
  const peleSombra = cfg.peleSombra || '#ab6d46';
  const blusa = cfg.blusa || '#1d8a99';
  const blusaEsc = cfg.blusaEsc || '#156975';
  const calca = cfg.calca || '#2e3545';
  const sapato = cfg.sapato || '#242933';
  const cabelo = cfg.cabelo || '#261a14';
  const corOlho = cfg.corOlho || '#8d5222';
  const estilo = cfg.estilo || 'tito'; // 'tito' | 'dudu' | 'pai' | 'valdo'
  const escala = cfg.escala ?? 1.0;

  const raiz = grp(cfg.nome || 'personagem');
  raiz.scale.setScalar(escala);
  const corpo = grp('Corpo', 0, 0, 0);
  raiz.add(corpo);

  const tronco = grp('Tronco', 0, 0.44, 0);
  corpo.add(tronco);

  let torsoSvg = `
    <!-- Tito: Moletom ciano com faixa mostarda, cordões e bolso canguru -->
    <path d="M62 28 Q128 18 194 28 L206 234 Q128 242 50 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M56 104 L200 104 L202 136 L54 136 Z" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
    <path d="M98 28 Q128 54 158 28" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <line x1="112" y1="42" x2="110" y2="86" stroke="#fffdf7" stroke-width="7" stroke-linecap="round"/>
    <line x1="144" y1="42" x2="146" y2="86" stroke="#fffdf7" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 166 L172 166 L182 224 L74 224 Z" fill="${blusaEsc}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  `;
  if (estilo === 'dudu') {
    torsoSvg = `
      <!-- Dudu: Suéter mostarda com listra verde-musgo + apito de madeira pendurado no cordão -->
      <path d="M64 28 Q128 18 192 28 L202 234 Q128 242 54 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M58 118 L198 118 L200 148 L56 148 Z" fill="#2f855a" stroke="${INK}" stroke-width="7"/>
      <path d="M94 28 Q128 58 162 28" fill="#fff7e6" stroke="${INK}" stroke-width="8"/>
      <path d="M104 34 L128 114 L152 34" fill="none" stroke="#5a3a29" stroke-width="5"/>
      <rect x="114" y="108" width="28" height="18" rx="7" fill="#c98e55" stroke="${INK}" stroke-width="6"/>
    `;
  } else if (estilo === 'pai') {
    torsoSvg = `
      <!-- Seu Marcos (Pai): Camisa creme + macacão azul-oficina com bolso de ferramentas -->
      <path d="M62 28 Q128 18 194 28 L206 234 Q128 242 50 234 Z" fill="#f3e5cc" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M74 86 L182 86 L196 236 L60 236 Z" fill="${blusa}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="82" y="28" width="22" height="66" fill="${blusa}" stroke="${INK}" stroke-width="8"/>
      <rect x="152" y="28" width="22" height="66" fill="${blusa}" stroke="${INK}" stroke-width="8"/>
      <circle cx="93" cy="96" r="7" fill="#ffd166" stroke="${INK}" stroke-width="4"/>
      <circle cx="163" cy="96" r="7" fill="#ffd166" stroke="${INK}" stroke-width="4"/>
      <rect x="96" y="136" width="64" height="46" rx="8" fill="${blusaEsc}" stroke="${INK}" stroke-width="7"/>
    `;
  } else if (estilo === 'valdo') {
    torsoSvg = `
      <!-- Seu Valdo: Terno ameixa luxuoso com gravata dourada e faixa de colecionador -->
      <path d="M60 28 Q128 18 196 28 L208 234 Q128 242 48 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M98 26 L128 112 L158 26 Z" fill="#fffdf7" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M120 42 L136 42 L140 120 L128 138 L116 120 Z" fill="#f4b942" stroke="${INK}" stroke-width="6"/>
      <path d="M66 64 L194 190 L182 214 L54 88 Z" fill="#ffd166" stroke="${INK}" stroke-width="7"/>
    `;
  }
  const troncoFrente = svgMesh('Malha_Tronco', torsoSvg, 0.34, 0.36, 0.5, 0.06, 256, 256, 0.012, true);
  tronco.add(troncoFrente);

  // Tronco em perfil lateral (olhando para a direita)
  let torsoPerfilSvg = `
    <path d="M84 28 Q128 18 176 30 L186 234 Q128 242 74 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M80 104 L182 104 L184 136 L78 136 Z" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
    <line x1="158" y1="40" x2="162" y2="86" stroke="#fffdf7" stroke-width="7" stroke-linecap="round"/>
    <path d="M126 166 L180 166 L184 224 L120 224 Z" fill="${blusaEsc}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  `;
  if (estilo === 'dudu') {
    torsoPerfilSvg = `
      <path d="M84 28 Q128 18 174 30 L184 234 Q128 242 76 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M80 118 L180 118 L182 148 L78 148 Z" fill="#2f855a" stroke="${INK}" stroke-width="7"/>
    `;
  } else if (estilo === 'pai') {
    torsoPerfilSvg = `
      <path d="M82 28 Q128 18 176 30 L186 234 Q128 242 74 234 Z" fill="#f3e5cc" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M82 86 L180 86 L186 236 L74 236 Z" fill="${blusa}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="118" y="28" width="24" height="66" fill="${blusa}" stroke="${INK}" stroke-width="8"/>
    `;
  } else if (estilo === 'valdo') {
    torsoPerfilSvg = `
      <path d="M80 28 Q128 18 178 30 L188 234 Q128 242 72 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M86 72 L182 184 L172 208 L76 96 Z" fill="#ffd166" stroke="${INK}" stroke-width="7"/>
    `;
  }
  const troncoPerfil = svgMesh('Malha_Tronco_Perfil', torsoPerfilSvg, 0.34, 0.36, 0.5, 0.06, 256, 256, 0.012, true);
  troncoPerfil.visible = false;
  tronco.add(troncoPerfil);

  // Quadril com separação Z ampla (zero flicker na cintura!)
  const quadril = grp('Quadril', 0, 0.02, 0.020);
  tronco.add(quadril);
  const qSvg = estilo === 'tito'
    ? `<rect x="44" y="88" width="168" height="92" rx="22" fill="${calca}" stroke="${INK}" stroke-width="11"/>`
    : `<rect x="48" y="96" width="160" height="76" rx="18" fill="${calca}" stroke="${INK}" stroke-width="11"/>`;
  const quadrilFrente = svgMesh('Malha_Quadril', qSvg, 0.34, 0.18, 0.5, 0.65, 256, 256, 0.006, true);
  const qPerfilSvg = `<rect x="72" y="88" width="114" height="88" rx="22" fill="${calca}" stroke="${INK}" stroke-width="11"/>`;
  const quadrilPerfil = svgMesh('Malha_Quadril_Perfil', qPerfilSvg, 0.34, 0.18, 0.5, 0.65, 256, 256, 0.006, true);
  quadrilPerfil.visible = false;
  quadril.add(quadrilFrente, quadrilPerfil);

  function fazPerna(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const x = esq ? 0.068 : -0.068;
    const isCalcaComprida = estilo !== 'tito';

    const coxa = grp(`Coxa ${ladoF}`, x, -0.03, esq ? -0.018 : -0.012);
    coxa.add(svgMesh(`Malha_Coxa_${ladoF}`, `<rect x="76" y="10" width="104" height="232" rx="28" fill="${calca}" stroke="${INK}" stroke-width="13"/>`, 0.145, 0.21, 0.5, 0.86, 256, 256, 0, true));

    const canela = grp(`Canela ${ladoF}`, 0, -0.155, -0.006);
    const canFill = isCalcaComprida ? calca : pele;
    canela.add(svgMesh(`Malha_Canela_${ladoF}`, `<rect x="82" y="0" width="92" height="240" rx="24" fill="${canFill}" stroke="${INK}" stroke-width="13"/><rect x="90" y="0" width="76" height="44" fill="${canFill}"/>`, 0.135, 0.22, 0.5, 0.90, 256, 256, 0, true));

    const pe = grp(`Pé ${lado}`, 0, -0.185, 0.010);
    const peFrente = svgMesh(`Malha_Pe_${lado}`, `<path d="M44 128 Q44 74 128 74 Q212 74 212 128 Q212 168 182 174 L74 174 Q44 168 44 128 Z" fill="${sapato}" stroke="${INK}" stroke-width="13"/><path d="M52 146 Q128 156 204 146 L200 172 Q128 180 56 172 Z" fill="#ffffff" stroke="${INK}" stroke-width="10"/>`, 0.165, 0.105, 0.5, 0.62, 256, 256, 0, true);
    const pePerfil = svgMesh(`Malha_Pe_Perfil_${lado}`, `<path d="M44 134 Q48 76 114 78 Q178 80 226 126 Q236 158 206 172 L62 172 Q42 164 44 134 Z" fill="${sapato}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="M48 148 Q138 156 222 146 L216 172 Q132 178 54 172 Z" fill="#ffffff" stroke="${INK}" stroke-width="10"/>`, 0.185, 0.105, 0.36, 0.62, 256, 256, 0, true);
    pePerfil.visible = false;
    pe.add(peFrente, pePerfil);

    canela.add(pe); coxa.add(canela); quadril.add(coxa);
    return { coxa, canela, pe, peFrente, pePerfil };
  }
  const pernaE = fazPerna('esquerdo');
  const pernaD = fazPerna('direito');

  // Ombros ancorados dentro do tronco (sx = ±0.104, pivY = 0.86) + camadas Z amplas
  function fazBraco(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const sx = esq ? 0.104 : -0.104;
    const ombro = grp(`Ombro ${lado}`, sx, 0.295, esq ? 0.032 : 0.026);
    const braco = grp(`Braço ${lado}`, 0, 0, 0);
    const mangaCor = estilo === 'pai' ? '#f3e5cc' : blusa;
    const brSvg = `
      <path d="M84 44 L172 44 L170 246 L86 246 Z" fill="${pele}"/>
      <line x1="84" y1="120" x2="86" y2="246" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <line x1="172" y1="120" x2="170" y2="246" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <path d="M72 46 Q72 8 128 8 Q184 8 184 46 L186 138 Q128 148 70 138 Z" fill="${mangaCor}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
    `;
    braco.add(svgMesh(`Malha_Braco_${lado}`, brSvg, 0.145, 0.195, 0.5, 0.86, 256, 256, 0, true));

    const cotovelo = grp(`Cotovelo ${lado}`, 0, -0.145, 0.005);
    const ant = grp(`Antebraço ${lado}`, 0, 0, 0);
    const antSvg = `
      <circle cx="128" cy="36" r="44" fill="${pele}"/>
      <rect x="84" y="36" width="88" height="202" fill="${pele}"/>
      <line x1="84" y1="36" x2="86" y2="238" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <line x1="172" y1="36" x2="170" y2="238" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    `;
    ant.add(svgMesh(`Malha_Antebraco_${lado}`, antSvg, 0.135, 0.165, 0.5, 0.86, 256, 256, 0, true));

    const punho = grp(`Punho ${lado}`, 0, -0.132, 0.005);
    const mao = grp(`Mão ${ladoF}`, 0, 0, 0);
    const palma = grp(`Palma ${ladoF}`, 0, 0, 0);
    const tx = esq ? 72 : 184;
    const palmaSvg = `
      <circle cx="128" cy="116" r="58" fill="${pele}" stroke="${INK}" stroke-width="14"/>
      <ellipse cx="${tx}" cy="108" rx="22" ry="30" transform="rotate(${esq ? -25 : 25} ${tx} 108)" fill="${pele}" stroke="${INK}" stroke-width="12"/>
      <rect x="82" y="34" width="92" height="54" fill="${pele}"/>
    `;
    palma.add(svgMesh(`Malha_Palma_${ladoF}`, palmaSvg, 0.125, 0.125, 0.5, 0.72, 256, 256, 0, true));

    const ind = grp(`Indicador ${lado}`, 0, -0.055, 0.004);
    const indHit = new THREE.Mesh(
      new THREE.PlaneGeometry(0.04, 0.04),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    indHit.name = `Ponta_Dedo_${lado}`;
    ind.add(indHit);

    palma.add(ind); mao.add(palma); punho.add(mao); ant.add(punho); cotovelo.add(ant); braco.add(cotovelo); ombro.add(braco); tronco.add(ombro);
    return { ombro, braco, cotovelo, ant, punho, mao, palma, ind };
  }
  const bracoE = fazBraco('esquerdo');
  const bracoD = fazBraco('direito');

  // Apito de madeira grande e bem visível na mão direita do Dudu quando levanta!
  let apitoMao = null;
  if (estilo === 'dudu') {
    const apitoSvg = `
      <path d="M56 116 Q56 88 94 88 L158 88 Q174 88 174 108 L216 108 Q232 108 232 126 Q232 144 216 144 L174 144 L174 152 Q174 172 130 172 Q56 172 56 116 Z" fill="#d4924c" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>
      <circle cx="108" cy="128" r="18" fill="#5e3a1c" stroke="${INK}" stroke-width="8"/>
      <line x1="146" y1="88" x2="146" y2="168" stroke="${INK}" stroke-width="10"/>
    `;
    apitoMao = svgMesh('apito_mao', apitoSvg, 0.175, 0.175, 0.5, 0.5, 256, 256, 0.024, false);
    apitoMao.position.set(-0.02, -0.055, 0.024);
    apitoMao.visible = false;
    bracoD.palma.add(apitoMao);
  }

  // Relógio de bolso dourado no pulso do Seu Valdo
  if (estilo === 'valdo') {
    const relSvg = `
      <circle cx="128" cy="128" r="76" fill="#ffd166" stroke="${INK}" stroke-width="16"/>
      <circle cx="128" cy="128" r="54" fill="#fffdf5" stroke="${INK}" stroke-width="8"/>
      <line x1="128" y1="128" x2="128" y2="86" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
      <line x1="128" y1="128" x2="162" y2="128" stroke="#d93829" stroke-width="10" stroke-linecap="round"/>
    `;
    const rel = svgMesh('relogio_pulso', relSvg, 0.075, 0.075, 0.5, 0.5, 256, 256, 0.016, false);
    rel.position.set(0, -0.10, 0.016);
    rel.userData.emissivo = { cor: '#ffd166', forca: 0.9 };
    bracoD.ant.add(rel);
  }

  const pescoco = grp('Pescoço', 0, 0.31, 0.045);
  tronco.add(pescoco);
  const cabeca = grp('Cabeça', 0, 0.02, 0.005);
  pescoco.add(cabeca);

  let cabecaSvg = `
    <circle cx="50" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
    <circle cx="270" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
    <ellipse cx="160" cy="162" rx="110" ry="96" fill="${pele}" stroke="${INK}" stroke-width="10"/>
    <ellipse cx="88" cy="200" rx="20" ry="11" fill="#e56f6f" opacity="0.38"/>
    <ellipse cx="232" cy="200" rx="20" ry="11" fill="#e56f6f" opacity="0.38"/>
  `;
  if (estilo === 'tito') {
    cabecaSvg += `
      <path d="M52 124 Q50 100 72 98 L72 126 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <path d="M268 124 Q270 100 248 98 L248 126 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <path d="M54 94 Q66 16 160 14 Q254 16 266 94 Z" fill="#8f2d3c" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M46 92 Q160 72 274 92 Q270 110 160 102 Q50 110 46 92 Z" fill="#5e1b26" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="160" cy="48" r="12" fill="#f4b942" stroke="${INK}" stroke-width="6"/>
    `;
  } else if (estilo === 'dudu') {
    cabecaSvg += `
      <!-- Cabelo castanho bagunçadinho acima dos olhos -->
      <path d="M52 114 Q62 34 160 28 Q258 34 268 114 Q216 84 160 90 Q104 84 52 114 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M138 30 L154 6 L168 30 L186 12 L192 34 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
    `;
  } else if (estilo === 'pai') {
    cabecaSvg += `
      <!-- Cabelo curto de pai (bigode fica em camada própria acima/na frente da boca!) -->
      <path d="M54 116 Q60 36 160 30 Q260 36 266 116 Q216 86 160 90 Q104 86 54 116 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
    `;
  } else if (estilo === 'valdo') {
    cabecaSvg += `
      <!-- Cartola/topete dourado elegante de colecionador bem acima dos olhos -->
      <path d="M54 106 Q160 78 266 106 L266 86 Q160 62 54 86 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <rect x="86" y="10" width="148" height="72" rx="14" fill="#3a2342" stroke="${INK}" stroke-width="10"/>
      <rect x="86" y="56" width="148" height="22" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
      <path d="M50 86 Q160 68 270 86 Q270 100 160 92 Q50 100 50 86 Z" fill="#3a2342" stroke="${INK}" stroke-width="9"/>
    `;
  }
  const cabecaFrente = svgMesh('Malha_Cabeca', cabecaSvg, 0.54, 0.48, 0.5, 0.14, 320, 280, 0, true);
  cabeca.add(cabecaFrente);

  // Olhos expressivos com íris colorida (sem castShadow e com Z bem espaçado -> zero flicker!)
  function fazOlho(lado, ox) {
    const ladoF = lado === 'esquerdo' ? 'esquerda' : 'direita';
    const olho = grp(`Olho ${lado}`, ox, 0.146, 0.010);
    const branco = svgMesh(`Branco do olho ${lado}`, `<ellipse cx="128" cy="128" rx="92" ry="102" fill="#ffffff" stroke="${INK}" stroke-width="14"/>`, 0.112, 0.122, 0.5, 0.5, 256, 256, 0, false);
    const pupila = svgMesh(`Pupila ${ladoF}`, `
      <ellipse cx="128" cy="128" rx="76" ry="86" fill="${corOlho}" stroke="${INK}" stroke-width="8"/>
      <ellipse cx="128" cy="128" rx="46" ry="52" fill="#1a120e"/>
      <circle cx="154" cy="96" r="24" fill="#ffffff"/>
      <circle cx="102" cy="158" r="11" fill="#ffffff" opacity="0.85"/>
    `, 0.080, 0.088, 0.5, 0.5, 256, 256, 0.006, false);
    olho.add(branco, pupila);

    const palp = svgMesh(`Pálpebra ${ladoF} (fechada)`, `<path d="M36 132 Q128 178 220 132" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`, 0.112, 0.082, 0.5, 0.5, 256, 256, 0.018, false);
    palp.position.set(ox, 0.146, 0.018);
    palp.visible = false;

    const sobr = svgMesh(`Sobrancelha ${lado}`, `<path d="M36 156 Q128 96 220 156" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>`, 0.105, 0.052, 0.5, 0.5, 256, 256, 0.036, false);
    sobr.position.set(ox, 0.210, 0.036);

    // Olho em espiral (tontura) — girado por t em anima(); olho em X (nocaute)
    const espiral = grp(`Olho espiral ${lado}`, ox, 0.146, 0.012);
    const espBranco = svgMesh(`Branco espiral ${lado}`, `<ellipse cx="128" cy="128" rx="92" ry="102" fill="#ffffff" stroke="${INK}" stroke-width="14"/>`, 0.112, 0.122, 0.5, 0.5, 256, 256, 0, false);
    let dEsp = 'M128 128';
    for (let i = 1; i <= 40; i++) {
      const a = (i / 40) * 2.4 * Math.PI * 2;
      const r = (i / 40) * 70;
      dEsp += ` L${(128 + Math.cos(a) * r).toFixed(1)} ${(128 + Math.sin(a) * r).toFixed(1)}`;
    }
    const espLinha = svgMesh(`Espiral ${lado}`, `<path d="${dEsp}" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`, 0.100, 0.100, 0.5, 0.5, 256, 256, 0.004, false);
    espiral.add(espBranco, espLinha);
    espiral.visible = false;
    const olhoXm = svgMesh(`Olho X ${lado}`, `<path d="M58 58 L198 198 M198 58 L58 198" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`, 0.100, 0.100, 0.5, 0.5, 256, 256, 0.018, false);
    olhoXm.position.set(ox, 0.146, 0.018);
    olhoXm.visible = false;

    cabeca.add(olho, palp, sobr, espiral, olhoXm);
    return { olho, branco, pupila, palp, sobr, espiral, espLinha, olhoX: olhoXm };
  }
  const olhoD = fazOlho('direito', -0.066);
  const olhoE = fazOlho('esquerdo', 0.066);

  // Óculos redondos do Dudu
  let oculos = null;
  if (estilo === 'dudu') {
    const ocSvg = `
      <circle cx="88" cy="128" r="56" fill="#ffffff" fill-opacity="0.14" stroke="${INK}" stroke-width="11"/>
      <circle cx="232" cy="128" r="56" fill="#ffffff" fill-opacity="0.14" stroke="${INK}" stroke-width="11"/>
      <line x1="144" y1="128" x2="176" y2="128" stroke="${INK}" stroke-width="11"/>
    `;
    oculos = svgMesh('Oculos', ocSvg, 0.28, 0.14, 0.5, 0.5, 320, 256, 0.028, false);
    oculos.position.set(0, 0.146, 0.028);
    cabeca.add(oculos);
  }

  // Gotas de suor de nervosismo/choque
  const suor = svgMesh('Suor', `<path d="M210 56 Q230 92 210 112 Q190 92 210 56 Z" fill="#63c5ff" stroke="${INK}" stroke-width="9"/>`, 0.12, 0.12, 0.5, 0.5, 256, 256, 0.032, false);
  suor.position.set(0.11, 0.20, 0.032);
  suor.visible = false;
  cabeca.add(suor);

  // Nariz curvo de traço fino
  const nariz = svgMesh('Nariz', `
    <ellipse cx="128" cy="142" rx="34" ry="16" fill="${peleSombra}" opacity="0.55"/>
    <path d="M90 120 Q128 164 166 120" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
  `, 0.044, 0.036, 0.5, 0.5, 256, 256, 0.024, false);
  nariz.position.set(0, 0.106, 0.024);
  cabeca.add(nariz);

  // Boca (normal, aberta falando, preocupada, choque "O")
  const boca = grp('Boca', 0, 0.064, 0.020);
  const bocaAb = svgMesh('Boca aberta (dentes)', `
    <path d="M60 76 Q128 68 196 76 Q190 186 128 186 Q66 186 60 76 Z" fill="#8b1e24" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>
    <path d="M74 80 L182 80 L176 108 L80 108 Z" fill="#ffffff"/>
    <ellipse cx="128" cy="162" rx="38" ry="18" fill="#e86a76"/>
  `, 0.095, 0.072, 0.5, 0.5, 256, 256, 0.004, false);
  bocaAb.visible = false;

  const labios = svgMesh('Lábios (boca fechada)', `<path d="M54 40 Q128 96 202 40" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`, 0.088, 0.044, 0.5, 0.5, 256, 128, 0.004, false);
  const bocaTriste = svgMesh('Boca preocupada', `<path d="M40 72 Q68 42 96 72 T152 72 T216 72" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>`, 0.095, 0.044, 0.5, 0.5, 256, 128, 0.004, false);
  bocaTriste.visible = false;
  const bocaChoque = svgMesh('Boca choque', `<ellipse cx="128" cy="128" rx="44" ry="56" fill="#8b1e24" stroke="${INK}" stroke-width="16"/><ellipse cx="128" cy="160" rx="22" ry="14" fill="#e86a76"/>`, 0.068, 0.074, 0.5, 0.5, 256, 256, 0.004, false);
  bocaChoque.visible = false;
  const bocaGrimace = svgMesh('Boca tensa', `<rect x="44" y="64" width="168" height="72" rx="24" fill="#ffffff" stroke="${INK}" stroke-width="16"/><line x1="48" y1="100" x2="208" y2="100" stroke="${INK}" stroke-width="10"/><line x1="96" y1="68" x2="96" y2="132" stroke="${INK}" stroke-width="8"/><line x1="160" y1="68" x2="160" y2="132" stroke="${INK}" stroke-width="8"/>`, 0.096, 0.056, 0.5, 0.5, 256, 180, 0.004, false);
  bocaGrimace.visible = false;
  const bocaRaiva = svgMesh('Boca raiva', `<path d="M46 102 Q128 32 210 102" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`, 0.096, 0.048, 0.5, 0.5, 256, 128, 0.004, false);
  bocaRaiva.visible = false;
  // Sorriso de lado (smirk): canto direito sobe; espelhado por scale.x para o outro lado
  const bocaSmirk = svgMesh('Boca sorriso de lado', `<path d="M50 70 Q130 104 196 52 Q206 44 214 36" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>`, 0.090, 0.044, 0.5, 0.5, 256, 128, 0.004, false);
  bocaSmirk.visible = false;

  boca.add(bocaAb, labios, bocaTriste, bocaChoque, bocaGrimace, bocaRaiva, bocaSmirk);
  cabeca.add(boca);

  // Bigode do Pai em camada própria na frente e acima da boca (nunca fica atrás da boca!)
  let bigode = null;
  if (estilo === 'pai') {
    bigode = svgMesh('Bigode', `<path d="M36 138 Q88 86 128 122 Q168 86 220 138 Q168 164 128 144 Q88 164 36 138 Z" fill="${cabelo}" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>`, 0.165, 0.068, 0.5, 0.5, 256, 256, 0.030, false);
    bigode.position.set(0, 0.088, 0.030);
    cabeca.add(bigode);
  }

  // Modo COSTAS (over-the-shoulder estilo @Aprendendocomvitinho!)
  let costasSvg = `<ellipse cx="160" cy="162" rx="112" ry="98" fill="${cabelo}" stroke="${INK}" stroke-width="10"/>`;
  if (estilo === 'tito') {
    costasSvg = `
      <circle cx="50" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
      <circle cx="270" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
      <ellipse cx="160" cy="168" rx="108" ry="92" fill="${cabelo}" stroke="${INK}" stroke-width="10"/>
      <path d="M52 122 Q64 18 160 14 Q256 18 268 122 Z" fill="#8f2d3c" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="122" y="102" width="76" height="22" rx="10" fill="#5e1b26" stroke="${INK}" stroke-width="7"/>
    `;
  } else if (estilo === 'valdo') {
    costasSvg = `
      <ellipse cx="160" cy="168" rx="108" ry="92" fill="${cabelo}" stroke="${INK}" stroke-width="10"/>
      <rect x="86" y="10" width="148" height="72" rx="14" fill="#3a2342" stroke="${INK}" stroke-width="10"/>
      <rect x="86" y="56" width="148" height="22" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
      <path d="M50 86 Q160 68 270 86 Q270 100 160 92 Q50 100 50 86 Z" fill="#3a2342" stroke="${INK}" stroke-width="9"/>
    `;
  }
  const costasCab = svgMesh('Cabeca_Costas', costasSvg, 0.55, 0.49, 0.5, 0.14, 320, 280, 0.044, false);
  costasCab.visible = false;
  cabeca.add(costasCab);

  // Modo PERFIL LATERAL (andando/correndo estilo @Aprendendocomvitinho — corpo + cabeça 100% de perfil!)
  let perfilCabelo = '';
  let perfilExtra = '';
  if (estilo === 'tito') {
    perfilCabelo = `
      <!-- Cabelo na nuca e costeleta limpos acompanhando a curva da cabeça sob o boné -->
      <path d="M58 102 C46 132 50 176 74 206 Q92 198 104 176 Q112 146 122 104 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M114 102 L128 102 L124 148 Q114 144 110 132 Z" fill="${cabelo}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    `;
    perfilExtra = `
      <!-- Boné vinho de perfil com aba para frente -->
      <path d="M54 106 Q70 20 160 18 Q242 22 252 102 Z" fill="#8f2d3c" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M168 94 Q254 84 304 104 Q264 118 166 110 Z" fill="#5e1b26" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="158" cy="22" r="9" fill="#f4b942" stroke="${INK}" stroke-width="5"/>
    `;
  } else if (estilo === 'dudu') {
    perfilExtra = `<path d="M54 126 Q66 28 162 26 Q244 32 250 108 Q186 84 112 108 Q90 132 76 168 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  } else if (estilo === 'pai') {
    perfilExtra = `
      <path d="M56 126 Q68 32 160 30 Q242 36 248 108 Q184 86 112 110 Q90 132 78 166 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M214 190 Q252 178 264 202 Q238 214 212 204 Z" fill="${cabelo}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    `;
  } else if (estilo === 'valdo') {
    perfilCabelo = `<path d="M58 102 C48 134 52 170 76 196 Q94 186 102 162 Q108 136 114 102 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
    perfilExtra = `
      <rect x="86" y="10" width="144" height="72" rx="14" fill="#3a2342" stroke="${INK}" stroke-width="10"/>
      <rect x="86" y="56" width="144" height="22" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
      <path d="M50 86 Q160 68 272 86 Q270 100 160 92 Q50 100 50 86 Z" fill="#3a2342" stroke="${INK}" stroke-width="9"/>
    `;
  }
  const perfilSvg = `
    <!-- Cabeça de perfil contínua com nariz integrado -->
    <path d="M154 70 C94 70 52 112 52 164 C52 216 94 258 154 258 C206 258 242 228 248 184 Q276 172 248 152 C244 104 206 70 154 70 Z" fill="${pele}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
    ${perfilCabelo}
    <!-- Bochecha corada igual ao modo frontal -->
    <ellipse cx="198" cy="196" rx="18" ry="10" fill="#e56f6f" opacity="0.38"/>
    <!-- Olho lateral expressivo -->
    <ellipse cx="204" cy="146" rx="25" ry="31" fill="#ffffff" stroke="${INK}" stroke-width="9"/>
    <ellipse cx="213" cy="146" rx="14" ry="18" fill="${corOlho}"/>
    <circle cx="216" cy="146" r="8" fill="#1a120e"/>
    <circle cx="219" cy="136" r="5.5" fill="#ffffff"/>
    <circle cx="208" cy="156" r="2.8" fill="#ffffff" opacity="0.85"/>
    <!-- Sobrancelha expressiva -->
    <path d="M178 109 Q206 96 232 111" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
    <!-- Sorriso natural de perfil -->
    <path d="M206 208 Q228 220 242 204" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>
    <!-- Orelha lateral por cima da linha do cabelo -->
    <path d="M114 154 Q96 156 96 172 Q96 188 114 188" fill="${peleSombra}" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
    ${perfilExtra}
  `;
  const perfilCab = svgMesh('Cabeca_Perfil', perfilSvg, 0.56, 0.49, 0.5, 0.14, 320, 280, 0.046, false);
  perfilCab.visible = false;
  cabeca.add(perfilCab);

  function anima(t) {
    const p = (fnPose ? fnPose(t) : null) || {};
    const walkAmp = p.walkAmp || 0;
    const planta = !!p.footPlant && walkAmp > 0;
    const passo = (p.stride ?? 0.16 * Math.min(1, walkAmp)) || 0.16;
    let step = p.walk || 0;
    if (planta && p.walkDist != null) step = Math.PI * (p.walkDist / escala) / passo;
    const breathe = Math.sin(t * 2.2) * 0.004;
    const fps = cfg.fps || 30;
    const piscaTroca = p.moodBlink != null && [].concat(p.moodBlink).some(tc => Math.abs(Math.round((t - tc) * fps)) <= 1);
    const lead = p.headLead ?? cfg.headLead ?? 0;
    const pH = lead && fnPose ? (fnPose(t + lead) || {}) : p;

    tronco.position.y = planta
      ? 0.44 + breathe - 0.006 + Math.cos(2 * step) * 0.004 * Math.min(1, walkAmp)
      : 0.44 + breathe + Math.abs(Math.sin(step)) * walkAmp * 0.022;
    tronco.rotation.z = p.lean || 0;

    // Squash & stretch elástico estilo cutout 2D HQ
    const pop = p.pop || 0;
    const fx = (p.flipX || p.sideView === 'left') ? -1 : 1;
    corpo.scale.set(fx * (1 + pop * 0.08), 1 - pop * 0.06, 1);

    pernaE.coxa.rotation.z = Math.sin(step) * walkAmp * 0.38 + (p.legL || 0);
    pernaE.canela.rotation.z = -Math.max(0, Math.sin(step + 0.6)) * walkAmp * 0.38;
    pernaD.coxa.rotation.z = -Math.sin(step) * walkAmp * 0.38 + (p.legR || 0);
    pernaD.canela.rotation.z = -Math.max(0, -Math.sin(step + 0.6)) * walkAmp * 0.38;

    const ar = p.armR || [-0.10, 0.08, 0];
    const al = p.armL || [0.10, -0.08, 0];
    bracoD.braco.rotation.z = ar[0] - Math.sin(step) * walkAmp * 0.35;
    bracoD.ant.rotation.z = ar[1];
    bracoD.mao.rotation.z = ar[2];
    bracoE.braco.rotation.z = al[0] + Math.sin(step) * walkAmp * 0.35;
    bracoE.ant.rotation.z = al[1];
    bracoE.mao.rotation.z = al[2];
    if (apitoMao) apitoMao.visible = !!p.whistle;

    cabeca.rotation.z = p.headRot || 0;
    // corpo usa a pose de t; a cabeça usa a de t + headLead (igual a p quando headLead = 0)
    const costasC = !!p.backView;
    const perfilC = !!p.sideView && !costasC;
    const costas = !!pH.backView;
    const perfil = !!pH.sideView && !costas;
    const frente = !costas && !perfil;
    const fxH = (pH.flipX || pH.sideView === 'left') ? -1 : 1;
    cabeca.scale.x = fxH * fx;
    cabecaFrente.visible = frente;
    if (oculos) oculos.visible = frente;
    costasCab.visible = costas;
    perfilCab.visible = perfil;

    // Corpo inteiro acompanha o ângulo de perfil lateral (tronco, quadril, braços, pernas e tênis!)
    troncoFrente.visible = !perfilC;
    troncoPerfil.visible = perfilC;
    quadrilFrente.visible = !perfilC;
    quadrilPerfil.visible = perfilC;
    pernaE.peFrente.visible = !perfilC;
    pernaE.pePerfil.visible = perfilC;
    pernaD.peFrente.visible = !perfilC;
    pernaD.pePerfil.visible = perfilC;
    if (perfilC) {
      bracoE.ombro.position.set(-0.008, 0.295, 0.036);
      bracoD.ombro.position.set(0.016, 0.295, -0.024);
      pernaE.coxa.position.set(0.010, -0.03, 0.014);
      pernaD.coxa.position.set(-0.012, -0.03, -0.028);
    } else {
      bracoE.ombro.position.set(0.104, 0.295, 0.032);
      bracoD.ombro.position.set(-0.104, 0.295, 0.026);
      pernaE.coxa.position.set(0.068, -0.03, -0.018);
      pernaD.coxa.position.set(-0.068, -0.03, -0.012);
    }
    pernaE.pe.rotation.z = 0;
    pernaD.pe.rotation.z = 0;
    if (planta) plantaPes(step, passo, walkAmp, p.lean || 0);

    const pisca = (t % 3.7) > 3.56;
    const fechado = p.eyeClosed || pisca || piscaTroca;
    const xis = !fechado && !!p.eyeX;
    const esp = !fechado && !xis && !!p.eyeSpiral;
    const normal = !fechado && !xis && !esp;
    for (const o of [olhoD, olhoE]) {
      o.olho.visible = frente && normal;
      o.palp.visible = frente && fechado;
      o.olhoX.visible = frente && xis;
      o.espiral.visible = frente && esp;
    }
    // Espiral gira com t (determinístico); olhos giram em sentidos opostos
    olhoD.espLinha.rotation.z = t * 6;
    olhoE.espLinha.rotation.z = -t * 6;
    olhoD.sobr.visible = frente;
    olhoE.sobr.visible = frente;
    nariz.visible = frente;
    boca.visible = frente;
    if (bigode) bigode.visible = frente;

    // Pupilas encolhem para pontinho minúsculo em choque/medo (assinatura @Aprendendocomvitinho!)
    const pScale = p.pupilShock ? 0.38 : 1.0;
    olhoD.pupila.scale.setScalar(pScale);
    olhoE.pupila.scale.setScalar(pScale);

    const lx = Math.max(-0.016, Math.min(0.016, p.lookX || 0));
    const ly = Math.max(-0.014, Math.min(0.014, p.lookY || 0));
    olhoD.pupila.position.set(lx, ly, 0.003);
    olhoE.pupila.position.set(lx, ly, 0.003);

    const browY = 0.210 + (p.browUp || 0) * 0.018;
    const browR = p.browTilt || 0;
    olhoD.sobr.position.y = browY;
    olhoE.sobr.position.y = browY;
    olhoD.sobr.rotation.z = browR;
    olhoE.sobr.rotation.z = -browR;

    suor.visible = !costas && !!p.sweat;
    if (suor.visible) suor.position.y = 0.20 - ((t * 0.08) % 0.025);

    const open = (p.mouthOpen || 0) > 0.18;
    const shock = !!p.mouthShock && !open;
    const angry = !!p.mouthAngry && !open && !shock;
    const grim = !!p.mouthGrimace && !open && !shock && !angry;
    const smirk = !!p.mouthSmirk && !open && !shock && !angry && !grim;
    const sad = (p.mouthCurve || 0) < -0.15 && !open && !shock && !angry && !grim && !smirk;
    bocaSmirk.visible = smirk;
    bocaSmirk.scale.x = (p.mouthSmirk || 0) < 0 ? -1 : 1;
    bocaAb.visible = open;
    bocaAb.scale.set(1, open ? (0.65 + (p.mouthOpen || 0) * 0.55) : 1, 1);
    bocaChoque.visible = shock;
    bocaRaiva.visible = angry;
    bocaGrimace.visible = grim;
    labios.visible = !open && !sad && !shock && !angry && !grim && !smirk;
    bocaTriste.visible = sad;

    // pegadas pela pose (determinístico: depende só de t)
    for (const L of ['D', 'E']) {
      const g = p.grip && p.grip[L], at = pegadas[L];
      if (g && g.obj && (!at || at.obj !== g.obj || at.grip !== (g.grip || 'wrap'))) segura(g.obj, { ...g, mao: L });
      else if (!g && at && at.pose) solta(L);
    }
    for (const L of ['D', 'E']) { const g = pegadas[L]; if (!g) continue;
      g.piv.rotation.z = g.angulo; g.piv.scale.x = 1;
      if (g.reto || g.legivel) {
        g.br.palma.updateWorldMatrix(true, false); const e = g.br.palma.matrixWorld.elements, sg = Math.sign(e[0] * e[5] - e[1] * e[4]) || 1;
        if (g.reto) g.piv.rotation.z = (-Math.atan2(-e[4], e[5]) + g.angulo) * sg;
        if (g.legivel) g.piv.scale.x = sg;
      }
    }
  }

  // ---------- pé plantado (IK de 2 ossos) ----------
  const L1 = 0.155, L2 = 0.185, ANK_Y = 0.43 - L1 - L2; // tornozelo em repouso (y no Corpo)
  function plantaPes(step, S, walkAmp, lean) {
    const h = 0.045 * Math.min(1, walkAmp), cl = Math.cos(-lean), sl = Math.sin(-lean);
    [[pernaE, 0], [pernaD, 0.5]].forEach(([pn, off]) => {
      const u = ((step / (2 * Math.PI) + off) % 1 + 1) % 1;
      let fxr, lift = 0;
      if (u < 0.5) fxr = S / 2 - 2 * u * S; // apoio: o pé anda para trás na mesma velocidade que o corpo vai para a frente
      else { const s = (u - 0.5) * 2, e = s * s * (3 - 2 * s); fxr = -S / 2 + S * e; lift = h * Math.sin(Math.PI * s); }
      // quadril (no Corpo) e alvo do tornozelo, levados ao espaço do Quadril (desfaz a inclinação do tronco)
      const hx = pn.coxa.position.x, hy = tronco.position.y + quadril.position.y + pn.coxa.position.y;
      const dx = fxr, dy = ANK_Y + 0.004 + lift - hy;
      const vx = dx * cl - dy * sl, vy = dx * sl + dy * cl;
      const D = Math.min(Math.hypot(vx, vy), L1 + L2 - 1e-5), a = Math.atan2(vx, -vy);
      const b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
      const g = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2))));
      pn.coxa.rotation.z = a + b;           // joelho para a frente (+x local = para onde o perfil olha)
      pn.canela.rotation.z = -(Math.PI - g);
      pn.pe.rotation.z = -(lean + pn.coxa.rotation.z + pn.canela.rotation.z); // sola reta no chão
    });
  }

  // ---------- pegada (objeto na mão) ----------
  const GRIP = { wrap: [0, -0.04, -0.006], pinch: [0, -0.07, 0.008], rest: [0, -0.012, 0.008] };
  const pegadas = { D: null, E: null };
  function segura(obj, o = {}) {
    const L = o.mao === 'E' ? 'E' : 'D', grip = GRIP[o.grip] ? o.grip : 'wrap', gp = GRIP[grip], br = L === 'D' ? bracoD : bracoE;
    if (pegadas[L]) solta(L);
    const piv = grp('Pegada_' + L, gp[0], gp[1], gp[2]);
    br.palma.add(piv);
    const a = o.ancora || [0, 0];
    obj.position.set(-a[0], -a[1], 0); obj.rotation.set(0, 0, 0);
    piv.add(obj);
    pegadas[L] = { obj, piv, br, grip, angulo: o.angulo || 0, reto: o.reto ?? grip === 'rest', legivel: !!o.legivel, para: o.para || null, pose: !!o.obj };
    return obj;
  }
  function solta(L = 'D') {
    const g = pegadas[L]; if (!g) return null;
    if (g.para) g.para.attach(g.obj); else g.piv.remove(g.obj);
    g.br.palma.remove(g.piv); pegadas[L] = null; return g.obj;
  }
  function maoPos(L = 'D') {
    const br = L === 'E' ? bracoE : bracoD, g = pegadas[L], gp = GRIP[g ? g.grip : 'wrap'];
    br.palma.updateWorldMatrix(true, false); return br.palma.localToWorld(new THREE.Vector3(gp[0], gp[1], gp[2]));
  }

  return { grupo: raiz, cabeca, anima, segura, solta, maoPos, pegadas, partes: { tronco, quadril, pernaE, pernaD, bracoE, bracoD, olhoD, olhoE, boca } };
}
