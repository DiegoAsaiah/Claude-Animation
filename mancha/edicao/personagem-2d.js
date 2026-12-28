import * as THREE from 'three';

const INK = '#241711';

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

function svgMesh(name, svgBody, wWorld, hWorld, pivX = 0.5, pivY = 0.5, svgW = 256, svgH = 256, z = 0) {
  const geo = new THREE.PlaneGeometry(wWorld, hWorld);
  geo.translate((0.5 - pivX) * wWorld, (0.5 - pivY) * hWorld, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: svgTex(svgBody, svgW, svgH),
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.65,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  m.position.z = z;
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function grp(name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name;
  g.position.set(x, y, z);
  return g;
}

export function criaPersonagem2D(fnPose, cfg = {}) {
  const pele = cfg.pele || '#d99e73';
  const peleEsc = cfg.peleEsc || '#be8259';
  const blusa = cfg.blusa || '#f5c83b';
  const blusaEsc = cfg.blusaEsc || '#d8a822';
  const calca = cfg.calca || '#2e58a6';
  const sapato = cfg.sapato || '#2c2f38';
  const cabelo = cfg.cabelo || '#261b16';
  const estilo = cfg.estilo || 'leo'; // 'leo' | 'tia' | 'bia'

  const raiz = grp(cfg.nome || 'personagem');
  const corpo = grp('Corpo', 0, 0, 0);
  raiz.add(corpo);

  // Tronco (centro ~ y=0.72)
  const tronco = grp('Tronco', 0, 0.66, 0);
  corpo.add(tronco);

  let torsoSvg = `
    <rect x="64" y="20" width="128" height="190" rx="34" fill="${blusa}" stroke="${INK}" stroke-width="10"/>
    <path d="M160 24 Q188 30 188 190 L164 206 L146 206 L146 24 Z" fill="${blusaEsc}" opacity="0.45"/>
    <line x1="128" y1="34" x2="128" y2="204" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
    <circle cx="114" cy="82" r="6" fill="${INK}"/><circle cx="114" cy="132" r="6" fill="${INK}"/>
  `;
  if (estilo === 'tia') {
    torsoSvg = `
      <rect x="58" y="20" width="140" height="195" rx="36" fill="${blusa}" stroke="${INK}" stroke-width="10"/>
      <path d="M84 62 L172 62 L182 210 L74 210 Z" fill="#fffdf8" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <rect x="70" y="138" width="116" height="16" rx="6" fill="#fffdf8" stroke="${INK}" stroke-width="7"/>
      <rect x="102" y="162" width="52" height="30" rx="8" fill="#f3ebd8" stroke="${INK}" stroke-width="6"/>
    `;
  } else if (estilo === 'bia') {
    torsoSvg = `
      <rect x="66" y="20" width="124" height="188" rx="34" fill="${blusa}" stroke="${INK}" stroke-width="10"/>
      <path d="M98 22 L128 56 L158 22" fill="#fffdf8" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <rect x="92" y="88" width="72" height="58" rx="12" fill="#fff3b0" stroke="${INK}" stroke-width="6"/>
    `;
  }
  const torsoMesh = svgMesh('Malha_Tronco', torsoSvg, 0.44, 0.42, 0.5, 0.25, 256, 256, 0);
  tronco.add(torsoMesh);

  // Quadril / Pernas
  const quadril = grp('Quadril', 0, -0.02, -0.005);
  tronco.add(quadril);
  const quadSvg = `<rect x="62" y="68" width="132" height="72" rx="22" fill="${calca}" stroke="${INK}" stroke-width="10"/>`;
  quadril.add(svgMesh('Malha_Quadril', quadSvg, 0.42, 0.22, 0.5, 0.5, 256, 256, 0.001));

  function fazPerna(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const x = esq ? 0.095 : -0.095;
    const coxa = grp(`Coxa ${ladoF}`, x, -0.01, esq ? -0.006 : -0.004);
    const coxaSvg = `<rect x="82" y="6" width="92" height="244" rx="34" fill="${calca}" stroke="${INK}" stroke-width="11"/>`;
    coxa.add(svgMesh(`Malha_Coxa_${ladoF}`, coxaSvg, 0.16, 0.21, 0.5, 0.88, 256, 256, 0));

    const canela = grp(`Canela ${ladoF}`, 0, -0.155, 0.002);
    const canSvg = `<rect x="92" y="6" width="72" height="244" rx="28" fill="${pele}" stroke="${INK}" stroke-width="11"/>
      <rect x="88" y="180" width="80" height="68" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="9"/>`;
    canela.add(svgMesh(`Malha_Canela_${ladoF}`, canSvg, 0.14, 0.20, 0.5, 0.88, 256, 256, 0));

    const pe = grp(`Pé ${lado}`, 0, -0.155, 0.002);
    const peSvg = `<path d="M52 108 Q52 68 118 68 Q196 68 206 118 Q210 156 176 162 L76 162 Q48 160 52 108 Z" fill="${sapato}" stroke="${INK}" stroke-width="11"/>
      <rect x="54" y="144" width="150" height="22" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="8"/>`;
    pe.add(svgMesh(`Malha_Pe_${lado}`, peSvg, 0.20, 0.13, 0.42, 0.72, 256, 256, 0));

    canela.add(pe);
    coxa.add(canela);
    quadril.add(coxa);
    return { coxa, canela, pe };
  }
  const pernaE = fazPerna('esquerdo');
  const pernaD = fazPerna('direito');

  // Braços hierárquicos (Ombro -> Braço -> Cotovelo -> Antebraço -> Punho -> Mão -> Palma -> Indicador)
  function fazBraco(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const sx = esq ? 0.185 : -0.185;
    const zBase = esq ? 0.008 : 0.012;
    const ombro = grp(`Ombro ${lado}`, sx, 0.26, zBase);
    const braco = grp(`Braço ${lado}`, 0, 0, 0);
    const brSvg = `
      <rect x="88" y="6" width="80" height="244" rx="34" fill="${pele}" stroke="${INK}" stroke-width="11"/>
      <rect x="78" y="6" width="100" height="122" rx="28" fill="${blusa}" stroke="${INK}" stroke-width="11"/>
    `;
    braco.add(svgMesh(`Malha_Braco_${lado}`, brSvg, 0.145, 0.19, 0.5, 0.88, 256, 256, 0));

    const cotovelo = grp(`Cotovelo ${lado}`, 0, -0.14, 0.002);
    const ant = grp(`Antebraço ${lado}`, 0, 0, 0);
    const antSvg = `<rect x="90" y="6" width="76" height="244" rx="32" fill="${pele}" stroke="${INK}" stroke-width="11"/>`;
    ant.add(svgMesh(`Malha_Antebraco_${lado}`, antSvg, 0.135, 0.175, 0.5, 0.88, 256, 256, 0));

    const punho = grp(`Punho ${lado}`, 0, -0.13, 0.002);
    const mao = grp(`Mão ${ladoF}`, 0, 0, 0);
    const palma = grp(`Palma ${ladoF}`, 0, 0, 0);
    const palmaSvg = `
      <circle cx="128" cy="118" r="58" fill="${pele}" stroke="${INK}" stroke-width="12"/>
      <ellipse cx="78" cy="106" rx="22" ry="30" transform="rotate(-25 78 106)" fill="${pele}" stroke="${INK}" stroke-width="10"/>
    `;
    palma.add(svgMesh(`Malha_Palma_${ladoF}`, palmaSvg, 0.11, 0.11, 0.5, 0.76, 256, 256, 0));

    const ind = grp(`Indicador ${lado}`, esq ? -0.015 : 0.015, -0.048, 0.002);
    const indSvg = `<rect x="104" y="16" width="48" height="134" rx="22" fill="${pele}" stroke="${INK}" stroke-width="12"/>`;
    ind.add(svgMesh(`Malha_Indicador_${lado}`, indSvg, 0.044, 0.068, 0.5, 0.82, 256, 256, 0));

    palma.add(ind);
    mao.add(palma);
    punho.add(mao);
    ant.add(punho);
    cotovelo.add(ant);
    braco.add(cotovelo);
    ombro.add(braco);
    tronco.add(ombro);
    return { ombro, braco, cotovelo, ant, punho, mao, palma, ind };
  }
  const bracoE = fazBraco('esquerdo');
  const bracoD = fazBraco('direito');

  // Manchas roxas (mão direita + braço direito)
  const manchaSvg = `
    <path d="M90 70 Q125 36 170 64 Q212 96 184 152 Q160 198 104 182 Q52 162 66 106 Q72 82 90 70 Z" fill="#8b3dff" stroke="${INK}" stroke-width="10"/>
    <circle cx="110" cy="95" r="18" fill="#b47cff" opacity="0.75"/>
    <circle cx="154" cy="140" r="10" fill="#6420cc" opacity="0.7"/>
  `;
  const manchaMao = svgMesh('mancha_mao', manchaSvg, 0.095, 0.095, 0.5, 0.5, 256, 256, 0.008);
  manchaMao.position.set(0, -0.025, 0.008);
  manchaMao.visible = false;
  manchaMao.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  bracoD.palma.add(manchaMao);

  const manchaBraco = svgMesh('mancha_braco', manchaSvg, 0.13, 0.13, 0.5, 0.5, 256, 256, 0.008);
  manchaBraco.position.set(0, -0.08, 0.008);
  manchaBraco.visible = false;
  manchaBraco.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  bracoD.ant.add(manchaBraco);

  // Pescoço + Cabeça grande estilo chibi SVG
  const pescoco = grp('Pescoço', 0, 0.34, 0.015);
  tronco.add(pescoco);
  const cabeca = grp('Cabeça', 0, 0.05, 0.005);
  pescoco.add(cabeca);

  let cabecaSvg = `
    <!-- Orelhas -->
    <circle cx="38" cy="148" r="24" fill="${peleEsc}" stroke="${INK}" stroke-width="10"/>
    <circle cx="218" cy="148" r="24" fill="${peleEsc}" stroke="${INK}" stroke-width="10"/>
    <!-- Rosto -->
    <circle cx="128" cy="138" r="92" fill="${pele}" stroke="${INK}" stroke-width="10"/>
    <!-- Bochechas rosadas -->
    <ellipse cx="68" cy="166" rx="18" ry="11" fill="#ef7b7b" opacity="0.45"/>
    <ellipse cx="188" cy="166" rx="18" ry="11" fill="#ef7b7b" opacity="0.45"/>
    <!-- Nariz -->
    <path d="M124 130 Q134 136 124 142" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  `;
  if (estilo === 'leo') {
    cabecaSvg += `
      <!-- Cabelo curto + Boné azul -->
      <path d="M44 114 Q52 46 128 42 Q204 46 212 114 Q170 96 128 98 Q86 96 44 114 Z" fill="${cabelo}" stroke="${INK}" stroke-width="9"/>
      <path d="M36 96 Q42 22 128 20 Q214 22 220 96 Z" fill="#2c63b8" stroke="${INK}" stroke-width="10"/>
      <ellipse cx="128" cy="96" rx="94" ry="18" fill="#1e498a" stroke="${INK}" stroke-width="9"/>
      <circle cx="128" cy="54" r="10" fill="#ffd60a" stroke="${INK}" stroke-width="6"/>
    `;
  } else if (estilo === 'tia') {
    cabecaSvg += `
      <!-- Coque no topo + cabelo castanho -->
      <circle cx="128" cy="34" r="32" fill="${cabelo}" stroke="${INK}" stroke-width="9"/>
      <path d="M42 126 Q42 46 128 44 Q214 46 214 126 Q178 86 128 92 Q78 86 42 126 Z" fill="${cabelo}" stroke="${INK}" stroke-width="9"/>
      <path d="M150 38 L178 24 L172 52 Z" fill="#f5c83b" stroke="${INK}" stroke-width="6"/>
    `;
  } else {
    cabecaSvg += `
      <!-- Cabelo liso com franja + laço -->
      <path d="M34 176 L38 106 Q46 38 128 36 Q210 38 218 106 L222 176 L196 176 L192 98 Q128 84 64 98 L60 176 Z" fill="${cabelo}" stroke="${INK}" stroke-width="9"/>
      <circle cx="182" cy="56" r="14" fill="#ff6b81" stroke="${INK}" stroke-width="6"/>
    `;
  }
  cabeca.add(svgMesh('Malha_Cabeca', cabecaSvg, 0.56, 0.56, 0.5, 0.25, 256, 256, 0));

  // Manchas no rosto (bochecha + testa)
  const manchaBochecha = svgMesh('mancha_bochecha', manchaSvg, 0.11, 0.11, 0.5, 0.5, 256, 256, 0.014);
  manchaBochecha.position.set(0.11, 0.14, 0.014);
  manchaBochecha.visible = false;
  manchaBochecha.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  cabeca.add(manchaBochecha);

  const manchaTesta = svgMesh('mancha_testa', manchaSvg, 0.10, 0.10, 0.5, 0.5, 256, 256, 0.014);
  manchaTesta.position.set(-0.07, 0.27, 0.014);
  manchaTesta.visible = false;
  manchaTesta.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  cabeca.add(manchaTesta);

  // Olhos (compatíveis com teste-estudio.cjs: 'Olho direito', 'Branco do olho direito', 'Pupila direita', 'Pálpebra direita (fechada)')
  function fazOlho(lado, ox) {
    const ladoF = lado === 'esquerdo' ? 'esquerda' : 'direita';
    const olho = grp(`Olho ${lado}`, ox, 0.195, 0.008);
    const brancoSvg = `<circle cx="128" cy="128" r="96" fill="#ffffff" stroke="${INK}" stroke-width="14"/>`;
    const branco = svgMesh(`Branco do olho ${lado}`, brancoSvg, 0.105, 0.105, 0.5, 0.5, 256, 256, 0);
    const pupSvg = `
      <circle cx="128" cy="128" r="68" fill="#1e1510"/>
      <circle cx="152" cy="102" r="22" fill="#ffffff"/>
      <circle cx="104" cy="152" r="10" fill="#ffffff" opacity="0.7"/>
    `;
    const pupila = svgMesh(`Pupila ${ladoF}`, pupSvg, 0.056, 0.056, 0.5, 0.5, 256, 256, 0.003);
    olho.add(branco, pupila);

    const palpSvg = `<path d="M40 132 Q128 178 216 132" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`;
    const palp = svgMesh(`Pálpebra ${ladoF} (fechada)`, palpSvg, 0.105, 0.08, 0.5, 0.5, 256, 256, 0.009);
    palp.position.set(ox, 0.195, 0.009);
    palp.visible = false;

    const sobrSvg = `<path d="M52 138 Q128 106 204 138" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>`;
    const sobr = svgMesh(`Sobrancelha ${lado}`, sobrSvg, 0.095, 0.045, 0.5, 0.5, 256, 256, 0.011);
    sobr.position.set(ox, 0.265, 0.011);

    cabeca.add(olho, palp, sobr);
    return { olho, branco, pupila, palp, sobr };
  }
  const olhoD = fazOlho('direito', -0.078);
  const olhoE = fazOlho('esquerdo', 0.078);

  // Boca (compatível com teste-estudio.cjs: 'Boca', 'Boca aberta (dentes)', 'Lábios (boca fechada)')
  const boca = grp('Boca', 0, 0.072, 0.010);
  const bocaAbSvg = `
    <path d="M56 84 Q128 76 200 84 Q192 186 128 186 Q64 186 56 84 Z" fill="#8b1e24" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M72 88 L184 88 L178 114 L78 114 Z" fill="#ffffff"/>
    <ellipse cx="128" cy="162" rx="40" ry="18" fill="#e86a76"/>
  `;
  const bocaAb = svgMesh('Boca aberta (dentes)', bocaAbSvg, 0.11, 0.085, 0.5, 0.5, 256, 256, 0.002);
  bocaAb.visible = false;

  const labiosSvg = `<path d="M44 36 Q128 106 212 36" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`;
  const labios = svgMesh('Lábios (boca fechada)', labiosSvg, 0.095, 0.048, 0.5, 0.5, 256, 128, 0.002);

  const bocaTristeSvg = `<path d="M44 96 Q128 26 212 96" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`;
  const bocaTriste = svgMesh('Boca preocupada', bocaTristeSvg, 0.095, 0.048, 0.5, 0.5, 256, 128, 0.002);
  bocaTriste.visible = false;

  boca.add(bocaAb, labios, bocaTriste);
  cabeca.add(boca);

  // Hook de animação chamado a cada frame
  function anima(t) {
    const p = fnPose ? fnPose(t) : {};
    const step = p.walk || 0;
    const walkAmp = p.walkAmp || 0;
    const breathe = Math.sin(t * 2.2) * 0.006;

    tronco.position.y = 0.66 + breathe + Math.abs(Math.sin(step)) * walkAmp * 0.025;
    tronco.rotation.z = p.lean || 0;

    // Pernas
    pernaE.coxa.rotation.z = Math.sin(step) * walkAmp * 0.45 + (p.legL || 0);
    pernaE.canela.rotation.z = -Math.max(0, Math.sin(step + 0.6)) * walkAmp * 0.45;
    pernaD.coxa.rotation.z = -Math.sin(step) * walkAmp * 0.45 + (p.legR || 0);
    pernaD.canela.rotation.z = -Math.max(0, -Math.sin(step + 0.6)) * walkAmp * 0.45;

    // Braços (ângulos Z em radianos)
    const ar = p.armR || [0, 0, 0];
    const al = p.armL || [0, 0, 0];
    bracoD.braco.rotation.z = ar[0] - Math.sin(step) * walkAmp * 0.35;
    bracoD.ant.rotation.z = ar[1];
    bracoD.mao.rotation.z = ar[2];
    bracoE.braco.rotation.z = al[0] + Math.sin(step) * walkAmp * 0.35;
    bracoE.ant.rotation.z = al[1];
    bracoE.mao.rotation.z = al[2];

    // Cabeça e expressões
    cabeca.rotation.z = p.headRot || 0;
    const pisca = (t % 3.7) > 3.56;
    const fechado = p.eyeClosed || pisca;
    olhoD.olho.visible = !fechado;
    olhoD.palp.visible = fechado;
    olhoE.olho.visible = !fechado;
    olhoE.palp.visible = fechado;

    const lx = Math.max(-0.018, Math.min(0.018, p.lookX || 0));
    const ly = Math.max(-0.015, Math.min(0.015, p.lookY || 0));
    olhoD.pupila.position.set(lx, ly, 0.003);
    olhoE.pupila.position.set(lx, ly, 0.003);

    const browY = 0.265 + (p.browUp || 0) * 0.025;
    const browR = (p.browTilt || 0);
    olhoD.sobr.position.y = browY;
    olhoE.sobr.position.y = browY;
    olhoD.sobr.rotation.z = browR;
    olhoE.sobr.rotation.z = -browR;

    const open = (p.mouthOpen || 0) > 0.18;
    const sad = (p.mouthCurve || 0) < -0.15;
    bocaAb.visible = open;
    bocaAb.scale.set(1, open ? (0.65 + (p.mouthOpen || 0) * 0.55) : 1, 1);
    labios.visible = !open && !sad;
    bocaTriste.visible = !open && sad;

    // Manchas roxas
    const st = p.stains || {};
    manchaBochecha.visible = !!st.cheek;
    manchaTesta.visible = !!st.forehead;
    manchaMao.visible = !!st.hand;
    manchaBraco.visible = !!st.arm;
  }

  return { grupo: raiz, cabeca, anima, partes: { tronco, quadril, pernaE, pernaD, bracoE, bracoD, olhoD, olhoE, boca } };
}
