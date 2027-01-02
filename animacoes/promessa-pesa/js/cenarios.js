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

  /* ====================== promessa pesa ====================== */
  const giraEm = (a, x, y, s) => G(`rotate(${n(a)} ${n(x)} ${n(y)})`, s);
  const op = (o, s) => `<g opacity="${Math.max(0, Math.min(1, o)).toFixed(2)}">${s}</g>`;
  const estrela = (x, y, r, f, sw) => P(`M${n(x)} ${n(y - r)} Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y + r)} Q${n(x)} ${n(y)} ${n(x - r)} ${n(y)} Q${n(x)} ${n(y)} ${n(x)} ${n(y - r)} Z`, f || '#FFFFFF', sw == null ? 3 : sw, '#F2B33D');
  const vapor = (x, y, t, alt, sw, cor) => [0, 1].map(i => { const u = wrap(t * 0.45 + i * 0.5, 0, 1); return op(Math.sin(u * Math.PI) * 0.85, P(`M${n(x + i * 16 - 8)} ${n(y - u * alt)} q-18 -22 0 -44 q18 -22 0 -44`, 'none', sw, cor || '#FFFFFF')); }).join('');
  const folhas = (t, y0, q) => Array.from({ length: q }, (_, i) => {
    const x = wrap(i * 270 + t * (80 + i * 11), -240, 1320), y = y0 + i * 60 + Math.sin(t * 2.6 + i) * 40;
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(Math.sin(t * 4 + i) * 55)})`, P('M-18 0 Q0 -16 18 0 Q0 16 -18 0 Z', i % 2 ? '#E2913C' : '#8DBF5B', 4));
  }).join('');
  const borboleta = (x, y, t, i, cor) => G(`translate(${n(x + Math.sin(t * 1.2 + i) * 80)} ${n(y + Math.sin(t * 2.3 + i) * 40)}) scale(${(0.35 + Math.abs(Math.sin(t * 9 + i)) * 0.65).toFixed(2)} 1)`, E(-15, -5, 15, 18, cor, 4) + E(15, -5, 15, 18, cor, 4)) ;
  const tufo = (x, y, t, i) => P(`M${n(x - 22)} ${n(y)} Q${n(x - 18)} ${n(y - 22)} ${n(x - 24 + Math.sin(t * 2 + i) * 6)} ${n(y - 36)} Q${n(x - 4)} ${n(y - 20)} ${n(x + Math.sin(t * 2 + i + 1) * 6)} ${n(y - 46)} Q${n(x + 6)} ${n(y - 20)} ${n(x + 24 + Math.sin(t * 2 + i + 2) * 6)} ${n(y - 34)} Q${n(x + 18)} ${n(y - 16)} ${n(x + 22)} ${n(y)} Z`, '#5E9B5C', 5);

  /* ---------- rua de pedra: pés em y=1600 ---------- */
  function ruaPedra(t) {
    const H = 1380;
    let s = R(-200, -200, 1480, 1600, '#9EDBF5') + R(-200, 700, 1480, 700, '#C8ECF9');
    s += C(900, 170, 90 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [90, 320, 520], 6);
    s += G(`translate(0 ${H - CHAO})`, casa(-210, 590, 320, '#E8B4C0', '#6B4E8E', 2) + casa(120, 720, 300, '#FFF0D6', '#B5654A', 0) + casa(430, 640, 260, '#C9DDEB', '#4E7BA6', 1) + casa(700, 760, 280, '#F2C6A0', '#A8453B', 0) + casa(990, 600, 300, '#CFE0C3', '#A8453B', 1));
    s += bandeirinhas(-200, 420, 1280, 380, 120, t, 1);
    s += R(-200, H, 1480, 740, '#C7B49C', 7);
    let l = 0;
    for (let y = H + 44; y < 2120; y += 52 + l * 6, l++) {
      const w = 120 + l * 14;
      for (let x = -240 - (l % 2) * w / 2; x < 1300; x += w) s += R(x + 8, y - 24, w - 18, 36 + l * 5, h(l * 31 + Math.round(x), 2) > 0.5 ? '#B39F88' : '#D9C8B0', 4, 18 + l);
    }
    s += R(-200, H - 8, 1480, 26, '#A8937A', 6) + posteObj(35, 1470, 1) + posteObj(1050, 1470, 1) + vasinho(190, 1400, 0.7, '#FF7A8A') + vasinho(900, 1400, 0.7, '#FFD23F');
    return s + folhas(t, 1180, 5);
  }

  /* ---------- ponte: pés em y=1560 ---------- */
  function rodaGigante(cx, cy, r, t) {
    const a0 = t * 0.35, cores = ['#E5484D', '#FFD23F', '#3E8EDE', '#B86BD6', '#2FB673'];
    let s = P(`M${cx} ${cy} L${cx - r * 0.6} ${cy + r + 90} M${cx} ${cy} L${cx + r * 0.6} ${cy + r + 90}`, 'none', 20, '#5C6670');
    s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${K}" stroke-width="22"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FF8A80" stroke-width="11"/>`;
    let cab = '';
    for (let i = 0; i < 10; i++) {
      const a = a0 + i * Math.PI / 5, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      s += P(`M${cx} ${cy} L${n(x)} ${n(y)}`, 'none', 7);
      cab += giraEm(Math.sin(t * 2 + i) * 6, x, y, P(`M${n(x - 36)} ${n(y + 16)} Q${n(x)} ${n(y - 22)} ${n(x + 36)} ${n(y + 16)} V${n(y + 56)} Q${n(x)} ${n(y + 70)} ${n(x - 36)} ${n(y + 56)} Z`, cores[i % 5], 6) + R(x - 22, y + 18, 44, 20, '#FFF4DE', 4, 6));
    }
    return s + cab + C(cx, cy, 34, '#FFD23F', 7);
  }
  function ponte(t) {
    const Y = 1200;
    let s = R(-200, -200, 1480, 1500, '#8FD3F4') + R(-200, 620, 1480, 700, '#C8ECF9') + C(150, 150, 85 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [120, 640, 820], 6);
    // parque do outro lado
    s += P(`M-200 ${Y} V1030 Q60 920 300 1040 Q520 960 760 1060 Q1040 930 1280 1030 V${Y} Z`, '#9CCB9A', 6);
    s += rodaGigante(720, 880, 250, t);
    // tenda e árvores
    s += R(100, 1100, 200, 100, '#FFF4DE', 6) + P('M80 1105 L200 990 L320 1105 Z', '#E5484D', 7) + P('M200 990 V940', 'none', 6) + P(`M200 940 l${n(50 + Math.sin(t * 5) * 6)} 14 l-50 18 Z`, '#FFD23F', 4);
    s += arvore(-20, 1200, 0.55, t, 0) + arvore(390, 1200, 0.45, t, 2) + arvore(1010, 1200, 0.6, t, 4);
    // balões soltos
    for (let i = 0; i < 3; i++) { const u = wrap(t * 0.05 + i * 0.37, 0, 1), x = 100 + i * 110 + Math.sin(t + i * 2) * 25, y = 1080 - u * 520; s += P(`M${n(x)} ${n(y + 30)} q10 30 -4 60`, 'none', 4) + E(x, y, 24, 30, ['#E5484D', '#FFD23F', '#B86BD6'][i], 5); }
    // margem e rio
    s += R(-200, Y - 12, 1480, 40, '#6FB26A', 6) + R(-200, Y + 28, 1480, 920, '#3E9BD0', 7);
    for (let i = 0; i < 30; i++) { const y = Y + 70 + i * 30, x = wrap(h(i, 61) * 1480 + t * (30 + i % 4 * 12) * (i % 2 ? 1 : -1), -260, 1280); s += P(`M${n(x)} ${n(y + Math.sin(t * 2 + i) * 5)} q30 -14 60 0 t60 0`, 'none', 6, i % 3 ? '#8FD3F4' : '#FFFFFF'); }
    // tabuado em perspectiva
    const meia = y => 140 + (y - Y) * 0.56;
    s += P(`M${n(540 - meia(Y))} ${Y} H${n(540 + meia(Y))} L${n(540 + meia(2140))} 2140 H${n(540 - meia(2140))} Z`, '#C08553', 9);
    for (let y = Y + 30, j = 0; y < 2120; y += 30 + j * 7, j++) {
      s += P(`M${n(540 - meia(y))} ${n(y)} H${n(540 + meia(y))}`, 'none', 6, '#7D4A2A');
      s += C(540 - meia(y) * 0.86, y + 12, 5, '#7D4A2A') + C(540 + meia(y) * 0.86, y + 12, 5, '#7D4A2A');
    }
    // guarda-corpos
    [-1, 1].forEach(d => {
      const ys = [1205, 1260, 1350, 1480, 1670, 1940], X = y => 540 + d * (meia(y) + 14), H2 = y => 60 + (y - Y) * 0.34;
      s += P('M' + ys.map(y => `${n(X(y))} ${n(y - H2(y))}`).join(' L'), 'none', 30) + P('M' + ys.map(y => `${n(X(y))} ${n(y - H2(y))}`).join(' L'), 'none', 16, '#9A6038');
      ys.forEach(y => { const w = 12 + (y - Y) * 0.05; s += R(X(y) - w / 2, y - H2(y) - 18, w, H2(y) + 28, '#9A6038', 6, 6) + C(X(y), y - H2(y) - 24, w * 0.6, '#C08553', 6); });
    });
    // placa no pórtico
    s += R(106, 380, 34, 880, '#7D4A2A', 7, 8) + R(940, 380, 34, 880, '#7D4A2A', 7, 8);
    s += giraEm(Math.sin(t * 1.4) * 0.8, 540, 330, R(80, 300, 920, 270, '#9A6038', 10, 30) + R(104, 324, 872, 222, '#FFF4DE', 6, 20) +
      txt(540, 420, 76, K, 'S\u00D3 PASSA QUEM') + txt(540, 515, 84, '#C8363C', 'EST\u00C1 LEVE') +
      [[130, 348], [950, 348], [130, 522], [950, 522]].map(q => C(q[0], q[1], 9, '#6E7B88', 4)).join(''));
    s += bandeirinhas(120, 590, 960, 590, 40, t, 3);
    for (let i = 0; i < 3; i++) s += borboleta(250 + i * 300, 730 + i * 50, t, i * 2, ['#FFD23F', '#FF7A8A', '#FFFFFF'][i]);
    return s;
  }

  /* ---------- rio: chão y=1600 até x=560; água y=1450 ---------- */
  function rio(t) {
    const W = 1450;
    let s = R(-200, -200, 1480, 1700, '#8FD3F4') + R(-200, 700, 1480, 800, '#C8ECF9') + C(880, 260, 95 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [100, 400, 640], 6);
    s += P('M-200 1420 Q120 1050 430 1330 Q700 1000 1000 1280 Q1150 1150 1280 1200 V1460 H-200 Z', '#9CCB9A', 6);
    s += P('M-200 1420 Q200 1300 520 1400 Q900 1310 1280 1390 V1470 H-200 Z', '#7FB877', 6);
    [[-60, 0.8], [180, 0.55], [640, 0.5], [860, 0.75], [1120, 0.6]].forEach((q, i) => { s += arvore(q[0], 1420, q[1], t, i); });
    for (let i = 0; i < 2; i++) { const x = wrap(t * (60 + i * 20) + i * 700, -300, 1380), y = 760 + i * 130, a = Math.sin(t * 8 + i) * 16; s += P(`M${n(x - 32)} ${n(y - a)} Q${n(x - 13)} ${y - 20} ${n(x)} ${y} Q${n(x + 13)} ${y - 20} ${n(x + 32)} ${n(y - a)}`, 'none', 6); }
    // água
    let onda = `M-200 ${W}`;
    for (let x = -200; x < 1280; x += 74) onda += ` q37 ${n(Math.sin(t * 2.5 + x * 0.04) * 12)} 74 0`;
    s += P(onda + ' V2140 H-200 Z', '#3E9BD0', 7) + R(-200, 1640, 1480, 500, '#358AC0');
    for (let i = 0; i < 26; i++) { const y = W + 40 + h(i, 62) * 600, x = wrap(h(i, 63) * 1480 + t * (35 + i % 4 * 14), -260, 1280); s += P(`M${n(x)} ${n(y + Math.sin(t * 2 + i) * 5)} q26 -12 52 0 t52 0`, 'none', 6, i % 3 ? '#8FD3F4' : '#FFFFFF'); }
    // patinho
    const px = 900 + Math.sin(t * 0.5) * 90, py = 1480 + Math.sin(t * 3) * 5;
    s += G(`translate(${n(px)} ${n(py)})`, P('M-55 -10 Q-40 30 20 25 Q60 15 58 -28 L30 -12 Q0 -28 -55 -10 Z', '#FFD23F', 6) + C(-38, -34, 27, '#FFD23F', 6) + P('M-62 -36 l-28 8 l28 10 Z', '#E2913C', 5) + C(-44, -40, 5, K));
    // margem de cá
    s += P('M-200 1600 H560 Q600 1620 590 1700 Q640 1900 610 2140 H-200 Z', '#B98A5C', 8) + P('M-200 1600 H560 Q610 1615 586 1660 Q300 1690 -200 1655 Z', '#7FC46F', 7);
    for (let i = 0; i < 5; i++) s += tufo(20 + i * 125, 1604, t, i);
    for (let i = 0; i < 9; i++) s += E(-130 + h(i, 64) * 650, 1720 + h(i, 65) * 340, 22 + h(i, 66) * 20, 14, '#A0764D', 5);
    // juncos
    [600, 632, 668].forEach((x, i) => { const b = Math.sin(t * 1.8 + i) * 14; s += P(`M${x} 1690 Q${x} 1610 ${n(x + b)} ${1540 + i * 14}`, 'none', 9, '#3F6B45') + G(`translate(${n(x + b)} ${1540 + i * 14})`, E(0, 0, 11, 30, '#8A4B3A', 5)); });
    return s + borboleta(180, 1180, t, 1, '#FFD23F') + borboleta(720, 960, t, 4, '#FF7A8A');
  }

  /* ---------- moita: (x,y) = base; s=1 tem cerca de 360 x 250 ---------- */
  function moita(x, y, s, t) {
    s = s == null ? 1 : s; t = t || 0;
    const b = Math.sin(t * 1.8) * 6;
    let o = E(0, 0, 190, 22, 'rgba(35,22,16,0.25)');
    const bolas = [[-120, -65, 75], [120, -70, 78], [-60, -140, 88], [65, -145, 90], [0, -80, 105]];
    o += bolas.map((q, i) => C(q[0] + (i === 2 || i === 3 ? b : 0), q[1], q[2], '#4F8A50', 14)).join('') + bolas.map((q, i) => C(q[0] + (i === 2 || i === 3 ? b : 0), q[1], q[2], i < 4 ? '#5E9B5C' : '#66A862')).join('');
    o += R(-150, -55, 300, 55, '#5E9B5C') + P('M-175 -2 H175', 'none', 9);
    for (let i = 0; i < 14; i++) o += G(`translate(${n(-140 + h(i, 71) * 280 + b * 0.5)} ${n(-185 + h(i, 72) * 150)}) rotate(${n(h(i, 73) * 180 + Math.sin(t * 3 + i) * 12)})`, P('M-18 0 Q0 -14 18 0 Q0 14 -18 0 Z', '#7FC46F', 3));
    o += [[-95, -90], [40, -175], [105, -60]].map(q => C(q[0] + b * 0.5, q[1], 12, '#E5484D', 4)).join('');
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* ---------- quintal: chão y=1600 ---------- */
  function quintal(t) {
    const H = 1430;
    let s = R(-200, -200, 1480, 1700, '#9EDBF5') + R(-200, 500, 1480, 500, '#C8ECF9') + C(170, 180, 90 + Math.sin(t * 1.5) * 4, '#FFE27A', 6) + nuvens(t, [120, 340], 6);
    s += arvore(900, 900, 1.15, t, 1) + arvore(120, 940, 0.8, t, 3);
    // cerca em canto
    for (let x = -210; x < 1280; x += 104) {
      const y = 780 + h(Math.round(x), 74) * 30;
      s += P(`M${x} ${H} V${n(y + 40)} L${x + 50} ${n(y)} L${x + 100} ${n(y + 40)} V${H} Z`, h(Math.round(x), 75) > 0.5 ? '#C99A68' : '#B98A5C', 7) + C(x + 50, 940, 7, '#5C6670', 3) + C(x + 50, 1300, 7, '#5C6670', 3);
    }
    s += R(-200, 920, 1480, 38, '#9A6038', 6) + R(-200, 1280, 1480, 38, '#9A6038', 6);
    // varal
    s += P('M-200 590 Q540 700 1280 580', 'none', 6);
    [[170, '#E5484D', 0], [430, '#FFF4DE', 1], [690, '#3E8EDE', 2]].forEach(q => {
      const x = q[0], y = 640 + (q[2] === 1 ? 8 : -4), b = Math.sin(t * 2.2 + q[2]) * 22;
      s += P(`M${x} ${y} H${x + 150} Q${n(x + 150 + b * 0.5)} ${y + 90} ${n(x + 140 + b)} ${y + 180} Q${n(x + 75 + b)} ${y + 160} ${n(x + 10 + b)} ${y + 180} Q${n(x + b * 0.5)} ${y + 90} ${x} ${y} Z`, q[1], 7) + R(x + 12, y - 14, 16, 30, '#FFD23F', 4, 4) + R(x + 122, y - 14, 16, 30, '#FFD23F', 4, 4);
    });
    // chão de terra e grama
    s += R(-200, H, 1480, 710, '#C9A06E', 7) + R(-200, H - 10, 1480, 34, '#7FC46F', 6);
    for (let i = 0; i < 12; i++) s += E(-150 + h(i, 76) * 1380, 1650 + h(i, 77) * 420, 24 + h(i, 78) * 26, 13, '#B0875A', 5);
    for (let i = 0; i < 9; i++) s += tufo(-140 + i * 165, H + 12, t, i);
    // barril
    s += E(170, 1600, 150, 24, 'rgba(35,22,16,0.25)') + P('M60 1270 Q10 1430 60 1595 H280 Q330 1430 280 1270 Z', '#B5703D', 9) + P('M115 1275 Q95 1430 115 1592 M225 1275 Q245 1430 225 1592', 'none', 6, '#7D4A2A') +
      P('M44 1330 Q170 1352 296 1330 M44 1535 Q170 1557 296 1535', 'none', 26) + P('M44 1330 Q170 1352 296 1330 M44 1535 Q170 1557 296 1535', 'none', 13, '#8A96A3') + E(170, 1270, 110, 24, '#5DB7EE', 9);
    const gt = wrap(t * 0.7, 0, 1);
    s += `<ellipse cx="170" cy="1270" rx="${n(15 + gt * 80)}" ry="${n(3 + gt * 15)}" fill="none" stroke="#FFFFFF" stroke-width="5" opacity="${(1 - gt).toFixed(2)}"/>`;
    s += moita(870, 1600, 1, t);
    // passarinho na cerca
    const pul = Math.abs(Math.sin(t * 3)) * (wrap(t, 0, 4) < 2 ? 26 : 0);
    s += G(`translate(520 ${n(775 - pul)})`, P('M30 -20 L75 -42 L55 -8 Z', '#2C6B8C', 5) + E(8, -24, 38, 30, '#3E9BD0', 6) + C(-22, -48, 23, '#3E9BD0', 6) + P('M-42 -50 l-24 8 l24 8 Z', '#FFD23F', 4) + C(-27, -53, 5, K) + P('M0 6 v12 M22 4 v12', 'none', 5));
    return s + borboleta(660, 1120, t, 2, '#FFD23F') + folhas(t, 500, 4);
  }

  /* ---------- janela da Neide: vão x 220..860, y 520..1300 ---------- */
  function fachadaBaixa() {
    let s = R(-200, 1300, 1480, 840, '#C7A6DC');
    for (let x = -170; x < 1280; x += 150) for (let y = 1420; y < 1700; y += 130) { const xx = x + ((y - 1420) / 130 % 2) * 75; if (xx < 180 || xx > 900 || y > 1440) s += C(xx, y, 13, '#DCC3EC') + C(xx, y, 5, '#FFE27A'); }
    s += P('M-200 1300 H1280', 'none', 7) + R(-200, 1760, 1480, 380, '#B89A7C', 7) + R(-200, 1745, 1480, 30, '#9A7C62', 6);
    for (let i = 0; i < 9; i++) s += C(-160 + i * 175, 1765, 72 + h(i, 81) * 28, i % 2 ? '#6FB26A' : '#5E9B5C', 7) + C(-160 + i * 175, 1740, 14, i % 2 ? '#FF7A8A' : '#FFD23F', 4);
    return s;
  }
  function parapeito() {
    return fachadaBaixa() + R(190, 1300, 700, 48, '#FFF4DE', 8, 10) + R(222, 1348, 636, 28, '#D8B98C', 7, 8) + P('M260 1376 v48 l48 -48 Z M820 1376 v48 l-48 -48 Z', '#9A6038', 6);
  }
  function janelaNeide(t) {
    let s = R(-200, -200, 1480, 2340, '#C7A6DC');
    for (let x = -170, i = 0; x < 1280; x += 150, i++) for (let y = 300; y < 1300; y += 190) { const yy = y + (i % 2) * 95; s += C(x, yy, 13, '#DCC3EC') + C(x, yy, 5, '#FFE27A'); }
    // beiral
    s += R(-200, -200, 1480, 360, '#8E5BA8', 8);
    for (let x = -200; x < 1280; x += 110) s += P(`M${x} 160 q55 70 110 0`, '#8E5BA8', 7);
    // interior quente
    s += R(220, 520, 640, 780, '#FFD9A0');
    for (let x = 250; x < 860; x += 90) s += R(x, 520, 34, 780, '#FFCF8C');
    s += R(260, 760, 190, 20, '#9A6038', 6, 4) + [0, 1, 2].map(i => R(272 + i * 60, 710, 44, 50, ['#E5484D', '#3E8EDE', '#2FB673'][i], 5, 10)).join('');
    s += R(640, 660, 170, 200, '#C9914A', 8, 8) + R(658, 678, 134, 164, '#CDEAF5', 5) + C(725, 735, 30, '#F2B891', 5) + P('M678 840 Q725 750 772 840 Z', '#6B4E8E', 5);
    const a = Math.sin(t * 1.4) * 6;
    s += `<circle cx="540" cy="710" r="${n(150 + Math.sin(t * 3) * 6)}" fill="#FFF3B0" opacity="0.55"/>` + giraEm(a, 540, 520, P('M540 520 V640', 'none', 7) + P('M470 715 Q475 640 540 640 Q605 640 610 715 Z', '#E5484D', 7) + E(540, 716, 50, 13, '#FFF8DC', 5));
    // moldura e folhas abertas
    s += `<rect x="220" y="520" width="640" height="780" fill="none" stroke="${K}" stroke-width="34"/><rect x="220" y="520" width="640" height="780" fill="none" stroke="#FFF4DE" stroke-width="20"/>`;
    [[220, -1], [860, 1]].forEach(q => {
      const x = q[0], d = q[1], X = v => x + d * v;
      s += P(`M${X(14)} 525 L${X(150)} 485 V1270 L${X(14)} 1295 Z`, '#6FA374', 8);
      for (let y = 580; y < 1240; y += 55) s += P(`M${X(36)} ${y} L${X(128)} ${y - 12}`, 'none', 8, '#54855A');
    });
    const b = Math.sin(t * 1.7) * 18;
    s += P(`M236 534 H370 Q340 760 ${n(270 + b)} 900 Q300 1100 ${n(285 + b)} 1290 H236 Z`, '#FFF4DE', 7) + P(`M844 534 H710 Q740 760 ${n(810 + b)} 900 Q780 1100 ${n(795 + b)} 1290 H844 Z`, '#FFF4DE', 7);
    for (let i = 0; i < 12; i++) { const x = i % 2 ? 815 : 265; s += C(x + h(i, 82) * 20 - 10, 570 + Math.floor(i / 2) * 55, 9, '#FF9EB0', 3); }
    s += P('M236 545 H844', 'none', 16, '#7D4A2A') + R(190, 440, 700, 56, '#FFF4DE', 8, 12);
    // lampião e trepadeira
    s += posteObj(1150, 2000, 0.9);
    s += P(`M60 1320 C-20 1050 160 900 40 650 C0 540 80 430 150 400`, 'none', 12, '#3F6B45');
    for (let i = 0; i < 13; i++) { const u = i / 12, x = 60 + Math.sin(u * 9) * 55, y = 1280 - u * 880; s += giraEm(Math.sin(t * 2 + i) * 14, x, y, E(x, y, 30, 17, '#5E9B5C', 5)) + (i % 3 === 0 ? C(x + 20, y - 18, 15, '#FF7A8A', 4) + C(x + 20, y - 18, 5, '#FFD23F') : ''); }
    return s + parapeito() + borboleta(930, 420, t, 3, '#FFD23F') + folhas(t, 200, 3);
  }

  /* ---------- duas xícaras: base na linha y ---------- */
  function xicaras(x, y, s, t, fria) {
    s = s == null ? 1 : s; t = t || 0;
    let o = '';
    [-1, 1].forEach(l => {
      const cx = l * 100, asa = `M${cx + l * 46} -76 q${l * 46} 2 ${l * 36} 30 q${-l * 10} 24 ${-l * 44} 20`;
      o += E(cx, -8, 82, 16, '#FFF4DE', 7) + P(asa, 'none', 24) + P(asa, 'none', 11, '#FFFFFF') +
        P(`M${cx - 58} -96 H${cx + 58} Q${cx + 56} -14 ${cx + 22} -12 H${cx - 22} Q${cx - 56} -14 ${cx - 58} -96 Z`, '#FFFFFF', 8) +
        P(`M${cx - 50} -58 Q${cx} -46 ${cx + 50} -58`, 'none', 12, l < 0 ? '#E5484D' : '#8E5BA8') + E(cx, -96, 58, 15, '#FFFFFF', 8) + E(cx, -95, 44, 9, l < 0 || !fria ? '#7A4A32' : '#5F4A42');
      if (l < 0 && !fria) o += vapor(cx, -122, t, 110, 9);
    });
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* ---------- cozinha da Neide: chão y=1750; chaleira em (190,1030) ---------- */
  function cozinha(t) {
    const H = 1480;
    let s = R(-200, -200, 1480, H + 200, '#FFDDA6');
    for (let x = -200; x < 1280; x += 130) s += R(x, -200, 60, 1200, '#FFD394');
    s += R(-200, 880, 1480, 600, '#F7EBD5', 7);
    for (let x = -200; x < 1280; x += 110) s += P(`M${x} 880 V${H}`, 'none', 4, '#D9B98F');
    for (let y = 990; y < H; y += 110) s += P(`M-200 ${y} H1280`, 'none', 4, '#D9B98F');
    // janela
    s += R(370, 330, 340, 380, '#8FD3F4', 10) + nuvem(540 + Math.sin(t * 0.3) * 70, 450, 0.5, 5) + P('M375 660 Q460 570 540 650 Q620 580 705 640 V705 H375 Z', '#8DBF8B', 6) + P('M540 330 V710 M370 520 H710', 'none', 10) + R(345, 705, 390, 30, '#FFF4DE', 7, 8);
    const b = Math.sin(t * 1.6) * 14;
    s += P(`M320 300 H430 Q420 460 ${n(340 + b)} 640 L320 630 Z`, '#E5484D', 7) + P(`M760 300 H650 Q660 460 ${n(740 + b)} 640 L760 630 Z`, '#E5484D', 7) + R(300, 285, 480, 28, '#7D4A2A', 6, 14);
    // relógio de pêndulo
    s += giraEm(Math.sin(t * 3.14) * 15, 150, 470, P('M150 470 V590', 'none', 7) + C(150, 600, 24, '#FFD23F', 6)) + C(150, 410, 82, '#7D4A2A', 8) + C(150, 410, 60, '#FFF8E8', 5) + P('M150 410 V370 M150 410 H182', 'none', 8);
    // prateleira com xícaras
    s += R(790, 560, 450, 28, '#9A6038', 7, 6) + R(790, 360, 450, 28, '#9A6038', 7, 6);
    for (let i = 0; i < 4; i++) s += R(815 + i * 105, 505, 68, 55, ['#3E8EDE', '#FFF4DE', '#E5484D', '#2FB673'][i], 6, 14) + R(820 + i * 105, 285, 60, 75, ['#E2B23C', '#B86BD6', '#FFF4DE', '#3E8EDE'][i], 6, 12) + R(826 + i * 105, 268, 48, 22, '#C08553', 5, 6);
    // lâmpada
    s += giraEm(Math.sin(t * 1.3) * 3, 540, -200, P('M540 -200 V120', 'none', 9) + P('M440 220 Q450 120 540 120 Q630 120 640 220 Z', '#2FB673', 8) + E(540, 222, 80, 20, '#FFF3B0', 6));
    // fogão com chaleira
    s += R(-60, 1180, 420, 320, '#E5484D', 9, 20) + R(-80, 1150, 460, 44, '#5C6670', 8, 10) + R(-10, 1260, 300, 180, '#C8363C', 7, 20) + R(40, 1300, 200, 90, '#3A1D16', 6, 12) + [0, 1, 2].map(i => C(40 + i * 100, 1220, 16, '#FFF4DE', 5)).join('');
    for (let i = 0; i < 5; i++) { const x = 130 + i * 30, a = 1112 - Math.abs(Math.sin(t * 11 + i * 2)) * 14; s += P(`M${x - 14} 1150 Q${x - 12} ${n(a + 12)} ${x} ${n(a)} Q${x + 14} ${n(a + 14)} ${x + 14} 1150 Z`, '#FF9A2E', 4) + P(`M${x - 6} 1148 Q${x} ${n(a + 14)} ${x + 7} 1148 Z`, '#FFE066'); }
    const tr = Math.sin(t * 22) * 2;
    s += G(`translate(${n(190 + tr)} 1040)`, P('M-60 -55 Q0 -140 60 -55', 'none', 22) + P('M62 20 Q105 10 118 -48 L140 -42 Q135 40 70 60 Z', '#5DB7EE', 8) + P('M-75 76 Q-105 -60 0 -62 Q105 -60 75 76 Z', '#5DB7EE', 9) + R(-48, -78, 96, 22, '#3E8EDE', 7, 10) + C(0, -86, 13, '#FFD23F', 5) + P('M-48 40 Q-58 -20 -20 -38', 'none', 10, '#FFFFFF'));
    s += vapor(332, 975, t * 1.6, 140, 12);
    // armário e vaso à direita
    s += R(840, 1180, 440, 320, '#6FA374', 9, 14) + R(820, 1150, 480, 40, '#C08553', 8, 10) + R(875, 1230, 150, 220, '#5E8F68', 6, 10) + R(1060, 1230, 150, 220, '#5E8F68', 6, 10) + C(1000, 1340, 11, '#FFD23F', 4) + C(1085, 1340, 11, '#FFD23F', 4) + vasinho(1000, 1135, 0.8, '#FF7A8A');
    // piso xadrez
    s += R(-200, H, 1480, 660, '#F2DDBB', 7);
    for (let y = H, alt = 60, j = 0; y < 2120; y += alt, alt += 20, j++) {
      const X = (i, yy) => n(540 + i * 150 * (1 + (yy - H) / 500));
      for (let i = -8; i < 8; i++) if ((i + j) & 1) s += P(`M${X(i, y)} ${y} H${X(i + 1, y)} L${X(i + 1, y + alt)} ${y + alt} H${X(i, y + alt)} Z`, '#D9776A');
    }
    return s + R(-200, H - 10, 1480, 24, '#9A6038', 6);
  }

  /* ---------- mesa por cima dos personagens: tampo y=1380 ---------- */
  function mesaCozinha() {
    let s = E(540, 1750, 480, 30, 'rgba(35,22,16,0.22)') + R(150, 1420, 46, 330, '#7D4A2A', 8, 10) + R(884, 1420, 46, 330, '#7D4A2A', 8, 10);
    s += R(80, 1380, 920, 46, '#C08553', 9, 14);
    // toalha
    let d = 'M110 1386 H970 V1455';
    for (let x = 970; x > 110; x -= 86) d += ` q-43 44 -86 0`;
    s += P(d + ' Z', '#FFF4DE', 8) + P('M114 1436 H966', 'none', 12, '#E5484D');
    for (let x = 153; x < 970; x += 86) s += C(x, 1406, 7, '#E5484D');
    return s;
  }

  /* ---------- pedra: (x,y) = centro ---------- */
  function pedra(x, y, r, giro) {
    if (!(r > 0.5)) return '';
    const pts = [[-1, 0.06], [-0.82, -0.55], [-0.3, -0.94], [0.38, -0.9], [0.86, -0.48], [1, 0.16], [0.7, 0.74], [0.05, 0.93], [-0.66, 0.74]];
    const sw = Math.min(9, Math.max(2, r * 0.1)), M = l => 'M' + l.map(p => `${n(p[0] * r)} ${n(p[1] * r)}`).join(' L') + ' Z';
    let o = P(M(pts), '#8E949C', sw);
    o += P(M([[-0.8, -0.46], [-0.3, -0.84], [0.34, -0.8], [0.06, -0.42], [-0.44, -0.3]]), '#B7BDC4') + P(M([[0.9, 0.16], [0.64, 0.68], [0.05, 0.84], [-0.56, 0.68], [0.2, 0.5]]), '#6F757E');
    for (let i = 0; i < 12; i++) { const a = h(i, 91) * 6.28, d = h(i, 92) * 0.68; o += C(Math.cos(a) * d * r, Math.sin(a) * d * r, r * (0.025 + h(i, 93) * 0.05), i % 3 ? '#6F757E' : '#C9CED4'); }
    o += P(`M${n(r * 0.86)} ${n(-r * 0.46)} L${n(r * 0.44)} ${n(-r * 0.2)} L${n(r * 0.5)} ${n(r * 0.14)} L${n(r * 0.24)} ${n(r * 0.3)}`, 'none', sw * 0.65) + P(M(pts), 'none', sw);
    return G(`translate(${n(x)} ${n(y)}) rotate(${n(giro || 0)})`, o);
  }

  /* ---------- rachaduras no chão ---------- */
  function rachadura(x, y, w, p) {
    p = lim(p);
    if (p <= 0) return '';
    const W = (w || 400) / 2;
    let s = E(0, 0, W * 0.28 * p, W * 0.07 * p, '#3A1D16', 5);
    [[-1, 0.02], [1, -0.03], [-0.72, 0.28], [0.68, 0.3], [-0.6, -0.2], [0.64, -0.22], [-0.14, 0.42], [0.2, -0.3]].forEach((d, i) => {
      const L = [[0, 0]];
      for (let k = 1; k <= 5; k++) { const u = k / 5; L.push([d[0] * W * u + (h(i * 7 + k, 94) - 0.5) * W * 0.14, d[1] * W * u + (h(i * 7 + k, 95) - 0.5) * W * 0.1]); }
      const q = lim(p * 1.25 - (i % 3) * 0.1) * 5, pts = [L[0]];
      for (let k = 1; k <= 5 && k - 1 < q; k++) { const u = Math.min(1, q - k + 1); pts.push([L[k - 1][0] + (L[k][0] - L[k - 1][0]) * u, L[k - 1][1] + (L[k][1] - L[k - 1][1]) * u]); }
      if (pts.length > 1) {
        s += P('M' + pts.map(a => `${n(a[0])} ${n(a[1])}`).join(' L'), 'none', 9) + P(`M${n(pts[0][0])} ${n(pts[0][1])} L${n(pts[1][0])} ${n(pts[1][1])}`, 'none', 16);
        if (q > 3.2 && i < 6) s += P(`M${n(L[3][0])} ${n(L[3][1])} l${n(d[0] * W * 0.06 - d[1] * W * 0.2)} ${n(W * (i % 2 ? 0.09 : -0.09) * lim(q - 3.2))}`, 'none', 7);
      }
    });
    return G(`translate(${n(x)} ${n(y)})`, s);
  }

  /* ---------- mala cheia de pedras: (x,y) = base; lado: 1 alça à direita, -1 à esquerda ---------- */
  function mala(x, y, s, t, lado) {
    s = s == null ? 1 : s; t = t || 0;
    const pulo = -Math.abs(Math.sin(t * 9)) * 5;
    let o = E(0, 0, 185, 20, 'rgba(35,22,16,0.25)');
    // poeira atrás
    for (let i = 0; i < 4; i++) { const u = wrap(t * 1.6 + i * 0.25, 0, 1); o += op((1 - u) * 0.8, C(-170 - u * 120, -14 - u * 40, 12 + u * 26, '#E8DCC8', 4)); }
    let c = P('M-150 -130 L-172 -300 Q-170 -322 -145 -322 H145 Q170 -322 172 -300 L150 -130 Z', '#7D4A2A', 9) + P('M-132 -145 L-148 -296 H148 L132 -145 Z', '#E9C9A0', 6);
    [[-92, -150, 58, 10], [20, -172, 70, -15], [105, -148, 52, 30], [-35, -132, 55, 60], [65, -125, 50, -40], [-112, -118, 40, 80]].forEach((q, i) => { c += pedra(q[0], q[1] + Math.sin(t * 9 + i * 1.7) * 3, q[2], q[3]); });
    c += R(-160, -130, 320, 124, '#A8623A', 9, 24) + P('M-150 -100 H150', 'none', 7, '#7D4A2A') + R(-105, -132, 30, 128, '#C08553', 6, 4) + R(75, -132, 30, 128, '#C08553', 6, 4) + R(-22, -108, 44, 34, '#FFD23F', 6, 6);
    c += [[-148, -24], [148, -24], [-148, -112], [148, -112]].map(q => C(q[0], q[1], 10, '#FFD23F', 4)).join('');
    c += P('M158 -80 Q215 -110 225 -240', 'none', 26) + P('M158 -80 Q215 -110 225 -240', 'none', 12, '#C08553') + R(195, -266, 60, 30, '#7D4A2A', 7, 14);
    o += G(`translate(0 ${n(pulo)}) rotate(${n(Math.sin(t * 9) * 1.2)})`, c);
    return G(`translate(${n(x)} ${n(y)}) scale(${lado === -1 ? -s : s} ${s})`, o);
  }

  /* ---------- cachorro sentado olhando à esquerda: boca em (x-90s, y-190s) ---------- */
  function cachorro(x, y, s, t) {
    s = s == null ? 1 : s; t = t || 0;
    const F = '#D9933F', E2 = '#8A5A38', CL = '#FFF0D6', a = Math.sin(t * 11) * 28;
    let o = E(15, 0, 140, 18, 'rgba(35,22,16,0.25)');
    o += giraEm(a, 95, -45, P('M90 -45 Q170 -55 165 -140', 'none', 46) + P('M90 -45 Q170 -55 165 -140', 'none', 29, F) + C(165, -140, 12, CL));
    o += P('M-50 -175 Q-95 -100 -75 -10 H100 Q135 -90 40 -150 L15 -200 Z', F, 9) + P('M-48 -160 Q-80 -105 -58 -50 Q-20 -90 -12 -155 Z', CL);
    o += E(65, -45, 62, 48, F, 9) + E(30, -14, 48, 18, CL, 8) + R(-72, -95, 34, 92, F, 8, 16) + R(-30, -95, 34, 92, F, 8, 16) + E(-62, -10, 27, 14, CL, 7) + E(-20, -10, 27, 14, CL, 7);
    o += R(-62, -182, 88, 24, '#E5484D', 6, 10) + C(-34, -152, 14, '#FFD23F', 5);
    const cab = C(-28, -232, 72, F, 9) + P('M-60 -232 Q-125 -240 -130 -205 Q-122 -180 -60 -186 Z', CL, 8) + E(-127, -222, 19, 15, K) +
      P('M-118 -196 Q-90 -182 -62 -196', 'none', 6) + (wrap(t + 1.3, 0, 2.8) < 0.12 ? P('M-75 -256 q14 12 30 0', 'none', 8) : E(-58, -256, 17, 20, '#FFFFFF', 6) + E(-62, -254, 9, 12, K) + C(-59, -260, 4, '#FFFFFF')) +
      giraEm(Math.sin(t * 3) * 7, 0, -285, P('M-5 -295 Q70 -300 62 -190 Q55 -160 30 -180 Q-5 -225 -5 -295 Z', E2, 9));
    o += giraEm(Math.sin(t * 2.2) * 3, -20, -190, cab);
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* ---------- torrão de açúcar: (x,y) = centro; s=1 tem cerca de 130 px ---------- */
  function torrao(x, y, s, t) {
    s = s == null ? 1 : s; t = t || 0;
    let o = `<circle r="${n(105 + Math.sin(t * 5) * 8)}" fill="#FFF3B0" opacity="0.5"/>` + `<circle r="${n(80)}" fill="#FFF8DC" opacity="0.6"/>`;
    o += P('M-62 -28 L-12 -62 L62 -34 L14 2 Z', '#FFFFFF', 7) + P('M-62 -28 L14 2 V64 L-62 30 Z', '#F4F1E8', 7) + P('M14 2 L62 -34 V30 L14 64 Z', '#DDE3EC', 7);
    for (let i = 0; i < 14; i++) o += R(-52 + h(i, 96) * 100, -36 + h(i, 97) * 76, 7, 7, i % 2 ? '#FFFFFF' : '#C4CDDA', 0, 2);
    [[-85, -55, 26], [88, -20, 20], [40, -88, 16], [-70, 62, 14], [78, 66, 22]].forEach((q, i) => { o += estrela(q[0], q[1], q[2] * (0.35 + Math.abs(Math.sin(t * 4 + i * 1.3)))); });
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  /* ---------- v2: venezianas da janela_neide: p 0 aberta (nada), 1 fechada ---------- */
  function venezianas(p, t) {
    p = lim(p); t = t || 0;
    if (p <= 0) return '';
    let s = '';
    // tapa as folhas abertas do fundo
    [[220, -1], [860, 1]].forEach(q => {
      const x = q[0], d = q[1], X = v => x + d * v;
      s += P(`M${X(18)} 518 L${X(157)} 477 V1276 L${X(18)} 1298 Z`, '#C7A6DC');
      for (let i = 0, xx = -170; xx < 1280; xx += 150, i++) for (let y = 300; y < 1300; y += 190) {
        const yy = y + (i % 2) * 95, dist = (xx - x) * d;
        if (dist > 30 && dist < 145 && yy > 500 && yy < 1270) s += C(xx, yy, 13, '#DCC3EC') + C(xx, yy, 5, '#FFE27A');
      }
    });
    s += P('M60 1298 C-20 1050 160 900 40 650 C0 540 80 430 150 400', 'none', 12, '#3F6B45');
    for (let i = 0; i < 13; i++) { const u = i / 12, x = 60 + Math.sin(u * 9) * 55, y = 1280 - u * 880; s += giraEm(Math.sin(t * 2 + i) * 14, x, y, E(x, y, 30, 17, '#5E9B5C', 5)) + (i % 3 === 0 ? C(x + 20, y - 18, 15, '#FF7A8A', 4) + C(x + 20, y - 18, 5, '#FFD23F') : ''); }
    // folhas girando na dobradiça
    const w = p < 0.2 ? -136 * (1 - p / 0.2) : 320 * (p - 0.2) / 0.8, prof = Math.sin(Math.PI * p) * 55;
    [[220, 1], [860, -1]].forEach(q => {
      const x = q[0], d = q[1], xf = x + d * w, Y = (u, y0, y1) => n(y0 + (y1 - y0) * u);
      s += P(`M${x} 522 L${n(xf)} ${n(522 - prof)} V${n(1298 + prof * 0.4)} L${x} 1298 Z`, '#6FA374', 9);
      for (let y = 580; y < 1260; y += 55) {
        const k = (y - 910) / 388;
        s += P(`M${n(x + d * w * 0.12)} ${Y(0.12, y, y + k * prof * 0.6)} L${n(x + d * w * 0.88)} ${Y(0.88, y, y + k * prof * 0.6)}`, 'none', 9, '#54855A');
      }
      if (Math.abs(w) > 60) s += C(x + d * w * 0.9, 910, 14, '#FFD23F', 5) + R(x + d * w * 0.04 - 8, 600, 16, 60, '#5C6670', 4, 4) + R(x + d * w * 0.04 - 8, 1160, 16, 60, '#5C6670', 4, 4);
    });
    return s;
  }

  /* ---------- v2: rua afundando: (x,y) = centro, w = largura final ---------- */
  function cratera(x, y, w, p) {
    p = lim(p);
    if (p <= 0) return '';
    const W = (w || 800) / 2 * (0.25 + 0.75 * suave(p)), H = W * 0.36, q = 18;
    const borda = Array.from({ length: q }, (_, i) => { const a = i / q * Math.PI * 2, r = (i % 2 ? 0.86 : 1.06) + (h(i, 101) - 0.5) * 0.16; return [Math.cos(a) * W * r, Math.sin(a) * H * r]; });
    const M = (l, k, dy) => 'M' + l.map(a => `${n(a[0] * k)} ${n(a[1] * k + (dy || 0))}`).join(' L') + ' Z';
    let s = rachadura(x, y, W * 3.1, lim(p * 1.6));
    let o = P(M(borda, 1), '#8A5A38', 10) + P(M(borda, 0.84, H * 0.12), '#5A3523') + P(M(borda, 0.64, H * 0.24), '#3A1D16') + P(M(borda, 0.4, H * 0.34), '#1C0E0A');
    // placas de calçamento quebradas e levantadas na borda
    for (let i = 0; i < q; i += 2) {
      const a = borda[i], b = borda[(i + 1) % q], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, k = 1 + 0.3 * h(i, 102), l = W * 0.15;
      const ang = (mx > 0 ? -1 : 1) * (8 + h(i, 103) * 22) * p;
      o += G(`translate(${n(mx * 1.04)} ${n(my * 1.04)}) rotate(${n(ang)})`, P(`M${n(-l * k)} ${n(l * 0.12)} L${n(-l * 0.55)} ${n(-l * 0.32)} L${n(l * 0.35)} ${n(-l * 0.42)} L${n(l * k)} ${n(-l * 0.05)} L${n(l * 0.4)} ${n(l * 0.3)} Z`, i % 4 ? '#D9C8B0' : '#B39F88', 7) +
        P(`M${n(-l * k)} ${n(l * 0.12)} L${n(l * 0.4)} ${n(l * 0.3)} L${n(l * k)} ${n(-l * 0.05)} v${n(l * 0.22)} L${n(l * 0.4)} ${n(l * 0.55)} L${n(-l * k)} ${n(l * 0.36)} Z`, '#8E7B66', 6));
    }
    // cacos caindo e poeira
    for (let i = 0; i < 9; i++) {
      const u = wrap(p * 2.5 + h(i, 104), 0, 1), px = (h(i, 105) - 0.5) * W * 1.3;
      o += op(1 - u, pedra(px, -H * 0.5 + u * H * 1.1, W * (0.025 + h(i, 106) * 0.035), u * 360));
    }
    for (let i = 0; i < 6; i++) { const u = wrap(p * 3 + i / 6, 0, 1), d = i % 2 ? 1 : -1; o += op((1 - u) * 0.7 * lim(p * 4), C(d * W * (0.75 + h(i, 107) * 0.4), -u * H * 0.8 + (i - 3) * H * 0.18, W * (0.04 + u * 0.08), '#E8DCC8', 4)); }
    return s + G(`translate(${n(x)} ${n(y)})`, o);
  }

  /* ---------- v2: botões SIM / NÃO: (x,y) = centro; largura total 760*s, altura 220*s ---------- */
  function placaSimNao(x, y, s, t) {
    s = s == null ? 1 : s; t = t || 0;
    const botao = (cx, cor, escura, rotulo, fase) => {
      const k = Math.max(0, Math.sin(t * 5 + fase)), pop = 1 + k * 0.07;
      return G(`translate(${cx} 0) rotate(${n(Math.sin(t * 2.5 + fase) * 2)}) scale(${pop.toFixed(3)})`,
        R(-170, -88, 340, 200, escura, 9, 60) + R(-170, -110, 340, 192, cor, 9, 60) + R(-138, -90, 276, 30, 'rgba(255,255,255,0.35)', 0, 15) +
        `<text x="0" y="34" font-family="Arial Black, Poppins, sans-serif" font-size="128" font-weight="900" text-anchor="middle" fill="#FFFFFF" stroke="${K}" stroke-width="16" paint-order="stroke">${rotulo}</text>`);
    };
    const o = botao(-205, '#2FB673', '#1F7F50', 'SIM', 0) + botao(205, '#E5484D', '#A32F34', 'N\u00C3O', Math.PI) +
      estrela(-395, -105, 16 + Math.abs(Math.sin(t * 4)) * 18, '#FFE27A') + estrela(395, 85, 14 + Math.abs(Math.sin(t * 4 + 2)) * 18, '#FFE27A');
    return G(`translate(${n(x)} ${n(y)}) scale(${s})`, o);
  }

  const FUNDOS = { praca, padaria, ceu, sala, close_quente: closeQuente, close_tenso: closeTenso,
    escola, rua, telhados, rua_cima: ruaCima, mesa, janela: janelaGrande, chao_close: chaoClose,
    rua_pedra: ruaPedra, ponte, rio, quintal, janela_neide: janelaNeide, cozinha };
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

  window.Cen = { fundo, balao, vaso, gatoRiscado, bota, vasoColado, gato, rabo, poste: posteObj,
    pedra, rachadura, mala, parapeito, xicaras, mesa: mesaCozinha, cachorro, torrao, moita,
    venezianas, cratera, placaSimNao };
})();
