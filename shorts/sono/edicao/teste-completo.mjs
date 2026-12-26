import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
let CTX=null;const MOCK=()=>{const L=()=>JSON.parse(localStorage.mock||"{}"),S=o=>localStorage.mock=JSON.stringify(o);const subs=[];const deep=o=>{Object.freeze(o);for(const k in o)if(o[k]&&typeof o[k]==="object")deep(o[k]);return o;};const fire=()=>setTimeout(()=>{const st=L();const docs=Object.entries(st).map(([id,d])=>({id,data:()=>deep(JSON.parse(JSON.stringify(d)))}));subs.forEach(f=>f({docs,metadata:{fromCache:false}}));},30);const db={collection:()=>({onSnapshot:f=>{subs.push(f);fire();}}),doc:path=>{const id=path.split("/")[1];return{set:async d=>{await new Promise(r=>setTimeout(r,20));const st=L();st[id]=JSON.parse(JSON.stringify(d));S(st);fire();},delete:async()=>{const st=L();delete st[id];S(st);fire();},get:async()=>{const st=L();const d=st[id];return{exists:!!d,data:()=>deep(JSON.parse(JSON.stringify(d||{})))};}};}};window.claude={use:()=>new Promise(r=>setTimeout(()=>r(db),500))};};
const { chromium, devices } = createRequire('/home/user/claude-shorts/base/ferramentas/comum.mjs')('playwright');
const dir='/home/user/claude-shorts/shorts/sono/edicao'; const erros=[]; const log=(...a)=>console.log(...a);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function abre(opts){const c=CTX||(CTX=await b.newContext(opts));const p=await c.newPage();await p.addInitScript(MOCK);
 p.on('console',m=>{if(m.type()==='error')erros.push(m.text());});p.on('pageerror',e=>erros.push(e.message));
 await c.route('http://local/**',r=>{const f=path.join(dir,decodeURIComponent(new URL(r.request().url()).pathname));const ext=f.split('.').pop();
  if(globalThis.MALHA_EXTRA&&f.endsWith('personagem-3d.js')){const t=fs.readFileSync(f,'utf8').replace('pol.add(pol2); pol.userData.segs = [pol2];','pol.add(pol2); pol.userData.segs = [pol2]; mao.add(new THREE.Mesh(new THREE.BoxGeometry(.001,.001,.001)));');if(!t.includes('BoxGeometry(.001'))throw new Error('malha extra');return r.fulfill({body:t,contentType:'text/javascript'});}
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
const tempos={coxaR:TP,coxaL:TP,pernaR:TP,pernaL:TP,peR:TP,peL:TP,quadril:TP,copo:20,cadeira:25};
const pre=`const T=U.fr.dbg.tito,O=U.fr.dbg.objetos,B=s=>T.bracos.find(b=>(b.s>0)===(s>0)),Pn=s=>T.pernas.find(b=>(b.s>0)===(s>0));`;
async function seleciona(n,t,clicar=true){await ev(t=>{__ed.vai(t);__ed.pega(null);},t);let modo='programa';
 if(clicar&&!['boca','olho','quadril'].includes(n)){const pt=await ev(`(()=>{${pre}const [r]=${S[n]};const b=T.bracos.find(b=>b.mao===r);return U.ponto(r,b?[...b.dedos,b.pol]:r===T.tronco?[T.cabeca,...T.bracos.flatMap(b=>[b.sup,b.ombro,b.cot,b.ant,b.punho,b.mao])]:[]);})()`);
  if(pt){await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(150);const k=await ev(()=>__ed.sel&&[__ed.sel.k,__ed.sel.l||'',__ed.sel.o||'']);globalThis.ULT=k&&k.join('/')+'@'+pt.map(Math.round);const w=await ev(`(()=>{${pre}const s=${S[n]}[1];return[s.k,s.l||'',s.o||'']})()`);const fam={olho:'cabeca',boca:'cabeca',quadril:'tronco'};if(k&&(k.join()===w.join()||(fam[k[0]]===w[0])||(w[0]==='obj'&&k[0]==='obj'&&/^(s\d|o_)/.test(k[2]))))modo='clique';}}
 if(modo!=='clique')await ev(`(()=>{${pre}__ed.pega(${S[n]}[1]);})()`);return modo;}
async function alca(g){const i=await ev(g=>{const G=document.getElementById('giz')._geo;if(!G)return null;const h=G.hit.find(h=>h.g===g);const[tp0,ax0]=g.split(':');if(!h&&tp0==='a'&&(G.oculta||[]).includes(ax0))return{fora:true,oc:true,c:__ed.gzDe(__ed.sel)[tp0][ax0][0]};if(!h)return null;const r=document.getElementById('arrasto').getBoundingClientRect();
  let P,d;if(h.ponta){const a=h.pts[0],b=h.pts[1];P=[a[0]+(b[0]-a[0])*.85,a[1]+(b[1]-a[1])*.85];d=[b[0]-a[0],b[1]-a[1]];}else{let j=1,bd=-1;const ou=G.hit.filter(o=>o!==h).flatMap(o=>o.ponta?[o.pts[0],[(o.pts[0][0]+o.pts[1][0])/2,(o.pts[0][1]+o.pts[1][1])/2],o.pts[1]]:o.pts);for(let k=1;k<h.pts.length-1;k++){const q=h.pts[k];const dd=Math.min(...ou.map(o=>Math.hypot(o[0]-q[0],o[1]-q[1])))+.1*Math.hypot(q[0]-G.c[0],q[1]-G.c[1]);if(dd>bd){bd=dd;j=k;}}P=h.pts[j];d=[h.pts[j+1][0]-h.pts[j-1][0],h.pts[j+1][1]-h.pts[j-1][1]];}
  const L=Math.hypot(...d)||1;const[tp,ax]=g.split(':');if(P[0]<8||P[1]<45||P[0]>r.width-8||P[1]>r.height-8||P[0]+40*d[0]/L>r.width||P[1]+40*d[1]/L>r.height||P[1]-40*Math.abs(d[1]/L)<40)return{fora:true,c:__ed.gzDe(__ed.sel)[tp][ax][0]};return{x:r.left+P[0],y:r.top+P[1],dx:d[0]/L,dy:d[1]/L,c:__ed.gzDe(__ed.sel)[tp][ax][0]};},g);
 if(!i)return null;if(i.fora){const r=await ev(c=>{const v0=__ed.atual()[c],o=[];for(const d of[.2,-.2]){__ed.muda({[c]:v0+d});o.push(__ed.atual()[c]-v0);__ed.zera();}return o;},i.c);return{c:i.c,mais:r[0],menos:r[1],pegou:true,ach:i.oc?'painel (seta escondida: paralela a outra na tela)':'painel (alça fora da tela)'};}const res=[];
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
const sCl=[];for(const n of['cabeca','tronco','bracoR','antR','maoR','maoL','dedoR3','coxaR','pernaR','peR','copo','notebook','cadeira']){globalThis.ULT='';const m=await seleciona(n,tempos[n]??T0);sCl.push([n,m,ULT]);}
ok('Seleção por clique ('+sCl.filter(x=>x[1]==='clique').length+'/'+sCl.length+')',sCl.every(x=>x[1]==='clique'),sCl.filter(x=>x[1]!=='clique').map(x=>x[0]+'→'+x[2]).join(',')||'todas');
await ev(t=>{__ed.vai(t);__ed.pega(null);},T0);
const cab=await ev(()=>{const T=U.fr.dbg.tito,v=new U.T.Vector3(0,.1,.11);T.cabeca.localToWorld(v);return __ed.px(v);});
await p.mouse.click(cab[0],cab[1]);const k1=await ev(()=>__ed.sel&&__ed.sel.k);
const olh=await ev(()=>__ed.px(U.fr.dbg.tito.olhos[0].branco.getWorldPosition(new U.T.Vector3())));const k2=await ev(([x,y])=>{const c=__ed.candidatos({clientX:x,clientY:y});return c[0]&&c[0].k;},olh); // (o clique em si cairia no anel do gizmo da cabeça, que passa por cima do olho)
ok('Clique na cabeça → cabeça; depois no olho → olho',k1==='cabeca'&&k2==='olho',k1+' / '+k2);
const cp=await ev(()=>{__ed.vai(20);__ed.pega(null);return U.ponto(U.fr.dbg.objetos.copo);});if(cp)await p.mouse.click(cp[0],cp[1]);
ok('Copo na mão: clique seleciona o copo',await ev(()=>!!__ed.sel&&__ed.sel.o==='copo'),cp?'':'sem ponto');
let mt=[];for(const s of[1,-1]){await ev(t=>{__ed.vai(t);__ed.pega(null);},T0);const pt=await ev(s=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(s>0));return U.ponto(b.mao,[...b.dedos,b.pol]);},s);if(pt){await p.mouse.click(pt[0],pt[1]);mt.push(await ev(()=>__ed.nomeSel()));}}
ok('Mão no teclado: clique dá a mão',mt.length>=1&&mt.every(x=>/Mão/.test(x)),mt.join(' / '));
// deitado/sentado, mão encostada no corpo: clique num ponto VISÍVEL da mão dá a mão (clique de verdade); mão escondida atrás do corpo não conta
const dm=[];for(const t of[6,5,8,25])for(const s of[1,-1]){await ev(t=>{__ed.camE.on=false;__ed.vai(t);__ed.pega(null);},t);const pt=await ev(s=>{const b=U.fr.dbg.tito.bracos.find(b=>(b.s>0)===(s>0));return U.ponto(b.mao,[...b.dedos,b.pol]);},s);
 if(!pt){dm.push(t+'s'+(s>0?'R':'L')+':escondida');continue;}await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(120);dm.push(t+'s'+(s>0?'R':'L')+':'+(await ev(()=>__ed.nomeSel())));}
ok('Deitado/sentado (6, 5, 8, 25 s): clique na mão dá a mão',dm.filter(x=>!/escondida/.test(x)).length>=4&&dm.every(x=>/Mão|escondida/.test(x)),dm.join(' / '));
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
ok('Mudar o tempo e tocar mantém',['mR.y','notebook.ry','dR3.c','faceX'].every(c=>Math.abs(a1[c]-a2[c])<1e-3),JSON.stringify(['mR.y','notebook.ry','dR3.c','faceX'].map(c=>[a1[c],a2[c]]))+' '+JSON.stringify(await ev(()=>__ed.chaves.filter(k=>'mR.y' in k.v).map(k=>[k.t,k.v['mR.y'],k.o&&k.o['mR.y'],k.sub,k.fim]))));
const q=await abre({viewport:{width:1366,height:768}});await q.waitForTimeout(2500);await q.evaluate(t=>__ed.vai(t),t2);const a3=await q.evaluate(()=>({...__ed.atual()}));await q.close();
ok('Recarregar a página mantém (banco)',['mR.y','notebook.ry','dR3.c','faceX'].every(c=>Math.abs(a1[c]-a3[c])<1e-3),JSON.stringify(['mR.y','notebook.ry','dR3.c','faceX'].map(c=>[a1[c],a3[c]])));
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
const kid=await ev(t=>__ed.chaves.find(k=>Math.abs(k.t-t)<.02).id,t2);const top=await ev(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.dataset.k;},[ib.x,ib.y]);if(top===kid)await p.mouse.click(ib.x,ib.y);else{await p.locator(`#marcas i[data-k="${kid}"]`).dispatchEvent('pointerdown',{pointerId:1,clientX:ib.x,clientY:ib.y});await p.mouse.up();} /* losangos vizinhos podem se sobrepor na linha do tempo mais estreita (janelas laterais) */const ks=await ev(()=>__ed.kSel);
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
// ===== camada por cima (edição ADITIVA): no trecho de teclar, mexer no ombro/na mão não apaga a animação de teclar
const TT=[];for(let t=12;t<=14.001;t+=1/15)TT.push(+t.toFixed(3));
const ponta=async()=>ev(TT=>{const T=U.fr.dbg.tito,o=[];for(const t of TT){__ed.vai(t);const d=T.bracos.find(b=>b.s>0).dedos[3],u=d.userData.segs[d.userData.segs.length-1]||d;const w=u.getWorldPosition(new U.T.Vector3());o.push([w.y,d.userData.segs[0]?d.userData.segs[0].rotation.x:d.rotation.x,w.x,w.z]);}return o;},TT);
const est=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return{m,sd:Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)};};
const corr=(a,b)=>{const A=est(a),B=est(b);return a.reduce((x,_,i)=>x+(a[i]-A.m)*(b[i]-B.m),0)/a.length/(A.sd*B.sd||1);};
await limpa();await ev(()=>{__ed.camE.on=false;document.getElementById('confSim').click();});await p.waitForTimeout(400);const o0=await ponta();
const folha=async nome=>{const fs2=[];for(let i=0;i<TT.length;i+=3){await ev(t=>__ed.vai(t),TT[i]);const f=PV+`_k${fs2.length}.png`;const bb=await ev(()=>{const m=U.fr.dbg.tito.maos.dir;return __ed.px(m.getWorldPosition(new U.T.Vector3()));});await p.screenshot({path:f,clip:{x:Math.min(1186,Math.max(0,bb[0]-90)),y:Math.min(588,Math.max(0,bb[1]-90)),width:180,height:180}});fs2.push(f);}
 execSync(`montage ${fs2.join(' ')} -tile 6x -geometry 120x120+2+2 ${PV}${nome}.png && rm ${fs2.join(' ')}`);};
