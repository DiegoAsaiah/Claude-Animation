// ===== APLICAR EDIÇÕES (fonte única: base/estudio-edicao/aplicar-edicoes.js; o estudio.html leva uma cópia exata entre as marcas,
// o exportar-navegador.sh usa o arquivo, e o teste-estudio.cjs confere que são iguais). Usa de fora: TH, chaves, mex, mexSub, t, cortes, DUR, PECAS, ORIG, APLIC.
const MIX=.4;
const sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
const EASE={suave:sm,linear:x=>x,entra:x=>x*x,sai:x=>1-(1-x)*(1-x),segura:x=>x<1?0:1};
function slug(s){return s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"_").replace(/^_|_$/g,"");}
function chaveObj(o){const p=[];for(let y=o;y&&y.parent;y=y.parent)p.unshift(y.name||("#"+y.parent.children.indexOf(y)));return"o_"+slug(p.join(" "));}
const pecaDe=c=>c.slice(0,c.lastIndexOf(".")),compDe=c=>c.slice(c.lastIndexOf(".")+1);
const plano=x=>{const b=[0,...cortes,DUR+1];for(let i=0;i<b.length-1;i++)if(x>=b[i]-1e-6&&x<b[i+1]-1e-6)return[b[i],b[i+1]];return[0,DUR];};
// chave vinda do banco ou do edicoes.json → formato interno (sempre cópia)
function normalizaChave(d,id){d=structuredClone(d);const k={id,t:+d.t||0,ease:d.ease||"suave",v:d.v||{}};if(d.sub&&d.sub.length)k.sub=d.sub;if(d.fim!=null)k.fim=+d.fim;if(d.porque)k.porque=d.porque;return k;}
// ===== conversão para DESVIO (o que se soma à cena). Chave "Substituir" guarda o valor final; vira desvio com o original do quadro (pose fixa vence a animação)
const D2R=Math.PI/180;
function eulerQ(x,y,z){return new TH.Quaternion().setFromEuler(new TH.Euler(x*D2R,y*D2R,z*D2R));}
function qEuler(q){const e=new TH.Euler().setFromQuaternion(q);return[e.x/D2R,e.y/D2R,e.z/D2R];}
function desvioDe(k,c,vv){ // valor da chave k no canal c em espaço de desvio (vv = valores da própria chave)
 if(!(k.sub||[]).includes(c))return vv[c];
 const pk=pecaDe(c),e=compDe(c),O=ORIG.get(pk);if(!O)return 0;
 if(e[0]==="r"){const a=["rx","ry","rz"].map(x=>vv[pk+"."+x]??0),q=O.q.clone().invert().multiply(eulerQ(...a));return qEuler(q)["xyz".indexOf(e[1])];}
 if(e[0]==="p")return vv[c]-O.p["xyz".indexOf(e[1])];
 return vv[c];}
function valor(c,x){const[a,b]=plano(x),ks=chaves.filter(k=>c in k.v&&k.t>=a-1e-6&&k.t<b-1e-6).sort((p,q)=>p.t-q.t);if(!ks.length)return 0;
 const V=k=>desvioDe(k,c,k.v);
 let i=-1;for(let j=0;j<ks.length;j++)if(ks[j].t<=x+1e-6)i=j;
 if(i<0){const n=ks[0],s0=Math.max(a,n.t-MIX);return n.t-s0<1e-3?V(n):V(n)*(EASE[n.ease]||sm)((x-s0)/(n.t-s0));}
 const p=ks[i],n=ks[i+1];if(n)return V(p)+(V(n)-V(p))*(EASE[n.ease]||sm)((x-p.t)/Math.max(1e-3,n.t-p.t));
 if(p.fim!=null&&x>p.fim)return x>p.fim+MIX?0:V(p)*(1-sm((x-p.fim)/MIX));
 return V(p);}
function valAgora(c){if(c in mex){if(mexSub.has(c))return desvioDe({sub:[c]},c,mex);return mex[c];}return valor(c,t);}
function mostrado(c){const v=c in mex?mex[c]:null;if(v!=null)return v;return valor(c,t);} // painel: o que o Asaiah vê/digita (desvio ou final)
// ===== gancho: desfaz o quadro anterior, a cena anima, soma as chaves (sempre do zero; nada gira sozinho)
function desfaz(){for(const[o,p,q,s,v,f]of APLIC){o.position.copy(p);o.quaternion.copy(q);o.scale.copy(s);o.visible=v;if(f!=null){o.fov=f;o.updateProjectionMatrix();}}APLIC=[];}
function aplica(){const us=new Set();for(const k of chaves)for(const c in k.v)us.add(pecaDe(c));for(const c in mex)us.add(pecaDe(c));
 for(const pk of us){const P=PECAS.get(pk);if(!P||P.tipo==="cam")continue;aplicaPeca(pk,P.o);}}
function aplicaPeca(pk,o,ehCam){
 ORIG.set(pk,{p:[o.position.x,o.position.y,o.position.z],q:o.quaternion.clone(),s:o.scale.clone()});
 const g=e=>valAgora(pk+"."+e);
 const r=[g("rx"),g("ry"),g("rz")],p=[g("px"),g("py"),g("pz")],s=ehCam?0:g("s"),vis=ehCam?0:g("vis"),f=ehCam?g("fov"):0,sy=ehCam?0:g("sy");
 if(!r[0]&&!r[1]&&!r[2]&&!p[0]&&!p[1]&&!p[2]&&!s&&!vis&&!f&&!sy)return;
 APLIC.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible,ehCam?o.fov:null]);
 o.position.x+=p[0];o.position.y+=p[1];o.position.z+=p[2];if(r[0]||r[1]||r[2])o.quaternion.multiply(eulerQ(...r));
 if(s)o.scale.multiplyScalar(Math.max(.05,1+s));if(sy){o.scale.y*=Math.max(.02,1+sy);if(sy>0)o.visible=true;}if(vis<=-.5)o.visible=false;else if(vis>=.5)o.visible=true;if(f){o.fov+=f;o.updateProjectionMatrix();}}
