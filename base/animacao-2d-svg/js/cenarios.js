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

  const FUNDOS = { praca, padaria, ceu, sala, close_quente: closeQuente, close_tenso: closeTenso };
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

  window.Cen = { fundo, balao, vaso, gatoRiscado };
})();