await folha('teclar_antes');
const AD=[];
for(const[nome,o]of[['ombro 20°',{'braR.x':-.35}],['mão (seta) +5 cm',null]]){await ev(()=>{document.getElementById('confSim').click();__ed.zera();});await p.waitForTimeout(400);await ev(o=>{__ed.vai(12.05);if(o)__ed.muda(o);else{const a=__ed.atual();__ed.muda({'mR.x':a['mR.x'],'mR.y':a['mR.y']+.05,'mR.z':a['mR.z']});}__ed.gravar(true);},o);await p.waitForTimeout(300);
 const o1=await ponta();if(nome==='ombro 20°')await folha('teclar_depois_ombro20');
 const y0=o0.map(x=>x[0]),y1=o1.map(x=>x[0]),f0=o0.map(x=>x[1]),f1=o1.map(x=>x[1]),r=est(y1).sd/(est(y0).sd||1),c=corr(y0,y1),dd=est(f1).sd;
 const mov=Math.max(...y1.map((v,i)=>Math.abs(v-y0[i])));const s3=o=>Math.sqrt([0,2,3].reduce((a,j)=>a+est(o.map(x=>x[j])).sd**2,0));AD.push([nome,s3(o1)/(s3(o0)||1),c,dd,mov]);}
ok('Camada por cima: no teclar (12–14 s) ombro 20° e mão +5 cm mantêm o teclar (altura da ponta do dedo varia como no original, dedos animados)',AD.every(([n,r,c,dd,mov])=>r>.7&&r<1.4&&dd>=.5*est(o0.map(x=>x[1])).sd&&mov>.005),AD.map(([n,r,c,dd,mov])=>`${n}: variação 3D ${r.toFixed(2)}× correlação da altura ${c.toFixed(2)} dedos sd ${dd.toFixed(3)} desloc ${mov.toFixed(3)}`).join(' · ')+' · provas/teclar_antes.png, teclar_depois_ombro20.png');
// chave antiga (absoluta, sem o original guardado) continua como estava: "Substituir" (mão parada)
const ab=await ev(()=>{document.getElementById('confSim').click();__ed.zera();__ed.vai(12.05);const a={...__ed.atual()};__ed.chaves.push({id:'kantiga',t:12.05,ease:'suave',v:{'mR.x':a['mR.x'],'mR.y':a['mR.y'],'mR.z':a['mR.z']}});const ys=[];for(const t of[12.2,12.8,13.6]){__ed.vai(t);ys.push(__ed.atual()['mR.y']);}__ed.chaves.pop();__ed.vai(10.5);return Math.max(...ys)-Math.min(...ys);});
ok('Chave antiga (absoluta) continua como "Substituir" (pose fixa)',ab<1e-4,'variação '+ab.toFixed(5));
await limpa();
// ===== "por quê?" na chave e resumo para o Claude
await ev(()=>{__ed.vai(13);__ed.muda({'palmaR':-1.2});document.getElementById('porque').value='palma para baixo para teclar';__ed.gravar(true);});await p.waitForTimeout(400);
await p.click('#resumo');await p.waitForTimeout(400);const rs=await ev(()=>({t:document.getElementById('resumoTxt').textContent,db:JSON.parse(localStorage.mock||'{}')._resumo,k:__ed.chaves.find(k=>Math.abs(k.t-13)<.02)}));
const rsOk=!!rs.k&&rs.k.porque==='palma para baixo para teclar'&&/por quê: palma para baixo/.test(rs.t)&&!!rs.db&&rs.db.texto===rs.t;
ok('"Por quê?" salvo na chave + Resumo das mudanças (edicoes/_resumo)',rsOk,rs.t.split('\n').slice(0,2).join(' / '));
// ===== resumo: fechar no X, de novo com Esc, minimizar; editor responde depois
const rz=[];await p.click('#resumoFecha');await p.waitForTimeout(150);rz.push(await ev(()=>document.getElementById('resumoBox').hidden));
await p.click('#resumo');await p.waitForTimeout(300);rz.push(await ev(()=>!document.getElementById('resumoBox').hidden));await p.keyboard.press('Escape');await p.waitForTimeout(150);rz.push(await ev(()=>document.getElementById('resumoBox').hidden));
await p.click('#resumo');await p.waitForTimeout(300);await p.click('#resumoMinimiza');rz.push(await ev(()=>document.getElementById('resumoBox').hidden&&!document.getElementById('resumoMin').hidden));await p.click('#resumoMin');rz.push(await ev(()=>!document.getElementById('resumoBox').hidden));await p.mouse.click(5,700);await p.waitForTimeout(150);rz.push(await ev(()=>document.getElementById('resumoBox').hidden));
await limpa();const rzSel=await seleciona('cabeca',T0);rz.push(rzSel==='clique');
ok('Resumo: fecha no X, Esc, clique fora; minimiza e reabre; editor responde depois',rz.every(x=>x),rz.join(','));
// ===== multisseleção: braço direito + Ctrl+clique no braço esquerdo, girar no anel, os dois mudam; um Ctrl+Z desfaz os dois
await limpa();await seleciona('bracoR',T0);const pL=await ev(`(()=>{${pre}return U.ponto(B(-1).sup);})()`);let msOk=[];
if(pL){await p.keyboard.down('Control');await p.mouse.click(pL[0],pL[1]);await p.keyboard.up('Control');await p.waitForTimeout(200);}
const ms0=await ev(()=>({n:__ed.todos().length,ks:__ed.todos().map(s=>s.k+s.l),pn:document.getElementById('painel').textContent.includes('2 peças'),R:__ed.atual()['braR.x'],L:__ed.atual()['braL.x'],c:__ed.chaves.length}));
msOk.push(ms0.n===2,ms0.pn);
const anel=await ev(()=>{const G=document.getElementById('giz')._geo,h=G&&G.hit.find(h=>h.g==='r:x');if(!h)return null;const r=document.getElementById('arrasto').getBoundingClientRect(),j=10,a=h.pts[j-1],b=h.pts[j+1];return[r.left+h.pts[j][0],r.top+h.pts[j][1],b[0]-a[0],b[1]-a[1]];});
if(anel){const L=Math.hypot(anel[2],anel[3])||1;await p.mouse.move(anel[0],anel[1]);await p.mouse.down();await p.mouse.move(anel[0]+40*anel[2]/L,anel[1]+40*anel[3]/L,{steps:6});await p.mouse.up();await p.waitForTimeout(400);}
const ms1=await ev(()=>({R:__ed.atual()['braR.x'],L:__ed.atual()['braL.x'],c:__ed.chaves.length,k:__ed.chaves.at(-1)&&Object.keys(__ed.chaves.at(-1).v)}));
await p.locator('.tela').screenshot({path:PV+'multisselecao.png'});
const mark=await ev(()=>document.querySelectorAll('#marcas i[data-k]').length);
msOk.push(Math.abs(ms1.R-ms0.R)>.05,Math.abs(ms1.L-ms0.L)>.05,ms1.c===ms0.c+1,mark>=1);
await p.keyboard.press('Control+z');await p.waitForTimeout(300);const ms2=await ev(()=>({R:__ed.atual()['braR.x'],L:__ed.atual()['braL.x'],c:__ed.chaves.length}));
msOk.push(Math.abs(ms2.R-ms0.R)<1e-4,Math.abs(ms2.L-ms0.L)<1e-4,ms2.c===ms0.c);
await p.keyboard.press('Escape');const msE=await ev(()=>__ed.todos().length);msOk.push(msE===0);
ok('Multisseleção: braço dir. + Ctrl+clique braço esq., anel gira os dois, 1 chave, 1 Ctrl+Z desfaz os dois, Esc limpa',msOk.every(x=>x),`${ms0.ks.join('+')} · dir ${ms0.R.toFixed(2)}→${ms1.R.toFixed(2)}→${ms2.R.toFixed(2)} · esq ${ms0.L.toFixed(2)}→${ms1.L.toFixed(2)}→${ms2.L.toFixed(2)} · [${msOk.map(x=>x?1:0).join('')}] · provas/multisselecao.png`);
// ===== chaves na linha do tempo: 2 chaves, Shift+clique seleciona as duas, Delete apaga, pose volta ao original, Ctrl+Z traz de volta
await limpa();await ev(()=>__ed.pega(null));const kd0=await ev(()=>{__ed.vai(31);return{n:__ed.chaves.length,nod:__ed.atual().nod};});
await ev(()=>{__ed.vai(31);__ed.muda({nod:.6});__ed.gravar(true);__ed.vai(33);__ed.muda({nod:-.4});__ed.gravar(true);});await p.waitForTimeout(400);
const ids=await ev(()=>__ed.chaves.filter(k=>k.t===31||k.t===33).map(k=>k.id));
for(const [i,id] of ids.entries()){const bx=await ev(id=>{const e=document.querySelector(`#marcas i[data-k="${id}"]`);if(!e)return{x:0,y:0,width:0,height:0,falta:[id,document.querySelectorAll('#marcas i').length]};const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};},id);if(bx.falta)console.log('FALTA',bx.falta);if(i)await p.keyboard.down('Shift');await p.mouse.click(bx.x+bx.width/2,bx.y+bx.height/2);if(i)await p.keyboard.up('Shift');await p.waitForTimeout(150);}
const kd1=await ev(()=>({sel:__ed.kSet().size,on:document.querySelectorAll('#marcas i.on').length}));
await p.keyboard.press('Delete');await p.waitForTimeout(400);const kd2=await ev(()=>{__ed.vai(31);return{n:__ed.chaves.length,nod:__ed.atual().nod,db:Object.keys(JSON.parse(localStorage.mock||'{}')).length};});
await p.keyboard.press('Control+z');await p.waitForTimeout(400);const kd3=await ev(()=>__ed.chaves.length);
ok('Linha do tempo: Shift+clique seleciona 2 chaves, Delete apaga (pose = original, salvo), Ctrl+Z traz de volta',ids.length===2&&kd1.sel===2&&kd1.on===2&&kd2.n===kd0.n&&Math.abs(kd2.nod-kd0.nod)<1e-4&&kd3===kd0.n+2,`selecionadas ${kd1.sel} · chaves ${kd0.n}→${kd0.n+2}→${kd2.n}→${kd3} · nod ${kd0.nod.toFixed(3)} / depois ${kd2.nod.toFixed(3)}`);
await ev(()=>{__ed.desfazer();__ed.desfazer();});await limpa();
// ===== setas LOCAIS: antebraço girado 90°, a seta X na tela = eixo X do osso projetado; arrastar a seta leva a mão nessa direção (erro < 5°)
await limpa();await seleciona('antR',T0,false);
const lc=await ev(()=>{__ed.muda({'antR.y':Math.PI/2});__ed.pega(__ed.sel);const G=document.getElementById('giz')._geo,out={modo:__ed.modoEixo,e:[]};
 for(const a of['x','y','z']){const d=G.ax[a];if(!d)continue;const q=__ed.locQ(__ed.sel),U3=new U.T.Vector3(a==='x'?1:0,a==='y'?1:0,a==='z'?1:0).applyQuaternion(q),cam=U.fr.dbg.cam,rt=new U.T.Vector3(1,0,0).applyQuaternion(cam.quaternion),up=new U.T.Vector3(0,1,0).applyQuaternion(cam.quaternion),v=[U3.dot(rt),-U3.dot(up)];
  const ang=Math.acos(Math.max(-1,Math.min(1,(d[0]*v[0]+d[1]*v[1])/Math.hypot(...d)/Math.hypot(...v))))*180/Math.PI;out.e.push([a,ang,d,G.c]);}return out;});
