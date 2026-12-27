// La pelea del mar: Poseidón a tamaño humano, Rán que tira su red desde el agua, chorros y olas.
import * as THREE from 'three';
import {Forja,cono,M,entre,material,RUIDO} from './forma.js';
import {V,lim,mez,suave,amor,angulo,copia,cuadro} from './huesos.js';
import {clip,dur} from './movs.js';
import {POS,AT as A2} from './cazadoras.js';
import {crearRan} from './marinos.js';
const {GA,GS,PL0,PL1,REN,TAM,SAL}=POS,UP=V(0,1,0);

// ---------- agua viva: la misma para el gigante, los chorros y las olas
export const TA={value:0};
export function matAgua({k=2.2,am=.03,col='#0d4d5a',esp=.5,lado=0,rota=0,vel=1.5,est=.55}={}){
  const m=new THREE.MeshStandardMaterial({color:col,roughness:.12,metalness:.05,envMapIntensity:1.5,side:lado?THREE.DoubleSide:THREE.FrontSide});
  const u={uT:TA,uAm:{value:am},uK:{value:k},uEs:{value:esp},uCo:{value:V(0,-99,0)},uCk:{value:0},uDes:{value:0},uRo:{value:rota},uVe:{value:vel},uSt:{value:est},uGolpe:{value:0},uLuz:{value:1}};m.userData.u=u;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);const D='uniform float uT,uAm,uK,uEs,uCk,uDes,uGolpe,uRo,uVe,uSt;uniform vec3 uCo;varying vec3 vB,vW;varying float vE;'+RUIDO;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float esp;'+D).replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vE=esp;transformed+=objectNormal*(vn(position*uK*1.3+vec3(0.,uT*1.8,0.))-.5)*uAm;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+D+'float fo;')
      .replace('#include <color_fragment>',`vec3 q=vB*uK;q=vec3(q.x*.8+q.z*.6,q.y+q.x*.2,q.z*.8-q.x*.6);q.y+=uT*uVe*(uRo>0.?-1.:1.);float n1=vn(vec3(q.x*2.2,q.y*uSt,q.z*2.2)),n2=vn(vec3(q.x*5.,q.y*uSt*9.,q.z*5.)+3.);if(uRo>0.&&n1*.6+n2*.4<(vE-.35)*uRo)discard;if(uDes>0.&&n1*.6+n2*.4<uDes)discard;
        fo=smoothstep(.60,.80,n1*.62+n2*.42)*uEs+smoothstep(.35,.95,vE+n2*.4-.2)*.9;fo=clamp(fo,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.9*n1),vec3(.72,.86,.88),fo);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.7,fo);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 g=vec3(vn(q*2.4+7.),vn(q*2.4),vn(q*2.4+13.))-.5+.6*(vec3(vn(q*6.+1.),vn(q*6.+5.),vn(q*6.+9.))-.5);normal=normalize(normal+g*.75);}')
      .replace('#include <opaque_fragment>',`float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);outgoingLight+=vec3(.16,.52,.56)*fr*.8;float dc=length(vW-uCo);outgoingLight+=uCk*(vec3(.35,1.,.85)*exp(-dc*dc*.55)*1.6+vec3(.10,.55,.50)*exp(-dc*.7)*(.5+n1))*(.8+.2*sin(uT*7.));outgoingLight+=vec3(.7,1.,.95)*uGolpe;
        #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'agua'+lado;return m}

// ---------- ataques de Poseidón
const N=o=>({...o}),AT={estocada:{...N(A2.estocada),d:17},barre:{...N(A2.barre),d:14},cruz:{...N(A2.cruz),d:14},giro:{...N(A2.giro),d:13},
  martillo:{...N(A2.martillo),d:21},
  tromba:{T:2.1,luz:.46,imp:.98,d:14,tipo:'suelo',cd:1.6,k:[[0,GS],[.46,PL0,'out'],[.82,PL0],[.98,PL1,'in'],[1.55,PL1],[2.1,GS]]},
  oleada:{T:2.5,luz:.50,imp:1.12,d:17,tipo:'rojo',cd:1.8,k:[[0,GS],[.50,PL0,'out'],[.96,PL0],[1.12,PL1,'in'],[1.9,PL1],[2.5,GS]]},
  lanza:{T:2.2,luz:.52,imp:.98,d:15,tipo:'para',cd:1.4,clip:'tira',m:[[0,6],[.70,16],[.88,19.6],[.98,22],[1.15,25],[2.2,31]]}};
// Rán, de la cintura para arriba
const RQ={...GA,h:[0,0,0],hr:[0,0,0],t:[.12,0,0],c:[.28,0,0],R:[-.44,1.10,.36],a:[-.1,.95,.3],b:[0,-.3,1],L:[.44,1.12,.36],pI:[.9,-.5,-.3],pD:[-.9,-.5,-.3],fI:[.12,0,.05,0],fD:[-.12,0,-.05,0],yF:[0,0]};
const RT0={...RQ,t:[-.12,-.45,-.05],c:[.35,.2,0],R:[-.40,1.66,-.14],L:[.18,1.46,.44]},RT1={...RQ,t:[.42,.35,0],R:[-.06,1.22,.56],L:[.40,1.05,.22]},RJ={...RQ,t:[.05,-.12,0],R:[-.12,1.16,.34],L:[.10,1.10,.46]},
  RG={...RQ,t:[-.30,.10,.05],c:[-.30,.2,.1],R:[-.52,1.40,.02],L:[.50,1.46,.10]},RB={...RQ,t:[.30,0,0],c:[.35,0,0],R:[-.30,.92,.42],L:[.30,.92,.42]},RA={...RQ,t:[-.05,0,0],c:[.10,0,0],R:[-.50,1.30,.30],L:[.50,1.30,.30]};
export const ER=7.2,AR=-6.75;

