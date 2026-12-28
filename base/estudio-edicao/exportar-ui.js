import { sombraNitida } from './sombra.js';
import { ligaEdicoes } from './edicoes.js';
import { camadas, desenhaTexto } from './camada-texto.js';
// Painel "Exportar" da página do exportar-navegador.sh: quadro a quadro com renderAt, H.264 por WebCodecs (placa de vídeo), mp4 sem som.
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
const FPS = __FPS__;
const box = document.createElement('div');
box.style.cssText = 'position:fixed;left:12px;top:12px;z-index:99;background:#fff8e0;border:3px solid #000;border-radius:12px;padding:12px 16px;font:600 18px system-ui;box-shadow:4px 4px 0 #000;max-width:340px';
box.innerHTML = '<div id="exI">Carregando a cena…</div><button id="exB" disabled style="font:700 20px system-ui;margin-top:8px;padding:8px 18px;border:3px solid #000;border-radius:10px;background:#ffd23f;cursor:pointer">Exportar</button>';
document.documentElement.appendChild(box);
const info = box.querySelector('#exI'), bt = box.querySelector('#exB');
const espera = () => new Promise(ok => { const v = () => window.pronto ? ok() : setTimeout(v, 300); v(); });
await espera();
const nEd = ligaEdicoes(window); // edicoes.json do estúdio: aplicado em todo renderAt
const tela = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
const ajustaTela = () => {
  const s = Math.min(1, (innerHeight - 24) / (tela.height || 1920), (innerWidth - 24) / (tela.width || 1080));
  document.documentElement.style.background = '#111';
  document.body.style.transformOrigin = 'top left';
  document.body.style.transform = `scale(${s})`;
  document.body.style.margin = `12px 0 0 ${Math.max(12, Math.round((innerWidth - (tela.width || 1080) * s) / 2))}px`;
  document.body.style.overflow = 'hidden';
};
ajustaTela();
addEventListener('resize', ajustaTela);
const comp = document.createElement('canvas'); comp.width = tela.width; comp.height = tela.height; const cx = comp.getContext('2d');
const textos = camadas(tela, [box]); // título, legenda e selos da cena: entram no quadro (sem isto o vídeo sai SEM LEGENDA)
const quadro = async t => { await window.renderAt(t); cx.drawImage(tela, 0, 0); desenhaTexto(cx, tela, textos); return comp; };
window.__quadro = quadro; // teste: base/estudio-edicao/teste-estudio.cjs confere a legenda no quadro exportado
const N = location.hash === '#teste' ? FPS * 3 : Math.round(window.DUR * FPS); // #teste = só 3 s, para conferir som e imagem rápido
info.textContent = `Pronto: ${N} quadros, ${tela.width}×${tela.height}, ${FPS} fps${nEd ? ', ' + nEd + ' chaves do estúdio' : ''}. Deixe esta aba aberta e na frente.`;
if (!('VideoEncoder' in window)) { info.textContent = 'Este navegador não tem WebCodecs: use o Chrome ou o Edge atualizado.'; }
else bt.disabled = false;
bt.onclick = async () => {
  bt.disabled = true; let erro = null; const t0 = performance.now();
  let wl = null; try { wl = await navigator.wakeLock?.request('screen'); } catch (e) {}
  try {
  let cfg = null;
  for (const hw of ['prefer-software', 'no-preference']) {
    for (const codec of ['avc1.640034', 'avc1.640032', 'avc1.64002a', 'avc1.4d0032', 'avc1.4d002a', 'avc1.42002a']) {
      for (const bitrate of [24e6, 14e6, 8e6]) {
        const c0 = { codec, width: tela.width, height: tela.height, bitrate, framerate: FPS, hardwareAcceleration: hw };
        const ok = await VideoEncoder.isConfigSupported(c0).catch(() => ({ supported: false }));
        if (ok && ok.supported) { cfg = c0; break; }
      }
      if (cfg) break;
    }
    if (cfg) break;
  }
  if (!cfg) { info.textContent = 'A placa não aceitou H.264 em ' + tela.width + '×' + tela.height + ' a ' + FPS + ' fps.'; bt.disabled = false; return; }
  const SONS = window.__SONS || [], SR = 48000; let pcm = null;
  if (SONS.length) { info.textContent = 'Misturando o som…'; const ac = new OfflineAudioContext(2, Math.ceil(window.DUR * SR), SR);
    for (const u of SONS) { const b = await ac.decodeAudioData(await (await fetch(u)).arrayBuffer()); const n = ac.createBufferSource(); n.buffer = b; n.connect(ac.destination); n.start(0); }
    pcm = await ac.startRendering(); for (let c = 0; c < 2; c++) { const d = pcm.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.max(-.89, Math.min(.89, d[i])); } }
  const aOk = pcm && (await AudioEncoder.isConfigSupported({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 }).catch(() => ({ supported: false }))).supported;
  const muxer = new Muxer({ target: new ArrayBufferTarget(), video: { codec: 'avc', width: tela.width, height: tela.height, frameRate: FPS }, ...(aOk ? { audio: { codec: 'aac', sampleRate: SR, numberOfChannels: 2 } } : {}), fastStart: 'in-memory' });
  if (aOk) { const ae = new AudioEncoder({ output: (c, m) => muxer.addAudioChunk(c, m), error: e => erro = e }); ae.configure({ codec: 'mp4a.40.2', sampleRate: SR, numberOfChannels: 2, bitrate: 192000 });
    const L = pcm.getChannelData(0), R = pcm.getChannelData(1), B = 1024;
    for (let i = 0; i < L.length; i += B) { const n = Math.min(B, L.length - i), d = new Float32Array(n * 2); d.set(L.subarray(i, i + n), 0); d.set(R.subarray(i, i + n), n);
      const ad = new AudioData({ format: 'f32-planar', sampleRate: SR, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i * 1e6 / SR), data: d }); ae.encode(ad); ad.close(); }
    await ae.flush(); }
  const enc = new VideoEncoder({ output: (c, m) => muxer.addVideoChunk(c, m), error: e => erro = e });
  enc.configure(cfg);
  sombraNitida(window.__cena);
  for (let g = 0; g < N; g++) {
    if (erro) { info.textContent = 'Erro: ' + erro.message; bt.disabled = false; return; }
    await quadro(g / FPS);
    const f = new VideoFrame(comp, { timestamp: Math.round(g * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(f, { keyFrame: g % (FPS * 2) === 0 }); f.close();
    while (enc.encodeQueueSize > 6) await new Promise(r => setTimeout(r, 5));
    if (g % 10 === 0) { const s = (performance.now() - t0) / 1000, falta = s / (g + 1) * (N - g - 1); info.textContent = `Quadro ${g + 1}/${N} · ${(s / (g + 1)).toFixed(2)} s/quadro · faltam ~${Math.ceil(falta / 60)} min`; await new Promise(r => setTimeout(r, 0)); }
  }
  await enc.flush(); muxer.finalize();
  const blob = new Blob([muxer.target.buffer], { type: 'video/mp4' }), a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = (document.title || 'video').replace(/[^\w-]+/g, '_') + (aOk ? '.mp4' : '-sem-som.mp4'); a.click();
  info.textContent = `Pronto em ${((performance.now() - t0) / 60000).toFixed(1)} min: baixou o MP4 ${aOk ? 'COM som' : 'SEM som (este navegador não codifica AAC)'}. ${(blob.size / 1e6).toFixed(0)} MB.`;
  } catch (e) { info.textContent = 'Erro ao exportar: ' + (e && e.message || e); bt.disabled = false; }
  finally { try { await wl?.release(); } catch (e) {} }
};
