/* Efeitos (window.Fx). Tudo devolve string SVG, funcao pura dos argumentos.
   p (0..1): circulo = cresce e fica completo em p=1; impacto e texto = vida inteira; em p<=0 os tres devolvem vazio (impacto e texto tambem em p>=1).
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
    var s = '<g transform="translate(540 1520) scale(' + r2(e) + ')" font-family="' + FONTE + '" font-weight="900" font-size="' + tam +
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

  window.Fx = { camera: camera, whip: whip, legenda: legenda, circulo: circulo, impacto: impacto, texto: texto, vinheta: vinheta };
})();