const r0=await ev(()=>document.getElementById('arrasto').getBoundingClientRect().toJSON());let mv=[];
for(const [a,ang,d,c] of lc.e){const L=Math.hypot(...d),P=[r0.left+c[0]+d[0]*.85,r0.top+c[1]+d[1]*.85];
 const h0=await ev((()=>{const a=__ed.atual(),g=U.fr.dbg.tito.grupo;g.updateMatrixWorld(true);return __ed.scr(g.localToWorld(new U.T.Vector3(a['mR.x'],a['mR.y'],a['mR.z'])));}));
 await p.mouse.move(P[0],P[1]);await p.mouse.down();await p.mouse.move(P[0]+30*d[0]/L,P[1]+30*d[1]/L,{steps:6});await p.mouse.up();await p.waitForTimeout(250);
 const h1=await ev((()=>{const a=__ed.atual(),g=U.fr.dbg.tito.grupo;g.updateMatrixWorld(true);return __ed.scr(g.localToWorld(new U.T.Vector3(a['mR.x'],a['mR.y'],a['mR.z'])));}));const v=[h1[0]-h0[0],h1[1]-h0[1]];
 mv.push([a,Math.acos(Math.max(-1,Math.min(1,(d[0]*v[0]+d[1]*v[1])/L/(Math.hypot(...v)||1e-9))))*180/Math.PI,Math.hypot(...v)]);await p.keyboard.press('Control+z');await p.waitForTimeout(150);}
await limpa();
ok('Setas Local: antebraço girado 90°, seta = eixo do osso na tela e arrastar segue a seta (< 5°)',lc.modo==='local'&&lc.e.length>=2&&lc.e.every(x=>x[1]<5)&&mv.length>=2&&mv.every(x=>x[1]<5&&x[2]>3),'seta×eixo '+lc.e.map(x=>x[0]+' '+x[1].toFixed(1)+'°').join(', ')+' · arrasto×seta (alvo da mão) '+mv.map(x=>x[0]+' '+x[1].toFixed(1)+'° ('+x[2].toFixed(0)+' px)').join(', '));
// ===== arrastar chave na linha do tempo: 12,0 → 11,5 s; pose em 11,5 = pose antiga em 12,0; Ctrl+Z volta
await limpa();await ev(()=>__ed.pega(null));const kv=await ev(()=>{__ed.vai(12);__ed.muda({nod:.55,faceX:.3});__ed.gravar(true);__ed.vai(12);const k=__ed.chaves.find(k=>Math.abs(k.t-12)<.02);return{id:k.id,nod:__ed.atual().nod,fx:__ed.atual().faceX};});await p.waitForTimeout(300);
const bb=await ev(id=>{const r=document.querySelector(`#marcas i[data-k="${id}"]`).getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};},kv.id),mw=(await p.locator('#marcas').boundingBox()).width;const x0=bb.x+bb.width/2,y0=bb.y+bb.height/2,dxk=-.5/64.3*mw;
await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dxk,y0,{steps:6});const tipv=await ev(()=>!document.getElementById('ktip').hidden&&document.getElementById('ktip').textContent);await p.mouse.up();await p.waitForTimeout(400);
const kv1=await ev(id=>{const k=__ed.chaves.find(k=>k.id===id);__ed.vai(11.5);return{t:k.t,nod:__ed.atual().nod,fx:__ed.atual().faceX,db:(JSON.parse(localStorage.mock||'{}')[id]||{}).t};},kv.id);
await p.keyboard.press('Control+z');await p.waitForTimeout(300);const kv2=await ev(id=>__ed.chaves.find(k=>k.id===id).t,kv.id);
ok('Arrastar chave: 12,0 → 11,5 s (encaixa no quadro, dica do tempo, salvo), pose igual, Ctrl+Z volta',Math.abs(kv1.t-11.5)<.02&&Math.abs(kv1.nod-kv.nod)<1e-3&&Math.abs(kv1.fx-kv.fx)<1e-3&&Math.abs(kv2-12)<.02&&!!tipv,`t ${kv1.t} (banco ${kv1.db}) · nod ${kv.nod.toFixed(3)}/${kv1.nod.toFixed(3)} · dica "${tipv}" · Ctrl+Z → ${kv2}`);
await ev(()=>__ed.desfazer());await limpa();
// ===== sem "pulo" ao clicar e segurar: em tempo animado com edição, apertar e soltar sem mexer = 0; 1 px = mudança mínima
await limpa();{const fl=[];await ev(()=>{__ed.vai(23);__ed.muda({'braR.x':.4,'mR.y':.05});__ed.gravar(true);});
 const pose=()=>ev(()=>{const T=U.fr.dbg.tito,V=U.T.Vector3,o=[];T.grupo.updateMatrixWorld(true);for(const b of T.bracos)o.push(b.mao.getWorldPosition(new V()),b.cot.getWorldPosition(new V()));for(const n of T.pernas||[])o.push(n.pe.getWorldPosition(new V()),n.joelho.getWorldPosition(new V()));for(const k in U.fr.dbg.objetos){const x=U.fr.dbg.objetos[k];if(x&&x.getWorldPosition)o.push(x.getWorldPosition(new V()));}return o.map(v=>[v.x,v.y,v.z]);});
 const dif=(a,b)=>Math.max(...a.map((v,i)=>Math.hypot(v[0]-b[i][0],v[1]-b[i][1],v[2]-b[i][2])));
 for(const n of['bracoR','antR','maoR','coxaR','pernaR','peR','copo','notebook']){const t=tempos[n]||T0;await seleciona(n,t,false);await ev(()=>__ed.pega(null));
  let pt=await ev(`(()=>{${pre}const [r]=${S[n]};return U.ponto(r);})()`);if(!pt){await ev(()=>__ed.vai(13));pt=await ev(`(()=>{${pre}const [r]=${S[n]};return U.ponto(r);})()`);}if(!pt){fl.push([n,'sem ponto']);continue;}
  const a=await pose();await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.waitForTimeout(80);const b=await pose();await p.mouse.up();await p.waitForTimeout(120);const c=await pose();
  await p.mouse.down();await p.mouse.move(pt[0]+1,pt[1]);await p.waitForTimeout(80);const d=await pose();await p.mouse.up();await p.waitForTimeout(150);await ev(()=>__ed.zera());
  fl.push([n,dif(a,b),dif(a,c),dif(a,d)]);}
 await ev(()=>__ed.desfazer());await limpa();
 ok('Sem pulo ao clicar e segurar (8 partes, tempo animado com edição): apertar/soltar = 0, 1 px < 1 cm (sem pulo)',fl.every(x=>typeof x[1]==='number'&&x[1]<1e-5&&x[2]<1e-5&&x[3]<1e-2),fl.map(x=>x[0]+(typeof x[1]==='number'?' '+x[1].toExponential(0)+'/'+x[2].toExponential(0)+'/'+x[3].toFixed(4):' '+x[1])).join(' · '));}
