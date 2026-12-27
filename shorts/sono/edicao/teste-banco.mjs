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
const p=await abre({viewport:{width:1366,height:768}});
await p.waitForTimeout(1500);
const sel=async(expr,t)=>{await p.evaluate(t=>__ed.vai(t),t);const pt=await p.evaluate(`(()=>{const r=${expr};const b=U.fr.dbg.tito.bracos.find(b=>b.mao===r);return U.ponto(r,b?[...b.dedos,b.pol]:[]);})()`);if(!pt){console.log('sem ponto',expr.slice(0,40),t);console.table(R);process.exit(1);}await p.mouse.click(pt[0],pt[1]);return pt;};
const giz=async g=>{const i=await p.evaluate(g=>{const el=[...document.querySelectorAll(`#giz [data-g="${g}"]`)].pop();const r=document.getElementById('arrasto').getBoundingClientRect();const [tp,ax]=g.split(':');const c=__ed.gzDe(__ed.sel)[tp][ax][0];let x,y;if(el.tagName==='circle'){x=+el.getAttribute('cx');y=+el.getAttribute('cy');}else{const q=el.getAttribute('points').split(' ')[10].split(',');x=+q[0];y=+q[1];}return{x:r.left+x,y:r.top+y,c};},g);
 await p.mouse.move(i.x,i.y);await p.mouse.down();await p.mouse.move(i.x+30,i.y+20,{steps:5});await p.mouse.up();await p.waitForTimeout(1000);return i.c;};
const R=[];const chk=async(nome,c)=>{const a=await p.evaluate(c=>__ed.atual()[c],c);R.push([nome,c,+a.toFixed(3),await p.evaluate(()=>document.getElementById('salvo').textContent)]);};
let c;
await sel('U.fr.dbg.tito.bracos.find(b=>b.s>0).mao',2);for(let i=1;i<=3;i++){c=await giz('a:y');await chk('mão seta y #'+i,c);}
c=await giz('r:z');await chk('mão anel z',c);
await sel('U.fr.dbg.objetos.cadeira',2);for(let i=1;i<=3;i++){c=await giz('a:x');await chk('cadeira seta x #'+i,c);}
c=await giz('r:y');await chk('cadeira anel y',c);
for(let i=1;i<=3;i++){const pt=await sel('U.fr.dbg.objetos.cadeira',2);await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.mouse.move(pt[0]+30,pt[1],{steps:5});await p.mouse.up();await p.waitForTimeout(1000);await chk('cadeira livre #'+i,'cadeira.x');}
await p.evaluate(()=>{__ed.vai(5);__ed.vai(2);});const antes=await p.evaluate(()=>({...__ed.atual()}));
const q=await abre({viewport:{width:1366,height:768}});await q.waitForTimeout(2500);await q.evaluate(()=>{__ed.vai(5);__ed.vai(2);});
const dep=await q.evaluate(()=>({...__ed.atual()}));
for(const r of R)r.push(+dep[r[1]].toFixed(3),Math.abs(dep[r[1]]-antes[r[1]])<1e-3?'MANTEVE':'PERDEU');console.table(R);console.log('chaves',await q.evaluate(()=>__ed.chaves.length));console.log('erros',erros);await b.close();
