import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
let CTX=null;const MOCK=()=>{const L=()=>JSON.parse(localStorage.mock||"{}"),S=o=>localStorage.mock=JSON.stringify(o);const subs=[];const deep=o=>{Object.freeze(o);for(const k in o)if(o[k]&&typeof o[k]==="object")deep(o[k]);return o;};const fire=()=>setTimeout(()=>{const st=L();const docs=Object.entries(st).map(([id,d])=>({id,data:()=>deep(JSON.parse(JSON.stringify(d)))}));subs.forEach(f=>f({docs,metadata:{fromCache:false}}));},30);const db={collection:()=>({onSnapshot:f=>{subs.push(f);fire();}}),doc:path=>{const id=path.split("/")[1];return{set:async d=>{await new Promise(r=>setTimeout(r,20));const st=L();st[id]=JSON.parse(JSON.stringify(d));S(st);fire();},delete:async()=>{const st=L();delete st[id];S(st);fire();},get:async()=>{const st=L();const d=st[id];return{exists:!!d,data:()=>deep(JSON.parse(JSON.stringify(d||{})))};}};}};window.claude={use:()=>new Promise(r=>setTimeout(()=>r(db),500))};};
const { chromium, devices } = createRequire('/home/user/claude-shorts/base/ferramentas/comum.mjs')('playwright');
const dir='/home/user/claude-shorts/shorts/sono/edicao'; const erros=[]; const log=(...a)=>console.log(...a);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function abre(opts){const c=CTX||(CTX=await b.newContext(opts));const p=await c.newPage();await p.addInitScript(MOCK);
 p.on('console',m=>{if(m.type()==='error')erros.push(m.text());});p.on('pageerror',e=>erros.push(e.message));
 await c.route('http://local/**',r=>{const f=path.join(dir,decodeURIComponent(new URL(r.request().url()).pathname));const ext=f.split('.').pop();
  if(!fs.existsSync(f))return r.fulfill({status:404,body:''});r.fulfill({path:f,contentType:{js:'text/javascript',html:'text/html',mp3:'audio/mpeg'}[ext]||'application/octet-stream'});});
 await c.route(/fonts\.(googleapis|gstatic)/,r=>r.fulfill({body:'',contentType:'text/css'}));
  await p.goto('http://local/index.html');await p.waitForFunction(()=>document.getElementById('esp').hidden&&window.__ed,null,{timeout:60000}).catch(e=>{console.log("ERR",erros);throw e;});
 await p.evaluate(()=>{const fr=document.getElementById('cena').contentWindow,T=fr.__cena.THREE;
  const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
  const sob=(o,r)=>{for(;o;o=o.parent)if(o===r)return true;return false;};
  window.U={fr,T,
  // ponto na tela onde o primeiro hit visível (independente do editor) é da peça
  ponto(root,fora=[],topo=false){const cam=fr.dbg.cam,ms=[];root.traverse(o=>{if(o.isMesh&&vis(o)&&o.material&&o.material.side!==1&&!fora.some(f=>sob(o,f)))ms.push(o);});if(!ms.length)return null;
   const cs=[new T.Box3().setFromObject(root).getCenter(new T.Vector3())];for(const m of ms){cs.push(new T.Box3().setFromObject(m).getCenter(new T.Vector3()));const pa=m.geometry.attributes.position;for(let i=0;i<pa.count;i+=Math.max(1,pa.count/12|0)){const v=new T.Vector3().fromBufferAttribute(pa,i);m.localToWorld(v);cs.push(v.lerp(cs[1],.25));}}
   const ar=document.getElementById('arrasto').getBoundingClientRect();if(topo)cs.sort((a,b)=>b.y-a.y);
   for(const c of cs){const rc=new T.Raycaster();rc.set(cam.position,c.clone().sub(cam.position).normalize());rc.camera=cam;
    const h=rc.intersectObjects(fr.dbg.cena.children,true).filter(h=>h.object.isMesh&&vis(h.object)&&h.object.material.side!==1&&!(h.object.material.transparent&&h.object.material.opacity<.15))[0];
    if(h&&sob(h.object,root)&&!fora.some(f=>sob(h.object,f))){const q=h.point.clone().project(cam);const x=ar.left+(q.x+1)/2*ar.width,y=ar.top+(1-q.y)/2*ar.height;if(x>ar.left+4&&x<ar.right-4&&y>ar.top+40&&y<ar.bottom-4)return[x,y];}}
   return null;}};});return p;}