await limpa();
// ===== Ctrl+C / Ctrl+V de pose: mão direita + copo no fim de um plano, colar no começo do próximo; distância mão-copo igual (< 1 mm); Ctrl+Z desfaz
await limpa();{const cp=await ev(`(()=>{${pre}const cs=__ed.cortes();const c=cs.find(x=>x>16)||cs[0];return{c};})()`);const t1=+(cp.c-.2).toFixed(2),t2=+(cp.c+.1).toFixed(2);
 await ev(`(()=>{${pre}__ed.vai(${t1});__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});__ed.pega({k:"obj",o:"copo",nome:"Copo",raiz:O.copo},true);})()`);
 const dist=()=>ev(()=>{const T=U.fr.dbg.tito;T.grupo.updateMatrixWorld(true);return T.maos.dir.getWorldPosition(new U.T.Vector3()).distanceTo(U.fr.dbg.objetos.copo.getWorldPosition(new U.T.Vector3()));});
 const d1=await dist();const n0=await ev(()=>__ed.chaves.length);await p.keyboard.press('Control+c');
 await ev(t=>__ed.vai(t),t2);const d2a=await dist();await p.keyboard.press('Control+v');await p.waitForTimeout(400);await ev(t=>__ed.vai(t),t2);const d2=await dist();const n1=await ev(()=>__ed.chaves.length);
 await p.keyboard.press('Control+z');await p.waitForTimeout(300);await ev(t=>__ed.vai(t),t2);const d3=await dist();const n2=await ev(()=>__ed.chaves.length);
 ok('Ctrl+C/Ctrl+V de pose (mão + copo, fim de um plano → começo do próximo): mão-copo igual, Ctrl+Z desfaz',Math.abs(d2-d1)<1e-3&&n1===n0+1&&n2===n0&&Math.abs(d3-d2a)<1e-4,`corte ${cp.c} s · ${t1}→${t2} s · mão-copo ${(d1*1000).toFixed(1)} mm → antes de colar ${(d2a*1000).toFixed(1)} → colado ${(d2*1000).toFixed(1)} mm · Ctrl+Z ${(d3*1000).toFixed(1)} mm · chaves ${n0}→${n1}→${n2}`);
 await ev(()=>__ed.pega(null));await limpa();}
// ===== setas do teclado: sempre andam na linha do tempo (mão selecionada: → ×5 = 5 quadros, nenhuma edição na mão)
await limpa();{await ev(`(()=>{${pre}__ed.vai(20);__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});})()`);await p.focus('#barra');
 const a0=await ev(()=>({t:+document.getElementById('barra').value,n:__ed.chaves.length,sy:scrollY}));for(let i=0;i<5;i++)await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
 const a1=await ev(()=>({t:+document.getElementById('barra').value,n:__ed.chaves.length,v:Object.keys(__ed.vivo()).length,s:__ed.sel&&__ed.sel.k,sy:scrollY,ed:__ed.valor('mR.x',+document.getElementById('barra').value,0)}));
 await p.keyboard.press('Shift+ArrowLeft');const a2=await ev(()=>+document.getElementById('barra').value);
 ok('Setas do teclado: → ×5 = 5 quadros com a mão selecionada, sem editar a mão; Shift+← = 1 s',Math.abs(a1.t-a0.t-5/30)<.011&&a1.n===a0.n&&a1.v===0&&a1.ed==null&&a1.s==='mao'&&a1.sy===a0.sy&&Math.abs(a1.t-1-a2)<.011,`${a0.t.toFixed(3)} → ${a1.t.toFixed(3)} s · chaves ${a0.n}→${a1.n} · mexidas ${a1.v} · Shift+← ${a2.toFixed(3)}`);
 await ev(()=>__ed.pega(null));await limpa();}
// ===== parado não gira: com edições em várias partes e objetos, redesenhar o mesmo tempo (parado, depois de tocar, depois de ir e voltar) não muda nada
const pg=await ev(()=>{document.getElementById('confSim').click();__ed.zera();const t=45;__ed.vai(t);
 __ed.muda({'coxR.x':-.4,'canR.x':.3,'peR.x':.2,'quad.y':-.1,'quad.ry':.3,'troncoX':.2,'troncoY':.2,'braR.x':-.4,'antL.x':-.3,'maoRx':.4,'palmaL':.5,'dR3.c':.5,'notebook.ry':.3,'copo.rx':.2});__ed.gravar(true);
 const T=U.fr.dbg.tito,O=U.fr.dbg.objetos,ob=[];T.grupo.traverse(o=>ob.push(o));for(const k in O)if(O[k])ob.push(O[k]);
 const foto=()=>ob.map(o=>[...o.quaternion.toArray(),...o.position.toArray()]);__ed.vai(t);const a=foto();let mx=0;
 const cmp=()=>{const b=foto();for(let i=0;i<a.length;i++)for(let j=0;j<7;j++)mx=Math.max(mx,Math.abs(a[i][j]-b[i][j]));};
 for(let i=0;i<30;i++){__ed.vai(t);cmp();}for(let x=t-1;x<t;x+=.04)__ed.vai(x);__ed.vai(t);cmp();__ed.vai(3);__ed.vai(t);cmp();return{mx,n:ob.length};});
await p.waitForTimeout(1500);const pg2=await ev(()=>{const t=45;__ed.vai(t);const T=U.fr.dbg.tito,q=T.pernas[0].coxa.quaternion.clone();for(let i=0;i<20;i++)__ed.vai(t);return T.pernas[0].coxa.quaternion.angleTo(q);});
ok('Parado não gira: 30 redesenhos + tocar + ir e voltar com 14 partes/objetos editados (variação 0)',pg.mx<1e-6&&pg2<1e-6,'variação máx '+pg.mx.toExponential(1)+' em '+pg.n+' peças; coxa '+pg2.toExponential(1));
await ev(()=>{document.getElementById('confSim').click();});await limpa();
// ===== só mexer a câmera não muda a pose (peça selecionada: pé, dedo, coxa, braço) + arrasto livre na perna não muda comprimento
const cmr=[];for(const n of['peR','dedoR3','coxaR','bracoR']){await seleciona(n,tempos[n]??T0,false);await ev(()=>{__ed.muda({'peR.x':.3,'dR3.c':.4,'coxR.x':-.3,'braR.x':-.3});__ed.gravar(true);});await p.waitForTimeout(200);
 const foto=()=>ev(()=>{const o=[];U.fr.dbg.tito.grupo.traverse(x=>o.push(...x.quaternion.toArray(),...x.position.toArray(),...x.scale.toArray()));return o;});const a=await foto();
 const ar2=await p.locator('#arrasto').boundingBox();const x=ar2.x+ar2.width*.8,y=ar2.y+ar2.height*.15;await p.mouse.move(x,y);
 for(let i=0;i<6;i++){await p.mouse.wheel(0,i%2?200:-200);await p.waitForTimeout(80);}
 await p.mouse.down({button:'right'});await p.mouse.move(x+50,y+30,{steps:8});await p.mouse.up({button:'right'});await p.mouse.down({button:'middle'});await p.mouse.move(x-60,y,{steps:8});await p.mouse.up({button:'middle'});await p.waitForTimeout(300);
 const b2=await foto();cmr.push([n,Math.max(...a.map((v,i)=>Math.abs(v-b2[i])))]);await ev(()=>{document.getElementById('confSim').click();__ed.camE.on=false;});}
ok('Só mexer a câmera (zoom, deslocar, girar) não muda a pose da peça selecionada',cmr.every(x=>x[1]<1e-6),cmr.map(x=>x[0]+':'+x[1].toExponential(1)).join(' '));
const comp=await ev(()=>{const T=U.fr.dbg.tito,L=T.pernas[0],V=U.T.Vector3,o=[];const med=()=>{const K=L.joelho.getWorldPosition(new V()),C=L.coxa.getWorldPosition(new V()),N=L.canela.getWorldPosition(new V());return[C.distanceTo(K)*2,N.distanceTo(K)*2];};
 for(const t of[25,60]){__ed.zera();__ed.vai(t);const m0=med();for(const v of[{'coxR.x':-1},{'canR.x':1.4},{'coxR.z':.5},{'pR.y':.15,'pR.z':.1},{'quad.y':-.2}]){__ed.zera();__ed.vai(t);__ed.muda(v);const m=med();o.push(Math.max(Math.abs(m[0]-m0[0]),Math.abs(m[1]-m0[1])));}}__ed.zera();return Math.max(...o);});
