// Teste dos efeitos Effekseer nativos (28/12/2026). Na raiz do repo: node base/estudio-edicao/teste-effekseer.cjs [prova.png]
// Cena teste-effekseer/cena.html: cada efeito some antes de ini, aparece em ini+0,5 s, e o mesmo t dá os MESMOS pixels em qualquer ordem.
// Também confere que o html-unico.sh/exportar-navegador.sh embutem tudo (pacote.js vai no esbuild; sem fetch de rede).
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),prova=process.argv[2];
const tipos={'.html':'text/html','.js':'text/javascript','.png':'image/png','.wasm':'application/wasm'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let falhas=0;const ok=(c,n)=>{console.log((c?'OK      ':'FALHOU  ')+n);if(!c)falhas++;};
 const abre=async q=>{const p=await b.newPage();p.on('pageerror',e=>{console.log('ERRO',e.message);falhas++;});await p.goto('http://localhost:'+srv.address().port+'/base/estudio-edicao/teste-effekseer/cena.html'+q);await p.waitForFunction(()=>window.pronto,null,{timeout:120000});return p;};
 const px=(p,t)=>p.evaluate(t=>{window.renderAt(t);const c=document.querySelector('canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;const g=k.getContext('2d');g.drawImage(c,0,0);return Array.from(g.getImageData(0,0,c.width,c.height).data);},t);
 const dif=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>12)n++;return n;};
 const nomes=await (await abre('?ef=')).evaluate(()=>window.__efk.nomes);for(const ef of nomes){const p=await abre('?ef='+ef);await p.evaluate(()=>window.__efk.limpa());
  const nada=await px(p,1.5);await p.evaluate(e=>window.__efk.toca(e,{pos:[0,2,0],ini:1}),ef);
  const antes=await px(p,.9),dur=await px(p,1.5),volta=await px(p,1.5),pula=await px(p,3.2),dur2=await px(p,1.5);
  const v=dif(nada,dur);ok(v>50,ef+': aparece em ini+0,5 s ('+v+' px mudaram)');ok(dif(nada,antes)===0,ef+': invisível antes de ini');
  const d=dif(dur,dur2);let ex=0;for(let i=0;i<dur.length;i++)if(dur[i]!==dur2[i])ex++;ok(ex===0&&dif(dur,volta)===0,ef+': t=1,5 igual depois de pular p/ 3,2 e voltar (determinístico, '+ex+' valores diferentes)');await p.close();}
 const fx=fs.readFileSync(path.join(__dirname,'efeitos-effekseer.js'),'utf8');ok(/from '\.\/effekseer\/pacote\.js'/.test(fx)&&!/fetch\(|XMLHttpRequest/.test(fx),'efeitos-effekseer.js só importa o pacote embutido (sem rede)');
 // HTML único de verdade (exportar-navegador.sh e html-unico.sh) aberto em file:// SEM rede: o efeito tem que aparecer
 {const os=require('os'),cp=require('child_process');const T=fs.mkdtempSync(path.join(os.tmpdir(),'efk-'));fs.writeFileSync(path.join(T,'cena.html'),fs.readFileSync(path.join(__dirname,'teste-effekseer/cena.html'),'utf8').replace("'../efeitos-effekseer.js'","'./efeitos-effekseer.js'"));
  fs.symlinkSync(path.join(root,'base'),path.join(T,'base'));fs.copyFileSync(path.join(__dirname,'estudio.html'),path.join(T,'index.html'));
  for(const [sh,saida,sel] of [['exportar-navegador.sh','exp.html',null],['html-unico.sh','uni.html','#cena']]){const o=path.join(T,saida);cp.spawnSync('bash',[path.join(__dirname,sh),T,o],{stdio:'ignore'});
   if(!fs.existsSync(o)){ok(false,sh+' não gerou o HTML');continue;}const p=await b.newPage();let rede=0;await p.route(/^https?:/,r=>{const u=r.request().url();if(!/effekseer|efk|wasm/i.test(u)){r.abort();return;}rede++;console.log('rede:',u);r.abort();});p.on('pageerror',e=>console.log('ERRO '+sh,e.message));await p.goto('file://'+o);
   const fr=async()=>sel?(await (await p.waitForSelector(sel)).contentFrame()):p.mainFrame();await p.waitForTimeout(500);const f=await fr();await f.waitForFunction(()=>window.renderAt&&window.__efk,null,{timeout:120000});
   const q=t=>f.evaluate(t=>{window.renderAt(t);const c=document.querySelector('canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;const g=k.getContext('2d');g.drawImage(c,0,0);return Array.from(g.getImageData(0,0,c.width,c.height).data);},t);
   const v=dif(await q(.9),await q(1.5));ok(v>50&&!rede,sh+': HTML único offline mostra os efeitos ('+v+' px mudaram, '+rede+' pedidos de rede)');await p.close();}
  fs.rmSync(T,{recursive:true,force:true});}
 ok(/effekseer/.test(fs.readFileSync(path.join(__dirname,'estudio.html'),'utf8').match(/function efeitoDeLuz[^\n]*/)[0]),'estúdio trata "efeitos effekseer" como efeito de luz (não selecionável)');
 if(prova){const im=[];for(const ef of nomes){const p=await abre('?ef='+ef);for(const t of [1.4,2.2])im.push([ef+' t='+t,await p.evaluate(t=>{window.renderAt(t);return document.querySelector('canvas').toDataURL();},t)]);await p.close();}
  const png=await (await b.newPage()).evaluate(async im=>{const L=await Promise.all(im.map(([n,s])=>new Promise(r=>{const i=new Image();i.onload=()=>r([n,i]);i.src=s;})));const w=270,h=480,c=document.createElement('canvas');c.width=w*Math.min(8,L.length);c.height=h*Math.ceil(L.length/8);const g=c.getContext('2d');
   L.forEach(([n,I],i)=>{const x=(i%8)*w,y=Math.floor(i/8)*h;g.drawImage(I,x,y,w,h);g.fillStyle='#fff';g.font='bold 15px sans-serif';g.fillText(n,x+6,y+20);});return c.toDataURL();},im);
  fs.writeFileSync(prova,Buffer.from(png.split(',')[1],'base64'));console.log('prova:',prova);}
 await b.close();srv.close();console.log(falhas?falhas+' FALHA(S) Effekseer':'EFFEKSEER OK');process.exit(falhas?1:0);})();
