// Export final do sono: node shorts/sono/exporta.mjs quadros <pasta> | monta <pasta> <saida.mp4>
// cena.html?render=1 (sombras suaves + AO + luzes acesas à noite) aplica edicoes.json sozinha; 1080x1920, 30 fps, som/mix_final.wav.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import {spawn,execFileSync} from 'child_process';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..'), FPS=30,W=1080,H=1920,DUR=64.3,N=Math.round(DUR*FPS);
const [,,cmd,...a]=process.argv;const nome=(d,g)=>`${d}/f${String(g).padStart(5,'0')}.jpg`;
if(cmd==='worker'){const [g0,g1,out]=[+a[0],+a[1],a[2]];const {chromium}=createRequire(root+'/base/ferramentas/comum.mjs')('playwright');
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('ERRO',e.message));
 await p.route('http://local/**',r=>{const f=path.join(root,decodeURIComponent(new URL(r.request().url()).pathname));const ext=f.split('.').pop();if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({path:f,contentType:{js:'text/javascript',html:'text/html',json:'application/json'}[ext]||'application/octet-stream'});});
 await p.goto(`http://local/shorts/sono/cena.html?w=${W}&h=${H}&render=1`);await p.waitForFunction('window.pronto',null,{timeout:300000});
 if(!await p.evaluate('!!window.__edicoes'))throw new Error('edicoes.json não aplicado');
 for(let g=g0;g<g1;g++){const f=nome(out,g);if(fs.existsSync(f)&&fs.statSync(f).size)continue;await p.evaluate(t=>window.renderAt(t),g/FPS);await p.screenshot({path:f+'.tmp',type:'jpeg',quality:95});fs.renameSync(f+'.tmp',f);}
 await b.close();process.exit(0);}
if(cmd==='quadros'){const {exigeRegras}=await import(root+'/base/ferramentas/confere-regras.mjs');await exigeRegras('shorts/sono/cena.html');/* trava: ❌ nas regras = não exporta */const out=path.resolve(a[0]);fs.mkdirSync(out,{recursive:true});const P=+(process.env.PROC||4),jobs=[];for(let g=0;g<N;g+=120)jobs.push([g,Math.min(N,g+120)]);
 let i=0;const roda=()=>new Promise(ok=>{const nx=()=>{if(i>=jobs.length)return ok();const j=jobs[i++];const c=spawn('node',[new URL(import.meta.url).pathname,'worker',...j.map(String),out],{stdio:'inherit'});c.on('exit',code=>{console.log(new Date().toISOString(),'bloco',j.join('-'),'saída',code);nx();});};nx();});
 await Promise.all(Array.from({length:P},roda));const falta=[...Array(N).keys()].filter(g=>!fs.existsSync(nome(out,g)));console.log('faltam',falta.length);}
if(cmd==='monta'){execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',String(FPS),'-i',path.resolve(a[0])+'/f%05d.jpg','-i',root+'/shorts/sono/som/mix_final.wav','-c:v','libx264','-profile:v','high','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',a[1]],{stdio:'inherit'});}
