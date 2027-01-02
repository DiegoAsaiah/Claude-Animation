// uso: node storyboard.mjs <video.mp4> <pasta_saida_NOVA> [narracao.txt]
// quadros: a cada 0,5 s ate 3 s, depois a cada 1 s; tempo escrito no quadro; folhas 4x2
import { execFileSync as x } from 'child_process';
import { mkdirSync, existsSync, copyFileSync } from 'fs';
const [video, out, narr] = process.argv.slice(2);
if (!video || !out) { console.error('uso: node storyboard.mjs video.mp4 pasta_nova [narracao.txt]'); process.exit(1); }
if (existsSync(out)) { console.error('pasta ja existe: ' + out); process.exit(1); }
mkdirSync(out, { recursive: true });
const dur = +x('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video]);
const ts = [0, .5, 1, 1.5, 2, 2.5, 3]; for (let t = 4; t < dur; t++) ts.push(t);
ts.forEach((t, i) => x('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf',
  `scale=270:480,drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${t}s':x=6:y=6:fontsize=22:fontcolor=lime:box=1:boxcolor=black`,
  `${out}/q_${String(i).padStart(3, '0')}.jpg`]));
x('ffmpeg', ['-v', 'error', '-i', `${out}/q_%03d.jpg`, '-vf', 'tile=4x2:padding=6:color=red', '-q:v', '4', `${out}/folha_%02d.jpg`]);
if (narr) copyFileSync(narr, `${out}/narracao.txt`);
console.log('quadros', ts.length, 'duracao', dur.toFixed(1), '->', out);