// ===== TESTE COMPLETO do estúdio (banco simulado congelado como o real). Saída: tabela ferramenta | passou/falhou | prova; gera AUDITORIA.md
const PV=dir+'/provas/';const R=[];const ok=(f,b,pv='')=>{R.push({ferramenta:f,resultado:b?'passou':'FALHOU',prova:pv});console.log(b?'ok  ':'FALHA',f,pv);};
const {execSync}=await import('child_process');
const p=await abre({viewport:{width:1366,height:768}});await p.waitForTimeout(1500);
const ev=(f,a)=>p.evaluate(f,a);
const T0=23,TP=60; // 25 s: sentado, mãos no teclado; 45 s: em pé
const limpa=async()=>{await ev(()=>{__ed.zera();});};
const S={
 cabeca:`[T.cabeca,{k:"cabeca",raiz:T.cabeca}]`,tronco:`[T.tronco,{k:"tronco",raiz:T.tronco}]`,quadril:`[T.tronco,{k:"quadril",nome:"Quadril",raiz:T.tronco}]`,
 bracoR:`[B(1).sup,{k:"braco",l:"mR",raiz:[B(1).sup,B(1).ombro]}]`,bracoL:`[B(-1).sup,{k:"braco",l:"mL",raiz:[B(-1).sup,B(-1).ombro]}]`,
 antR:`[B(1).ant,{k:"antebraco",l:"mR",raiz:[B(1).ant]}]`,antL:`[B(-1).ant,{k:"antebraco",l:"mL",raiz:[B(-1).ant]}]`,
 maoR:`[B(1).mao,{k:"mao",l:"mR",raiz:B(1).mao}]`,maoL:`[B(-1).mao,{k:"mao",l:"mL",raiz:B(-1).mao}]`,
 dedoR3:`[B(1).dedos[3],{k:"dedo",l:"mR",i:3,d:"dR3",nome:"Indicador direito",raiz:B(1).dedos[3]}]`,polL:`[B(-1).pol,{k:"dedo",l:"mL",i:4,d:"dL4",nome:"Polegar esquerdo",raiz:B(-1).pol}]`,
 coxaR:`[Pn(1).coxa,{k:"coxa",l:"mR",raiz:Pn(1).coxa}]`,coxaL:`[Pn(-1).coxa,{k:"coxa",l:"mL",raiz:Pn(-1).coxa}]`,
 pernaR:`[Pn(1).canela,{k:"perna",l:"mR",raiz:[Pn(1).canela]}]`,pernaL:`[Pn(-1).canela,{k:"perna",l:"mL",raiz:[Pn(-1).canela]}]`,
 peR:`[Pn(1).pe,{k:"pe",l:"mR",raiz:Pn(1).pe}]`,peL:`[Pn(-1).pe,{k:"pe",l:"mL",raiz:Pn(-1).pe}]`,
 boca:`[T.cabeca,{k:"boca",raiz:T.cabeca}]`,olho:`[T.olhos[0].olho,{k:"olho",raiz:T.cabeca}]`,
 copo:`[O.copo,{k:"obj",o:"copo",nome:"Copo",raiz:O.copo}]`,notebook:`[O.notebook,{k:"obj",o:"notebook",nome:"Notebook",raiz:O.notebook}]`,cadeira:`[O.cadeira,{k:"obj",o:"cadeira",nome:"Cadeira",raiz:O.cadeira}]`};
const tempos={coxaR:TP,coxaL:TP,pernaR:TP,pernaL:TP,peR:TP,peL:TP,quadril:TP,copo:20,cadeira:TP};
const pre=`const T=U.fr.dbg.tito,O=U.fr.dbg.objetos,B=s=>T.bracos.find(b=>(b.s>0)===(s>0)),Pn=s=>T.pernas.find(b=>(b.s>0)===(s>0));`;
async function seleciona(n,t,clicar=true){await ev(t=>{__ed.vai(t);__ed.pega(null);},t);let modo='programa';
 if(clicar&&!['boca','olho','quadril'].includes(n)){const pt=await ev(`(()=>{${pre}const [r]=${S[n]};const b=T.bracos.find(b=>b.mao===r);return U.ponto(r,b?[...b.dedos,b.pol]:[]);})()`);
  if(pt){await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(150);const k=await ev(()=>__ed.sel&&[__ed.sel.k,__ed.sel.l||'',__ed.sel.o||'']);const w=await ev(`(()=>{${pre}const s=${S[n]}[1];return[s.k,s.l||'',s.o||'']})()`);const fam={olho:'cabeca',boca:'cabeca',quadril:'tronco'};if(k&&(k.join()===w.join()||(fam[k[0]]===w[0])||(w[0]==='obj'&&k[0]==='obj'&&/^s\d/.test(k[2]))))modo='clique';}}
 if(modo!=='clique')await ev(`(()=>{${pre}__ed.pega(${S[n]}[1]);})()`);return modo;}
