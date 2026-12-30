// Render paralelo por faixa de quadros/shots usando base/captura.mjs.
// Ideia vinda do artemnovitckii/claude-animation-skills (MIT); código escrito do zero.
//
// Uso (na raiz do repo):
//   WORKERS=4 TELA=1 JPG=1 node base/ferramentas/captura-paralela.mjs animacoes/<nome>/index.html 1080 1920 8 30 ./quadros
//   node base/ferramentas/captura-paralela.mjs --teste
//
// Todas as variáveis de ambiente de captura.mjs funcionam (ESTILO, EXTRA, TELA, JPG, FINAL).
import { spawn } from 'child_process';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CAPTURA = path.resolve(__dirname, '../captura.mjs');

export function dividirFaixas(totalQuadros, workers) {
  const n = Math.max(1, Math.min(workers, totalQuadros));
  const faixas = [];
  const base = Math.floor(totalQuadros / n);
  let resto = totalQuadros % n;
  let ini = 0;
  for (let i = 0; i < n; i++) {
    const tam = base + (resto > 0 ? 1 : 0);
    if (resto > 0) resto--;
    faixas.push([ini, ini + tam]);
    ini += tam;
  }
  return faixas;
}

if (process.argv.includes('--teste')) {
  const f = dividirFaixas(10, 4);
  if (JSON.stringify(f) !== '[[0,3],[3,6],[6,8],[8,10]]') {
    throw new Error('Falha na divisão de faixas: ' + JSON.stringify(f));
  }
  console.log('ok: testes de captura-paralela.mjs passaram');
  process.exit(0);
}

const [, , pagina, W, H, dur, fps, out] = process.argv;
if (!pagina || !W || !H || !dur || !fps || !out) {
  console.error('Uso: WORKERS=4 node base/ferramentas/captura-paralela.mjs <pagina> <W> <H> <dur> <fps> <outdir>');
  process.exit(1);
}

// Se FINAL=1 ou render=1, confere regras UMA vez antes de abrir os workers em paralelo.
const envWorker = { ...process.env };
if (/render=1/.test(process.env.EXTRA || '') || process.env.FINAL) {
  const { exigeRegras } = await import('./confere-regras.mjs');
  await exigeRegras(pagina);
  delete envWorker.FINAL;
  if (envWorker.EXTRA) envWorker.EXTRA = envWorker.EXTRA.replace(/([?&])render=1(&?)/, '$1').replace(/[?&]$/, '');
}

const total = Math.round(Number(dur) * Number(fps));
const workers = Number(process.env.WORKERS || Math.min(4, os.cpus().length || 2));
const faixas = dividirFaixas(total, workers);
const t0 = Date.now();

console.log(`Render paralelo: ${total} quadros em ${faixas.length} workers...`);
await Promise.all(
  faixas.map(([ini, fim], idx) => new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [CAPTURA, pagina, W, H, dur, fps, out], {
      env: { ...envWorker, INI: String(ini), FIM: String(fim) },
      stdio: 'inherit',
    });
    p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Worker ${idx} (${ini}..${fim}) saiu com código ${code}`))));
  }))
);

console.log(`ok: ${total} quadros renderizados em ${((Date.now() - t0) / 1000).toFixed(1)}s (${faixas.length} workers)`);
