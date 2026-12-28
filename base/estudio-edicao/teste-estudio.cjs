// Teste do Estúdio (27/12, pedido do Asaiah): toda correção do estúdio fica no estudio.html e é conferida aqui.
// Uso: servir a pasta montada (como no html-unico) com o estudio.html + gancho __T (o script injeta sozinho) e rodar:
//   node base/estudio-edicao/teste-estudio.cjs <pasta>   → sobe um servidor, testa e diz OK/FALHOU em cada item.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const dir=process.argv[2];if(!dir){console.log('uso: node teste-estudio.cjs <pasta montada>');process.exit(1);}
const est=fs.readFileSync(path.join(__dirname,'estudio.html'),'utf8'),i=est.lastIndexOf('</script>'),j=est.lastIndexOf('}',i);
const html=est.slice(0,j)+"window.__T={g:()=>({W,C,PECAS,TH}),puxa,gira,snapDe,ren,pivo,setDr:v=>{dr=v},setCh:v=>{chaves=v},vai,mex:()=>mex,orb:()=>orb};\n"+est.slice(j);
const tipos={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.mp3':'audio/mpeg','.png':'image/png','.md':'text/plain'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/'||u==='/index.html'){r.writeHead(200,{'content-type':'text/html'});return r.end(html);}
 const f=path.join(dir,u);fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':tipos[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(0);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1366,height:640}});let falhas=0;p.on('pageerror',e=>{console.log('ERRO na página',e.message,(e.stack||'').split('\n').slice(0,3).join(' | '));falhas++;});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__T&&__T.g().W&&__T.g().PECAS.size>5,null,{timeout:150000});
 const r=await p.evaluate(()=>{const {PECAS,TH,W}=__T.g(),out=[];const top=o=>{while(o.parent&&!o.parent.isScene)o=o.parent;return o;};
  const ok=(n,c,d)=>out.push([c,n+(d?' — '+d:'')]);const limpa=()=>{for(const c in __T.mex())delete __T.mex()[c];__T.ren();};
  const acha=(n,g)=>[...PECAS].find(([k,P])=>P.nome===n&&(!g||top(P.o)===g));const cm=(a,b)=>(a.distanceTo(b)*100).toFixed(1);
  const vai=(k,o,fn)=>{__T.setDr({});fn(__T.snapDe({k,o}));__T.ren();};
  W.renderAt(3);const ind=acha('Indicador esquerdo');if(!ind){ok('personagem com braços',false,'sem "Indicador esquerdo"');return out;}const g=top(ind[1].o);const P=n=>acha(n,g);const pv=n=>__T.pivo(P(n)[1].o);
  // 1 puxar o dedo traz mão/antebraço/braço, tronco parado
  {const a=['Mão esquerda','Antebraço esquerdo','Tronco'].map(pv),o0=pv('Ombro esquerdo');vai(ind[0],ind[1].o,S=>__T.puxa(S,new TH.Vector3(.12,.12,.05)));const d=['Mão esquerda','Antebraço esquerdo','Tronco'].map((n,i)=>cm(pv(n),a[i]));
   ok('puxar dedo leva mão e antebraço; tronco e ombro parados',d[0]>3&&d[1]>3&&d[2]<.5&&cm(pv('Ombro esquerdo'),o0)<Math.max(.5,d[0]*.05),'mão '+d[0]+' antebraço '+d[1]+' tronco '+d[2]+' ombro '+cm(pv('Ombro esquerdo'),o0)+' cm');limpa();}
  // 2 girar a palma leva os dedos
  {const pa=P('Palma direita'),i0=pv('Indicador direito'),a0=pv('Antebraço direito');if(pa){vai(pa[0],pa[1].o,S=>__T.gira(S,new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1,0,0),.8)));ok('girar palma leva dedos',cm(pv('Indicador direito'),i0)>2&&cm(pv('Antebraço direito'),a0)<.5,'indicador '+cm(pv('Indicador direito'),i0)+' cm');limpa();}}
  // 3 girar o dedo não mexe a mão
  {const m0=pv('Mão direita'),k=P('Indicador direito');vai(k[0],k[1].o,S=>__T.gira(S,new TH.Quaternion().setFromAxisAngle(new TH.Vector3(1,0,0),.8)));ok('girar dedo não mexe a mão',cm(pv('Mão direita'),m0)<.3,'mão '+cm(pv('Mão direita'),m0)+' cm');limpa();}
  // 4 pé leva canela e joelho
  {const c0=pv('Canela esquerda'),k=P('Pé esquerdo');vai(k[0],k[1].o,S=>__T.puxa(S,new TH.Vector3(0,.15,.1)));ok('puxar pé leva canela',cm(pv('Canela esquerda'),c0)>3,'canela '+cm(pv('Canela esquerda'),c0)+' cm');limpa();}
  // 5 olho: fecha sem sair do lugar e mostra o risco
  {const o=P('Olho direito'),pa=P('Pálpebra direita (fechada)');if(o&&pa){const p0=__T.pivo(o[1].o);vai(o[0],o[1].o,S=>__T.puxa(S,new TH.Vector3(0,-.07,0)));ok('olho fecha no lugar e mostra o risco',cm(__T.pivo(o[1].o),p0)<.3&&!o[1].o.visible&&pa[1].o.visible);limpa();}}
  // 6 pupila presa no olho
  {const pu=P('Pupila direita');if(pu){const p0=__T.pivo(pu[1].o);vai(pu[0],pu[1].o,S=>__T.puxa(S,new TH.Vector3(.3,.3,0)));ok('pupila anda presa dentro do olho',cm(__T.pivo(pu[1].o),p0)<(()=>{const b=P('Branco do olho direito');const v=new TH.Vector3();b[1].o.getWorldScale(v);return Math.max(v.x,v.y)*100*1.2;})(),'andou '+cm(__T.pivo(pu[1].o),p0)+' cm de 42');limpa();}}
  // 7 boca abre (troca o risco) e fecha
  {const bo=P('Boca'),ab=P('Boca aberta (dentes)'),li=P('Lábios (boca fechada)');if(bo&&ab&&li){vai(bo[0],bo[1].o,S=>__T.puxa(S,new TH.Vector3(0,-.08,0)));const a1=ab[1].o.visible&&!li[1].o.visible;vai(bo[0],bo[1].o,S=>__T.puxa(S,new TH.Vector3(0,.05,0)));ok('boca abre (risco some) e fecha (risco volta)',a1&&!ab[1].o.visible&&li[1].o.visible);limpa();}}
  {let l=null;__T.g().C.cena.traverse(o=>{if(!l&&o.isDirectionalLight&&o.castShadow)l=o;});if(l){W.renderAt(3);const c=l.shadow.camera;ok('sombra nítida nativa (mapa 8192, caixa sempre ±8, sem borda)',l.shadow.mapSize.x>=8192&&c.right-c.left===16&&c.top-c.bottom===16,'mapa '+l.shadow.mapSize.x+' caixa '+(c.right-c.left));}}
  return out;});
 for(const [c,n] of r){console.log((c?'OK      ':'FALHOU  ')+n);if(!c)falhas++;}
 await p.waitForTimeout(1500);const [mb,ih]=await p.evaluate(()=>{const bs=[...document.querySelectorAll('main>section button')].filter(x=>x.offsetParent&&/Tocar|quadro|Visão livre|Som/.test(x.textContent));return [Math.max(...bs.map(x=>x.getBoundingClientRect().bottom)),innerHeight];});const bt=mb<=ih;console.log((bt?'OK      ':'FALHOU  ')+'botões Tocar/quadro/Som/Visão livre cabem na tela (1366×640) — '+mb.toFixed(0)+' de '+ih+' px');if(!bt)falhas++;
 // câmera livre igual ao Blender + seleção pela câmera livre
 {const lv=await p.$('#livre');if(lv){await lv.click();await p.waitForTimeout(300);const bx=await p.locator('#arrasto').boundingBox();const cx=bx.x+bx.width/2,cy=bx.y+bx.height/2;
  const cam=()=>p.evaluate(()=>{const c=__T.g().C.camera,T=__T.g().TH;return {p:c.position.toArray(),r:new T.Vector3(1,0,0).applyQuaternion(c.quaternion).toArray(),u:new T.Vector3(0,1,0).applyQuaternion(c.quaternion).toArray(),d:c.position.length()};});
  const arr=async(dx,dy,btn)=>{const a=await cam();await p.mouse.move(cx,cy);await p.mouse.down({button:btn});await p.mouse.move(cx+dx,cy+dy,{steps:5});await p.mouse.up({button:btn});const z=await cam();const d=z.p.map((v,i)=>v-a.p[i]);return [d.reduce((s,v,i)=>s+v*a.r[i],0),d.reduce((s,v,i)=>s+v*a.u[i],0)];};
  const [l1]=await arr(100,0,'right');const [,u1]=await arr(0,-100,'right');const ok1=l1<-.01&&u1<-.01;console.log((ok1?'OK      ':'FALHOU  ')+'Visão livre: arrastar p/ direita vai p/ esquerda, p/ cima vai p/ baixo — '+l1.toFixed(2)+' '+u1.toFixed(2));if(!ok1)falhas++;
  const [l2]=await arr(150,0,'middle');const c0=await cam();const fw=await p.evaluate(()=>{const c=__T.g().C.camera;return new (__T.g().TH.Vector3)(0,0,-1).applyQuaternion(c.quaternion).toArray();});await p.mouse.move(cx,cy);await p.mouse.wheel(0,-100);await p.waitForTimeout(200);const c1=await cam();const an=c1.p.reduce((s,v,i)=>s+(v-c0.p[i])*fw[i],0);const ok2=Math.abs(l2)>.1&&an>.05;console.log((ok2?'OK      ':'FALHOU  ')+'Visão livre: rodinha apertada orbita, rodinha anda para frente — '+an.toFixed(2)+' m');if(!ok2)falhas++;
  const alvo=await p.evaluate(()=>{const {C,PECAS,TH}=__T.g();const r=document.getElementById('arrasto').getBoundingClientRect();const rc=new TH.Raycaster();const ms=[];C.cena.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o);});
   for(let y=-.6;y<=.6;y+=.15)for(let x=-.6;x<=.6;x+=.15){rc.setFromCamera(new TH.Vector2(x,y),C.camera);const h=rc.intersectObjects(ms,false)[0];if(!h)continue;const P=[...PECAS.values()].find(P=>P.o===h.object);if(P)return {x:r.left+(x+1)/2*r.width,y:r.top+(1-y)/2*r.height,n:P.nome};}return null;});
  if(alvo){await p.mouse.click(alvo.x,alvo.y);await p.waitForTimeout(200);const sn=await p.evaluate(()=>document.getElementById('selNome').textContent);const ok3=/Selecionado/.test(sn);console.log((ok3?'OK      ':'FALHOU  ')+'clique pega a peça vista na Visão livre — '+alvo.n+' → '+sn.slice(0,50));if(!ok3)falhas++;}
 }}
 // efeito transparente (luz volumétrica, halo) não rouba o clique
 {const pts=await p.evaluate(()=>{const {C,TH}=__T.g();const r=document.getElementById('arrasto').getBoundingClientRect();const rc=new TH.Raycaster();const ms=[];C.cena.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o);});const out=[];
  for(let y=-.8;y<=.8;y+=.1)for(let x=-.8;x<=.8;x+=.1){rc.setFromCamera(new TH.Vector2(x,y),C.camera);const h=rc.intersectObjects(ms,false);const m=h[0]&&[].concat(h[0].object.material)[0];if(m&&m.transparent&&(m.isShaderMaterial||m.opacity<.5)&&h.length>1)out.push({x:r.left+(x+1)/2*r.width,y:r.top+(1-y)/2*r.height,n:h[0].object.parent.name||h[0].object.name});}return out.slice(0,6);});
  if(pts.length){let ruim=0,ult='';for(const q of pts){await p.mouse.click(q.x,q.y);await p.waitForTimeout(120);ult=await p.evaluate(()=>document.getElementById('selNome').textContent);if(ult.includes(q.n)||!/Selecionado/.test(ult))ruim++;}const ok4=!ruim;console.log((ok4?'OK      ':'FALHOU  ')+'clique atravessa efeito transparente ('+pts[0].n+') — '+ult.slice(0,50));if(!ok4)falhas++;}
  else console.log('OK      clique atravessa efeito transparente — nenhum efeito nesta cena');}
 {const n=await p.evaluate(()=>[...__T.g().PECAS.values()].filter(P=>{for(let y=P.o;y;y=y.parent)if(/volum|halo|brilho/i.test(y.name||''))return true;return false;}).length);console.log((n?'FALHOU  ':'OK      ')+'efeitos de luz fora dos controles — '+n+' na lista');if(n)falhas++;}
 // aplicar-edicoes.js é a fonte única: o estudio.html leva cópia exata, e o export (exportar-edicoes.js) aplica igual ao estúdio
 {const frag=fs.readFileSync(path.join(__dirname,'aplicar-edicoes.js'),'utf8');const igual=est.includes('// <aplicar-edicoes>\n'+frag+'// </aplicar-edicoes>');console.log((igual?'OK      ':'FALHOU  ')+'estudio.html tem a cópia exata do aplicar-edicoes.js');if(!igual)falhas++;
  const fj=path.join(dir,'edicoes.json');let docs=fs.existsSync(fj)?JSON.parse(fs.readFileSync(fj,'utf8')):[];
  const amostra={id:'teste',t:1,ease:'suave',v:{}};docs=docs.length?docs:[amostra];
  const tts=[...new Set(docs.map(d=>+d.t||0))].slice(0,4).concat([1.5,35.8]);
  const pose=async(pg,docsOuNada)=>pg.evaluate(([tts,ks])=>{const W=window.__T?__T.g().W:window;const out=[];
   if(window.__T)__T.setCh(ks);for(const x of tts){if(window.__T)__T.vai(x);else W.renderAt(x);const ps={};for(const d of ks)for(const c in d.v){const k=c.slice(0,c.lastIndexOf('.'));if(ps[k])continue;let o=null;W.__cena.cena.traverse(y=>{if(!o&&window.__chaveObj(y)===k)o=y;});if(o){o.updateWorldMatrix(true,false);ps[k]=o.matrixWorld.elements.slice();}}out.push(ps);}return out;},[tts,docsOuNada]);
  const cObj='window.__chaveObj=o=>{const sl=s=>s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");const p=[];for(let y=o;y&&y.parent;y=y.parent)p.unshift(y.name||("#"+y.parent.children.indexOf(y)));return"o_"+sl(p.join(" "));};';
  await p.evaluate(cObj);
  // amostra própria (mão direita girada) se não houver edicoes.json
  if(docs[0]===amostra){const k=await p.evaluate(()=>[...__T.g().PECAS].find(([k,P])=>P.nome==='Mão direita')[0]);amostra.v[k+'.rx']=40;amostra.v[k+'.pz']=.05;}
  const ks=docs.map(d=>({id:d.id,t:+d.t||0,ease:d.ease||'suave',v:d.v||{},...(d.sub&&d.sub.length?{sub:d.sub}:{}),...(d.fim!=null?{fim:+d.fim}:{})}));
  const est1=await pose(p,ks);
  const p2=await b.newPage();await p2.goto('http://localhost:'+srv.address().port+'/cena.html?w=540&h=960&parado=1');await p2.waitForFunction(()=>window.renderAt&&window.__cena,null,{timeout:150000});await p2.evaluate(cObj);
  const sem=await pose(p2,ks);
  const mod=fs.readFileSync(path.join(__dirname,'exportar-edicoes.js'),'utf8').replace('__EDICOES__',JSON.stringify(docs)).replace('//__APLICAR_EDICOES__',frag)+'\nwindow.__ligaEd=ligaEdicoes;';
  await p2.addScriptTag({type:'module',content:mod});await p2.waitForFunction(()=>window.__ligaEd);await p2.evaluate(cObj);const n=await p2.evaluate(()=>window.__ligaEd(window));
  const exp=await pose(p2,ks);let dif=0,mexeu=0,nk=0;
  est1.forEach((ps,i)=>{for(const k in ps){nk++;const a=ps[k],e=exp[i][k],s0=sem[i][k];if(!e){dif=99;continue;}for(let j=0;j<16;j++){dif=Math.max(dif,Math.abs(a[j]-e[j]));mexeu=Math.max(mexeu,Math.abs(a[j]-s0[j]));}}});
  const okE=n>0&&nk>0&&dif<1e-5&&mexeu>1e-3;console.log((okE?'OK      ':'FALHOU  ')+'export aplica as chaves igual ao estúdio ('+n+' chaves, '+nk+' poses, '+tts.length+' tempos) — diferença '+dif.toExponential(1)+', sem chaves seria '+mexeu.toFixed(3));if(!okE)falhas++;await p2.close();}
 // efeitos Effekseer nativos (fogo/raio/brilho): teste próprio, roda junto (pular com SEM_EFK=1)
 if(!process.env.SEM_EFK){const rr=require('child_process').spawnSync(process.execPath,[path.join(__dirname,'teste-effekseer.cjs')],{stdio:['ignore','pipe','inherit'],encoding:'utf8'});process.stdout.write((rr.stdout||'').split('\n').filter(l=>!/GL Driver/.test(l)).join('\n'));if(rr.status!==0)falhas++;}
 await b.close();srv.close();console.log(falhas?falhas+' FALHA(S)':'TUDO OK');process.exit(falhas?1:0);})();
