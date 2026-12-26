// aplicar.js — aplica as chaves do Estúdio de edição (coleção `edicoes`) na cena do vídeo, igual ao editor.
// CÓPIA da lógica de edicao/index.html (CANAIS, valor(), gancho(), achaObjs()), sem interface. Se o editor mudar, copiar de novo.
// Uso (cena.html): const { instala } = await import('./edicao/aplicar.js'); instala(window, chaves);
export function instala(W, chavesIn, opc = {}) {
const DUR = opc.DUR ?? 64.3, MIX = opc.MIX ?? .4;
const PS=1;
let chaves = chavesIn.map(k => ({ ...k, v: { ...k.v } })), vivo = {}, atual = {};
let TH = W.__cena.THREE;
const camE = { on: false }; const poeCam = () => { };
// ===== CANAIS: [id, nome, aba, grupo, min, max, tipo]
// tipos: p = parâmetro do personagem; polo = cotovelo; grip = fechar mão; rot = giro somado ao osso; mao = posição da mão (IK, relativa ao corpo); olhar = alvo do olhar; obj = objeto
const CAN=[
["faceX","Virar","corpo","Cabeça",-1,1,"p"],["faceY","Abaixar / erguer o rosto","corpo","Cabeça",-.6,1,"p"],["roll","Inclinar","corpo","Cabeça",-.6,.6,"p"],["nod","Acenar (só o pescoço)","corpo","Cabeça",-.6,1,"p"],
["slouch","Curvar a coluna","corpo","Tronco",-.3,1.2,"p"],["bodyX","Deslocar para o lado","corpo","Tronco",-.5,.5,"p"],["shrug","Ombros","corpo","Tronco",-1,1.5,"p"],["troncoY","Girar","corpo","Tronco",-.8,.8,"rot"],["troncoX","Inclinar para frente/trás (no quadril)","corpo","Tronco",-.5,.5,"rot"],["troncoZ","Inclinar de lado","corpo","Tronco",-.5,.5,"rot"],
["mR.x","Mão: lado","corpo","Braço direito",-.8,.8,"mao"],["mR.y","Mão: altura","corpo","Braço direito",0,1.8,"mao"],["mR.z","Mão: frente","corpo","Braço direito",-.5,.9,"mao"],["poloR","Cotovelo (abrir)","corpo","Braço direito",-1.5,2,"polo"],["maoRx","Dobrar punho (cima/baixo)","corpo","Braço direito",-1.6,1.6,"rot"],["maoRz","Punho para os lados","corpo","Braço direito",-1,1,"rot"],["palmaR","Virar a palma","corpo","Braço direito",-1.8,1.8,"palma"],["gripR","Fechar mão","corpo","Braço direito",0,1,"grip"],
["mL.x","Mão: lado","corpo","Braço esquerdo",-.8,.8,"mao"],["mL.y","Mão: altura","corpo","Braço esquerdo",0,1.8,"mao"],["mL.z","Mão: frente","corpo","Braço esquerdo",-.5,.9,"mao"],["poloL","Cotovelo (abrir)","corpo","Braço esquerdo",-2,1.5,"polo"],["maoLx","Dobrar punho (cima/baixo)","corpo","Braço esquerdo",-1.6,1.6,"rot"],["maoLz","Punho para os lados","corpo","Braço esquerdo",-1,1,"rot"],["palmaL","Virar a palma","corpo","Braço esquerdo",-1.8,1.8,"palma"],["gripL","Fechar mão","corpo","Braço esquerdo",0,1,"grip"],
["agacha","Dobrar joelhos","corpo","Pernas",0,1,"p"],["senta","Sentar no chão","corpo","Pernas",0,1,"p"],
["mCurve","Sorriso","rosto","Boca",-1,1,"p"],["mTorto","Sorriso torto","rosto","Boca",-1,1,"p"],["mOpen","Abrir boca","rosto","Boca",0,1,"p"],["mO","Boca em O","rosto","Boca",0,1,"p"],["mLarg","Largura","rosto","Boca",.6,1.4,"p"],
["eyeOpen","Abrir olhos","rosto","Pálpebras",0,1.2,"p"],["palp","Fechar um olho","rosto","Pálpebras",0,1,"p"],["pupEsc","Tamanho da pupila","rosto","Pálpebras",.5,1.3,"p"],
["ol.x","Olhar: lado","rosto","Olhar (para onde)",-2.5,2.5,"olhar"],["ol.y","Olhar: altura","rosto","Olhar (para onde)",0,2.5,"olhar"],["ol.z","Olhar: frente","rosto","Olhar (para onde)",-3.5,3,"olhar"]];
const SEGN={bra:["Ombro (braço)",-2.2,2.2],ant:["Cotovelo (antebraço)",-2.2,2.2],cox:["Quadril (coxa)",-1.4,1.4],can:["Joelho (perna)",-2.6,2.6],pe:["Tornozelo (pé)",-1,1]},EIXN={x:"frente/trás",y:"girar",z:"de lado"};
for(const sg in SEGN)for(const ld of["R","L"])for(const e of["x","y","z"])CAN.push([sg+ld+"."+e,SEGN[sg][0]+": "+EIXN[e],"corpo",sg==="bra"||sg==="ant"?(ld==="R"?"Braço direito":"Braço esquerdo"):(ld==="R"?"Perna direita":"Perna esquerda"),SEGN[sg][1],SEGN[sg][2],"seg"]);
CAN.push(["quad.x","Quadril: lado","corpo","Quadril",-.5,.5,"ik"],["quad.y","Quadril: altura (sentar/agachar)","corpo","Quadril",-.6,.3,"ik"],["quad.z","Quadril: frente/trás","corpo","Quadril",-.5,.5,"ik"],["quad.ry","Quadril: girar","corpo","Quadril",-1.6,1.6,"ik"]);
for(const ld of["R","L"])for(const[e,n]of[["x","lado"],["y","altura"],["z","frente"]])CAN.push(["p"+ld+"."+e,"Pé: "+n+" (arrastar)","corpo",ld==="R"?"Perna direita":"Perna esquerda",-.7,.7,"ik"]);
const OBJ={copo:"Copo",celular:"Celular",torrada:"Torrada",notebook:"Notebook",despertador:"Despertador",cadeira:"Cadeira"};const DONO=new Map(); // objeto 3D → chave em OBJS
const OBJS={};function canObj(k,o){CAN.push([k+".x","Lado","objetos",OBJ[k],-1.8,1.8,"obj"],[k+".y","Altura","objetos",OBJ[k],0,2.2,"obj"],[k+".z","Frente","objetos",OBJ[k],-3.4,2,"obj"],[k+".ry","Girar","objetos",OBJ[k],-12.6,12.6,"obj"],[k+".rx","Tombar","objetos",OBJ[k],-12.6,12.6,"obj"],[k+".rz","Inclinar","objetos",OBJ[k],-12.6,12.6,"obj"]);}
for(const k in OBJ)canObj(k);
// dedos: d{R|L}{0..3} (4 dedos) e d{R|L}4 (polegar); .c = dobrar (as 3 falanges juntas), .a = abrir de lado
const NDED=(L,i)=>(i===4?"Polegar":["Mínimo","Anelar","Médio","Indicador"][L==="mR"?i:3-i])+(L==="mR"?" direito":" esquerdo");
for(const L of["mR","mL"])for(let i=0;i<5;i++){const d="d"+L[1]+i;CAN.push([d+".c","Dobrar","corpo",NDED(L,i),-.6,2,"dedo"],[d+".a","Abrir de lado","corpo",NDED(L,i),-.8,.8,"dedo"],[d+".g","Girar","corpo",NDED(L,i),-.8,.8,"dedo"],...[1,2,3].slice(0,i===4?2:3).map(n=>[d+".f"+n,"Falange "+n+" (ajuste)","corpo",NDED(L,i),-2.5,2.5,"dedo"]));}
let CM=Object.fromEntries(CAN.map(c=>[c[0],c]));
const EAS={linear:u=>u,suave:u=>u*u*(3-2*u),entra:u=>u*u,sai:u=>1-(1-u)*(1-u),segura:u=>u<1?0:1};
const ez=(e,u)=>(EAS[e]||EAS.suave)(Math.max(0,Math.min(1,u)));
// cortes de plano: uma edição NUNCA atravessa corte (cada plano começa da animação original)
const cortes=()=>(W&&W.__cena&&W.__cena.cortes)||[];
function nCorte(x){for(const c of cortes())if(c>x+1e-4)return c;return 1e9;}
function pCorte(x){let p=-1e9;for(const c of cortes())if(c<=x+1e-4)p=c;return p;}
// camada por cima (edição ADITIVA): canais com k.o (original no tempo da chave) guardam o DESVIO; k.sub lista os que o Asaiah quis "Substituir" (pose fixa)
const kSoma=(k,c)=>!!(k.o&&c in k.o)&&!(k.sub||[]).includes(c);
function somaC(c){const ks=chaves.filter(k=>k.v&&c in k.v);return ks.every(k=>kSoma(k,c));}
const kv=(k,c,s)=>s?k.v[c]:(kSoma(k,c)?k.v[c]+k.o[c]:k.v[c]);
function valor(c,t,o,s){ // valor editado do canal c no tempo t (null = sem edição: vale a cena original); s = espaço do desvio (o=0)
 if(!s&&c in vivo)return vivo[c];
 const V=k=>kv(k,c,s);
 const ks=chaves.filter(k=>k.v&&c in k.v).sort((a,b)=>a.t-b.t);if(!ks.length)return null;
 let i=-1;for(let j=0;j<ks.length;j++)if(ks[j].t<=t+1e-6)i=j;
 // trecho: da chave até a próxima chave do canal, o "fim" marcado ou o próximo corte (o que vier primeiro)
 if(i>=0){const p=ks[i],n=ks[i+1],cp=nCorte(p.t),fim=Math.min(p.fim??DUR,cp);
  if(n&&n.t<cp&&n.t<=fim+1e-6)return V(p)+(V(n)-V(p))*ez(n.ease,(t-p.t)/Math.max(1e-3,n.t-p.t));
  if(t<=fim)return V(p);
  if(fim<cp&&t<fim+MIX&&t<cp&&!(n&&t>=n.t-MIX))return V(p)+(o-V(p))*ez("suave",(t-fim)/MIX);}
 const n=ks[i+1];if(n&&t>=n.t-MIX&&pCorte(t)===pCorte(n.t)){const s0=Math.max(n.t-MIX,pCorte(n.t));if(n.t-s0<1e-3)return V(n);return o+(V(n)-o)*ez(n.ease,(t-s0)/(n.t-s0));}
 return null;}
const tipo=c=>CM[c][6];const ORI={};let SNAP=null;
// ===== gancho na cena (window.__edicao): antes() mexe no estado; depois() mexe nos ossos e objetos
function gancho(){
 const D=W.dbg,T=D.tito,THREE=TH,V=(x,y,z)=>new THREE.Vector3(x,y,z);
 const rotOsso={};
  function segs(t){const q=new THREE.Quaternion(),eu=new THREE.Euler();
  const gira=(sg,ld,objs,P,pre)=>{const v=["x","y","z"].map(e=>{const c=sg+ld+"."+e,x=valor(c,t,0);atual[c]=x??0;return x||0;});if(!v[0]&&!v[1]&&!v[2])return null;
   q.setFromEuler(eu.set(v[0],v[1],v[2]));if(pre)q.premultiply(pre).multiply(pre.clone().invert()); /* joelho dobra no plano da coxa já girada (perna aberta de lado continua dobrando) */for(const o of objs){o.position.sub(P).applyQuaternion(q).add(P);o.quaternion.premultiply(q);}return q.clone();};
  for(const b of T.bracos){const ld=b.s>0?"R":"L";gira("bra",ld,[b.sup,b.cot,b.ant,b.punho,b.mao],b.ombro.position.clone());gira("ant",ld,[b.ant,b.punho,b.mao],b.cot.position.clone());}
  for(const L of T.pernas||[]){const ld=L.s>0?"R":"L",H=L.coxa.position.clone().multiplyScalar(2).sub(L.joelho.position);
   const qc=gira("cox",ld,[L.coxa,L.joelho,L.canela,L.pe],H);gira("can",ld,[L.canela,L.pe],L.joelho.position.clone(),qc);gira("pe",ld,[L.pe],L.pe.position.clone());}}
 // tronco: gira inteiro no pivô do quadril, nos eixos do corpo (não soma no Euler da pose: cada eixo é sempre o mesmo na tela)
 function tronco(t){const v=["troncoX","troncoY","troncoZ"].map(c=>{const x=valor(c,t,0);atual[c]=x??0;return x||0;});if(!v[0]&&!v[1]&&!v[2])return;
  const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),v[1]).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),v[0])).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),v[2]));T.tronco.quaternion.premultiply(q);T.tronco.updateMatrixWorld(true);}
 // quadril (desce/sobe/anda/gira com o tronco junto) e pé arrastado: IK das pernas com o pé onde ele está (ou onde foi arrastado)
 function quadril(t){const g=c=>{const x=valor(c,t,0);atual[c]=x??0;return x||0;},Q=V(g("quad.x"),g("quad.y"),g("quad.z")),qr=g("quad.ry"),PE={};
  for(const ld of["R","L"])PE[ld]=V(g("p"+ld+".x"),g("p"+ld+".y"),g("p"+ld+".z"));
  if(!Q.lengthSq()&&!qr&&!PE.R.lengthSq()&&!PE.L.lengthSq())return;
  const q=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),qr),c0=T.tronco.position.clone();
  T.tronco.position.add(Q);T.tronco.quaternion.premultiply(q);
  const tmp=V(0,0,0),UP=V(0,1,0);const osso=(m,a,b)=>{tmp.subVectors(b,a);const L=tmp.length();m.position.copy(a).addScaledVector(tmp,.5);m.quaternion.setFromUnitVectors(UP,tmp.normalize());m.scale.set(1,L,1);};
  for(const L of T.pernas||[]){const ld=L.s>0?"R":"L",H=L.coxa.position.clone().multiplyScalar(2).sub(L.joelho.position),A=L.canela.position.clone().multiplyScalar(2).sub(L.joelho.position);
   const H2=H.clone().sub(c0).applyQuaternion(q).add(c0).add(Q),A2=A.clone().add(PE[ld]);
   const d=A2.clone().sub(H2);let Ln=Math.min(d.length(),.519);const dir=d.normalize(),a=.26,al=Ln/2,h=Math.sqrt(Math.max(0,a*a-al*al));
   const pole=L.joelho.position.clone().sub(H.clone().add(A).multiplyScalar(.5));if(pole.lengthSq()<1e-6)pole.set(0,0,1);pole.applyQuaternion(q).addScaledVector(dir,-pole.dot(dir)).normalize();
   const K=H2.clone().addScaledVector(dir,al).addScaledVector(pole,h),A3=H2.clone().addScaledVector(dir,Ln);
   osso(L.coxa,H2,K);osso(L.canela,K,A3);L.joelho.position.copy(K);L.pe.position.add(A3.clone().sub(A));}
  T.tronco.updateMatrixWorld(true);}
 function rots(t){quadril(t);tronco(t);segs(t);for(const c in rotOsso){const v=valor(c,t,0);atual[c]=v??0;if(v!=null){const[o,e]=rotOsso[c];o().rotation[e]+=v;}}
  // virar a palma: gira a mão no eixo do antebraço (y local da mão = -direção do antebraço), sem sair do punho
  // punho em 3 eixos LOCAIS da mão/antebraço (x = dobrar cima/baixo, z = para os lados, y = virar a palma), aplicados depois da pose da cena: valem em qualquer pose
  for(const[L,m]of[["R",T.maos.dir],["L",T.maos.esq]]){const g=c=>{const v=valor(c,t,0);atual[c]=v??0;return v||0;},p=g("palma"+L),x=g("mao"+L+"x"),z=g("mao"+L+"z");if(p)m.rotateY(p);if(x)m.rotateX(x);if(z)m.rotateZ(z);}}
 W.__edicao={
 antes(S,t){S.P={...S.P};const P=S.P;S.olhar=S.olhar.clone();
  for(const[c,,,,,,ti]of CAN){
   if(ti==="p"){const o=P[c]!=null?+P[c]:(c==="eyeOpen"||c==="mLarg"||c==="pupEsc"?1:0);const v=valor(c,t,o);atual[c]=v??o;if(v!=null)P[c]=v;}
   else if(ti==="polo"){const s=c==="poloR"?1:-1,pv=P[c],o=pv?pv.x:s;const v=valor(c,t,o);atual[c]=v??o;if(v!=null)P[c]=V(v,-.5,-.1);}
   else if(ti==="grip"){const m=c==="gripR"?"modeR":"modeL",o=P[m]==="grip"?1:0;const v=valor(c,t,o);atual[c]=v??o;if(v!=null)P[m]=v>.5?"grip":undefined;}
   else if(ti==="olhar"){const e=c.slice(3),o=S.olhar[e];const v=valor(c,t,o);atual[c]=v??o;if(v!=null)S.olhar[e]=v;}}},
 depois(S,t){const g=T.grupo;SNAP=[];g.traverse(o=>SNAP.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]));g.updateMatrixWorld(true);/* matrizes do quadro atual (sem isso a mão "original" vinha do quadro anterior) */let re=false;
  // objeto na mão: a mão editada leva junto o que ela segura na cena original (contatos com mao+alvo, sem "min" = não é "errar")
  const pega={};for(const[ld,b]of[["mR",T.bracos.find(b=>b.s>0)],["mL",T.bracos.find(b=>b.s<0)]]){
   const ct=(W.__cena.contatos||[]).find(c=>c.mao===b.mao&&c.alvo&&c.min==null&&t>=c.t0&&t<=c.t1);
   b.mao.updateMatrixWorld(true);pega[ld]={b,q:b.mao.getWorldQuaternion(new THREE.Quaternion()),M0:b.mao.matrixWorld.clone(),
    dd:[...b.dedos,b.pol].map(d=>[d.rotation.clone(),d.userData.segs.map(j=>j.rotation.clone())]),obj:ct?raizDe(ct.alvo):null};}
  for(const[ld,m,ar]of[["mR",T.maos.dir,"armR"],["mL",T.maos.esq,"armL"]]){
   const loc=g.worldToLocal(m.getWorldPosition(V(0,0,0)));let mx=false;
   for(const e of["x","y","z"]){const c=ld+"."+e,or=loc[e];ORI[c]=or;let v;if(c in vivo)v=vivo[c];else if(somaC(c)){const d=valor(c,t,0,true);v=d==null?null:or+d;}else v=valor(c,t,or);atual[c]=v??or;if(v!=null){loc[e]=v;mx=true;}}
   if(mx){S.P[ar]=[[0,g.localToWorld(loc.clone())]];re=true;}}
  if(re){T.anima(t);if(W.__palp)W.__palp();
   for(const ld in pega){const P=pega[ld];if(!P.obj)continue; // a mão continua com a pegada da cena (punho e dedos)
    const b=P.b;b.mao.quaternion.copy(b.mao.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(P.q));
    [...b.dedos,b.pol].forEach((d,i)=>{d.rotation.copy(P.dd[i][0]);d.userData.segs.forEach((j,k)=>j.rotation.copy(P.dd[i][1][k]));});}}
  rots(t);
  for(const L of["mR","mL"]){const b=T.bracos.find(b=>(b.s>0)===(L==="mR"));[...b.dedos,b.pol].forEach((d,i)=>{const k="d"+L[1]+i,c=valor(k+".c",t,0),a=valor(k+".a",t,0),gr=valor(k+".g",t,0);atual[k+".c"]=c??0;atual[k+".a"]=a??0;atual[k+".g"]=gr??0;if(gr)d.rotation.y+=gr;
   const fs=[1,2,3].slice(0,1+d.userData.segs.length).map(n=>{const v=valor(k+".f"+n,t,0);atual[k+".f"+n]=v??0;return v||0;});if(fs[0])d.rotation.x+=fs[0];d.userData.segs.forEach((j,n)=>{if(fs[n+1])j.rotation.x+=fs[n+1];}); // falanges uma a uma (colar pose exata)
   if(c){if(i===4){d.rotation.z-=PS*b.s*c*.55;d.rotation.x-=c*.9;d.userData.segs.forEach(j=>j.rotation.z-=PS*b.s*c*.5);}else{d.rotation.x-=c*.55;d.userData.segs.forEach(j=>j.rotation.x-=c*1.15);}}if(a)d.rotation.z+=a*b.s;if(i===4){const gv=valor("grip"+L[1],t,0);if(gv!=null&&gv>.5){d.rotation.z-=PS*b.s*.55;d.userData.segs.forEach(j=>j.rotation.z-=PS*b.s*.7);}}});}
  for(const ld in pega){const P=pega[ld],o=P.obj;if(!o)continue;P.b.mao.updateMatrixWorld(true);const D=P.b.mao.matrixWorld.clone().multiply(P.M0.clone().invert());
   if(D.elements.every((v,i)=>Math.abs(v-(i%5===0?1:0))<1e-7))continue;o.updateMatrixWorld(true);const Mw=D.multiply(o.matrixWorld),Ml=o.parent.matrixWorld.clone().invert().multiply(Mw);
   Ml.decompose(o.position,o.quaternion,new THREE.Vector3());o.updateMatrixWorld(true);}
  for(const k in OBJS){const o=OBJS[k];if(!o)continue;
   for(const e of["x","y","z","ry","rx","rz"]){const c=k+"."+e,pr=e[0]==="r"?o.rotation:o.position,ax=e[0]==="r"?e[1]:e,orig=pr[ax];const v=valor(c,t,orig);atual[c]=v??orig;if(v!=null)pr[ax]=v;}
   o.updateMatrixWorld(true);}
  if(camE.on)poeCam();
 }};}