export function crearMareas(J,A,{cambia,vivo,todos,hazE}){
  const H=()=>J.her,T=V(),U=V(),X=V(),fx=J.fx,esc=J.esc;let act=false,e=null,gap=0,vozT=0,turno=0;
  const C={AT,fas:0,cine:0,fijo:0,get activa(){return act},get e(){return e},RP:{RQ,RT0,RT1,RJ,RG,RB,RA}};
  const di=(n,s=7)=>{if(vozT>0&&s)return;vozT=s||6;J.habla(n)};
  // ---- chorros que rompen el piso
  const mJ=matAgua({k:2.6,am:.30,esp:.75,lado:1,rota:.82,vel:9,est:.13,col:'#2f8792'}),gJ=(()=>{const p=[],n=[],es=[],ix=[],S=14,K=9;for(let j=0;j<=K;j++)for(let i=0;i<=S;i++){const v=j/K,a=i/S*6.2832,r=.34-.10*v+.34*Math.max(0,.16-v)/.16+.30*Math.max(0,v-.62)+.06*Math.sin(a*3+v*7);p.push(Math.sin(a)*r,v*3.4,Math.cos(a)*r);n.push(Math.sin(a),.2,Math.cos(a));es.push(.18+.95*v);if(j<K&&i<S){const u=j*(S+1)+i;ix.push(u,u+1,u+S+1,u+1,u+S+2,u+S+1)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('esp',new THREE.Float32BufferAttribute(es,1));g.setIndex(ix);return g})();
  const JT=Array.from({length:12},()=>{const m=new THREE.Mesh(gJ,mJ);m.visible=false;m.frustumCulled=false;esc.add(m);return{m,t:9,p:V(),d:0,s:1}});let jk=0;
  C.tromba=(p,t,d=14,s=1)=>{const j=JT[jk=(jk+1)%JT.length];j.t=-t;j.p.copy(p).setY(0);j.d=d;j.s=s;j.m.visible=false;j.m.rotation.y=entre(0,6);fx.aviso(j.p,1.25*s,t);return j};
  const pasoJ=dt=>{const h=H();for(const j of JT){if(j.t>2)continue;const a=j.t;j.t+=dt;if(a<0&&j.t>=0){j.m.visible=true;j.m.position.copy(j.p);fx.chispas(j.p,14,'#d6fbff',7,{gr:9});fx.polvo(j.p,7,3,.9,'#d6eef2',.55);fx.onda(j.p,1.9*j.s,'#9fe6f2',.35);fx.rocas(j.p,4,'#8fd2de',5,.14);J.son.piedra(.4);J.son.hielo(.35);J.sacude(.22);
        if(j.d&&h.vivo&&Math.hypot(h.pos.x-j.p.x,h.pos.z-j.p.z)<1.2*j.s)h.recibe(j.d,j.p,'suelo',5)}
      if(j.t>=0){const k=j.t<.16?suave(j.t/.16):j.t<.55?1:Math.max(0,1-((j.t-.55)/.3)**2);j.m.scale.set(j.s*(.45+.55*k),Math.max(.01,k)*j.s,j.s*(.45+.55*k));if(j.t>.85){j.t=9;j.m.visible=false}}}};
  // ---- ola que barre el suelo: se cruza rodando
  const mO=matAgua({k:1.5,am:.12,esp:.35,lado:1,col:'#0f5f6c',vel:3,est:1.1}),gO=(()=>{const q=[[-1.9,0],[-1.2,.16],[-.65,.52],[-.28,.98],[.02,1.38],[.30,1.52],[.56,1.44],[.66,1.22],[.50,1.10],[.28,.92],[.14,.55],[.20,0]],p=[],es=[],ix=[],S=26,K=q.length;for(let i=0;i<=S;i++){const u=i/S*2-1,f=Math.max(0,1-u**4),b=1+.08*Math.sin(u*9)+.05*Math.sin(u*23);for(let j=0;j<K;j++){p.push(u*.5,q[j][1]*(.25+.75*f)*b,q[j][0]*(.4+.6*f)-u*u*.9);es.push(j>=5&&j<=8?.82:j===4?.45:j===0||j===K-1?.62:.05)}}for(let i=0;i<S;i++)for(let j=0;j<K-1;j++){const u=i*K+j;ix.push(u,u+K,u+1,u+1,u+K,u+K+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('esp',new THREE.Float32BufferAttribute(es,1));g.setIndex(ix);g.computeVertexNormals();return g})();
  const OL=Array.from({length:3},()=>{const m=new THREE.Mesh(gO,mO);m.visible=false;m.frustumCulled=false;esc.add(m);return{m,on:0}});let ok=0;
  C.ola=(o,yaw,w,L,d,v=9.5,s=1)=>{const q=OL[ok=(ok+1)%OL.length];Object.assign(q,{on:1,o:o.clone().setY(0),yaw,w,L,d,v,s,x:0,da:0});q.m.visible=true;q.m.rotation.y=yaw;J.son.zum(1);J.son.piedra(.6);J.sacude(.5);return q};
  const pasoO=dt=>{const h=H();for(const q of OL){if(!q.on)continue;q.x+=q.v*dt*J.dif.vel;const S=Math.sin(q.yaw),K=Math.cos(q.yaw),k=lim(q.x/1.4,0,1)*lim((q.L-q.x)/2.2,0,1);q.m.position.set(q.o.x+S*q.x,-.02,q.o.z+K*q.x);q.m.scale.set(q.w,Math.max(.01,k)*q.s,q.s);
      if(Math.random()<dt*50){const l=entre(-.5,.5)*q.w;T.set(q.m.position.x+K*l,1.1*k*q.s,q.m.position.z-S*l);fx.chispas(T,2,'#e2fbff',3,{gr:8});fx.polvo(T.setY(.1),1,2,.7,'#d6eef2',.4)}
      const x=h.pos.x-q.o.x,z=h.pos.z-q.o.z,a=x*S+z*K-q.x,l=x*K-z*S;if(!q.da&&k>.25&&h.vivo&&a>-.7&&a<.75&&Math.abs(l)<q.w*.47){q.da=1;h.recibe(q.d,T.set(h.pos.x-S*2,0,h.pos.z-K*2).clone(),'rojo',10)}
      if(q.x>=q.L){q.on=0;q.m.visible=false}}};

  // ================= Rán y su red
  let R=null;const gR=new Forja();for(let k=0;k<17;k++){const a=k*2.399,r=2.35+.75*((k*.37)%1),l=.9+1.5*((k*.61)%1);gR.mete(cono(.42+.22*((k*.53)%1),l,5),{m:M(Math.sin(a)*r,l*.25,Math.cos(a)*r,Math.cos(a)*.55,k,-Math.sin(a)*.55),c:'#6fb4c2',rug:.3,f:1,tx:'hielo'})}
  const cor=new THREE.Mesh(gR.geo(),material({esc:.5,borde:'#dffaff',fb:.7,refl:1}));cor.visible=false;cor.castShadow=true;esc.add(cor);C.corR=cor;
  C.preRan=()=>{if(R)return;const o=crearRan(J.bajo);R=hazE(o,8,ER);R.est='fuera';R.P=copia(RQ);R.prev=copia(RQ);R.alto=AR-9;R.luO=.6;C.R=R;R.cab.set(0,9,0)};
  const NA=28,NR=7,gN=new THREE.BufferGeometry(),pN=new Float32Array((NA+1)*(NR+1)*3);{const uv=[],ix=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){uv.push(i/NA*22,j/NR*7);if(j<NR&&i<NA){const u=j*(NA+1)+i;ix.push(u,u+1,u+NA+1,u+1,u+NA+2,u+NA+1)}}gN.setAttribute('position',new THREE.BufferAttribute(pN,3));gN.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gN.setIndex(ix)}
  const uN={value:0},mN=new THREE.MeshStandardMaterial({color:'#a89c6a',roughness:.75,side:THREE.DoubleSide,envMapIntensity:.6,alphaToCoverage:true});mN.onBeforeCompile=s=>{s.uniforms.uG=uN;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=uv;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vQ;uniform float uG;').replace('#include <map_fragment>','vec2 c=vec2(vQ.x*.5+vQ.y,vQ.x*.5-vQ.y),f=abs(fract(c)-.5);vec2 w=fwidth(c)*.7;float li=max(smoothstep(.40-w.x,.42+w.x*.4,f.x),smoothstep(.40-w.y,.42+w.y*.4,f.y));float nu=smoothstep(.16,.10,length(.5-f));li=max(li,nu);if(li<.35)discard;diffuseColor.rgb*=mix(.55,1.15,nu);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.35,1.,.75)*uG;')};
  const red=new THREE.Mesh(gN,mN);red.frustumCulled=false;red.visible=false;red.castShadow=false;esc.add(red);
  const cuR=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1,7,1,true).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#8d8358',roughness:.8,emissive:'#5affc8',emissiveIntensity:0}));cuR.visible=false;cuR.frustumCulled=false;esc.add(cuR);
  const Q={e:0,t:0,p:V(),q:V(),pr:{pos:V(),yaw:0,imp:V()},cor:0,cd:4};C.Q=Q;
  // forma: 0 volando abierta, 1 tendida en el suelo, 2 cerrada sobre Yrsa
  const pintaN=(c,ab,f,dir)=>{let n=0;const m=J.t;for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){const r=j/NR,a=i/NA*6.2832;let x,y,z;if(f===0){const R0=ab*1.75*r;x=c.x+Math.sin(a)*R0-dir.x*r*r*1.1;z=c.z+Math.cos(a)*R0-dir.z*r*r*1.1;y=c.y-r*r*.5+Math.sin(a*5+m*14)*.10*r}
      else if(f===1){const R0=1.7*r*(1+.06*Math.sin(a*3));x=c.x+Math.sin(a)*R0;z=c.z+Math.cos(a)*R0;y=.05+.05*Math.sin(a*7+r*9)*Math.sin(r*12)+(1-r)*(1-r)*.12+.05}
      else{const q=r,ra=q<.12?q/.12*.17:.20+.36*Math.sin(Math.min(1,(q-.12)/.62)*1.57)+.13*Math.max(0,q-.8)*5;x=c.x+Math.sin(a)*ra*(1+.05*Math.sin(m*17+a*2));z=c.z+Math.cos(a)*ra;y=1.93-q*1.88+.03*Math.sin(a*6)}
      pN[n++]=x;pN[n++]=y;pN[n++]=z}gN.attributes.position.needsUpdate=true;gN.computeVertexNormals()};
  const soga=(a,b,gl)=>{cuR.visible=true;U.subVectors(b,a);const L=U.length();cuR.position.copy(a);cuR.quaternion.setFromUnitVectors(UP,U.divideScalar(L));cuR.scale.set(1,L,1);cuR.material.emissiveIntensity=gl;uN.value=gl*.35};
  const sueltaRed=()=>{Q.e=0;red.visible=cuR.visible=false};
  const rP=(n,mz=.4)=>{R.prev=copia(R.P);R.nP=n;R.t=0;R.mz=mz;R.k=null},rK=k=>{R.prev=copia(R.P);R.k=k;R.t=0;R.mz=.15;R.nP=null};
  C.ranP=rP;
  // sale por una grieta del borde. inst: ya arriba, para las escenas
  C.sube=(x,z,yaw,inst)=>{C.preRan();R.est='quieto';R.pos.set(x,0,z);R.yaw=yaw??Math.atan2(-x,-z);R.sub=inst?1:0;R.quiere=1;R.o.raiz.visible=true;cor.visible=true;cor.position.set(x,0,z);rP(RQ,inst?0:.6);if(!inst){J.son.hielo(1.3);J.son.piedra(1);J.sacude(.9);J.vibra([40,40,90]);T.set(x,.5,z);fx.rocas(T,26,'#8fd2de',9,.4);fx.polvo(T,20,7,1.8,'#cfeaf2',.6)}};
  C.baja=()=>{if(R&&R.quiere){R.quiere=0;J.son.hielo(.8);fx.polvo(T.copy(R.pos),14,5,1.4,'#cfeaf2',.5)}};
  C.quitaR=()=>{if(R){R.est='fuera';R.quiere=0;R.sub=0;R.o.raiz.visible=false}cor.visible=false;sueltaRed()};
  const sitioR=()=>{const h=H().pos,a=Math.PI+lim(angulo(Math.atan2(e.pos.x-h.x,e.pos.z-h.z)-Math.PI)*.7,-.95,.95)+entre(-.2,.2);return[Math.sin(a)*17.4,Math.cos(a)*17.4]};
  C.corta=(p,r)=>{if(Q.e!==4)return 0;const a=Q.p,b=R.mano,x=b.x-a.x,z=b.z-a.z,L=Math.hypot(x,z)||1,s=lim(((p.x-a.x)*x+(p.z-a.z)*z)/L,-1.2,6);if(Math.hypot(p.x-a.x-x/L*s,p.z-a.z-z/L*s)>r+.75)return 0;
    Q.cor++;sueltaRed();fx.chispas(p,40,'#8dffe0',9);fx.chispas(a,30,'#e0cf8a',7);fx.destello(T.set(a.x,.8,a.z),1.8,'#bffff0',.25);fx.onda(a,4,'#8dffe0',.5);J.son.escudo();J.son.zum(1);J.sacude(.6);J.pausa_golpe(.08);J.vibra(50);J.dice('Red cortada: '+Q.cor+' de 3');H().furia=Math.min(100,H().furia+12);rP(RG,.12);R.gr=1.2;R.gol=.8;Q.cd=5.5;J.tras(.25,()=>{if(Q.cor===1){vozT=0;di('q3',3)}});
    if(e&&vivo(e)&&e.est!=='remate'){e.pois+=34;if(Q.cor>=3){Q.cor=0;Q.cd=15;C.baja();J.dice('¡Rán se hunde!');vozT=0;di('q3',4);e.vida=Math.max(1,e.vida-110);aturde(e,1)}else if(e.pois>=100)aturde(e)}return 1};
  const tiraRed=()=>{const h=H();Q.e=1;Q.t=0;rK([[0,RQ],[.42,RT0,'out'],[.80,RT0],[.95,RT1,'in'],[1.6,RT1],[2.0,RJ]]);J.son.lanza();if(!C.avR){C.avR=1;vozT=0;C.red1&&C.red1()}};
  const pasoR=dt=>{if(!R)return;const h=H();R.sub=amor(R.sub,R.quiere?1:0,R.quiere?2.6:2.0,dt);if(R.est!=='fuera'&&!R.quiere&&R.sub<.04){C.quitaR();return}if(R.est==='fuera'){if(act&&C.fas===1&&(Q.cd-=dt)<0){const [x,z]=sitioR();C.sube(x,z);Q.cd=2.2}return}
    R.t+=dt;R.gr=(R.gr||0)-dt;const pe=C.cine?{x:R.pos.x*0,z:0}:h.pos;if(!C.fijo){const a=Math.atan2(h.pos.x-R.pos.x,h.pos.z-R.pos.z);R.yaw+=lim(angulo(a-R.yaw),-1.2*dt,1.2*dt)}
    const D=copia(R.k?cuadro(R.Q,R.k,R.t,RQ):R.nP||RQ),s=Math.sin(J.t*1.1);D.R[1]+=s*.03;D.L[1]-=s*.03;D.t[0]+=s*.02;D.t[1]+=Math.sin(J.t*.7)*.05;D.R[0]+=Math.sin(J.t*.8)*.03;if(Q.e===3||Q.e===4){D.R[0]+=Math.sin(J.t*19)*.008;D.t[1]+=Math.sin(J.t*2.6)*.10}
    const k=R.mz>0?suave(lim(R.t/R.mz,0,1)):1;for(const n in D)R.P[n]=D[n].map((v,i)=>mez((R.prev[n]||D[n])[i]??v,v,k));
    R.alto=mez(AR-8.5,AR,suave(R.sub))+Math.sin(J.t*1.3)*.10;cor.scale.setScalar(.6+.4*R.sub);cor.position.y=-1.2*(1-R.sub);R.o.raiz.visible=R.sub>.02;A.anima(R,dt);if(R.sub<.9&&R.quiere&&Math.random()<dt*30)fx.polvo(T.set(R.pos.x+entre(-2,2),.2,R.pos.z+entre(-2,2)),2,3,1,'#cfeaf2',.5);
    if(R.gr<0&&R.gr>-.1&&!Q.e){rP(RQ,.5);R.gr=-1}
    if(!Q.e){if(act&&C.fas===1&&R.quiere&&R.sub>.9&&h.vivo&&!J.quieto&&!A.enRemate()&&!h.presa&&(Q.cd-=dt)<0)tiraRed();return}
    Q.t+=dt;if(Q.e===1){if(Q.t>.30&&!Q.av){Q.av=1;Q.q.set(h.pos.x+h.v.x*.5,0,h.pos.z+h.v.z*.5);J.limite(Q.q,.5);fx.aviso(Q.q,1.6,1.15,true);const f=fx.destello(R.mano,3.4,'#ff4a2a',.45,.785);f.sigue=R.mano;J.son.alerta(1);J.aviso&&J.aviso(R.cab,1);J.ayuda(1);J.redVista&&J.redVista(0)}if(Q.t>=.92){Q.e=2;Q.av=0;Q.p0=R.mano.clone();Q.t=0;J.son.zum(1)}}
    else if(Q.e===2){const u=lim(Q.t/.53,0,1);T.copy(Q.p0).lerp(Q.q,u);T.y+=Math.sin(u*Math.PI)*2.2+.4*(1-u);X.subVectors(Q.q,Q.p0).normalize();Q.p.copy(T);red.visible=true;pintaN(T,.25+.75*suave(u*1.5),0,X);soga(T,R.mano,.1);
      if(u>=1){Q.p.copy(Q.q);Q.t=0;fx.polvo(Q.p,8,3,.7,'#cfeaf2',.4);J.son.piedra(.35);if(Math.hypot(h.pos.x-Q.q.x,h.pos.z-Q.q.z)<1.5){Q.pr.pos.copy(R.pos);Q.pr.yaw=Math.atan2(h.pos.x-R.pos.x,h.pos.z-R.pos.z);Q.pr.imp.set(0,0,0);if(h.agarrada(Q.pr)){Q.e=3;Q.tic=0;rP(RJ,.3);J.sacude(.6);J.vibra(70);J.redVista&&J.redVista(1);return}}Q.e=4;rP(RJ,.3);J.redVista&&J.redVista(2)}}
    else if(Q.e===3){Q.p.copy(h.pos);pintaN(h.pos,1,2);soga(T.set(h.pos.x,1.9,h.pos.z),R.mano,.12);X.subVectors(R.pos,h.pos).setY(0).normalize();h.pos.addScaledVector(X,.75*dt);J.limite(h.pos,.2);if(h.presa===Q.pr){if((Q.tic+=dt)>.62){Q.tic=0;h.aprieta(4)}}if(h.presa!==Q.pr){sueltaRed();fx.chispas(T.set(h.pos.x,1,h.pos.z),30,'#e0cf8a',7);J.son.escudo();rP(RG,.15);R.gr=.9;Q.cd=6.5*J.dif.pausa}}
    else if(Q.e===4){const g=.35+.35*Math.sin(J.t*7);pintaN(Q.p,1,1);soga(T.set(Q.p.x,.18,Q.p.z),R.mano,g);if(Q.t>6){sueltaRed();rP(RQ,.5);Q.cd=4.5*J.dif.pausa}}};

  // ================= Poseidón
  const aturde=(e,mudo)=>{e.pois=0;cambia(e,'aturdido',.12);J.son.desvio();fx.onda(e.pos,2.6,'#ffe08a',.4);mudo||J.dice('Aturdido')};C.aturde=aturde;
  const rinde=e=>{if(e.est==='rendida')return;e.vida=0;C.lz=null;act=false;J.quieto=true;H().inv=9;if(H().presa)H().suelta_();sueltaRed();if(H().va.hueso===e.h.pecho)H().llamar();cambia(e,'rendida',.45);J.son.carne(1);J.son.piedra(.7);J.lento(.25,.8);J.sacude(.8);fx.onda(e.pos,5,'#9fe6f2',.7);fx.polvo(e.pos,12,3,1);J.tras(1.7,()=>C.cae&&C.cae())};
  C.hiere=(e,d,p,o={},eco)=>{if(!vivo(e)||e.est==='remate'||J.quieto||e.est==='espera')return;const pe=o.peso||0;if(e.est==='aturdido')d*=1.5;e.vida-=d;if(C.fas===0&&e.vida<e.max*.5)e.vida=e.max*.5-1;e.gol=pe||o.lanza?.9:.6;
    fx.chispas(p,pe?24:12,'#bff6ff',pe?8:5.5,{gr:8});fx.chispas(p,6,'#ffd9a0',5);fx.destello(p,pe?1.3:.8,'#dffcff',.14,Math.random()*3);if(!eco){J.son.carne(pe);J.sacude(pe?.5:.2);J.pausa_golpe(pe?.09:.05);J.vibra(pe?35:14)}
    X.set(e.pos.x-H().pos.x,0,e.pos.z-H().pos.z).normalize();e.imp.copy(X).multiplyScalar(pe?4:o.lanza?2.6:1.2);if(e.vida<=0)return rinde(e);if(e.est==='aturdido')return;
    e.pois+=pe?17:o.lanza?11:5;if(e.pois>=100)return aturde(e);if(pe&&e.est!=='ataque'){cambia(e,'herido',.05);e.lar=.42}};
  C.finRemate=(e,cae)=>{if(C.fas===0&&e.vida<e.max*.5)e.vida=e.max*.5-1;if(e.vida<=0){rinde(e);return}cambia(e,'alza',.1);e.cae=cae;e.pois=0;e.cd=1.2;gap=.8};
  const empieza=(e,n)=>{e.at=AT[n];e.atN=n;e.dado=e.dado2=e.avi=0;cambia(e,'ataque',.14)};C.empieza=empieza;
  const escoge=(e,d)=>{const r=Math.random(),f=C.fas>0;e.n=(e.n||0)+1;if(e.n%5===3)return f&&r<.55?'oleada':'martillo';if(d>6.5)return r<.4?'lanza':r<.75?'tromba':f?'oleada':'estocada';if(d>3.2)return r<.5?'estocada':r<.78?'tromba':'lanza';return e.n%4===2?'giro':r<.72?'barre':'estocada'};
  const pega=(e,dx,dz,d)=>{const B=e.at,r=H().recibe(B.d,e.pos,B.tipo,B.f||6);if(r===2){e.pois+=42;e.imp.set(-dx/d*5,0,-dz/d*5);e.gol=.8;if(e.pois>=100)aturde(e);else{cambia(e,'herido',.06);e.lar=.85;e.cd=.5}}return r};
  C.mente=(e,dt)=>{const h=H().pos,dx=h.x-e.pos.x,dz=h.z-e.pos.z,d=Math.hypot(dx,dz)||.01,a=Math.atan2(dx,dz),v=J.dif.vel*(C.fas?1.05:1);let sx=0,sz=0;e.cd-=dt;e.pois=Math.max(0,(e.pois||0)-2.5*dt);
    if(e.est==='espera'){e.vel.set(0,0,0);return}
    if(e.est==='quieto'){e.yaw+=lim(angulo(a-e.yaw),-6*dt,6*dt);const li=act&&!J.quieto&&H().vivo&&!A.enRemate()&&!H().presa&&Q.e!==3&&Q.e!==2&&!C.lz;
      if(li&&e.cd<=0&&gap<=0&&Math.abs(angulo(a-e.yaw))<.5){const n=escoge(e,d);if(n==='barre'&&d>2.6){const s=3.6*v;sx=dx/d*s;sz=dz/d*s;e.n--}else empieza(e,n)}
      else if(act){const r=d-(e.cd<=.6&&gap<=.3?2.2:4.0),s=Math.abs(r)>.3?lim(r*1.6,-1.6,3.4):0;sx=(dx/d*s+dz/d*e.lado*.8)*v;sz=(dz/d*s-dx/d*e.lado*.8)*v;if(Math.random()<dt*.3)e.lado*=-1}}
    else if(e.est==='ataque'){const B=e.at,t=e.t*v,n=e.atN,sigue=n==='estocada'?.80:B.imp-.12;if(t<sigue)e.yaw+=lim(angulo(a-e.yaw),-6*dt,6*dt);
      if(!e.avi&&t>=B.luz){e.avi=1;const ro=B.tipo==='rojo',q=fx.destello(e.punta,ro?2.6:1.9,ro?'#ff4a2a':'#ffd45a',.42,ro?.785:0);q.sigue=e.punta;J.son.alerta(ro);J.ayuda(ro);J.aviso&&J.aviso(e.cab,ro)}
      if(n==='estocada'&&t>.82&&t<1.12){const s=(d>1.3||e.dado?13:4)*v;sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s;if(!e.dado&&d<B.rad&&Math.abs(angulo(a-e.yaw))<1.1){e.dado=1;pega(e,dx,dz,d)}}
      else if((n==='barre'||n==='cruz'||n==='martillo')&&t>B.imp-.26&&t<B.imp){const s=lim((d-1.6)/.2,0,n==='martillo'?10:7);sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s}else if(n==='giro'&&t>.7&&t<1.3){const s=lim((d-1.4)/.3,0,3.4);sx=dx/d*s;sz=dz/d*s}
      if(!e.dado&&t>=B.imp&&n!=='estocada'){e.dado=1;suelta(e,n,B,dx,dz,d,a)}
      if(e.est==='ataque'&&B.imp2&&!e.dado2&&t>=B.imp2){e.dado2=1;J.son.zum(1);if(d<B.rad)pega(e,dx,dz,d)}
      if(e.est==='ataque'&&B.sig&&t>=1.0&&d<3.4&&(e.n%2||C.fas)){empieza(e,B.sig);e.cd=0}
      else if(e.est==='ataque'&&t>=B.T&&!C.lz){e.cd=B.cd*Math.max(.8,J.dif.pausa)*(C.fas?.95:.8)*entre(.7,1.15);cambia(e,'quieto',.25)}}
    else if(e.est==='herido'){if(e.t>e.lar)cambia(e,'quieto',.2)}
    else if(e.est==='aturdido'){if(e.t>3.6){cambia(e,'quieto',.3);e.cd=.4}}
    else if(e.est==='alza'){if(e.t>1.15){e.cd=.6;cambia(e,'quieto',.3)}}
    if(e.qT>0&&vivo(e)&&e.est!=='remate'){e.qT-=dt;e.vida-=11*(J.pod&&J.pod.brasa?1.8:1)*dt;if(C.fas===0&&e.vida<e.max*.5)e.vida=e.max*.5-1;if(Math.random()<dt*22)fx.brasa(e.pecho,'#ff8a2a',1.1);if(e.vida<=0)rinde(e)}
    if(e.est==='remate'){e.vel.set(0,0,0);return}
    if(e.est==='ataque'&&(sx||sz))e.vel.set(sx,0,sz);else{e.vel.x=amor(e.vel.x,sx,8,dt);e.vel.z=amor(e.vel.z,sz,8,dt)}e.imp.multiplyScalar(Math.exp(-6*dt));e.pos.x+=(e.vel.x+e.imp.x)*dt;e.pos.z+=(e.vel.z+e.imp.z)*dt;J.limite(e.pos,.3)};
  // cerca de Yrsa y sin tapar toda la salida
  const hoyo=(x,z,r)=>{T.set(x,0,z);J.limite(T,1.0);if(J.bos.HO.filter(q=>q.on).length<(C.fas?4:3)){J.bos.abre(T.x,T.z,r,J.dif.pausa<.8?16:12);J.hoyoVisto&&J.hoyoVisto()}};
  function suelta(e,n,B,dx,dz,d,a){const h=H(),f=C.fas;
    if(n==='tromba'){J.son.piedra(.8);J.sacude(.4);fx.onda(e.pos,3,'#9fe6f2',.4);for(let i=0;i<(f?6:5);i++){const g=entre(0,6.28),r=i?entre(1.7,4):0;T.set(h.pos.x+Math.sin(g)*r+h.v.x*(i?0:.4),0,h.pos.z+Math.cos(g)*r+h.v.z*(i?0:.4));J.limite(T,.4);C.tromba(T,.95+i*.13,B.d)}}
    else if(n==='oleada'){T.set(e.pos.x+Math.sin(e.yaw)*1.2,0,e.pos.z+Math.cos(e.yaw)*1.2);C.ola(T,e.yaw,6.4,17,B.d,9.5);J.son.trueno&&J.son.lejano()}
    else if(n==='martillo'){const p=V(e.pos.x+Math.sin(e.yaw)*1.9,0,e.pos.z+Math.cos(e.yaw)*1.9);fx.polvo(p,12,4,1.2);fx.onda(p,3.4,'#a5dcf5',.4);J.son.piedra(1);J.sacude(.8);if(Math.hypot(h.pos.x-p.x,h.pos.z-p.z)<2.1)h.recibe(B.d,e.pos,'rojo',B.f);J.tras(.22,()=>act&&hoyo(p.x+Math.sin(e.yaw)*.6,p.z+Math.cos(e.yaw)*.6,entre(1.5,1.9)))}
    else if(n==='lanza'){J.son.lanza();const p=e.mano.clone();U.set(h.pos.x+h.v.x*.14-p.x,1.1-p.y,h.pos.z+h.v.z*.14-p.z).normalize();C.lz={p,v:U.clone(),t:0,q:0,dev:0};e.fuera=1}
    else{J.son.zum(n==='giro'?1:0);const da=Math.abs(angulo(a-e.yaw));if(d<B.rad+.25&&(B.todo||da<1.15))pega(e,dx,dz,d)}}
  // el tridente vuela, se clava y vuelve a su mano
  const pasoL=dt=>{const z=C.lz;if(!z||!e)return;const w=e.o.arma,h=H();z.t+=dt;w.visible=true;
    if(z.q===0){z.p.addScaledVector(z.v,(z.dev?30:20)*J.dif.vel*dt);if((z.br=(z.br||0)+dt)>.02){z.br=0;fx.brasa(z.p,z.dev?'#ffd27a':'#8ff0e6',.3,1)}w.position.copy(z.p);w.quaternion.setFromUnitVectors(UP,z.v);
      if(z.dev){if(Math.hypot(z.p.x-e.pos.x,z.p.z-e.pos.z)<.7){C.hiere(e,85*J.dif.fuerza,z.p.clone(),{peso:.8},0);if(vivo(e)&&e.est!=='aturdido')aturde(e);z.q=2;z.t=.4;z.s=z.p.clone()}}
      else if(h.vivo&&Math.hypot(z.p.x-h.pos.x,z.p.z-h.pos.z)<.62){const r=h.recibe(AT.lanza.d,e.pos,'para',7);if(r===2){z.dev=1;z.t=0;z.v.subVectors(e.pecho,z.p).normalize();J.dice('¡De vuelta!')}else if(r){z.q=2;z.t=0;z.s=z.p.clone()}}
      if(z.q===0&&(z.p.y<.35||z.t>1.4||J.tope(z.p,2))){z.q=1;z.t=0;fx.polvo(z.p,6,2.4,.6);fx.rocas(z.p,6,'#8fd2de',4,.12);J.son.piedra(.5);J.sacude(.2)}}
    else if(z.q===1){if(z.t>.65){z.q=2;z.t=0;z.s=z.p.clone();J.son.zum(0)}}
    else{const k=suave(z.t/.42);w.position.copy(z.s).lerp(e.mano,k);w.rotateX(dt*18);if(k>=1){C.lz=null;e.fuera=0;fx.destello(e.mano,.8,'#bff6ff',.15)}}w.scale.setScalar(e.esc);w.updateMatrixWorld()};
  C.pose=e=>{const S=e.Q,vv=J.dif.vel*(C.fas?1.05:1),v=Math.hypot(e.vel.x,e.vel.z);let o;
    if(e.est==='espera'){o=copia(e.fija||GS);const s=Math.sin(J.t*1.6);o.t[0]+=s*.015;o.R[1]+=s*.006;o.L[1]+=s*.01}
    else if(e.est==='ataque'){const t=e.t*vv,B=e.at;if(B.k)o=copia(cuadro(S,B.k,t,GS));else{let i=0;const m=B.m;while(i<m.length-2&&t>=m[i+1][0])i++;const x=m[i],b=m[i+1];clip(S,B.clip,mez(x[1],b[1],lim((t-x[0])/(b[0]-x[0]),0,1))/30);S.dos=[B.dos||0];S.c=[-.05,0,0];o=S}}
    else if(e.est==='rendida'){o=copia(REN);o.t[0]+=Math.sin(J.t*2.2)*.03}
    else if(e.est==='herido'){clip(S,'golpeB',Math.min(e.t*(.6/e.lar)+.05,.8));S.dos=[0];S.c=[.1,0,.1];S.a=GS.a;S.b=GS.b;o=S}
    else if(e.est==='aturdido'){const s=Math.sin(e.t*4.5)*.08;o=copia(TAM);o.t[0]+=s;o.t[1]-=s;o.h[0]+=s*.4;o.a=[-.1,.1,.99]}
    else if(e.est==='alza'){clip(S,'muere',Math.max(.05,2.3*(1-suave(e.t/1.1))));const k=1-suave((e.t-.35)/.5);S.a=[mez(GS.a[0],-.95,k),mez(GS.a[1],.05,k),mez(GS.a[2],.3,k)];S.b=GS.b;S.dos=[0];S.c=[0,0,0];o=S}
    else{o=copia(GS);const s=Math.sin(J.t*1.8);o.h[1]+=s*.008;o.t[0]+=s*.018;o.R[1]+=s*.008;o.L[1]+=s*.008;
      if(v>.25){const n=v>3.4?'corre':v>2.1?'trota':'anda',l=V(e.vel.x,0,e.vel.z).applyAxisAngle(UP,-e.yaw),at=l.z<-.2?-1:1;e.fas=(e.fas+at*J.dt*v/(n==='anda'?1.7:n==='trota'?3.5:4.7)+1)%1;clip(S,n,e.fas*dur(n));const k=lim(v/1.1,0,1);for(const q of ['h','hr','fI','fD','kI','kD','yF'])o[q]=o[q].map((x,i)=>mez(x,S[q][i],k));o.h[1]-=.06;const g=lim(Math.atan2(l.x,Math.abs(l.z)+.001),-.9,.9)*at*k*lim(Math.abs(l.x)/v,0,1);o.hr[1]+=g*.6;o.t[1]-=g*.5+o.hr[1]*.4;o.yF=o.yF.map(x=>x+g*.6);o.kI[0]+=g*.5;o.kD[0]+=g*.5}}
    if(e.fuera&&e.est!=='rendida')o.dos=[0];return o};
  const ro=new THREE.Euler(),q1=new THREE.Quaternion();
  C.viste=(e,dt)=>{if(e.v===9)return;A.caza.rostro(e,dt);const h=e.h,w=e.o.arma,vi=J.t*(e.v===8?1.1:2.2)+e.v;
    if(e.v===7){w.visible=e.o.raiz.visible&&!e.sinArma;if(e.est==='rendida'){const k=suave((e.t-.1)/.4);w.position.lerp(T.set(e.pos.x-Math.cos(e.yaw)*.75,.06,e.pos.z+Math.sin(e.yaw)*.75),k*.3);w.quaternion.slerp(q1.setFromEuler(ro.set(Math.PI/2,0,-e.yaw)),k*.3)}else if(!e.fuera)e.punta.copy(e.mano).addScaledVector(U.set(0,1,0).applyQuaternion(w.quaternion),1.5*e.esc)}else e.punta.copy(e.mano);
    const g=e.pe||(e.pe=[0,0,0,0]),c=Math.cos(e.yaw),s=Math.sin(e.yaw),vx=e.vel.x*c-e.vel.z*s,vz=e.vel.x*s+e.vel.z*c,tx=lim(vz*.10+.07+.05*Math.sin(vi)*Math.sin(vi*.37),-.10,.85),tz=lim(-vx*.09+.05*Math.sin(vi*.8),-.5,.5);
    for(let k=dt;k>1e-6;k-=1/60){const d=Math.min(k,1/60);g[2]+=((tx-g[0])*70-g[2]*8)*d;g[3]+=((tz-g[1])*70-g[3]*8)*d;g[0]=lim(g[0]+g[2]*d,-.12,1);g[1]=lim(g[1]+g[3]*d,-.6,.6)}
    h.capa1.rotation.set(Math.max(0,g[0])*.45,0,g[1]*.35);h.capa2.rotation.set(g[0]*.45+g[2]*.02,0,g[1]*.4);h.capa3.rotation.set(g[0]*.35+g[2]*.03+.05*Math.sin(vi*2.3),0,g[1]*.4);const pc=e.P.c[0]+e.P.t[0]*.3;
    h.tr1.rotation.set(Math.max(0,g[0])*.30-Math.min(0,pc)*.3,0,g[1]*.3);h.tr2.rotation.set(g[0]*.35,0,g[1]*.4);h.tr3.rotation.set(g[0]*.35+g[2]*.03,0,g[1]*.4);h.ba1.rotation.set(-Math.max(0,pc)*.5+.03*Math.sin(vi*1.3),0,g[1]*.35);h.ba2.rotation.set(-Math.max(0,pc)*.3+.05*Math.sin(vi*1.3+1),0,g[1]*.4);for(const n of ['ba1','ba2'])h[n].updateMatrix(),h[n].matrixWorld.multiplyMatrices(h[n].parent.matrixWorld,h[n].matrix);
    if(h.ho1){h.ho1.rotation.set(.16+.06*Math.sin(vi),0,.07*Math.sin(vi*.7));h.ho2.rotation.set(.10+.09*Math.sin(vi+1),0,.11*Math.sin(vi*.7+1));h.ho3.rotation.set(.05+.12*Math.sin(vi+2),0,.15*Math.sin(vi*.7+2));for(const n of ['ho1','ho2','ho3'])h[n].updateMatrix(),h[n].matrixWorld.multiplyMatrices(h[n].parent.matrixWorld,h[n].matrix)}};

  C.entra=o=>{e=o;act=false;C.fas=0;C.ref=0;C.lz=null;C.avR=0;Q.cor=0;Q.cd=1.5;turno=0;gap=1;C.quitaR();Object.assign(e,{max:2700,vida:2700,sinArma:0,est:'espera',t:0,pois:0,alto:0,qT:0,gol:0,n:0,cd:1,fuera:0,esco:0,fija:null,luO:.55});e.vel.set(0,0,0);e.imp.set(0,0,0);e.pos.set(0,0,-4.5);e.yaw=0;e.P=copia(GS);e.prev=copia(GS);e.o.raiz.visible=e.o.arma.visible=true};
  C.pelea=()=>{act=true;if(e.est==='espera')cambia(e,'quieto',.3);e.cd=.9;gap=.6};
  C.fase2=()=>{C.fas=1;e.vida=Math.min(e.vida,e.max*.5);Q.cd=1.8;Q.cor=0;e.pois=0};
  C.limpia=()=>{act=false;C.fas=0;C.lz=null;C.cine=C.fijo=0;for(const j of JT){j.t=9;j.m.visible=false}for(const o of OL){o.on=0;o.m.visible=false}C.quitaR();if(e)e.fuera=0};
  C.calla=()=>{act=false};
  C.paso=dt=>{J.dt=dt;TA.value+=dt;gap-=dt;vozT-=dt;pasoJ(dt);pasoO(dt);pasoL(dt);pasoR(dt);
    if(act&&e){A.atur=lim(e.pois||0,0,100);
      if(C.fas===0&&e.vida<=e.max*.5&&!A.enRemate()&&e.est!=='remate'&&H().vivo&&!J.quieto){act=false;J.quieto=true;C.lz=null;e.fuera=0;C.media&&C.media()}
      if(C.fas===1&&!J.quieto&&H().vivo){const v=e.vida/e.max;if(C.ref===0&&v<.36){C.ref=1;A.refuerzo([1]);di('q2',6)}else if(C.ref===1&&v<.18){C.ref=2;A.refuerzo([0])}}
      if((C.vz=(C.vz||16)-dt)<0){C.vz=22;di('p2',6)}}
    // nadie más camina sobre un hoyo
    for(const q of todos)if(q.v<4&&vivo(q)&&q.est!=='sale'){const o=J.bos.enH(q.pos.x,q.pos.z,0);if(o){const x=q.pos.x-o.x,z=q.pos.z-o.z,m=Math.hypot(x,z)||.01;q.pos.x+=x/m*3*dt;q.pos.z+=z/m*3*dt}}};
  return C}