const pf3=[];for(const t of[25,60])for(const v of[{},{'coxR.x':-1},{'canR.x':1.4},{'coxR.z':.5,'coxR.y':.4},{'coxR.x':-1.3,'canR.x':1.2}]){await ev(([t,v])=>{__ed.zera();__ed.vai(t);__ed.muda(v);},[t,v]);const f=PV+`_l${pf3.length}.png`;await p.locator('.tela').screenshot({path:f});pf3.push(f);}
execSync(`montage ${pf3.join(' ')} -tile 5x2 -geometry 150x267+2+2 ${PV}pernas.png && rm ${pf3.join(' ')}`);await limpa();
ok('Perna: girar coxa/dobrar joelho/arrastar pé/quadril não mudam comprimento (sentado e em pé)',comp<2e-3,'diferença máx '+comp.toFixed(4)+' m · provas/pernas.png (original, levantar, dobrar, abrir/cruzar, levantar+dobrar)');
// ===== multisseleção MISTA: mão direita + Ctrl+clique no copo (copo na mão), arrastar 10 cm: mão-copo constante (< 1 mm) durante e depois; 1 chave; 1 Ctrl+Z volta os dois
await limpa();{const TC=20;await ev(`(()=>{${pre}__ed.vai(${TC});__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});})()`);
 const st=()=>ev(()=>{const T=U.fr.dbg.tito;T.grupo.updateMatrixWorld(true);const m=T.maos.dir.getWorldPosition(new U.T.Vector3()),c=U.fr.dbg.objetos.copo.getWorldPosition(new U.T.Vector3());return{d:m.distanceTo(c),m:m.toArray(),c:c.toArray(),n:__ed.chaves.length,sel:__ed.todos().map(s=>s.k+(s.l||s.o||''))};});
 const cpt=await ev(()=>U.ponto(U.fr.dbg.objetos.copo));const ca=await ev(([x,y])=>{const l=__ed.candidatos({clientX:x,clientY:y});return l.map(s=>s&&(s.k+(s.o||s.l||'')));},cpt||[0,0]);
 if(cpt){await p.keyboard.down('Control');await p.mouse.click(cpt[0],cpt[1]);await p.keyboard.up('Control');await p.waitForTimeout(200);}
 const a=await st();
 // Ctrl+Alt+clique: com a mão já selecionada, soma a peça de trás (não tira a mão)
 const alt=await ev(([x,y])=>{const l=__ed.candidatos({clientX:x,clientY:y});return l.length;},cpt||[0,0]);
 const px10=await ev(()=>{const c=U.fr.dbg.objetos.copo.getWorldPosition(new U.T.Vector3()),a=__ed.scr(c),b=__ed.scr(c.clone().add(new U.T.Vector3(.1,0,0)));return[b[0]-a[0],b[1]-a[1]];});
 // ponto para arrastar: sobre a mão ou o copo (já selecionados) e fora das alças do gizmo
 const sp=await ev(([x0,y0])=>{for(let r=0;r<=60;r+=3)for(let a=0;a<16;a++){const x=x0+r*Math.cos(a/16*6.283),y=y0+r*Math.sin(a/16*6.283),l=__ed.candidatos({clientX:x,clientY:y})[0];if(l&&(l.o==='copo'||(l.k==='mao'&&l.l==='mR'))&&!__ed.gzPerto({clientX:x,clientY:y}))return[x,y,l.k];}return null;},cpt||[0,0]);
 const dur=[];if(cpt&&sp){const cpt=sp;await p.mouse.move(cpt[0],cpt[1]);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(cpt[0]+px10[0]*i/8,cpt[1]+px10[1]*i/8);await p.waitForTimeout(40);dur.push((await st()).d);}await p.mouse.up();await p.waitForTimeout(400);}
 const b2=await st();await ev(t=>__ed.vai(t),TC);const b3=await st();
 await p.locator('.tela').screenshot({path:PV+'multisselecao_objeto.png'});
 const mv=Math.hypot(b3.c[0]-a.c[0],b3.c[1]-a.c[1],b3.c[2]-a.c[2]),mvm=Math.hypot(b3.m[0]-a.m[0],b3.m[1]-a.m[1],b3.m[2]-a.m[2]);
 await p.keyboard.press('Control+z');await p.waitForTimeout(300);await ev(t=>__ed.vai(t),TC);const z=await st();
 const desv=Math.max(...dur.map(d=>Math.abs(d-a.d)),Math.abs(b3.d-a.d));const zc=Math.hypot(z.c[0]-a.c[0],z.c[1]-a.c[1],z.c[2]-a.c[2]),zm=Math.hypot(z.m[0]-a.m[0],z.m[1]-a.m[1],z.m[2]-a.m[2]);
 ok('Multisseleção mista: mão + Ctrl+clique no copo, arrastar 10 cm: mão-copo constante, 1 chave, 1 Ctrl+Z volta os dois',a.sel.length===2&&a.sel.includes('maomR')&&a.sel.includes('objcopo')&&desv<1e-3&&mv>.08&&mvm>.08&&b3.n===a.n+1&&z.n===a.n&&zc<1e-4&&zm<1e-4,
  `seleção ${a.sel.join('+')}, arrasto em ${sp&&sp[2]} (candidatos no clique: ${ca.join(',')}) · mão-copo ${(a.d*1000).toFixed(1)} mm, desvio máx ${(desv*1000).toFixed(2)} mm durante/depois · copo andou ${(mv*100).toFixed(1)} cm, mão ${(mvm*100).toFixed(1)} cm · chaves ${a.n}→${b3.n}→${z.n} · Ctrl+Z copo ${(zc*1000).toFixed(2)} mm, mão ${(zm*1000).toFixed(2)} mm · provas/multisselecao_objeto.png`);
 // linha do tempo e Voltar ao original com a seleção mista
 await ev(`(()=>{${pre}__ed.vai(${TC});__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});__ed.pega({k:"obj",o:"copo",nome:"Copo",raiz:O.copo},true);__ed.muda({'mR.x':__ed.atual()['mR.x']+.05,'copo.x':__ed.atual()['copo.x']+.05});__ed.gravar(true);})()`);await p.waitForTimeout(300);
 const tl=await ev(()=>({f:__ed.filtro,m:document.querySelectorAll('#marcas i[data-k]').length}));await p.click('#original');await p.waitForTimeout(300);await ev(t=>__ed.vai(t),TC);const vo=await st();
 ok('Seleção mista: linha do tempo mostra a chave; "Voltar ao original" tira mão e copo',tl.m>=1&&tl.f.includes('Copo')&&tl.f.includes('Braço direito')&&Math.hypot(vo.c[0]-a.c[0],vo.c[1]-a.c[1],vo.c[2]-a.c[2])<1e-4&&Math.hypot(vo.m[0]-a.m[0],vo.m[1]-a.m[1],vo.m[2]-a.m[2])<1e-4,`filtro ${tl.f.join(' · ')} · losangos ${tl.m} · depois: copo ${(Math.hypot(vo.c[0]-a.c[0],vo.c[1]-a.c[1],vo.c[2]-a.c[2])*1000).toFixed(2)} mm do original`);
 await ev(()=>__ed.pega(null));await limpa();}
// ===== polegar ANATÔMICO: dobrar 0/50/100% vai para o centro da palma, opor 0/50/100% vai para a frente da palma; nunca para trás do dorso; as duas mãos;
// vistas: palma, lado e a câmera do plano "se eu tivesse" (19,6 s). Folha provas/polegar2.png. Depois: arrastar para trás (livre e anel) não passa de ~10° para trás (polegar e dedos)
await limpa();{const TPL=19.6,pf=[],res=[];const cols=[['c',0],['c',.75],['c',1.5],['a',.45],['a',.9]];
 const mede=L=>ev(L=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(L==='R')),V=U.T.Vector3,d=b.pol,j=d.userData.segs[0];T.grupo.updateMatrixWorld(true);
  const tipW=j.localToWorld(new V(0,-.016,0)),loc=b.mao.worldToLocal(tipW.clone()),pc=new V(0,-.035,.015);
  const vb=new V(0,-1,0).applyQuaternion(d.quaternion),vt=new V(0,-1,0).applyQuaternion(j.quaternion).applyQuaternion(d.quaternion),F=d.userData.ed.F;
  const ip=Math.atan2(new V().crossVectors(vb,vt).dot(F),vb.dot(vt));
  const dedos=Math.max(...b.dedos.flatMap(x=>[x.rotation.x,...x.userData.segs.map(s=>s.rotation.x)]));
  return{z:loc.z,d:loc.distanceTo(pc),ip:ip*180/Math.PI,dedoTras:dedos*180/Math.PI};},L);
 const vista=(L,v)=>ev(([L,v,TPL])=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(L==='R')),V=U.T.Vector3;__ed.camE.on=false;if(v==='cam')return;
  const pc=b.mao.localToWorld(new V(0,-.04,0)),q=b.mao.getWorldQuaternion(new U.T.Quaternion()),n=(v==='palma'?new V(0,0,1):new V(b.s,0,.25).normalize()).applyQuaternion(q);
  __ed.camE.on=true;__ed.camE.alvo=pc;__ed.camE.d=.3;__ed.camE.az=Math.atan2(n.x,n.z);__ed.camE.el=Math.asin(Math.max(-1,Math.min(1,n.y)));__ed.vai(TPL);},[L,v,TPL]);
 for(const[L,v]of[['R','palma'],['R','lado'],['L','palma'],['L','lado'],['R','cam']])for(const[e,x]of cols){
  await ev(([L,e,x,TPL])=>{__ed.camE.on=false;__ed.zera();__ed.vai(TPL);__ed.muda({['d'+L+'4.'+e]:x});},[L,e,x,TPL]);await vista(L,v);const m=await mede(L);res.push({L,v,e,x,...m});
  const f=PV+`_q${pf.length}.png`;await p.locator('.tela').screenshot({path:f});execSync(`convert ${f} -resize 200x -gravity South -background white -splice 0x16 -pointsize 13 -annotate +0+1 "${L==='R'?'dir':'esq'} ${v} ${e==='c'?'dobrar':'opor'} ${Math.round(x/(e==='c'?1.5:.9)*100)}%" ${f}`);pf.push(f);}
 execSync(`montage ${pf.join(' ')} -tile 5x -geometry +2+2 ${PV}polegar2.png && rm ${pf.join(' ')}`);await ev(()=>{__ed.camE.on=false;__ed.zera();});
 const por=(L,e)=>res.filter(r=>r.L===L&&r.v==='palma'&&r.e===e);
 const okD=['R','L'].every(L=>{const c=[res.find(r=>r.L===L&&r.v==='palma'&&r.e==='c'&&r.x===0),...por(L,'c').slice(1)];return c[1].d<c[0].d&&c[2].d<c[1].d;});
 const okO=['R','L'].every(L=>{const a=[res.find(r=>r.L===L&&r.v==='palma'&&r.x===0),...por(L,'a')];return a[1].z>a[0].z&&a[2].z>a[1].z;});
 const zmin=Math.min(...res.map(r=>r.z));
 ok('Polegar: dobrar 0/50/100% aproxima a ponta do centro da palma (as duas mãos)',okD,['R','L'].map(L=>L+': '+res.filter(r=>r.L===L&&r.v==='palma'&&r.e==='c').map(r=>(r.d*1000).toFixed(0)+' mm').join('→')).join(' · ')+' · provas/polegar2.png');
 ok('Polegar: opor 0/50/100% leva a ponta para a FRENTE da palma (as duas mãos)',okO,['R','L'].map(L=>L+': z '+[res.find(r=>r.L===L&&r.v==='palma'&&r.x===0),...por(L,'a')].map(r=>(r.z*1000).toFixed(0)+' mm').join('→')).join(' · '));
 ok('Polegar: a ponta nunca fica atrás do dorso da mão (acima do plano de cima) ao dobrar/opor',zmin>-.012,`z mínimo da ponta no espaço da mão ${(zmin*1000).toFixed(1)} mm (dorso em -24 mm, palma em +24 mm)`);
 // arrastar PARA TRÁS: livre (4 direções) e anel; ângulos finais ≥ −10°
 const tras=[];for(const L of['R','L']){const tt=L==='R'?TPL:23;
  for(const[n,sel]of[['polegar',`{k:"dedo",l:"m${L}",i:4,d:"d${L}4",nome:"Polegar",raiz:B(${L==='R'?1:-1}).pol}`],['indicador',`{k:"dedo",l:"m${L}",i:${L==='R'?3:0},d:"d${L}${L==='R'?3:0}",nome:"Indicador",raiz:B(${L==='R'?1:-1}).dedos[${L==='R'?3:0}]}`]])
   for(const[dx,dy]of[[0,-1],[0,1],[1,0],[-1,0]]){await ev(`(()=>{${pre}__ed.camE.on=false;__ed.zera();__ed.vai(${tt});__ed.pega(${sel});})()`);
    const pt=await ev(`(()=>{${pre}const s=${sel};return U.ponto(s.raiz,[]);})()`)||await ev(()=>{const r=document.getElementById('arrasto').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];});
    await ev(`(()=>{${pre}const s=${sel};const ch={};for(const e of['c','a','f1','f2','f3'])if(__ed.CAN.find(x=>x[0]===s.d+'.'+e)){const m=__ed.CAN.find(x=>x[0]===s.d+'.'+e);ch[s.d+'.'+e]=e==='c'?m[4]*4:0;}__ed.muda(Object.fromEntries(Object.entries(ch).map(([k,v])=>[k,v])));})()`); // valor absurdo para trás (como se viesse de chave antiga)
    const m=await mede(L);tras.push([L,n,'valor -4×limite',m.ip,m.dedoTras]);
    await ev(()=>__ed.zera());await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+dx*400,pt[1]+dy*400,{steps:8});await p.mouse.up();await p.waitForTimeout(200);
    const m2=await mede(L);tras.push([L,n,`arrasto ${dx},${dy}`,m2.ip,m2.dedoTras]);await p.keyboard.press('Control+z');await p.waitForTimeout(150);}}
 const piorIP=Math.min(...tras.filter(x=>x[1]==='polegar').map(x=>x[3])),piorD=Math.max(...tras.map(x=>x[4]));
 ok('Polegar e dedos: arrastar para trás (livre, 4 direções, e valor fora do limite) fica ≥ −10° (polegar) / ≤ 17° (dedos) para trás',piorIP>=-10.5&&piorD<=17.3,`polegar (ponta) pior ${piorIP.toFixed(1)}° · dedos pior ${piorD.toFixed(1)}° para trás · ${tras.length} tentativas`);
 await ev(()=>{__ed.pega(null);__ed.zera();});}