function raizDe(m){for(let o=m;o;o=o.parent)if(DONO.has(o))return o;return null;}
function achaObjs(){const D=W.dbg,T=D.tito;for(const k in D.objetos)if(D.objetos[k])OBJS[k]=D.objetos[k];const ja=new Set(Object.values(OBJS));
 // todo grupo/peça com nome (móveis inteiros: cama, mesa, abajur...; dentro deles colchão, tampa...) vira objeto; sem nome e pequeno = "Peça N"
 const Mai=s=>s.charAt(0).toUpperCase()+s.slice(1);let n=0;
 const ok=o=>{if(o.isLight||o.isCamera||!(o.isMesh||o.isGroup)||!o.visible)return false;const bx=new TH.Box3().setFromObject(o),sz=bx.getSize(new TH.Vector3());return !bx.isEmpty()&&Math.max(sz.x,sz.y,sz.z)<=2.4;}; // chão, paredes e fundo ficam de fora
 (function vai(pai,raiz){for(const o of pai.children){if(o===T.grupo||o.isLight||o.isCamera)continue;
  if(ja.has(o)){vai(o,false);continue;}
  if(o.name&&ok(o)){const k="s"+o.id;OBJS[k]=o;OBJ[k]=Mai(o.name);canObj(k);vai(o,false);continue;}
  if(raiz&&!o.name&&ok(o)){const k="s"+o.id;OBJS[k]=o;OBJ[k]="Peça "+(++n);canObj(k);continue;}
  if(o.name)vai(o,false);}})(D.cena,true);
 for(const k in OBJS)DONO.set(OBJS[k],k);
 // cada quadro começa da pose original dos objetos (senão uma edição ou o "objeto na mão" ficaria grudado depois de desfeito); a cena reanima os que se mexem
 const ori=[...DONO.keys()].map(o=>[o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]),rA=W.renderAt;W.renderAt=t=>{if(SNAP){for(const[o,p,q,e]of SNAP){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(e);}SNAP=null;}/* desfaz a edição do quadro anterior antes da cena animar: nada acumula (girar sem parar) */for(const[o,p,q,e]of ori){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(e);}return rA(t);};
 for(const k in D.objetos)if(OBJS[k]&&OBJS[k].name)OBJ[k]=Mai(OBJS[k].name);
 CAN.forEach(c=>{if(c[6]==="obj"){const k=c[0].split(".")[0];c[3]=OBJ[k];}});
 for(const k in OBJS){const o=OBJS[k];for(const[e,v]of[["x",o.position.x],["y",o.position.y],["z",o.position.z]]){const c=CM[k+"."+e]||CAN.find(x=>x[0]===k+"."+e);c[4]=Math.min(c[4],v-1.5);c[5]=Math.max(c[5],v+1.5);}}
 CM=Object.fromEntries(CAN.map(c=>[c[0],c]));}
achaObjs(); gancho();
return { chaves, valor, OBJS, OBJ };
}
