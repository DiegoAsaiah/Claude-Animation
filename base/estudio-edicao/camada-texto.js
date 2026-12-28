// Exportar: desenha no vídeo o que a cena mostra como TEXTO da página (título, legenda, selos: #tit, #leg, #card e
// qualquer outro elemento fixo por cima do canvas). Sem isto o MP4 sai só com o 3D, SEM LEGENDA (erro de 28/12/2026).
// O exportar-navegador.sh troca "vw" por px de 1080 e "fixed" por "absolute" no CSS da cena, então a página é
// montada no tamanho exato do vídeo (1080×1920) e aqui cada caixa e cada palavra é copiada 1:1 para o quadro.
const px = v => parseFloat(v) || 0;
function cor(c) { return c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c) ? c : null; }
function sombra(ctx, ts, k) {
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  if (!ts || ts === 'none') return;
  const m = /(rgba?\([^)]*\)|#\w+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/.exec(ts); if (!m) return;
  ctx.shadowColor = m[1]; ctx.shadowOffsetX = +m[2] * k; ctx.shadowOffsetY = +m[3] * k; ctx.shadowBlur = (+m[4] || 0) * k;
}
function opac(el) { let a = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) a *= +getComputedStyle(e).opacity; return a; }
function visivel(el) { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden') return false; } return true; }
export function camadas(tela, fora) {
  return [...document.body.children].filter(e => e !== tela && !fora.includes(e) && !/^(SCRIPT|STYLE|CANVAS)$/.test(e.tagName) && !e.querySelector('canvas'));
}
export function desenhaTexto(ctx, tela, raizes) {
  const R = tela.getBoundingClientRect(), kx = tela.width / R.width, ky = tela.height / R.height;
  ctx.save(); ctx.scale(kx, ky); ctx.translate(-R.left, -R.top);
  for (const raiz of raizes) {
    if (!visivel(raiz) || !raiz.textContent.trim()) continue;
    for (const el of [raiz, ...raiz.querySelectorAll('*')]) {
      const s = getComputedStyle(el), a = opac(el); if (a < .005 || !visivel(el)) continue;
      const b = el.getBoundingClientRect(); if (b.width < 1 || b.height < 1) continue;
      const fundo = cor(s.backgroundColor), borda = px(s.borderTopWidth) > 0 && cor(s.borderTopColor);
      if (fundo || borda) {
        const rr = Math.min(px(s.borderTopLeftRadius), b.height / 2, b.width / 2);
        ctx.globalAlpha = a; sombra(ctx, s.boxShadow, 1);
        ctx.beginPath(); ctx.roundRect(b.left, b.top, b.width, b.height, rr);
        if (fundo) { ctx.fillStyle = fundo; ctx.fill(); }
        sombra(ctx, 'none', 1);
        if (borda) { ctx.lineWidth = px(s.borderTopWidth); ctx.strokeStyle = borda; ctx.stroke(); }
      }
    }
    const it = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
    while ((n = it.nextNode())) {
      const el = n.parentElement, s = getComputedStyle(el), a = opac(el); if (a < .005 || !visivel(el) || !n.data.trim()) continue;
      const fs = px(s.fontSize), esc = el.getBoundingClientRect().height / (el.offsetHeight || 1) || 1;
      ctx.globalAlpha = a; ctx.fillStyle = s.color; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${(fs * esc).toFixed(2)}px ${s.fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = (px(s.letterSpacing) * esc) + 'px';
      const tsAll = s.textShadow && s.textShadow !== 'none' ? [...s.textShadow.matchAll(/(rgba?\([^)]*\)|#[0-9a-fA-F]+)\s+(-?[\d.]+)px\s+(-?[\d.]+)px(?:\s+([\d.]+)px)?/g)] : [];
      const up = s.textTransform === 'uppercase', re = /\S+/g; let m;
      while ((m = re.exec(n.data))) {
        const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length);
        const q = g.getBoundingClientRect(); if (q.width < .5) continue;
        const txt = up ? m[0].toUpperCase() : m[0], y = q.top + q.height / 2;
        if (tsAll.length > 1) {
          sombra(ctx, 'none', 1);
          for (const sh of tsAll) {
            ctx.fillStyle = sh[1];
            ctx.fillText(txt, q.left + (+sh[2]) * esc, y + (+sh[3]) * esc);
          }
          ctx.fillStyle = s.color;
          ctx.fillText(txt, q.left, y);
        } else {
          sombra(ctx, s.textShadow, 1);
          ctx.fillStyle = s.color;
          ctx.fillText(txt, q.left, y);
        }
      }
    }
  }
  ctx.restore(); ctx.globalAlpha = 1; sombra(ctx, 'none', 1);
}