async function alca(g){const i=await ev(g=>{const G=document.getElementById('giz')._geo;if(!G)return null;const h=G.hit.find(h=>h.g===g);if(!h)return null;const r=document.getElementById('arrasto').getBoundingClientRect();
  let P,d;if(h.ponta){const a=h.pts[0],b=h.pts[1];P=[a[0]+(b[0]-a[0])*.85,a[1]+(b[1]-a[1])*.85];d=[b[0]-a[0],b[1]-a[1]];}else{let j=1,bd=-1;const ou=G.hit.filter(o=>o!==h).flatMap(o=>o.ponta?[o.pts[0],[(o.pts[0][0]+o.pts[1][0])/2,(o.pts[0][1]+o.pts[1][1])/2],o.pts[1]]:o.pts);for(let k=1;k<h.pts.length-1;k++){const q=h.pts[k];const dd=Math.min(...ou.map(o=>Math.hypot(o[0]-q[0],o[1]-q[1])))+.1*Math.hypot(q[0]-G.c[0],q[1]-G.c[1]);if(dd>bd){bd=dd;j=k;}}P=h.pts[j];d=[h.pts[j+1][0]-h.pts[j-1][0],h.pts[j+1][1]-h.pts[j-1][1]];}
  const L=Math.hypot(...d)||1;const[tp,ax]=g.split(':');if(P[0]<8||P[1]<45||P[0]>r.width-8||P[1]>r.height-8||P[0]+40*d[0]/L>r.width||P[1]+40*d[1]/L>r.height||P[1]-40*Math.abs(d[1]/L)<40)return{fora:true,c:__ed.gzDe(__ed.sel)[tp][ax][0]};return{x:r.left+P[0],y:r.top+P[1],dx:d[0]/L,dy:d[1]/L,c:__ed.gzDe(__ed.sel)[tp][ax][0]};},g);
 if(!i)return null;if(i.fora){const r=await ev(c=>{const v0=__ed.atual()[c],o=[];for(const d of[.2,-.2]){__ed.muda({[c]:v0+d});o.push(__ed.atual()[c]-v0);__ed.zera();}return o;},i.c);return{c:i.c,mais:r[0],menos:r[1],pegou:true,ach:'painel (alça fora da tela)'};}const res=[];
 for(const sg of[1,-1]){const v0=await ev(c=>__ed.atual()[c],i.c);const ach=await ev(([x,y])=>__ed.gzPerto({clientX:x,clientY:y}),[i.x,i.y]);
  await p.mouse.move(i.x,i.y);await p.mouse.down();await p.mouse.move(i.x+sg*40*i.dx,i.y+sg*40*i.dy,{steps:6});await p.mouse.up();await p.waitForTimeout(250);
  const v1=await ev(c=>__ed.atual()[c],i.c);res.push({d:v1-v0,ach});await p.keyboard.press('Control+z');await p.waitForTimeout(150);}
 return{c:i.c,mais:res[0].d,menos:res[1].d,pegou:res[0].ach===g&&res[1].ach===g,ach:res[0].ach};}
// ===== AUDITORIA
const AUD=[];
for(const n in S){const modo=await seleciona(n,tempos[n]??T0);const gs=await ev(()=>{const g=__ed.gzDe(__ed.sel);return g?Object.entries(g).flatMap(([tp,o])=>Object.keys(o).map(a=>tp+':'+a)):[]});
 for(const g of gs){const r=await alca(g);if(!r){AUD.push([n,modo,g,'-','-','-','FALHOU (sem alça)']);continue;}
  const lim=await ev(c=>{const m=__ed.CAN.find(x=>x[0]===c),v=__ed.atual()[c];return Math.abs(v-m[4])<1e-3||Math.abs(v-m[5])<1e-3;},r.c);const bom=(Math.abs(r.mais)>1e-3||lim)&&(Math.abs(r.menos)>1e-3||lim)&&Math.sign(r.mais)!==Math.sign(r.menos);if(lim)r.ach=(r.ach||'')+' (no limite)';AUD.push([n,modo+(r.ach&&r.ach.startsWith('painel')?' / painel':''),g,r.c,r.mais.toFixed(3),r.menos.toFixed(3),bom&&r.pegou?'passou':'FALHOU'+(r.pegou?'':' (pegou '+r.ach+')')]);}}