// ===== JOINHA e MÃO ABERTA (pedido 26/12: "polegar/dedos muito limitados"): joinha (mão fechada + polegar esticado para cima), mão aberta e dedos espalhados,
// as duas mãos, câmera do plano (19,6 s) e de lado. Folha provas/joinha.png. Joinha alcançável pelo painel (valores dentro das faixas) e pelo arrasto.
await limpa();{const TJ=19.6,pf=[],poses={joinha:{g:1,c:-1.2,a:-.5,fc:0,fa:0},aberta:{g:0,c:-1.2,a:-1,fc:-.8,fa:0},espalhada:{g:0,c:-.6,a:-1.2,fc:-.5,fa:.8}};
 const pose=P=>{const o={};for(const L of['R','L']){o['grip'+L]=P.g;o['d'+L+'4.c']=P.c;o['d'+L+'4.a']=P.a;for(let i=0;i<4;i++){o['d'+L+i+'.c']=P.fc;o['d'+L+i+'.a']=P.fa*(i-1.5)/1.5;}}return o;};
 const mede=()=>ev(()=>{const T=U.fr.dbg.tito,V=U.T.Vector3;T.grupo.updateMatrixWorld(true);return T.bracos.map(b=>{const d=b.pol,j=d.userData.segs[0],w=j.localToWorld(new V(0,-.016,0)).sub(d.getWorldPosition(new V())).normalize(),l=b.mao.worldToLocal(j.localToWorld(new V(0,-.016,0))).sub(b.mao.worldToLocal(d.getWorldPosition(new V()))).normalize();
  const vb=new V(0,-1,0).applyQuaternion(d.quaternion),vt=new V(0,-1,0).applyQuaternion(j.quaternion).applyQuaternion(d.quaternion);const ip=Math.atan2(new V().crossVectors(vb,vt).dot(d.userData.ed.F),vb.dot(vt))*180/Math.PI;
  const rx=b.dedos.flatMap(x=>[x.rotation.x,...x.userData.segs.map(s=>s.rotation.x)]);
  return{s:b.s,up:w.y,lx:l.x*b.s,ip,tras:Math.max(...rx)*180/Math.PI,dobra:Math.min(...rx)*180/Math.PI,lado:Math.max(...b.dedos.map(x=>Math.abs(x.rotation.z)))*180/Math.PI};});});
 const res={};for(const n in poses){for(const v of['cam','ladoR','ladoL']){await ev(([o,v,TJ])=>{const T=U.fr.dbg.tito,V=U.T.Vector3;__ed.camE.on=false;__ed.zera();__ed.vai(TJ);__ed.muda(o);if(v!=='cam'){const b=T.bracos.find(b=>(b.s>0)===(v==='ladoR')),pc=b.mao.localToWorld(new V(0,-.04,0)),n=new V(b.s,0,.25).normalize().applyQuaternion(b.mao.getWorldQuaternion(new U.T.Quaternion()));__ed.camE.on=true;__ed.camE.alvo=pc;__ed.camE.d=.35;__ed.camE.az=Math.atan2(n.x,n.z);__ed.camE.el=Math.asin(Math.max(-1,Math.min(1,n.y)));__ed.vai(TJ);}},[pose(poses[n]),v,TJ]);
   if(v==='cam')res[n]=await mede();const f=PV+`_j${pf.length}.png`;await p.locator('.tela').screenshot({path:f});execSync(`convert ${f} -resize 260x -gravity South -background white -splice 0x16 -pointsize 13 -annotate +0+1 "${n} ${v==='cam'?'camera do plano':v==='ladoR'?'lado mao dir':'lado mao esq'}" ${f}`);pf.push(f);}}
 execSync(`montage ${pf.join(' ')} -tile 3x -geometry +2+2 ${PV}joinha.png && rm ${pf.join(' ')}`);await ev(()=>{__ed.camE.on=false;__ed.zera();});
 const dentro=await ev(o=>Object.entries(o).every(([k,v])=>{const m=__ed.CAN.find(x=>x[0]===k);return m&&v>=m[4]-1e-9&&v<=m[5]+1e-9;}),{...pose(poses.joinha),...pose(poses.aberta),...pose(poses.espalhada)});
 const J=res.joinha;ok('Polegar: JOINHA pelo painel (mão fechada, polegar esticado para cima e para fora, as duas mãos espelhadas)',dentro&&J.every(r=>r.up>.6&&r.lx>.5&&r.ip>=-10.5)&&Math.abs(J[0].up-J[1].up)<.25,J.map(r=>(r.s>0?'dir':'esq')+` para cima ${r.up.toFixed(2)}, para fora ${r.lx.toFixed(2)}, ponta ${r.ip.toFixed(0)}°`).join(' · ')+' · provas/joinha.png');
 ok('Dedos: mão ABERTA (esticados) e ESPALHADOS (de lado), as duas mãos; para trás no máximo ~17°',dentro&&res.aberta.every(r=>r.dobra>-12&&r.tras<=17.3)&&res.espalhada.every(r=>r.lado>25&&r.tras<=17.3),['aberta','espalhada'].map(n=>n+': '+res[n].map(r=>(r.s>0?'dir':'esq')+` dobra mín ${r.dobra.toFixed(0)}°, trás ${r.tras.toFixed(0)}°, lado ${r.lado.toFixed(0)}°`).join(' / ')).join(' · '));
 const arr=[];for(const L of['R','L']){const TT=L==='R'?TJ:23;const sel=`{k:"dedo",l:"m${L}",i:4,d:"d${L}4",nome:"Polegar",raiz:B(${L==='R'?1:-1}).pol}`;
  const dir=await ev(`(()=>{${pre}__ed.camE.on=false;__ed.zera();__ed.vai(${TT});const tip=()=>{const b=B(${L==='R'?1:-1}),j=b.pol.userData.segs[0];T.grupo.updateMatrixWorld(true);const q=j.localToWorld(new U.T.Vector3(0,-.016,0)).project(U.fr.dbg.cam);return[q.x,-q.y];};__ed.muda({grip${L}:1});const a=tip();__ed.muda({grip${L}:1,'d${L}4.c':-.05,'d${L}4.a':-.02});const z=tip();__ed.zera();__ed.vai(${TT});__ed.muda({grip${L}:1});__ed.gravar&&0;__ed.pega(${sel});const r=document.getElementById('arrasto').getBoundingClientRect();return[(z[0]-a[0])*r.width/2,(z[1]-a[1])*r.height/2];})()`);
  const pt=await ev(`(()=>{${pre}return U.ponto(${sel}.raiz,[]);})()`)||await ev(()=>{const r=document.getElementById('arrasto').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2];});
  const Ld=Math.hypot(...dir)||1;await p.keyboard.press('h');await p.waitForTimeout(100);await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+dir[0]/Ld*150,pt[1]+dir[1]/Ld*150,{steps:10});await p.mouse.up();await p.waitForTimeout(200);
  await p.keyboard.press('h');const m=(await mede()).find(r=>(r.s>0)===(L==='R'));arr.push([L,m]);await p.keyboard.press('Control+z');await p.waitForTimeout(150);}
 ok('Polegar: JOINHA pelo arrasto livre (mão fechada, arrastar a ponta para cima/fora), as duas mãos',arr.every(([,m])=>m.up>.5&&m.ip>=-10.5),arr.map(([L,m])=>L+`: para cima ${m.up.toFixed(2)}, ponta ${m.ip.toFixed(0)}°`).join(' · '));
 await ev(()=>{__ed.pega(null);__ed.zera();});}
// ===== janela Peças: 2º clique na peça já selecionada DESMARCA (com e sem Ctrl); outra peça troca; Ctrl soma
{const r=await ev(()=>{__ed.pega(null);__ed.janPecas();const rows=[0,1],c=(i,ctrl)=>document.querySelectorAll('#pLista .pc')[i].dispatchEvent(new MouseEvent('click',{bubbles:true,ctrlKey:!!ctrl})),n=()=>__ed.todos().length;const o=[];
 c(rows[0]);o.push(n());c(rows[0]);o.push(n());c(rows[0]);c(rows[1]);o.push(n());c(rows[0],1);o.push(n());c(rows[0],1);o.push(n());c(rows[1]);o.push(n());__ed.pega(null);return o;});
 ok('Peças: clique seleciona, 2º clique desmarca (sem e com Ctrl), outra troca, Ctrl soma',r.join()==='1,0,1,2,1,0','contagem após cada clique: '+r.join(','));}
