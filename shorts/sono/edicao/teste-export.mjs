// Prova: editor (estúdio com o banco congelado, ids antigos traduzidos pelo editor) × exportação (cena.html + edicoes.json) nos mesmos tempos.
// Uso: node shorts/sono/edicao/teste-export.mjs <dump-db.jsonl>   (linhas {id,data} do db_list edicoes)
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
const { chromium } = createRequire('/home/user/claude-shorts/base/ferramentas/comum.mjs')('playwright');
const root='/home/user/claude-shorts', ed=root+'/shorts/sono/edicao';
const dump={};for(const l of fs.readFileSync(process.argv[2],'utf8').split('\n'))if(l.trim()){const d=JSON.parse(l);if(d.id&&d.data)dump[d.id]=d.data;}
const TT=[0.5,6,12.3,20,29.5,38,47,59.5];
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const serve=(c,dir)=>c.route('http://local/**',r=>{const f=path.join(dir,decodeURIComponent(new URL(r.request().url()).pathname));const ext=f.split('.').pop();if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({path:f,contentType:{js:'text/javascript',mjs:'text/javascript',html:'text/html',json:'application/json',mp3:'audio/mpeg'}[ext]||'application/octet-stream'});});
const MOCK=fs.readFileSync(ed+'/teste-banco.mjs','utf8').match(/const MOCK=(\(\)=>\{.*?\};)\n/s)[1];
const c1=await b.newContext({viewport:{width:1366,height:768}});await serve(c1,ed);await c1.route(/fonts\./,r=>r.fulfill({body:''}));
const p1=await c1.newPage();await p1.addInitScript(`localStorage.mock=${JSON.stringify(JSON.stringify(dump))};(${MOCK.replace(/;$/,'')})();`);
await p1.goto('http://local/index.html');await p1.waitForFunction(()=>document.getElementById('esp').hidden&&window.__ed,null,{timeout:120000});await p1.waitForTimeout(3000);
const c2=await b.newContext({viewport:{width:540,height:960}});await serve(c2,root);const p2=await c2.newPage();
await p2.goto('http://local/shorts/sono/cena.html?w=540&h=960');await p2.waitForFunction('window.pronto&&window.__edicoes',null,{timeout:120000});
const fr=await p1.$('#cena').then(e=>e.contentFrame());
const shot=(f,t)=>f.evaluate(t=>{window.renderAt(t);const c=document.querySelector('canvas');const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const g=o.getContext('2d');g.drawImage(c,0,0);return [...g.getImageData(0,0,o.width,o.height).data];},t);
const R=[];for(const t of TT){const a=await shot(fr,t),z=await shot(p2,t);let n=0,mx=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-z[i]),Math.abs(a[i+1]-z[i+1]),Math.abs(a[i+2]-z[i+2]));if(d){n++;mx=Math.max(mx,d);}}R.push({t,px_diferentes:n,maior_dif:mx,iguais:a.length===z.length});}
console.table(R);await b.close();