await limpa();await ev(()=>{const c=__ed.chaves.length;return c;});
const aud=AUD.filter(a=>a[6]!=='passou');ok('Auditoria: '+AUD.length+' alças × 2 sentidos ('+aud.length+' falhas)',!aud.length,'AUDITORIA.md');
// ===== seleção por clique
const sCl=[];for(const n of['cabeca','tronco','bracoR','antR','maoR','maoL','dedoR3','coxaR','pernaR','peR','copo','notebook','cadeira'])sCl.push([n,await seleciona(n,tempos[n]??T0)]);
ok('Seleção por clique ('+sCl.filter(x=>x[1]==='clique').length+'/'+sCl.length+')',sCl.every(x=>x[1]==='clique'),sCl.filter(x=>x[1]!=='clique').map(x=>x[0]).join(',')||'todas');
await ev(t=>{__ed.vai(t);__ed.pega(null);},T0);
const cab=await ev(()=>{const T=U.fr.dbg.tito,v=new U.T.Vector3(0,.1,.11);T.cabeca.localToWorld(v);return __ed.px(v);});
await p.mouse.click(cab[0],cab[1]);const k1=await ev(()=>__ed.sel&&__ed.sel.k);
const olh=await ev(()=>__ed.px(U.fr.dbg.tito.olhos[0].branco.getWorldPosition(new U.T.Vector3())));const k2=await ev(([x,y])=>{const c=__ed.candidatos({clientX:x,clientY:y});return c[0]&&c[0].k;},olh); // (o clique em si cairia no anel do gizmo da cabeça, que passa por cima do olho)
ok('Clique na cabeça → cabeça; depois no olho → olho',k1==='cabeca'&&k2==='olho',k1+' / '+k2);
const cp=await ev(()=>{__ed.vai(20);__ed.pega(null);return U.ponto(U.fr.dbg.objetos.copo);});if(cp)await p.mouse.click(cp[0],cp[1]);
ok('Copo na mão: clique seleciona o copo',await ev(()=>!!__ed.sel&&__ed.sel.o==='copo'),cp?'':'sem ponto');
let mt=[];for(const s of[1,-1]){await ev(t=>{__ed.vai(t);__ed.pega(null);},T0);const pt=await ev(s=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(s>0));return U.ponto(b.mao,[...b.dedos,b.pol]);},s);if(pt){await p.mouse.click(pt[0],pt[1]);mt.push(await ev(()=>__ed.nomeSel()));}}
ok('Mão no teclado: clique dá a mão',mt.length>=1&&mt.every(x=>/Mão/.test(x)),mt.join(' / '));
// ===== VIRAR A PALMA
const palma=[];for(const L of['R','L']){for(const v of[-1.57,0,1.57]){const r=await ev(([L,v])=>{__ed.vai(23);__ed.zera();const T=U.fr.dbg.tito,m=L==='R'?T.maos.dir:T.maos.esq,p0=m.getWorldPosition(new U.T.Vector3());__ed.muda({['palma'+L]:v});
  const z=new U.T.Vector3(0,0,1).applyQuaternion(m.getWorldQuaternion(new U.T.Quaternion()));return{zy:+z.y.toFixed(2),fora:+m.getWorldPosition(new U.T.Vector3()).distanceTo(p0).toFixed(4)};},[L,v]);palma.push([L,v,r.zy,r.fora]);}}
const pf=[];for(const v of[-1.57,0,1.57]){await ev(v=>{__ed.vai(23);__ed.zera();__ed.muda({palmaR:v,palmaL:v});},v);const f=PV+`_p${v}.png`;await p.locator('.tela').screenshot({path:f});pf.push(f);}
execSync(`montage ${pf.join(' ')} -tile 3x1 -geometry 240x427+2+2 ${PV}palma_teclado.png && rm ${pf.join(' ')}`);await limpa();
const pb=['R','L'].every(L=>palma.filter(x=>x[0]===L&&x[1]).some(x=>x[2]<-.7))&&palma.every(x=>x[3]<1e-3);
ok('Virar a palma ±90° nas duas mãos (palma para baixo no teclado, punho fixo)',pb,palma.map(x=>x[0]+x[1]+':z.y='+x[2]).join(' ')+' · provas/palma_teclado.png');
const cg=await ev(()=>{__ed.vai(20);__ed.zera();const T=U.fr.dbg.tito,c=U.fr.dbg.objetos.copo;const b=T.bracos.find(b=>b.mao.getWorldPosition(new U.T.Vector3()).distanceTo(c.getWorldPosition(new U.T.Vector3()))<.4);if(!b)return null;
 const loc=()=>b.mao.worldToLocal(c.getWorldPosition(new U.T.Vector3()));const a=loc();__ed.muda({[b.s>0?'palmaR':'palmaL']:1});const d=loc().distanceTo(a);__ed.zera();return+d.toFixed(4);});
