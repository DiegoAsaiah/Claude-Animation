/**
 * Movimento, easing, zoom perceptual, whip-pan, impacto e expressões 2D (para window.renderAt).
 *
 * Ideias consolidadas de haidrrrry/claude-remotion-skill (MIT) e artemnovitckii/claude-animation-skills (MIT).
 * Código escrito do zero. Funciona tanto em <script> no navegador quanto em Node (CommonJS / --teste).
 *
 * Unidades: TODO tempo em SEGUNDOS. Nosso padrão é 30 fps (FPS_PADRAO); quando algo depende de
 * quadros, o fps é parâmetro (opts.fps) com default 60 — nada aqui assume 30 fps.
 * Valores de referência (repos): whip-pan ~1500px em ~0,2s com blur ~8px (haidrrrry, 6 quadros@30),
 * 9 cópias com alpha 1/(k+1) (artemnovitckii); entrada escala 0.94→1, saída ~metade da entrada;
 * respiração escala 1±0.015 e ±3px depois de ~2s parado.
 *
 * Uso no HTML da cena:
 *   <script src="../../base/animacao-2d/movimento-2d.js"></script>
 *   // Disponível em window.Mov2D
 */
(function (root) {
  "use strict";

  const clamp01 = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t);
  const FPS_PADRAO = 30;
  // Converte quadros -> segundos (fps default 60). Útil para traduzir valores "em quadros" de referências.
  const quadros = (n, fps = FPS_PADRAO) => n / fps;

  // 1) Tabela pronta de easings (nunca usar movimento linear para entradas/câmera)
  const EASINGS = {
    entrada: (t) => {
      t = clamp01(t);
      return 1 - Math.pow(1 - t, 3); // easeOutCubic
    },
    saidaRapida: (t) => {
      t = clamp01(t);
      return t * t * t; // easeInCubic (acelera para sair)
    },
    suave: (t) => {
      t = clamp01(t);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // easeInOutCubic
    },
    rebote: (t) => {
      t = clamp01(t);
      const c1 = 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); // easeOutBack
    },
    elastico: (t) => {
      t = clamp01(t);
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
    },
  };

  // 2) Presets de spring analítico (subamortecido, determinístico para qualquer t em segundos)
  const SPRINGS = {
    firme: { stiffness: 220, damping: 24, mass: 1 },
    saltitante: { stiffness: 180, damping: 12, mass: 1 },
    suave: { stiffness: 120, damping: 20, mass: 1 },
    rapido: { stiffness: 320, damping: 26, mass: 0.8 },
  };

  function spring(tSec, preset = "firme") {
    if (tSec <= 0) return 0;
    const cfg = typeof preset === "string" ? SPRINGS[preset] || SPRINGS.firme : preset;
    const w0 = Math.sqrt(cfg.stiffness / cfg.mass);
    const zeta = cfg.damping / (2 * Math.sqrt(cfg.stiffness * cfg.mass));
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * tSec) * (Math.cos(wd * tSec) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * tSec));
    }
    return 1 - Math.exp(-w0 * tSec) * (1 + w0 * tSec);
  }

  // 3) Escala perceptual nos zooms (exponencial: velocidade aparente constante para o olho)
  function zoomPerceptual(de, para, t, easeFn = EASINGS.suave) {
    const u = easeFn(clamp01(t));
    return de * Math.pow(para / de, u);
  }

  // 4) Pausa imóvel após movimento rápido (segura o quadro para o olho assentar)
  // t, durMov e durPausa em segundos. Retorna progresso 0..1; durante a pausa retorna exatamente 1.
  function tempoComPausa(t, durMov, durPausa) { // eslint-disable-line no-unused-vars
    if (t <= 0) return 0;
    if (t >= durMov) return 1;
    return clamp01(t / durMov);
  }

  // 5) Entrada com 3 propriedades (opacidade + dy + escala) e saída mais rápida que a entrada
  // Tudo em segundos: entrada 0,65s (~20 quadros @30), saída = metade da entrada (máx. 0,33s).
  // escalaIni default 0.94 (motion-patterns do haidrrrry: 0.94→1).
  function entradaSaida(t, durTotal, opts = {}) {
    const durIn = opts.durEntrada ?? 0.65;
    const durOut = opts.durSaida ?? Math.min(durIn * 0.5, 0.33);
    const dyPx = opts.dy ?? 28;
    const escalaIni = opts.escalaIni ?? 0.94;

    if (t <= 0 || t >= durTotal) {
      return { opacidade: 0, dy: dyPx, escala: escalaIni };
    }
    if (t < durIn) {
      const u = EASINGS.rebote(t / durIn);
      const op = EASINGS.entrada(t / durIn);
      return {
        opacidade: clamp01(op),
        dy: dyPx * (1 - u),
        escala: escalaIni + (1 - escalaIni) * u,
      };
    }
    if (t > durTotal - durOut) {
      const u = EASINGS.saidaRapida((t - (durTotal - durOut)) / durOut);
      return {
        opacidade: clamp01(1 - u),
        dy: -dyPx * 0.6 * u,
        escala: 1 - (1 - escalaIni) * 0.7 * u,
      };
    }
    return { opacidade: 1, dy: 0, escala: 1 };
  }

  // 6) Whip-pan
  // Curva do whip: meia-duração de ida com easeIn (acelera) e volta/assentamento com easeOut.
  // progresso 0..1 -> {u: posição 0..1 da troca, forca: 0..1 (pico no meio)}.
  function curvaWhip(progresso) {
    const p = clamp01(progresso);
    const u = p < 0.5 ? 0.5 * EASINGS.saidaRapida(p * 2) : 0.5 + 0.5 * EASINGS.entrada((p - 0.5) * 2);
    return { u, forca: Math.sin(Math.PI * p) };
  }

  // 6a) Canvas 2D: 9 cópias deslocadas, alpha 1/(k+1) (motion blur barato).
  // desenharFn(ctx) desenha a cena no instante atual.
  function whipPan(ctx, desenharFn, progresso, opts = {}) {
    const copias = opts.copias ?? 9;
    const maxDx = opts.dx ?? 180;
    const maxDy = opts.dy ?? 0;
    const { forca } = curvaWhip(progresso);
    const passoDx = (maxDx * forca) / copias;
    const passoDy = (maxDy * forca) / copias;

    ctx.save();
    for (let k = 0; k < copias; k++) {
      ctx.save();
      ctx.globalAlpha = 1 / (k + 1); // cópia 0 nítida, rastro decai 1/2, 1/3...
      ctx.translate(-passoDx * k, -passoDy * k);
      desenharFn(ctx);
      ctx.restore();
    }
    ctx.restore();
  }

  // 6b) Whip-pan para cena DOM/Three: dá deslocamento + blur CSS em função do tempo (segundos).
  // tLocal = tempo desde o início do whip; dur default 0,4s (meia-duração 0,2s).
  // Retorna {ativo, progresso, u, dx, dy, blurPx, filtro, transform}; a cena aplica no elemento.
  // Defaults: 1500px de percurso total e blur máx. 8px (referência: ~6 quadros@30 = 0,2s por metade).
  function whipPanCSS(tLocal, opts = {}) {
    const dur = opts.dur ?? 0.4;
    const dist = opts.dist ?? 1500;
    const blurMax = opts.blur ?? 8;
    const ang = opts.angulo ?? 0; // 0 = para a esquerda (cena sai pela esquerda)
    if (tLocal <= 0 || tLocal >= dur) {
      return { ativo: false, progresso: tLocal <= 0 ? 0 : 1, u: tLocal <= 0 ? 0 : 1, dx: 0, dy: 0, blurPx: 0, filtro: "none", transform: "none" };
    }
    const { u, forca } = curvaWhip(tLocal / dur);
    // Primeira metade: cena antiga sai (0 -> -dist/2); segunda: nova entra (+dist/2 -> 0).
    const desl = u < 0.5 ? -dist * u : dist * (1 - u);
    const dx = desl * Math.cos(ang);
    const dy = desl * Math.sin(ang);
    const blurPx = blurMax * forca;
    return {
      ativo: true,
      progresso: tLocal / dur,
      u,
      dx,
      dy,
      blurPx,
      filtro: `blur(${blurPx.toFixed(2)}px)`,
      transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`,
    };
  }

  // 6c) Respiração de personagem/objeto parado: escala 1±0.015 e ±3px, entrando suave
  // depois de `apos` segundos parado (default 2s). tParado = segundos desde que parou.
  function respiracao(tParado, opts = {}) {
    const apos = opts.apos ?? 2;
    const periodo = opts.periodo ?? 3.2;
    const ampEsc = opts.escala ?? 0.015;
    const ampPx = opts.px ?? 3;
    if (tParado <= apos) return { escala: 1, dy: 0 };
    const fade = EASINGS.suave((tParado - apos) / 0.6);
    const s = Math.sin(((tParado - apos) / periodo) * Math.PI * 2);
    return { escala: 1 + ampEsc * s * fade, dy: -ampPx * s * fade };
  }

  // 7) Fórmula de impacto: impacto = estrela + tremida + flash (tDesdeImpacto e dur em segundos)
  // Retorna {tremidaX, tremidaY, flashAlpha} e desenha a estrela de impacto no ctx se fornecido.
  function impacto(tDesdeImpacto, ctx, x, y, opts = {}) {
    const dur = opts.dur ?? 0.35;
    if (tDesdeImpacto < 0 || tDesdeImpacto > dur) {
      return { tremidaX: 0, tremidaY: 0, flashAlpha: 0 };
    }
    const u = tDesdeImpacto / dur;
    const amp = (opts.tremida ?? 14) * Math.exp(-7 * u);
    const tremidaX = Math.sin(tDesdeImpacto * 95) * amp;
    const tremidaY = Math.cos(tDesdeImpacto * 115) * amp * 0.7;
    const flashAlpha = Math.max(0, 0.55 * (1 - u * 2.2));

    if (ctx) {
      const pontas = opts.pontas ?? 8;
      const raio = (opts.raio ?? 65) * EASINGS.entrada(Math.min(1, u * 2.4));
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = opts.cor ?? "#FFD60A";
      ctx.beginPath();
      for (let i = 0; i < pontas * 2; i++) {
        const r = i % 2 === 0 ? raio : raio * 0.42;
        const a = (i * Math.PI) / pontas;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    return { tremidaX, tremidaY, flashAlpha };
  }

  // 8) Expressões de rosto 2D: olhoEspiral, olhoX, sorrisoDeLado
  function olhoEspiral(ctx, cx, cy, raio, t = 0) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 6);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = Math.max(2, raio * 0.16);
    ctx.lineCap = "round";
    ctx.beginPath();
    const voltas = 2.2;
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * voltas * Math.PI * 2;
      const r = (i / 36) * raio;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }

  function olhoX(ctx, cx, cy, raio) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = Math.max(2, raio * 0.22);
    ctx.lineCap = "round";
    const r = raio * 0.68;
    ctx.beginPath();
    ctx.moveTo(-r, -r);
    ctx.lineTo(r, r);
    ctx.moveTo(r, -r);
    ctx.lineTo(-r, r);
    ctx.stroke();
    ctx.restore();
  }

  function sorrisoDeLado(ctx, cx, cy, largura) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = Math.max(2, largura * 0.12);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-largura * 0.45, 0);
    ctx.quadraticCurveTo(largura * 0.15, largura * 0.22, largura * 0.5, -largura * 0.28);
    ctx.stroke();
    ctx.restore();
  }

  const api = {
    FPS_PADRAO,
    quadros,
    curvaWhip,
    whipPanCSS,
    respiracao,
    EASINGS,
    SPRINGS,
    spring,
    zoomPerceptual,
    tempoComPausa,
    entradaSaida,
    whipPan,
    impacto,
    olhoEspiral,
    olhoX,
    sorrisoDeLado,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.Mov2D = api;
  }

  // Auto-teste via: node base/animacao-2d/movimento-2d.js --teste
  if (typeof process !== "undefined" && process.argv && process.argv.includes("--teste")) {
    const assert = require("assert");
    assert.strictEqual(EASINGS.entrada(0), 0);
    assert.strictEqual(EASINGS.entrada(1), 1);
    assert.strictEqual(EASINGS.saidaRapida(1), 1);
    // Zoom perceptual: ponto médio deve ser a média geométrica sqrt(de * para)
    const zm = zoomPerceptual(1, 4, 0.5, (x) => x);
    assert(Math.abs(zm - 2.0) < 1e-9);
    // Pausa após movimento rápido
    assert.strictEqual(tempoComPausa(0.5, 0.5, 0.3), 1);
    assert.strictEqual(tempoComPausa(0.75, 0.5, 0.3), 1);
    // Entrada anima 3 propriedades e saída é mais rápida
    const eMid = entradaSaida(0.3, 3.0);
    assert(eMid.opacidade > 0 && eMid.dy !== 0 && eMid.escala !== 1);
    const eStay = entradaSaida(1.5, 3.0);
    assert.deepStrictEqual(eStay, { opacidade: 1, dy: 0, escala: 1 });
    // Spring converge para 1
    assert(Math.abs(spring(2.0, "firme") - 1) < 1e-3);
    // Impacto retorna tremida e zera depois da duração
    const imp = impacto(0.05, null);
    assert(imp.flashAlpha > 0 && (imp.tremidaX !== 0 || imp.tremidaY !== 0));
    assert.deepStrictEqual(impacto(1.0, null), { tremidaX: 0, tremidaY: 0, flashAlpha: 0 });
    // Whip-pan CSS: parado fora da janela, blur no meio, volta a 0 no fim
    assert.strictEqual(whipPanCSS(0).ativo, false);
    const wm = whipPanCSS(0.2);
    assert(wm.ativo && Math.abs(wm.blurPx - 8) < 1e-9);
    assert.strictEqual(whipPanCSS(0.4).dx, 0);
    // Respiração: nada antes de 2s, ±1.5% depois
    assert.deepStrictEqual(respiracao(1.0), { escala: 1, dy: 0 });
    for (let t = 2; t < 10; t += 0.05) assert(Math.abs(respiracao(t).escala - 1) <= 0.015 + 1e-12);
    assert.strictEqual(quadros(30), 1);
    console.log("ok: todos os testes de movimento-2d.js passaram");
  }
})(typeof window !== "undefined" ? window : globalThis);
