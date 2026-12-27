// aplicar.js — aplica as chaves do Estúdio de edição (coleção `edicoes`) na cena do vídeo, igual ao editor.
// CÓPIA da lógica de edicao/index.html (CANAIS, valor(), gancho(), achaObjs()), sem interface. Se o editor mudar, copiar de novo.
// Uso (cena.html): const { instala } = await import('./edicao/aplicar.js'); instala(window, chaves);
export function instala(W, chavesIn, opc = {}) {
const DUR = opc.DUR ?? 64.3, MIX = opc.MIX ?? .4;
const PS=1;
// OBJETOS POR NOME ESTÁVEL (igual em index.html e aplicar.js): a chave do objeto é o caminho de nomes na cena ("o_mesa", "o_cama_lencol"), nunca o id interno do three.js
// (o id muda quando o personagem ganha uma malha: a boca com dentes, e25ea04, empurrou todos +1 e "Lençol" passou a mexer o colchão).
// Chaves ANTIGAS "sNNNN.*": traduzidas na carga por tabela congelada. Regra: chave com marca de tempo (campo u/updatedAt, senão o número do id "k<ms>")
// ANTES de 1798321544000 (publicação da versão 1798321544-32d6, a primeira com a boca nova) usa a numeração ORIGINAL (OBJ_LEG_A, gerada em e25ea04^); depois, a numeração +1 (OBJ_LEG_B).
const OBJ_LEG_A={"s48":"o_lua_sol","s109":"o_notebook_tampa_do_notebook","s155":"o_porta","s1439":"o_batente_da_porta","s1440":"o_janela","s47":"o_janela_ceu_da_janela","s49":"o_janela_predios","s1441":"o_geladeira","s1442":"o_bancada_com_pia","s1443":"o_prateleira_com_potes","s1444":"o_luminaria","s1445":"o_mesa","s1446":"o_torradeira","s1447":"o_criado_mudo","s1448":"o_quadro","s1449":"o_cama","s133":"o_cama_estrutura_da_cama","s139":"o_cama_cabeceira","s1450":"o_cama_colchao","s1451":"o_cama_lencol","s1452":"o_cama_travesseiro"},OBJ_LEG_B={"s48":"o_lua_sol","s109":"o_notebook_tampa_do_notebook","s155":"o_porta","s1440":"o_batente_da_porta","s1441":"o_janela","s47":"o_janela_ceu_da_janela","s49":"o_janela_predios","s1442":"o_geladeira","s1443":"o_bancada_com_pia","s1444":"o_prateleira_com_potes","s1445":"o_luminaria","s1446":"o_mesa","s1447":"o_torradeira","s1448":"o_criado_mudo","s1449":"o_quadro","s1450":"o_cama","s133":"o_cama_estrutura_da_cama","s139":"o_cama_cabeceira","s1451":"o_cama_colchao","s1452":"o_cama_lencol","s1453":"o_cama_travesseiro"},OBJ_LEG_T=1798321544000;
function slugObj(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");}
function chaveObj(o){const p=[];for(let y=o;y&&y.parent;y=y.parent)p.unshift(y.name||("#"+y.parent.children.indexOf(y)));return "o_"+slugObj(p.join(" "));}
function objLegado(k){const ts=+(k.u||k.updatedAt||0)||+(String(k.id||"").match(/^k(\d{13})/)||[])[1]||0,T=ts&&ts<OBJ_LEG_T?OBJ_LEG_A:OBJ_LEG_B;
 const tr=c=>{const m=/^(s\d+)(\..*)?$/.exec(c);return m&&T[m[1]]?T[m[1]]+(m[2]||""):c;};const ren=o=>{if(!o)return o;const r={};for(const c in o)r[tr(c)]=o[c];return r;};
 if(!Object.keys(k.v||{}).some(c=>/^s\d+\./.test(c))&&!Object.keys(k.o||{}).some(c=>/^s\d+\./.test(c)))return k;
 k.v=ren(k.v);if(k.o)k.o=ren(k.o);if(k.sub)k.sub=k.sub.map(tr);return k;}
// POLEGAR ANATÔMICO (igual em index.html e aplicar.js). No espaço da mão: y = ao longo da mão (dedos em -y), z = frente da palma, polegar do lado +s·x.
// "Abrir de lado" do polegar = OPOSIÇÃO: o polegar gira na base (CMC) para a FRENTE da palma e atravessa rumo aos dedos (nunca para trás do dorso).
// "Dobrar" = base (45%) e ponta (100%) dobram para o CENTRO DA PALMA / mindinho, num eixo recalculado a cada quadro (dobrar sempre vai para dentro).
// "Falange 1 (ajuste)" do polegar = ajuste livre da base (CMC é sela, gira em vários sentidos; usado pelo Ctrl+V para colar a pose exata); "Falange 2 (ajuste)" = desvio de lado da ponta (nunca para trás).
// Limite anatômico: nenhuma articulação de dedo/polegar vai mais que ~10° para trás (DOBRA_MIN).
const SEMLIM=(typeof localStorage!=="undefined"&&localStorage.getItem("semLimites")==="0")?false:true; // "Sem limites" (padrão ligado): sem trava anatômica
const DOBRA_MIN=SEMLIM?-9:-.1745,DEDO_TRAS=SEMLIM?9:.3,ABD=-1; // ABD: sentido de abrir o polegar para fora (Opor negativo)
function polegarQ(b,q0,qs0,p){const s=b.s,V=TH.Vector3,Q=TH.Quaternion,d=b.pol;
 const O=new V(0,-s,-.4*s).normalize(),a=Math.max(-1.2,p.a),q1=(a>=0?new Q().setFromAxisAngle(O,a):new Q().setFromAxisAngle(new V(0,0,-s),-a*ABD)).multiply(new Q().setFromAxisAngle(new V(1,0,0),p.f1)).multiply(q0).multiply(new Q().setFromAxisAngle(new V(0,1,0),p.g));
 const v=new V(0,-1,0).applyQuaternion(q1),D=new V(-s*.012,-.05,.03).sub(d.position);D.addScaledVector(v,-D.dot(v));const F=new V().crossVectors(v,D);if(F.lengthSq()<1e-12)F.set(-1,0,0);F.normalize();
 const LM=SEMLIM?9:.6,fb=p.c<0?Math.max(-LM,p.c):.45*p.c,fi=Math.max(DOBRA_MIN,p.c),qp=new Q().setFromAxisAngle(F,fb).multiply(q1),qs=new Q().setFromAxisAngle(F.clone().applyQuaternion(qp.clone().invert()),fi).multiply(new Q().setFromAxisAngle(new V(0,0,1),Math.max(-LM,Math.min(LM,p.f2)))).multiply(qs0);
 return{qp,qs,F,O,Y:new V(0,1,0).applyQuaternion(q1)};}
function polegarAplica(b,p){const d=b.pol,j=d.userData.segs[0];d.userData.q0=d.quaternion.clone();d.userData.qs0=j.quaternion.clone();
 const r=polegarQ(b,d.userData.q0,d.userData.qs0,p);d.quaternion.copy(r.qp);j.quaternion.copy(r.qs);d.userData.ed={F:r.F,O:r.O,Y:r.Y};}
let chaves = chavesIn.map(k => objLegado({ ...k, v: { ...k.v }, o: k.o ? { ...k.o } : k.o, sub: k.sub ? [...k.sub] : k.sub })), vivo = {}, atual = {};
let TH = W.__cena.THREE;
const camE = { on: false }; const poeCam = () => { };
// ===== CANAIS: [id, nome, aba, grupo, min, max, tipo]
// tipos: p = parâmetro do personagem; polo = cotovelo; grip = fechar mão; rot = giro somado ao osso; mao = posição da mão (IK, relativa ao corpo); olhar = alvo do olhar; obj = objeto
const CAN=[
["faceX","Virar","corpo","Cabeça",-1,1,"p"],["faceY","Abaixar / erguer o rosto","corpo","Cabeça",-.6,1,"p"],["roll","Inclinar","corpo","Cabeça",-.6,.6,"p"],["nod","Acenar (só o pescoço)","corpo","Cabeça",-.6,1,"p"],
["slouch","Curvar a coluna","corpo","Tronco",-.3,1.2,"p"],["bodyX","Deslocar para o lado","corpo","Tronco",-.5,.5,"p"],["shrug","Ombros","corpo","Tronco",-1,1.5,"p"],["troncoY","Girar","corpo","Tronco",-.8,.8,"rot"],["troncoX","Inclinar para frente/trás (no quadril)","corpo","Tronco",-.5,.5,"rot"],["troncoZ","Inclinar de lado","corpo","Tronco",-.5,.5,"rot"],
["mR.x","Mão: lado","corpo","Braço direito",-.8,.8,"mao"],["mR.y","Mão: altura","corpo","Braço direito",0,1.8,"mao"],["mR.z","Mão: frente","corpo","Braço direito",-.5,.9,"mao"],["poloR","Cotovelo (abrir)","corpo","Braço direito",-1.5,2,"polo"],["maoRx","Dobrar punho (cima/baixo)","corpo","Braço direito",-3.1,3.1,"rot"],["maoRz","Punho para os lados","corpo","Braço direito",-1.6,1.6,"rot"],["palmaR","Virar a palma","corpo","Braço direito",-3.1,3.1,"palma"],["gripR","Fechar mão","corpo","Braço direito",0,1,"grip"],
["mL.x","Mão: lado","corpo","Braço esquerdo",-.8,.8,"mao"],["mL.y","Mão: altura","corpo","Braço esquerdo",0,1.8,"mao"],["mL.z","Mão: frente","corpo","Braço esquerdo",-.5,.9,"mao"],["poloL","Cotovelo (abrir)","corpo","Braço esquerdo",-2,1.5,"polo"],["maoLx","Dobrar punho (cima/baixo)","corpo","Braço esquerdo",-3.1,3.1,"rot"],["maoLz","Punho para os lados","corpo","Braço esquerdo",-1.6,1.6,"rot"],["palmaL","Virar a palma","corpo","Braço esquerdo",-3.1,3.1,"palma"],["gripL","Fechar mão","corpo","Braço esquerdo",0,1,"grip"],
["agacha","Dobrar joelhos","corpo","Pernas",0,1,"p"],["senta","Sentar no chão","corpo","Pernas",0,1,"p"],
["mCurve","Sorriso","rosto","Boca",-1,1,"p"],["mTorto","Sorriso torto","rosto","Boca",-1,1,"p"],["mOpen","Abrir boca","rosto","Boca",0,1,"p"],["mO","Boca em O","rosto","Boca",0,1,"p"],["mLarg","Largura","rosto","Boca",.6,1.4,"p"],
["eyeOpen","Abrir olhos","rosto","Pálpebras",0,1.2,"p"],["palp","Fechar um olho","rosto","Pálpebras",0,1,"p"],["pupEsc","Tamanho da pupila","rosto","Pálpebras",.5,1.3,"p"],
["ol.x","Olhar: lado","rosto","Olhar (para onde)",-2.5,2.5,"olhar"],["ol.y","Olhar: altura","rosto","Olhar (para onde)",0,2.5,"olhar"],["ol.z","Olhar: frente","rosto","Olhar (para onde)",-3.5,3,"olhar"]];
const SEGN={bra:["Ombro (braço)",-2.2,2.2],ant:["Cotovelo (antebraço)",-2.2,2.2],cox:["Quadril (coxa)",-1.4,1.4],can:["Joelho (perna)",-2.6,2.6],pe:["Tornozelo (pé)",-1,1]},EIXN={x:"frente/trás",y:"girar",z:"de lado"};
for(const sg in SEGN)for(const ld of["R","L"])for(const e of["x","y","z"])CAN.push([sg+ld+"."+e,SEGN[sg][0]+": "+EIXN[e],"corpo",sg==="bra"||sg==="ant"?(ld==="R"?"Braço direito":"Braço esquerdo"):(ld==="R"?"Perna direita":"Perna esquerda"),SEGN[sg][1],SEGN[sg][2],"seg"]);
CAN.push(["quad.x","Quadril: lado","corpo","Quadril",-.5,.5,"ik"],["quad.y","Quadril: altura (sentar/agachar)","corpo","Quadril",-.6,.3,"ik"],["quad.z","Quadril: frente/trás","corpo","Quadril",-.5,.5,"ik"],["quad.ry","Quadril: girar","corpo","Quadril",-1.6,1.6,"ik"]);
for(const ld of["R","L"])for(const[e,n]of[["x","lado"],["y","altura"],["z","frente"]])CAN.push(["p"+ld+"."+e,"Pé: "+n+" (arrastar)","corpo",ld==="R"?"Perna direita":"Perna esquerda",-.7,.7,"ik"]);
const OBJ={copo:"Copo",celular:"Celular",torrada:"Torrada",notebook:"Notebook",despertador:"Despertador",cadeira:"Cadeira"};const DONO=new Map(); // objeto 3D → chave em OBJS
const OBJS={};function canObj(k,o){CAN.push([k+".x","Lado","objetos",OBJ[k],-1.8,1.8,"obj"],[k+".y","Altura","objetos",OBJ[k],0,2.2,"obj"],[k+".z","Frente","objetos",OBJ[k],-3.4,2,"obj"],[k+".ry","Girar","objetos",OBJ[k],-12.6,12.6,"obj"],[k+".rx","Tombar","objetos",OBJ[k],-12.6,12.6,"obj"],[k+".rz","Inclinar","objetos",OBJ[k],-12.6,12.6,"obj"],[k+".s","Tamanho","objetos",OBJ[k],0,5,"obj"],[k+".vis","Mostrar (1) / ocultar (0)","objetos",OBJ[k],0,1,"obj"]);}
for(const k in OBJ)canObj(k);
// dedos: d{R|L}{0..3} (4 dedos) e d{R|L}4 (polegar); .c = dobrar (as 3 falanges juntas), .a = abrir de lado
const NDED=(L,i)=>(i===4?"Polegar":["Mínimo","Anelar","Médio","Indicador"][L==="mR"?i:3-i])+(L==="mR"?" direito":" esquerdo");
for(const L of["mR","mL"])for(let i=0;i<5;i++){const d="d"+L[1]+i;CAN.push(i===4?[d+".c","Dobrar (− = esticar)","corpo",NDED(L,i),-1.2,1.5,"dedo"]:[d+".c","Dobrar (− = abrir/esticar)","corpo",NDED(L,i),-.8,2,"dedo"],i===4?[d+".a","Opor (+ cruzar a palma, − abrir para fora/joinha)","corpo",NDED(L,i),-1.7,.9,"dedo"]:[d+".a","Abrir de lado","corpo",NDED(L,i),-.8,.8,"dedo"],[d+".g","Girar","corpo",NDED(L,i),-.8,.8,"dedo"],...[1,2,3].slice(0,i===4?2:3).map(n=>[d+".f"+n,"Falange "+n+" (ajuste)","corpo",NDED(L,i),-2.5,2.5,"dedo"]));}
let CM=Object.fromEntries(CAN.map(c=>[c[0],c]));
const EAS={linear:u=>u,suave:u=>u*u*(3-2*u),entra:u=>u*u,sai:u=>1-(1-u)*(1-u),segura:u=>u<1?0:1};
const ez=(e,u)=>(EAS[e]||EAS.suave)(Math.max(0,Math.min(1,u)));
// cortes de plano: uma edição NUNCA atravessa corte (cada plano começa da animação original)
const cortes=()=>(W&&W.__cena&&W.__cena.cortes)||[];
function nCorte(x){for(const c of cortes())if(c>x+1e-4)return c;return 1e9;}
function pCorte(x){let p=-1e9;for(const c of cortes())if(c<=x+1e-4)p=c;return p;}
// camada por cima (edição ADITIVA): canais com k.o (original no tempo da chave) guardam o DESVIO; k.sub lista os que o Asaiah quis "Substituir" (pose fixa)
const kSoma=(k,c)=>!!(k.o&&c in k.o)&&!(k.sub||[]).includes(c);
function subC(c){return chaves.some(k=>k.v&&c in k.v&&(k.sub||[]).includes(c));}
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
   if(ti==="p"){const o=P[c]!=null?+P[c]:(c==="eyeOpen"||c==="mLarg"||c==="pupEsc"?1:0);const v=valor(c,t,o);atual[c]=v??o;if(v!=null){P[c]=v;if(c==='eyeOpen'&&!somaC(c))P.semPiscar=true;}}
   else if(ti==="polo"){const s=c==="poloR"?1:-1,pv=P[c],o=pv?pv.x:s;const v=valor(c,t,o);atual[c]=v??o;if(v!=null)P[c]=V(v,-.5,-.1);}
   else if(ti==="grip"){const m=c==="gripR"?"modeR":"modeL",o=P[m]==="grip"?1:0;const v=valor(c,t,o);atual[c]=v??o;if(v!=null)P[m]=v>.5?"grip":"solta";} /* "solta" (não undefined): a cena não volta a fechar a mão sozinha */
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
  for(const L of["mR","mL"]){const b=T.bracos.find(b=>(b.s>0)===(L==="mR"));[...b.dedos,b.pol].forEach((d,i)=>{const k="d"+L[1]+i;if(["c","a","g","f1","f2","f3"].some(e=>subC(k+"."+e))){/* Substituir: o dedo parte do repouso (ignora digitar/grip/copo da cena) */d.rotation.set(0,0,i===4?b.s*.6:0);d.userData.segs.forEach(j=>j.rotation.set(0,0,0));}const c=valor(k+".c",t,0),a=valor(k+".a",t,0),gr=valor(k+".g",t,0);atual[k+".c"]=c??0;atual[k+".a"]=a??0;atual[k+".g"]=gr??0;if(i===4){const f1=valor(k+".f1",t,0),f2=valor(k+".f2",t,0),gv=valor("grip"+L[1],t,0);atual[k+".f1"]=f1??0;atual[k+".f2"]=f2??0;const gp=gv!=null&&gv>.5;polegarAplica(b,{c:(c||0)+(gp?.6:0),a:(a||0)+(gp?.5:0),g:gr||0,f1:f1||0,f2:f2||0});return;}if(gr)d.rotation.y+=gr;
   const fs=[1,2,3].slice(0,1+d.userData.segs.length).map(n=>{const v=valor(k+".f"+n,t,0);atual[k+".f"+n]=v??0;return v||0;});if(fs[0])d.rotation.x+=fs[0];d.userData.segs.forEach((j,n)=>{if(fs[n+1])j.rotation.x+=fs[n+1];}); // falanges uma a uma (colar pose exata)
   if(c<0){const f=Math.min(1,-c/.8);d.rotation.x*=1-f;d.userData.segs.forEach(j=>j.rotation.x*=1-f);} /* esticar cancela o fechamento da cena (grip/aponta/aperta) */if(c<0){const f=Math.min(1,-c/.8);d.rotation.x*=1-f;d.userData.segs.forEach(j=>j.rotation.x*=1-f);} /* esticar cancela o fechamento da cena (grip/aponta/aperta): −0,8 = dedo reto */if(c>0){d.rotation.x-=c*.55;d.userData.segs.forEach(j=>j.rotation.x-=c*1.15);}if(a)d.rotation.z+=a*b.s;d.rotation.x=Math.min(d.rotation.x,DEDO_TRAS);d.userData.segs.forEach(j=>j.rotation.x=Math.min(j.rotation.x,DEDO_TRAS));});} // dedos: abrem e esticam livres; para trás no máximo ~17° (dedo quebrado)
  for(const ld in pega){const P=pega[ld],o=P.obj;if(!o)continue;P.b.mao.updateMatrixWorld(true);const D=P.b.mao.matrixWorld.clone().multiply(P.M0.clone().invert());
   if(D.elements.every((v,i)=>Math.abs(v-(i%5===0?1:0))<1e-7))continue;o.updateMatrixWorld(true);const Mw=D.multiply(o.matrixWorld),Ml=o.parent.matrixWorld.clone().invert().multiply(Mw);
   Ml.decompose(o.position,o.quaternion,new THREE.Vector3());o.updateMatrixWorld(true);}
  for(const k in OBJS){const o=OBJS[k];if(!o)continue;
   for(const e of["x","y","z","ry","rx","rz"]){const c=k+"."+e,pr=e[0]==="r"?o.rotation:o.position,ax=e[0]==="r"?e[1]:e,orig=pr[ax];const v=valor(c,t,orig);atual[c]=v??orig;if(v!=null)pr[ax]=v;}{const os=o.scale.x,vs=valor(k+".s",t,os);atual[k+".s"]=vs??os;if(vs!=null)o.scale.multiplyScalar(vs/(os||1));const ov=o.visible?1:0,vv=valor(k+".vis",t,ov);atual[k+".vis"]=vv??ov;if(vv!=null)o.visible=vv>.5;if(o.isLight){const oi=o.intensity,vi=valor(k+'.int',t,oi);atual[k+'.int']=vi??oi;if(vi!=null)o.intensity=Math.max(0,vi);}}
   o.updateMatrixWorld(true);}
  if(camE.on)poeCam();
 }};}