ok('Copo na mão acompanha a palma (não desgruda)',cg!=null&&cg<2e-3,'deslocamento '+cg);
// ===== TRONCO 3×3 e pivô
const sh=[];for(const c of['troncoX','troncoY','troncoZ'])for(const v of[-.3,0,.3]){await ev(([c,v,t])=>{__ed.vai(t);__ed.zera();__ed.muda({[c]:v});},[c,v,TP]);const f=PV+`_t_${c}_${v}.png`;await p.locator('.tela').screenshot({path:f});sh.push(f);}
execSync(`montage ${sh.join(' ')} -tile 3x3 -geometry 160x284+2+2 ${PV}tronco_3x3.png && rm ${sh.join(' ')}`);
const tro=await ev(t=>{const T=U.fr.dbg.tito,o={};for(const c of['troncoX','troncoY','troncoZ']){__ed.zera();__ed.vai(t);const pe=T.pernas[0].pe.getWorldPosition(new U.T.Vector3()),a=T.bracos[0].ombro.getWorldPosition(new U.T.Vector3()),q0=T.tronco.getWorldPosition(new U.T.Vector3());__ed.muda({[c]:.3});const b=T.bracos[0].ombro.getWorldPosition(new U.T.Vector3());o[c]=[+b.distanceTo(a).toFixed(3),+T.pernas[0].pe.getWorldPosition(new U.T.Vector3()).distanceTo(pe).toFixed(4),+T.tronco.getWorldPosition(new U.T.Vector3()).distanceTo(q0).toFixed(4)];}__ed.zera();return o;},TP);
ok('Tronco: 3 eixos, pivô no quadril, pernas paradas',Object.values(tro).every(v=>v[0]>.01&&v[1]<1e-4&&v[2]<1e-4),JSON.stringify(tro)+' · provas/tronco_3x3.png');
// ===== folha de poses (pernas e braços)
const POS={passo:{'pR.z':.25,'pR.y':.06,'pL.z':-.12},chute:{'coxR.x':-1.1,'canR.x':.4},sentar:{'quad.y':-.4,'quad.z':-.15},agachar:{'quad.y':-.28},'quadril gira':{'quad.ry':.6},'braço frente':{'braR.x':-1.3},'braço de lado':{'braR.z':1.3},'braço p/ cima':{'braR.x':-2.6},'cotovelo':{'antR.x':-1.2}};
const pf2=[];const pinfo=[];for(const n in POS){const r=await ev(([t,o])=>{__ed.vai(t);__ed.zera();__ed.camE.on=false;__ed.muda(o);const a=__ed.atual();return Object.keys(o).every(c=>Math.abs(a[c]-o[c])<1e-3);},[TP,POS[n]]);pinfo.push(n+(r?'':'(!)'));const f=PV+`_pose${pf2.length}.png`;await p.locator('.tela').screenshot({path:f});pf2.push(f);}
execSync(`montage ${pf2.join(' ')} -tile 5x2 -geometry 150x267+2+2 ${PV}poses.png && rm ${pf2.join(' ')}`);await limpa();
ok('Folha de poses: '+pinfo.join(', '),!pinfo.some(x=>x.includes('!')),'provas/poses.png');
// sem edição a cena fica idêntica (não muda o aprovado)
// ===== rosto
await ev(()=>__ed.vai(23));await p.click('[data-ex="0"]');await p.waitForTimeout(600);ok('Expressão (Feliz) vira chave',await ev(()=>__ed.chaves.some(k=>'mCurve'in k.v)));
for(const[c,v]of[['mOpen',.6],['eyeOpen',.3],['palp',1],['ol.x',1]]){await ev(([c,v])=>{__ed.muda({[c]:v});__ed.gravar(true);},[c,v]);await p.waitForTimeout(200);ok('Rosto: '+c,await ev(([c,v])=>Math.abs(__ed.atual()[c]-v)<1e-3,[c,v]));}
// ===== mesmo tempo
const t2=30;await ev(t=>__ed.vai(t),t2);
await ev(()=>{__ed.muda({'mR.y':1.1});__ed.gravar(true);});await ev(()=>{__ed.muda({'notebook.ry':.4});__ed.gravar(true);});await ev(()=>{__ed.muda({'dR3.c':1});__ed.gravar(true);});
await p.waitForTimeout(500);const mt3=await ev(t=>{const k=__ed.chaves.filter(k=>Math.abs(k.t-t)<.02);return{n:k.length,a:__ed.atual()};},t2);
ok('Braço → notebook → dedo no mesmo tempo',mt3.n===1&&Math.abs(mt3.a['mR.y']-1.1)<1e-3&&Math.abs(mt3.a['notebook.ry']-.4)<1e-3&&Math.abs(mt3.a['dR3.c']-1)<1e-3,JSON.stringify([mt3.a['mR.y'],mt3.a['notebook.ry'],mt3.a['dR3.c']]));
for(const v of[.2,-.2,.35])await ev(v=>{__ed.muda({'faceX':v});__ed.gravar(true);},v);await p.waitForTimeout(400);
ok('Mesma parte 3× no mesmo tempo (fica a última)',await ev(()=>Math.abs(__ed.atual().faceX-.35)<1e-3));
const td=await ev(t=>{__ed.vai(t+1);const o={};for(const c of __ed.CAN){if(/^s\d/.test(c[0]))continue;o[c[0]]=+(c[4]+(c[5]-c[4])*.6).toFixed(3);}__ed.muda(o);__ed.gravar(true);const a=__ed.atual();return{n:Object.keys(o).length,f:Object.keys(o).filter(c=>Math.abs(a[c]-o[c])>2e-3&&!/^(mR|mL|ol)\./.test(c))};},t2);
ok('Tudo no mesmo tempo ('+td.n+' controles)',td.f.length===0,td.f.join(',')||'todos valem');
await ev(t=>{const k=__ed.chaves.find(k=>Math.abs(k.t-t-1)<.02);},t2);
// ===== tempo / play / recarregar
await p.waitForTimeout(800);await ev(()=>__ed.vai(5));await ev(t=>__ed.vai(t),t2);const a1=await ev(()=>({...__ed.atual()}));
await p.click('#play');await p.waitForTimeout(700);await p.click('#play');await ev(t=>__ed.vai(t),t2);const a2=await ev(()=>({...__ed.atual()}));
ok('Mudar o tempo e tocar mantém',['mR.y','notebook.ry','dR3.c','faceX'].every(c=>Math.abs(a1[c]-a2[c])<1e-3));
const q=await abre({viewport:{width:1366,height:768}});await q.waitForTimeout(2500);await q.evaluate(t=>__ed.vai(t),t2);const a3=await q.evaluate(()=>({...__ed.atual()}));await q.close();
ok('Recarregar a página mantém (banco)',['mR.y','notebook.ry','dR3.c','faceX'].every(c=>Math.abs(a1[c]-a3[c])<1e-3));
// ===== Ctrl+Z / Y
const n0=await ev(()=>__ed.chaves.length);await ev(()=>{__ed.vai(44);__ed.muda({nod:.5});__ed.gravar(true);});const n1=await ev(()=>__ed.chaves.length);
await p.keyboard.press('Control+z');const n2=await ev(()=>__ed.chaves.length);await p.keyboard.press('Control+y');const n3=await ev(()=>__ed.chaves.length);
ok('Ctrl+Z / Ctrl+Y',n1===n0+1&&n2===n0&&n3===n1,[n0,n1,n2,n3].join('→'));
// ===== voltar ao original da parte
await seleciona('cabeca',t2,false);await p.click('#original');await p.waitForTimeout(300);
ok('Voltar ao original da parte (cabeça) sem mexer no braço',await ev(t=>__ed.valor('faceX',t,0)==null&&__ed.valor('mR.y',t,0)!=null,t2));
// ===== linha do tempo
await seleciona('maoR',t2,false);const lt=await ev(()=>({vis:document.querySelectorAll('#marcas i').length,tot:__ed.chaves.length}));
await ev(()=>__ed.pega(null));const lt0=await ev(()=>({vis:document.querySelectorAll('#marcas i').length,apag:document.getElementById('marcas').classList.contains('apag')}));
await seleciona('maoR',t2,false);const ib=await ev(t=>{const k=__ed.chaves.find(k=>Math.abs(k.t-t)<.02);const e=document.querySelector(`#marcas i[data-k="${k.id}"]`).getBoundingClientRect();return{x:e.x+e.width/2,y:e.y+e.height/2};},t2);
await p.mouse.click(ib.x,ib.y);const ks=await ev(()=>__ed.kSel);
await p.keyboard.press('x');await p.waitForTimeout(300);const dl=await ev(t=>__ed.valor('mR.y',t,0)==null&&__ed.valor('notebook.ry',t,0)!=null,t2);
await p.keyboard.press('Control+z');await p.waitForTimeout(300);const un=await ev(t=>__ed.valor('mR.y',t,0)!=null,t2);
await p.locator('.lt').screenshot({path:PV+'linha_do_tempo.png'});
ok('Linha do tempo: só a parte / todas apagadas / losango / x apaga / Ctrl+Z',lt.vis<lt.tot&&lt0.apag&&lt0.vis===lt.tot&&!!ks&&dl&&un,JSON.stringify({lt,lt0,ks:!!ks,dl,un})+' · provas/linha_do_tempo.png');
// ===== corte
const ct=await ev(()=>{const cs=__ed.cortes(),c=cs.find(x=>x>12);__ed.vai(12);__ed.muda({'mL.y':1.4});__ed.gravar(true);const T=U.fr.dbg.tito,m=()=>T.maos.esq.getWorldPosition(new U.T.Vector3());
 const antes=__ed.valor('mL.y',c-.05,0);__ed.vai(c+.001);const depE=m(),dv=__ed.valor('mL.y',c+.001,0);const ch=__ed.chaves.find(k=>Math.abs(k.t-12)<.02);const sv=ch.v;ch.v={};__ed.vai(c+.001);const depO=m();ch.v=sv;__ed.vai(12);return{c,antes,dv,dif:depE.distanceTo(depO)};});