// ===== PUNHO RETO (pedido 26/12: "não consigo deixar a mão reta na direção da manga"): em tempos com a mão dobrada pela cena (copo 21 s, 26,5 s, joinha 37 s) e em "A cura é uma só" (47,7 s),
// botão "Punho reto" deixa a mão alinhada com o antebraço (< 3°), as duas mãos. Antes/depois em provas/punho_reto.png
{const pf=[],res=[];const ang=()=>ev(()=>{const T=U.fr.dbg.tito,TH=U.T;T.grupo.updateMatrixWorld(true);return T.bracos.map(b=>new TH.Vector3(0,1,0).applyQuaternion(b.ant.getWorldQuaternion(new TH.Quaternion())).angleTo(new TH.Vector3(0,-1,0).applyQuaternion(b.mao.getWorldQuaternion(new TH.Quaternion())))*57.3);});
 for(const t of[21,26.5,37,47.7]){for(const dep of[0,1]){await ev(([t,dep])=>{__ed.camE.on=false;__ed.zera();__ed.vai(t);if(dep){__ed.punhoReto('mR');__ed.punhoReto('mL');}},[t,dep]);const a=await ang();if(dep)res.push([t,...res.pop().slice(1),...a]);else res.push([t,...a]);
   const f=PV+`_p${pf.length}.png`;await p.locator('.tela').screenshot({path:f});execSync(`convert ${f} -resize 300x -gravity South -background white -splice 0x16 -pointsize 13 -annotate +0+1 "${t} s ${dep?'DEPOIS punho reto':'antes'} (esq ${a[0].toFixed(0)} / dir ${a[1].toFixed(0)} graus)" ${f}`);pf.push(f);}}
 execSync(`montage ${pf.join(' ')} -tile 2x -geometry +2+2 ${PV}punho_reto.png && rm ${pf.join(' ')}`);await ev(()=>__ed.zera());
 const dentro=await ev(()=>{const o=[];for(const t of[21,26.5,37,47.7]){__ed.zera();__ed.vai(t);__ed.punhoReto('mR');__ed.punhoReto('mL');const a=__ed.atual();for(const c of['maoRx','maoRz','palmaR','maoLx','maoLz','palmaL']){const m=__ed.CAN.find(x=>x[0]===c);o.push(a[c]>=m[4]-1e-6&&a[c]<=m[5]+1e-6);}}__ed.zera();return o.every(Boolean);});
 ok('Punho reto: mão alinhada com o antebraço em qualquer tempo (copo, joinha, "A cura é uma só"), as duas mãos',dentro&&res.every(r=>r[3]<3&&r[4]<3),res.map(r=>`${r[0]} s: ${r[1].toFixed(0)}/${r[2].toFixed(0)}° → ${r[3].toFixed(1)}/${r[4].toFixed(1)}°`).join(' · ')+' · provas/punho_reto.png');}
// ===== Ctrl+C/Ctrl+V: a ROTAÇÃO final da mão volta (palma/punho/IK), não o desvio; dedos iguais em relação ao antebraço
await limpa();{const res=[];for(const[L,A,Bt] of[['R',20,23],['L',23,45],['R',45,12]]){const r0=await ev(([L,A])=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(L==='R'));__ed.vai(A);__ed.pega({k:"mao",l:"m"+L,raiz:b.mao});__ed.muda({['palma'+L]:.7,['mao'+L+'x']:-.5,['d'+L+'1.c']:.8});return 1;},[L,A]);
  const foto=L=>ev(L=>{const T=U.fr.dbg.tito,b=T.bracos.find(b=>(b.s>0)===(L==='R')),V=U.T.Vector3;T.grupo.updateMatrixWorld(true);const ai=b.ant.matrixWorld.clone().invert();return{q:b.mao.getWorldQuaternion(new U.T.Quaternion()).toArray(),tips:[...b.dedos,b.pol].map(d=>{const s=d.userData.segs.at(-1);return s.localToWorld(new V(0,-.012,0)).applyMatrix4(b.mao.matrixWorld.clone().invert()).toArray();})};},L);
  const a=await foto(L);await p.keyboard.press('Control+c');await ev(t=>{__ed.zera();__ed.vai(t);},Bt);const a2=await foto(L);await p.keyboard.press('Control+v');await p.waitForTimeout(300);await ev(t=>__ed.vai(t),Bt);const c=await foto(L);
  const ang=q=>2*Math.acos(Math.min(1,Math.abs(a.q.reduce((s,v,i)=>s+v*q[i],0))))*180/Math.PI;const tp=Math.max(...a.tips.map((t,i)=>Math.hypot(t[0]-c.tips[i][0],t[1]-c.tips[i][1],t[2]-c.tips[i][2])));
  res.push([L,A,Bt,ang(a2.q),ang(c.q),tp]);await p.keyboard.press('Control+z');await p.waitForTimeout(200);await limpa();}
 ok('Ctrl+C/Ctrl+V: giro da mão e dedos voltam como copiados (< 1°, < 2 mm), em 3 pares de tempos',res.every(r=>r[4]<1&&r[5]<2e-3),res.map(r=>`${r[0]} ${r[1]}→${r[2]} s: antes ${r[3].toFixed(0)}°, colado ${r[4].toFixed(2)}°, dedos ${(r[5]*1000).toFixed(1)} mm`).join(' · '));
 await ev(()=>__ed.pega(null));}
// ===== H esconde/mostra os raios (setas e anéis): seleção fica, arrasto livre funciona, não dispara digitando, fica salvo ao recarregar
await limpa();{const hr=[];await ev(`(()=>{${pre}__ed.vai(23);__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});})()`);await p.mouse.move(5,700);await p.keyboard.press('h');
 hr.push(await ev(()=>__ed.gzOff&&document.getElementById('giz').innerHTML===''&&!!__ed.sel&&document.getElementById('raios').textContent.includes('mostrar')));
 const pt=await ev(()=>{const b=U.fr.dbg.tito.bracos.find(b=>b.s>0);return U.ponto(b.mao,[...b.dedos,b.pol]);});const x0=await ev(()=>__ed.atual()['mR.x']);
 if(pt){await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+30,pt[1],{steps:5});await p.mouse.up();await p.waitForTimeout(300);}hr.push(Math.abs((await ev(()=>__ed.atual()['mR.x']))-x0)>.01);await p.keyboard.press('Control+z');await p.waitForTimeout(200);
 await p.focus('#porque');await p.keyboard.type('h');hr.push(await ev(()=>__ed.gzOff));await ev(()=>{document.getElementById('porque').value='';document.activeElement.blur();});
 const p2=await abre({});hr.push(await p2.evaluate(()=>__ed.gzOff));await p2.close();
 await p.keyboard.press('h');hr.push(await ev(()=>!__ed.gzOff&&document.getElementById('giz').innerHTML!==''));
 ok('Tecla H / botão "Raios": esconde setas e anéis, seleção e arrasto livre continuam, não dispara digitando, fica salvo ao recarregar',hr.every(x=>x),hr.map(x=>x?1:0).join(''));await ev(()=>__ed.pega(null));await limpa();}
// ===== amarelo some ao desmarcar: 3 partes (mão, dedo da mesma mão, cabeça) + copo; Esc, clique no vazio, trocar seleção → todos os materiais voltam IGUAIS aos originais
await limpa();{const am=[];const mats=()=>ev(()=>{const o=[];const v=r=>r.traverse(m=>{if(m.isMesh)o.push(m.material.uuid);});v(U.fr.dbg.tito.grupo);v(U.fr.dbg.objetos.copo);return o.join();});
 const sel4=()=>ev(`(()=>{${pre}__ed.vai(20);__ed.pega({k:"mao",l:"mR",raiz:B(1).mao});__ed.pega({k:"dedo",l:"mR",i:3,d:"dR3",nome:"Indicador direito",raiz:B(1).dedos[3]},true);__ed.pega({k:"cabeca",raiz:T.cabeca},true);__ed.pega({k:"obj",o:"copo",nome:"Copo",raiz:O.copo},true);return __ed.todos().length;})()`);
 await ev(()=>{__ed.pega(null);__ed.vai(20);});const m0=await mats();
 am.push(await sel4()===4&&(await mats())!==m0);await p.mouse.move(5,700);await p.keyboard.press('Escape');am.push((await mats())===m0);
 await sel4();await ev(()=>__ed.pega(null));am.push((await mats())===m0);
 await sel4();await ev(`(()=>{${pre}__ed.pega({k:"cabeca",raiz:T.cabeca});})()`);await ev(()=>__ed.pega(null));am.push((await mats())===m0);
 await sel4();await ev(t=>__ed.vai(t),25);await ev(()=>__ed.pega(null));await ev(t=>__ed.vai(t),20);am.push((await mats())===m0);
 ok('Amarelo some ao desmarcar (mão + dedo + cabeça + copo; Esc, vazio, trocar, mudar tempo): materiais iguais aos originais',am.every(x=>x),am.map(x=>x?1:0).join(''));await limpa();}
