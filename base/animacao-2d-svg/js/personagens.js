/* Personagens (SVG puro, função pura de o.t). window.Pers.desenha / mao / cabeca
   Convenções:
   - 'E' = lado esquerdo da TELA, 'D' = direito (ângulos espelhados).
   - braco [ombro, cotovelo]: ombro 0 = caído, 90 = aberto na horizontal, 180 = para cima;
     cotovelo é somado ao ombro: positivo continua subindo, negativo dobra para o corpo.
     Mãos na cintura: [55,-105]. Comemorar: [140,20].
   - mao() devolve a ponta do dedo do meio (onde amarrar o barbante). */
(function () {
  'use strict';
  var OUT = '#231610', RAD = Math.PI / 180;

  var CRIANCA = { hip: -185, sh: -350, hy: -525, rx: 168, ry: 160, sw: 70, ww: 74, ua: 100, fa: 90, arm: 40, leg: 46, lx: 40, hand: 25, pe: 50 };
  var ADULTO  = { hip: -335, sh: -590, hy: -758, rx: 160, ry: 172, sw: 92, ww: 96, ua: 162, fa: 150, arm: 48, leg: 58, lx: 50, hand: 31, pe: 66 };
  function dim(base, extra) {
    var r = {}, k;
    for (k in base) r[k] = base[k];
    for (k in extra) r[k] = extra[k];
    return r;
  }

  var GENTE = {
    tito:     { d: CRIANCA, pele: '#C98B5F', sombra: '#B3744B', cabelo: '#1D1412', brilho: '#4A3833', iris: '#7A431F', fase: 0.0,
                camisa: '#F5861F', listra: '#FFF0C8', baixo: '#3C8C4A', sapato: '#D8432F', manga: 0.55, perna: 'pele', curta: true },
    mae:      { d: ADULTO, pele: '#C4845A', sombra: '#AD6E47', cabelo: '#3A1F18', brilho: '#66392B', iris: '#5A3A22', fase: 1.3,
                camisa: '#8B4FA8', listra: '#F2C14E', baixo: '#2E6E8E', sapato: '#B8323F', manga: 0.6, perna: 'pele', saia: true, cilios: true },
    padeiro:  { d: dim(ADULTO, { sw: 110, ww: 140, arm: 58, hand: 35 }), pele: '#E9AE85', sombra: '#D29470', cabelo: '#8A4B22', brilho: '#B06A35', iris: '#3F6B8C', fase: 2.1,
                camisa: '#5B8DB8', listra: '#FFFFFF', baixo: '#5A4A42', sapato: '#3B2A22', manga: 0.75, avental: true },
    prefeito: { d: dim(ADULTO, { sw: 98, ww: 116 }), pele: '#F0C09A', sombra: '#DAA37D', cabelo: '#B9B6B8', brilho: '#E4E2E4', iris: '#4E7A52', fase: 0.7,
                camisa: '#2D3561', listra: '#F4C430', baixo: '#252A48', sapato: '#17120F', manga: 2, terno: true },
    morador1: { d: dim(ADULTO, { hip: -290, sh: -530, hy: -692, rx: 154, ry: 164, ua: 148, fa: 138 }), pele: '#EBB693', sombra: '#D49C78', cabelo: '#D8D4DA', brilho: '#F5F3F6', iris: '#5B6E9E', fase: 2.8,
                camisa: '#E46F8D', listra: '#FBE3E8', baixo: '#6B5B95', sapato: '#4A3550', manga: 2, saia: true, cilios: true, oculos: true },
    morador2: { d: dim(ADULTO, { sw: 84, ww: 82, hy: -766, rx: 150 }), pele: '#8D5A3B', sombra: '#77482D', cabelo: '#2A1A14', brilho: '#4F352A', iris: '#4A2A14', fase: 1.9,
                camisa: '#E9C46A', listra: '#3D5A80', baixo: '#3D5A80', sapato: '#6B3F26', manga: 0.55, macacao: true },
    morador3: { d: dim(CRIANCA, { hip: -170, sh: -325, hy: -490, rx: 158, ry: 150, sw: 62, ww: 64 }), pele: '#F3C29E', sombra: '#DDA783', cabelo: '#C8581F', brilho: '#E8813D', iris: '#3E8C6E', fase: 3.5,
                camisa: '#35B0AB', listra: '#FFE066', baixo: '#35B0AB', sapato: '#7B3F98', manga: 0.45, perna: 'pele', saia: true, cilios: true }
  };

  function n(v) { return Math.round(v * 10) / 10; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }

  function path(d, fill, stroke, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '"' +
      (stroke ? ' stroke="' + stroke + '" stroke-width="' + n(sw) + '"' : '') + (extra || '') + '/>';
  }
  function circ(x, y, r, fill, sw, extra) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + fill + '"' +
      (sw ? ' stroke="' + OUT + '" stroke-width="' + n(sw) + '"' : '') + (extra || '') + '/>';
  }
  function elip(x, y, a, b, fill, sw, extra) {
    return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(a) + '" ry="' + n(b) + '" fill="' + fill + '"' +
      (sw ? ' stroke="' + OUT + '" stroke-width="' + n(sw) + '"' : '') + (extra || '') + '/>';
  }
  // união de círculos com um só contorno por fora
  function tufos(lista, cor, lw) {
    var a = '', b = '';
    lista.forEach(function (c) {
      a += circ(c[0], c[1], c[2], cor, lw * 2);
      b += circ(c[0], c[1], c[2], cor, 0);
    });
    return a + b;
  }
  function tubo(d, cor, larg, lw) {
    return path(d, null, OUT, larg + lw * 2) + path(d, null, cor, larg);
  }

  /* ---------- pose (usada por desenha, mao e cabeca) ---------- */
  function pose(o) {
    var g = GENTE[o.quem] || GENTE.tito, d = g.d;
    var t = num(o.t, 0), s = num(o.s, 1);
    var resp = Math.sin(t * 2.3 + g.fase * 2) * 3.2;
    function braco(lado, ang) {
      ang = ang || [0, 0];
      var a = num(ang[0], 0), b = num(ang[1], 0);
      var a1 = a * RAD, a2 = (a + b) * RAD;
      var S = [lado * d.sw, d.sh + 22 + resp];
      var E = [S[0] + lado * Math.sin(a1) * d.ua, S[1] + Math.cos(a1) * d.ua];
      var u = [lado * Math.sin(a2), Math.cos(a2)];
      var W = [E[0] + u[0] * d.fa, E[1] + u[1] * d.fa];
      var tip = [W[0] + u[0] * d.hand * 2.3, W[1] + u[1] * d.hand * 2.3];
      return { S: S, E: E, W: W, u: u, tip: tip, a: a, lado: lado };
    }
    var inc = num(o.inclina, 0);
    return {
      g: g, d: d, t: t, s: s, resp: resp, inc: inc,
      E: braco(-1, o.bracoE), D: braco(1, o.bracoD),
      mundo: function (p) {
        var c = Math.cos(inc * RAD), k = Math.sin(inc * RAD);
        return [num(o.x, 0) + s * (p[0] * c - p[1] * k), num(o.y, 0) + s * (p[0] * k + p[1] * c)];
      }
    };
  }

  /* ---------- mão com dedos ---------- */
  function mao(b, g, d, lw) {
    var h = d.hand, ang = Math.atan2(b.u[1], b.u[0]) / RAD;
    // polegar sempre voltado para a frente/cima
    var lado = b.lado > 0 ? -1 : 1;
    function formas(extra, cor) {
      var r = '';
      function dedo(x1, y1, x2, y2, w) {
        r += path('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2), null, cor, w + extra);
      }
      dedo(h * 0.5, lado * h * 0.55, h * 1.15, lado * h * 1.12, h * 0.52); // polegar
      dedo(h * 1.0, lado * h * 0.42, h * 2.08, lado * h * 0.54, h * 0.48); // indicador
      dedo(h * 1.0, 0, h * 2.0, 0, h * 0.5);
      dedo(h * 1.0, -lado * h * 0.42, h * 1.76, -lado * h * 0.52, h * 0.48);
      r += elip(h * 0.72, 0, h * 0.82 + extra / 2, h * 0.76 + extra / 2, cor, 0);
      return r;
    }
    var vinco = path('M' + n(h * 1.38) + ' ' + n(lado * h * 0.24) + 'l' + n(h * 0.5) + ' ' + n(lado * h * 0.04) +
      'M' + n(h * 1.38) + ' ' + n(-lado * h * 0.23) + 'l' + n(h * 0.44) + ' ' + n(-lado * h * 0.04), null, OUT, lw * 0.6);
    return '<g transform="translate(' + n(b.W[0]) + ' ' + n(b.W[1]) + ') rotate(' + n(ang) + ')">' +
      formas(lw * 2, OUT) + formas(0, g.pele) + vinco + '</g>';
  }

  function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function pt(p) { return n(p[0]) + ' ' + n(p[1]); }

  function braco(b, g, d, lw) {
    var c1 = lerp(b.S, b.E, 0.8), c2 = lerp(b.E, b.W, 0.2);
    var inteiro = 'M' + pt(b.S) + 'L' + pt(c1) + 'Q' + pt(b.E) + ' ' + pt(c2) + 'L' + pt(b.W);
    var r;
    if (g.manga >= 2) { // manga comprida
      r = tubo(inteiro, g.camisa, d.arm * 1.06, lw);
      var p1 = lerp(b.E, b.W, 0.86);
      r += tubo('M' + pt(p1) + 'L' + pt(b.W), g.listra, d.arm * 1.02, lw * 0.6);
    } else {
      r = tubo(inteiro, g.pele, d.arm * 0.88, lw);
      var fim = lerp(b.S, b.E, g.manga), w = d.arm * 1.12, B = ' stroke-linecap="butt"';
      var f0 = lerp(b.S, b.E, g.manga - 0.11);
      var dx = b.E[0] - b.S[0], dy = b.E[1] - b.S[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      var px = -dy / L * (w / 2 + lw * 0.6), py = dx / L * (w / 2 + lw * 0.6);
      r += circ(b.S[0], b.S[1], w / 2, g.camisa, lw * 2);
      r += path('M' + pt(b.S) + 'L' + pt(fim), null, OUT, w + lw * 2, B);
      r += path('M' + pt(b.S) + 'L' + pt(fim), null, g.camisa, w, B);
      r += circ(b.S[0], b.S[1], w / 2, g.camisa, 0);
      r += path('M' + pt(f0) + 'L' + pt(fim), null, g.listra, w, B);
      r += path('M' + n(fim[0] - px) + ' ' + n(fim[1] - py) + 'L' + n(fim[0] + px) + ' ' + n(fim[1] + py), null, OUT, lw);
    }
    return r + mao(b, g, d, lw);
  }

  /* ---------- corpo ---------- */
  function pernas(g, d, lw, resp) {
    var r = '';
    [-1, 1].forEach(function (l) {
      var x0 = l * d.lx, x1 = l * d.lx * 1.12;
      var dl = 'M' + n(x0) + ' ' + n(d.hip) + 'Q' + n(x0 + l * 5) + ' ' + n(d.hip * 0.5) + ' ' + n(x1) + ' -30';
      r += tubo(dl, g.perna === 'pele' ? g.pele : g.baixo, d.leg, lw);
      if (g.perna === 'pele' && !g.saia) {
        r += tubo('M' + n(x0) + ' ' + n(d.hip) + 'L' + n((x0 + x1) / 2) + ' ' + n(d.hip * 0.62), g.baixo, d.leg * 1.3, lw);
      }
      if (g.perna === 'pele') {
        r += tubo('M' + n(x1 - l) + ' -50L' + n(x1) + ' -34', '#FFF7E8', d.leg, lw * 0.7);
      }
      var p = d.pe, cx = x1 + l * p * 0.2;
      r += path('M' + n(cx - p * 0.72) + ' -6Q' + n(cx - p * 0.8) + ' -44 ' + n(cx) + ' -44Q' + n(cx + p * 0.8) + ' -44 ' + n(cx + p * 0.72) + ' -6Q' + n(cx) + ' 4 ' + n(cx - p * 0.72) + ' -6Z', g.sapato, OUT, lw, ' stroke-linejoin="round"');
      r += path('M' + n(cx - p * 0.66) + ' -10Q' + n(cx) + ' -2 ' + n(cx + p * 0.66) + ' -10', null, '#FFF7E8', 7);
    });
    return r;
  }

  function tronco(g, d, lw, resp) {
    var sh = d.sh + resp, hip = d.hip, sw = d.sw + 8, ww = d.ww, r = '';
    var alt = hip - sh;
    function corpoD(base) {
      return 'M' + n(-sw * 0.5) + ' ' + n(sh - 6) + 'Q' + n(-sw - 8) + ' ' + n(sh - 2) + ' ' + n(-sw - 4) + ' ' + n(sh + 36) +
        'Q' + n(-ww * 1.08) + ' ' + n(sh + alt * 0.62) + ' ' + n(-ww) + ' ' + n(base) +
        'Q0 ' + n(base + 20) + ' ' + n(ww) + ' ' + n(base) +
        'Q' + n(ww * 1.08) + ' ' + n(sh + alt * 0.62) + ' ' + n(sw + 4) + ' ' + n(sh + 36) +
        'Q' + n(sw + 8) + ' ' + n(sh - 2) + ' ' + n(sw * 0.5) + ' ' + n(sh - 6) + 'Z';
    }
    var J = ' stroke-linejoin="round"';
    if (g.saia) {
      var barra = hip + (g.d.hip < -250 ? 130 : 62);
      r += path('M' + n(-ww * 0.92) + ' ' + n(hip - 40) + 'L' + n(-ww * 1.45) + ' ' + n(barra) + 'Q0 ' + n(barra + 30) + ' ' + n(ww * 1.45) + ' ' + n(barra) + 'L' + n(ww * 0.92) + ' ' + n(hip - 40) + 'Z', g.baixo, OUT, lw, J);
      r += path('M' + n(-ww * 0.45) + ' ' + n(hip + 14) + 'L' + n(-ww * 0.65) + ' ' + n(barra - 4) + 'M' + n(ww * 0.45) + ' ' + n(hip + 14) + 'L' + n(ww * 0.65) + ' ' + n(barra - 4), null, OUT, lw * 0.6, ' opacity=".45"');
    } else {
      r += path('M' + n(-ww) + ' ' + n(hip - 30) + 'L' + n(-d.lx - d.leg * 0.75) + ' ' + n(hip + 24) + 'L-6 ' + n(hip + 28) + 'L0 ' + n(hip + 12) + 'L6 ' + n(hip + 28) + 'L' + n(d.lx + d.leg * 0.75) + ' ' + n(hip + 24) + 'L' + n(ww) + ' ' + n(hip - 30) + 'Z', g.baixo, OUT, lw, J);
    }
    r += path(corpoD(hip - 14), g.camisa, OUT, lw, J);
    var meio = sh + alt * 0.56;
    if (g === GENTE.tito) {
      r += path('M' + n(-ww * 0.99) + ' ' + n(meio - 12) + 'Q0 ' + n(meio + 6) + ' ' + n(ww * 0.99) + ' ' + n(meio - 12) + 'L' + n(ww) + ' ' + n(meio + 24) + 'Q0 ' + n(meio + 42) + ' ' + n(-ww) + ' ' + n(meio + 24) + 'Z', g.listra, OUT, lw * 0.6, J);
    } else if (g.avental) {
      r += path('M' + n(-sw * 0.5) + ' ' + n(sh + 30) + 'L' + n(sw * 0.5) + ' ' + n(sh + 30) + 'L' + n(sw * 0.56) + ' ' + n(meio) + 'L' + n(ww * 0.82) + ' ' + n(meio) + 'L' + n(ww * 0.7) + ' ' + n(hip + 82) + 'Q0 ' + n(hip + 100) + ' ' + n(-ww * 0.7) + ' ' + n(hip + 82) + 'L' + n(-ww * 0.82) + ' ' + n(meio) + 'L' + n(-sw * 0.56) + ' ' + n(meio) + 'Z', '#FFF8EA', OUT, lw, J);
      r += path('M-44 ' + n(meio + 42) + 'L44 ' + n(meio + 42) + 'Q40 ' + n(meio + 96) + ' 0 ' + n(meio + 98) + 'Q-40 ' + n(meio + 96) + ' -44 ' + n(meio + 42) + 'Z', '#EFE4CF', OUT, lw * 0.6, J);
    } else if (g.macacao) {
      r += path('M' + n(-sw * 0.5) + ' ' + n(meio - 50) + 'L' + n(sw * 0.5) + ' ' + n(meio - 50) + 'L' + n(sw * 0.56) + ' ' + n(meio + 14) + 'L' + n(ww * 0.98) + ' ' + n(meio + 14) + 'L' + n(ww) + ' ' + n(hip - 14) + 'Q0 ' + n(hip + 8) + ' ' + n(-ww) + ' ' + n(hip - 14) + 'L' + n(-ww * 0.98) + ' ' + n(meio + 14) + 'L' + n(-sw * 0.56) + ' ' + n(meio + 14) + 'Z', g.baixo, OUT, lw, J);
      [-1, 1].forEach(function (l) {
        r += tubo('M' + n(l * sw * 0.45) + ' ' + n(meio - 46) + 'L' + n(l * sw * 0.66) + ' ' + n(sh + 4), g.baixo, 20, lw * 0.6);
        r += circ(l * sw * 0.4, meio - 30, 9, '#F4C430', lw * 0.6);
      });
    } else if (g.terno) {
      r += path('M' + n(-sw * 0.42) + ' ' + n(sh - 4) + 'L0 ' + n(sh + alt * 0.5) + 'L' + n(sw * 0.42) + ' ' + n(sh - 4) + 'Z', '#FFF8EA', OUT, lw * 0.7, J);
      // faixa de prefeito
      r += path('M' + n(-sw * 0.92) + ' ' + n(sh + 10) + 'L' + n(-sw * 0.48) + ' ' + n(sh - 2) + 'L' + n(ww * 1.0) + ' ' + n(hip - 70) + 'L' + n(ww * 0.95) + ' ' + n(hip - 14) + 'Z', '#2F9E58', OUT, lw, J);
      r += path('M' + n(-sw * 0.7) + ' ' + n(sh + 4) + 'L' + n(ww * 0.98) + ' ' + n(hip - 42), null, g.listra, 17);
      r += circ(ww * 0.55, hip - 68, 27, g.listra, lw * 0.7) + circ(ww * 0.55, hip - 68, 10, '#E2462F', lw * 0.5);
    } else if (g === GENTE.mae) {
      r += path('M' + n(-ww * 0.99) + ' ' + n(hip - 52) + 'Q0 ' + n(hip - 34) + ' ' + n(ww * 0.99) + ' ' + n(hip - 52), null, g.listra, 22);
      r += path('M' + n(-sw * 0.36) + ' ' + n(sh - 2) + 'Q0 ' + n(sh + 70) + ' ' + n(sw * 0.36) + ' ' + n(sh - 2), null, g.listra, 13);
    } else {
      [0.34, 0.6, 0.82].forEach(function (k) { r += circ(0, sh + alt * k, 10, g.listra, lw * 0.6); });
    }
    // pescoço
    r += path('M-30 ' + n(sh - 34) + 'L-30 ' + n(sh) + 'Q0 ' + n(sh + 26) + ' 30 ' + n(sh) + 'L30 ' + n(sh - 34) + 'Z', g.sombra, OUT, lw * 0.8, J);
    return r;
  }

  /* ---------- cabelo ---------- */
  function cabeloTras(q, g, rx, ry, lw) {
    var c = g.cabelo, r = '', i, a;
    if (q === 'tito') {
      var l = [];
      for (i = 0; i <= 12; i++) {
        a = (168 + i * 17) * RAD;
        l.push([Math.cos(a) * rx * 0.93, -10 + Math.sin(a) * ry * 0.93, rx * (i % 2 ? 0.25 : 0.22)]);
      }
      l.push([0, -ry * 0.55, rx * 0.7]);
      r = tufos(l, c, lw);
    } else if (q === 'mae') {
      r = tufos([[0, -ry * 1.13, rx * 0.36]], c, lw);
      r += path('M' + n(-rx * 1.06) + ' 0C' + n(-rx * 1.2) + ' ' + n(-ry * 1.45) + ' ' + n(rx * 1.2) + ' ' + n(-ry * 1.45) + ' ' + n(rx * 1.06) + ' 0C' + n(rx * 1.05) + ' ' + n(ry * 0.6) + ' ' + n(rx * 1.3) + ' ' + n(ry * 0.8) + ' ' + n(rx * 0.95) + ' ' + n(ry * 0.92) + 'L' + n(-rx * 0.95) + ' ' + n(ry * 0.92) + 'C' + n(-rx * 1.3) + ' ' + n(ry * 0.8) + ' ' + n(-rx * 1.05) + ' ' + n(ry * 0.6) + ' ' + n(-rx * 1.06) + ' 0Z', c, OUT, lw, ' stroke-linejoin="round"');
    } else if (q === 'morador1') {
      r = tufos([[0, -ry * 1.08, rx * 0.34], [-rx * 0.82, -ry * 0.3, rx * 0.34], [rx * 0.82, -ry * 0.3, rx * 0.34], [-rx * 0.9, ry * 0.12, rx * 0.24], [rx * 0.9, ry * 0.12, rx * 0.24], [0, -ry * 0.5, rx * 0.75]], c, lw);
    } else if (q === 'morador3') {
      [-1, 1].forEach(function (s) {
        r += tufos([[s * rx * 1.16, -ry * 0.12, rx * 0.3], [s * rx * 1.28, ry * 0.22, rx * 0.24], [s * rx * 1.3, ry * 0.49, rx * 0.16]], c, lw);
      });
    }
    return r;
  }

  function cabeloFrente(q, g, rx, ry, lw) {
    var c = g.cabelo, r = '', J = ' stroke-linejoin="round"';
    function P(a) { // coordenadas em frações de rx, ry
      return a.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (_, x, y) { return n(x * rx) + ' ' + n(y * ry); });
    }
    function mecha(d) { return path(P(d), null, g.brilho, 8, ' stroke-linecap="round"'); }
    if (q === 'tito') {
      r = tufos([[-.76, -.66, .22], [-.52, -.83, .25], [-.2, -.92, .26], [.14, -.9, .27], [.47, -.86, .25], [.75, -.66, .22], [-.36, -.74, .16], [.28, -.72, .17], [0, -1.08, .26], [-.42, -1.02, .24], [.44, -1.02, .24]]
        .map(function (k) { return [k[0] * rx, k[1] * ry, k[2] * rx]; }), c, lw);
      [[-.52, -.78], [-.14, -.9], [.24, -.84], [.56, -.74], [-.28, -1.03], [.3, -1.05], [-.76, -.52], [.02, -.68]].forEach(function (k, i) {
        var x = k[0] * rx, y = k[1] * ry, s = i % 2 ? 1 : -1;
        r += path('M' + n(x - 17 * s) + ' ' + n(y + 6) + 'C' + n(x - 10 * s) + ' ' + n(y - 20) + ' ' + n(x + 24 * s) + ' ' + n(y - 12) + ' ' + n(x + 12 * s) + ' ' + n(y + 8), null, g.brilho, 7, ' stroke-linecap="round"');
      });
    } else if (q === 'mae') {
      r = path(P('M-1.0,-.05 C-1.08,-1.3 1.08,-1.3 1.0,-.05 C.86,-.5 .55,-.62 .22,-.72 C.1,-.42 -.45,-.42 -.82,-.34 C-.92,-.25 -.97,-.15 -1.0,-.05 Z'), c, OUT, lw, J);
      r += path(P('M-.8,-.74 Q0,-1.17 .8,-.74'), null, OUT, 34 + lw * 2) + path(P('M-.8,-.74 Q0,-1.17 .8,-.74'), null, g.listra, 34);
      [-1, 1].forEach(function (s) { r += circ(s * rx * 1.0, ry * 0.42, 17, 'none', 0, ' stroke="#F2C14E" stroke-width="9"'); });
    } else if (q === 'padeiro') {
      r = tufos([[-.93 * rx, -.14 * ry, .17 * rx], [-.86 * rx, -.38 * ry, .18 * rx], [.93 * rx, -.14 * ry, .17 * rx], [.86 * rx, -.38 * ry, .18 * rx]], c, lw);
      // chapéu de padeiro
      r += tufos([[-.52 * rx, -1.14 * ry, .36 * rx], [.52 * rx, -1.14 * ry, .36 * rx], [0, -1.3 * ry, .48 * rx]], '#FFFDF6', lw);
      r += path(P('M-.7,-.66 L-.74,-1.14 Q0,-1.28 .74,-1.14 L.7,-.66 Q0,-.86 -.7,-.66 Z'), '#FFFDF6', OUT, lw, J);
      r += path(P('M-.34,-.86 L-.37,-1.08 M0,-.88 L0,-1.12 M.34,-.86 L.37,-1.08'), null, '#D9CFC0', 8, ' stroke-linecap="round"');
    } else if (q === 'prefeito') {
      r = tufos([[-.9 * rx, -.3 * ry, .22 * rx], [-.96 * rx, -.04 * ry, .16 * rx], [.9 * rx, -.3 * ry, .22 * rx], [.96 * rx, -.04 * ry, .16 * rx]], c, lw);
      // cartola
      r += path(P('M-.56,-.82 L-.6,-1.42 Q0,-1.55 .6,-1.42 L.56,-.82 Z'), g.camisa, OUT, lw, J);
      r += path(P('M-.575,-.98 Q0,-1.08 .575,-.98'), null, g.listra, 30);
      r += elip(0, -.82 * ry, .86 * rx, .13 * ry, g.camisa, lw);
    } else if (q === 'morador1') {
      r = path(P('M-.96,-.18 C-.98,-1.22 .98,-1.22 .96,-.18 C.7,-.72 .3,-.66 0,-.8 C-.3,-.66 -.7,-.72 -.96,-.18 Z'), c, OUT, lw, J);
      r += mecha('M-.6,-.68 Q-.4,-.84 -.14,-.88') + mecha('M.16,-.86 Q.46,-.82 .64,-.66');
    } else if (q === 'morador2') {
      r = path(P('M-.97,-.2 C-1.1,-.9 -.72,-1.06 -.4,-1.08 C-.3,-1.36 .5,-1.44 .66,-1.06 C1.02,-.92 1.08,-.6 .97,-.2 C.86,-.62 .6,-.68 .2,-.66 C-.2,-.64 -.7,-.74 -.97,-.2 Z'), c, OUT, lw, J);
      r += mecha('M-.2,-1.14 Q.12,-1.28 .42,-1.12');
    } else if (q === 'morador3') {
      r = path(P('M-1.0,-.08 C-1.1,-1.32 1.1,-1.32 1.0,-.08 C.86,-.52 .74,-.6 .62,-.6 L.44,-.42 L.24,-.66 L.02,-.44 L-.2,-.68 L-.42,-.42 L-.62,-.62 C-.8,-.52 -.9,-.4 -1.0,-.08 Z'), c, OUT, lw, J);
      r += mecha('M-.55,-.85 Q-.2,-1.04 .2,-.98');
      [-1, 1].forEach(function (s) { r += elip(s * rx * 1.02, -ry * 0.22, 17, 28, '#FFE066', lw); });
    }
    return r;
  }

  /* ---------- rosto ---------- */
  function olho(lado, o, g, rx, ry, lw, pisca) {
    var modo = o.olhos || 'normal';
    var susto = modo === 'susto';
    var cx = lado * rx * 0.37, cy = ry * 0.07;
    var a = rx * (susto ? 0.29 : 0.265), b = ry * (susto ? 0.34 : 0.29);
    var J = ' stroke-linecap="round"';
    if (modo === 'alegre') {
      return path('M' + n(cx - a * 0.85) + ' ' + n(cy + b * 0.2) + 'Q' + n(cx) + ' ' + n(cy - b * 0.8) + ' ' + n(cx + a * 0.85) + ' ' + n(cy + b * 0.2), null, OUT, lw * 1.6, J);
    }
    var fechado = path('M' + n(cx - a * 0.9) + ' ' + n(cy) + 'Q' + n(cx) + ' ' + n(cy + b * 0.62) + ' ' + n(cx + a * 0.9) + ' ' + n(cy), null, OUT, lw * 1.5, J) +
      (g.cilios ? path('M' + n(cx + lado * a * 0.9) + ' ' + n(cy) + 'l' + n(lado * 20) + ' -4', null, OUT, lw, J) : '');
    if (modo === 'fechado' || pisca > 0.85) return fechado;

    var olhar = o.olhar || [0, 0];
    var dx = clamp(num(olhar[0], 0), -1, 1), dy = clamp(num(olhar[1], 0), -1, 1);
    var ir = a * (susto ? 0.42 : 0.66), pr = susto ? ir * 0.3 : ir * 0.55;
    var ix = cx + dx * (a - ir) * 0.85 - lado * (susto ? 0 : a * 0.07), iy = cy + dy * (b - ir) * 0.8;
    var r = elip(cx, cy, a, b, '#FFFFFF', lw);
    r += circ(ix, iy, ir, g.iris, lw * 0.6) + circ(ix, iy, pr, '#140C09', 0);
    r += circ(ix - ir * 0.34, iy - ir * 0.4, ir * (susto ? 0.24 : 0.27), '#FFFFFF', 0) + circ(ix + ir * 0.36, iy + ir * 0.34, ir * 0.12, '#FFFFFF', 0);

    var palpebra = Math.max(pisca, modo === 'desconfiado' ? 0.42 : 0);
    if (palpebra > 0.02) { // pálpebra = fatia de cima da própria elipse
      var v = clamp(-1 + 2 * palpebra, -0.98, 0.98);
      var A = a + lw * 0.2, B = b + lw * 0.2;
      var yy = cy + v * B, xx = A * Math.sqrt(1 - v * v);
      r += path('M' + n(cx - xx) + ' ' + n(yy) + 'A' + n(A) + ' ' + n(B) + ' 0 ' + (v > 0 ? 1 : 0) + ' 1 ' + n(cx + xx) + ' ' + n(yy) + 'Z', g.pele, OUT, lw, ' stroke-linejoin="round"');
      r += path('M' + n(cx - xx) + ' ' + n(yy) + 'L' + n(cx + xx) + ' ' + n(yy), null, OUT, lw * 1.5, J);
    }
    if (g.cilios) {
      var v2 = palpebra > 0.2 ? -1 + 2 * palpebra : -0.62;
      var ex = cx + lado * a * Math.sqrt(1 - v2 * v2), ey = cy + v2 * b;
      r += path('M' + n(ex) + ' ' + n(ey) + 'l' + n(lado * 22) + ' -9M' + n(ex - lado * 9) + ' ' + n(ey - 10) + 'l' + n(lado * 15) + ' -17', null, OUT, lw, J);
    }
    return r;
  }

  function sobrancelha(lado, o, g, rx, ry, lw) {
    var s = o.sobr || 'neutra';
    var xi = lado * rx * 0.14, xo = lado * rx * 0.62, y = -ry * 0.37;
    var yi = y, yo = y + 4, arco = -16;
    if (s === 'brava') { yi = y + 24; yo = y - 18; arco = -2; }
    else if (s === 'triste') { yi = y - 26; yo = y + 16; arco = -4; }
    else if (s === 'alta') { yi = y - 30; yo = y - 24; arco = -30; }
    if (o.olhos === 'desconfiado' && lado > 0 && s !== 'alta') { yi -= 22; yo -= 26; arco -= 8; }
    if (o.olhos === 'susto') { yi -= 14; yo -= 14; }
    var d = 'M' + n(xi) + ' ' + n(yi) + 'Q' + n((xi + xo) / 2) + ' ' + n((yi + yo) / 2 + arco) + ' ' + n(xo) + ' ' + n(yo);
    var cor = g === GENTE.prefeito || g === GENTE.morador1 ? '#8D888C' : g === GENTE.tito ? g.brilho : g.cabelo;
    var w = g.cilios ? 15 : 22;
    return path(d, null, OUT, w + lw * 0.8, ' stroke-linecap="round"') + path(d, null, cor, w - lw * 0.4, ' stroke-linecap="round"');
  }

  function boca(o, g, rx, ry, lw) {
    var m = o.boca || 'fechada';
    var y = ry * (g === GENTE.padeiro || g === GENTE.prefeito ? 0.66 : 0.6);
    var J = ' stroke-linecap="round" stroke-linejoin="round"';
    var escuro = '#5A1A18', lingua = '#E8656A';
    function arco(x1, y1, qx, qy, x2, y2, w) {
      return path('M' + n(x1) + ' ' + n(y1) + 'Q' + n(qx) + ' ' + n(qy) + ' ' + n(x2) + ' ' + n(y2), null, OUT, w, J);
    }
    if (m === 'fala') {
      var ab = clamp(num(o.abre, 0.5), 0, 1);
      if (ab < 0.08) return arco(-32, y + 2, 0, y + 8, 32, y + 2, lw * 1.25);
      var w = 40 - ab * 6, h = 8 + ab * 56, t = y - 10;
      var r = path('M' + n(-w) + ' ' + n(t) + 'Q0 ' + n(t - 6) + ' ' + n(w) + ' ' + n(t) + 'C' + n(w * 0.95) + ' ' + n(t + h * 1.25) + ' ' + n(-w * 0.95) + ' ' + n(t + h * 1.25) + ' ' + n(-w) + ' ' + n(t) + 'Z', escuro, OUT, lw, J);
      if (h > 24) {
        r += path('M' + n(-w * 0.55) + ' ' + n(t + h * 0.76) + 'Q0 ' + n(t + h * 0.45) + ' ' + n(w * 0.55) + ' ' + n(t + h * 0.76) + 'Q0 ' + n(t + h * 1.08) + ' ' + n(-w * 0.55) + ' ' + n(t + h * 0.76) + 'Z', lingua);
        r += path('M' + n(-w * 0.78) + ' ' + n(t) + 'Q0 ' + n(t - 4) + ' ' + n(w * 0.78) + ' ' + n(t) + 'L' + n(w * 0.66) + ' ' + n(t + 10) + 'Q0 ' + n(t + 13) + ' ' + n(-w * 0.66) + ' ' + n(t + 10) + 'Z', '#FFFFFF');
      }
      return r;
    }
    if (m === 'o') {
      return elip(0, y + 8, 27, 34, escuro, lw) + elip(0, y + 28, 15, 9, lingua, 0);
    }
    if (m === 'sorriso') {
      return path('M-60 ' + n(y - 14) + 'Q0 ' + n(y - 2) + ' 60 ' + n(y - 14) + 'C48 ' + n(y + 52) + ' -48 ' + n(y + 52) + ' -60 ' + n(y - 14) + 'Z', escuro, OUT, lw, J) +
        path('M-50 ' + n(y - 9) + 'Q0 ' + n(y + 1) + ' 50 ' + n(y - 9) + 'L43 ' + n(y + 7) + 'Q0 ' + n(y + 17) + ' -43 ' + n(y + 7) + 'Z', '#FFFFFF') +
        path('M-24 ' + n(y + 29) + 'Q0 ' + n(y + 13) + ' 24 ' + n(y + 29) + 'Q0 ' + n(y + 45) + ' -24 ' + n(y + 29) + 'Z', lingua);
    }
    if (m === 'triste') {
      return arco(-40, y + 20, 0, y - 18, 40, y + 20, lw * 1.35) + arco(-16, y + 27, 0, y + 20, 16, y + 27, lw * 0.7);
    }
    if (m === 'careta') {
      return path('M-56 ' + n(y - 2) + 'Q-30 ' + n(y - 18) + ' 0 ' + n(y - 8) + 'Q30 ' + n(y + 2) + ' 56 ' + n(y - 12) + 'Q64 ' + n(y + 14) + ' 46 ' + n(y + 26) + 'Q18 ' + n(y + 16) + ' -6 ' + n(y + 24) + 'Q-32 ' + n(y + 34) + ' -52 ' + n(y + 20) + 'Q-64 ' + n(y + 8) + ' -56 ' + n(y - 2) + 'Z', '#FFFFFF', OUT, lw, J) +
        path('M-55 ' + n(y + 9) + 'Q-30 ' + n(y + 6) + ' 0 ' + n(y + 8) + 'Q30 ' + n(y + 10) + ' 57 ' + n(y + 5) + 'M-30 ' + n(y - 11) + 'L-30 ' + n(y + 27) + 'M0 ' + n(y - 8) + 'L0 ' + n(y + 23) + 'M30 ' + n(y - 6) + 'L30 ' + n(y + 20), null, OUT, lw * 0.6, J);
    }
    return arco(-32, y + 2, 0, y + 8, 32, y + 2, lw * 1.25);
  }

  function pisca(t, fase) {
    var per = 3.1 + (fase % 1) * 0.9;
    var u = (((t + fase * 1.37 + 1.3) % per) + per) % per;
    var dur = 0.18;
    return u < dur ? Math.sin(Math.PI * u / dur) : 0;
  }

  function cabecaSVG(o, P, lw) {
    var g = P.g, rx = P.d.rx, ry = P.d.ry, q = GENTE[o.quem] ? o.quem : 'tito';
    var J = ' stroke-linejoin="round"';
    var r = cabeloTras(q, g, rx, ry, lw);
    [-1, 1].forEach(function (s) {
      r += elip(s * rx * 0.99, ry * 0.14, rx * 0.17, ry * 0.19, g.pele, lw);
      r += path('M' + n(s * rx * 1.0) + ' ' + n(ry * 0.06) + 'q' + n(s * 17) + ' 10 ' + n(s * 2) + ' 30', null, g.sombra, 8, ' stroke-linecap="round"');
    });
    var F = function (x, y) { return n(x * rx) + ' ' + n(y * ry); };
    r += path('M' + F(0, -1) + 'C' + F(.66, -1) + ' ' + F(1, -.6) + ' ' + F(1, -.05) + 'C' + F(1.02, .36) + ' ' + F(1.02, .56) + ' ' + F(.72, .79) +
      'C' + F(.5, .97) + ' ' + F(.26, 1.02) + ' ' + F(0, 1.02) + 'C' + F(-.26, 1.02) + ' ' + F(-.5, .97) + ' ' + F(-.72, .79) +
      'C' + F(-1.02, .56) + ' ' + F(-1.02, .36) + ' ' + F(-1, -.05) + 'C' + F(-1, -.6) + ' ' + F(-.66, -1) + ' ' + F(0, -1) + 'Z', g.pele, OUT, lw, J);
    // bochechas
    var susto = o.olhos === 'susto';
    [-1, 1].forEach(function (s) {
      r += elip(s * rx * 0.66, ry * 0.43, rx * 0.15, ry * 0.085, '#EE6F6B', 0, ' opacity="' + (susto ? '.25' : '.55') + '"');
    });
    if (q === 'morador3' || q === 'tito') {
      [-1, 1].forEach(function (l) { r += circ(l * rx * 0.62, ry * 0.42, 4.5, g.sombra, 0) + circ(l * rx * 0.73, ry * 0.37, 4.5, g.sombra, 0); });
    }
    var pk = pisca(P.t, g.fase);
    r += olho(-1, o, g, rx, ry, lw, pk) + olho(1, o, g, rx, ry, lw, pk);
    if (g.oculos) {
      [-1, 1].forEach(function (s) { r += circ(s * rx * 0.37, ry * 0.07, rx * 0.33, 'rgba(210,235,255,.16)', lw * 1.1); });
      r += path('M' + F(-.05, .01) + 'Q' + F(0, -.05) + ' ' + F(.05, .01), null, OUT, lw * 1.1);
    }
    // nariz
    var ny = g === GENTE.padeiro || g === GENTE.prefeito ? 0.26 : 0.29;
    r += path('M' + F(.0, ny - .09) + 'Q' + F(.14, ny + .06) + ' ' + F(.03, ny + .08) + 'Q' + F(-.02, ny + .09) + ' ' + F(-.06, ny + .06), null, OUT, lw * 0.9, ' stroke-linecap="round" stroke-linejoin="round"');
    r += boca(o, g, rx, ry, lw);
    if (g === GENTE.padeiro) {
      r += path('M' + F(0, .42) + 'C' + F(.16, .32) + ' ' + F(.38, .36) + ' ' + F(.44, .46) + 'C' + F(.54, .5) + ' ' + F(.6, .44) + ' ' + F(.62, .36) + 'C' + F(.7, .58) + ' ' + F(.4, .66) + ' ' + F(.2, .54) + 'C' + F(.12, .5) + ' ' + F(.05, .52) + ' ' + F(0, .5) +
        'C' + F(-.05, .52) + ' ' + F(-.12, .5) + ' ' + F(-.2, .54) + 'C' + F(-.4, .66) + ' ' + F(-.7, .58) + ' ' + F(-.62, .36) + 'C' + F(-.6, .44) + ' ' + F(-.54, .5) + ' ' + F(-.44, .46) + 'C' + F(-.38, .36) + ' ' + F(-.16, .32) + ' ' + F(0, .42) + 'Z', g.cabelo, OUT, lw, J);
    } else if (g === GENTE.prefeito) {
      r += path('M' + F(0, .42) + 'Q' + F(.22, .34) + ' ' + F(.46, .52) + 'Q' + F(.22, .48) + ' ' + F(0, .5) + 'Q' + F(-.22, .48) + ' ' + F(-.46, .52) + 'Q' + F(-.22, .34) + ' ' + F(0, .42) + 'Z', g.cabelo, OUT, lw, J);
    }
    r += cabeloFrente(q, g, rx, ry, lw);
    r += sobrancelha(-1, o, g, rx, ry, lw) + sobrancelha(1, o, g, rx, ry, lw);
    if (o.suor) {
      // [x, y inicial, tamanho, defasagem]
      [[0.83, -0.42, 1.15, 0], [-0.86, -0.22, 0.9, 0.45], [-0.76, 0.3, 0.65, 0.75]].forEach(function (k) {
        var u = ((P.t * 0.9 + k[3]) % 1 + 1) % 1;
        var x = k[0] * rx, y = k[1] * ry + u * ry * 0.34, z = 27 * k[2];
        r += '<g opacity="' + n(clamp(Math.min(u * 6, (1 - u) * 4), 0, 1)) + '" transform="translate(' + n(x) + ' ' + n(y) + ')">' +
          path('M0 ' + n(-z * 1.7) + 'C' + n(z * 0.3) + ' ' + n(-z) + ' ' + n(z) + ' ' + n(-z * 0.4) + ' ' + n(z) + ' ' + n(z * 0.15) + 'C' + n(z) + ' ' + n(z * 1.4) + ' ' + n(-z) + ' ' + n(z * 1.4) + ' ' + n(-z) + ' ' + n(z * 0.15) + 'C' + n(-z) + ' ' + n(-z * 0.4) + ' ' + n(-z * 0.3) + ' ' + n(-z) + ' 0 ' + n(-z * 1.7) + 'Z', '#8FD8FF', OUT, lw * 0.8, J) +
          path('M' + n(-z * 0.45) + ' ' + n(z * 0.1) + 'q0 ' + n(z * 0.5) + ' ' + n(z * 0.35) + ' ' + n(z * 0.62), null, '#FFFFFF', 6, ' stroke-linecap="round"') + '</g>';
      });
    }
    var balanco = Math.sin(P.t * 1.4 + g.fase * 3) * 0.9;
    return '<g transform="translate(0 ' + n(P.d.hy + P.resp * 1.35) + ') rotate(' + n(balanco) + ')">' + r + '</g>';
  }

  /* ---------- API ---------- */
  function desenha(o) {
    o = o || {};
    var P = pose(o), g = P.g, d = P.d;
    var s = Math.max(Math.abs(P.s), 0.05);
    var lw = clamp(7.2 * Math.pow(s, 0.2), 5.6, 9) / s; // contorno ~6-9 px na tela
    var baixos = '', altos = '';
    [P.E, P.D].forEach(function (b) {
      var svg = braco(b, g, d, lw);
      if (Math.abs(b.a) > 100) altos += svg; else baixos += svg;
    });
    var miolo = pernas(g, d, lw, P.resp) + tronco(g, d, lw, P.resp);
    var cab = cabecaSVG(o, P, lw);
    return '<g class="pers-' + (GENTE[o.quem] ? o.quem : 'tito') + '" transform="translate(' + n(num(o.x, 0)) + ' ' + n(num(o.y, 0)) + ') rotate(' + n(P.inc) + ') scale(' + (Math.round(P.s * 1000) / 1000) + ')" stroke-linecap="round">' +
      miolo + baixos + cab + altos + '</g>';
  }

  window.Pers = {
    desenha: desenha,
    mao: function (o, lado) {
      var P = pose(o || {});
      return P.mundo((lado === 'E' ? P.E : P.D).tip);
    },
    cabeca: function (o) {
      var P = pose(o || {});
      return P.mundo([0, P.d.hy + P.resp * 1.35]);
    }
  };
})();