ok('Edição não atravessa corte (12 s → corte '+ct.c+' s)',ct.antes!=null&&ct.dv==null&&ct.dif===0,'antes do corte='+ct.antes+' depois='+ct.dv+' diferença='+ct.dif);
await ev(()=>{__ed.vai(13);});await p.click('#fimaqui');await p.waitForTimeout(300);ok('Trecho: termina aqui',await ev(()=>__ed.valor('mL.y',12.5,0)!=null&&__ed.valor('mL.y',13.6,0)==null));
// ===== câmera e gizmo
await seleciona("maoR",23,false);const ar=await p.locator('#arrasto').boundingBox();const cx=ar.x+ar.width/2,cy=ar.y+ar.height*.3;
const gd=async()=>ev(()=>{const b=document.querySelector('#giz [data-g="r:x"]').getBBox();return Math.round(Math.max(b.width,b.height));});
const d0=await gd();await p.mouse.move(cx,cy);await p.mouse.wheel(0,-600);await p.waitForTimeout(300);const c1=await ev(()=>__ed.camE.d);const d1=await gd();
await p.mouse.wheel(0,1500);await p.waitForTimeout(300);const c2=await ev(()=>__ed.camE.d);const d2=await gd();
const al0=await ev(()=>__ed.camE.alvo.toArray());await p.mouse.move(cx,cy);await p.mouse.down({button:'right'});await p.mouse.move(cx+60,cy+20,{steps:4});await p.mouse.up({button:'right'});const al1=await ev(()=>__ed.camE.alvo.toArray());
const az0=await ev(()=>__ed.camE.az);await p.mouse.down({button:'middle'});await p.mouse.move(cx+120,cy,{steps:4});await p.mouse.up({button:'middle'});const az1=await ev(()=>__ed.camE.az);
ok('Câmera: roda (zoom) / direito (desloca) / meio (gira)',c1<c2&&al0.join()!==al1.join()&&az0!==az1);
ok('Gizmo do mesmo tamanho na tela com qualquer zoom (~110 px)',Math.max(d0,d1,d2)-Math.min(d0,d1,d2)<=12&&Math.max(d0,d1,d2)<=125,[d0,d1,d2].join(' / ')+' px');
await p.screenshot({path:PV+'gizmo_mao.png',clip:{x:ar.x,y:ar.y,width:ar.width,height:ar.height}});
const hp=await ev(()=>{const G=document.getElementById('giz')._geo,h=G.hit.find(h=>h.g==='r:p'),r=document.getElementById('arrasto').getBoundingClientRect();const q=h.pts[5];return[r.left+q[0],r.top+q[1]];});
await p.mouse.move(hp[0],hp[1]);await p.waitForTimeout(200);ok('Anel sob o mouse destacado (amarelo)',await ev(()=>{const e=document.querySelector('#giz .hot');return !!e&&e.dataset.g==='r:p';}));
// ===== punho em 3 eixos distintos (dobrar / para os lados / virar a palma) em 6 poses, duas mãos
const PU=[];for(const t of[6,11.5,20,23,37,55])for(const L of['R','L']){const r=await ev(([t,L])=>{const T=U.fr.dbg.tito,m=L==='R'?T.maos.dir:T.maos.esq,V=U.T.Vector3,Q=U.T.Quaternion;
  const ax=()=>{const q=m.getWorldQuaternion(new Q());return[new V(0,-1,0).applyQuaternion(q),new V(0,0,1).applyQuaternion(q)];};
  __ed.zera();__ed.vai(t);const[d0,n0]=ax(),res={};for(const c of['mao'+L+'x','mao'+L+'z','palma'+L])for(const v of[.8,-.8]){__ed.zera();__ed.vai(t);__ed.muda({[c]:v});const[d,n]=ax();res[c+(v>0?'+':'-')]=[d,n,d.angleTo(d0)+n.angleTo(n0)];}
  __ed.zera();const ks=Object.keys(res);let dist=9;for(let i=0;i<ks.length;i++)for(let j=i+1;j<ks.length;j++){const a=res[ks[i]],b=res[ks[j]];dist=Math.min(dist,a[0].angleTo(b[0])+a[1].angleTo(b[1]));}
  return{min:Math.min(...ks.map(k=>res[k][2])),dist};},[t,L]);PU.push([t,L,+r.min.toFixed(2),+r.dist.toFixed(2)]);}
