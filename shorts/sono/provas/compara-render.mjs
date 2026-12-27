// Prova do render final: 3 quadros (dia, noite, apagão) sem e com ?render=1, com tempo por quadro. Saída: provas/render_comparacao.jpg
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const { chromium } = createRequire('/home/user/claude-shorts/base/ferramentas/comum.mjs')('playwright');
const root='/home/user/claude-shorts', out=process.argv[2]||'/tmp', TT=[[13,'dia'],[20.5,'noite'],[33,'apagao']];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const tempos={};
for(const modo of ['','&render=1']){const c=await b.newContext({viewport:{width:1080,height:1920}});
 await c.route('http://local/**',r=>{const f=path.join(root,decodeURIComponent(new URL(r.request().url()).pathname));const ext=f.split('.').pop();if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({path:f,contentType:{js:'text/javascript',html:'text/html',json:'application/json'}[ext]||'application/octet-stream'});});
 const p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));await p.goto('http://local/shorts/sono/cena.html?w=1080&h=1920'+modo);await p.waitForFunction('window.pronto',null,{timeout:180000});
 for(const [t,n] of TT){const t0=Date.now();await p.evaluate(t=>window.renderAt(t),t);await p.screenshot({path:`${out}/${n}${modo?'_bonito':''}.jpg`,quality:90,type:'jpeg'});tempos[n+(modo?'_bonito':'')]=(Date.now()-t0)/1000;}
 await c.close();}
await b.close();console.log(tempos);
const f=TT.flatMap(([,n])=>[`${out}/${n}.jpg`,`${out}/${n}_bonito.jpg`]);
execFileSync('ffmpeg',['-y','-loglevel','error',...f.flatMap(x=>['-i',x]),'-filter_complex',f.map((_,i)=>`[${i}]scale=540:-1[v${i}]`).join(';')+';'+f.map((_,i)=>`[v${i}]`).join('')+`xstack=inputs=6:layout=0_0|w0_0|0_h0|w0_h0|0_h0+h1|w0_h0+h1[x];[x]transpose=0,transpose=3[o]`.replace('[x];[x]transpose=0,transpose=3[o]','[o]'),'-map','[o]','-q:v','3',root+'/shorts/sono/provas/render_comparacao.jpg']);