function raizDe(m){for(let o=m;o;o=o.parent)if(DONO.has(o))return o;return null;}
function semLimCAN(){if(!SEMLIM)return;for(const c of CAN){if(c[6]==='obj'&&!/\.(r[xyz])$/.test(c[0]))continue;const ang=['rot','seg','palma','dedo','polo'].includes(c[6])||/\.r[xyz]$/.test(c[0]);if(ang){c[4]=Math.min(c[4],-12.6);c[5]=Math.max(c[5],12.6);}else{const sp=c[5]-c[4];c[4]-=sp;c[5]+=sp;}}}
function achaObjs(){const D=W.dbg,T=D.tito;for(const k in D.objetos)if(D.objetos[k])OBJS[k]=D.objetos[k];const ja=new Set(Object.values(OBJS));
 // todo grupo/peça com nome (móveis inteiros: cama, mesa, abajur...; dentro deles colchão, tampa...) vira objeto; sem nome e pequeno = "Peça N"
 const Mai=s=>s.charAt(0).toUpperCase()+s.slice(1);let n=0;
 const ok=o=>{if(!(o.isLight||o.isCamera)&&!(o.isMesh||o.isGroup||o.isBone||o.isObject3D))return false;return true;}; // controle total: toda peça (corpo, olhos, cabelo, tampa do notebook, chão, paredes) vira peça
 (function vai(pai,pn){for(const o of pai.children){if(o.isLight&&!o.name)o.name=(o.isHemisphereLight?'Luz ambiente':o.isDirectionalLight?'Luz do sol':o.isPointLight?'Luz pontual':o.isSpotLight?'Spot':'Luz')+' '+(++n);
  const nm=o.name?Mai(o.name):(pn?pn+" · ":"")+"peça "+(++n);
  if(!ja.has(o)&&ok(o)){let k=chaveObj(o);while(OBJS[k])k+="_";OBJS[k]=o;OBJ[k]=(o===T.grupo?"Tito (inteiro)":nm);canObj(k);}
  vai(o,o.name?Mai(o.name):pn);}})(D.cena,"");
 if(D.cam&&!DONO.has(D.cam)&&!Object.values(OBJS).includes(D.cam)){OBJS.o_camera=D.cam;OBJ.o_camera='Câmera do vídeo';canObj('o_camera');}
 for(const k in OBJS){const o=OBJS[k];if(o.isLight)CAN.push([k+'.int','Intensidade (força da luz)','objetos',OBJ[k],0,Math.max(10,o.intensity*4),'obj']);}
 for(const k in OBJS)DONO.set(OBJS[k],k);
 // cada quadro começa da pose original dos objetos (senão uma edição ou o "objeto na mão" ficaria grudado depois de desfeito); a cena reanima os que se mexem
 const ori=[...DONO.keys()].map(o=>[o,o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.isLight?o.intensity:null]),rA=W.renderAt;W.renderAt=t=>{if(SNAP){for(const[o,p,q,e]of SNAP){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(e);}SNAP=null;}/* desfaz a edição do quadro anterior antes da cena animar: nada acumula (girar sem parar) */for(const[o,p,q,e,I]of ori){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(e);if(I!=null)o.intensity=I;}return rA(t);};
 for(const k in D.objetos)if(OBJS[k]&&OBJS[k].name)OBJ[k]=Mai(OBJS[k].name);
 CAN.forEach(c=>{if(c[6]==="obj"){const k=c[0].split(".")[0];c[3]=OBJ[k];}});
 for(const k in OBJS){const o=OBJS[k];for(const[e,v]of[["x",o.position.x],["y",o.position.y],["z",o.position.z]]){const c=CM[k+"."+e]||CAN.find(x=>x[0]===k+"."+e);c[4]=Math.min(c[4],v-1.5);c[5]=Math.max(c[5],v+1.5);}}
 semLimCAN();CM=Object.fromEntries(CAN.map(c=>[c[0],c]));}
achaObjs(); gancho();
return { chaves, valor, OBJS, OBJ };
}