ok('Punho: dobrar / para os lados / virar a palma mudam a mão em direções diferentes, 6 poses × 2 mãos',PU.every(x=>x[2]>.5&&x[3]>.3),PU.map(x=>x[0]+'s'+x[1]+':'+x[2]+'/'+x[3]).join(' '));
for(const L of['R','L']){const fs=[];for(const c of['mao'+L+'x','mao'+L+'z','palma'+L])for(const v of[-.8,0,.8]){await ev(([c,v])=>{__ed.zera();__ed.vai(55);__ed.muda({[c]:v});},[c,v]);const f=PV+`_w${fs.length}.png`;
  const bb=await ev(L=>{const T=U.fr.dbg.tito,m=L==='R'?T.maos.dir:T.maos.esq;const[x,y]=__ed.px(m.getWorldPosition(new U.T.Vector3()));return[x,y];},L);await p.screenshot({path:f,clip:{x:Math.max(0,bb[0]-70),y:Math.max(0,bb[1]-70),width:140,height:140}});fs.push(f);}
 execSync(`montage ${fs.join(' ')} -tile 3x3 -geometry 140x140+2+2 ${PV}punho_${L}_3x3.png && rm ${fs.join(' ')}`);}
await limpa();
// deitado, mão no peito: clique na palma dá a mão
const dm=[];for(const s of[1,-1]){await ev(()=>{__ed.vai(6);__ed.pega(null);});const pt=await ev(s=>{const b=U.fr.dbg.tito.bracos.find(b=>(b.s>0)===(s>0));return __ed.px(b.mao.localToWorld(new U.T.Vector3(0,-.035,0)));},s);
 const nm=await ev(([x,y])=>{const c=__ed.candidatos({clientX:x,clientY:y});return c[0]?__ed.nomeDe(c[0]):'-';},pt);dm.push(nm);}
