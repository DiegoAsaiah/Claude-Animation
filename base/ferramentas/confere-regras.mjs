// Trava de exportação (27/12/2026): roda o painel "Regras" do estúdio (base/estudio-edicao/estudio.html) com a cena, sem janela.
// Uso (na raiz): node base/ferramentas/confere-regras.mjs shorts/<video>/cena.html   -> imprime ✅/❌/⚠ e sai com 1 se houver ❌
// Usado sozinho pelo render final (base/captura.mjs com render=1 ou FINAL=1, shorts/*/exporta.mjs): com ❌ a exportação NÃO começa.
// Resultado guardado em <pasta da cena>/.regras.json com a "impressão digital" da cena + edicoes.json: se nada mudou, não confere de novo.
// Pular a trava: REGRAS=pular — só com ordem explícita do Asaiah (fica escrito no terminal).
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), E = '/base/estudio-edicao/';
const tipos = { js: 'text/javascript', mjs: 'text/javascript', html: 'text/html', md: 'text/markdown', mp3: 'audio/mpeg', wav: 'audio/wav', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', glb: 'model/gltf-binary', gltf: 'model/gltf+json', hdr: 'application/octet-stream' };

function digital(cena) {
  const h = crypto.createHash('sha256'), pasta = path.dirname(path.join(root, cena));
  for (const f of [path.join(root, cena), path.join(pasta, 'edicoes.json'), path.join(root, E, 'estudio.html')]) if (fs.existsSync(f)) h.update(fs.readFileSync(f));
  return h.digest('hex');
}

export async function confereRegras(cena, { cache = true } = {}) {
  cena = cena.replace(/^\/+/, '').replace(/\?.*$/, '');
  const arq = path.join(path.dirname(path.join(root, cena)), '.regras.json'), dg = digital(cena);
  if (cache && fs.existsSync(arq)) { const c = JSON.parse(fs.readFileSync(arq, 'utf8')); if (c.digital === dg) return c; }
  const { chromium } = createRequire(root + '/base/ferramentas/comum.mjs')('playwright');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 1500, height: 1000 } }), P = '/regras/', pasta = '/' + path.dirname(cena) + '/';
  const mapa = { [P + 'index.html']: process.env.ESTUDIO || E + 'estudio.html', /* ESTUDIO=/caminho/outro.html: comparar versões do estúdio (prova antes/depois) */ [P + 'cena.html']: '/' + cena, [P + 'efeitos.js']: E + 'efeitos.js', [P + 'regras-resumo.md']: E + 'regras-resumo.md' };
  await ctx.route('http://local/**', r => {
    let u = decodeURIComponent(new URL(r.request().url()).pathname);
    if (mapa[u]) u = mapa[u]; else if (u.startsWith(P)) { const resto = u.slice(P.length); u = fs.existsSync(path.join(root, pasta, resto)) ? pasta + resto : E + resto; }
    const f = path.join(root, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ path: f, contentType: tipos[f.split('.').pop()] || 'application/octet-stream' });
  });
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERRO na página:', e.message));
  await p.goto('http://local' + P + 'index.html');
  await p.waitForFunction(() => window.__regras && window.__regras.itens.length >= 6 && !window.__regras.rodando, null, { timeout: 1800000, polling: 1000 });
  const itens = await p.evaluate(() => window.__regras.itens.map(i => ({ st: i.st, nome: i.nome, txt: i.txt })));
  await b.close();
  const r = { cena, digital: dg, quando: new Date().toISOString(), ok: !itens.some(i => i.st === 'ruim'), itens };
  fs.writeFileSync(arq, JSON.stringify(r, null, 1)); return r;
}

const ic = { ok: '✅', ruim: '❌', aviso: '⚠', vai: '⏳' };
export function mostra(r) { console.log('Regras de ' + r.cena + ':\n' + r.itens.map(i => `${ic[i.st]} ${i.nome} — ${i.txt}`).join('\n')); }

// Chamado pelo render final: sai do processo se alguma regra estiver ❌.
export async function exigeRegras(cena) {
  if (process.env.REGRAS === 'pular') { console.log('⚠ TRAVA DAS REGRAS PULADA (REGRAS=pular) — só vale com ordem do Asaiah.'); return; }
  const r = await confereRegras(cena); mostra(r);
  if (!r.ok) { console.log('❌ Render final BLOQUEADO: corrija os itens ❌ acima (ou o Asaiah manda pular).'); process.exit(3); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const cena = process.argv[2]; if (!cena) { console.log('uso: node base/ferramentas/confere-regras.mjs <cena.html>'); process.exit(2); }
  const r = await confereRegras(cena, { cache: !process.env.DENOVO }); mostra(r); process.exit(r.ok ? 0 : 1);
}
