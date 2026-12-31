/* Cenários e objetos (OBJETOS). Script clássico; tudo é função pura de t.
   Área desenhada: x -200..1280, y -200..2120. Linha parede/chão: y = 1270 (praça, padaria, sala). */
(function () {
  'use strict';
  const K = '#231610', CHAO = 1270;

  /* ---------- helpers ---------- */
  const n = v => Math.round(v * 10) / 10;
  const st = (sw, cor) => sw ? ` stroke="${cor || K}" stroke-width="${n(sw)}" stroke-linejoin="round" stroke-linecap="round"` : '';
  const R = (x, y, w, h, f, sw, rx) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx || 0}" fill="${f}"${st(sw)}/>`;
  const C = (x, y, r, f, sw) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0, r))}" fill="${f}"${st(sw)}/>`;
  const E = (x, y, rx, ry, f, sw) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${st(sw)}/>`;
  const P = (d, f, sw, cor) => `<path d="${d}" fill="${f || 'none'}"${st(sw, cor)}/>`;
  const G = (tr, s) => `<g transform="${tr}">${s}</g>`;
  const h = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = (v, a, b) => a + ((((v - a) % (b - a)) + (b - a)) % (b - a));

  function nuvem(x, y, s, sw) {
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`,
      P('M-130 40 C-175 35 -170 -25 -115 -20 C-110 -75 -30 -90 0 -45 C30 -85 110 -70 105 -15 C165 -25 180 40 125 42 Z', '#FFFFFF', sw / s));
  }
  function nuvens(t, ys, sw) {
    return ys.map((y, i) => nuvem(wrap(i * 530 + 90 + t * (12 + i * 4), -500, 1600), y, 0.7 + h(i, 2) * 0.45, sw)).join('');
  }
  function bandeirinhas(x0, y0, x1, y1, sag, t, fase) {
    const cores = ['#E5484D', '#FFD23F', '#3E8EDE', '#B86BD6', '#FFF4DE'];
    let s = P(`M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, 'none', 5);
    for (let i = 1; i < 16; i++) {
      const u = i / 16, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + 4 * sag * u * (1 - u);
      const b = Math.sin(t * 2.4 + i * 0.8 + fase) * 9;
      s += P(`M${n(x - 30)} ${n(y)} L${n(x + 30)} ${n(y)} L${n(x + b)} ${n(y + 68)} Z`, cores[i % 5], 5);
    }
    return s;
  }
  function janela(x, y, w, hh, vidro, folha) {
    let s = '';
    if (folha) s += R(x - w * 0.34, y, w * 0.34, hh, folha, 5) + R(x + w, y, w * 0.34, hh, folha, 5);
    return s + R(x, y, w, hh, vidro, 6, 8) + P(`M${x + w / 2} ${y} V${y + hh} M${x} ${y + hh / 2} H${x + w}`, 'none', 5) +
      P(`M${x + 14} ${y + hh * 0.36} L${x + w * 0.3} ${y + 14}`, 'none', 8, '#FFFFFF') + R(x - 12, y + hh, w + 24, 16, '#FFF4DE', 5, 4);
  }
  function vasinho(x, y, s, flor) {
    let o = '';
    for (let i = 0; i < 5; i++) {
      const a = -2.6 + i * 0.52, px = Math.cos(a) * 55, py = -80 + Math.sin(a) * 60;
      o += P(`M0 -50 Q${n(px * 0.3)} ${n(py)} ${n(px)} ${n(py)}`, 'none', 7, '#3F6B45') + C(px, py, 17, flor, 5);
    }
    return G(`translate(${x} ${y}) scale(${s})`, o + P('M-52 -55 H52 L38 20 H-38 Z', '#B5563C', 7) + R(-60, -68, 120, 24, '#C96A4B', 7, 8));
  }

  /* ---------- praça ---------- */
  function casa(x, y, w, parede, telhado, i) {
    let s = R(x, y, w, CHAO - y, parede, 7);
    s += P(`M${x - 26} ${y + 6} L${x + w / 2} ${y - 130} L${x + w + 26} ${y + 6} Z`, telhado, 7);
    s += C(x + w / 2, y - 45, 26, '#BFE3EE', 6);
    const jw = 82, andares = Math.floor((CHAO - y - 230) / 170);
    for (let a = 0; a < andares; a++)
      s += janela(x + w * 0.27 - jw / 2, y + 60 + a * 170, jw, 100, '#9CCFE0') + janela(x + w * 0.73 - jw / 2, y + 60 + a * 170, jw, 100, '#9CCFE0');
    s += P(`M${x + w / 2 - 55} ${CHAO} V${CHAO - 110} Q${x + w / 2} ${CHAO - 175} ${x + w / 2 + 55} ${CHAO - 110} V${CHAO} Z`, i % 2 ? '#7A4A32' : '#3D6E8C', 7);
    s += C(x + w / 2 + 28, CHAO - 68, 8, '#FFD23F', 3);
    return s;
  }
  function poste(x) {
    return R(x - 11, 900, 22, 520, '#3A4A55', 6, 6) + R(x - 34, 1400, 68, 34, '#3A4A55', 6, 8) +
      P(`M${x - 46} 830 H${x + 46} L${x + 30} 905 H${x - 30} Z`, '#FFE9A6', 7) + P(`M${x - 58} 832 L${x} 785 L${x + 58} 832 Z`, '#3A4A55', 7);
  }
  function praca(t) {
    let s = R(-200, -200, 1480, 1500, '#8FD3F4') + R(-200, 520, 1480, 800, '#BDE6F8');
    s += C(910, 150, 92 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [70, 300, 190], 6);
    // torre do relógio ao fundo
    s += R(455, 560, 170, 720, '#E9D3B0', 6) + P('M430 565 L540 390 L650 565 Z', '#7D5BA6', 7) + C(540, 650, 56, '#FFF8E8', 7) +
      P(`M540 650 V612 M540 650 L${n(540 + Math.cos(t * 0.6) * 30)} ${n(650 + Math.sin(t * 0.6) * 30)}`, 'none', 7);
    s += casa(-200, 640, 270, '#F2C6A0', '#A8453B', 0) + casa(100, 790, 290, '#F6E3A1', '#4E7BA6', 1) +
      casa(680, 750, 290, '#E8B4C0', '#6B4E8E', 2) + casa(1010, 610, 290, '#CFE0C3', '#A8453B', 3);
    s += casa(390, 930, 290, '#FFF0D6', '#B5654A', 4);
    s += bandeirinhas(-200, 340, 560, 400, 90, t, 0) + bandeirinhas(540, 400, 1280, 300, 100, t, 2);
    // chão de pedra
    s += R(-200, CHAO, 1480, 850, '#D9BFA0', 7);
    let linha = 0;
    for (let y = CHAO + 38; y < 2120; y += 46 + linha * 7, linha++) {
      const w = 110 + linha * 16;
      for (let x = -240 - (linha % 2) * w / 2; x < 1300; x += w)
        s += `<rect x="${n(x + 8)}" y="${n(y - 14)}" width="${n(w - 22)}" height="${n(28 + linha * 4)}" rx="${n(14 + linha)}" fill="${h(linha * 37 + Math.round(x), 1) > 0.5 ? '#CDB091' : '#E5CFB2'}"/>`;
    }
    s += R(-200, CHAO - 6, 1480, 26, '#B89A7C', 6);
    s += poste(20) + poste(1060) + vasinho(-60, 1480, 1.3, '#E5484D') + vasinho(1150, 1490, 1.3, '#B86BD6');
    return s;
  }

  /* ---------- padaria ---------- */
  function pao(x, y, tipo, s) {
    let o;
    if (tipo === 0) o = P('M-70 0 C-75 -70 75 -70 70 0 Z', '#D9933F', 6) + P('M-35 -38 l14 24 M0 -48 l14 24 M35 -38 l12 20', 'none', 7, '#F7D28B');
    else if (tipo === 1) o = E(0, -26, 82, 26, '#C97F34', 6) + P('M-42 -40 l20 26 M-4 -46 l20 28 M34 -42 l18 24', 'none', 7, '#F2C57A');
    else o = P('M-55 0 V-62 H55 V0 Z', '#E8B872', 6) + P('M-60 -55 C-70 -100 -15 -105 0 -82 C15 -105 70 -100 60 -55 Z', '#B9712E', 6);
    return G(`translate(${x} ${y}) scale(${s || 1})`, o);
  }
  function prateleira(x, y, w, k) {
    let s = '';
    const q = Math.floor(w / 170);
    for (let i = 0; i < q; i++) s += pao(x + 90 + i * (w - 180) / Math.max(1, q - 1), y, (i + k) % 3, 0.95);
    return s + R(x, y, w, 30, '#9A6038', 7, 6) + P(`M${x + 40} ${y + 30} v55 l55 -55 Z M${x + w - 40} ${y + 30} v55 l-55 -55 Z`, '#7D4A2A', 6);
  }
  function padaria(t) {
    let s = R(-200, -200, 1480, 1480, '#F7E6C4');
    for (let x = -200; x < 1280; x += 148) s += R(x, -200, 74, 1100, '#F2DBB0');
    // azulejos
    s += R(-200, 900, 1480, 370, '#E4F0EC', 7);
    for (let x = -200; x < 1280; x += 105) s += P(`M${x} 900 V1270`, 'none', 4, '#A9C4BE');
    s += P('M-200 1023 H1280 M-200 1146 H1280', 'none', 4, '#A9C4BE');
    s += prateleira(-150, 430, 540, 0) + prateleira(690, 430, 540, 1) + prateleira(-150, 690, 450, 2) + prateleira(790, 690, 450, 0);
    // placa
    s += P('M390 90 L430 190 M690 90 L650 190', 'none', 7) + R(330, 185, 420, 150, '#B5563C', 9, 30) + R(348, 203, 384, 114, '#FFF4DE', 5, 20) +
      `<text x="540" y="284" font-family="Arial Black, Poppins, sans-serif" font-size="66" font-weight="900" text-anchor="middle" fill="${K}">PADARIA</text>`;
    // toldo
    for (let i = 0; i < 12; i++) {
      const x = -200 + i * 124, f = i % 2 ? '#FFF4DE' : '#D9534F';
      s += R(x, -200, 124, 250, f, 6) + P(`M${x} 50 Q${x + 62} 130 ${x + 124} 50`, f, 6);
    }
    // forno de tijolos
    s += R(-200, 820, 430, 450, '#B8644A', 8, 20);
    for (let j = 0; j < 7; j++) for (let x = -200 - (j % 2) * 50; x < 200; x += 100) s += R(x + 6, 832 + j * 62, 88, 50, j % 2 ? '#C4735A' : '#AC5941', 0, 8);
    s += P('M-90 1190 V1040 Q30 900 150 1040 V1190 Z', '#3A1D16', 9);
    for (let i = 0; i < 4; i++) {
      const x = -50 + i * 52, a = 1150 - 75 - Math.sin(t * 9 + i * 2) * 18;
      s += P(`M${x - 34} 1185 Q${x - 30} ${n(a + 40)} ${x} ${n(a)} Q${x + 34} ${n(a + 45)} ${x + 34} 1185 Z`, '#FF9A2E', 0) +
        P(`M${x - 16} 1185 Q${x - 12} ${n(a + 65)} ${x} ${n(a + 45)} Q${x + 18} ${n(a + 70)} ${x + 16} 1185 Z`, '#FFE066', 0);
    }
    // balcão vitrine ao fundo, à direita
    s += R(720, 1000, 560, 270, '#9A6038', 8) + R(700, 975, 600, 40, '#C08553', 8, 10) + R(752, 1045, 500, 150, '#CFEAF0', 7, 14);
    for (let i = 0; i < 4; i++) s += pao(820 + i * 130, 1180, i % 3, 0.7);
    s += P('M775 1120 L830 1062', 'none', 10, '#FFFFFF');
    s += pao(800, 975, 2, 0.9) + vasinho(1010, 955, 0.85, '#FFD23F');
    // vapor
    for (let i = 0; i < 3; i++) {
      const x = 800 + i * 55, u = wrap(t * 0.45 + i * 0.33, 0, 1);
      s += `<g opacity="${n(Math.sin(u * Math.PI) * 0.8)}">${P(`M${x} ${n(870 - u * 100)} q-22 -28 0 -55 q22 -28 0 -55`, 'none', 9, '#FFFFFF')}</g>`;
    }
    // piso xadrez em perspectiva
    s += R(-200, CHAO, 1480, 850, '#EBCB9A', 7);
    let y = CHAO, alt = 60, j = 0;
    while (y < 2120) {
      const y2 = y + alt, X = (i, yy) => n(540 + i * 150 * (1 + (yy - CHAO) / 500));
      for (let i = -8; i < 8; i++) if (((i + j) & 1) === 0) s += P(`M${X(i, y)} ${y} H${X(i + 1, y)} L${X(i + 1, y2)} ${y2} H${X(i, y2)} Z`, '#C9885A');
      y = y2; alt += 18; j++;
    }
    s += R(-200, CHAO - 8, 1480, 24, '#7D4A2A', 6);
    // saco de farinha
    s += P('M-100 1500 Q-135 1330 -60 1310 L-75 1260 H75 L60 1310 Q140 1330 105 1500 Z', '#F3E9D2', 8) + P('M-62 1310 H62', 'none', 12, '#B5563C') +
      P('M0 1450 V1370 M0 1390 q-30 -6 -34 -30 M0 1390 q30 -6 34 -30 M0 1425 q-30 -6 -34 -30 M0 1425 q30 -6 34 -30', 'none', 7, '#A9803F');
    return s;
  }

  /* ---------- céu ---------- */
  function ceu(t) {
    let s = R(-200, -200, 1480, 2320, '#5DB7EE') + R(-200, 560, 1480, 1560, '#83CBF3') + R(-200, 1040, 1480, 1080, '#B6E3F8');
    s += C(140, 170, 100 + Math.sin(t * 1.5) * 5, '#FFE27A', 7);
    s += nuvens(t, [130, 420, 1150], 6) + nuvens(t * 1.7 + 30, [760, 1290], 5);
    for (let i = 0; i < 4; i++) {
      const x = wrap(200 + i * 310 + t * (55 + i * 8), -300, 1380), y = 260 + h(i, 3) * 190 + Math.sin(t * 2 + i) * 14, a = Math.sin(t * 8 + i * 2) * 16;
      s += P(`M${n(x - 34)} ${n(y - a)} Q${n(x - 14)} ${n(y - 22)} ${n(x)} ${n(y)} Q${n(x + 14)} ${n(y - 22)} ${n(x + 34)} ${n(y - a)}`, 'none', 7);
    }
    // morros e telhados
    s += P('M-200 1540 Q80 1370 380 1500 Q700 1330 980 1490 Q1140 1420 1280 1470 V2120 H-200 Z', '#9CCB9A', 6);
    const par = ['#F6E3A1', '#E8B4C0', '#FFF0D6', '#F2C6A0', '#C9DDEB'], tel = ['#A8453B', '#4E7BA6', '#6B4E8E', '#B5654A'];
    const fila = (y0, k, q, w, sw) => {
      let o = '';
      for (let i = 0; i < q; i++) {
        const x = -220 + i * w + (k % 2) * 40, y = y0 + h(i, k) * 110, l = w - 24;
        if (i % 3 === 1) o += R(x + l * 0.68, y - 120, 38, 110, '#8A4B3A', sw);
        o += R(x, y, l, 2130 - y, par[(i + k) % 5], sw) + P(`M${x - 22} ${n(y + 8)} L${n(x + l / 2)} ${n(y - 100)} L${n(x + l + 22)} ${n(y + 8)} Z`, tel[(i + k) % 4], sw);
        o += janela(x + l / 2 - 36, y + 45, 72, 80, '#9CCFE0');
      }
      return o;
    };
    s += fila(1560, 1, 7, 230, 5) + fila(1760, 2, 6, 270, 7) + fila(1970, 3, 6, 290, 8);
    return s;
  }

  /* ---------- sala ---------- */
  function quadro(x, y, w, hh, tipo) {
    let s = P(`M${x + 20} ${y} L${x + w / 2} ${y - 55} L${x + w - 20} ${y}`, 'none', 5) + R(x, y, w, hh, '#C9914A', 8, 8) + R(x + 18, y + 18, w - 36, hh - 36, '#CDEAF5', 5);
    if (tipo) s += P(`M${x + 22} ${y + hh - 22} L${x + w * 0.4} ${y + hh * 0.4} L${x + w * 0.58} ${y + hh * 0.66} L${x + w * 0.72} ${y + hh * 0.52} L${x + w - 22} ${y + hh - 22} Z`, '#6FA374', 5) + C(x + w * 0.72, y + hh * 0.3, 18, '#FFD23F', 4);
    else s += C(x + w / 2, y + hh * 0.45, w * 0.17, '#F2B891', 5) + P(`M${x + w * 0.24} ${y + hh - 20} Q${x + w / 2} ${y + hh * 0.45} ${x + w * 0.76} ${y + hh - 20} Z`, '#8E5BA8', 5);
    return s;
  }
  function sala(t) {
    let s = R(-200, -200, 1480, 1480, '#B9C9E8');
    for (let x = -170; x < 1280; x += 130) {
      s += P(`M${x} -200 V1000`, 'none', 26, '#AFC0E2');
      for (let y = -90; y < 960; y += 190) s += C(x + 65, y + ((x + 170) / 130 % 2) * 95, 9, '#DCE6F8');
    }
    s += R(-200, 1020, 1480, 250, '#F0E2C8', 7) + R(-200, 1000, 1480, 36, '#D8B98C', 7);
    for (let x = -180; x < 1280; x += 210) s += R(x, 1075, 170, 150, '#E6D3B2', 5, 10);
    // janela com cortinas
    s += R(350, 220, 380, 480, '#8FD3F4', 10) + `<g>${nuvem(470 + Math.sin(t * 0.25) * 50, 360, 0.55, 5)}</g>` +
      P('M355 640 Q450 560 540 640 Q640 570 725 630 V695 H355 Z', '#8DBF8B', 6) + P('M540 220 V700 M350 450 H730', 'none', 10) + R(325, 695, 430, 34, '#F0E2C8', 7, 8);
    const b = Math.sin(t * 1.6) * 14;
    s += P(`M290 190 H420 Q390 450 ${n(420 + b)} 760 H290 Z`, '#C8516A', 8) + P(`M790 190 H660 Q690 450 ${n(660 + b)} 760 H790 Z`, '#C8516A', 8) +
      P('M330 200 Q320 470 335 750 M750 200 Q760 470 745 750', 'none', 6, '#A83C55') + R(265, 170, 550, 32, '#7D4A2A', 7, 16);
    s += quadro(-60, 330, 250, 300, 0) + quadro(890, 300, 260, 210, 1);
    // relógio de pêndulo
    const a = Math.sin(t * 3.14) * 16;
    s += G(`rotate(${n(a)} 1010 690)`, P('M1010 690 V860', 'none', 8) + C(1010, 870, 26, '#FFD23F', 6)) + C(1010, 660, 72, '#7D4A2A', 8) + C(1010, 660, 53, '#FFF8E8', 6) + P('M1010 660 V624 M1010 660 H1038', 'none', 8);
    // prateleira de livros
    const cores = ['#C8516A', '#4E7BA6', '#E2B23C', '#6B4E8E', '#5E8F68'];
    let lx = -110;
    for (let i = 0; i < 6; i++) { const w = 34 + h(i, 5) * 20, hh = 100 + h(i, 6) * 55; s += R(lx, 830 - hh, w, hh, cores[i % 5], 6, 4); lx += w + 2; }
    s += R(-150, 830, 450, 28, '#9A6038', 7, 6) + vasinho(210, 815, 0.75, '#FFF4DE');
    // piso de madeira
    s += R(-200, CHAO, 1480, 850, '#C98F5A', 7);
    let y = CHAO, alt = 55, j = 0;
    while (y < 2120) {
      s += P(`M-200 ${y} H1280`, 'none', 4, '#8F5C36');
      for (let x = -200 + h(j, 7) * 300; x < 1280; x += 390) s += P(`M${n(x)} ${y} v${alt}`, 'none', 4, '#8F5C36');
      y += alt; alt += 14; j++;
    }
    s += R(-200, CHAO - 10, 1480, 28, '#8F5C36', 6);
    s += E(540, 1630, 560, 190, '#B4556B', 7) + E(540, 1630, 470, 148, '#E9C9A0', 6) + E(540, 1630, 370, 108, '#B4556B', 5);
    // sofá (esquerda) e mesinha com abajur (direita)
    s += R(-210, 1010, 420, 260, '#4E7BA6', 9, 70) + R(-200, 1180, 440, 160, '#5C8DBA', 9, 40) + R(170, 1130, 100, 240, '#4E7BA6', 9, 48) +
      R(-150, 1370, 40, 45, '#7D4A2A', 7) + R(190, 1365, 40, 45, '#7D4A2A', 7) + R(-80, 1070, 150, 130, '#F2D16B', 7, 36);
    s += R(880, 1150, 300, 34, '#9A6038', 8, 8) + R(905, 1184, 26, 200, '#7D4A2A', 7) + R(1130, 1184, 26, 200, '#7D4A2A', 7) +
      R(1015, 1030, 24, 120, '#E2B23C', 6) + P('M950 1040 L985 925 H1070 L1105 1040 Z', '#FFE9A6', 8);
    return s;
  }

  /* ---------- fundos de close ---------- */
  function raios(cx, cy, q, ang, f) {
    let s = '';
    for (let i = 0; i < q; i++) {
      const a = ang + i * 2 * Math.PI / q, b = a + Math.PI / q;
      s += P(`M${cx} ${cy} L${n(cx + Math.cos(a) * 2100)} ${n(cy + Math.sin(a) * 2100)} L${n(cx + Math.cos(b) * 2100)} ${n(cy + Math.sin(b) * 2100)} Z`, f);
    }
    return s;
  }
  // os raios passam da folga, então recorta na área desenhada
  const caixa = (nome, s) => `<svg x="-200" y="-200" width="1480" height="2320" viewBox="-200 -200 1480 2320" overflow="hidden" data-cen="${nome}">${s}</svg>`;
  function closeQuente(t) {
    let s = R(-200, -200, 1480, 2320, '#FFE9A8') + raios(540, 850, 16, t * 0.08, '#FFDC80');
    s += C(540, 850, 600, '#FFF0BF') + C(540, 850, 430, '#FFF8DC');
    for (let i = 0; i < 16; i++) {
      const x = i % 2 ? 940 + h(i, 8) * 230 : -110 + h(i, 8) * 230, y = wrap(h(i, 9) * 2300 - t * (30 + h(i, 1) * 30), -240, 2160);
      const r = (14 + h(i, 4) * 24) * (1 + Math.sin(t * 2 + i) * 0.15);
      s += P(`M${n(x)} ${n(y - r)} Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)} Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)} Z`, '#FFFFFF', 4, '#F2B33D');
    }
    return caixa('close_quente', s);
  }
  function closeTenso(t) {
    let s = R(-200, -200, 1480, 2320, '#5B5F97') + raios(540, 850, 22, -t * 0.05, '#51558B');
    const p = 1 + Math.sin(t * 6) * 0.025;
    s += C(540, 850, 620 * p, '#7377AE') + C(540, 850, 470 * p, '#9A9ECC') + C(540, 850, 320 * p, '#BFC1E2');
    // linhas de tensão nas bordas
    for (let i = 0; i < 44; i++) {
      const a = i * 2 * Math.PI / 44 + h(i, 2) * 0.1, r0 = 720 + h(i, 3) * 190 + Math.sin(t * 14 + i * 2.3) * 35;
      const X = (r, d) => `${n(540 + Math.cos(a + d) * r * 0.8)} ${n(850 + Math.sin(a + d) * r * 1.3)}`;
      s += P(`M${X(r0, 0)} L${X(1800, -0.024)} L${X(1800, 0.024)} Z`, '#2E2A55');
    }
    return caixa('close_tenso', s);
  }

  /* ---------- helpers dos fundos novos ---------- */
  const lim = v => Math.max(0, Math.min(1, v || 0));
  const suave = v => v * v * (3 - 2 * v);
  const txt = (x, y, tam, cor, s) => `<text x="${n(x)}" y="${n(y)}" font-family="Arial Black, Poppins, sans-serif" font-size="${tam}" font-weight="900" text-anchor="middle" fill="${cor}">${s}</text>`;
  const posteObj = (x, y, s) => G(`translate(${n(x)} ${n(y)}) scale(${s == null ? 1 : s}) translate(0 -1434)`, poste(0));
  function arvore(x, y, s, t, i) {
    const b = Math.sin(t * 1.4 + i) * 9;
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, R(-24, -230, 48, 232, '#8A5A38', 7, 10) +
      G(`translate(${n(b)} 0)`, C(-80, -270, 80, '#5E9B5C', 7) + C(82, -275, 85, '#5E9B5C', 7) + C(0, -350, 115, '#6FB26A', 7) + C(-30, -275, 70, '#6FB26A') +
        C(-45, -370, 13, '#E5484D', 4) + C(60, -310, 13, '#E5484D', 4) + C(-85, -270, 13, '#E5484D', 4)));
  }

  /* ---------- escola ---------- */
  function carteira(x, y, cor) {
    return R(x + 18, y, 22, 190, '#5C6670', 6, 6) + R(x + 220, y, 22, 190, '#5C6670', 6, 6) + R(x, y - 34, 260, 42, '#C08553', 8, 10) +
      R(x + 30, y + 40, 200, 30, '#9A6038', 6, 8) + R(x + 40, y - 66, 110, 34, cor, 6, 5) + P(`M${x + 170} ${y - 42} L${x + 230} ${y - 62}`, 'none', 12, '#F2B33D');
  }
  function escola(t) {
    let s = R(-200, -200, 1480, 1480, '#F6DFA4');
    for (let x = -200; x < 1280; x += 160) s += R(x, -200, 80, 1220, '#F2D795');
    s += R(-200, 1000, 1480, 280, '#8CC3B5', 7) + R(-200, 980, 1480, 34, '#C08553', 7);
    // varal de desenhos
    s += P('M-200 90 Q540 190 1280 90', 'none', 5);
    ['#FF8A80', '#8FD3F4', '#FFD23F', '#A8DF8E', '#D7A8F0', '#FFB366', '#8FD3F4'].forEach((c, i) => {
      const x = -100 + i * 200, y = 90 + 100 * (1 - Math.pow((x - 540) / 740, 2)) * 0.5;
      s += G(`translate(${x} ${n(y)}) rotate(${n(Math.sin(t * 1.8 + i) * 4)})`, R(-55, 0, 110, 135, '#FFFFFF', 6, 6) + C(0, 52, 28, c, 5) + P('M-35 110 H35', 'none', 8, c) + R(-10, -14, 20, 30, '#9A6038', 4, 4));
    });
    // lousa
    s += R(170, 330, 740, 480, '#C08553', 10, 18) + R(198, 358, 684, 424, '#2F6B52', 6, 6);
    s += txt(540, 460, 74, '#F4F7EE', 'A B C  1 2 3') + P('M260 505 H820', 'none', 6, '#F4F7EE') +
      P('M300 700 V610 L370 550 L440 610 V700 Z M350 700 V650 H390 V700', 'none', 8, '#F4F7EE') + C(720, 600, 45, 'none') +
      `<circle cx="720" cy="600" r="45" fill="none" stroke="#FFE27A" stroke-width="8"/>` +
      P('M720 535 V510 M720 665 V690 M655 600 H630 M785 600 H810 M674 554 L656 536 M766 554 L784 536 M674 646 L656 664 M766 646 L784 664', 'none', 8, '#FFE27A') +
      P('M470 690 q35 -45 70 0 t70 0', 'none', 8, '#FF9EB0');
    s += R(190, 795, 700, 26, '#9A6038', 7, 8) + R(260, 780, 60, 16, '#FFFFFF', 4, 6) + R(345, 780, 46, 16, '#FFE27A', 4, 6) + R(780, 762, 80, 34, '#4E7BA6', 5, 6);
    // relógio
    s += C(990, 420, 72, '#E5484D', 8) + C(990, 420, 54, '#FFF8E8', 5) + P(`M990 420 V384 M990 420 L${n(990 + Math.sin(t) * 40)} ${n(420 - Math.cos(t) * 40)}`, 'none', 7);
    // cartaz e estante com globo
    s += R(-90, 360, 200, 260, '#FFF4DE', 7, 8) + C(10, 450, 52, '#FFD23F', 6) + P('M-55 560 H75 M-40 590 H55', 'none', 10, '#4E7BA6');
    s += R(-200, 850, 340, 30, '#9A6038', 7, 6) + P('M-40 850 L-20 815 H20 L40 850 Z', '#7D4A2A', 6) + C(0, 750, 68, '#5DB7EE', 7) +
      G(`translate(${n(Math.sin(t * 0.8) * 10)} 0)`, P('M-45 730 q30 -40 55 -10 q-5 35 -30 30 q-10 20 -25 -20 Z M10 775 q30 -10 35 10 q-15 25 -35 -10 Z', '#6FB26A', 4)) +
      `<circle cx="0" cy="750" r="68" fill="none" stroke="${K}" stroke-width="7"/>` + P('M55 690 Q115 750 55 808', 'none', 9, '#F2B33D');
    s += R(935, 850, 345, 30, '#9A6038', 7, 6);
    ['#C8516A', '#4E7BA6', '#E2B23C', '#6B4E8E', '#5E8F68', '#C8516A'].forEach((c, i) => { const hh = 100 + h(i, 6) * 55; s += R(955 + i * 48, 850 - hh, 44, hh, c, 6, 4); });
    // piso
    s += R(-200, CHAO, 1480, 850, '#D99E66', 7);
    let y = CHAO, alt = 55, j = 0;
    while (y < 2120) {
      s += P(`M-200 ${y} H1280`, 'none', 4, '#A06A40');
      for (let x = -200 + h(j, 7) * 300; x < 1280; x += 390) s += P(`M${n(x)} ${y} v${alt}`, 'none', 4, '#A06A40');
      y += alt; alt += 14; j++;
    }
    s += R(-200, CHAO - 10, 1480, 28, '#8F5C36', 6);
    s += carteira(-150, 1340, '#E5484D') + carteira(970, 1340, '#3D8BFD') + carteira(-190, 1760, '#2FB673') + carteira(1010, 1760, '#8E5BD6');
    return s;
  }

  /* ---------- rua ---------- */
  function rua(t) {
    let s = R(-200, -200, 1480, 1500, '#9EDBF5') + R(-200, 620, 1480, 700, '#C8ECF9');
    s += C(150, 170, 90 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [110, 330, 520], 6);
    s += casa(-210, 690, 300, '#C9DDEB', '#6B4E8E', 2) + casa(130, 830, 260, '#FFD8A8', '#A8453B', 1) + casa(690, 780, 260, '#CFE0C3', '#B5654A', 0) + casa(990, 660, 300, '#F6E3A1', '#4E7BA6', 1);
    // muro com cerca viva no meio
    s += R(390, 1090, 300, 180, '#E9D3B0', 7);
    for (let i = 0; i < 5; i++) s += C(415 + i * 62, 1085, 42, i % 2 ? '#6FB26A' : '#5E9B5C', 6);
    s += R(390, 1090, 300, 40, '#C9A983', 6) + arvore(540, 1090, 0.85, t, 1);
    // calçada, meio-fio e rua
    s += R(-200, CHAO, 1480, 330, '#D8D2C6', 7);
    for (let x = -240; x < 1300; x += 190) s += P(`M${x + 70} ${CHAO} L${n(540 + (x + 70 - 540) * 1.35)} 1600`, 'none', 5, '#B5AE9F');
    s += P('M-200 1410 H1280', 'none', 5, '#B5AE9F');
    s += R(-200, 1600, 1480, 50, '#A9A294', 7) + R(-200, 1650, 1480, 470, '#6D7280', 7);
    for (let x = -160; x < 1280; x += 330) s += R(x, 1850, 180, 34, '#FFE27A', 5, 8);
    s += R(-200, CHAO - 6, 1480, 22, '#A89C88', 6);
    s += posteObj(40, 1420, 1) + posteObj(1045, 1420, 1) + vasinho(215, 1290, 0.75, '#FF7A8A') + vasinho(880, 1290, 0.75, '#FFD23F');
    // folhas ao vento
    for (let i = 0; i < 5; i++) {
      const x = wrap(i * 290 + t * (90 + i * 12), -240, 1320), y = 1480 + i * 35 + Math.sin(t * 3 + i) * 25;
      s += G(`translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(t * 4 + i) * 50)})`, P('M-20 0 Q0 -18 20 0 Q0 18 -20 0 Z', '#E2913C', 4));
    }
    return s;
  }

  /* ---------- telhados ---------- */
  function telhado(x, y, w, hh, cor, escura, parede) {
    // duas águas de frente, com fileiras de telhas
    const topo = x + w / 2;
    let s = R(x + 40, y + hh - 10, w - 80, 2140 - y - hh, parede, 8);
    s += P(`M${x} ${y + hh} L${x + w * 0.2} ${y} H${x + w * 0.8} L${x + w} ${y + hh} Z`, cor, 9);
    for (let k = 1; k < 5; k++) {
      const u = k / 5, yy = y + hh * u, x0 = x + w * 0.2 * (1 - u), x1 = x + w - w * 0.2 * (1 - u), q = Math.round((x1 - x0) / 66), passo = (x1 - x0) / q;
      let d = `M${n(x0)} ${n(yy)}`;
      for (let i = 0; i < q; i++) d += ` q${n(passo / 2)} 26 ${n(passo)} 0`;
      s += P(d, 'none', 6, escura);
    }
    s += R(x + w * 0.2 - 16, y - 20, w * 0.6 + 32, 30, escura, 7, 14);
    s += janela(topo - 50, y + hh + 70, 100, 110, '#FFE9A6');
    return s;
  }
  function chamine(x, y, t, i) {
    let s = '';
    for (let k = 0; k < 4; k++) {
      const u = wrap(t * 0.28 + k * 0.25 + i * 0.13, 0, 1);
      s += `<g opacity="${(Math.sin(u * Math.PI) * 0.85).toFixed(2)}">${C(x + u * 90 + Math.sin(u * 7 + i) * 18, y - 30 - u * 230, 18 + u * 34, '#FFFFFF', 4)}</g>`;
    }
    return s + R(x - 38, y, 76, 140, '#B8644A', 8) + R(x - 48, y - 22, 96, 30, '#8A4B3A', 7, 6) + P(`M${x - 38} ${y + 50} H${x + 38} M${x - 38} ${y + 95} H${x + 38}`, 'none', 4, '#8A4B3A');
  }
  function telhados(t) {
    let s = R(-200, -200, 1480, 2320, '#6FBDF0') + R(-200, 420, 1480, 1700, '#96CFF4') + R(-200, 850, 1480, 1270, '#C3E4F8') + R(-200, 1180, 1480, 940, '#FFE3C2');
    s += C(930, 190, 105 + Math.sin(t * 1.5) * 5, '#FFE27A', 7) + nuvens(t, [60, 480, 800], 6) + nuvens(t * 1.6 + 40, [280], 5);
    // cidade ao longe
    for (let i = 0; i < 13; i++) {
      const x = -210 + i * 118, y = 1260 + h(i, 21) * 120;
      s += R(x, y, 100, 700, i % 2 ? '#9FB7D9' : '#B4C6E2') + P(`M${x - 10} ${n(y + 4)} L${x + 50} ${n(y - 60)} L${x + 110} ${n(y + 4)} Z`, '#8AA2C9');
      s += R(x + 36, y + 40, 28, 36, '#FFF0C2');
    }
    s += R(500, 1110, 70, 330, '#9FB7D9') + P('M485 1115 L535 1010 L585 1115 Z', '#8AA2C9') + C(535, 1170, 22, '#FFF8E8');
    for (let i = 0; i < 3; i++) {
      const x = wrap(120 + i * 420 + t * (70 + i * 10), -300, 1380), y = 940 + i * 70 + Math.sin(t * 2 + i) * 16, a = Math.sin(t * 8 + i * 2) * 15;
      s += P(`M${n(x - 30)} ${n(y - a)} Q${n(x - 12)} ${n(y - 20)} ${n(x)} ${n(y)} Q${n(x + 12)} ${n(y - 20)} ${n(x + 30)} ${n(y - a)}`, 'none', 6);
    }
    // telhados grandes na frente
    s += chamine(20, 1360, t, 0) + telhado(-260, 1460, 560, 260, '#C8584A', '#8F3830', '#F6E3A1');
    s += chamine(1020, 1400, t, 1) + telhado(780, 1500, 560, 250, '#4E7BA6', '#345777', '#F2C6A0');
    // antena e catavento
    s += P('M180 1450 V1270 M135 1290 H225 M145 1325 H215 M155 1360 H205', 'none', 8);
    s += P('M890 1490 V1340', 'none', 8) + G(`translate(890 1340) scale(${Math.cos(t * 1.3).toFixed(3)} 1)`, P('M-55 0 H45 L25 -18 M45 0 L25 18 M-55 0 l-20 -24 h35 l20 24 l-20 24 h-35 Z', '#FFD23F', 6));
    s += chamine(690, 1700, t, 2) + telhado(200, 1800, 680, 230, '#8E5BA8', '#5F3A74', '#FFF0D6');
    return s;
  }

  /* ---------- rua vista de cima: asfalto x 280..800 livre ---------- */
  function telhadoCima(x, y, w, hh, cor, escura) {
    let s = R(x + 18, y + 22, w, hh, 'rgba(35,22,16,0.25)', 0, 12) + R(x, y, w, hh, cor, 8, 10) + R(x + w / 2, y + 4, w / 2 - 4, hh - 8, escura);
    for (let yy = y + 45; yy < y + hh - 20; yy += 55) s += P(`M${x + 6} ${yy} H${x + w - 6}`, 'none', 5, 'rgba(35,22,16,0.22)');
    return s + P(`M${x + w / 2} ${y} V${y + hh}`, 'none', 9) + R(x + w * 0.18, y + hh * 0.2, 46, 46, '#8A4B3A', 6, 6);
  }
  function copa(x, y, r, t, i) {
    const b = Math.sin(t * 1.5 + i) * 6;
    return C(x + 20, y + 24, r, 'rgba(35,22,16,0.25)') + C(x, y, r, '#5E9B5C', 7) + C(x + b - r * 0.2, y - r * 0.2, r * 0.6, '#6FB26A') + C(x + b + r * 0.2, y + r * 0.1, r * 0.14, '#E5484D', 3);
  }
  function ruaCima(t) {
    let s = R(-200, -200, 1480, 2320, '#8FCB7E');
    s += R(170, -200, 740, 2320, '#D8D2C6', 7);
    for (let y = -200; y < 2120; y += 120) s += P(`M170 ${y} H280 M800 ${y + 60} H910`, 'none', 5, '#B5AE9F');
    s += R(280, -200, 520, 2320, '#6D7280', 8);
    for (let y = -180; y < 2120; y += 260) s += R(524, y, 32, 140, '#FFE27A', 5, 10);
    for (let i = 0; i < 7; i++) s += R(315 + i * 68, 960, 42, 190, '#F4F1E8', 0, 6);
    const tel = [['#C8584A', '#A94539'], ['#4E7BA6', '#3D6489'], ['#E2913C', '#C4762B'], ['#8E5BA8', '#74468C'], ['#C8516A', '#A93F56']];
    for (let i = 0; i < 6; i++) {
      const y = -180 + i * 390, a = tel[i % 5], b = tel[(i + 2) % 5];
      s += telhadoCima(-190, y, 290, 300, a[0], a[1]) + telhadoCima(985, y + 160, 280, 290, b[0], b[1]);
      s += copa(75, y + 345, 62, t, i) + copa(1000, y + 75, 66, t, i + 3);
    }
    // carro, bueiro, hidrante
    s += C(400, 640, 42, '#59606D', 6) + P('M375 640 H425 M400 615 V665', 'none', 5);
    s += R(826, 360, 76, 160, '#FFD23F', 7, 30) + R(836, 392, 56, 40, '#BFE3EE', 5, 10) + R(836, 468, 56, 28, '#BFE3EE', 5, 8);
    s += C(215, 1330, 30, '#E5484D', 7) + C(215, 1330, 12, '#FF8A80', 4);
    // nuvens passando abaixo da câmera, nas bordas
    for (let i = 0; i < 3; i++) {
      const x = i % 2 ? 1040 : 40, y = wrap(i * 780 + 200 + t * (60 + i * 15), -400, 2300);
      s += `<g opacity="0.85">${nuvem(x + Math.sin(t * 0.7 + i) * 30, y, 0.9, 5)}</g>`;
    }
    return s;
  }

  /* ---------- mesa ---------- */
  function mesa(t) {
    let s = R(-200, -200, 1480, 1100, '#B9C9E8');
    for (let x = -170; x < 1280; x += 130) s += P(`M${x} -200 V900`, 'none', 26, '#AFC0E2');
    s += quadro(-40, 260, 270, 290, 1) + quadro(860, 210, 250, 300, 0);
    // abajur pendente com luz
    const a = Math.sin(t * 1.3) * 3;
    s += G(`translate(540 -200) rotate(${n(a)})`, P('M0 0 V330', 'none', 9) + P('M-130 440 Q-110 320 0 320 Q110 320 130 440 Z', '#E5484D', 8) + E(0, 442, 105, 24, '#FFE9A6', 6));
    s += `<g opacity="0.25">${P(`M${n(430 - a * 8)} 245 L150 900 H930 L${n(650 - a * 8)} 245 Z`, '#FFF3B0')}</g>`;
    // tampo
    s += R(-200, 800, 1480, 1320, '#C08553', 9);
    for (let y = 930, j = 0; y < 2120; y += 150 + j * 12, j++) {
      s += P(`M-200 ${y} H1280`, 'none', 6, '#9A6038');
      for (let i = 0; i < 3; i++) { const x = -150 + h(j * 3 + i, 31) * 1300; s += P(`M${n(x)} ${y + 50} q60 -18 130 0 M${n(x + 40)} ${y + 85} h60`, 'none', 5, '#A96F42'); }
    }
    // toalha redonda no centro
    s += E(540, 1300, 420, 175, '#FFF4DE', 8) + `<ellipse cx="540" cy="1300" rx="370" ry="148" fill="none" stroke="#E8505B" stroke-width="12" stroke-dasharray="26 22"/>`;
    // cola, pincel, fita, caneca
    s += G('translate(120 1660) rotate(-28)', R(-55, -130, 110, 230, '#FFD23F', 8, 24) + P('M-24 -130 L-10 -200 H10 L24 -130 Z', '#E5484D', 7) + R(-55, -60, 110, 90, '#FFFFFF', 5) + txt(0, -3, 32, '#E5484D', 'COLA'));
    s += G('translate(930 1650) rotate(35)', R(-16, -170, 32, 210, '#3D8BFD', 7, 14) + R(-24, 35, 48, 36, '#B9C2CC', 6, 4) + P('M-24 70 Q-30 140 0 160 Q30 140 24 70 Z', '#6B4128', 6));
    s += C(960, 1010, 78, '#E8E2D0', 8) + C(960, 1010, 34, '#C08553', 7);
    s += P('M150 950 q70 0 60 55 q-10 40 -60 25', 'none', 26) + P('M150 950 q70 0 60 55 q-10 40 -60 25', 'none', 12, '#3D8BFD') + R(30, 920, 130, 150, '#3D8BFD', 8, 22) + E(95, 925, 65, 18, '#7D4A2A', 7);
    for (let i = 0; i < 2; i++) { const u = wrap(t * 0.4 + i * 0.5, 0, 1); s += `<g opacity="${(Math.sin(u * Math.PI) * 0.8).toFixed(2)}">${P(`M${75 + i * 40} ${n(890 - u * 90)} q-18 -24 0 -46 q18 -24 0 -46`, 'none', 8, '#FFFFFF')}</g>`; }
    return s;
  }

  /* ---------- janela: vão x 240..840, peitoril y=1250 ---------- */
  function janelaGrande(t) {
    const V = 330;
    // lado de fora
    let s = R(220, V - 20, 640, 960, '#8FD3F4') + C(720, 490, 62 + Math.sin(t * 1.5) * 3, '#FFE27A', 6) + nuvem(420 + Math.sin(t * 0.3) * 90, 500, 0.8, 5) + nuvem(690 + Math.sin(t * 0.25 + 2) * 80, 700, 0.55, 5);
    s += P('M220 940 Q380 830 520 920 Q680 810 860 900 V1270 H220 Z', '#9CCB9A', 6) + arvore(330, 1180, 0.9, t, 0) + arvore(770, 1230, 0.7, t, 2);
    s += R(220, 1150, 640, 120, '#E9D3B0', 6);
    for (let x = 240; x < 860; x += 80) s += R(x, 1110, 34, 140, '#FFF4DE', 6, 12);
    for (let i = 0; i < 2; i++) {
      const x = 380 + i * 250 + Math.sin(t * 1.1 + i * 3) * 80, y = 760 + i * 120 + Math.sin(t * 2.3 + i) * 40, a = 0.35 + Math.abs(Math.sin(t * 9 + i)) * 0.65;
      s += G(`translate(${n(x)} ${n(y)}) scale(${a.toFixed(2)} 1)`, E(-17, -6, 17, 20, i ? '#FF7A8A' : '#FFD23F', 4) + E(17, -6, 17, 20, i ? '#FF7A8A' : '#FFD23F', 4)) + R(x - 3, y - 20, 6, 36, K, 0, 3);
    }
    // parede em volta do vão
    s += P(`M-200 -200 H1280 V2120 H-200 Z M240 ${V} V1250 H840 V${V} Z`, '#F2C6A0').replace('<path ', '<path fill-rule="evenodd" ');
    for (let x = -200; x < 1280; x += 130) {
      const meio = x + 26 > 190 && x < 890;
      s += meio ? R(x, -200, 52, V + 165, '#EDB98F') + R(x, 1340, 52, 270, '#EDB98F') : R(x, -200, 52, 1810, '#EDB98F');
    }
    // folhas abertas para dentro
    [[240, -1], [840, 1]].forEach(q => {
      const x = q[0], d = q[1];
      s += P(`M${x} ${V} L${x + d * 135} ${V - 55} V1300 L${x} 1250 Z`, '#FFF4DE', 8) +
        P(`M${x + d * 22} ${V + 30} L${x + d * 113} ${V - 8} V745 L${x + d * 22} 750 Z M${x + d * 22} 800 L${x + d * 113} 802 V1240 L${x + d * 22} 1205 Z`, '#BFE3EE', 6) + C(x + d * 110, 785, 11, '#F2B33D', 5);
    });
    s += `<rect x="240" y="${V}" width="600" height="${1250 - V}" fill="none" stroke="${K}" stroke-width="9"/>` + R(215, V - 40, 650, 44, '#FFF4DE', 8, 8);
    // cortinas
    const b = Math.sin(t * 1.7) * 16;
    s += P(`M40 250 H190 Q150 600 ${n(150 + b)} 1020 Q90 1000 40 1040 Z`, '#C8516A', 8) + P(`M1040 250 H890 Q930 600 ${n(930 + b)} 1020 Q990 1000 1040 1040 Z`, '#C8516A', 8) +
      P('M80 260 Q95 600 75 990 M1000 260 Q985 600 1005 990', 'none', 6, '#A83C55') + R(10, 230, 1060, 32, '#7D4A2A', 7, 16);
    // peitoril (topo em y=1250)
    s += R(170, 1250, 740, 58, '#D8B98C', 8, 10) + R(205, 1308, 670, 30, '#B89A7C', 7, 8);
    s += vasinho(1000, 1225, 0.8, '#FF7A8A') + R(930, 1247, 150, 24, '#9A6038', 7, 6);
    // piso
    s += R(-200, 1600, 1480, 520, '#C98F5A', 7);
    for (let y = 1660, j = 0; y < 2120; y += 75 + j * 14, j++) s += P(`M-200 ${y} H1280`, 'none', 5, '#8F5C36');
    s += R(-200, 1586, 1480, 28, '#8F5C36', 6);
    return s;
  }

  /* ---------- close do assoalho: parede até y=1180, pisar em y=1400 ---------- */
  function chaoClose(t) {
    const H = 1180;
    let s = R(-200, -200, 1480, H + 200, '#B9C9E8');
    for (let x = -170; x < 1280; x += 190) s += P(`M${x} -200 V${H}`, 'none', 38, '#AFC0E2');
    s += R(-200, 890, 1480, 290, '#F0E2C8', 8) + R(-200, 865, 1480, 44, '#D8B98C', 8);
    for (let x = -180; x < 1280; x += 300) s += R(x, 955, 250, 170, '#E6D3B2', 6, 14);
    s += R(-120, 760, 40, 440, '#7D4A2A', 8, 8) + R(90, 760, 40, 440, '#7D4A2A', 8, 8) + R(-160, 730, 330, 60, '#9A6038', 8, 14);
    s += R(-200, H, 1480, 940, '#C98F5A', 8);
    // tábuas em perspectiva
    let y = H, alt = 80, j = 0;
    while (y < 2120) {
      s += R(-200, y, 1480, alt, j % 2 ? '#C28752' : '#CF9761') + P(`M-200 ${y} H1280`, 'none', 7, '#8F5C36');
      for (let x = -200 + h(j, 17) * 420; x < 1280; x += 620) s += P(`M${n(x)} ${y} v${alt}`, 'none', 7, '#8F5C36') + C(x + 24, y + alt / 2, 7, '#7D4A2A') + P(`M${n(x + 90)} ${n(y + alt * 0.55)} q80 -16 170 0`, 'none', 5, '#A96F42');
      y += alt; alt += 30; j++;
    }
    s += R(-200, H - 14, 1480, 38, '#8F5C36', 7);
    s += `<g opacity="0.2">${P('M720 -200 H1000 L820 2120 H360 Z', '#FFF3B0')}</g>`;
    for (let i = 0; i < 18; i++) {
      const x = wrap(h(i, 41) * 1480 + t * (8 + i % 4 * 5), -200, 1280), yy = wrap(h(i, 42) * 2000 - t * (14 + i % 3 * 7), -100, 1900);
      s += `<circle cx="${n(x + Math.sin(t * 1.5 + i) * 14)}" cy="${n(yy)}" r="${4 + i % 3 * 2}" fill="#FFF8DC" opacity="0.75"/>`;
    }
    return s;
  }

  /* ---------- botas de ferro em close: (x,y) = chão entre elas; s=1 tem cerca de 720 px de largura ---------- */
  const FERRO = '#6E7B88', FERRO_E = '#4A545F', FERRO_C = '#AAB7C2', REBITE = '#D5DEE5';
  function botaUma(d) { // d = -1 esquerda, 1 direita (bico para fora)
    const X = v => n(d * v);
    let s = R(d * 140 - 62, -640, 124, 360, '#C4845A', 9, 30);
    s += P(`M${X(45)} -335 H${X(232)} L${X(228)} -150 Q${X(240)} -128 ${X(285)} -122 Q${X(350)} -108 ${X(345)} -40 L${X(342)} -28 H${X(38)} V-55 Q${X(58)} -190 ${X(45)} -335 Z`, FERRO, 10);
    s += P(`M${X(70)} -310 Q${X(82)} -190 ${X(68)} -80`, 'none', 18, FERRO_C) + P(`M${X(255)} -112 Q${X(312)} -98 ${X(318)} -55`, 'none', 14, FERRO_C);
    s += R(d * 140 - 110, -368, 220, 62, FERRO_E, 9, 20) + P(`M${X(52)} -215 H${X(230)} V-170 H${X(52)} Z`, FERRO_E, 8);
    s += P(`M${X(248)} -122 Q${X(228)} -80 ${X(235)} -28`, 'none', 8);
    s += R(d * 190 - 170, -34, 340, 46, FERRO_E, 10, 14);
    [[62, -337], [110, -337], [170, -337], [218, -337], [75, -192], [208, -192], [70, -11], [130, -11], [190, -11], [250, -11], [310, -11], [282, -75]].forEach(p => {
      s += C(d * p[0], p[1], 11, REBITE, 6);
    });
    return s + R(d * 141 - 34, -210, 68, 34, REBITE, 6, 6) + C(d * 141, -193, 8, FERRO_E, 4);
  }
  function bota(x, y, s, afunda) {
    s = s == null ? 1 : s;
    const a = lim(afunda), desce = a * 130;
    // pernas, botas e barra da saia da mãe (a saia sobe para fora do quadro)
    let corpo = botaUma(-1) + botaUma(1);
    corpo += P('M-250 -2100 H250 L330 -540 Q165 -495 0 -530 Q-165 -495 -330 -540 Z', '#2E6E8E', 10) +
      P('M-120 -2100 L-160 -535 M0 -2100 V-545 M120 -2100 L160 -535', 'none', 8, '#245771');
    let tras = E(0, 2, 370, 34, 'rgba(35,22,16,0.28)'), frente = '';
    if (a > 0.001) {
      const W = 400 + 90 * a, prof = 20 + 70 * a;
      // buraco no assoalho
      const borda = [[-W, 0], [-W * 0.78, -prof * 0.55], [-W * 0.52, -prof * 0.45], [-W * 0.25, -prof * 0.95], [0, -prof * 0.6], [W * 0.22, -prof], [W * 0.5, -prof * 0.5], [W * 0.76, -prof * 0.7], [W, 0]];
      const beira = [[W * 0.8, prof * 0.5], [W * 0.56, prof * 0.25], [W * 0.34, prof * 0.8], [W * 0.1, prof * 0.35], [-W * 0.16, prof * 0.85], [-W * 0.42, prof * 0.3], [-W * 0.68, prof * 0.7]];
      const L = l => l.map(p => `L${n(p[0])} ${n(p[1])}`).join(' ');
      tras = P(`M${-W} 0 ${L(borda)} ${L(beira)} Z`, '#3A1D16', 9);
      // o que passa da beira da frente fica escondido
      const id = `cenBota${Math.round(a * 1000)}`;
      corpo = `<clipPath id="${id}"><path d="M-900 -2400 H900 V0 H${n(W)} ${L(beira)} L${n(-W)} 0 H-900 Z"/></clipPath><g clip-path="url(#${id})">${G(`translate(0 ${n(desce)})`, corpo)}</g>`;
      frente = P(`M${n(W)} 0 ${L(beira)} L${n(-W)} 0`, 'none', 10);
      // rachaduras que crescem com o afundar
      const g = 0.25 + 0.75 * a;
      [[-W, 0, -1, -0.12], [W, 0, 1, -0.08], [-W * 0.68, prof * 0.7, -0.6, 0.8], [W * 0.34, prof * 0.8, 0.4, 1], [-W * 0.16, prof * 0.85, -0.1, 1], [W * 0.8, prof * 0.5, 0.9, 0.55], [-W * 0.52, -prof * 0.45, -0.8, -0.6], [W * 0.5, -prof * 0.5, 0.8, -0.65]].forEach((r, i) => {
        const c = (140 + h(i, 51) * 150) * g, px = -r[3], py = r[2];
        const pt = (u, z) => `${n(r[0] + r[2] * c * u + px * z * g)} ${n(r[1] + r[3] * c * u * 0.8 + py * z * g)}`;
        const trinca = P(`M${pt(0, 0)} L${pt(0.35, 26)} L${pt(0.6, -18)} L${pt(1, 6)} M${pt(0.6, -18)} L${pt(0.78, -55)}`, 'none', 9);
        if (i < 6) frente += trinca; else tras += trinca;
      });
      // lascas levantadas
      [[-W * 0.86, 12, -28], [W * 0.88, 8, 32], [-W * 0.3, prof * 0.85, -12], [W * 0.55, prof * 0.6, 18]].forEach(q => {
        frente += G(`translate(${n(q[0])} ${n(q[1])}) rotate(${n(q[2] * a)}) scale(${(0.4 + 0.6 * a).toFixed(2)})`, P('M-62 8 L-40 -30 L-8 -16 L22 -44 L62 8 Z', '#CF9761', 8));
      });
    }
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, tras + corpo + frente);
  }

  /* ---------- vaso colado: (x,y) = centro da base; s=1 tem cerca de 320 x 380 px (montado) ---------- */
  const VASO_D = 'M-105 -360 H105 Q112 -338 90 -332 Q56 -318 64 -282 C78 -240 170 -225 170 -145 C170 -80 112 -44 88 -18 L96 0 H-96 L-88 -18 C-112 -44 -170 -80 -170 -145 C-170 -225 -78 -240 -64 -282 Q-56 -318 -90 -332 Q-112 -338 -105 -360 Z';
  const PECAS = [
    // [recorte do caco, x espalhado, y espalhado, giro espalhado, desvio final x, y, giro final]
    [[[-220, 30], [-220, -80], [10, -80], [-15, 30]], -150, -34, -95, 0, 0, 0],
    [[[10, -80], [220, -80], [220, 30], [-15, 30]], 170, -38, 80, 3, 0, 1],
    [[[-220, -80], [-220, -175], [-25, -175], [10, -80]], -300, -40, -130, -5, 2, -3],
    [[[-25, -175], [40, -150], [220, -185], [220, -80], [10, -80]], 300, -48, 115, 5, -2, 3],
    [[[-220, -175], [-220, -282], [5, -282], [-25, -175]], -240, -90, 70, -3, -3, -2],
    [[[5, -282], [220, -282], [220, -185], [40, -150], [-25, -175]], 245, -100, -75, 6, 3, 3],
    [[[-220, -282], [-220, -400], [-8, -400], [20, -335], [5, -282]], -90, -30, 150, -6, -2, -5],
    [[[-8, -400], [220, -400], [220, -282], [5, -282], [20, -335]], 70, -26, -160, 8, 3, 7]
  ];
  // vaso inteiro (cada caco mostra só o seu recorte dele)
  const vasoInteiro = () => '<g clip-path="url(#cenVaso)">' + P(VASO_D, '#3D8FB5') + R(-200, -60, 400, 70, '#2C6B8C') + R(-200, -185, 400, 38, '#FFF4DE') + R(-200, -362, 400, 28, '#2C6B8C') +
    P('M-134 -110 Q-150 -175 -108 -214 M-44 -300 Q-42 -282 -48 -268', 'none', 13, '#FFFFFF') + '</g>' + P(VASO_D, 'none', 9);
  function vasoColado(x, y, s, prog) {
    s = s == null ? 1 : s;
    const p = lim(prog);
    let o = E(0, 2, 175 + 150 * (1 - p), 28, 'rgba(35,22,16,0.22)'), v = `<clipPath id="cenVaso"><path d="${VASO_D}"/></clipPath>`;
    const flor = lim((p - 0.86) / 0.14);
    if (flor > 0) {
      v += G(`translate(0 -345) scale(${(flor * (1 + Math.sin(flor * Math.PI) * 0.3)).toFixed(3)})`,
        P('M-10 20 Q-30 -90 -80 -115 M5 20 Q10 -80 65 -130', 'none', 11, '#3F6B45') + P('M-28 -50 q-55 0 -60 -30 q45 -12 60 30 Z', '#5E9B5C', 6) +
        C(-84, -120, 30, '#FF7A8A', 6) + C(-84, -120, 11, '#FFD23F', 4) + C(68, -134, 26, '#FFD23F', 6) + C(68, -134, 9, '#E2913C', 4));
    }
    PECAS.forEach((q, i) => {
      const pts = q[0], k = suave(lim((p - i * 0.07) / 0.4));
      // centro do caco medido dentro do contorno do vaso
      const dentro = pts.map(a => [Math.max(-140, Math.min(140, a[0])), Math.max(-360, Math.min(0, a[1]))]);
      let cx = 0, cy = 0;
      dentro.forEach(a => { cx += a[0] / pts.length; cy += a[1] / pts.length; });
      const px = q[1] + (cx + q[4] - q[1]) * k, py = q[2] + (cy + q[5] - q[2]) * k - Math.sin(k * Math.PI) * 130, ang = q[3] + (q[6] - q[3]) * k;
      const d = 'M' + pts.map(a => a.join(' ')).join(' L') + ' Z';
      v += G(`translate(${n(px)} ${n(py)}) rotate(${n(ang)}) translate(${n(-cx)} ${n(-cy)})`,
        `<clipPath id="cenCaco${i}"><path d="${d}"/></clipPath><g clip-path="url(#cenCaco${i})">${vasoInteiro()}</g><g clip-path="url(#cenVaso)">${P(d, 'none', 10)}</g>`);
    });
    // remendos: fita adesiva e cola escorrendo
    const rem = lim((p - 0.8) / 0.2);
    if (rem > 0) {
      const fita = (fx, fy, g) => G(`translate(${fx} ${fy}) rotate(${g}) scale(${rem.toFixed(3)})`, R(-48, -17, 96, 34, '#F2D9A0', 6, 8) + P('M-22 -8 V8 M22 -8 V8', 'none', 5, '#C9A55F'));
      v += P(`M-25 -175 q-6 ${n(30 * rem)} 2 ${n(48 * rem)} M62 -150 q8 ${n(25 * rem)} -2 ${n(38 * rem)}`, 'none', 12, '#FFE27A') +
        fita(8, -285, 62) + fita(8, -283, -48) + fita(70, -80, -18) + fita(-90, -120, 74);
    }
    o += G(`rotate(${n(-7 * suave(lim((p - 0.6) / 0.4)))})`, v);
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* ---------- gato: (x,y) = onde ele senta; s=1 tem cerca de 330 x 350 px ---------- */
  function pontaRabo(t) { return [212 + Math.sin(t * 2.4) * 26, -215 + Math.cos(t * 2.4) * 18]; }
  function rabo(x, y, s, t) {
    s = s == null ? 1 : s;
    const p = pontaRabo(t || 0);
    return [x + s * p[0], y + s * p[1]];
  }
  function gato(x, y, s, t, miando) {
    s = s == null ? 1 : s;
    t = t || 0;
    const F = '#F2A03D', E2 = '#C9701F', CL = '#FFF0D6', p = pontaRabo(t);
    const d = `M60 -40 C170 0 ${n(250 - Math.sin(t * 2.4) * 20)} -90 ${n(p[0])} ${n(p[1])}`;
    let o = P(d, 'none', 56) + P(d, 'none', 40, F) + C(p[0], p[1], 14, CL);
    // corpo
    o += P('M-105 -4 Q-130 -120 -62 -180 H62 Q130 -120 105 -4 Q0 14 -105 -4 Z', F, 9) + E(0, -82, 52, 68, CL);
    o += P('M-108 -80 q32 2 42 20 M-100 -122 q26 2 34 18 M108 -80 q-32 2 -42 20 M100 -122 q-26 2 -34 18', 'none', 13, E2);
    o += E(-88, -16, 38, 24, F, 8) + E(88, -16, 38, 24, F, 8) + R(-62, -82, 48, 82, F, 8, 24) + R(14, -82, 48, 82, F, 8, 24) + P('M-46 -18 V-4 M-30 -18 V-4 M30 -18 V-4 M46 -18 V-4', 'none', 5);
    // cabeça
    const gira = Math.sin(t * 1.5) * 4 + (miando ? Math.sin(t * 9) * 3 - 5 : 0);
    let c = P('M-98 -62 L-112 -158 L-38 -108 Z M98 -62 L112 -158 L38 -108 Z', F, 9) + P('M-88 -84 L-96 -130 L-58 -106 Z M88 -84 L96 -130 L58 -106 Z', '#FF9EB0');
    c += E(0, -30, 122, 100, F, 9) + P('M-22 -128 L-14 -88 M0 -130 V-84 M22 -128 L14 -88', 'none', 12, E2) + E(0, 14, 58, 38, CL);
    const pisca = wrap(t + 0.7, 0, 3.1) < 0.13;
    [-1, 1].forEach(l => {
      if (pisca || miando) c += P(miando ? `M${l * 70} -34 Q${l * 48} -62 ${l * 26} -34` : `M${l * 70} -40 Q${l * 48} -26 ${l * 26} -40`, 'none', 9);
      else c += E(l * 48, -42, 25, 29, '#FFFFFF', 7) + E(l * 46, -40, 17, 23, '#2F9E58') + E(l * 45, -40, 9, 19, K) + C(l * 46 + 7, -50, 7, '#FFFFFF');
      c += P(`M${l * 62} 6 L${l * 160} ${n(-8 + Math.sin(t * 3) * 4)} M${l * 62} 22 L${l * 158} 28`, 'none', 5);
    });
    c += P('M-13 -4 H13 L0 12 Z', '#FF7A8A', 5);
    if (miando) {
      const ab = 22 + Math.abs(Math.sin(t * 9)) * 14;
      c += P(`M-26 22 Q0 16 26 22 Q22 ${n(22 + ab * 1.5)} 0 ${n(22 + ab * 1.5)} Q-22 ${n(22 + ab * 1.5)} -26 22 Z`, '#7A2E2E', 7) + E(0, 18 + ab * 1.15, 14, 8, '#FF7A8A');
    } else c += P('M0 12 V22 M-26 24 Q-12 40 0 22 Q12 40 26 24', 'none', 6);
    o += G(`translate(0 ${n(-205 + Math.sin(t * 2.2) * 3)}) rotate(${n(gira)})`, c);
    if (miando) o += P('M-165 -300 l-34 -22 M-177 -255 l-42 -4 M-133 -335 l-18 -36', 'none', 9);
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* =====================================================================
     SOMBRAS (a estrela do vídeo): translúcidas (#151029 ~0.55), função pura de t.
     (x,y) = base no chão; s = escala (1 = adulto); forca 0..2.2 controla o tamanho.
     tipo: 'monstro' | 'cachorro' | 'pequena' | 'unida'
     ===================================================================== */
  const COR_SOM = '#151029', COR_ESC = '#0A0718', BRANCO_SOM = '#F7F3FF';
  // grupo da silhueta: tudo #151029 num único grupo translúcido (sobreposição não escurece)
  const sil = s => `<g fill="${COR_SOM}" stroke="none">${s}</g>`;

  function sombraMonstro(t) {
    const resp = Math.sin(t * 1.7) * 0.012;
    const bra = 5.5 * Math.sin(t * 1.35), brb = -5.5 * Math.sin(t * 1.35 + 0.5);
    const bl = wrap(t + 0.9, 0, 4.2) < 0.17 ? 0.12 : 1;
    const olx = Math.sin(t * 0.85) * 7, oly = Math.sin(t * 1.1) * 4;
    // boca: sorriso largo que abre e fecha devagar
    const ab = 44 + 24 * Math.sin(t * 1.9);
    const xs = [-136, -100, -64, -30, 0, 30, 64, 100, 136];
    const yUp = x => -706 + 34 * (1 - (x / 136) * (x / 136));
    const yLo = x => yUp(x) + 12 + ab * (1 - 0.86 * (x / 150) * (x / 150));
    let dM = `M${xs[0]} ${n(yUp(xs[0]))}`;
    for (let i = 1; i < xs.length; i++) dM += ` L${xs[i]} ${n(yUp(xs[i]))}`;
    for (let i = xs.length - 1; i >= 0; i--) dM += ` L${xs[i]} ${n(yLo(xs[i]))}`;
    dM += ' Z';
    let dentes = '';
    const comp = Math.min(30, ab * 0.62);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1], m = (a + b) / 2;
      dentes += `M${a + 4} ${n(yUp(a + 4))} L${n(m)} ${n(yUp(m) + comp * (0.72 + 0.28 * Math.sin(i * 2.1 + 1)))} L${b - 4} ${n(yUp(b - 4))} Z`;
    }
    for (let i = 1; i < xs.length - 1; i += 2) {
      const a = xs[i] + 8, b = xs[i + 1] - 8, m = (a + b) / 2;
      dentes += `M${a} ${n(yLo(a))} L${n(m)} ${n(yLo(m) - comp * 0.62)} L${b} ${n(yLo(b))} Z`;
    }
    // braço (ombro em -230,-450) + garras
    const braco = (d) => G(`translate(0 0) ${d > 0 ? 'scale(-1 1)' : ''} rotate(${n(d > 0 ? brb : bra)} -230 -450)`,
      P('M-205 -492 C-330 -486 -424 -392 -456 -250 C-424 -208 -372 -222 -352 -264 C-330 -334 -282 -366 -228 -366 Z', COR_SOM) +
      '<ellipse cx="-438" cy="-232" rx="62" ry="48"/>' +
      P('M-474 -262 L-566 -302 L-478 -218 Z M-486 -238 L-596 -228 L-482 -196 Z M-476 -208 L-566 -148 L-456 -184 Z', COR_SOM));
    let o = '';
    // névoa na base
    o += '<path d="M-368 0 C-332 -44 -286 -14 -252 -32 C-212 -56 -172 -18 -130 -36 C-90 -54 -50 -20 0 -34 C50 -20 90 -54 130 -36 C172 -18 212 -56 252 -32 C286 -14 332 -44 368 0 Z"/>';
    // braços
    o += braco(-1) + braco(1);
    // corpo em sino
    o += '<path d="M-336 0 C-374 -122 -350 -304 -272 -446 C-232 -524 -152 -552 0 -552 C152 -552 232 -524 272 -446 C350 -304 374 -122 336 0 Z"/>';
    // espinhos nos ombros
    o += '<path d="M-286 -332 L-428 -392 L-306 -262 Z M-268 -420 L-398 -520 L-232 -470 Z M286 -332 L428 -392 L306 -262 Z M268 -420 L398 -520 L232 -470 Z"/>';
    // pescoço + cabeça
    o += '<ellipse cx="0" cy="-566" rx="176" ry="112"/>';
    o += '<ellipse cx="0" cy="-762" rx="214" ry="194"/>';
    // chifres grandes curvos
    o += '<path d="M-118 -884 C-232 -948 -304 -1058 -276 -1188 C-206 -1128 -122 -1036 -58 -952 Z M118 -884 C232 -948 304 -1058 276 -1188 C206 -1128 122 -1036 58 -952 Z"/>';
    // chifres pequenos laterais
    o += '<path d="M-196 -800 C-292 -814 -356 -862 -366 -934 C-306 -906 -248 -872 -204 -846 Z M196 -800 C292 -814 356 -862 366 -934 C306 -906 248 -872 204 -846 Z"/>';
    // arquinhos de fumaça no topo da cabeça
    o += '<path d="M-24 -948 C-52 -1010 -6 -1046 14 -994 C-6 -1004 -8 -974 2 -948 Z M34 -946 C26 -990 62 -1008 70 -972 C58 -984 48 -970 50 -946 Z"/>';

    let s = `<g opacity="0.56">${sil(o)}</g>`;
    // boca escura + dentes
    s += `<g opacity="0.62"><path d="${dM}" fill="${COR_ESC}"/></g>`;
    s += `<path d="${dentes}" fill="${BRANCO_SOM}" opacity="0.93"/>`;
    // olhos brancos com pupila escura e piscada
    const olho = (l) => {
      const ex = l * 92, ey = -826;
      return G(`translate(${n(ex)} ${n(ey + 30)}) scale(1 ${bl}) translate(${n(-ex)} ${n(-ey - 30)})`,
        `<path d="M${l * 176} -852 Q${l * 104} -908 ${l * 18} -800 Q${l * 104} -764 ${l * 176} -852 Z" fill="${BRANCO_SOM}" opacity="0.95"/>` +
        `<ellipse cx="${n(ex + olx)}" cy="${n(ey + oly)}" rx="15" ry="24" fill="${COR_SOM}" transform="rotate(${l * -18} ${n(ex + olx)} ${n(ey + oly)})"/>`);
    };
    s += olho(-1) + olho(1);
    return G(`scale(${(1 + resp).toFixed(4)})`, s);
  }

  function sombraCachorro(t) {
    // latido: um "AU" curto a cada 1.0 s + respiração
    const c = wrap(t, 0, 1.0), ab = c < 0.44 ? Math.pow(Math.sin(c / 0.44 * Math.PI), 0.75) : 0;
    const resp = Math.sin(t * 2.2) * 0.01;
    const rabo = Math.sin(t * 7.2) * 14;
    const ang = 32 * ab;
    const piv = [252, -602];
    const rotP = (x, y, a) => { const r = a * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), dx = x - piv[0], dy = y - piv[1]; return [piv[0] + dx * co - dy * si, piv[1] + dx * si + dy * co]; };
    let o = '';
    // sombra no chão
    o += '<path d="M-340 0 C-290 -28 -244 -6 -190 -20 C-136 -36 -74 -8 -20 -20 C40 -32 92 -6 152 -18 C212 -30 262 -8 340 0 Z"/>';
    // rabo abanando, para fora da traseira
    o += G(`rotate(${n(rabo)} -130 -110)`, '<path d="M-140 -78 C-300 -96 -470 -186 -478 -370 C-430 -300 -330 -190 -120 -186 Z"/>');
    // traseira sentada + tronco + peito
    o += '<ellipse cx="-66" cy="-226" rx="228" ry="222"/>';
    o += '<path d="M-176 -40 C-250 -260 -198 -512 0 -592 C110 -640 196 -596 228 -506 C268 -392 238 -150 204 -36 Z"/>';
    o += '<ellipse cx="126" cy="-392" rx="168" ry="214"/>';
    // tufos de pelo no dorso
    o += '<path d="M-18 -558 L-58 -588 L-4 -588 Z M110 -606 L96 -650 L140 -612 Z"/>';
    // patas da frente (vão entre elas)
    o += '<path d="M46 -300 L46 -30 Q46 6 84 8 L112 8 Q142 6 142 -24 L142 -300 Z"/>';
    o += '<path d="M156 -300 L156 -30 Q156 6 194 8 L226 8 Q256 6 256 -24 L256 -300 Z"/>';
    // cabeça (grupo que sobe no latido)
    let cab = '';
    // orelhas em pé, base larga e ponta dobrada
    cab += '<path d="M92 -706 C72 -800 86 -884 132 -930 C160 -876 190 -800 196 -716 Z M172 -740 C166 -840 196 -906 254 -926 C260 -856 252 -778 236 -712 Z"/>';
    // crânio + focinho + nariz
    cab += '<ellipse cx="168" cy="-628" rx="152" ry="132"/>';
    cab += '<path d="M222 -706 C318 -772 420 -752 454 -698 C478 -662 456 -622 410 -616 L246 -594 Z"/>';
    cab += '<ellipse cx="448" cy="-692" rx="34" ry="26"/>';
    // boca escura (polígono entre o lábio de cima e a mandíbula girada)
    const upL = [[246, -594], [320, -612], [388, -623], [428, -633]];
    const loL = [[430, -604], [390, -586], [340, -580], [290, -588], [250, -600]].map(p => rotP(p[0], p[1], ang));
    const dM = 'M' + upL.map(p => p.join(' ')).join(' L') + ' L' + loL.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
    cab += `<path d="${dM}" fill="${COR_ESC}" opacity="0.68"/>`;
    // dentes de cima (presos ao focinho)
    cab += `<path d="M268 -598 L292 -606 L286 -566 Z M318 -614 L344 -621 L334 -580 Z M370 -623 L396 -627 L382 -588 Z M414 -630 L436 -638 L420 -594 Z" fill="${BRANCO_SOM}" opacity="0.93"/>`;
    // mandíbula de baixo (abre com o latido) + dentes de baixo
    let mand = '<path d="M250 -606 C324 -590 396 -584 430 -604 C440 -570 404 -540 352 -536 L244 -556 Z"/>';
    mand += `<path d="M300 -588 L322 -594 L314 -630 Z M352 -584 L376 -586 L366 -622 Z M400 -590 L420 -598 L410 -632 Z" fill="${BRANCO_SOM}" opacity="0.93"/>`;
    cab += G(`rotate(${n(ang)} 250 -600)`, mand);
    // olho branco bravo + piscada
    const bl = wrap(t + 0.3, 0, 3.6) < 0.15 ? 0.14 : 1;
    cab += G(`translate(0 -704) scale(1 ${bl}) translate(0 704)`,
      `<path d="M176 -712 Q212 -752 268 -716 Q222 -680 176 -712 Z" fill="${BRANCO_SOM}" opacity="0.95"/>` +
      `<circle cx="220" cy="-710" r="12" fill="${COR_SOM}"/>`);
    cab += '<path d="M150 -726 L272 -738 L264 -708 Z"/>';
    o += G(`rotate(${n(-9 - 8 * ab)} 130 -560)`, cab);
    return G(`translate(0 ${n(-5 * ab)}) scale(${(1 + resp).toFixed(4)})`, `<g opacity="0.56">${sil(o)}</g>`);
  }

  function sombraPequena(t) {
    // bolinha fofa: pulinho, olhinhos grandes, tufinhos e pés
    const pul = Math.abs(Math.sin(t * 3.4));
    const sy = 1 + Math.sin(t * 3.4 * 2) * 0.04, sx = 1 - Math.sin(t * 3.4 * 2) * 0.035;
    const bl = wrap(t + 0.4, 0, 3.4) < 0.2;
    const lx = Math.sin(t * 0.9) * 16, ly = Math.sin(t * 1.25) * 9;
    let o = '';
    // poça/mancha na base
    o += '<ellipse cx="0" cy="236" rx="252" ry="32"/>';
    // pés e bracinhos
    o += '<ellipse cx="-116" cy="228" rx="62" ry="34"/><ellipse cx="116" cy="228" rx="62" ry="34"/>';
    o += '<ellipse cx="-232" cy="-10" rx="42" ry="58"/><ellipse cx="232" cy="-10" rx="42" ry="58"/>';
    // tufinhos no topo
    o += '<path d="M-58 -208 C-86 -288 -44 -330 -14 -286 C-38 -288 -32 -250 -18 -212 Z M36 -214 C22 -270 66 -300 82 -262 C62 -272 52 -244 58 -210 Z"/>';
    // corpo bola
    o += '<path d="M0 -240 C140 -240 240 -140 240 0 C240 130 150 238 0 238 C-150 238 -240 130 -240 0 C-240 -140 -140 -240 0 -240 Z"/>';
    let s = `<g opacity="0.56">${sil(o)}</g>`;
    // bochechas claras
    s += `<ellipse cx="-158" cy="52" rx="36" ry="21" fill="#B9A8FF" opacity="0.38"/><ellipse cx="158" cy="52" rx="36" ry="21" fill="#B9A8FF" opacity="0.38"/>`;
    // olhos
    [-1, 1].forEach(l => {
      const ex = l * 84, ey = -22;
      if (bl) s += `<path d="M${ex - l * 44} ${ey} Q${ex} ${ey + 30} ${ex + l * 44} ${ey}" fill="none" stroke="${BRANCO_SOM}" stroke-width="16" stroke-linecap="round" opacity="0.94"/>`;
      else {
        s += `<ellipse cx="${ex}" cy="${ey}" rx="50" ry="62" fill="${BRANCO_SOM}" opacity="0.95"/>`;
        s += `<ellipse cx="${n(ex + lx)}" cy="${n(ey + ly)}" rx="25" ry="32" fill="${COR_SOM}"/>`;
        s += `<circle cx="${n(ex + lx - 9)}" cy="${n(ey + ly - 14)}" r="9" fill="#FFFFFF"/>`;
      }
    });
    // sorrisinho
    s += `<path d="M-24 74 Q0 100 24 74" fill="none" stroke="${BRANCO_SOM}" stroke-width="13" stroke-linecap="round" opacity="0.9"/>`;
    return G(`translate(0 ${n(-pul * 14)}) translate(0 238) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 -238)`, s);
  }

  function sombraUnida(t) {
    // guarda-chuva com dois olhinhos: balança devagar
    const b = Math.sin(t * 1.55), b2 = Math.sin(t * 2.1 + 0.7);
    const bl = wrap(t + 1.1, 0, 3.9) < 0.18;
    const lx = Math.sin(t * 0.8) * 9, ly = Math.sin(t * 1.05) * 5;
    // cúpula do guarda-chuva: topo (0,-858), pontas (-372,-584)/(372,-584), 4 gomos
    const X = [-372, -186, 0, 186, 372], Y = -584;
    let d = `M${X[0]} ${Y} C-346 -748 -196 -868 0 -868 C196 -868 346 -748 ${X[4]} ${Y}`;
    for (let i = 4; i > 0; i--) d += ` Q${X[i] - 93} ${Y + 62} ${X[i - 1]} ${Y}`;
    d += ' Z';
    let o = '';
    // ponta do guarda-chuva
    o += '<path d="M-13 -856 L0 -936 L13 -856 Z"/>';
    // haste com cabo em J
    o += `<path d="M0 -640 L0 -52 Q0 2 -42 2 Q-84 2 -84 -40" fill="none" stroke="${COR_SOM}" stroke-width="30" stroke-linecap="round"/>`;
    // cúpula
    o += `<path d="${d}"/>`;
    // gomos (costelas) mais escuras
    let ribs = '';
    for (let i = 0; i < 5; i++) ribs += `<path d="M0 -850 Q${n(X[i] * 0.5)} -760 ${X[i]} ${Y}" fill="none" stroke="${COR_ESC}" stroke-width="15" stroke-linecap="round"/>`;
    ribs += `<path d="M-372 ${Y} L0 -850 L372 ${Y}" fill="none" stroke="${COR_ESC}" stroke-width="15" stroke-linecap="round" opacity="0.5"/>`;
    // gotinhas penduradas fofas? pequenos pingentes nas pontas dos gomos
    [-372, -186, 0, 186, 372].forEach((x, i) => {
      const sw = Math.sin(t * 2 + i) * 4;
      o += `<ellipse cx="${n(x + sw)}" cy="${Y + 24}" rx="15" ry="22"/>`;
    });
    let s = `<g opacity="0.56">${sil(o)}<g opacity="0.85">${ribs}</g></g>`;
    // olhinhos na cúpula
    const olho = (l) => {
      const ex = l * 68, ey = -704;
      if (bl) return `<path d="M${ex - 38} ${ey} Q${ex} ${ey + 26} ${ex + 38} ${ey}" fill="none" stroke="${BRANCO_SOM}" stroke-width="14" stroke-linecap="round" opacity="0.94"/>`;
      return `<ellipse cx="${ex}" cy="${ey}" rx="40" ry="50" fill="${BRANCO_SOM}" opacity="0.95"/>` +
        `<ellipse cx="${n(ex + lx)}" cy="${n(ey + ly)}" rx="19" ry="25" fill="${COR_SOM}"/>` +
        `<circle cx="${n(ex + lx - 7)}" cy="${n(ey + ly - 10)}" r="7" fill="#FFFFFF"/>`;
    };
    s += olho(-1) + olho(1);
    s += `<path d="M-22 -634 Q0 -608 22 -634" fill="none" stroke="${BRANCO_SOM}" stroke-width="12" stroke-linecap="round" opacity="0.9"/>`;
    return G(`rotate(${n(b * 3.4)}) translate(0 0)`, G(`rotate(${n(b2 * 1.8)} 0 -584)`, s));
  }

  function sombra(x, y, s, forca, t, tipo) {
    const f = Math.min(2.4, forca == null ? 1 : +forca || 0);
    if (!(f > 0.01)) return '';
    s = s == null ? 1 : +s || 0;
    if (!(s > 0)) return '';
    t = t || 0;
    tipo = tipo || 'monstro';
    let g, corpo, piv = '0 0';
    if (tipo === 'cachorro') { g = s * (0.3 + 0.62 * f); corpo = sombraCachorro(t); }
    else if (tipo === 'pequena') { g = s * f; corpo = sombraPequena(t); }
    else if (tipo === 'unida') { g = s * f * 0.95; corpo = sombraUnida(t); }
    else if (tipo === 'aranha') { g = s * (0.26 + 0.5 * f); corpo = sombraAranha(t); }
    else { g = s * (0.26 + 0.5 * f); corpo = sombraMonstro(t); }
    const incl = tipo === 'cachorro' ? Math.sin(t * 1.2) * 1.6 : 0;
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(incl)}) scale(${g.toFixed(4)})" data-sombra="${tipo}">${corpo}</g>`;
  }

  /* =====================================================================
     OBJETOS DO VÍDEO: foto, barata, panela, sacola, caderninho
     ===================================================================== */

  /* ---------- foto da lareira: (x,y) = centro; s=1 tem 340 x 420 ---------- */
  function foto(x, y, s, t) {
    t = t || 0; s = s == null ? 1 : s;
    const OS = '80 40 160 360', OX = -134, OY = -174, OW = 268, OH = 348;
    // leve inclinação de quadro pendurado
    const bal = Math.sin(t * 1.1) * 0.7;
    let o = '';
    // sombra na parede + moldura dourada com talha
    o += R(-164, -202, 336, 420, 'rgba(35,22,16,0.20)', 0, 12);
    o += R(-170, -210, 340, 420, '#B07A33', 9, 14);
    o += R(-158, -198, 316, 396, '#E2B23C', 6, 10);
    o += R(-147, -187, 294, 374, '#F2C14E', 5, 8);
    o += R(-137, -177, 274, 354, '#8A5A2A', 5, 6);
    // cantoneiras e pingente do topo
    [[-150, -190], [150, -190], [-150, 190], [150, 190]].forEach((c, i) => {
      const sx = c[0] < 0 ? 1 : -1, sy = c[1] < 0 ? 1 : -1;
      o += G(`translate(${c[0]} ${c[1]}) scale(${sx} ${sy})`, P('M0 34 C-4 14 -14 4 -34 0 C-14 -4 -4 -14 0 -34 C4 -14 14 -4 34 0 C14 4 4 14 0 34 Z', '#F2C14E', 5, '#8A5A2A'));
    });
    o += P('M-26 -214 Q0 -244 26 -214 Q0 -198 -26 -214 Z', '#E2B23C', 5, '#8A5A2A');
    // fundo quente do retrato
    let f = R(OX, OY, OW, OH, '#F2A94E');
    f += C(0, -36, 210, '#F7C06A');
    f += C(0, -36, 150, '#FFD98C');
    for (let i = 0; i < 10; i++) {
      const a = i * 2 * Math.PI / 10 + 0.31, r1 = 210, r2 = 420;
      f += P(`M0 -36 L${n(Math.cos(a - 0.13) * r2)} ${n(-36 + Math.sin(a - 0.13) * r2)} L${n(Math.cos(a + 0.13) * r2)} ${n(-36 + Math.sin(a + 0.13) * r2)} Z`, '#F9CB7E');
    }
    // papel de parede florido bem ao fundo
    for (let i = 0; i < 8; i++) f += C(-118 + (i % 4) * 78, -138 + Math.floor(i / 4) * 250, 12, '#F7D79A', 4);
    // Neide idosa: xale roxo com listra amarela
    let p = '';
    p += P('M-118 178 C-122 116 -104 58 -74 30 C-56 16 -30 6 0 6 C30 6 56 16 74 30 C104 58 122 116 118 178 Z', '#7A4FA0', 8);
    p += P('M-112 120 C-70 142 70 142 112 120', 'none', 11, '#F2C14E');
    p += P('M-24 14 L0 62 L24 14 Z', '#EFE3F5', 6);
    // braços apertando o bebê
    p += P('M-98 78 C-90 108 -74 122 -48 126', 'none', 34, K);
    p += P('M-98 78 C-90 108 -74 122 -48 126', 'none', 22, '#7A4FA0');
    p += P('M100 70 C96 104 82 120 58 124', 'none', 34, K);
    p += P('M100 70 C96 104 82 120 58 124', 'none', 22, '#7A4FA0');
    // cabeça da Neide
    let nh = '';
    nh += C(14, -152, 36, '#D8D4DC', 8) + P('M4 -166 Q16 -178 28 -164', 'none', 6, '#F2EFF5');
    nh += E(10, -66, 62, 64, '#E7B68F', 8);
    nh += P('M-48 -100 C-56 -146 -22 -168 22 -160 C62 -152 78 -114 72 -72 C56 -104 34 -110 4 -106 C-22 -102 -38 -104 -48 -100 Z', '#D8D4DC', 7);
    nh += P('M-34 -132 Q-8 -152 26 -144', 'none', 7, '#F2EFF5');
    // óculos redondos
    nh += C(-18, -68, 21, '#EAF6FF', 5) + C(38, -68, 21, '#EAF6FF', 5);
    nh += `<path d="M3 -68 H17 M-39 -70 L-54 -76 M59 -70 L72 -76" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`;
    nh += P('M-28 -66 q9 -9 18 0 M28 -66 q9 -9 18 0', 'none', 5);
    nh += C(-40, -44, 10, '#F29A8A') + C(60, -44, 10, '#F29A8A');
    nh += P('M-2 -38 Q10 -24 24 -38', 'none', 6);
    p += nh;
    // bebê Tito na manta laranja
    let b = G('rotate(-9 8 90)',
      E(10, 92, 88, 62, '#D96B12', 8) + E(10, 86, 84, 56, '#F5861F', 8) + P('M-56 108 Q10 136 74 104', 'none', 9, '#FFF0C8') +
      P('M-30 70 Q-6 58 20 66', 'none', 7, '#FFC56E'));
    b += P('M54 48 L92 30 L78 70 Z', '#F5861F', 8);
    b += E(6, 32, 34, 32, '#C98B5F', 8);
    b += P('M-14 12 C-16 -8 2 -18 16 -14 C8 -6 4 2 4 12 Z', '#1D1412', 5);
    b += P('M-12 32 q8 -8 16 0 M14 32 q8 -8 16 0', 'none', 5);
    b += P('M0 44 Q6 54 14 44', 'none', 5);
    b += C(-18, 42, 7, '#F29A8A') + C(32, 42, 7, '#F29A8A');
    // mãozinhas da Neide por cima da manta
    b += E(-46, 104, 24, 19, '#E7B68F', 7) + E(62, 98, 24, 19, '#E7B68F', 7);
    p += b;
    // coraçãozinho pulsando + brilhos
    const pul = 1 + Math.sin(t * 3.1) * 0.12;
    p += G(`translate(92 -16) scale(${pul.toFixed(3)})`, P('M0 14 C-22 -2 -22 -20 -10 -20 C-3 -20 0 -14 0 -10 C0 -14 3 -20 10 -20 C22 -20 22 -2 0 14 Z', '#E8505B', 5));
    f += G('translate(0 16)', p);
    // brilho de vidro diagonal + varredura animada
    const u = wrap(t * 0.2 + 0.12, 0, 1), sx = -220 + 520 * u;
    let v = `<g clip-path="url(#cenFotoVidro)">${f}`;
    v += `<g opacity="0.26"><path d="M${OX + 42} ${OY} h34 L${OX - 40} ${OY + 150} h-52 Z M${OX} ${OY + 200} h28 L${OX - 40} ${OY + 300} h-40 Z" fill="#FFFFFF"/></g>`;
    v += `<path d="M${n(sx)} ${OY} h40 L${n(sx - 150)} ${OY + OH} h-46 Z" fill="#FFFFFF" opacity="0.3"/>`;
    v += `<rect x="${OX}" y="${OY}" width="${OW}" height="${OH}" fill="#BFE3EE" opacity="0.06"/>`;
    v += '</g>';
    v += `<clipPath id="cenFotoVidro"><rect x="${OX}" y="${OY}" width="${OW}" height="${OH}" rx="3"/></clipPath>`;
    v += `<rect x="${OX}" y="${OY}" width="${OW}" height="${OH}" fill="none" stroke="${K}" stroke-width="7"/>`;
    // estrelinha de brilho no canto do vidro
    const tw = 0.6 + 0.4 * Math.abs(Math.sin(t * 2.6));
    v += G(`translate(${OX + 232} ${OY + 34}) scale(${tw.toFixed(2)})`, P('M0 -26 Q3 -3 24 0 Q3 3 0 26 Q-3 3 -24 0 Q-3 -3 0 -26 Z', '#FFFFFF', 3, '#F2C14E'));
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(bal)}) scale(${s})`, o + v);
  }

  /* ---------- barata vista de cima: (x,y) = centro; s=1 tem ~120 px ---------- */
  function barata(x, y, s, t) {
    t = t || 0; s = s == null ? 1 : s;
    let o = '';
    // patas (3 de cada lado) mexendo
    for (let i = 0; i < 3; i++) {
      [-1, 1].forEach(l => {
        const ph = t * 17 + i * 1.9 + (l > 0 ? 0.9 : 0);
        const yb = [-26, -2, 24][i], lx = l * 30;
        const kx = lx + l * (30 + Math.cos(ph) * 12), ky = yb + Math.sin(ph) * 9 - 5;
        const fx = kx + l * (24 + Math.sin(ph + 1) * 7), fy = ky + [10, 4, -14][i] + Math.cos(ph) * 7;
        o += `<path d="M${n(lx)} ${yb} L${n(kx)} ${n(ky)} L${n(fx)} ${n(fy)}" fill="none" stroke="${K}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`;
        o += `<path d="M${n(lx)} ${yb} L${n(kx)} ${n(ky)} L${n(fx)} ${n(fy)}" fill="none" stroke="#5A3620" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      });
    }
    // antenas longas
    const a1 = Math.sin(t * 11) * 10, a2 = Math.sin(t * 11 + 1.6) * 10;
    o += P(`M-12 -42 Q-34 -86 ${n(-58 + a1)} -104`, 'none', 6) + P(`M12 -42 Q34 -86 ${n(58 + a2)} -104`, 'none', 6);
    // abdômen com asas
    o += E(0, 18, 35, 54, '#5A3620', 7);
    o += E(-17, 16, 16, 47, '#6B4128', 0) + E(17, 16, 16, 47, '#4E2E1B', 0);
    o += P('M0 -28 V68', 'none', 5);
    o += P('M-20 -8 q-7 24 -3 48 M20 -8 q7 24 3 48', 'none', 5, '#8A5A38');
    // pronoto (escudo) e cabeça
    o += E(0, -28, 33, 22, '#3A2114', 7);
    o += P('M-18 -34 Q-8 -42 2 -40', 'none', 7, '#9A6A45');
    o += E(0, -50, 18, 14, '#3A2114', 6);
    o += C(-7, -54, 3.5, '#F2D9A0') + C(7, -54, 3.5, '#F2D9A0');
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(t * 9) * 3.2)}) scale(${s})`, o);
  }

  /* ---------- panela de metal: (x,y) = centro; s=1 ~ 300 x 230 (cabo à direita); rot em graus ---------- */
  function panela(x, y, s, rot, t) {
    s = s == null ? 1 : s;
    const r = (rot || 0) + (t != null ? Math.sin(t * 3.4) * 2.2 : 0);
    const MET = '#A9B2BD', CLR = '#D5DDE5', ESC = '#7F8894', PRETO = '#35353D', FUNDO = '#5C6670';
    let o = '';
    // alça-curta do lado esquerdo (aro)
    o += P('M-144 -62 C-198 -66 -200 -6 -144 -12', 'none', 22, K) + P('M-144 -62 C-198 -66 -200 -6 -144 -12', 'none', 10, ESC);
    // cabo preto comprido (direita)
    o += P('M146 -76 L344 -102', 'none', 40) + P('M146 -76 L344 -102', 'none', 25, PRETO) + P('M158 -82 L336 -106', 'none', 7, '#6A6A78');
    o += C(352, -104, 9, '#111015', 5);
    // corpo
    o += P('M-146 -96 H146 L138 70 Q134 104 96 104 H-96 Q-134 104 -138 70 Z', MET, 9);
    // sombra à direita e brilho à esquerda
    o += P('M86 -88 Q112 6 90 90 L102 92 Q128 8 104 -88 Z', ESC);
    o += P('M-114 -68 Q-120 0 -104 68', 'none', 20, CLR);
    o += P('M-84 -30 Q-86 6 -80 40', 'none', 10, '#EAF0F5');
    o += P('M-134 74 Q0 92 134 74', 'none', 7, ESC);
    // rebites da base
    o += C(-104, 88, 5, ESC) + C(0, 94, 5, ESC) + C(104, 88, 5, ESC);
    // borda/aro superior com a boca escura
    o += E(0, -96, 152, 24, CLR, 9);
    o += E(0, -95, 120, 14, FUNDO, 0);
    // suporte do cabo
    o += R(108, -92, 54, 46, ESC, 8, 12) + C(136, -70, 8, CLR, 4);
    // estrelinha de brilho
    const tw = 0.7 + 0.3 * Math.abs(Math.sin((t || 0) * 3.2));
    o += G(`translate(-70 -48) scale(${tw.toFixed(2)})`, P('M0 -26 Q4 -4 24 0 Q4 4 0 26 Q-4 4 -24 0 Q-4 -4 0 -26 Z', '#FFFFFF', 4));
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${s})`, o);
  }

  /* ---------- sacola de feira: (x,y) = base; s=1 ~ 320 x 440; balança com t ---------- */
  function sacola(x, y, s, t) {
    t = t || 0; s = s == null ? 1 : s;
    const b = Math.sin(t * 2.4), b2 = Math.sin(t * 2.4 + 0.7);
    let itens = '';
    // pão grande (baguete) inclinado
    let pao1 = P('M-40 0 C-58 -110 -46 -224 -8 -238 C28 -250 50 -144 46 0 Z', '#D9933F', 9);
    pao1 += P('M-26 -130 q24 16 44 4 M-22 -176 q22 14 40 2 M-16 -214 q18 10 32 0', 'none', 9, '#F7D28B');
    itens += G('rotate(-17 -44 -196)', G('translate(-44 -196)', pao1));
    // pãozinho redondo
    itens += G('rotate(20 62 -210)', E(62, -236, 46, 62, '#E0A458', 9) + P('M42 -262 q16 -26 32 -22 M42 -238 q18 -4 30 8', 'none', 7, '#F7D28B'));
    // folhas verdes e talos
    itens += P('M40 -200 C46 -280 54 -330 70 -372', 'none', 10, '#3F7B45') + P('M58 -200 C80 -276 96 -320 118 -350', 'none', 10, '#3F7B45');
    itens += G('translate(80 -350) rotate(18)', P('M0 24 C-52 10 -62 -44 -30 -78 C-6 -100 22 -92 34 -62 C52 -30 38 6 0 24 Z', '#5E9B5C', 8) + P('M0 22 C-4 -8 -8 -40 -12 -70', 'none', 6, '#3F6B45'));
    itens += G('translate(120 -338) rotate(42)', P('M0 20 C-40 8 -48 -34 -22 -62 C-4 -80 18 -72 26 -46 C40 -22 28 4 0 20 Z', '#7FC178', 8) + P('M0 18 V-48', 'none', 6, '#3F6B45'));
    itens += G('translate(10 -206) rotate(-24)', P('M0 16 C-38 8 -46 -30 -20 -56 C-4 -72 18 -64 24 -42 C36 -20 26 4 0 16 Z', '#6FB26A', 8) + P('M0 14 V-44', 'none', 5, '#3F6B45'));
    // tomate espiando
    itens += C(22, -196, 32, '#E5484D', 8) + P('M10 -222 l12 8 l10 -10 l2 14', 'none', 6, '#3F7B45') + P('M0 -206 q8 -8 14 -2', 'none', 6, '#FF9A8A');
    // corpo da sacola (papel kraft) com dobra e rótulo verde
    let sac = P('M-118 -196 H118 L142 0 H-142 Z', '#C9A05F', 9);
    sac += P('M-118 -196 L-84 -166 V-10 L-142 0 Z', '#B58B4C', 8);
    sac += P('M118 -196 L84 -166 V-10 L142 0 Z', '#A9803F', 8);
    sac += P('M-104 -150 Q-108 -70 -118 -20 M104 -150 Q108 -70 120 -20', 'none', 5, '#A9803F');
    // aba dobrada do topo (atrás dos itens) e frente
    sac += R(-124, -214, 248, 40, '#D9B476', 8, 8);
    // etiqueta verde
    sac += R(-66, -134, 132, 66, '#5E9B5C', 7, 14);
    sac += txt(0, -96, 34, '#FFF7E0', 'FEIRA');
    // folhinha desenhada na etiqueta
    sac += P('M30 -120 q18 -12 26 2 q-16 12 -26 -2 Z', '#D8F0C0', 4);
    // alça de papel torcido saindo das laterais de trás (atrás dos itens)
    let o = E(0, 4, 158, 22, 'rgba(35,22,16,0.22)');
    o += P('M-104 -210 C-118 -292 -60 -304 -36 -248', 'none', 15, K) + P('M-104 -210 C-118 -292 -60 -304 -36 -248', 'none', 7, '#B58B4C');
    o += P('M104 -210 C118 -292 60 -304 36 -248', 'none', 15, K) + P('M104 -210 C118 -292 60 -304 36 -248', 'none', 7, '#B58B4C');
    o += G(`rotate(${n(b2 * 2.6)} 0 -196)`, itens);
    o += sac;
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(b * 3.2)}) scale(${s})`, o);
  }

  /* ---------- caderninho do Tito espião: (x,y) = centro; s=1 ~ 280 x 330; rot em graus ---------- */
  function caderninho(x, y, s, rot) {
    s = s == null ? 1 : s;
    let o = '';
    // bloco de páginas (aparece à direita/baixo) + marcador
    o += R(-108, -142, 254, 304, '#FFF7E4', 9, 8);
    o += P('M-4 150 V212 L14 194 L32 212 V150 Z', '#FFD23F', 7);
    o += P('M120 150 L146 162 L128 166 Z', '#E8D6B0', 5);
    // capa vermelha com lombada
    o += R(-132, -164, 254, 306, '#D8432F', 10, 14);
    o += P('M-132 -151 Q-132 -164 -118 -164 H-92 V142 H-118 Q-132 142 -132 129 Z', '#A82E22', 9);
    o += P('M-76 -142 Q-80 -20 -72 120', 'none', 9, '#E86A54');
    // espiral na lateral
    for (let i = 0; i < 8; i++) {
      const yy = -134 + i * 37;
      o += C(-114, yy, 6, '#5A1A12', 3);
      const d = `M-132 ${yy - 4} C-170 ${yy - 14} -176 ${yy + 14} -118 ${yy + 9}`;
      o += P(d, 'none', 14) + P(d, 'none', 7, '#C3CCD6');
    }
    // etiqueta creme com rabiscos e desenhinhos de espião
    o += G('rotate(-2 10 -56)',
      R(-56, -116, 158, 112, '#FFF4DE', 6, 8) +
      P('M-36 -94 q10 -10 20 0 t20 0 t20 0 t20 0 t20 0', 'none', 6, '#4E7BA6') +
      P('M-36 -74 q10 -10 20 0 t20 0 t20 0 t20 0', 'none', 6, '#4E7BA6') +
      P('M-36 -54 q10 -10 20 0 t20 0 t20 0', 'none', 6, '#C8516A') +
      // olhinho de espião
      P('M60 -92 Q78 -110 96 -92 Q78 -74 60 -92 Z', '#FFFFFF', 5) + C(78, -92, 7, '#231610') +
      // tensinho correndo
      P('M-30 -26 l22 -10 l-6 12 l20 8 l-8 8 l16 6', 'none', 5, '#E2913C') +
      P('M48 -26 l16 -6 l12 8 l14 -6', 'none', 5, '#5E9B5C'));
    // desenho da sombrinha no canto da capa
    o += G('translate(44 86)',
      C(0, 0, 30, '#FFF4DE', 5) + P('M-24 2 H24 Q12 -22 0 -22 Q-12 -22 -24 2 Z', '#7A4FA0', 5) +
      P('M0 -22 V2 V14 Q0 22 -8 22', 'none', 5) + C(-11, -4, 5, '#FFFFFF', 3) + C(11, -4, 5, '#FFFFFF', 3));
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(rot || 0)}) scale(${s})`, o);
  }

  /* =====================================================================
     FUNDOS NOVOS: rua_noite, porta, sala_neide, cozinha
     ===================================================================== */
  const halo = (x, y, r, cor, o) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(Math.max(0, r))}" fill="${cor}" opacity="${o}"/>`;
  const lua = (x, y, r) => halo(x, y, r * 2.5, '#FFE9A6', 0.07) + halo(x, y, r * 1.7, '#FFE9A6', 0.1) + C(x, y, r, '#FFE9A6', 7) +
    C(x - r * 0.3, y - r * 0.3, r * 0.2, '#F2D37A') + C(x + r * 0.34, y + r * 0.2, r * 0.27, '#F2D37A') + C(x - r * 0.18, y + r * 0.4, r * 0.14, '#F2D37A') + C(x + r * 0.3, y - r * 0.48, r * 0.12, '#F2D37A');

  function nuvemNoite(x, y, sc, cor, borda) {
    return G(`translate(${n(x)} ${n(y)}) scale(${sc})`,
      P('M-130 40 C-175 35 -170 -25 -115 -20 C-110 -75 -30 -90 0 -45 C30 -85 110 -70 105 -15 C165 -25 180 40 125 42 Z', cor || '#243565', 5, borda || '#3D5596'));
  }

  /* ---------- rua do bairro à noite: calçada/chão a partir de y=1400, meio-fio 1692, rua 1738 ---------- */
  function casaNoite(x, w, y, parede, telhado, i, t) {
    const CH = 1400, cx = x + w / 2;
    let s = R(x, y, w, CH - y, parede, 7);
    s += R(x + w * 0.12, y + 10, w * 0.14, CH - y - 10, 'rgba(255,255,255,0.08)') + R(x + w * 0.74, y + 10, w * 0.12, CH - y - 10, 'rgba(20,16,40,0.14)');
    if (i % 2 === 0) s += R(x + w * 0.66, y - 132, 42, 112, telhado, 6) + R(x + w * 0.66 - 7, y - 144, 56, 20, '#2A2238', 5, 5);
    s += P(`M${x - 28} ${y + 8} L${cx} ${y - 124} L${x + w + 28} ${y + 8} Z`, telhado, 7);
    s += P(`M${x + 16} ${y - 30} H${x + w - 16} M${x + 50} ${y - 78} H${x + w - 50}`, 'none', 5, 'rgba(16,10,28,0.4)');
    // sótão aceso
    const pul = 0.75 + 0.25 * Math.abs(Math.sin(t * 1.4 + i * 1.9));
    s += halo(cx, y - 38, 60, '#FFD66B', (0.15 * pul).toFixed(3)) + C(cx, y - 38, 24, '#FFD66B', 6) + P(`M${cx} ${y - 62} V${y - 14} M${cx - 24} ${y - 38} H${cx + 24}`, 'none', 4, '#6B4A2A');
    // janelas (algumas acesas, com halo quente)
    const linhas = Math.max(1, Math.floor((CH - y - 300) / 190));
    for (let r = 0; r < linhas; r++) {
      for (let c = 0; c < 2; c++) {
        const jx = x + w * (c ? 0.72 : 0.28), jy = y + 60 + r * 190;
        const acesa = h(i * 3 + r * 5 + c * 2, 4) > 0.2;
        const trem = 0.82 + 0.18 * Math.sin(t * 2.3 + i * 1.3 + r * 2 + c);
        if (acesa) s += halo(jx, jy + 48, 84, '#FFD66B', (0.15 * trem).toFixed(3));
        s += R(jx - 44, jy - 10, 88, 116, '#FFF4DE', 6, 6) + R(jx - 36, jy, 72, 96, acesa ? '#FFD66B' : '#26375F', 5, 3);
        if (acesa) {
          s += P(`M${jx - 35} ${jy + 4} H${jx - 3} Q${jx - 8} ${jy + 40} ${jx - 35} ${jy + 50} Z`, '#F29A8A') + P(`M${jx + 35} ${jy + 4} H${jx + 3} Q${jx + 8} ${jy + 40} ${jx + 35} ${jy + 50} Z`, '#F29A8A');
        } else {
          s += P(`M${jx - 28} ${jy + 34} L${jx - 12} ${jy + 12} M${jx - 28} ${jy + 60} L${jx - 12} ${jy + 38}`, 'none', 6, '#5E7FB5');
        }
        s += P(`M${jx} ${jy} V${jy + 96} M${jx - 36} ${jy + 48} H${jx + 36}`, 'none', 5, '#6B4A2A') + R(jx - 50, jy + 98, 100, 16, '#FFF4DE', 5, 4);
      }
    }
    // porta em arco com vidrinho aceso
    const corP = ['#6B3F2A', '#3D5A80', '#8A3B4A', '#3F6B52'][i % 4];
    s += P(`M${cx - 60} ${CH} V${CH - 148} Q${cx - 60} ${CH - 210} ${cx} ${CH - 210} Q${cx + 60} ${CH - 210} ${cx + 60} ${CH - 148} V${CH} Z`, corP, 7);
    s += halo(cx, CH - 150, 44, '#FFD66B', 0.16) + C(cx, CH - 150, 20, '#FFD66B', 5) + C(cx + 36, CH - 84, 8, '#FFD23F', 4);
    if (i === 2) {
      // placa e toldo da padaria
      s += R(cx - 96, CH - 372, 192, 56, '#FFF4DE', 7, 10) + txt(cx, CH - 329, 40, '#B5563C', 'PADARIA');
      for (let k = 0; k < 7; k++) {
        const ax = cx - 112 + k * 32, cor = k % 2 ? '#FFF4DE' : '#D9534F';
        s += R(ax, CH - 300, 32, 46, cor, 5) + P(`M${ax} ${CH - 254} Q${ax + 16} ${CH - 232} ${ax + 32} ${CH - 254} Z`, cor, 5);
      }
    }
    return s;
  }

  function ruaNoite(t) {
    let s = R(-200, -200, 1480, 2320, '#131D42') + R(-200, 560, 1480, 920, '#18254E') + R(-200, 1000, 1480, 500, '#20325F') + R(-200, 1220, 1480, 260, '#2A4377');
    // estrelas piscando
    for (let i = 0; i < 58; i++) {
      const x = -185 + h(i, 1) * 1420, y = -180 + h(i, 2) * 1020, r = 2 + h(i, 3) * 3.4;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.1 + h(i, 4) * 1.5) + i * 1.7));
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${i % 5 === 0 ? '#FFE9A6' : '#FFFFFF'}" opacity="${a.toFixed(2)}"/>`;
    }
    for (let i = 0; i < 4; i++) {
      const x = 110 + i * 300 + h(i, 7) * 80, y = 70 + h(i, 8) * 230, tw = 11 + h(i, 9) * 8 + Math.sin(t * 2.2 + i) * 3;
      s += G(`translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(t + i) * 14)})`, P(`M0 ${-tw} Q2 -2 ${tw} 0 Q2 2 0 ${tw} Q-2 2 ${-tw} 0 Q-2 -2 0 ${-tw} Z`, '#FFF3C4'));
    }
    s += lua(866, 198, 88);
    // nuvens escuras passando
    for (let i = 0; i < 3; i++) s += nuvemNoite(wrap(i * 560 + 140 + t * (10 + i * 4), -420, 1520), [150, 380, 610][i], [1.05, 0.7, 0.85][i]);
    // céu distante: telhados e torre
    for (let i = 0; i < 15; i++) {
      const x = -210 + i * 104, y = 1010 + h(i, 31) * 120;
      s += R(x, y, 92, 400, i % 2 ? '#1B2B55' : '#213260') + P(`M${x - 8} ${n(y + 4)} L${x + 46} ${n(y - 54)} L${x + 100} ${n(y + 4)} Z`, '#16244A');
      for (let k = 0; k < 3; k++) if (h(i * 5 + k, 33) > 0.35) s += R(x + 16 + (k % 2) * 38, y + 30 + k * 44, 20, 26, '#FFD66B', 0, 3);
    }
    s += R(498, 960, 84, 440, '#1B2B55') + P('M482 964 L540 860 L598 964 Z', '#16244A', 6) + C(540, 1030, 24, '#FFD66B', 4);
    // casas coloridas com janelas acesas
    s += casaNoite(-180, 320, 730, '#B5677F', '#5C2C3C', 0, t);
    s += casaNoite(185, 300, 615, '#D9A65A', '#7A4326', 1, t);
    s += casaNoite(525, 310, 770, '#6A9AB8', '#2C4763', 2, t);
    s += casaNoite(875, 340, 680, '#9678BD', '#472F63', 3, t);
    // calçada clara, meio-fio e rua
    s += R(-200, 1400, 1480, 300, '#CBC4DA', 8);
    for (let i = 0; i < 9; i++) s += P(`M${n(540 + (i - 4) * 122)} 1400 L${n(540 + (i - 4) * 196)} 1692`, 'none', 5, '#A9A1C0');
    s += P('M-200 1548 H1280', 'none', 5, '#A9A1C0');
    for (let i = 0; i < 24; i++) s += R(-180 + h(i, 21) * 1420, 1424 + h(i, 22) * 240, 44 + h(i, 23) * 40, 15, h(i, 24) > 0.5 ? '#BEB6D2' : '#D8D2E5', 0, 8);
    s += R(-200, 1692, 1480, 46, '#9E96B8', 8);
    s += R(-200, 1738, 1480, 390, '#878AB4', 8);
    for (let x = -160; x < 1280; x += 330) s += R(x, 1836, 180, 32, '#FFE27A', 5, 8);
    // poça refletindo a lua
    s += E(340, 1846, 180, 26, '#B7C2E6', 6) + P('M306 1842 q30 -9 62 0', 'none', 6, '#FFFFFF');
    // vasinhos nas portas
    s += vasinho(330, 1424, 0.66, '#FF7A8A') + vasinho(700, 1424, 0.62, '#FFD23F') + vasinho(1160, 1424, 0.66, '#7FD8BE');
    // postes com halo e cone de luz
    let postes = '';
    [74, 1006].forEach((x, k) => {
      const pul = 1 + Math.sin(t * 2.1 + k * 1.7) * 0.04;
      postes += `<path d="M${x - 44} 984 L${x - 250} 1728 H${x + 250} L${x + 44} 984 Z" fill="#FFE9A6" opacity="0.1"/>`;
      postes += `<ellipse cx="${x}" cy="1726" rx="256" ry="44" fill="#FFE9A6" opacity="0.26"/>`;
      postes += halo(x, 950, 210 * pul, '#FFE9A6', 0.08) + halo(x, 950, 130 * pul, '#FFE9A6', 0.13) + halo(x, 950, 74 * pul, '#FFE9A6', 0.22);
      postes += R(x - 12, 970, 24, 752, '#2C3A58', 6, 8) + R(x - 38, 1686, 76, 42, '#2C3A58', 6, 10);
      postes += P(`M${x - 30} 910 H${x + 30} L${x + 44} 982 H${x - 44} Z`, '#FFE9A6', 7) + P(`M${x - 52} 912 L${x} 860 L${x + 52} 912 Z`, '#2C3A58', 7) + C(x, 854, 8, '#2C3A58', 4);
      postes += `<ellipse cx="${x}" cy="950" rx="12" ry="20" fill="#FFF8DC"/>`;
    });
    s += postes;
    // bandeirinhas entre os postes (acima da placa da padaria)
    s += bandeirinhas(74, 918, 1006, 918, 22, t * 0.5, 0.4);
    // vaga-lumes e folhas ao vento
    for (let i = 0; i < 12; i++) {
      const x = wrap(h(i, 51) * 1400 + Math.sin(t * 0.8 + i) * 60 + t * (8 + i % 3 * 4), -180, 1280), y = 1180 + h(i, 52) * 560 + Math.sin(t * 1.7 + i * 2) * 24;
      const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.6 + i * 1.3));
      s += halo(x, y, 26, '#FFE27A', (0.22 * a).toFixed(2)) + `<circle cx="${n(x)}" cy="${n(y)}" r="${5 + i % 2 * 2}" fill="#FFF3A6" opacity="${a.toFixed(2)}"/>`;
    }
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 360 + t * (100 + i * 14), -240, 1320), y = 1560 + i * 70 + Math.sin(t * 3 + i) * 24;
      s += G(`translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(t * 4 + i) * 50)})`, P('M-20 0 Q0 -16 20 0 Q0 16 -20 0 Z', '#E2913C', 4));
    }
    return s;
  }

  /* ---------- fachada da casinha da Dona Neide: porta x 415..665, base y=1520, topo y=900; calçada y>=1520 ---------- */
  function janelaCasa(x, y, w, hh, acesa, flores) {
    let s = R(x, y, w, hh, acesa ? '#FFE4A0' : '#BFE3EE', 8, 6);
    if (acesa) s += C(x + w * 0.5, y + hh * 0.55, w * 0.34, '#FFF0BF');
    else s += P(`M${x + 16} ${y + hh * 0.42} L${x + w * 0.36} ${y + 14}`, 'none', 10, '#FFFFFF');
    s += P(`M${x + w * 0.5} ${y + 2} H${x + 2} V${y + hh * 0.44} Q${x + w * 0.26} ${y + hh * 0.36} ${x + w * 0.5} ${y + 2} Z`, acesa ? '#F29A8A' : '#F3A9B8') +
      P(`M${x + w * 0.5} ${y + 2} H${x + w - 2} V${y + hh * 0.44} Q${x + w * 0.74} ${y + hh * 0.36} ${x + w * 0.5} ${y + 2} Z`, acesa ? '#F29A8A' : '#F3A9B8');
    s += R(x, y, w, hh, 'none', 8, 6) + P(`M${x + w / 2} ${y} V${y + hh} M${x} ${y + hh / 2} H${x + w}`, 'none', 7);
    // folhas verdes abertas
    s += R(x - 66, y - 8, 66, hh + 16, '#3E8E86', 8, 8) + R(x + w, y - 8, 66, hh + 16, '#3E8E86', 8, 8);
    let lv = '';
    for (let yy = y + 26; yy < y + hh - 10; yy += 40) lv += `M${x - 54} ${yy} H${x - 12} M${x + w + 12} ${yy} H${x + w + 54} `;
    s += P(lv.trim(), 'none', 5, '#2C6E68');
    // floreira
    const fy = y + hh + 12;
    s += R(x - 18, fy, w + 36, 50, '#9A6038', 8, 10) + R(x - 24, fy - 8, w + 48, 20, '#B57748', 7, 8);
    for (let i = 0; i < 4; i++) {
      const fx = x + 16 + i * (w - 32) / 3, c1 = ['#FF7A8A', '#FFD23F', '#E5484D', '#FFF4DE'][i], c2 = ['#FFD23F', '#FF7A8A', '#FFF4DE', '#E5484D'][i];
      s += C(fx, fy - 20, 27, i % 2 ? '#5E9B5C' : '#6FB26A', 6) + C(fx - 12, fy - 40, 16, c1, 5) + C(fx + 13, fy - 32, 14, c2, 5);
    }
    return s;
  }
  function porta(t) {
    const CH = 1520;
    let s = R(-200, -200, 1480, 2320, '#F7D6C2');
    for (let x = -190; x < 1280; x += 150) s += R(x, 170, 62, CH - 170, '#FBE4D6');
    // telhado de cerâmica no topo (telhas arredondadas)
    s += R(-200, -200, 1480, 350, '#A8523A');
    [4, 68, 132].forEach((yb, r) => {
      for (let x = -230 + (r % 2) * 46; x < 1290; x += 92)
        s += P(`M${x} ${yb - 64} H${x + 92} V${yb - 14} Q${x + 46} ${yb + 16} ${x} ${yb - 14} Z`, (r + Math.round(x / 92)) % 2 ? '#C86A4C' : '#B85A3E', 6);
    });
    s += R(-200, 142, 1480, 44, '#8E4A34', 8) + R(-200, 180, 1480, 18, '#6E3828', 6);
    // faixa decorativa e rodapé
    s += R(-200, 300, 1480, 22, '#E9A98E', 0) + R(-200, 1494, 1480, 28, '#E8C4AC', 7);
    // janelas com floreiras
    s += janelaCasa(88, 500, 186, 280, false, true);
    s += janelaCasa(806, 490, 186, 280, true, true);
    // plaqueta do número 27
    s += R(292, 1046, 94, 94, '#F7F1E3', 8, 16) + R(303, 1057, 72, 72, 'none', 4, 10) + txt(339, 1120, 62, '#1F6B78', '27');
    // caixinha de correio
    s += R(716, 1150, 92, 64, '#E5484D', 7, 10) + R(730, 1170, 64, 11, '#3A1A1A', 0, 5) + txt(762, 1202, 22, '#FFF4DE', 'CARTAS');
    // batente + porta de madeira azul-petróleo
    s += R(390, 870, 300, 650, '#0F3F48', 9, 14);
    s += R(415, 900, 250, 620, '#1F6B78', 8, 4);
    s += P('M478 902 V1518 M540 902 V1518 M602 902 V1518', 'none', 4, '#15525C');
    // janelinha com cortininha
    s += R(450, 938, 180, 150, '#FFE4A0', 7, 10) + C(540, 1040, 62, '#FFF0BF');
    s += P('M456 944 H624 V986 Q594 1004 564 986 Q540 1004 514 986 Q484 1008 456 986 Z', '#FFF4DE', 5);
    s += P('M540 938 V1088 M450 1013 H630', 'none', 6);
    s += P('M468 962 L512 946', 'none', 9, '#FFFFFF');
    // almofadas (painéis) da porta
    [[450, 1126, 84, 180], [546, 1126, 84, 180], [450, 1336, 84, 122], [546, 1336, 84, 122]].forEach(q => {
      s += R(q[0], q[1], q[2], q[3], '#2A8492', 6, 10) + R(q[0] + 14, q[1] + 14, q[2] - 28, q[3] - 28, '#268C9C', 4, 6);
    });
    // chapa e maçaneta de latão
    s += R(415, 1482, 250, 38, '#E2B23C', 6, 3) + P('M440 1500 H640', 'none', 4, '#F7D36B');
    s += E(634, 1272, 16, 38, '#E2B23C', 6) + C(634, 1266, 16, '#F7D36B', 5) + C(629, 1260, 5, '#FFFFFF') + C(634, 1316, 5, '#3A2A1A');
    // dobradiças
    s += R(412, 956, 16, 44, '#E2B23C', 5, 3) + R(412, 1240, 16, 44, '#E2B23C', 5, 3) + R(412, 1436, 16, 44, '#E2B23C', 5, 3);
    // luz de varanda acesa (lanterna acima da porta)
    const pul = 1 + Math.sin(t * 2.4) * 0.04;
    s += halo(540, 840, 170 * pul, '#FFE27A', 0.1) + halo(540, 840, 112 * pul, '#FFE27A', 0.15) + halo(540, 840, 68 * pul, '#FFE27A', 0.24);
    s += `<path d="M500 866 L338 1520 H742 L580 866 Z" fill="#FFE9A6" opacity="0.14"/>`;
    s += R(522, 770, 36, 34, '#2E3B57', 7, 8) + P('M488 812 L540 778 L592 812 Z', '#2E3B57', 8) + C(540, 772, 8, '#2E3B57', 4);
    s += P('M500 812 H580 L592 864 H488 Z', '#FFE9A6', 7) + `<ellipse cx="540" cy="844" rx="13" ry="20" fill="#FFF8DC"/>`;
    s += R(484, 864, 112, 16, '#2E3B57', 6, 6);
    // calçada de pedras
    s += R(-200, CH, 1480, 600, '#DECFBA', 8);
    let y = CH + 62, alt = 74, lin = 0;
    while (y < 2120) {
      const w = 110 + lin * 18;
      for (let x = -240 - (lin % 2) * w / 2; x < 1300; x += w)
        s += `<rect x="${n(x + 8)}" y="${n(y - 16)}" width="${n(w - 20)}" height="${n(alt * 0.42 + lin * 3)}" rx="${n(12 + lin)}" fill="${h(lin * 37 + Math.round(x), 1) > 0.5 ? '#D2C0A8' : '#E9DCC8'}"/>`;
      y += alt; alt += 24; lin++;
    }
    s += P(`M-200 ${CH + 60} H1280`, 'none', 6, '#B89A7C');
    // degrau + tapete BEM-VINDO (por cima da calçada)
    s += R(374, 1520, 332, 34, '#E2D5C1', 8, 8) + R(352, 1552, 376, 26, '#C9BAA4', 7, 8);
    s += R(386, 1584, 308, 66, '#B5563C', 8, 12) + `<rect x="396" y="1593" width="288" height="48" rx="7" fill="none" stroke="#FFF4DE" stroke-width="4" stroke-dasharray="11 8"/>` + txt(540, 1628, 36, '#FFF4DE', 'BEM-VINDO');
    // planta grande ao lado direito e vasinho à esquerda
    s += vasinho(778, CH - 23, 1.15, '#E8505B') + vasinho(318, CH - 16, 0.8, '#FFD23F');
    // trepadeira com flores na borda direita
    let trep = P('M1150 1520 Q1118 900 1166 300', 'none', 11, '#3F7B45');
    for (let i = 0; i < 12; i++) {
      const yy = 1490 - i * 104, xx = 1152 + Math.sin(i * 1.3) * 30;
      trep += C(xx - 34, yy - 26, 27, i % 2 ? '#5E9B5C' : '#6FB26A', 6) + C(xx + 36, yy - 68, 25, i % 2 ? '#6FB26A' : '#5E9B5C', 6);
      if (i % 3 === 1) trep += C(xx, yy - 48, 18, '#FF7A8A', 5) + C(xx, yy - 48, 6, '#FFD23F', 3);
    }
    s += trep;
    // folhas e brilho
    for (let i = 0; i < 4; i++) {
      const x = wrap(i * 330 + 130 + t * (24 + i * 6), -200, 1280), yy = 1640 + i * 70 + Math.sin(t * 2.4 + i) * 16;
      s += G(`translate(${n(x)} ${n(yy)}) rotate(${n(Math.sin(t * 3 + i) * 44)})`, P('M-20 0 Q0 -16 20 0 Q0 16 -20 0 Z', '#E2913C', 4));
    }
    return s;
  }

  /* ---------- sala acolhedora da Neide: lareira x 300..780, boca y 1080..1380, consolo topo y=1010; assoalho y>=1400 ---------- */
  function tijolos(x0, y0, w, hh) {
    let o = '', r = 0;
    for (let y = y0; y < y0 + hh - 10; y += 54, r++) {
      for (let x = x0 - (r % 2) * 44; x < x0 + w; x += 88) {
        const bx = Math.max(x0, x), ex = Math.min(x0 + w, x + 88);
        if (ex - bx < 16) continue;
        o += R(bx + 4, y + 4, ex - bx - 8, Math.min(46, y0 + hh - y - 8), (r + Math.round(x / 88)) % 2 ? '#C4735A' : '#AC5941', 0, 9);
      }
    }
    return o;
  }
  function salaNeide(t) {
    const CH = 1400;
    let s = R(-200, -200, 1480, 2320, '#DCE8CF');
    // papel de parede: listras com florzinhas
    for (let x = -180; x < 1280; x += 132) {
      s += R(x, -200, 58, 1270, '#D1E0C0');
      for (let y = -140 + ((x + 180) / 132 % 2) * 90; y < 1000; y += 180) {
        const fx = x + 29, fy = y;
        s += C(fx, fy - 12, 8, '#F4B8C4') + C(fx + 12, fy, 8, '#F4B8C4') + C(fx, fy + 12, 8, '#F4B8C4') + C(fx - 12, fy, 8, '#F4B8C4') + C(fx, fy, 7, '#FFE27A');
        s += P(`M${fx - 26} ${fy + 32} q12 -12 24 0`, 'none', 5, '#A9C99A');
      }
    }
    // lambril creme
    s += R(-200, 1070, 1480, 340, '#F0E6CF', 8) + R(-200, 1046, 1480, 36, '#D8B98C', 8);
    for (let x = -190; x < 1280; x += 246) s += R(x + 18, 1118, 196, 230, '#E7DAC0', 6, 14);
    // assoalho de tábuas
    s += R(-200, CH, 1480, 720, '#C98F5A', 8);
    let y = CH, alt = 55, j = 0;
    while (y < 2120) {
      s += P(`M-200 ${y} H1280`, 'none', 4, '#8F5C36');
      for (let x = -200 + h(j, 7) * 300; x < 1280; x += 390) s += P(`M${n(x)} ${y} v${alt}`, 'none', 4, '#8F5C36');
      y += alt; alt += 14; j++;
    }
    s += R(-200, CH - 12, 1480, 30, '#8F5C36', 6);
    // tapete oval no centro
    s += E(540, 1670, 520, 172, '#B4556B', 7) + E(540, 1670, 440, 132, '#E9C9A0', 6) + E(540, 1670, 348, 96, '#C9657E', 5);
    // quadros na parede
    s += quadro(-46, 330, 258, 272, 1);
    // relógio de parede (direita)
    s += C(1000, 316, 76, '#7D4A2A', 8) + C(1000, 316, 56, '#FFF8E8', 6) + C(1000, 236, 10, '#7D4A2A', 5);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += C(1000 + Math.cos(a) * 44, 316 + Math.sin(a) * 44, 4, '#7D4A2A'); }
    s += P('M1000 316 L977 303 M1000 316 L1035 296', 'none', 7) + C(1000, 316, 8, '#E5484D', 3);
    // prateleira com livros e vasinho (direita)
    const cores = ['#C8516A', '#4E7BA6', '#E2B23C', '#6B4E8E', '#5E8F68'];
    let lx = 872;
    for (let i = 0; i < 4; i++) { const w = 34 + h(i, 15) * 14, hh = 84 + h(i, 16) * 44; s += R(lx, 690 - hh, w, hh, cores[i % 5], 6, 4); lx += w + 2; }
    s += R(854, 690, 312, 26, '#9A6038', 7, 6) + vasinho(1098, 682, 0.58, '#FFF4DE');

    // ---- LAREIRA ----
    // coluna de tijolos até o teto
    s += R(338, -200, 404, 1212, '#B8644A', 8) + tijolos(338, -196, 404, 1204);
    // consolo (topo em y=1010, x 264..816)
    s += R(264, 1010, 552, 56, '#8A5A38', 9, 12) + R(282, 1020, 516, 14, '#B07A4A', 0, 6);
    // corpo de tijolos
    s += R(300, 1058, 480, 346, '#B8644A', 8) + tijolos(300, 1062, 480, 338);
    // arco da boca (boca y 1080..1380)
    s += P('M360 1384 V1152 Q360 1064 448 1064 H632 Q720 1064 720 1152 V1384 Z', '#D08A66', 8);
    s += P('M380 1384 V1152 Q380 1082 450 1082 H630 Q700 1082 700 1152 V1384 Z', '#3A1D16', 9);
    // interior: fundo quente da lareira
    s += P('M404 1380 V1160 Q404 1106 458 1106 H622 Q676 1106 676 1160 V1380 Z', '#5A2A1E');
    // lenha
    s += G('rotate(-13 466 1352)', R(-106, -21, 212, 42, '#7A4A2A', 7, 18) + P('M-76 -10 q40 -10 80 0 M-40 6 q36 -8 70 0', 'none', 5, '#9A6038'));
    s += G('rotate(12 610 1352)', R(-106, -21, 212, 42, '#6E4226', 7, 18) + P('M-72 -8 q40 -10 80 0', 'none', 5, '#9A6038'));
    // labaredas animadas (camadas)
    const chama = (fx, base, w, hgt, sw, cor) => {
      const q = n(fx + sw);
      return P(`M${n(fx - w)} ${base} Q${n(fx - w * 0.78)} ${n(base - hgt * 0.46)} ${n(fx - w * 0.12 + sw * 0.5)} ${n(base - hgt * 0.7)} Q${q} ${n(base - hgt)} ${n(fx + w * 0.5 + sw)} ${n(base - hgt * 0.64)} Q${n(fx + w * 1.02)} ${n(base - hgt * 0.28)} ${n(fx + w)} ${base} Z`, cor);
    };
    const fogoF = (t) => {
      let f = '', f2 = '', f3 = '';
      for (let i = 0; i < 5; i++) {
        const fx = 432 + i * 54, ph = i * 1.9;
        const hgt = 128 + (i === 2 ? 78 : i % 2 ? 40 : 12) + Math.sin(t * 8.2 + ph) * 20;
        const sw = Math.sin(t * 5.2 + ph) * 16, w = 34 + (i % 2) * 8;
        f += chama(fx, 1352, w, hgt, sw, '#FF7A26');
        f2 += chama(fx + 2, 1352, w * 0.62, hgt * 0.66, sw * 0.7, '#FFB02E');
        f3 += chama(fx + 3, 1352, w * 0.34, hgt * 0.36, sw * 0.5, '#FFE066');
      }
      return f + f2 + f3;
    };
    s += fogoF(t);
    // brasas
    for (let i = 0; i < 8; i++) s += C(418 + i * 35, 1364 + Math.sin(i * 2.3) * 6, 7 + (i % 3) * 3, i % 2 ? '#FFB02E' : '#FF7A26', 3);
    // pedra da lareira (soleira)
    s += R(238, 1376, 604, 46, '#C4B098', 8, 12) + R(246, 1376, 588, 14, '#DCCDB8', 0, 6);
    // luz tremulando da lareira
    const trem = 1 + 0.05 * Math.sin(t * 7.3) + 0.025 * Math.sin(t * 12.1);
    s += halo(540, 1230, 400 * trem, '#FFD66B', 0.1) + halo(540, 1230, 260 * trem, '#FFE9A6', 0.14);
    s += `<ellipse cx="540" cy="1520" rx="${n(440 * trem)}" ry="108" fill="#FFE9A6" opacity="0.2"/>`;
    // vela acesa e vasinho no consolo (longe da foto)
    s += R(296, 948, 32, 62, '#FFF4DE', 6, 6) + P(`M312 946 q-13 -10 0 -28 q13 18 0 28 Z`, '#FFD23F', 4) + C(312, 932, 5, '#FF7A26');
    s += halo(312, 926, 46, '#FFE27A', 0.25);
    s += vasinho(776, 1000, 0.5, '#FF7A8A');

    // ---- poltrona (esquerda) ----
    s += R(-210, 1000, 402, 320, '#B4556B', 9, 90);
    s += R(-180, 1214, 420, 142, '#C96B80', 9, 48);
    s += R(-226, 1128, 104, 252, '#B4556B', 9, 50) + R(174, 1128, 104, 252, '#B4556B', 9, 50);
    s += R(-120, 1066, 172, 150, '#F2C14E', 7, 40) + C(-34, 1140, 9, '#D9A02E', 4) + P('M-104 1092 q28 -14 56 0', 'none', 5, '#F9DC8A');
    // manta dobrada no braço
    s += P('M-224 1150 Q-140 1112 -58 1152 L-72 1326 Q-158 1350 -224 1308 Z', '#E2A63C', 8) + P('M-200 1180 Q-140 1156 -78 1182 M-198 1310 Q-140 1330 -78 1304', 'none', 6, '#FFF0C8');
    s += R(-140, 1370, 40, 46, '#7D4A2A', 7, 8) + R(160, 1368, 40, 46, '#7D4A2A', 7, 8);

    // ---- mesinha com abajur (direita) ----
    s += halo(1016, 972, 186 * (1 + 0.04 * Math.sin(t * 1.8)), '#FFE9A6', 0.12) + halo(1016, 972, 116, '#FFE9A6', 0.16);
    s += R(866, 1214, 300, 34, '#9A6038', 8, 8) + R(894, 1248, 28, 180, '#7D4A2A', 7, 6) + R(1122, 1248, 28, 180, '#7D4A2A', 7, 6) + R(884, 1320, 264, 20, '#B07A4A', 6, 6);
    s += R(900, 1180, 100, 30, '#4E7BA6', 6, 4) + R(908, 1154, 86, 26, '#C8516A', 6, 4);
    s += R(1090, 1168, 50, 46, '#FFF4DE', 6, 10) + P('M1140 1180 q24 4 0 24', 'none', 7);
    s += E(1016, 1210, 64, 16, '#C9914A', 7) + R(1004, 1030, 24, 182, '#E2B23C', 6, 8);
    s += P('M940 1030 L966 902 H1074 L1100 1030 Z', '#FFE9A6', 8) + R(938, 1016, 164, 16, '#F2C14E', 5, 6) + C(1016, 896, 12, '#E2B23C', 5);
    return s;
  }

  /* ---------- cozinha da Neide: azulejos, armários, fogão, bancada, janela noturna; chão y>=1450 (lado esquerdo livre) ---------- */
  function cozinha(t) {
    const CH = 1450;
    let s = R(-200, -200, 1480, 1960, '#F4E8CC');
    // azulejos (parede de fundo)
    const T = 84, y0 = 610, cols = ['#D6ECE6', '#EAF5EF', '#C9E6E0', '#F1F8F4'];
    for (let y = y0; y < CH; y += T) {
      const r = Math.round((y - y0) / T);
      for (let x = -200 - (r % 2) * (T / 2); x < 1280; x += T) {
        const ix = Math.round((x + 400) / T);
        const c = cols[Math.abs(ix * 3 + r * 5) % 3];
        s += R(x + 3, y + 3, T - 6, T - 6, c, 0, 12);
        if ((ix + r * 2) % 7 === 0) s += P(`M${n(x + T / 2)} ${n(y + 22)} L${n(x + T - 22)} ${n(y + T / 2)} L${n(x + T / 2)} ${n(y + T - 22)} L${n(x + 22)} ${n(y + T / 2)} Z`, '#F7C96B', 4);
      }
    }
    // faixa de borda dos azulejos
    s += R(-200, y0 - 34, 1480, 34, '#E9B96E', 7) + R(-200, CH - 26, 1480, 26, '#E9B96E', 6);
    // parede superior lisa com rodateto
    s += R(-200, -200, 1480, 190, '#F8EFD8') + R(-200, -22, 1480, 26, '#E4D2AE', 6);
    // ---- janela noturna (esquerda) ----
    s += R(96, 130, 386, 432, '#FFF7E8', 9, 12);
    s += R(120, 154, 338, 384, '#1B2A5C', 7, 4);
    s += R(120, 430, 338, 108, '#14204A', 0);
    for (let i = 0; i < 12; i++) {
      const sx = 138 + h(i, 61) * 300, sy = 170 + h(i, 62) * 240, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.8 + i));
      s += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${n(2 + h(i, 63) * 2.4)}" fill="#FFFFFF" opacity="${a.toFixed(2)}"/>`;
    }
    s += halo(296, 246, 70, '#FFE9A6', 0.14) + C(296, 246, 34, '#FFE9A6', 6) + C(309, 237, 28, '#1B2A5C', 0);
    // casinhas lá fora (silhueta)
    s += P('M120 538 V470 H190 V430 H256 V478 H332 V440 H388 V476 H458 V538 Z', '#0E1938');
    for (let i = 0; i < 5; i++) s += R(140 + i * 66, 486 + (i % 2) * 16, 18, 22, '#FFD66B', 0, 3);
    // cortinas xadrez
    const cort = (bx, flip) => G(`translate(${bx} 148) scale(${flip} 1)`,
      P('M0 0 H124 Q112 150 62 250 Q34 300 20 340 H0 Z', '#E8505B', 7) +
      P('M22 0 H44 M70 0 H92 M6 120 H112 M18 180 H96 M28 240 H82', 'none', 7, '#FFF4DE') +
      P('M0 96 H118 M0 192 H100', 'none', 7, '#FFF4DE') +
      R(-8, -12, 24, 356, '#F7D36B', 7, 12));
    s += cort(112, 1) + cort(466, -1);
    s += R(100, 556, 378, 34, '#FFF7E8', 8, 10) + R(86, 588, 406, 14, '#E4D2AE', 6);
    // vasinhos de ervas na janela
    s += vasinho(172, 574, 0.5, '#FF7A8A') + vasinho(392, 574, 0.5, '#FFD23F');
    // ---- armários superiores (direita) ----
    s += R(736, 96, 620, 424, '#8DBFA8', 9, 18) + R(722, 84, 650, 30, '#5F9A86', 8, 12);
    [[758, 122, 260, 368, 0], [1040, 122, 260, 368, 1], [758, 122, 260, 180, 2], [1040, 122, 260, 180, 3]].forEach((q, i) => {
      if (i < 2) {
        s += R(q[0], q[1], q[2], q[3], '#A9D4C0', 7, 14);
        s += R(q[0] + 22, q[1] + 22, q[2] - 44, q[3] - 44, 'none', 5, 10);
        s += R(q[0] + q[2] - 40, q[1] + q[3] / 2 - 20, 18, 40, '#F2C14E', 6, 9);
      }
    });
    s += R(758, 300, 542, 14, '#5F9A86', 6, 6);
    // coifa prateada sobre o fogão
    s += P('M836 590 H1016 L978 520 H874 Z', '#C9D2DC', 8) + R(872, 512, 108, 30, '#A9B2BD', 7, 6) + R(842, 590, 168, 22, '#8F99A5', 7, 6);

    // ---- bancada + armários baixos (x 512..1280) ----
    for (let i = 0; i < 3; i++) {
      const bx = 516 + i * 232;
      s += R(bx, 1170, 228, 282, '#7FB39B', 8, 6);
      s += R(bx + 18, 1188, 192, 250, '#95C7AF', 6, 10);
      if (i !== 1) s += R(bx + 180, 1270, 16, 52, '#F2C14E', 6, 8);
    }
    // rodapé
    s += R(500, 1442, 800, 26, '#4E7F6E', 7, 6);
    // tampo da bancada
    s += R(498, 1120, 800, 58, '#D9A86B', 9, 10) + R(510, 1128, 780, 16, '#EFC991', 0, 6);
    // pia + torneira (à esquerda da bancada)
    s += E(640, 1136, 92, 17, '#9FB6C2', 6) + E(640, 1138, 72, 10, '#4E5A66', 0) + P('M600 1136 V1066 Q600 1028 642 1028 Q678 1028 678 1064 V1090', 'none', 20) + P('M600 1136 V1066 Q600 1028 642 1028 Q678 1028 678 1064 V1090', 'none', 10, '#D5DDE5');
    // fogão (direita) sob a coifa
    s += R(846, 1130, 168, 322, '#E9EDF0', 9, 8);
    s += R(864, 1238, 132, 142, '#3A3F4A', 8, 14) + R(880, 1256, 100, 76, '#5C6670', 6, 10) + P('M884 1280 H976', 'none', 8, '#D5DDE5');
    s += R(840, 1086, 180, 46, '#C9D2DC', 9, 8);
    for (let i = 0; i < 4; i++) s += C(866 + i * 40, 1180, 11, i === 1 ? '#E8505B' : '#5C6670', 5);
    // bocais acesos + panelas sobre o fogão (estáticas, vapor animado)
    s += halo(904, 1074, 66, '#FF9A4A', 0.18) + halo(974, 1074, 54, '#FF9A4A', 0.14);
    s += '<ellipse cx="904" cy="1078" rx="44" ry="14" fill="#FFB02E"/>' + '<ellipse cx="904" cy="1078" rx="28" ry="8" fill="#FFE066"/>';
    s += '<ellipse cx="974" cy="1080" rx="34" ry="11" fill="#FF9A4A"/>';
    // panela de pressão tampada com vapor
    s += R(866, 1000, 76, 74, '#A9B2BD', 8, 14) + E(904, 1000, 38, 12, '#D5DDE5', 7) + R(886, 1010, 36, 34, '#7F8894', 0, 8) + R(896, 978, 16, 20, '#35353D', 6, 6) + C(904, 972, 8, '#E8505B', 4);
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.55 + i / 3) % 1;
      s += C(894 + i * 9 + Math.sin(t * 3 + i) * 8, 960 - u * 86, 12 + u * 14, '#FFFFFF', 0).replace('/>', ` opacity="${(0.34 * (1 - u)).toFixed(2)}"/>`);
    }
    // ---- tampo: tábua, tigela e garrafa ----
    s += R(552, 1100, 130, 22, '#C98F5A', 7, 8) + E(616, 1094, 46, 14, '#FFF4DE', 6) + C(596, 1086, 14, '#E8505B', 5) + C(620, 1082, 14, '#FFD23F', 5) + C(640, 1088, 13, '#7FC178', 5);
    s += R(1086, 1030, 34, 92, '#5E9B5C', 7, 10) + R(1094, 1004, 18, 30, '#5E9B5C', 7, 8) + R(1090, 1052, 26, 40, '#FFF4DE', 0, 4);
    // bolo/assadeira esfriando
    s += E(1052, 1120, 64, 18, '#C9D2DC', 7) + E(1052, 1110, 48, 16, '#D9933F', 6) + P('M1032 1102 q10 -8 20 0 q10 -8 20 0', 'none', 5, '#F7D28B');
    // luminária pendente no topo
    const pul = 1 + 0.03 * Math.sin(t * 2);
    s += halo(600, 300, 190 * pul, '#FFE9A6', 0.1);
    s += P('M600 -200 V180', 'none', 8, '#3A3F4A');
    s += P('M520 286 Q536 190 600 180 Q664 190 680 286 Z', '#F2C14E', 8) + E(600, 288, 82, 16, '#FFF4DE', 6) + C(600, 294, 16, '#FFF8DC');
    s += halo(600, 330, 240 * pul, '#FFE27A', 0.1);

    // ---- chão: ladrilho xadrez em perspectiva (y >= 1450) ----
    s += R(-200, CH - 6, 1480, 700, '#E9DCC4', 0);
    const ys = [CH, 1506, 1574, 1658, 1764, 1898, 2070], vx = 540, vy = 480;
    const xAt = (xb, y) => vx + (xb - vx) * (y - vy) / (2070 - vy);
    const XB = [-260, -120, 30, 200, 380, 540, 720, 890, 1060, 1230, 1400];
    for (let r = 0; r < ys.length - 1; r++) {
      for (let c = 0; c < XB.length - 1; c++) {
        const ya = ys[r], yb = ys[r + 1];
        const d = `M${n(xAt(XB[c], ya))} ${ya} L${n(xAt(XB[c + 1], ya))} ${ya} L${n(xAt(XB[c + 1], yb))} ${yb} L${n(xAt(XB[c], yb))} ${yb} Z`;
        const cor = (r + c) % 2 ? '#D9C3A0' : '#F1E4CC';
        s += `<path d="${d}" fill="${cor}" stroke="#B79872" stroke-width="4" stroke-linejoin="round"/>`;
      }
    }
    s += R(-200, CH - 12, 1480, 22, '#8A5A38', 7, 6);
    // capacho em frente à pia
    s += E(700, 1604, 178, 44, '#5E9B5C', 7) + E(700, 1604, 142, 30, '#7FC178', 5);
    s += P('M640 1604 H760 M662 1592 H738 M662 1616 H738', 'none', 6, '#3F7B45');
    // brilho quente e poeirinha
    for (let i = 0; i < 6; i++) {
      const x = 180 + h(i, 71) * 620 + Math.sin(t * 0.9 + i) * 26, y = 700 + h(i, 72) * 520 - wrap(t * (12 + i * 3), 0, 160);
      s += `<circle cx="${n(x)}" cy="${n(y)}" r="${3 + i % 2 * 2}" fill="#FFE9A6" opacity="${(0.2 + 0.3 * Math.abs(Math.sin(t + i))).toFixed(2)}"/>`;
    }
    return s;
  }

  /* =====================================================================
     INSERTS V2: insert_caderno, insert_porta, tapete_cima
     ===================================================================== */
  const PELE_T = '#C98B5F', PELE_TS = '#B3744B', MANGA_T = '#F5861F', LISTRA_T = '#FFF0C8';
  // "tubo" com contorno (braço, dedo)
  const tubo = (d, cor, w, sw) => P(d, 'none', w + (sw || 8) * 2) + P(d, 'none', w, cor);

  /* ---------- POV do caderno: caderno x 180..900, y 505..1195 ---------- */
  function insertCaderno(t) {
    let s = R(-200, -200, 1480, 2320, '#D9C3A5');
    // calçada de pedras ao fundo
    for (let j = 0; j < 12; j++) for (let i = -1; i < 7; i++) s += `<rect x="${n(i * 230 - (j % 2) * 115)}" y="${-190 + j * 195}" width="205" height="170" rx="34" fill="${h(j * 11 + i, 3) > 0.5 ? '#D0B795' : '#E3D0B4'}"/>`;
    // joelhos e short do Tito (embaixo)
    s += tubo('M250 2200 L330 1610', PELE_T, 250, 9) + tubo('M830 2200 L750 1610', PELE_T, 250, 9);
    s += P('M60 2120 L130 1770 Q300 1710 450 1780 L540 1880 L630 1780 Q780 1710 950 1770 L1020 2120 Z', '#3C8C4A', 9);
    const bal = Math.sin(t * 1.4) * 4;
    let c = '';
    // capa vermelha, páginas e espiral
    c += R(180, 505, 720, 690, '#C8343C', 9, 34) + R(196, 521, 688, 658, '#A3252F', 0, 26);
    c += R(208, 530, 326, 636, '#FFF8E6', 7, 14) + R(546, 530, 326, 636, '#FFF8E6', 7, 14);
    for (let y = 640; y < 1140; y += 58) c += P(`M228 ${y} H516 M564 ${y} H852`, 'none', 3, '#BFD3E6');
    for (let y = 560; y < 1150; y += 54) c += P(`M514 ${y} Q540 ${y - 20} 566 ${y}`, 'none', 9, '#8D93A0');
    // página esquerda: a vizinha SEM sombra
    c += txt(360, 600, 34, '#A3252F', 'SEM SOMBRA!');
    c += C(400, 682, 34, '#D8D4DC', 6); // coque
    c += C(372, 750, 68, '#D8D4DC', 6) + E(372, 766, 52, 54, '#E7B68F', 5);
    c += P('M320 748 Q334 700 380 714 Q408 724 424 750 Q432 696 372 690 Q312 694 320 748 Z', '#D8D4DC', 5);
    c += C(350, 762, 19, 'none', 5) + C(396, 762, 19, 'none', 5) + P('M369 762 H377', 'none', 4) + C(350, 762, 5, K) + C(396, 762, 5, K);
    c += P('M352 794 Q373 812 396 794', 'none', 5);
    c += P('M330 828 L414 828 L462 940 L372 912 L282 940 Z', '#7A4FA0', 6) + P('M304 920 L372 892 L440 920', 'none', 8, '#F2C14E');
    c += P('M314 928 L372 912 L430 928 L450 1030 H294 Z', '#4C3B78', 6) + P('M342 1032 V1058 M402 1032 V1058', 'none', 10) + P('M342 1060 h-22 M402 1060 h22', 'none', 12, '#5B3A2A');
    c += P('M230 1068 H512', 'none', 6);
    // onde a sombra deveria estar: pontilhado riscado
    c += `<ellipse cx="371" cy="1110" rx="112" ry="30" fill="none" stroke="#6B6478" stroke-width="5" stroke-dasharray="12 12"/>`;
    c += P('M338 1088 L404 1134 M404 1088 L338 1134', 'none', 11, '#D62F3A');
    // página direita: guarda-chuva na chuva
    c += P('M592 800 C600 682 660 632 710 632 C770 632 828 690 834 800 Q803 772 774 800 Q742 772 712 800 Q682 772 652 800 Q622 772 592 800 Z', '#8FB6E8', 7);
    c += P('M712 632 V610 M712 790 V968 Q712 1002 684 1000 Q664 998 664 974', 'none', 9);
    c += P('M712 640 Q660 700 652 800 M712 640 Q764 700 774 800', 'none', 4);
    for (let i = 0; i < 9; i++) c += P(`M${590 + (i % 5) * 62 + (i > 4 ? 30 : 0)} ${i > 4 ? 600 : 570} l-10 24`, 'none', 6, '#4E7BA6');
    c += txt(790, 930, 80, '#4C3B78', '?');
    // rabisco que o lápis faz (embaixo do guarda-chuva)
    let z = 'M600 1070';
    for (let i = 1; i <= 16; i++) z += ` L${600 + i * 13} ${i % 2 ? 1040 : 1076}`;
    c += P(z, 'none', 6, '#55505E');
    s += G(`translate(0 ${n(bal)})`, c);

    // ---- mão esquerda (segura o caderno: polegar por cima) ----
    const esq = tubo('M20 2200 L175 1275', PELE_T, 120, 8) + tubo('M20 2200 L112 1650', MANGA_T, 168, 8) +
      P('M32 1622 L204 1650', 'none', 26, LISTRA_T) +
      E(178, 1180, 76, 112, PELE_T, 8) +
      tubo('M190 1150 Q240 1095 302 1108', PELE_T, 62, 8) +
      P('M282 1090 q24 4 28 22', 'none', 5, PELE_TS) + P('M140 1140 q20 -8 44 -2 M136 1188 q22 -6 46 0', 'none', 5, PELE_TS);
    s += G(`translate(0 ${n(bal)})`, esq);

    // ---- mão direita com o lápis (vaivém sobre o rabisco) ----
    const u = 0.5 + 0.5 * Math.sin(t * 5.2);
    const px = 612 + u * 180, py = 1058 + Math.sin(t * 31) * 16;
    let m = tubo('M1100 2200 L' + n(px + 196) + ' ' + n(py + 214), PELE_T, 120, 8);
    const ax = px + 196, ay = py + 214, mx = ax + (1100 - ax) * 0.48, my = ay + (2200 - ay) * 0.48;
    m += tubo(`M1100 2200 L${n(mx)} ${n(my)}`, MANGA_T, 168, 8) + P(`M${n(mx - 74)} ${n(my + 36)} L${n(mx + 74)} ${n(my - 36)}`, 'none', 26, LISTRA_T);
    let l = P('M0 0 L18 46 L46 18 Z', '#F0C9A0', 6) + P('M0 0 L7 17 L17 7 Z', '#3A3540', 0);
    l += P('M18 46 L232 260 L260 232 L46 18 Z', '#FFD23F', 7) + P('M32 32 L246 246', 'none', 5, '#D9A02E');
    l += P('M232 260 L254 282 L282 254 L260 232 Z', '#F08A9A', 7);
    m += G(`translate(${n(px)} ${n(py)})`, l);
    m += E(px + 160, py + 176, 86, 70, PELE_T, 8);
    m += tubo(`M${n(px + 150)} ${n(py + 130)} Q${n(px + 96)} ${n(py + 100)} ${n(px + 78)} ${n(py + 84)}`, PELE_T, 46, 8); // indicador sobre o lápis
    m += tubo(`M${n(px + 122)} ${n(py + 192)} Q${n(px + 74)} ${n(py + 158)} ${n(px + 66)} ${n(py + 108)}`, PELE_T, 52, 8); // polegar
    m += P(`M${n(px + 176)} ${n(py + 148)} q30 6 44 30 M${n(px + 156)} ${n(py + 176)} q28 8 40 30`, 'none', 5, PELE_TS);
    s += m;
    return s;
  }

  /* ---------- close da porta da Neide: batidas em T(172), +0.17, +0.34; nós dos dedos em (560, 900) ---------- */
  function insertPorta(t) {
    const pal = window.TEMPOS && window.TEMPOS.palavras, T0 = pal && pal[172] ? pal[172].ini : 67.1;
    const HITS = [T0, T0 + 0.17, T0 + 0.34];
    let s = R(-200, -200, 1480, 2320, '#F7D6C2');
    for (let x = -190; x < 1280; x += 150) s += R(x, -200, 62, 2320, '#FBE4D6');
    // batente + porta
    s += R(70, -200, 940, 2320, '#0F3F48', 10) + R(130, -200, 820, 2320, '#1F6B78', 9);
    s += P('M335 -200 V2120 M540 -200 V2120 M745 -200 V2120', 'none', 7, '#15525C');
    // janelinha com cortininha (topo)
    s += R(285, 130, 510, 380, '#FFE4A0', 10, 16) + C(540, 385, 105, '#FFF0BF');
    s += P('M295 140 H785 V240 Q724 290 663 240 Q601 290 540 240 Q479 290 417 240 Q356 290 295 240 Z', '#FFF4DE', 7);
    s += P('M540 130 V510 M285 320 H795', 'none', 10) + P('M325 370 L420 340', 'none', 16, '#FFFFFF');
    // painéis
    [[215, 620, 290, 560], [575, 620, 290, 560], [215, 1290, 290, 620], [575, 1290, 290, 620]].forEach(q => {
      s += R(q[0], q[1], q[2], q[3], '#2A8492', 8, 18) + R(q[0] + 30, q[1] + 30, q[2] - 60, q[3] - 60, '#268C9C', 6, 10);
    });
    // maçaneta de latão
    s += E(888, 1240, 36, 92, '#E2B23C', 8) + C(888, 1222, 42, '#F7D36B', 8) + C(874, 1208, 11, '#FFFFFF') + C(888, 1302, 10, '#3A2A1A');
    s += `<ellipse cx="540" cy="260" rx="${n(520 + Math.sin(t * 2.4) * 14)}" ry="420" fill="#FFE9A6" opacity="0.05"/>`;

    // afastamento k: 0 = encostado na porta, 1 = recuado
    let k = 1 + Math.sin(t * 2.6) * 0.08 * Math.min(1, Math.max(0, T0 - 0.16 - t, t - HITS[2] - 0.4) / 0.3);
    if (t >= T0 - 0.16 && t < T0) { const u = (T0 - t) / 0.16; k = u * u * (3 - 2 * u); }
    else if (t >= T0 && t < HITS[2]) k = Math.sin(((t - T0) % 0.17) / 0.17 * Math.PI) * 0.6;
    else if (t >= HITS[2] && t < HITS[2] + 0.4) { const u = (t - HITS[2]) / 0.4; k = u * u * (3 - 2 * u); }
    const cx = 560, cy = 900; // ponto de contato
    // marcas de impacto e "tremidinha"
    HITS.forEach(hh => {
      const d = t - hh;
      if (d >= -0.001 && d < 0.15) {
        const r = 70 + d * 500, o = 1 - d / 0.16;
        let v = '';
        [-150, -112, -75, -38, 0, 34].forEach(a => { const c = Math.cos(a * Math.PI / 180), sn = Math.sin(a * Math.PI / 180); v += `M${n(cx + c * r)} ${n(cy + sn * r)} L${n(cx + c * (r + 72))} ${n(cy + sn * (r + 72))} `; });
        s += `<g opacity="${o.toFixed(2)}">${P(v, 'none', 24)}${P(v, 'none', 12, '#FFE27A')}</g>`;
      }
    });
    // sombra da mão na porta
    s += `<ellipse cx="${n(cx - 40 - k * 40)}" cy="${n(cy + 50 + k * 60)}" rx="${n(130 + k * 30)}" ry="${n(120 + k * 20)}" fill="#0A2A30" opacity="${(0.32 - Math.min(k, 1) * 0.18).toFixed(2)}"/>`;
    // mão fechada (nós dos dedos em 0,0; braço vem de baixo à esquerda)
    let m = tubo('M-720 1330 L-170 190', PELE_T, 150, 9) + tubo('M-720 1330 L-330 522', MANGA_T, 215, 9);
    m += P('M-436 472 L-224 574', 'none', 34, LISTRA_T);
    m += P('M-240 120 Q-230 -40 -120 -108 Q-40 -140 -14 -96 L-10 96 Q-30 190 -120 228 Q-200 250 -240 120 Z', PELE_T, 9);
    [-92, -34, 24, 82].forEach((y, i) => { m += R(-104 + (i === 3 ? -10 : 0), y - 31, i === 3 ? 100 : 108, 62, PELE_T, 8, 31) + P(`M-42 ${y - 16} q14 16 0 32`, 'none', 5, PELE_TS); });
    m += tubo('M-196 40 Q-142 112 -62 104', PELE_T, 66, 8) + P('M-80 86 q22 6 24 24', 'none', 5, PELE_TS);
    s += G(`translate(${n(cx - k * 90)} ${n(cy + k * 80)}) rotate(${n(-k * 9)}) scale(${(1 + k * 0.07).toFixed(3)})`, m);
    return s;
  }

  /* ---------- vista de cima do tapete (sala_neide): centro claro (540, 860), raio ~400 x 480 ---------- */
  function tapeteCima(t) {
    let s = R(-200, -200, 1480, 2320, '#C98F5A');
    for (let i = 0, x = -200; x < 1280; x += 185, i++) {
      s += R(x, -200, 185, 2320, i % 2 ? '#C28752' : '#CF9761') + P(`M${x} -200 V2120`, 'none', 6, '#8F5C36');
      for (let y = -200 + h(i, 51) * 600; y < 2120; y += 690) s += P(`M${x} ${n(y)} h185`, 'none', 6, '#8F5C36') + C(x + 26, y + 26, 7, '#7D4A2A') + C(x + 159, y + 26, 7, '#7D4A2A') + P(`M${x + 60} ${n(y + 210)} q22 80 0 190`, 'none', 4, '#A96F42');
    }
    // franjas e tapete
    let fr = '';
    for (let x = 330; x <= 750; x += 30) fr += `M${x} 270 v-75 M${x} 1450 v75 `;
    s += P(fr, 'none', 11, '#E9C9A0');
    s += E(540, 860, 520, 630, '#B4556B', 9) + E(540, 860, 470, 570, '#E9C9A0', 7) + E(540, 860, 432, 522, '#C9657E', 6) + E(540, 860, 400, 484, '#F0D9B5', 6);
    for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; s += C(540 + Math.cos(a) * 451, 860 + Math.sin(a) * 546, 9, i % 2 ? '#C9657E' : '#B4556B'); }
    // luz quente da lareira (vem de cima) tremulando
    const tr = 1 + 0.05 * Math.sin(t * 7.3) + 0.025 * Math.sin(t * 12.1);
    s += halo(540, 760, 470 * tr, '#FFD66B', 0.09) + halo(540, 760, 330 * tr, '#FFE9A6', 0.13) + halo(540, -60, 520 * tr, '#FF9A3D', 0.13);
    for (let i = 0; i < 16; i++) {
      const x = wrap(h(i, 61) * 1480 + t * (7 + i % 4 * 4), -200, 1280), y = wrap(h(i, 62) * 2000 - t * (12 + i % 3 * 6), -100, 1900);
      s += `<circle cx="${n(x + Math.sin(t * 1.5 + i) * 14)}" cy="${n(y)}" r="${3 + i % 3 * 2}" fill="#FFF8DC" opacity="0.7"/>`;
    }
    return s;
  }

  /* ---------- sombra de aranha: (0,0) = chão; corpo ~1080 x 850 em escala interna ---------- */
  function sombraAranha(t) {
    const linha = d => `<path d="${d}" fill="none" stroke="${COR_SOM}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round"/>`;
    const sobe = Math.sin(t * 1.9) * 16;
    let o = '';
    [-1, 1].forEach(l => {
      [[120, -430, 300, -800, 390, -620], [140, -370, 390, -640, 520, -360], [140, -310, 400, -430, 530, -80], [110, -270, 270, -300, 340, -6]].forEach((q, i) => {
        const a = Math.sin(t * 3.1 + i * 1.7 + (l > 0 ? 1.1 : 0));
        o += linha(`M${l * q[0]} ${n(q[1] + sobe)} L${n(l * (q[2] + a * 14))} ${n(q[3] + a * 28)} L${n(l * (q[4] + a * 22))} ${n(Math.min(-6, q[5] + a * 20))}`);
      });
    });
    let c = '<ellipse cx="0" cy="-566" rx="214" ry="196"/><ellipse cx="0" cy="-340" rx="172" ry="142"/>';
    // presas
    const ab = 12 * Math.sin(t * 2.6);
    c += `<path d="M-84 -232 Q${n(-112 - ab)} -130 ${n(-34 - ab)} -112 Q-58 -160 -26 -220 Z M84 -232 Q${n(112 + ab)} -130 ${n(34 + ab)} -112 Q58 -160 26 -220 Z"/>`;
    o += G(`translate(0 ${n(sobe)})`, c);
    let s = `<g opacity="0.56">${sil(o)}</g>`;
    const bl = wrap(t + 0.7, 0, 3.8) < 0.16 ? 0.14 : 1, lx = Math.sin(t * 0.9) * 8;
    let olhos = '';
    [[-62, -360, 42], [62, -360, 42], [-120, -408, 17], [120, -408, 17], [-42, -434, 15], [42, -434, 15]].forEach((q, i) => {
      olhos += `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${n(q[2] * 1.12 * bl)}" fill="${BRANCO_SOM}" opacity="0.95"/>`;
      if (i < 2 && bl === 1) olhos += `<circle cx="${n(q[0] + lx)}" cy="${q[1] + 6}" r="17" fill="${COR_SOM}"/>`;
    });
    olhos += `<path d="M-72 -268 Q0 -222 72 -268" fill="none" stroke="${COR_ESC}" stroke-width="16" stroke-linecap="round" opacity="0.7"/>`;
    olhos += `<path d="M-46 -252 L-30 -216 L-18 -244 Z M46 -252 L30 -216 L18 -244 Z" fill="${BRANCO_SOM}" opacity="0.93"/>`;
    s += G(`translate(0 ${n(sobe)})`, olhos);
    return s;
  }

  const FUNDOS = { praca, padaria, ceu, sala, close_quente: closeQuente, close_tenso: closeTenso,
    escola, rua, telhados, rua_cima: ruaCima, mesa, janela: janelaGrande, chao_close: chaoClose,
    rua_noite: ruaNoite, porta, sala_neide: salaNeide, cozinha,
    insert_caderno: insertCaderno, insert_porta: insertPorta, tapete_cima: tapeteCima };
  function fundo(nome, t) { return (FUNDOS[nome] || praca)(t || 0); }

  /* ---------- balão: (x,y) = centro, r = raio; barbante termina em (amarraX, amarraY) ---------- */
  function balao(x, y, r, cor, t, amarraX, amarraY) {
    if (!(r > 0.5)) return '';
    t = t || 0;
    const f = t * 1.9 + x * 0.013, cx = x + Math.sin(f) * r * 0.1, cy = y + Math.cos(f * 0.8) * r * 0.06;
    const ang = Math.sin(f) * 5, rad = ang * Math.PI / 180, L = r * 1.2;
    const nx = cx - Math.sin(rad) * (L + r * 0.14), ny = cy + Math.cos(rad) * (L + r * 0.14);
    const ax = amarraX == null ? nx : amarraX, ay = amarraY == null ? ny + r * 2 : amarraY;
    const sw = Math.min(8, Math.max(1.5, r * 0.12)), o = Math.sin(t * 2.6 + x * 0.02) * Math.min(40, r * 0.45);
    const corda = `M${n(nx)} ${n(ny)} C${n(nx + o)} ${n(ny + (ay - ny) * 0.33)} ${n(ax - o)} ${n(ny + (ay - ny) * 0.67)} ${n(ax)} ${n(ay)}`;
    let s = P(corda, 'none', Math.min(5, Math.max(1.5, r * 0.08)));
    let b = P(`M0 ${n(L)} C${n(-r * 0.45)} ${n(r * 0.95)} ${n(-r)} ${n(r * 0.55)} ${n(-r)} ${n(-r * 0.08)} C${n(-r)} ${n(-r * 0.7)} ${n(-r * 0.56)} ${n(-r * 1.1)} 0 ${n(-r * 1.1)} C${n(r * 0.56)} ${n(-r * 1.1)} ${n(r)} ${n(-r * 0.7)} ${n(r)} ${n(-r * 0.08)} C${n(r)} ${n(r * 0.55)} ${n(r * 0.45)} ${n(r * 0.95)} 0 ${n(L)} Z`, cor || '#E5484D', sw);
    b += P(`M0 ${n(L - r * 0.02)} L${n(-r * 0.15)} ${n(L + r * 0.18)} H${n(r * 0.15)} Z`, cor || '#E5484D', sw * 0.8);
    b += `<g opacity="0.75">${P(`M${n(-r * 0.68)} ${n(-r * 0.12)} C${n(-r * 0.66)} ${n(-r * 0.55)} ${n(-r * 0.4)} ${n(-r * 0.78)} ${n(-r * 0.12)} ${n(-r * 0.82)}`, 'none', r * 0.14, '#FFFFFF')}${C(-r * 0.66, r * 0.18, r * 0.07, '#FFFFFF')}</g>`;
    return s + G(`translate(${n(cx)} ${n(cy)}) rotate(${n(ang)})`, b);
  }

  /* ---------- vaso quebrado: (x,y) = centro no chão; s=1 tem cerca de 520 px de largura ---------- */
  function vaso(x, y, s) {
    const A = '#3D8FB5', E2 = '#2C6B8C';
    let o = E(0, -4, 270, 34, 'rgba(35,22,16,0.22)');
    o += P('M-190 -6 Q-150 -55 -95 -48 Q-50 -100 25 -70 Q85 -85 130 -42 Q200 -40 225 -4 Q20 22 -190 -6 Z', '#6B4128', 8);
    for (let i = 0; i < 14; i++) o += C(-170 + h(i, 11) * 380, -10 - h(i, 12) * 40, 5 + h(i, 13) * 6, i % 2 ? '#8A5A38' : '#4A2C1C');
    // planta caída
    o += P('M20 -60 Q110 -130 215 -85', 'none', 12, '#3F6B45');
    [[90, -108, -35], [150, -112, 10], [215, -85, 30], [120, -82, 55]].forEach(q => { o += G(`translate(${q[0]} ${q[1]}) rotate(${q[2]})`, P('M0 0 Q30 -34 68 0 Q30 28 0 0 Z', '#5E9B5C', 6)); });
    o += C(232, -88, 20, '#FF7A8A', 6) + C(232, -88, 7, '#FFD23F', 3);
    // base do vaso tombada
    o += G('translate(-75 -18) rotate(-16)', P('M-85 -110 L-55 -82 L-28 -135 L2 -88 L38 -122 L55 -76 L86 -100 Q92 -20 52 16 H-50 Q-92 -20 -85 -110 Z', A, 9) +
      P('M-86 -58 Q0 -30 88 -58', 'none', 16, '#FFF4DE') + R(-48, 12, 96, 18, E2, 7, 6));
    // cacos
    o += P('M-265 -2 L-235 -66 L-190 -22 L-205 4 Z', A, 8) + P('M95 8 L125 -55 L185 -12 L165 14 Z', A, 8) + P('M200 18 L240 -20 L272 12 Z', E2, 7) +
      P('M-155 26 L-112 -4 L-78 30 Z', E2, 7) + P('M5 24 L38 -12 L78 20 L40 34 Z', A, 7) + P('M-232 -40 L-198 -26 M126 -30 L164 -14', 'none', 7, '#FFF4DE');
    return G(`translate(${n(x)} ${n(y)}) scale(${s == null ? 1 : s})`, o);
  }

  /* ---------- gato riscado: (x,y) = CENTRO; s=1 tem cerca de 540 px; prog 0..1 ---------- */
  function gatoRiscado(x, y, s, prog) {
    const p = Math.max(0, Math.min(1, prog || 0));
    if (p <= 0) return '';
    const u = Math.min(1, p / 0.3), pop = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
    let gato = C(0, 0, 268, '#FFF4DE', 9);
    gato += P('M80 150 Q210 165 190 40 Q182 0 215 -12', 'none', 46, K);
    gato += P('M-120 190 Q-140 50 -62 0 Q-135 -40 -128 -125 L-122 -225 L-58 -170 Q0 -188 58 -170 L122 -225 L128 -125 Q135 -40 62 0 Q140 50 120 190 Z', '#4A3A52', 9);
    gato += `<text x="0" y="-45" font-family="Arial Black, Poppins, sans-serif" font-size="150" font-weight="900" text-anchor="middle" fill="#FFFFFF" stroke="${K}" stroke-width="12" paint-order="stroke">?</text>`;
    let out = G(`scale(${n(Math.max(0.01, pop) * 100) / 100})`, gato);
    const risco = (d, v) => v > 0 ? `<path d="${d}" fill="none" stroke="${K}" stroke-width="66" stroke-linecap="round" pathLength="100" stroke-dasharray="${n(v * 100)} 200"/><path d="${d}" fill="none" stroke="#E5282F" stroke-width="46" stroke-linecap="round" pathLength="100" stroke-dasharray="${n(v * 100)} 200"/>` : '';
    out += risco('M0 -268 A268 268 0 1 1 -0.1 -268', Math.max(0, Math.min(1, (p - 0.35) / 0.35)));
    out += risco('M-190 -190 L190 190', Math.max(0, Math.min(1, (p - 0.7) / 0.25)));
    return G(`translate(${n(x)} ${n(y)}) scale(${s == null ? 1 : s})`, out);
  }

  window.Cen = { fundo, balao, vaso, gatoRiscado, bota, vasoColado, gato, rabo, poste: posteObj, sombra,
    foto, barata, panela, sacola, caderninho };
})();