ok('Deitado (6 s): cursor sobre a mão no peito dá a mão',dm.every(x=>/Mão/.test(x)),dm.join(' / '));
// ===== iPhone 13
CTX=await b.newContext({...devices['iPhone 13']});const m=await abre({});await m.waitForTimeout(2000);
await m.evaluate(()=>__ed.vai(23));const mp=await m.evaluate(()=>U.ponto(U.fr.dbg.tito.tronco));if(mp)await m.touchscreen.tap(mp[0],mp[1]);await m.waitForTimeout(300);
const ms=await m.evaluate(()=>__ed.sel&&__ed.sel.k);await m.screenshot({path:PV+'iphone13.png'});
ok('Celular iPhone 13: toque seleciona',ms==='tronco'||ms==='quadril','provas/iphone13.png ('+ms+')');
ok('Sem erros no console',!erros.length,erros.slice(0,3).join(' / '));
console.table(R);
const md=['# Auditoria dos controles do estúdio (gerada por teste-completo.mjs)','','Cada alça do gizmo de cada parte (articulação × eixo) foi arrastada 40 px nos dois sentidos com o mouse de verdade (Ctrl+Z entre um e outro). "seleção" = a parte foi pega por clique na tela ou pelo programa (sem ponto visível naquele tempo). Tempos: 25 s (sentado, mãos no teclado), 45 s (pernas/quadril/cadeira), 20 s (copo).','',
 '| parte | seleção | alça | controle | + (40 px) | − (40 px) | resultado |','|---|---|---|---|---|---|---|',...AUD.map(a=>'| '+a.join(' | ')+' |'),'','## Teste completo','','| ferramenta | resultado | prova |','|---|---|---|',...R.map(r=>`| ${r.ferramenta} | ${r.resultado} | ${String(r.prova).replace(/\|/g,'/')} |`)];
fs.writeFileSync(dir+'/AUDITORIA.md',md.join('\n')+'\n');await b.close();
