/* Efeitos (window.Fx). Tudo devolve string SVG, funcao pura dos argumentos.
   p (0..1): circulo = cresce e fica completo em p=1; impacto e texto = vida inteira; em p<=0 os tres devolvem vazio (impacto e texto tambem em p>=1).
   estouro, arrebenta, coracao: p = vida inteira, vazio fora de 0<p<1. contador: fica completo em p=1. velocidade: p ciclico, ang em graus (0 = direita).
   respingo, poeira, brilho: p = vida inteira, vazio fora de 0<p<1.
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
  var TAM = 82, MAXW = 920, ctx = null;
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
    var s = '<g transform="translate(540 1350) scale(' + r2(e) + ')" font-family="' + FONTE + '" font-weight="900" font-size="' + tam +
      '" text-anchor="middle" stroke="' + '#000' + '" stroke-width="' + r2(tam * 0.3) + '" stroke-linejoin="round" paint-order="stroke">';
    linhas.forEach(function (l, n) {
      var y = r2((n - (linhas.length - 1) / 2) * alt + tam * 0.35);
      s += '<text y="' + y + '" xml:space="preserve" style="paint-order:stroke">' + l.map(function (k, m) {
        return '<tspan fill="' + (k === ativa ? '#FFD60A' : '#fff') + '">' + (m ? ' ' : '') + esc(txt[k]) + '</tspan>';
      }).join('') + '</text>';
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
    y = Math.min(num(y, 500), 1200 - 95 - w * 0.09); // nunca encosta na legenda (topo ~1230)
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

  /* ---------- promessa pesada ---------- */
  function bola(cx, cy, r, fill, extra) {
    return '<circle cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(Math.max(0, r)) + '" fill="' + fill + '"' + (extra || '') + '/>';
  }

  // (x,y) = ponto onde a pedra bate na agua; ocupa ~560x420 px
  function respingo(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    var i, s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')" stroke-linejoin="round" stroke-linecap="round" fill="none">';
    for (i = 0; i < 3; i++) { // ondas na superficie
      var q = lim((p - i * 0.16) / (1 - i * 0.16), 0, 1);
      if (q <= 0 || q >= 1) continue;
      var at = ' cx="0" cy="0" rx="' + r2(50 + 270 * saida(q)) + '" ry="' + r2(12 + 60 * saida(q)) + '" opacity="' + r2(1 - q) + '"';
      s += '<ellipse' + at + ' stroke="' + COR + '" stroke-width="17"/><ellipse' + at + ' stroke="#e9fbff" stroke-width="9"/>';
    }
    var h = Math.sin(Math.PI * lim(p / 0.6, 0, 1)); // coroa: sobe e desce
    if (h > 0.03) {
      var w = 100 + 90 * saida(p), d = 'M' + r2(-w) + ' 6';
      var pico = [0.55, 0.85, 0.65, 1, 0.7, 0.9, 0.5];
      for (i = 0; i < 7; i++) {
        var px = -w + (i + 0.5) * 2 * w / 7, ab = (i - 3) * 22 * h;
        d += ' Q' + r2(px - w / 10) + ' ' + r2(-40 * h) + ' ' + r2(px + ab) + ' ' + r2(-250 * pico[i] * h) +
          ' Q' + r2(px + w / 10) + ' ' + r2(-40 * h) + ' ' + r2(-w + (i + 1) * 2 * w / 7) + ' ' + r2(-30 * h);
      }
      d += ' L' + r2(w) + ' 6 Q0 ' + r2(56) + ' ' + r2(-w) + ' 6 Z';
      s += '<path d="' + d + '" fill="#a9e4f7" stroke="' + COR + '" stroke-width="7"/>' +
        '<path d="M' + r2(-w * 0.7) + ' 8 Q0 34 ' + r2(w * 0.7) + ' 8" stroke="#fff" stroke-width="13"/>';
    }
    for (i = 0; i < 16; i++) { // gotas em parabola
      var lado = (i - 7.5) / 7.5, vx = lado * (170 + (i * 71) % 110), vy = 560 + (i * 137) % 420;
      var gx = lado * 60 + vx * p * 1.15, gy = -vy * p + 820 * p * p;
      if (gy > 20 || p < 0.1) continue;
      var ang = Math.atan2(-vy + 1640 * p, vx * 1.15) * 180 / Math.PI - 90, rg = (11 + (i * 5) % 14) * (1 - 0.35 * p);
      s += '<path transform="translate(' + r2(gx) + ' ' + r2(gy) + ') rotate(' + r2(ang) + ')" d="M0 ' + r2(rg) + ' C' + r2(-rg * 1.3) + ' ' + r2(rg) + ' ' + r2(-rg * 0.8) + ' ' + r2(-rg * 0.4) + ' 0 ' + r2(-rg * 2) +
        ' C' + r2(rg * 0.8) + ' ' + r2(-rg * 0.4) + ' ' + r2(rg * 1.3) + ' ' + r2(rg) + ' 0 ' + r2(rg) + ' Z" fill="#a9e4f7" stroke="' + COR + '" stroke-width="6"/>';
    }
    return s + '</g>';
  }

  // (x,y) = ponto de impacto no chao; nuvem de ~700 px de largura + pedrinhas
  function poeira(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    var d = saida(p), op = r2(1 - lim((p - 0.55) / 0.45, 0, 1)), i, borda = '', miolo = '', s = '';
    for (i = 0; i < 12; i++) {
      var lado = i % 2 ? 1 : -1, k = (i >> 1) / 5;
      var cx = lado * (30 + (90 + 230 * k) * d), cy = -26 - 120 * (1 - k) * d - (i * 29) % 30;
      var r = (34 + (i * 17) % 30) * (0.5 + 0.8 * d) * (1 - 0.45 * lim((p - 0.5) / 0.5, 0, 1));
      borda += bola(cx, cy, r + 8, COR);
      miolo += bola(cx, cy, r, i % 3 ? '#dcc6a2' : '#ecdcbd');
    }
    for (i = 0; i < 8; i++) { // pedrinhas
      var a = -Math.PI * (0.12 + 0.76 * i / 7), v = 330 + (i * 113) % 170;
      var px = Math.cos(a) * v * p * 1.3, py = Math.sin(a) * v * p * 1.6 + 620 * p * p;
      if (py > 10) continue;
      s += '<path transform="translate(' + r2(px) + ' ' + r2(py) + ') rotate(' + r2((i % 2 ? 400 : -400) * p + i * 40) + ')" d="M-16 2 L-6 -15 L15 -9 L17 10 L-3 16 Z" fill="#9a8a78" stroke="' + COR + '" stroke-width="6"/>';
    }
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')" stroke-linejoin="round"><g opacity="' + op + '">' + borda + miolo + '</g>' + s + '</g>';
  }

  // lembranca: envolver a cena JA com camera (bordas em coordenadas de tela)
  function sepia(conteudo) {
    return '<defs><filter id="fxSepia" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720" color-interpolation-filters="sRGB">' +
      '<feColorMatrix type="matrix" values="0.38 0.59 0.14 0 0.03  0.31 0.53 0.12 0 0.01  0.21 0.39 0.09 0 0.01  0 0 0 1 0"/></filter>' +
      '<radialGradient id="fxSepiaLuz" gradientUnits="userSpaceOnUse" cx="540" cy="960" r="1100" gradientTransform="translate(540 960) scale(0.68 1) translate(-540 -960)">' +
      '<stop offset="0.66" stop-color="#fff6e0" stop-opacity="0"/><stop offset="0.86" stop-color="#fff6e0" stop-opacity="0.45"/><stop offset="1" stop-color="#fffaf0" stop-opacity="1"/></radialGradient></defs>' +
      '<g filter="url(#fxSepia)">' + conteudo + '</g>' +
      '<rect x="0" y="0" width="1080" height="1920" fill="url(#fxSepiaLuz)" pointer-events="none"/>';
  }

  // (x,y) = centro da transformacao; estrelinhas num raio de ~250 px
  function brilho(x, y, p) {
    p = p01(p);
    if (p <= 0 || p >= 1) return '';
    function faisca(cx, cy, r, giro, cor) {
      var k = r * 0.2;
      return '<path transform="translate(' + r2(cx) + ' ' + r2(cy) + ') rotate(' + r2(giro) + ')" d="M0 ' + r2(-r) + ' Q' + r2(k) + ' ' + r2(-k) + ' ' + r2(r) + ' 0 Q' + r2(k) + ' ' + r2(k) + ' 0 ' + r2(r) +
        ' Q' + r2(-k) + ' ' + r2(k) + ' ' + r2(-r) + ' 0 Q' + r2(-k) + ' ' + r2(-k) + ' 0 ' + r2(-r) + ' Z" fill="' + cor + '" stroke="' + COR + '" stroke-width="6"/>';
    }
    var d = saida(p), s = '<g transform="translate(' + r2(x) + ' ' + r2(y) + ')" stroke-linejoin="round">';
    if (p < 0.5) {
      var raio = r2(40 + 190 * saida(p / 0.5)), op = r2(1 - p / 0.5);
      s += '<circle r="' + raio + '" fill="#fff3b0" opacity="' + r2(op * 0.55) + '"/><circle r="' + raio + '" fill="none" stroke="#fff" stroke-width="14" opacity="' + op + '"/>';
    }
    for (var i = 0; i < 11; i++) {
      var q = lim((p - (i % 4) * 0.08) / (1 - (i % 4) * 0.08), 0, 1);
      var r = (30 + (i * 19) % 34) * Math.sin(Math.PI * q) * (1 + 0.15 * Math.sin(p * 40 + i));
      if (r < 5) continue;
      var a = i * 2.39996 + p * 1.2, dist = 60 + (100 + (i * 47) % 110) * d;
      s += faisca(Math.cos(a) * dist, Math.sin(a) * dist - 60 * p, r, (i % 2 ? 60 : -60) * p, i % 3 ? '#FFD60A' : '#fff');
    }
    return s + '</g>';
  }

  window.Fx = { camera: camera, whip: whip, legenda: legenda, circulo: circulo, impacto: impacto, texto: texto, vinheta: vinheta,
    estouro: estouro, arrebenta: arrebenta, contador: contador, velocidade: velocidade, tom: tom, coracao: coracao,
    respingo: respingo, poeira: poeira, sepia: sepia, brilho: brilho };
})();