// ===== iPhone 13
CTX=await b.newContext({...devices['iPhone 13']});const m=await abre({});await m.waitForTimeout(2000);
await m.evaluate(()=>__ed.vai(23));const mp=await m.evaluate(()=>U.ponto(U.fr.dbg.tito.tronco));if(mp)await m.touchscreen.tap(mp[0],mp[1]);await m.waitForTimeout(300);
const ms=await m.evaluate(()=>__ed.sel&&__ed.sel.k);await m.screenshot({path:PV+'iphone13.png'});
ok('Celular iPhone 13: toque seleciona',ms==='tronco'||ms==='quadril','provas/iphone13.png ('+ms+')');
// ===== JANELAS Peças e Chaves: não cobrem a cena, clique seleciona (Ctrl soma), Chaves segue a seleção, editar valor/modo/ease/porquê, apagar canal/chave, travar e esconder raios, estado salvo
await limpa();{const R2=[];const box=id=>p.evaluate(id=>{const r=document.getElementById(id).getBoundingClientRect();return[r.left,r.right,r.top,r.bottom];},id);
 const tl=await box('jPecas'),tc=await box('jChaves'),tt=await p.evaluate(()=>{const r=document.querySelector('.tela').getBoundingClientRect();return[r.left,r.right,r.top,r.bottom];});const sc=await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1);
 const naoCobre=tl[1]<=tt[0]+1&&tc[0]>=tt[1]-1;R2.push(`Peças ${tl.map(Math.round)} · cena ${tt.map(Math.round)} · Chaves ${tc.map(Math.round)}`);
 // clique na lista seleciona; Chaves só dessa seleção
 await ev(()=>{__ed.pega(null);__ed.vai(20);__ed.muda({'dR1.c':.4});__ed.gravar(true);__ed.vai(21);__ed.muda({'copo.y':__ed.atual()['copo.y']+.01});__ed.gravar(true);__ed.vai(22);__ed.muda({faceX:.2});__ed.gravar(true);__ed.vai(20);});await p.waitForTimeout(500);const n0=await p.locator('#kLista .kc').count();
 await p.locator('#pLista .pc',{hasText:'Mão direita'}).first().click();await p.waitForTimeout(200);const s1=await ev(()=>__ed.todos().map(x=>x.k+(x.l||'')));const n1=await p.locator('#kLista .kc').count();
 await p.locator('#pLista .pc',{hasText:'Copo'}).first().click({modifiers:['Control']});await p.waitForTimeout(200);const s2=await ev(()=>__ed.todos().map(x=>x.k+(x.l||x.o||'')));const n2=await p.locator('#kLista .kc').count();
 await p.check('#kTodas');const n3=await p.locator('#kLista .kc').count();await p.uncheck('#kTodas');
 ok('Janela Peças: clique seleciona, Ctrl+clique soma; janela Chaves segue a seleção ("Mostrar todas" mostra tudo); nenhuma cobre a cena; sem rolar a página',naoCobre&&sc&&s1.join()==='maomR'&&s2.length===2&&n1>0&&n1<n0+1&&n2>=n1&&n3===n0,`${R2[0]} · chaves: todas ${n0}, mão dir. ${n1}, mão+copo ${n2}, "mostrar todas" ${n3}`);
 // editar: valor digitado, modo, ease, porquê, apagar canal, apagar chave, Ctrl+Z
 await ev(()=>{__ed.pega(null);__ed.vai(30);__ed.muda({faceX:.3,'dR3.c':.5});__ed.gravar(true);});await p.waitForTimeout(400);
 const k=await ev(()=>__ed.chaves.find(k=>'faceX' in k.v&&Math.abs(k.t-30)<.05).id);const sel=x=>`#kLista [${x}]`;
 await p.fill(sel(`data-kv="${k}|faceX"`),'0.55');await p.press(sel(`data-kv="${k}|faceX"`),'Enter');await p.locator(sel(`data-kv="${k}|faceX"`)).dispatchEvent('change');await p.waitForTimeout(300);
 await p.selectOption(sel(`data-ke="${k}"`),'linear');await p.waitForTimeout(300);
 await p.fill(sel(`data-kpq="${k}"`),'teste porque');await p.locator(sel(`data-kpq="${k}"`)).dispatchEvent('change');await p.waitForTimeout(300);
 const a=await ev(k=>{const x=__ed.chaves.find(c=>c.id===k);return{v:x.v.faceX,e:x.ease,p:x.porque,n:Object.keys(x.v).length};},k);
 await p.click(sel(`data-cdel="${k}|dR3.c"`));await p.waitForTimeout(300);const b2=await ev(k=>Object.keys(__ed.chaves.find(c=>c.id===k).v).join(),k);
 await p.click(sel(`data-kdel="${k}"`));await p.waitForTimeout(300);const gone=await ev(k=>!__ed.chaves.some(c=>c.id===k),k);await p.keyboard.press('Control+z');await p.waitForTimeout(300);const volta=await ev(k=>__ed.chaves.some(c=>c.id===k),k);
 ok('Janela Chaves: digitar valor, trocar movimento, escrever porquê, tirar um controle, apagar chave, Ctrl+Z volta',Math.abs(a.v-.55)<1e-6&&a.e==='linear'&&a.p==='teste porque'&&b2==='faceX'&&gone&&volta,`valor ${a.v}, ${a.e}, "${a.p}", controles depois de ✕: ${b2}, apagada ${gone}, Ctrl+Z ${volta}`);
 await ev(k=>{},k);await ev(()=>{const c=__ed.chaves;});
 // Somar ↔ Substituir numa chave de mão
 await ev(()=>{__ed.vai(31);__ed.pega(null);__ed.muda({'mR.x':__ed.atual()['mR.x']+.05});__ed.gravar(true);});await p.waitForTimeout(400);
 const km=await ev(()=>{const k=__ed.chaves.find(k=>'mR.x' in k.v&&Math.abs(k.t-31)<.05);return k&&k.id;});let modo='-';
 if(km){const w0=await ev(()=>{__ed.vai(31);return U.fr.dbg.tito.bracos.find(b=>b.s>0).mao.getWorldPosition(new U.T.Vector3()).toArray();});await p.selectOption(`#kLista [data-km="${km}|mR.x"]`,'f');await p.waitForTimeout(300);
  const w1=await ev(()=>{__ed.vai(31);return U.fr.dbg.tito.bracos.find(b=>b.s>0).mao.getWorldPosition(new U.T.Vector3()).toArray();});const sub=await ev(k=>(__ed.chaves.find(c=>c.id===k).sub||[]).includes('mR.x'),km);modo=`Substituir: sub=${sub}, mão andou ${(Math.hypot(...w1.map((v,i)=>v-w0[i]))*1000).toFixed(2)} mm`;
  ok('Janela Chaves: trocar Somar → Substituir não mexe a mão no tempo da chave',sub&&Math.hypot(...w1.map((v,i)=>v-w0[i]))<1e-3,modo);await p.click(`#kLista [data-kdel="${km}"]`);}
 else ok('Janela Chaves: trocar Somar → Substituir',false,'sem chave de mão');
 // travar e esconder raios
 await ev(()=>__ed.vai(23));await p.locator('#pLista .pc',{hasText:'Cabeça'}).first().click();await p.waitForTimeout(200);const g1=await ev(()=>document.getElementById('giz').innerHTML.length);
 await p.locator('#pLista .pc',{hasText:'Cabeça'}).first().locator('[data-oc]').click();await p.waitForTimeout(200);const g2=await ev(()=>document.getElementById('giz').innerHTML.length);
 await p.locator('#pLista .pc',{hasText:'Cabeça'}).first().locator('[data-tr]').click();await ev(()=>__ed.pega(null));
 const pt=await ev(`(()=>{${pre}return U.ponto(T.cabeca,[]);})()`);let pegou='?';if(pt){await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(200);pegou=await ev(()=>__ed.sel?__ed.sel.k:'nada');}
 // recolher Peças, recarregar: continua recolhida, travas salvas
 await p.click('[data-fecha="jPecas"]');await p.reload();await p.waitForFunction(()=>document.getElementById('esp').hidden&&window.__ed,null,{timeout:60000});await p.waitForTimeout(800);
 const st=await ev(()=>({f:document.getElementById('jPecas').classList.contains('fech'),tr:__ed.TRAVA.size,oc:__ed.OCULTA.size}));
 ok('Janela Peças: 👁 esconde os raios da peça, 🔒 o clique na cena não pega, recolher fica salvo ao recarregar',g1>0&&g2===0&&pegou!=='cabeca'&&st.f&&st.tr===1&&st.oc===1,`raios ${g1}→${g2} · clique na cabeça travada pegou: ${pegou} · depois de recarregar: recolhida ${st.f}, travas ${st.tr}, ocultas ${st.oc}`);
 await p.click('[data-fecha="jPecas"]');await ev(()=>{__ed.TRAVA.clear();__ed.OCULTA.clear();localStorage.removeItem('ed_jan');});await p.reload();await p.waitForFunction(()=>document.getElementById('esp').hidden&&window.__ed,null,{timeout:60000});await p.waitForTimeout(800);
 await p.screenshot({path:PV+'janelas.png'});}
// ===== OBJETOS POR NOME: chave estável mesmo se o personagem ganhar malhas (antes era o id do three.js: a boca com dentes empurrou tudo +1); chaves antigas sNNNN traduzidas
{const lista=pg=>pg.evaluate(()=>Object.keys(__ed.OBJS).sort());const k0=await lista(p);
 const mede=pg=>pg.evaluate(()=>{const O=__ed.OBJS,res={};const y=k=>O[k].getWorldPosition(new U.T.Vector3()).y;__ed.zera();__ed.vai(5.58);const a={l:y('o_cama_lencol'),c:y('o_cama_colchao'),m:y('o_mesa'),lu:y('o_luminaria')};
  __ed.muda({'o_cama_lencol.y':__ed.atual()['o_cama_lencol.y']+.3,'o_mesa.x':__ed.atual()['o_mesa.x']+.3});__ed.vai(5.58);const b={l:y('o_cama_lencol'),c:y('o_cama_colchao')};const mx=O['o_mesa'].getWorldPosition(new U.T.Vector3()).x;__ed.zera();__ed.vai(5.58);const mx0=O['o_mesa'].getWorldPosition(new U.T.Vector3()).x;
  return{nomeL:O['o_cama_lencol'].name,nomeM:O['o_mesa'].name,dl:b.l-a.l,dc:b.c-a.c,dm:mx-mx0};});
 const r0=await mede(p);
 // página nova com UMA MALHA A MAIS no personagem (todos os ids do three.js andam)
 globalThis.MALHA_EXTRA=true;CTX=null;const p2=await abre({viewport:{width:1366,height:768}});await p2.waitForTimeout(1500);const k1=await lista(p2);const r1=await mede(p2);
 globalThis.MALHA_EXTRA=false;await p2.close();
 const igual=JSON.stringify(k0)===JSON.stringify(k1),bom=r=>r.nomeL==='lençol'&&r.nomeM==='mesa'&&Math.abs(r.dl-.3)<.02&&Math.abs(r.dc)<1e-4&&Math.abs(r.dm)>.2;
 ok('Objetos por nome: com uma malha a mais no personagem, mesmas chaves e "Lençol"/"Mesa" mexem o mesmo objeto',igual&&bom(r0)&&bom(r1),`${k0.length} objetos, chaves iguais: ${igual} · normal: lençol +${(r0.dl*100).toFixed(0)} cm, colchão ${(r0.dc*100).toFixed(1)} cm, mesa ${(r0.dm*100).toFixed(0)} cm · com malha extra: lençol +${(r1.dl*100).toFixed(0)} cm, colchão ${(r1.dc*100).toFixed(1)} cm, mesa ${(r1.dm*100).toFixed(0)} cm`);
 // tradução das chaves antigas (mesma função em aplicar.js)
 const tr=await p.evaluate(()=>[["k1798317406047","s1451.y"],["k1798317203875","s1445.x"],["k1798323417417","s1446.x"],["k1798323355940","s1445.x"],["k1798323355940","s1451.y"]].map(([id,c])=>{const k=__ed.objLegado({id,v:{[c]:1}});return id+' '+c+' → '+Object.keys(k.v)[0];}));
 const esp=['o_cama_lencol','o_mesa','o_mesa','o_luminaria','o_cama_colchao'];
 ok('Chaves antigas sNNNN: antes de 1798321544000 numeração original, depois +1',tr.every((x,i)=>x.endsWith(esp[i]+'.'+x.split('.').pop())),tr.join(' · '));}
ok('Sem erros no console',!erros.length,erros.slice(0,3).join(' / '));
console.table(R);
const md=['# Auditoria dos controles do estúdio (gerada por teste-completo.mjs)','','Cada alça do gizmo de cada parte (articulação × eixo) foi arrastada 40 px nos dois sentidos com o mouse de verdade (Ctrl+Z entre um e outro). "seleção" = a parte foi pega por clique na tela ou pelo programa (sem ponto visível naquele tempo). Tempos: 25 s (sentado, mãos no teclado), 45 s (pernas/quadril/cadeira), 20 s (copo).','',
 '| parte | seleção | alça | controle | + (40 px) | − (40 px) | resultado |','|---|---|---|---|---|---|---|',...AUD.map(a=>'| '+a.join(' | ')+' |'),'','## Teste completo','','| ferramenta | resultado | prova |','|---|---|---|',...R.map(r=>`| ${r.ferramenta} | ${r.resultado} | ${String(r.prova).replace(/\|/g,'/')} |`)];
fs.writeFileSync(dir+'/AUDITORIA.md',md.join('\n')+'\n');await b.close();
