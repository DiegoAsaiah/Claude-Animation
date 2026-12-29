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

function svgMesh(name, svgBody, wWorld, hWorld, pivX = 0.5, pivY = 0.5, svgW = 256, svgH = 256, z = 0) {
  const geo = new THREE.PlaneGeometry(wWorld, hWorld);
  geo.translate((0.5 - pivX) * wWorld, (0.5 - pivY) * hWorld, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: svgTex(svgBody, svgW, svgH),
    transparent: true,
    alphaTest: 0.08,
    roughness: 0.72,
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
  const pele = cfg.pele || '#c8865c';
  const peleSombra = cfg.peleSombra || '#ab6d46';
  const blusa = cfg.blusa || '#1d8a99';
  const blusaEsc = cfg.blusaEsc || '#156975';
  const calca = cfg.calca || '#2e3545';
  const sapato = cfg.sapato || '#242933';
  const cabelo = cfg.cabelo || '#261a14';
  const corOlho = cfg.corOlho || '#8d5222';
  const estilo = cfg.estilo || 'leo'; // 'leo' | 'tia' | 'bia'
  const escala = cfg.escala ?? 1.0;
  const tipoNariz = cfg.nariz || 'curva'; // 'nenhum' | 'curva' | 'botao' | 'suave'

  const raiz = grp(cfg.nome || 'personagem');
  raiz.scale.setScalar(escala);
  const corpo = grp('Corpo', 0, 0, 0);
  raiz.add(corpo);

  // Proporção chibi: Pés 0.00 -> Pernas 0.00..0.34 -> Quadril 0.34..0.46 -> Tronco 0.44..0.78 -> Cabeça 0.76..1.20
  const tronco = grp('Tronco', 0, 0.44, 0);
  corpo.add(tronco);

  // Roupas próprias e originais do canal (sem copiar a referência!)
  let torsoSvg = `
    <!-- Léo: Moletom ciano com faixa mostarda no peito, cordões brancos e bolso canguru -->
    <path d="M62 28 Q128 18 194 28 L206 234 Q128 242 50 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M56 104 L200 104 L202 136 L54 136 Z" fill="#f4b942" stroke="${INK}" stroke-width="7"/>
    <path d="M168 30 L194 32 L202 232 L172 234 Z" fill="${blusaEsc}" opacity="0.38"/>
    <path d="M98 28 Q128 54 158 28" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <line x1="112" y1="42" x2="110" y2="86" stroke="#fffdf7" stroke-width="7" stroke-linecap="round"/>
    <line x1="144" y1="42" x2="146" y2="86" stroke="#fffdf7" stroke-width="7" stroke-linecap="round"/>
    <path d="M84 166 L172 166 L182 224 L74 224 Z" fill="${blusaEsc}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  `;
  if (estilo === 'tia') {
    torsoSvg = `
      <!-- Tia Clara: Blusa ameixa-lavanda + avental caramelo de linho com bolso e coração bordado -->
      <path d="M64 28 Q128 18 192 28 L204 234 Q128 242 52 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M92 28 Q128 60 164 28" fill="#fff7e6" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M82 54 L174 54 L188 236 L68 236 Z" fill="#e5b887" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <rect x="74" y="132" width="108" height="16" rx="5" fill="#c98e55" stroke="${INK}" stroke-width="7"/>
      <rect x="98" y="160" width="60" height="44" rx="10" fill="#f2cfa6" stroke="${INK}" stroke-width="7"/>
      <circle cx="128" cy="182" r="9" fill="#d9534f"/>
    `;
  } else if (estilo === 'bia') {
    torsoSvg = `
      <!-- Bia: Suéter coral-terracota aberto sobre camiseta branca com estrela dourada -->
      <path d="M64 28 Q128 18 192 28 L202 234 Q128 242 54 234 Z" fill="${blusa}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
      <path d="M98 24 L158 24 L162 234 L94 234 Z" fill="#fffdf8" stroke="${INK}" stroke-width="8"/>
      <polygon points="128,84 135,104 156,104 139,116 146,136 128,124 110,136 117,116 100,104 121,104" fill="#ffd166" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    `;
  }
  const torsoMesh = svgMesh('Malha_Tronco', torsoSvg, 0.34, 0.36, 0.5, 0.06, 256, 256, 0.008);
  tronco.add(torsoMesh);

  // Quadril / Bermuda / Calça (separação Z firme de 6 mm para zero Z-fighting/flicker na cintura)
  const quadril = grp('Quadril', 0, 0.02, 0.006);
  tronco.add(quadril);
  if (estilo === 'leo') {
    const bermSvg = `<rect x="44" y="88" width="168" height="92" rx="22" fill="${calca}" stroke="${INK}" stroke-width="11"/>`;
    quadril.add(svgMesh('Malha_Quadril', bermSvg, 0.34, 0.19, 0.5, 0.65, 256, 256, 0.009));
  } else {
    const cintSvg = `<rect x="48" y="96" width="160" height="76" rx="18" fill="${calca}" stroke="${INK}" stroke-width="11"/>`;
    quadril.add(svgMesh('Malha_Quadril', cintSvg, 0.32, 0.16, 0.5, 0.65, 256, 256, 0.009));
  }

  // Pernas curtas, firmes e próximas (zero espaço vazio entre shorts -> perna -> sapato)
  function fazPerna(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const x = esq ? 0.068 : -0.068;
    const isCalcaComprida = estilo !== 'leo';

    const coxa = grp(`Coxa ${ladoF}`, x, -0.03, esq ? -0.002 : 0.0);
    const coxaSvg = `
      <rect x="76" y="10" width="104" height="232" rx="28" fill="${calca}" stroke="${INK}" stroke-width="13"/>
    `;
    coxa.add(svgMesh(`Malha_Coxa_${ladoF}`, coxaSvg, 0.145, 0.21, 0.5, 0.86, 256, 256, 0));

    const canela = grp(`Canela ${ladoF}`, 0, -0.155, -0.002);
    const canFill = isCalcaComprida ? calca : pele;
    const canSvg = `
      <rect x="82" y="0" width="92" height="240" rx="24" fill="${canFill}" stroke="${INK}" stroke-width="13"/>
      <!-- tampa superior sem borda preta para emendar liso no joelho -->
      <rect x="90" y="0" width="76" height="44" fill="${canFill}"/>
    `;
    canela.add(svgMesh(`Malha_Canela_${ladoF}`, canSvg, 0.135, 0.22, 0.5, 0.90, 256, 256, 0));

    const pe = grp(`Pé ${lado}`, 0, -0.185, 0.004);
    const peSvg = `
      <path d="M44 128 Q44 74 128 74 Q212 74 212 128 Q212 168 182 174 L74 174 Q44 168 44 128 Z" fill="${sapato}" stroke="${INK}" stroke-width="13"/>
      <path d="M52 146 Q128 156 204 146 L200 172 Q128 180 56 172 Z" fill="#ffffff" stroke="${INK}" stroke-width="10"/>
    `;
    pe.add(svgMesh(`Malha_Pe_${lado}`, peSvg, 0.165, 0.105, 0.5, 0.62, 256, 256, 0));

    canela.add(pe);
    coxa.add(canela);
    quadril.add(coxa);
    return { coxa, canela, pe };
  }
  const pernaE = fazPerna('esquerdo');
  const pernaD = fazPerna('direito');

  // Braços bem ancorados dentro do ombro (sx = ±0.104) para nunca desgrudar ao girar!
  function fazBraco(lado) {
    const esq = lado === 'esquerdo';
    const ladoF = esq ? 'esquerda' : 'direita';
    const sx = esq ? 0.104 : -0.104;
    const ombro = grp(`Ombro ${lado}`, sx, 0.295, 0.012);
    const braco = grp(`Braço ${lado}`, 0, 0, 0);

    // Manga + parte superior do braço (pivY = 0.86 gira centrado na bola do ombro)
    const brSvg = `
      <path d="M84 44 L172 44 L170 246 L86 246 Z" fill="${pele}"/>
      <line x1="84" y1="120" x2="86" y2="246" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <line x1="172" y1="120" x2="170" y2="246" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <path d="M72 46 Q72 8 128 8 Q184 8 184 46 L186 138 Q128 148 70 138 Z" fill="${blusa}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
    `;
    braco.add(svgMesh(`Malha_Braco_${lado}`, brSvg, 0.145, 0.195, 0.5, 0.86, 256, 256, 0));

    const cotovelo = grp(`Cotovelo ${lado}`, 0, -0.145, 0.001);
    const ant = grp(`Antebraço ${lado}`, 0, 0, 0);
    // Antebraço liso: círculo de pele no cotovelo cobre a emenda sem borda interna!
    const antSvg = `
      <circle cx="128" cy="36" r="44" fill="${pele}"/>
      <rect x="84" y="36" width="88" height="202" fill="${pele}"/>
      <line x1="84" y1="36" x2="86" y2="238" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
      <line x1="172" y1="36" x2="170" y2="238" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    `;
    ant.add(svgMesh(`Malha_Antebraco_${lado}`, antSvg, 0.135, 0.165, 0.5, 0.86, 256, 256, 0));

    const punho = grp(`Punho ${lado}`, 0, -0.132, 0.001);
    const mao = grp(`Mão ${ladoF}`, 0, 0, 0);
    const palma = grp(`Palma ${ladoF}`, 0, 0, 0);
    // Mão em formato de luvinha arredondada igual à referência (sem dedo espetado!)
    const tx = esq ? 72 : 184;
    const palmaSvg = `
      <circle cx="128" cy="116" r="58" fill="${pele}" stroke="${INK}" stroke-width="14"/>
      <ellipse cx="${tx}" cy="108" rx="22" ry="30" transform="rotate(${esq ? -25 : 25} ${tx} 108)" fill="${pele}" stroke="${INK}" stroke-width="12"/>
      <!-- tampa no topo do punho pra fundir com o antebraço -->
      <rect x="82" y="34" width="92" height="54" fill="${pele}"/>
    `;
    palma.add(svgMesh(`Malha_Palma_${ladoF}`, palmaSvg, 0.125, 0.125, 0.5, 0.72, 256, 256, 0));

    // Indicador na ponta da luvinha (invisível visualmente, mas existe na hierarquia para puxar/IK no Estúdio!)
    const ind = grp(`Indicador ${lado}`, 0, -0.055, 0.002);
    const indHit = new THREE.Mesh(
      new THREE.PlaneGeometry(0.04, 0.04),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.0, depthWrite: false })
    );
    indHit.name = `Ponta_Dedo_${lado}`;
    ind.add(indHit);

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

  // Manchas roxas (mão + braço)
  const manchaSvg = `
    <path d="M88 68 Q128 34 172 64 Q212 96 184 152 Q160 198 104 182 Q52 162 66 106 Q72 82 88 68 Z" fill="#8b3dff" stroke="${INK}" stroke-width="12"/>
    <circle cx="110" cy="95" r="18" fill="#b47cff" opacity="0.75"/>
    <circle cx="154" cy="140" r="10" fill="#6420cc" opacity="0.7"/>
  `;
  const manchaMao = svgMesh('mancha_mao', manchaSvg, 0.085, 0.085, 0.5, 0.5, 256, 256, 0.008);
  manchaMao.position.set(0, -0.02, 0.008);
  manchaMao.visible = false;
  manchaMao.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  bracoD.palma.add(manchaMao);

  const manchaBraco = svgMesh('mancha_braco', manchaSvg, 0.115, 0.115, 0.5, 0.5, 256, 256, 0.008);
  manchaBraco.position.set(0, -0.065, 0.008);
  manchaBraco.visible = false;
  manchaBraco.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  bracoD.ant.add(manchaBraco);

  // Pescoço + Cabeça OVAL LARGA estilo referência (sentada direto na gola, SEM nariz!)
  const pescoco = grp('Pescoço', 0, 0.31, 0.015);
  tronco.add(pescoco);
  const cabeca = grp('Cabeça', 0, 0.02, 0.005);
  pescoco.add(cabeca);

  let cabecaSvg = `
    <!-- Orelhas pequenas e discretas rentes ao rosto -->
    <circle cx="50" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
    <circle cx="270" cy="166" r="12" fill="${peleSombra}" stroke="${INK}" stroke-width="8"/>
  `;
  if (estilo === 'tia') {
    // Cabelo castanho bob atrás da cabeça
    cabecaSvg += `<path d="M46 128 Q44 54 160 54 Q276 54 274 128 L282 224 Q242 232 226 222 L226 150 L94 150 L94 222 Q78 232 38 224 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  } else if (estilo === 'bia') {
    cabecaSvg += `<path d="M42 128 Q42 48 160 48 Q278 48 278 128 L288 230 L226 226 L226 146 L94 146 L94 226 L32 230 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
  }
  cabecaSvg += `
    <!-- Rosto oval fofo -->
    <ellipse cx="160" cy="162" rx="110" ry="96" fill="${pele}" stroke="${INK}" stroke-width="10"/>
    <!-- Blush suave -->
    <ellipse cx="88" cy="200" rx="20" ry="11" fill="#e56f6f" opacity="0.38"/>
    <ellipse cx="232" cy="200" rx="20" ry="11" fill="#e56f6f" opacity="0.38"/>
  `;

  if (estilo === 'leo') {
    cabecaSvg += `
      <!-- Boné bordô próprio do Léo bem acima dos olhos (zero sobreposição!) -->
      <path d="M52 124 Q50 100 72 98 L72 126 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <path d="M268 124 Q270 100 248 98 L248 126 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <path d="M54 94 Q66 16 160 14 Q254 16 266 94 Z" fill="#8f2d3c" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M46 92 Q160 72 274 92 Q270 110 160 102 Q50 110 46 92 Z" fill="#5e1b26" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <circle cx="160" cy="48" r="12" fill="#f4b942" stroke="${INK}" stroke-width="6"/>
    `;
  } else if (estilo === 'tia') {
    cabecaSvg += `
      <!-- Franja castanha + Lenço/touca creme de confeiteira bem acima dos olhos -->
      <path d="M56 112 Q160 84 264 112 L264 92 Q160 66 56 92 Z" fill="${cabelo}" stroke="${INK}" stroke-width="8"/>
      <path d="M50 96 Q46 22 118 16 Q160 8 202 16 Q274 22 270 96 Q160 78 50 96 Z" fill="#fff7e6" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <path d="M56 90 Q160 74 264 90 Q264 104 160 94 Q56 104 56 90 Z" fill="#e5b887" stroke="${INK}" stroke-width="8"/>
    `;
  } else {
    cabecaSvg += `
      <!-- Franja lisinha bem acima dos olhos + presilha coral -->
      <path d="M52 114 Q60 36 160 32 Q260 36 268 114 Q216 86 160 92 Q104 86 52 114 Z" fill="${cabelo}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
      <circle cx="228" cy="64" r="14" fill="#ff6b6b" stroke="${INK}" stroke-width="7"/>
    `;
  }
  cabeca.add(svgMesh('Malha_Cabeca', cabecaSvg, 0.54, 0.48, 0.5, 0.14, 320, 280, 0));

  // Manchas no rosto (bochecha + testa)
  const manchaBochecha = svgMesh('mancha_bochecha', manchaSvg, 0.095, 0.095, 0.5, 0.5, 256, 256, 0.015);
  manchaBochecha.position.set(0.11, 0.11, 0.015);
  manchaBochecha.visible = false;
  manchaBochecha.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  cabeca.add(manchaBochecha);

  const manchaTesta = svgMesh('mancha_testa', manchaSvg, 0.088, 0.088, 0.5, 0.5, 256, 256, 0.015);
  manchaTesta.position.set(-0.075, 0.24, 0.015);
  manchaTesta.visible = false;
  manchaTesta.userData.emissivo = { cor: '#9d4edd', forca: 1.2 };
  cabeca.add(manchaTesta);

  // OLHOS GRANDES E EXPRESSIVOS COM ÍRIS COLORIDA VARIADA POR PERSONAGEM (abaixo do boné/touca!)
  function fazOlho(lado, ox) {
    const ladoF = lado === 'esquerdo' ? 'esquerda' : 'direita';
    const olho = grp(`Olho ${lado}`, ox, 0.146, 0.008);
    const brancoSvg = `<ellipse cx="128" cy="128" rx="92" ry="102" fill="#ffffff" stroke="${INK}" stroke-width="14"/>`;
    const branco = svgMesh(`Branco do olho ${lado}`, brancoSvg, 0.112, 0.122, 0.5, 0.5, 256, 256, 0);
    const pupSvg = `
      <ellipse cx="128" cy="128" rx="76" ry="86" fill="${corOlho}" stroke="${INK}" stroke-width="8"/>
      <ellipse cx="128" cy="128" rx="46" ry="52" fill="#1a120e"/>
      <circle cx="154" cy="96" r="24" fill="#ffffff"/>
      <circle cx="102" cy="158" r="11" fill="#ffffff" opacity="0.85"/>
    `;
    const pupila = svgMesh(`Pupila ${ladoF}`, pupSvg, 0.080, 0.088, 0.5, 0.5, 256, 256, 0.003);
    olho.add(branco, pupila);

    const palpSvg = `<path d="M36 132 Q128 178 220 132" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>`;
    const palp = svgMesh(`Pálpebra ${ladoF} (fechada)`, palpSvg, 0.112, 0.082, 0.5, 0.5, 256, 256, 0.009);
    palp.position.set(ox, 0.146, 0.009);
    palp.visible = false;

    const sobrSvg = `<path d="M52 138 Q128 106 204 138" fill="none" stroke="${INK}" stroke-width="22" stroke-linecap="round"/>`;
    const sobr = svgMesh(`Sobrancelha ${lado}`, sobrSvg, 0.088, 0.040, 0.5, 0.5, 256, 256, 0.011);
    sobr.position.set(ox, 0.222, 0.011);

    cabeca.add(olho, palp, sobr);
    return { olho, branco, pupila, palp, sobr };
  }
  const olhoD = fazOlho('direito', -0.066);
  const olhoE = fazOlho('esquerdo', 0.066);

  // Boca limpa e expressiva (sem nariz atrapalhando!)
  const boca = grp('Boca', 0, 0.066, 0.010);
  const bocaAbSvg = `
    <path d="M60 76 Q128 68 196 76 Q190 186 128 186 Q66 186 60 76 Z" fill="#8b1e24" stroke="${INK}" stroke-width="14" stroke-linejoin="round"/>
    <path d="M74 80 L182 80 L176 108 L80 108 Z" fill="#ffffff"/>
    <ellipse cx="128" cy="162" rx="38" ry="18" fill="#e86a76"/>
  `;
  const bocaAb = svgMesh('Boca aberta (dentes)', bocaAbSvg, 0.095, 0.072, 0.5, 0.5, 256, 256, 0.002);
  bocaAb.visible = false;

  const labiosSvg = `<path d="M54 40 Q128 96 202 40" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>`;
  const labios = svgMesh('Lábios (boca fechada)', labiosSvg, 0.088, 0.044, 0.5, 0.5, 256, 128, 0.002);

  // Boca preocupada ondulada (~ igual à padeira na referência!)
  const bocaTristeSvg = `<path d="M40 72 Q68 42 96 72 T152 72 T216 72" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/>`;
  const bocaTriste = svgMesh('Boca preocupada', bocaTristeSvg, 0.095, 0.044, 0.5, 0.5, 256, 128, 0.002);
  bocaTriste.visible = false;

  boca.add(bocaAb, labios, bocaTriste);
  cabeca.add(boca);

  // Nariz opcional (suportando estilos 'curva', 'botao' e 'suave')
  if (tipoNariz !== 'nenhum') {
    let narizSvg = '';
    if (tipoNariz === 'curva') {
      // Curvinha suave estilo cartoon moderno (traço fino + sombra discreta)
      narizSvg = `
        <ellipse cx="128" cy="142" rx="34" ry="16" fill="${peleSombra}" opacity="0.55"/>
        <path d="M90 120 Q128 164 166 120" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round"/>
      `;
    } else if (tipoNariz === 'botao') {
      // Botãozinho cartoon clássico com contorno fino e brilho
      narizSvg = `
        <ellipse cx="128" cy="130" rx="46" ry="30" fill="${peleSombra}" stroke="${INK}" stroke-width="14"/>
        <ellipse cx="114" cy="120" rx="14" ry="8" fill="#ffffff" opacity="0.38"/>
      `;
    } else if (tipoNariz === 'suave') {
      // Botãozinho minimalista sem contorno preto (só sombra quente da pele)
      narizSvg = `
        <ellipse cx="128" cy="132" rx="44" ry="28" fill="${peleSombra}" opacity="0.88"/>
        <ellipse cx="116" cy="122" rx="13" ry="7" fill="#ffffff" opacity="0.32"/>
      `;
    }
    if (narizSvg) {
      const nariz = svgMesh('Nariz', narizSvg, 0.044, 0.036, 0.5, 0.5, 256, 256, 0.012);
      nariz.position.set(0, 0.106, 0.012);
      cabeca.add(nariz);
    }
  }

  function anima(t) {
    const p = fnPose ? fnPose(t) : {};
    const step = p.walk || 0;
    const walkAmp = p.walkAmp || 0;
    const breathe = Math.sin(t * 2.2) * 0.005;

    tronco.position.y = 0.44 + breathe + Math.abs(Math.sin(step)) * walkAmp * 0.022;
    tronco.rotation.z = p.lean || 0;

    // Pernas
    pernaE.coxa.rotation.z = Math.sin(step) * walkAmp * 0.35 + (p.legL || 0);
    pernaE.canela.rotation.z = -Math.max(0, Math.sin(step + 0.6)) * walkAmp * 0.35;
    pernaD.coxa.rotation.z = -Math.sin(step) * walkAmp * 0.35 + (p.legR || 0);
    pernaD.canela.rotation.z = -Math.max(0, -Math.sin(step + 0.6)) * walkAmp * 0.35;

    // Braços com leve abertura natural (~10°) como na referência
    const ar = p.armR || [-0.14, 0, 0];
    const al = p.armL || [0.14, 0, 0];
    bracoD.braco.rotation.z = ar[0] - Math.sin(step) * walkAmp * 0.3;
    bracoD.ant.rotation.z = ar[1];
    bracoD.mao.rotation.z = ar[2];
    bracoE.braco.rotation.z = al[0] + Math.sin(step) * walkAmp * 0.3;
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

    const lx = Math.max(-0.016, Math.min(0.016, p.lookX || 0));
    const ly = Math.max(-0.014, Math.min(0.014, p.lookY || 0));
    olhoD.pupila.position.set(lx, ly, 0.003);
    olhoE.pupila.position.set(lx, ly, 0.003);

    const browY = 0.222 + (p.browUp || 0) * 0.020;
    const browR = p.browTilt || 0;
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
