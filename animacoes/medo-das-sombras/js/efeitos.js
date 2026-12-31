/* Efeitos (window.Fx). Tudo devolve string SVG, funcao pura dos argumentos.
   p (0..1): circulo = cresce e fica completo em p=1; impacto e texto = vida inteira; em p<=0 os tres devolvem vazio (impacto e texto tambem em p>=1).
   estouro, arrebenta, coracao: p = vida inteira, vazio fora de 0<p<1. contador: fica completo em p=1. velocidade: p ciclico, ang em graus (0 = direita).
   whip: p=0 e p=1 sem efeito, pico em 0.5; sentido 1 (ou 'dir') = direita, -1 (ou 'esq') = esquerda. */
(function () {
  'use strict';
  var W = 1080, H = 1920, COR = '#231610';
  var FONTE = "Poppins, 'Arial Black', Arial, sans-serif";
  function lim(v, a, b) { return v < a ? a : v > b ? b : v; }
  function p01(p) { return lim(+p || 0, 0, 1); }
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function saida(p) { return 1 - Math.pow(1 - p, 3); }                    // ease out
  function pop(p) { var q = p - 1; return 1 + 2.7 * q * q * q + 1.7 * q * q; } // passa um pouco e volta

  function camera(conteudo, o) {
    o = o || {};
    var z = Math.max(0.01, num(o.z, 1)), cx = num(o.cx, 540), cy = num(o.cy, 960);
    var trem = Math.max(0, num(o.tremor, 0)), t = num(o.t, 0);
    var k = z > 1 ? 1 - 1 / z : 0;
    var tx = cx + (540 - cx) * k - z * cx, ty = cy + (960 - cy) * k - z * cy;
    if (z <= 1) { tx = cx * (1 - z); ty = cy * (1 - z); }
    if (trem) {
      tx += trem * (0.65 * Math.sin(t * 71) + 0.35 * Math.sin(t * 113 + 1.3));
      ty += trem * (0.65 * Math.sin(t * 89 + 2.1) + 0.35 * Math.sin(t * 131 + 0.4));
    }
    if (z >= 1) { // nunca passa da folga de 200 px do fundo
      tx = lim(tx, W - (W + 200) * z, 200 * z);
      ty = lim(ty, H - (H + 200) * z, 200 * z);
    }
    return '<g transform="translate(' + r2(tx) + ' ' + r2(ty) + ') scale(' + +z.toFixed(4) + ')">' + conteudo + '</g>';
  }

  function whip(conteudo, p, sentido) {
    p = p01(p);
    var f = Math.sin(Math.PI * p);
    if (f < 0.02) return '<g>' + conteudo + '</g>';
    var dir = (sentido === -1 || sentido === 'esq' || sentido === 'e') ? -1 : 1;
    var sig = r2(100 * f), z = 1 + 0.2 * f;
    var dx = dir * 40 * f;                       // sobra da folga+escala >= 3 sigma
    var id = 'fxWhip' + Math.round(sig * 100);
    var s = '<defs><filter id="' + id + '" filterUnits="userSpaceOnUse" x="-600" y="-300" width="2280" height="2520" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur stdDeviation="' + sig + ' 0"/></filter></defs>' +
      '<g filter="url(#' + id + ')"><g transform="translate(' + r2(540 + dx) + ' 960) scale(' + r2(z) + ') translate(-540 -960)">' + conteudo + '</g></g>';
    // riscos de velocidade
    var r = '';
    for (var i = 0; i < 16; i++) {
      var y = 60 + i * 120 + (i * 53) % 70, c = 260 + (i * 197) % 420;
      var x = ((i * 367) % 1400) - 300 + dir * (p - 0.5) * 900;
      r += '<rect x="' + r2(x) + '" y="' + y + '" width="' + c + '" height="' + (5 + (i % 3) * 4) + '" rx="4" fill="#fff" opacity="' + r2(0.4 * f * f) + '"/>';
    }
    return s + r;
  }

  /* ---------- legenda ---------- */
  // zona segura: x 180..900 (720 px com contorno e pop) e base do bloco <= 1470
  var TAM = 82, MAXW = 660, BASE = 1466, ctx = null;
  function largura(txt, tam) {
    if (typeof document !== 'undefined') {
      ctx = ctx || document.createElement('canvas').getContext('2d');
      ctx.font = '900 ' + tam + 'px ' + FONTE;
      return ctx.measureText(txt).width;
    }
    return txt.length * tam * 0.68;
  }
  function blocos(palavras) {
    var trechos = [], cur = [];
    palavras.forEach(function (w, i) {
      cur.push(w);
      var prox = palavras[i + 1];
      if (!prox || /[.,;:!?…]["'”’)]*$/.test(String(w.p).trim()) || prox.ini - w.fim > 0.35) { trechos.push(cur); cur = []; }
    });
    var out = [];
    trechos.forEach(function (tr) {
      var n = Math.ceil(tr.length / 3), i = 0;
      for (var g = 0; g < n; g++) {
        var q = Math.ceil((tr.length - i) / (n - g));
        out.push(tr.slice(i, i + q)); i += q;
      }
    });
    return out;
  }
  function legenda(t) {
    var T = window.TEMPOS;
    if (!T || !T.palavras || !T.palavras.length) return '';
    var bs = blocos(T.palavras), idx = -1;
    for (var i = 0; i < bs.length; i++) if (t >= bs[i][0].ini) idx = i;
    if (idx < 0) return '';
    var b = bs[idx], fim = b[b.length - 1].fim, prox = bs[idx + 1];
    var ate = prox && prox[0].ini - fim < 0.6 ? prox[0].ini : fim + 0.35;
    if (t >= ate) return '';
    var ativa = 0;
    for (var j = 0; j < b.length; j++) if (t >= b[j].ini) ativa = j;
    var txt = b.map(function (w) { return String(w.p).trim(); });
    // uma linha; se nao couber, duas
    var linhas = [txt.map(function (_, k) { return k; })];
    var junta = function (l) { return l.map(function (k) { return txt[k]; }).join(' '); };
    if (largura(junta(linhas[0]), TAM) > MAXW && txt.length > 1) {
      var melhor = null;
      for (var c = 1; c < txt.length; c++) {
        var a = linhas[0].slice(0, c), d = linhas[0].slice(c);
        var m = Math.max(largura(junta(a), TAM), largura(junta(d), TAM));
        if (!melhor || m < melhor.m) melhor = { m: m, l: [a, d] };
      }
      linhas = melhor.l;
    }
    var maior = Math.max.apply(null, linhas.map(function (l) { return largura(junta(l), TAM); }));
    var tam = maior > MAXW ? Math.floor(TAM * MAXW / maior) : TAM;
    var alt = tam * 1.18;
    var e = 0.7 + 0.3 * pop(p01((t - b[0].ini) / 0.14));
    // fundo do bloco = ultima linha + descendente + contorno, ja com o maximo do pop (1.035)
    var cy = r2(BASE - 1.035 * ((linhas.length - 1) / 2 * alt + tam * 0.85));
    var s = '<g transform="translate(540 ' + cy + ') scale('+ r2(e) + ')" font-family="' + FONTE + '" font-weight="900" font-size="' + tam +
      '" text-anchor="middle" stroke="' + '#000' + '" stroke-width="' + r2(tam * 0.3) + '" stroke-linejoin="round" paint-order="stroke">';
    linhas.forEach(function (l, n) {
      var y = r2((n - (linhas.length - 1) / 2) * alt + tam * 0.35);
      s += '<text y="' + y + '" xml:space="preserve" style="paint-order:stroke">' + l.map(function (k, m) {
        return '<tspan fill="' + (k === ativa ? '#FFD60A' : '#fff') + '">' + (m ? ' ' : '') + esc(txt[k]) + '</tspan>';
      }).join('') + '</text>';
    });
    return s + '</g>';
  }

  /* ---------- titulo de abertura ---------- */
  // 2 linhas dentro de x 184..896, y 240..470; cheio ja em t=0, some entre 3.5 e 3.8 s. Desenhar fora da camera.
  function titulo(t) {
    t = num(t, 0);
    if (t < 0 || t >= 2.45) return '';
    var op = r2(1 - lim((t - 2.15) / 0.3, 0, 1));
    var e = 0.985 + 0.015 * Math.cos(t * 5); // respira sem passar de 1
    var s = '<g transform="translate(540 355) scale(' + +e.toFixed(4) + ') translate(-540 -355)" opacity="' + op +
      '" font-family="' + FONTE + '" font-weight="900" text-anchor="middle" stroke="#000" stroke-linejoin="round" pointer-events="none">';
    [['O MEDO APARECE', '#fff', 335], ['COMO SOMBRA', '#FFD60A', 440]].forEach(function (l) {
      var tam = Math.min(96, Math.floor(100 * 680 / (largura(l[0], 100) + 24)));
      s += '<text x="540" y="' + l[2] + '" font-size="' + tam + '" fill="' + l[1] + '" stroke-width="' + r2(tam * 0.24) +
        '" style="paint-order:stroke">' + l[0] + '</text>';
    });
    return s + '</g>';
  }

  /* ---------- marcas ---------- */
  function circulo(x, y, r, p) {
    p = p01(p);
    if (p <= 0) return '';
    var rr = num(r, 120) * (0.4 + 0.6 * pop(saida(p))), c = 2 * Math.PI * rr;
    var traco = lim(p * 1.6, 0, 1);
    var at = ' cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(rr) + '" fill="none" stroke-linecap="round" transform="rotate(-100 ' + r2(x) + ' ' + r2(y) + ')"' +
      (traco < 1 ? ' stroke-dasharray="' + r2(c * traco) + ' ' + r2(c) + '"' : '');
    return '<g><circle' + at + ' stroke="' + COR + '" stroke-width="28"/><circle' + at + ' stroke="#E8231F" stroke-width="16"/></g>';
  }

  function estrela(n, r1, r0, giro) {
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = giro + i * Math.PI / n, r = i % 2 ? r0 : r1 * (1 - 0.22 * ((i / 2) % 3 === 1));
      pts.push(r2(Math.cos(a) * r) + ',' + r2(Math.sin(a) * r));
    }
    return pts.join(' ');
  }
  function impacto(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    var e = 0.45 + 0.55 * saida(lim(p / 0.3, 0, 1)), op = r2(1 - lim((p - 0.55) / 0.45, 0, 1));
    var s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')" opacity="' + op + '" stroke="' + COR + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<g transform="scale(' + r2(e) + ')"><polygon points="' + estrela(11, 190, 90, -1.5) + '" fill="#FFD60A" stroke-width="9"/>' +
      '<polygon points="' + estrela(9, 105, 52, -1.2) + '" fill="#fff" stroke-width="7"/></g>';
    var d = 170 + 130 * saida(p), c = 80 * (1 - p);
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4 + 0.35, ca = Math.cos(a), sa = Math.sin(a);
      var l = 'x1="' + r2(ca * d) + '" y1="' + r2(sa * d) + '" x2="' + r2(ca * (d + c)) + '" y2="' + r2(sa * (d + c)) + '"';
      s += '<line ' + l + ' stroke-width="24"/><line ' + l + ' stroke="#fff" stroke-width="10"/>';
    }
    return s + '</g>';
  }

  function texto(txt, x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    txt = String(txt);
    var tam = 130, w = largura(txt, tam);
    if (w > 800) { tam = Math.floor(tam * 800 / w); w = 800; }
    var e = 0.3 + 0.7 * pop(lim(p / 0.22, 0, 1)), sai = lim((p - 0.7) / 0.3, 0, 1);
    var treme = 4 * Math.sin(p * 60) * (1 - p);
    // mantem a palavra inteira dentro do quadro
    var m = w / 2 * 1.12 + 30;
    x = lim(num(x, 540), m, W - m);
    var at = ' x="0" y="' + r2(tam * 0.35) + '" text-anchor="middle" font-family="' + FONTE + '" font-weight="900" font-size="' + tam + '" stroke-linejoin="round"';
    return '<g transform="translate(' + r2(x) + ' ' + r2(y - 50 * sai) + ') rotate(' + r2(-8 + treme) + ') scale(' + r2(e) + ')" opacity="' + r2(1 - sai) + '">' +
      '<text' + at + ' fill="' + COR + '" stroke="' + COR + '" stroke-width="' + r2(tam * 0.3) + '">' + esc(txt) + '</text>' +
      '<text' + at + ' fill="#FFD60A" stroke="#fff" stroke-width="' + r2(tam * 0.12) + '" style="paint-order:stroke">' + esc(txt) + '</text></g>';
  }

  function vinheta() {
    return '<defs><radialGradient id="fxVin" gradientUnits="userSpaceOnUse" cx="540" cy="960" r="1110" gradientTransform="translate(540 960) scale(0.72 1) translate(-540 -960)">' +
      '<stop offset="0.6" stop-color="#140a06" stop-opacity="0"/><stop offset="1" stop-color="#140a06" stop-opacity="0.28"/></radialGradient></defs>' +
      '<rect x="0" y="0" width="1080" height="1920" fill="url(#fxVin)" pointer-events="none"/>';
  }

  /* ---------- efeitos da historia ---------- */
  function frac(v) { return v - Math.floor(v); }

  // (x,y) = centro do balao; r = raio do balao (padrao 130, o mesmo de Cen.balao)
  function estouro(x, y, p, cor, r) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    cor = cor || '#e8505b';
    r = num(r, 130);
    var s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + +(r / 130).toFixed(4) + ')" stroke="' + COR + '" stroke-linejoin="round" stroke-linecap="round">';
    var a, i, ca, sa;
    if (p < 0.45) { // clarao
      var e = 0.85 + 0.55 * saida(p / 0.45), op = r2(1 - lim((p - 0.22) / 0.23, 0, 1));
      s += '<g opacity="' + op + '" transform="scale(' + r2(e) + ')"><polygon points="' + estrela(12, 175, 105, -1.4) + '" fill="#fff" stroke-width="8"/>' +
        '<polygon points="' + estrela(8, 100, 50, -1.1) + '" fill="#FFD60A" stroke-width="7"/></g>';
    }
    var d = saida(lim(p / 0.7, 0, 1)), somem = r2(1 - lim((p - 0.65) / 0.35, 0, 1));
    s += '<g opacity="' + somem + '">';
    for (i = 0; i < 10; i++) { // retalhos de borracha
      a = i * Math.PI / 5 + 0.25 * Math.sin(i * 7.3);
      var dist = 75 + (190 + (i * 67) % 120) * d, giro = a * 180 / Math.PI + 90 + (i % 2 ? 1 : -1) * (80 + (i * 41) % 140) * p;
      var k = (0.8 + 0.12 * (i % 4)) * (1 - 0.25 * p);
      s += '<g transform="translate(' + r2(Math.cos(a) * dist) + ' ' + r2(Math.sin(a) * dist + 320 * p * p) + ') rotate(' + r2(giro) + ') scale(' + r2(k) + ')">' +
        '<path d="M-52 8 C-34 -36 24 -42 54 -10 L30 -6 L36 22 C10 2 -14 4 -24 30 L-30 10 Z" fill="' + cor + '" stroke-width="8"/>' +
        '<path d="M-28 -10 C-14 -24 8 -26 24 -19" fill="none" stroke="#fff" stroke-width="6" opacity="0.7"/></g>';
    }
    for (i = 0; i < 7; i++) { // riscos do estalo
      a = i * Math.PI * 2 / 7 + 0.45; ca = Math.cos(a); sa = Math.sin(a);
      var ini = 150 + 190 * d, c = 90 * (1 - lim(p / 0.6, 0, 1));
      if (c > 2) {
        var l = 'x1="' + r2(ca * ini) + '" y1="' + r2(sa * ini) + '" x2="' + r2(ca * (ini + c)) + '" y2="' + r2(sa * (ini + c)) + '"';
        s += '<line ' + l + ' stroke-width="22"/><line ' + l + ' stroke="#fff" stroke-width="9"/>';
      }
    }
    return s + '</g></g>';
  }

  // (x,y) = ponto onde o barbante parte
  function arrebenta(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    var d = saida(lim(p / 0.55, 0, 1)), some = r2(1 - lim((p - 0.7) / 0.3, 0, 1));
    function ponta(lado, queda) { // lado -1 = sobe, 1 = cai
      var y0 = lado * (8 + 75 * d) + queda, comp = 190 * (1 - 0.3 * d), onda = 75 * Math.sin(p * 22 + lado) * (1 - p * 0.6);
      var ex = lado * 55 * d, path = 'M' + r2(ex) + ' ' + r2(y0) +
        ' C' + r2(ex + onda) + ' ' + r2(y0 + lado * comp * 0.35) + ' ' + r2(-onda) + ' ' + r2(y0 + lado * comp * 0.65) + ' 0 ' + r2(y0 + lado * comp);
      var fios = '';
      for (var j = -1; j <= 1; j++) fios += 'M' + r2(ex) + ' ' + r2(y0) + ' l' + (j * 17) + ' ' + (-lado * (22 - 6 * Math.abs(j)));
      return '<path d="' + path + fios + '" fill="none" stroke="#fff" stroke-width="15"/><path d="' + path + fios + '" fill="none" stroke="' + COR + '" stroke-width="7"/>';
    }
    var s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')" opacity="' + some + '" stroke-linecap="round" stroke-linejoin="round">' +
      ponta(-1, 0) + ponta(1, 130 * p * p);
    if (p < 0.4) {
      var op = r2(1 - lim((p - 0.22) / 0.18, 0, 1)), e = 0.6 + 0.7 * saida(p / 0.4);
      s += '<g opacity="' + op + '" transform="scale(' + r2(e) + ')" stroke="' + COR + '"><polygon points="' + estrela(8, 62, 24, -1.3) + '" fill="#FFD60A" stroke-width="7"/>';
      for (var i = 0; i < 6; i++) {
        var a = (i < 3 ? 0 : Math.PI) + (i % 3 - 1) * 0.55, ca = Math.cos(a), sa = Math.sin(a);
        var l = 'x1="' + r2(ca * 80) + '" y1="' + r2(sa * 80) + '" x2="' + r2(ca * 128) + '" y2="' + r2(sa * 128) + '"';
        s += '<line ' + l + ' stroke-width="18"/><line ' + l + ' stroke="#fff" stroke-width="7"/>';
      }
      s += '</g>';
    }
    return s + '</g>';
  }

  // selo "xN"; (x,y) = centro; fica completo em p=1
  function contador(n, x, y, p) {
    p = p01(p);
    if (p <= 0) return '';
    var e = Math.max(0.01, pop(p)), giro = -8 + 14 * Math.sin(p * 9) * (1 - p), txt = 'x' + n;
    var tam = txt.length > 2 ? 90 : 118;
    var s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') rotate(' + r2(giro) + ') scale(' + r2(e) + ')" stroke="' + COR + '" stroke-linejoin="round" stroke-linecap="round">';
    if (p < 1) {
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4 + 0.3, d = 125 + 55 * saida(p), c = 42 * (1 - p), ca = Math.cos(a), sa = Math.sin(a);
        var l = 'x1="' + r2(ca * d) + '" y1="' + r2(sa * d) + '" x2="' + r2(ca * (d + c)) + '" y2="' + r2(sa * (d + c)) + '"';
        s += '<line ' + l + ' stroke-width="18"/><line ' + l + ' stroke="#FFD60A" stroke-width="7"/>';
      }
    }
    return s + '<circle r="108" fill="#FFD60A" stroke-width="9"/><circle r="88" fill="none" stroke="#fff" stroke-width="8"/>' +
      '<text y="' + r2(tam * 0.35) + '" text-anchor="middle" font-family="' + FONTE + '" font-weight="900" font-size="' + tam +
      '" fill="#fff" stroke-width="18" style="paint-order:stroke">' + esc(txt) + '</text></g>';
  }

  // riscos de velocidade; ang em graus (0 = direita, 90 = para baixo). Ciclico: p=0 igual a p=1.
  function velocidade(p, ang) {
    p = frac(num(p, 0));
    var s = '<g transform="translate(540 960) rotate(' + r2(num(ang, 0)) + ')" fill="#fff" stroke="' + COR + '" stroke-width="3" stroke-linejoin="round">';
    var g = num(ang, 0) * Math.PI / 180, meia = 540 * Math.abs(Math.sin(g)) + 960 * Math.abs(Math.cos(g)); // meia largura visivel nesse angulo
    for (var i = 0; i < 18; i++) {
      var f = frac(p * (1 + i % 2) + i * 0.618034);
      var lado = i % 2 ? 1 : -1, y = r2(lado * meia * (0.42 + 0.56 * (((i >> 1) * 4 % 9) + (i % 2) * 0.5) / 9.5));
      var c = 240 + (i * 137) % 320, h = 6 + (i % 4) * 3;
      var x = -1400 + f * 2800 - c / 2;
      var op = 0.85 * lim(Math.sin(Math.PI * f) * 2, 0, 1);
      if (op < 0.03) continue;
      s += '<path d="M' + r2(x) + ' ' + y + ' L' + r2(x + c * 0.8) + ' ' + r2(y - h) + ' Q' + r2(x + c) + ' ' + y + ' ' + r2(x + c * 0.8) + ' ' + r2(y + h) + ' Z" opacity="' + r2(op) + '"/>';
    }
    return s + '</g>';
  }

  // veu de cor na tela inteira (com folga para usar dentro de camera)
  function tom(cor, opacidade) {
    var op = p01(opacidade);
    if (op <= 0) return '';
    return '<rect x="-200" y="-200" width="1480" height="2320" fill="' + (cor || COR) + '" opacity="' + r2(op) + '" pointer-events="none"/>';
  }

  // coracao que nasce em (x,y), sobe uns 220 px e some
  function coracao(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    var e = Math.max(0.01, pop(lim(p / 0.25, 0, 1))) * (1 + 0.07 * Math.sin(p * 28));
    var bx = num(x, 540) + 30 * Math.sin(p * 8), by = y - 220 * p, op = r2(1 - lim((p - 0.7) / 0.3, 0, 1));
    return '<g transform="translate(' + r2(bx) + ' ' + r2(by) + ') rotate(' + r2(9 * Math.cos(p * 8)) + ') scale(' + r2(e) + ')" opacity="' + op + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M0 78 C-40 46 -96 10 -96 -34 C-96 -90 -26 -100 0 -52 C26 -100 96 -90 96 -34 C96 10 40 46 0 78 Z" fill="#e8505b" stroke="' + COR + '" stroke-width="9"/>' +
      '<path d="M-70 -34 C-68 -60 -48 -70 -30 -65" fill="none" stroke="#fff" stroke-width="13"/></g>';
  }

  /* ---------- raio e chuva ---------- */
  function hsh(i) { var v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  // relampago em ziguezague de (x1,y1) a (x2,y2); p = vida 0..1 (pico no inicio, some ate p=1)
  function raio(x1, y1, x2, y2, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    x1 = num(x1, 0); y1 = num(y1, 0); x2 = num(x2, 0); y2 = num(y2, 0);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy);
    if (L < 1) return '';
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var k = lim(L / 760, 0.5, 1.5), amp = Math.min(125, Math.max(36, L * 0.15));
    var n = Math.max(4, Math.min(11, Math.round(L / 92)));
    var pts = [[0, 0]], bx = 0, by = 0, bi = 0, i, tt, env, off, qx, qy;
    for (i = 1; i < n; i++) {
      tt = i / n; env = Math.pow(Math.sin(Math.PI * tt), 0.65);
      off = amp * env * ((i % 2 ? 1 : -1) * (0.55 + 0.45 * hsh(i * 3.1 + L * 0.01)) + 0.35 * (hsh(i * 7.7 + 2) - 0.5));
      qx = dx * tt + px * off; qy = dy * tt + py * off;
      pts.push([qx, qy]);
      if (i === Math.round(n * 0.55)) { bx = qx; by = qy; bi = i; }
    }
    pts.push([dx, dy]);
    var d = 'M' + pts.map(function (q) { return r2(q[0]) + ' ' + r2(q[1]); }).join(' L');
    // galho lateral
    var galho = '';
    if (L > 260 && bi > 0) {
      var lado = hsh(L * 0.37) > 0.5 ? 1 : -1, gl = Math.min(210, L * 0.3);
      var fdx = ux * 0.22 + px * lado * 0.98, fdy = uy * 0.22 + py * lado * 0.98;
      var fl = Math.sqrt(fdx * fdx + fdy * fdy) || 1, fux = fdx / fl, fuy = fdy / fl;
      var gdx = fux * gl, gdy = fuy * gl, gpx = -fuy, gpy = fux;
      galho = 'M' + r2(bx) + ' ' + r2(by);
      for (var j = 1; j <= 4; j++) {
        var gt = j / 4, go = (j < 4 ? (j % 2 ? 1 : -1) : 0) * 0.13 * gl * Math.sin(Math.PI * gt);
        galho += ' L' + r2(bx + gdx * gt + gpx * go) + ' ' + r2(by + gdy * gt + gpy * go);
      }
    }
    // envelope: aparece rapido, pisca, apaga no fim
    var entra = lim(p / 0.1, 0, 1);
    var e = Math.max(0.01, 0.45 + 0.55 * pop(entra));
    var op = lim(entra * (1 - lim((p - 0.62) / 0.38, 0, 1)), 0, 1) * (0.8 + 0.2 * Math.sin(p * Math.PI * 6));
    if (op <= 0.01) return '';
    op = r2(op);
    var wO = r2(34 * k), wY = r2(24 * k), wW = r2(9.5 * k), wG = r2(74 * k);
    var id = 'fxRaio' + (Math.round(Math.abs(x1 * 3 + y1 * 7 + x2 * 11 + y2 * 13 + L)) % 99731);
    var mx = Math.min(0, dx) - 260, my = Math.min(0, dy) - 260;
    var filtro = '<defs><filter id="' + id + '" filterUnits="userSpaceOnUse" x="' + r2(mx) + '" y="' + r2(my) + '" width="' + r2(Math.abs(dx) + 520) + '" height="' + r2(Math.abs(dy) + 520) + '" color-interpolation-filters="sRGB">' +
      '<feGaussianBlur stdDeviation="' + r2(20 * k) + '"/></filter></defs>';
    var g = ' fill="none" stroke-linejoin="round" stroke-linecap="round"';
    var s = '<g transform="translate(' + r2(x1) + ' ' + r2(y1) + ') scale(' + r2(e) + ')" opacity="' + op + '" pointer-events="none">' + filtro +
      '<g filter="url(#' + id + ')"><path d="' + d + (galho ? ' ' + galho : '') + '" stroke="#FFE45C" stroke-width="' + wG + '"' + g + ' opacity="0.85"/></g>' +
      '<path d="' + d + '" stroke="' + COR + '" stroke-width="' + wO + '"' + g + ' opacity="0.9"/>' +
      '<path d="' + d + '" stroke="#FFD60A" stroke-width="' + wY + '"' + g + '/>' +
      '<path d="' + d + '" stroke="#FFFDE7" stroke-width="' + wW + '"' + g + '/>';
    if (galho) {
      s += '<path d="' + galho + '" stroke="' + COR + '" stroke-width="' + r2(wO * 0.62) + '"' + g + ' opacity="0.9"/>' +
        '<path d="' + galho + '" stroke="#FFD60A" stroke-width="' + r2(wY * 0.62) + '"' + g + '/>' +
        '<path d="' + galho + '" stroke="#FFFDE7" stroke-width="' + r2(wW * 0.62) + '"' + g + '/>';
    }
    return s + '</g>';
  }

  // chuva diagonal (~45 graus) ciano-clara translucida cobrindo a tela 1080x1920 (extra fora da camera); forca 0..1
  function chuva(t, forca) {
    var f = lim(+forca || 0, 0, 1);
    if (f <= 0) return '';
    t = num(t, 0);
    var qtd = Math.round(30 + 150 * f), i;
    var s = '<g pointer-events="none" transform="rotate(45 540 960)" fill="none" stroke="#BFEAFF" stroke-linecap="round">';
    for (i = 0; i < qtd; i++) {
      var x = 540 - 1080 + 2160 * hsh(i * 1.37 + 0.71);
      var v = 0.85 + 0.75 * hsh(i * 2.91 + 5.3);                       // ciclos por segundo
      var y = -340 + frac(hsh(i * 5.17 + 9.1) + t * v) * 2840;
      var comp = 70 + 120 * hsh(i * 3.73 + 1.9) + 40 * (v - 0.85);
      var w = r2((3 + 5 * hsh(i * 4.19 + 2.2)) * (0.55 + 0.45 * f));
      var op = r2(lim((0.22 + 0.38 * hsh(i * 6.31 + 3.3)) * (0.45 + 0.75 * f), 0.05, 0.72));
      s += '<line x1="' + r2(x) + '" y1="' + r2(y) + '" x2="' + r2(x) + '" y2="' + r2(y + comp) + '" stroke-width="' + w + '" opacity="' + op + '"/>';
    }
    return s + '</g>';
  }

  window.Fx = { camera: camera, whip: whip, legenda: legenda, titulo: titulo, circulo: circulo, impacto: impacto, texto: texto, vinheta: vinheta,
    estouro: estouro, arrebenta: arrebenta, contador: contador, velocidade: velocidade, tom: tom, coracao: coracao, raio: raio, chuva: chuva };
})();
