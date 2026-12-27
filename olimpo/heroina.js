// Yrsa: movimiento, golpes, ancla que regresa, escudo y animación.
import * as THREE from 'three';
import {crearYrsa,crearAncla} from './modelos.js';
import {crearLunaAncla} from './luna.js';
import {V,ik,pon,mira,lim,mez,suave,amor,angulo,mezcla,copia,cuadro} from './huesos.js';
import {entre} from './forma.js';
import {clip,dur} from './movs.js';
const B={h:[0,-.06,0],hr:[.06,-.2,0],t:[.12,.1,0],c:[0,0,0],R:[-.36,1.0,.22],a:[-.3,.75,.45],b:[0,-.45,.8],L:[.24,1.18,.36],pI:[.5,-.5,-.7],pD:[-.6,-.35,-.7],fI:[.14,0,.2,0],fD:[-.16,0,-.18,0],dos:[0],kI:[.22,.05,1],kD:[-.22,.05,1],yF:[.16,-.16],gy:[0]};
const CLV={
  // clip: animación de base; m: [segundo del golpe, cuadro del clip], para acelerar el impacto y frenar la carga.
  g1:{T:.56,imp:.205,arr:.11,d:1,lado:-1,clip:'diag',m:[[0,2],[.13,9],[.205,12.5],[.28,15],[.56,23]]},
  g2:{T:.54,imp:.185,arr:.10,d:1,lado:1,clip:'hor',m:[[0,17],[.11,11.5],[.185,8.2],[.27,6],[.35,5],[.54,2]]},
  g4:{T:.76,imp:.20,imp2:.46,arr:.10,d:.85,lado:-1,clip:'giro',m:[[0,15],[.11,18.6],[.20,21.4],[.46,36.4],[.56,41],[.76,50]]},
  g3:{T:.98,imp:.44,arr:.16,d:2.9,peso:1,lado:0,dos:.9,clip:'salto',m:[[0,2],[.12,5],[.30,16],[.36,19.4],[.44,23.4],[.54,26],[.70,28],[.98,36]]},
  corre:{T:.76,imp:.33,arr:.04,d:1.9,peso:.6,lado:0,dos:.9,clip:'salto',m:[[0,5],[.10,9],[.22,17],[.27,19.6],[.33,23.4],[.43,26],[.76,34]]},
  p1:{T:.32,imp:.11,d:.5,pu:1,lado:1,clip:'puno',m:[[0,8],[.05,11],[.11,16],[.18,20],[.32,31]]},
  p2:{T:.36,imp:.13,d:.7,pu:1,lado:-1,clip:'patada',m:[[0,4],[.06,8],[.13,13.2],[.21,16],[.36,25]]},
  lanza:{T:.42,imp:.20,clip:'tira',m:[[0,6],[.13,17],[.165,19.6],[.20,22],[.30,25],[.42,31]],k:[[0,B],[.13,{h:[-.05,-.12,-.16],hr:[-.06,-.85,.05],t:[-.22,-.70,-.08],fI:[.15,.06,.30,-.2],fD:[-.20,0,-.34,0],R:[-.40,1.60,-.26],a:[0,.5,-1],b:[0,1,.5],L:[.2,1.4,.5]},'out'],[.20,{h:[0,-.12,.12],hr:[.12,.2,0],t:[.3,.3,0],R:[-.12,1.45,.62],a:[0,.5,1],b:[0,-1,.5],fI:[.14,0,.4,0],fD:[-.16,0,-.32,.5]},'in'],[.29,{h:[0,-.14,.12],hr:[.15,.3,0],t:[.35,.4,0],R:[.05,1.05,.52],a:[0,0,1],b:[0,-1,0],fI:[.14,0,.4,0],fD:[-.16,0,-.32,.5]}],[.42,B]]},
  tajo:{T:.62,imp:.24,arr:.12,d:1.9,peso:.6,lado:1,clip:'diag',m:[[0,17],[.14,14.4],[.24,12.3],[.32,9.5],[.40,7],[.62,3]]},
};
const ROL={h:[0,-.44,0],hr:[.75,0,0],t:[1.0,0,0],c:[.5,0,0],R:[-.32,.56,.14],a:[-1,.02,0],b:[0,.5,1],L:[.22,.52,.30],pI:[.8,-.3,-.3],pD:[-.8,-.3,-.3],fI:[.11,.10,.12,.2],fD:[-.11,.10,.04,.3]};
const ROL0={h:[0,-.30,.10],hr:[.55,0,0],t:[.80,0,0],c:[.35,0,0],R:[-.30,.50,.42],a:[-.9,.1,.3],b:[0,.5,1],L:[.20,.42,.50],pI:[.8,-.2,-.4],pD:[-.8,-.2,-.4],fI:[.12,.04,.22,0],fD:[-.12,.02,-.38,1.0]};
const ROL2={h:[0,-.36,.02],hr:[.40,.1,0],t:[.50,.1,0],c:[-.1,0,0],R:[-.42,.70,.20],a:[-.55,.25,.8],b:[0,-.8,.3],L:[.30,.80,.44],fI:[.14,0,.30,0],fD:[-.15,.02,-.34,1.0]};
const RUE=[[0,B],[.09,ROL0,'out'],[.19,ROL],[.36,ROL],[.47,ROL2],[.60,B]];
const ATR={h:[-.04,-.20,-.14],hr:[-.06,-.55,.05],t:[-.10,-.75,-.12],R:[-.56,1.22,-.24],a:[-.5,.75,-.45],b:[.4,.5,.6],L:[.26,1.22,.36],fI:[.16,0,.34,-.1],fD:[-.21,0,-.34,0]};
const GRI=[[0,B],[.13,{h:[0,-.24,0],hr:[.28,0,0],t:[.55,0,0],c:[.3,0,0],R:[-.34,.80,.34],a:[-.2,.4,.9],b:[0,-.9,.4],L:[.32,.82,.34],fI:[.20,0,.16,0],fD:[-.22,0,-.16,.1]},'out'],[.24,{h:[0,-.10,.02],hr:[-.10,0,0],t:[-.42,0,0],c:[-.34,0,0],R:[-.72,1.22,-.10],a:[-.75,.55,-.2],b:[0,-.4,.9],L:[.72,1.20,-.08],pI:[.5,-.5,-.7],fI:[.24,0,.18,0],fD:[-.26,0,-.16,.1]},'in'],[.48,{h:[0,-.12,.02],hr:[-.10,0,0],t:[-.46,0,0],c:[-.38,0,0],R:[-.74,1.24,-.12],a:[-.75,.55,-.2],b:[0,-.4,.9],L:[.74,1.22,-.10],pI:[.5,-.5,-.7],fI:[.24,0,.18,0],fD:[-.26,0,-.16,.1]}],[.62,B]];
// poses quietas para los remates
const ALTO={h:[0,.05,-.08],hr:[-.08,-.1,0],t:[-.4,-.1,0],R:[-.12,1.80,-.02],a:[0,.45,-1],b:[0,1,.45],dos:[1],fI:[.15,.06,.34,-.2],fD:[-.17,0,-.26,.1]},BAJO={h:[0,-.30,.20],hr:[.35,0,0],t:[.65,0,0],R:[-.08,.72,.74],a:[0,-.12,1],b:[0,-1,-.12],dos:[1],fI:[.17,0,.56,0],fD:[-.20,0,-.42,.7]};
const ESC={h:[0,-.13,-.03],hr:[.05,.12,0],t:[.12,.1,0],R:[-.42,1.02,.02],a:[-.45,.55,-.6],b:[0,.6,.6],L:[-.04,1.30,.40],pI:[.35,-1,.1],fI:[.15,0,.26,0],fD:[-.18,0,-.24,.1]};
const HER={h:[0,-.16,-.12],hr:[-.12,.25,0],t:[-.3,.2,0],c:[-.2,0,0],R:[-.5,1.05,-.05],a:[-.6,.2,-.7],b:[0,-.8,.3],L:[.42,1.15,.12],fI:[.16,0,.28,-.2],fD:[-.18,0,-.32,.2]};
const ROD={h:[0,-.44,-.05],hr:[.3,.1,0],t:[.5,.1,0],c:[-.1,0,0],R:[-.38,.72,.30],a:[-.3,-.05,1],b:[0,-1,0],L:[.30,.70,.42],fI:[.16,0,.30,0],fD:[-.16,.03,-.42,1.15]};
// golpe fuerte: se va hacia atrás, cae en una rodilla y se levanta empujándose
const HE2={h:[0,-.14,-.20],hr:[-.25,.35,.05],t:[-.45,.30,.08],c:[-.30,0,0],R:[-.62,1.20,-.05],a:[-.6,.4,-.6],b:[0,-.8,.3],L:[.52,1.32,.10],fI:[.17,.05,.32,-.3],fD:[-.19,0,-.34,.1]};
const CAI=[[0,B],[.10,HE2,'out'],[.27,ROD,'in'],[.34,{...ROD,h:[0,-.49,-.03],t:[.62,.1,0]}],[.52,ROD],[.68,{...ROD,h:[0,-.26,.04],hr:[.35,0,0],t:[.40,.05,0],fD:[-.16,.02,-.36,.6]}],[.85,B]];
const MUE={h:[0,-.50,.0],hr:[.55,.1,0],t:[.85,.1,0],c:[.5,0,0],R:[-.30,.22,.55],a:[-.3,.0,1],b:[0,-1,0],L:[.26,.32,.55],fI:[.16,0,.28,0],fD:[-.16,.03,-.44,1.15]};
const TIR1={h:[0,-.18,-.12],hr:[-.15,.1,0],t:[-.15,.1,0],R:[-.10,1.15,.55],a:[0,.05,1],b:[0,-1,0],L:[.12,1.10,.62],pI:[.7,-.6,-.2],fI:[.17,0,.42,-.15],fD:[-.18,0,-.25,0]};
const TIR2={...TIR1,h:[0,-.3,-.35],hr:[-.4,.1,0],t:[-.3,-.1,0],R:[-.12,1.0,.25],L:[.10,.98,.32],fI:[.17,0,.35,-.25],fD:[-.18,0,-.45,.1]};
const TRI={h:[0,.0,0],hr:[-.05,-.1,0],t:[-.18,-.1,0],c:[-.25,0,0],R:[-.30,1.88,.12],a:[-.05,1,.05],b:[0,0,1],L:[.38,1.0,.12],fI:[.14,0,.12,0],fD:[-.16,0,-.1,0]};
// sostiene el ancla de pie frente a ella, con los brazos abiertos a los lados
const FOR={...TRI,h:[0,-.03,0],hr:[0,.10,0],t:[.02,.16,0],c:[.06,-.10,0],R:[-.17,1.17,.44],a:[.04,1,.10],b:[1,0,.10],L:[-.13,.98,.43],pI:[.8,-.5,-.1],pD:[-.8,-.5,0]};
const REZ={...TRI,R:[-.24,1.05,.36],a:[0,-1,.06],b:[0,.06,1],t:[.12,0,0],L:[.18,1.06,.36],pI:[.7,-.5,-.4],c:[.2,0,0]};

const BO0=new THREE.Color('#ffdcb0'),BO1=new THREE.Color('#3ff0e4');
export function crearHeroina(J){
  const o=crearYrsa(),h=o.h,A=crearAncla(),anc=A.malla,LU=crearLunaAncla();anc.add(LU.malla);J.esc.add(o.raiz,anc);
  const H={o,anc,pos:o.raiz.position,yaw:Math.PI,v:V(),vida:100,max:100,furia:0,enFuria:0,est:'libre',t:0,mov:0,inv:0,combo:0,comboT:0,cola:null,escT:9,escudo:0,arma:'mano',vivo:1,cine:null,impulso:V(),cd:0};
  const P=copia(B),Pa={},prev=copia(B);let tz=0,crr=0,lx=0,lz=0;const vA=V(),rs=[0,0,0,0],rv=[0,0,0,0],mR=new THREE.Matrix4(),qR=new THREE.Quaternion();let fas=0,cap=0,capV=0,trz=0,trV=0,ult=B;
  const W=(x,y,z,s=V())=>s.set(x,y,z).applyMatrix4(o.raiz.matrixWorld);
  const Dw=(x,y,z,s=V())=>s.set(x,y,z).transformDirection(o.raiz.matrixWorld);
  const mano=V(),pun=V(),med=V(),qA=new THREE.Quaternion(),mB=new THREE.Matrix4(),vx=V(),vy=V(),vz=V(),T=V(),U=V();
  H.mano=mano;H.punta=pun;H.luna=LU;H.ancMat=A.mat;H.forja=null; // forja: [cuánto se ve la plata, calor] mientras dura la escena
  const va={e:'mano',v:V(),t:0,hueso:null,loc:new THREE.Matrix4(),giro:0,p0:V()};H.va=va;

  H.pon=(x,z,yaw)=>{H.pos.set(x,0,z);H.yaw=yaw;o.raiz.rotation.y=yaw};
  H.reinicia=()=>{H.presa=null;H.gesto=null;H.vida=H.max;H.furia=0;H.enFuria=0;H.vivo=1;H.est='libre';H.t=0;H.inv=1;H.cola=null;H.arma=va.e='mano';H.cine=null;H.combo=0;H.impulso.set(0,0,0);H.escudo=0;H.v.set(0,0,0);H.ang=0;H.guardia=1;H.lanzada=0;H.blo=0;H.cong=0};
  H.ang=0;H.guardia=1;H.lanzada=0;
  const cambia=(e,n=.07)=>{P.gy[0]=angulo(P.gy[0]);Object.assign(prev,copia(P));H.est=e;H.t=0;H.mez=n;H.hecho=0};
  const mirarA=p=>Math.atan2(p.x-H.pos.x,p.z-H.pos.z);
  H.mirarA=mirarA;

  // ---- acciones
  // todo golpe pasa por aquí: el fuego de Talos deja ardiendo lo que toca
  const pega1=(d,p,o)=>{J.jefe.dana(d,p,o);if(H.enFuria>0){J.fx.destello(p,o.peso?3:2,'#5ff5ea',.22,Math.random()*3);J.fx.chispas(p,o.peso?30:16,'#4df0e0',9,{tam:1.4});J.fx.onda(p,o.peso?3.6:2,'#4df0e0',.35,1.2)}if(J.pod.fuego&&J.jefe.quema){J.jefe.quema(o.peso?3:o.lanza?2:1.2,p);J.fx.chispas(p,o.peso?18:7,'#ff8a1e',6)}
    if(J.pod.fragua&&o.lanza&&!o.vuelve&&!H.cine){const q=p.clone().setY(.1);J.fx.onda(q,4,'#ff8a2a',.5);J.fx.rocas(p,10,'#ffb04a',7,.12);J.fx.destello(p,2.4,'#ff9a3a',.25);J.son.piedra(.9);J.sacude(.6);J.jefe.ola_(q,3.6,48*mult())}};
  H.golpe=()=>{
    if(H.vivo&&J.jefe.tira&&J.jefe.tira())return;if(!H.vivo||H.cine)return;
    if(H.est==='preso'){H.forcejeo();return}
    if(J.jefe.listo){J.remate();return}
    if(H.est!=='herida'&&H.est!=='rodilla'&&J.jefe.rematable){const e=J.jefe.rematable(H.pos);if(e){J.jefe.ejecuta(e);return}}
    if(H.est==='ataque'||H.est==='esquiva'||H.est==='rueda'||H.est==='lanza'){if(H.cola!=='esquivar'){H.cola='golpe';H.colaT=.35}return}
    if(H.est==='herida'||H.est==='rodilla'||H.est==='grito')return;
    let n;
    if(H.arma!=='mano')n=H.combo%2?'p2':'p1';
    else if(H.regreso>0){n='tajo';H.regreso=0;H.combo=0}
    else if(H.salto||H.lanzada>.25){n='corre';H.combo=0}
    else n=['g1','g2','g4','g3'][H.combo%4];
    H.salto=0;
    H.at=CLV[n];H.atn=n;H.combo++;H.comboT=1.1;cambia('ataque',.08);
    const q=J.jefe.cerca(H.pos),d=q?Math.hypot(q.p.x-H.pos.x,q.p.z-H.pos.z)-q.r:99;
    if(q&&d<4.2){H.yawM=mirarA(q.p);H.av=lim(d-1.0,-.25,n==='corre'?3.4:2.6)}else{H.yawM=J.ent.m>.2?Math.atan2(J.ent.x,J.ent.z):mirarA(J.jefe.pos);H.av=.5}
    J.son.zum(H.at.peso?1:0);J.son.esfuerzo(H.at.peso?1:0);
  };
  H.lanzar=()=>{
    if(!H.vivo||H.cine)return;
    if(H.est==='preso'||H.est==='grito')return;if(H.arma==='mano'){if(H.est==='herida'||H.est==='rodilla')return;if(H.est==='ataque'&&H.t<H.at.imp){H.cola='lanzar';H.colaT=.4;return}
      H.at=CLV.lanza;cambia('lanza',.05);H.yawM=mirarA(J.jefe.blanco().p);J.son.zum(0)}
    else if(va.e==='clava'||va.e==='ida')H.llamar();
  };
  H.llamar=()=>{if(va.e==='vuelta')return;if(va.hueso||va.e==='clava'){J.fx.chispas(anc.position,10,'#7ff5ea',5);J.son.arranca()}va.e='vuelta';H.arma='aire';va.t=0;va.p0.copy(anc.position);va.hueso=null;va.dado=0};
  H.esquivar=()=>{
    if(!H.vivo||H.cine||H.est==='rodilla'||H.est==='rueda'||H.est==='grito')return;if(H.est==='preso'){H.forcejeo();return}
    // repetir el botón durante el paso lo convierte en rodada
    if(H.est==='esquiva'){if(H.t>.07){const e=J.ent;if(e.m>.2)H.dir.set(e.x/(e.m||1),0,e.z/(e.m||1)).normalize();cambia('rueda',.06);H.inv=.46;H.cd=.95;H.yaw=Math.atan2(H.dir.x,H.dir.z);J.son.esquiva();J.fx.polvo(H.pos,8,2,.6)}return}
    if(H.cd>0)return;
    // esquivar corta cualquier golpe, salvo justo cuando el arma va cayendo
    if((H.est==='ataque'||H.est==='lanza')&&H.t<H.at.imp&&H.t>H.at.imp-.09){H.cola='esquivar';H.colaT=.3;return}
    if(H.est==='herida'&&H.t<.18){H.cola='esquivar';H.colaT=.3;return}
    if(H.cong>0){H.cong-=.45;J.son.hielo(.4);J.fx.rocas(H.pos,5,'#a5dcf5',3,.09);J.sacude(.15);if(H.cong<=0)J.fx.chispas(H.pos,20,'#cfe9ff',5);return}
    const e=J.ent;let a;if(e.m>.2)a=Math.atan2(e.x,e.z);else a=mirarA(J.jefe.pos)+Math.PI;
    H.dir=V(Math.sin(a),0,Math.cos(a));cambia('esquiva',.05);H.inv=.38;H.cd=.52;J.son.esquiva();J.fx.polvo(H.pos,7,2,.55);
  };
  H.cubrir=on=>{if(on&&!H.escudo)H.escT=0;H.escudo=on?1:0};
  // furia: grita, la onda tira a quien esté cerca y el cuerpo entero arde en azul
  H.enfurecer=()=>{if(!H.vivo||H.cine||H.furia<100||H.enFuria>0||H.est==='preso')return;H.enFuria=9.8;H.vida=Math.min(H.max,H.vida+25);H.inv=Math.max(H.inv,1.2);H.fuT=.85;H.cola=null;H.escudo=0;cambia('grito',.10);H.gesto={fuerza:1,abre:1};J.son.furia();J.son.golpazo();J.sacude(1.1);J.vibra([40,30,120]);J.lento(.30,.75);
    const p=H.pos;for(const [r,c,v] of [[8,'#2fb8ae',.9],[4.6,'#4df0e0',.55]])J.fx.onda(p,r,c,v,.8);J.fx.grieta(p,2.6,.3);J.fx.destello(W(0,1.2,0),2.2,'#4fe0d6',.35);J.fx.chispas(W(0,1.2,0),70,'#4df0e0',10,{gr:-2,tam:1.5});J.fx.polvo(p,16,6,1.4,'#a8e4ea',.5);J.fx.rocas(p,8,'#8f9aa0',5,.12);J.habla('y7')||J.dice('Furia sin dios');J.tras(.12,()=>J.jefe.ola_(p,4.4,34*J.dif.fuerza))};

  H.quemada=d=>{if(!H.vivo||H.cine||H.inv>0||H.est==='grito'||H.est==='rueda'||H.est==='esquiva')return;H.vida-=d*J.dif.dano;J.rojo(.25);J.son.dolor(0);J.sacude(.2);J.vibra(25);J.fx.chispas(H.pos,8,'#ff8a2a',4);if(H.vida<=0)muere()};
  // ---- la agarran: hay que pegar rápido para soltarse
  H.agarrada=e=>{if(!H.vivo||H.cine||H.inv>0||H.est==='grito')return false;H.presa=e;H.fz=0;H.cola=null;H.escudo=0;H.impulso.set(0,0,0);cambia('preso',.10);H.yaw=e.yaw+Math.PI;J.son.dolor(0);J.rojo(.4);return true};
  H.forcejeo=()=>{if(!H.presa)return;H.fz++;J.sacude(.22);J.vibra(18);J.fx.chispas(W(0,1.25,.25),6,'#ffd9a0',4);if(H.fz%2)J.son.esfuerzo(1);if(H.fz>=5){const e=H.presa;H.suelta_();H.inv=.6;J.fx.onda(H.pos,2.6,'#ffe6a8',.35);J.fx.destello(W(0,1.2,.4),1.6,'#ffe08a',.2);J.son.carne(.6);J.sacude(.6);e.imp.set(Math.sin(H.yaw)*5,0,Math.cos(H.yaw)*5);H.furia=H.enFuria>0?H.furia:Math.min(100,H.furia+8)}};
  // el hielo de Skadi le agarra los pies: puede cubrirse y pegar, pero no moverse; esquivar varias veces lo quiebra
  H.congela=s=>{H.cong=s;H.lanzada=0;J.dice('Pies congelados');J.son.hielo(1);J.vibra(60)};
  H.suelta_=()=>{H.presa=null;if(H.est==='preso')cambia('libre',.15)};
  H.aprieta=d=>{H.vida-=d*J.dif.dano;H.apT=(H.apT||0)+1;J.rojo(.3);J.son.dolor(0);J.sacude(.3);J.vibra(40);if(H.vida<=0){H.presa=null;muere();return}if(H.t>2.3){const e=H.presa;H.suelta_();H.inv=0;H.recibe(6,e.pos,'rojo',7)}};
  // ---- recibir daño. tipo: 'para' se puede desviar, 'rojo' no se bloquea, 'suelo' se bloquea o esquiva
  H.recibe=(d,de,tipo,fuerza=5)=>{
    if(!H.vivo||H.cine||H.inv>0||H.est==='preso')return 0;
    d*=J.cap===2&&J.jefe===J.ahog&&J.ahog.caza.activa?J.dif.dano*(J.dif.dano>1?.76:.84):J.dif.dano;const dir=V(H.pos.x-de.x,0,H.pos.z-de.z);dir.lengthSq()<.01&&dir.set(0,0,1);dir.normalize();
    const cubre=H.escudo&&H.est==='libre';
    if(cubre&&tipo!=='rojo'){
      H.yaw=mirarA(de);
      if(H.escT<.24&&tipo==='para'){H.inv=.5;W(0,1.3,.5,T);J.fx.destello(T,2.4,'#ffe08a',.4,.5);J.fx.chispas(T,46,'#ffd27a',11);J.fx.onda(H.pos,4,'#ffe6a8',.4);J.son.desvio();J.lento(.12,.42);J.sacude(.55);J.vibra([25,30,60]);H.furia=Math.min(100,H.furia+16);H.blo=.46;H.bloT=2;J.dice('Desvío');H.impulso.copy(dir).multiplyScalar(3);return 2}
      d*=.25;H.impulso.copy(dir).multiplyScalar(fuerza);W(0,1.3,.5,T);J.fx.chispas(T,16,'#ffb648',6);J.son.escudo();H.blo=.46;H.bloT=1;J.sacude(.3);J.vibra(25);H.vida-=d;H.inv=.35;if(H.vida<=0)muere();return 1}
    H.vida-=d;H.inv=.75;H.yaw=mirarA(de);H.impulso.copy(dir).multiplyScalar(fuerza*1.5);cambia(d>17?'rodilla':'herida',.05);H.cola=null;H.combo=0;
    J.son.herida();if(H.vida>0)J.son.dolor(d>17);J.sacude(d>17?.9:.5);J.rojo(d/30);J.vibra(d>17?90:45);J.pausa_golpe(.07);W(0,1.2,0,T);J.fx.chispas(T,14,'#ff6a4a',5);
    if(H.vida<=0)muere();return 3};
  const muere=()=>{H.vida=0;H.vivo=0;cambia('muerta',.15);J.muerte()};

  // ---- vuelo del ancla
  const pega=(p,f)=>{const g=J.jefe.golpeado(p,f);return g};
  function suelta(){
    const b=J.jefe.blanco();va.e='ida';H.arma='aire';va.t=0;va.reb=0;va.bl=b;anc.position.copy(mano);va.v.subVectors(b.p,mano).normalize().multiplyScalar(36);J.son.lanza();
  }
  function vuelo(dt){
    if(J.pod.luna&&va.e!=='clava'&&va.e!=='mano'&&(va.lu=(va.lu||0)+dt)>.012){va.lu=0;J.fx.brasa(anc.position,'#bcd8ff',.6,.6)}
    if(va.e==='ida'){va.t+=dt;const b=va.bl;T.subVectors(b.vivo?b.vivo():b.p,anc.position);const d=T.length(),s=36*dt;
      T.normalize();va.v.copy(T).multiplyScalar(36);anc.position.addScaledVector(T,Math.min(s,d));
      vz.copy(T);vx.set(0,1,0).cross(vz).normalize();va.giro+=dt*24;vy.crossVectors(vz,vx);mB.makeBasis(vx,vy,vz);qA.setFromRotationMatrix(mB);anc.quaternion.copy(qA).multiply(new THREE.Quaternion().setFromAxisAngle(vx.set(1,0,0),va.giro));
      if(d<=s+.05){const pe=b.p2?b.p2():b.p;clava(b);const nb=J.pod.luna&&!b.cine&&b.n&&!va.reb&&J.jefe.rebote?J.jefe.rebote(b):null;
        if(nb){pega1(26*mult()*(b.crit||1),anc.position,{lanza:1,blanco:b,aturde:b.aturde||6});va.reb=1;va.bl=nb;va.t=0;va.e='ida';va.hueso=null;H.arma='aire';J.fx.onda(anc.position,2.6,'#cfe2ff',.35);J.fx.destello(anc.position,1.8,'#dcecff',.25);J.son.lanza();return}
        if(!b.cine){if(b.n)pega1(26*mult()*(b.crit||1)*(J.pod.luna&&!va.reb?1.3:1),anc.position,{lanza:1,blanco:b,aturde:b.aturde||6});else{J.fx.polvo(anc.position,6,2,.6);J.son.piedra(.5)}}else b.cine()}
      else if(va.t>2.5)H.llamar()}
    else if(va.e==='clava'){va.t+=dt;if(J.pod.hilo&&va.t>.42&&!H.cine&&H.vivo&&!H.pose){H.llamar();return}if(va.hueso){mB.multiplyMatrices(va.hueso.matrixWorld,va.loc);mB.decompose(anc.position,anc.quaternion,anc.scale)}}
    else if(va.e==='vuelta'){va.t+=dt;const D=va.p0.distanceTo(mano),dur=lim(D/30,.22,.55),k=lim(va.t/dur,0,1),e=k*k*(1.6-.6*k);
      T.copy(va.p0).lerp(mano,e);const c=Math.sin(e*Math.PI)*Math.min(2.4,D*.18);Dw(-1,.35,0,U);T.addScaledVector(U,c);va.v.subVectors(T,anc.position);anc.position.copy(T);
      va.giro+=dt*26;if(va.v.lengthSq()>1e-5){vz.copy(va.v).normalize();vx.set(0,1,0).cross(vz).normalize();vy.crossVectors(vz,vx);mB.makeBasis(vx,vy,vz);qA.setFromRotationMatrix(mB);anc.quaternion.copy(qA).multiply(new THREE.Quaternion().setFromAxisAngle(vx.set(1,0,0),-va.giro))}
      if(!va.dado&&!H.cine){const g=J.jefe.toca(anc.position,.7);if(g&&k>.12){va.dado=1;const hi=J.pod.hilo;pega1((hi?40:12)*mult(),anc.position,{lanza:1,vuelve:1,aturde:hi?10:4});if(hi){J.fx.chispas(anc.position,26,'#7ff5ea',9);H.furia=H.enFuria>0?H.furia:Math.min(100,H.furia+6)}}}
      if(k>=1){va.e='mano';H.arma='mano';H.regreso=.55;H.atrapa=.40;J.son.atrapa();J.sacude(.22);J.vibra(18);J.fx.chispas(mano,12,'#7ff5ea',4);J.fx.destello(mano,.9,'#7ff5ea',.22);if(H.cola==='golpe'&&H.est==='libre'){H.cola=null;H.golpe()}}}
  }
  function clava(b){va.e='clava';va.t=0;H.arma='lejos';va.hueso=b.hueso||null;
    vz.copy(va.v).normalize();vx.set(0,1,0).cross(vz).normalize();vy.crossVectors(vz,vx);
    // la uña delantera queda hundida y el mango cuelga hacia afuera
    mB.makeBasis(vx,vy.clone().multiplyScalar(.9).addScaledVector(vz,-.25).normalize(),vz.clone().multiplyScalar(.9).addScaledVector(vy,.25).normalize());anc.quaternion.setFromRotationMatrix(mB);
    T.set(0,.42,.42).applyQuaternion(anc.quaternion);anc.position.copy(b.vivo?b.vivo():b.p).sub(T);anc.updateMatrixWorld();
    if(va.hueso)va.loc.copy(va.hueso.matrixWorld).invert().multiply(anc.matrixWorld)}
  H.clava=clava;H.suelta=suelta;
  const mult=()=>(H.enFuria>0?1.7:1)*J.dif.fuerza;H.mult=mult;

  // ---- lógica
  H.paso=dt=>{
    H.t+=dt;H.inv-=dt;H.cd-=dt;H.escT+=dt;H.comboT-=dt;H.regreso-=dt;H.atrapa-=dt;if(H.comboT<0)H.combo=0;
    if(H.enFuria>0){H.enFuria-=dt;H.furia=Math.max(0,H.enFuria/9*100);if(Math.random()<dt*46)J.fx.brasa(W(entre(-.5,.5),entre(.1,1.7),entre(-.4,.4)),Math.random()<.25?'#e8fffd':'#4df0e0',1.6,2.4);if(H.enFuria<=0){J.fx.onda(H.pos,3,'#4df0e0',.5);J.son.esquiva()}}
    {const k=H.enFuria>0&&!(J.cine&&J.cine.activa)?Math.min(1,H.enFuria*1.2):0;H.fuV=amor(H.fuV||0,k,k?14:5,dt)}
    if(H.cola&&(H.colaT-=dt)<0)H.cola=null;
    const e=J.ent;let vx0=0,vz0=0,vel=0;
    if(H.cine){H.cine(dt)}
    else if(H.est==='libre'){
      if(H.cola){const c=H.cola;H.cola=null;H[c]();if(H.est!=='libre')return fin(dt)}
      // cerca del jefe camina en guardia sin darle la espalda; lejos corre y, si no para, se lanza a toda velocidad
      const dj=Math.hypot(J.jefe.pos.x-H.pos.x,J.jefe.pos.z-H.pos.z),aj=mirarA(J.jefe.pos),fr=e.m>.1?(e.x*Math.sin(aj)+e.z*Math.cos(aj))/Math.hypot(e.x,e.z):0;
      const lejosAt=J.jefe.at&&(J.jefe.atN==='rayo'||J.jefe.atN==='esq'); // del rayo y las estacas se huye corriendo
      H.guardia=!lejosAt&&dj<(H.guardia?7.4:6)&&fr>(H.guardia?-.6:-.35)?1:0;
      H.lanzada=!H.guardia&&!H.escudo&&e.m>.9?Math.min(1,H.lanzada+dt*(H.corrido>.5?2.5:0)):Math.max(0,H.lanzada-dt*5);H.corrido=e.m>.9&&!H.guardia?(H.corrido||0)+dt:0;
      const max=H.escudo?2.1:H.guardia?5.1:5.6+1.5*H.lanzada;vel=e.m*max;vx0=e.x*max;vz0=e.z*max;
      if(H.escudo||H.guardia||e.m<.1)H.yaw=giro(H.yaw,mirarA(J.jefe.pos),(H.escudo?14:H.guardia?9:6)*dt);else H.yaw=giro(H.yaw,Math.atan2(e.x,e.z),(11-3*H.lanzada)*dt);
    }else if(H.est==='ataque'||H.est==='lanza'){
      const a=H.at;H.yaw=giro(H.yaw,H.yawM,22*dt);
      if(H.est==='ataque'){const p0=a.arr||.02;if(H.t<a.imp&&H.t>p0){const s=H.av/(a.imp-p0);vx0=Math.sin(H.yawM)*s;vz0=Math.cos(H.yawM)*s}
        if(!H.hecho&&H.t>=a.imp){H.hecho=1;H.impacta(a)}
        if(a.imp2&&H.hecho===1&&H.t>=a.imp2){H.hecho=2;J.son.zum(0);H.impacta(a)}
        if(H.t>(a.imp2||a.imp)+.09&&H.cola){const c=H.cola;if(c==='golpe'?H.t>a.T*.62:1){H.cola=null;H.est='libre';H[c]();return fin(dt)}}
        if(H.t>(a.imp2||a.imp)+.2&&e.m>.4||H.t>a.imp+.1&&H.escudo){cambia('libre',.14)}
      }else if(!H.hecho&&H.t>=a.imp){H.hecho=1;suelta()}
      if(H.t>=a.T)cambia('libre',.1);
    }else if(H.est==='esquiva'){const k=H.t/.40,s=11.5*(1-k*.75);vx0=H.dir.x*s;vz0=H.dir.z*s;H.yaw=giro(H.yaw,mirarA(J.jefe.pos),6*dt);if(Math.random()<dt*40)J.fx.polvo(H.pos,1,.8,.4);
      if(H.t>.26&&H.cola==='golpe'){H.cola=null;H.est='libre';H.golpe();return fin(dt)}if(H.t>=.40)cambia('libre',.12)}
    else if(H.est==='rueda'){const s=9.6*(1-lim(H.t/.6,0,1)*.62);vx0=H.dir.x*s;vz0=H.dir.z*s;H.yaw=Math.atan2(H.dir.x,H.dir.z);H.ang=suave((H.t-.05)/.42)*6.2832;if(Math.random()<dt*45)J.fx.polvo(H.pos,1,1,.45);
      if(H.t>.46&&H.cola==='golpe'){H.cola=null;H.est='libre';H.ang=0;H.salto=1;H.golpe();return fin(dt)}if(H.t>=.60){H.ang=0;cambia('libre',.14)}}
    else if(H.est==='preso'){if(!H.presa)cambia('libre',.15)}
    else if(H.est==='grito'){if(H.t>.62){H.gesto=null;cambia('libre',.2)}}
    else if(H.est==='herida'){if(H.t>.38)cambia('libre',.14)}
    else if(H.est==='rodilla'){if(H.t>.85)cambia('libre',.2)}
    if(H.est!=='rueda')H.ang=0;
    if(H.est!=='libre')H.lanzada=Math.max(0,H.lanzada-dt*3);
    H.impulso.multiplyScalar(Math.exp(-5.5*dt));
    {const q=(H.est==='libre'?(e.m>.1?14:10):60)*(J.resbala&&(H.est==='libre'||H.est==='esquiva'||H.est==='rueda')?H.est==='libre'?.24:.5:1);if(H.cong>0){H.cong-=dt;vx0=vz0=0;H.v.x*=.5;H.v.z*=.5;H.impulso.multiplyScalar(.6)}H.v.x=amor(H.v.x,vx0,q,dt);H.v.z=amor(H.v.z,vz0,q,dt)}H.mov=Math.hypot(H.v.x,H.v.z);
    if(!H.cine){H.pos.x+=(H.v.x+H.impulso.x)*dt;H.pos.z+=(H.v.z+H.impulso.z)*dt;J.jefe.empuja(H.pos,.42);
      J.limite(H.pos)}
    fin(dt);
  };
  const giro=(a,b,m)=>a+lim(angulo(b-a),-m,m);
  H.impacta=a=>{
    const D=1.5,p=V(H.pos.x+Math.sin(H.yaw)*D,1,H.pos.z+Math.cos(H.yaw)*D);let algo=J.anforas(p,1.2);
    const g=J.jefe.alcance(p,a.pu?1.15:1.55);
    if(g||algo)J.patada(a.peso?1:a.pu?.35:.55,a.lado||0);
    if(g){const q=a.pu?p.clone().setY(1.25):med.clone();const c=g.p.clone().sub(q);const L=c.length();q.addScaledVector(c,Math.max(0,L-g.r)/(L||1));
      pega1((a.pu?11:21)*a.d*mult(),q,{peso:a.peso||0,aturde:a.pu?9:3.5*a.d,crit:g.crit});H.furia=H.enFuria>0?H.furia:Math.min(100,H.furia+(a.pu?2.2:2.6*a.d))}
    if(a.peso===1&&J.pod.marea){const c=H.pos.clone();J.fx.onda(c,6.2,'#4fd8e8',.6,1.3);J.fx.onda(c,4,'#d8fbff',.4);for(let i=0;i<16;i++){const g=i*.3927,q=V(c.x+Math.sin(g)*2,.2,c.z+Math.cos(g)*2);J.fx.polvo(q,2,3.5,.9,'#a8e4ea',.45);J.fx.chispas(q,4,'#a8f4ff',6)}J.son.hielo(.6);J.sacude(.6);J.jefe.ola_(c,4.6,42*mult())}
    if(!g&&a.peso===1){const q=V(H.pos.x+Math.sin(H.yaw)*1.55,0,H.pos.z+Math.cos(H.yaw)*1.55);J.fx.polvo(q,8,2,.6);J.fx.grieta(q,.9);J.son.piedra(.5);J.sacude(.3)}
  };

  // ---- animación
  function correr(dt,Q){
    const l=V(H.v.x,0,H.v.z).applyAxisAngle(vy.set(0,1,0),-H.yaw),v=H.mov,k=lim(v/5.5,0,1),kk=lim((v-5.5)/1.6,0,1);
    const dx=l.x/(v||1),dz=l.z/(v||1),lat=Math.abs(dx);crr=amor(crr,H.guardia||H.escudo?0:1,8,dt);
    const zan=mez(.20,.50+.07*kk,k)*(1-.32*lat);fas=(fas+dt*mez(v/(zan*4),v/mez(1.6,mez(4.75,3.95,kk),lim((v-1.2)/2.6,0,1)),crr))%1;
    const pie=(f,s)=>{f%=1;let u,y=0,g=0;if(f<.5){u=1-f*4;g=u>.75?-(u-.75)*1.0*k:u<-.2?(-u-.2)*.85:0}else{const w=(f-.5)*2;u=-1+2*suave(w);y=Math.sin(w*Math.PI)**.8*mez(.09,.30+.08*kk,k*k)*(1-.45*lat);g=mez(1.0,-.30,suave(w))*k}
      return [s*(.105+.03*lat)+dx*u*zan,y,dz*u*zan-.02+s*.10*lat,g*dz]};
    // c: pierna izquierda adelante; w: apoyo sobre la izquierda. La cadera cae en cada pisada y los hombros van al revés.
    const c=Math.cos(fas*6.283),w=Math.sin(fas*6.283),b=.5-.5*Math.cos(fas*12.566-.95),q=k*(1-.5*lat);
    Q.h=[w*.030*k,-.085-.035*k+b*.075*k,0];Q.hr=[.05+(.13+.10*kk)*k*dz,-c*.24*q,w*.055*k];Q.t=[.10+(.10+.10*kk)*k*dz-(b-.5)*.07*k,c*.46*q,-w*.05*k];Q.c=[0,0,0];
    Q.fI=pie(fas,1);Q.fD=pie(fas+.5,-1);
    const m=(g,r)=>g.map((x,i)=>mez(x,r[i],crr));
    // en guardia el ancla va lista al frente; corriendo cuelga baja y hacia atrás
    Q.R=m([-.38,1.0+.035*b,.20+c*.05*k],[-.44,.86+.05*b,-.02+c*.17*k]);Q.a=m([-.32,.74,.42],[-.30,.22,-.93]);Q.b=m([0,-.45,.8],[.1,.95,.25]);
    Q.L=m([.25,1.16+.03*b,.34-c*.05*k],[.31,1.02+.10*Math.max(0,-c)*k,.17-c*.30*k]);Q.pI=m([.5,-.5,-.7],[.5,-.35,-.9]);Q.pD=m([-.6,-.35,-.7],[-.55,-.1,-.9]);Q.dos=[0];Q.kI=[.22,.05,1];Q.kD=[-.22,.05,1];Q.yF=[.16,-.16];Q.gy=[0];
    // lejos manda la carrera grabada: caminar, trotar y correr mezclados por velocidad y en el mismo paso
    if(crr>.02){const t0=lim((v-1.2)/2.6,0,1),t1=lim((v-5.4)/1.6,0,1);clip(CA,t0<1?'anda':'trota',fas*dur(t0<1?'anda':'trota'));if(t0>0&&t0<1)mezcla(CA,CA,clip(CB,'trota',fas*dur('trota')),t0);if(t1>0)mezcla(CA,CA,clip(CB,'corre',fas*dur('corre')),t1);
      const ar=H.arma==='mano';if(ar){for(let i=0;i<3;i++)CA.R[i]=mez(Q.R[i],CA.R[i],.35);CA.a=Q.a;CA.b=Q.b;CA.pD=Q.pD}
      for(const n in CA)if(Q[n])for(let i=0;i<Q[n].length;i++)Q[n][i]=mez(Q[n][i],CA[n][i],crr)}
    { // de lado, la cadera y las rodillas giran hacia donde va y los hombros siguen al jefe
      const g=dx*(dz<-.3?-.6:1)*k*(1-crr),gi=g*.50;Q.hr[1]+=gi;Q.t[1]-=gi*.85;Q.kI[0]+=g*.65;Q.kD[0]+=g*.65;Q.yF[0]+=g*.50;Q.yF[1]+=g*.50;Q.hr[2]-=dx*.07*k*(1-crr);Q.t[0]+=(.5-b)*.05*k*(1-crr)}
    if(H.guardia&&!H.escudo){Q.t[1]+=.10;Q.hr[1]-=.16;Q.h[1]-=.05}
    if(H.arma!=='mano'){Q.R=m([-.30,1.18,.34],[-.31,1.02+.10*Math.max(0,c)*k,.17+c*.30*k])}
    if(tz!==(fas<.5?0:1)){tz=fas<.5?0:1;if(k>.4){J.son.paso();J.fx.polvo(H.pos,H.lanzada>.5?2:1,.6,H.lanzada>.5?.24:.16)}}
    return Q;
  }
  const Q={},CA={},CB={},CI={};
  // busca el cuadro del clip que toca en este instante del golpe
  const cuadroDe=(m,t)=>{let i=0;while(i<m.length-2&&t>=m[i+1][0])i++;const a=m[i],b=m[i+1];return mez(a[1],b[1],lim((t-a[0])/(b[0]-a[0]),0,1))};
  function pose(dt){
    let o2;const e=H.est;
    if(H.pose){o2=mezcla(Pa,B,typeof H.pose==='function'?H.pose(H.t):H.pose,1)}
    else if(e==='ataque'||e==='lanza'){if(H.at.clip){clip(CA,H.at.clip,cuadroDe(H.at.m,H.t)/30);CA.dos=[H.at.dos||0];CA.c=[0,0,0];CA.h[1]-=.05;CA.t[0]+=.06;o2=CA}else o2=cuadro(Pa,H.at.k,H.t,B)}
    else if(e==='esquiva'){ // mezcla de los cuatro pasos grabados según hacia dónde salta
      const l=V(H.dir.x,0,H.dir.z).applyAxisAngle(vy.set(0,1,0),-H.yaw),u=H.t/.40*dur('esqA'),fz=Math.abs(l.z)/(Math.abs(l.x)+Math.abs(l.z)||1);
      clip(CA,l.x>0?'esqI':'esqD',u);mezcla(CA,CA,clip(CB,l.z>0?'esqA':'esqR',u),fz);
      if(H.arma==='mano'){CA.a=[-.45,.80,-.25];CA.b=[0,.3,.9]}CA.dos=[0];CA.c=[0,0,0];o2=CA}
    else if(e==='rueda')o2=cuadro(Pa,RUE,H.t,B);
    else if(e==='herida'){clip(CA,'golpeB',.06+H.t*1.55);CA.a=B.a;CA.b=B.b;CA.dos=[0];CA.c=[-.15,0,0];o2=mezcla(Pa,HER,CA,.62)}
    else if(e==='rodilla')o2=cuadro(Pa,CAI,H.t,B);
    else if(e==='preso'){const s=Math.sin(H.t*31)*.03,q=Math.sin(H.t*10),k=Math.min(1,(H.fz||0)/5);o2={...HER,h:[q*.03,-.16-.03*q,-.10],hr:[-.10,q*.12,0],t:[-.16+.10*k,q*.22+s,s],c:[-.25,0,q*.1],R:[-.42,1.12+.06*q,.20],a:[-.55,.7,-.1],L:[.20,1.22+s,.34+.10*k]}}
    else if(e==='grito')o2=cuadro(Pa,GRI,H.t,B);
    else if(e==='muerta'){clip(CA,'muere',Math.min(H.t*1.15,2.36));const k=suave((H.t-.55)/.5);CA.a=[mez(-.3,-.95,k),mez(.75,.05,k),mez(.45,.3,k)];CA.b=[mez(0,.3,k),mez(-.45,0,k),mez(.8,.95,k)];if(k>.5)CA.R[1]=Math.max(.12,CA.R[1]);CA.dos=[0];CA.c=[0,0,0];o2=CA}
    else{
      if(H.mov>.35){correr(dt,Q);if(H.escudo){const t1=Q.t[1],bo=Q.h[1];for(const k of ['R','a','b','L','pI','t'])Q[k]=(ESC[k]||B[k]).slice();Q.t[1]+=t1*.5;Q.L[1]+=(bo+.09)*.5;Q.hr[0]=.05;Q.h[1]-=.06}}
      else{crr=amor(crr,0,6,dt);Object.assign(Q,copia(B));if(H.escudo)Object.assign(Q,copia(ESC));{clip(CI,'idle',J.t);clip(CB,'idle',0);const q=H.escudo?.6:1.5;for(const n of ['h','hr','t','R','L'])Q[n]=Q[n].map((x,i)=>x+(CI[n][i]-CB[n][i])*q)}const r=Math.sin(J.t*2.1)*.35,z=Math.sin(J.t*.83)*.6+Math.sin(J.t*.37)*.4;Q.h=[Q.h[0]+z*.028,Q.h[1]-.02+r*.010,Q.h[2]];Q.hr=[Q.hr[0],Q.hr[1]+z*.05,-z*.035];Q.t=[Q.t[0]+r*.026,Q.t[1]-z*.04,z*.04];Q.L=[Q.L[0],Q.L[1]+r*.01,Q.L[2]];Q.R=[Q.R[0],Q.R[1]+r*.012,Q.R[2]]}
      if(H.escudo&&H.escT<.20){const k=Math.sin(H.escT/.20*Math.PI);Q.L=[Q.L[0],Q.L[1]+.04*k,Q.L[2]+.11*k];Q.t[0]+=.10*k;Q.h[2]+=.05*k}
      // el escudo recibe: cede con todo el cuerpo y se recupera; al desviar, abre el brazo y aparta el golpe
      if(H.blo>0){H.blo-=dt;const u=1-H.blo/.46,q=(u<.16?1-(1-u/.16)**2:1-suave((u-.16)/.84)),d=H.bloT===2;const s=(n,v)=>{Q[n]=Q[n].map((x,i)=>x+(v[i]||0)*q)};
        if(d){s('L',[.42,.16,.02]);s('t',[-.10,.62,0]);s('hr',[0,.22,0]);s('h',[.03,-.03,.10])}else{s('L',[0,-.02,-.13]);s('t',[.20,-.16,.05]);s('hr',[-.10,-.10,0]);s('h',[0,-.13,-.17]);if(H.mov<1.2){s('fD',[0,0,-.14,.25])}}}
      o2=Q}
    if(va.e==='vuelta'&&(e==='libre')){o2={...o2,R:[-.30,1.46,.56],pD:[-.8,-.6,-.2]}}
    // al atraparla, el peso del ancla le lleva el brazo y el hombro hacia atrás
    if(H.atrapa>0&&e==='libre'){const u=1-H.atrapa/.40,k=u<.28?1-(1-u/.28)**3:1-suave((u-.28)/.72),q={};for(const n in ATR)if(H.mov<1||n[0]!=='f'&&n!=='h')q[n]=ATR[n];o2=mezcla({},o2,{...o2,...q},k)}
    const k=H.mez>0?suave(H.t/H.mez):1;
    if(k<1)mezcla(P,copia(prev),o2,k);else{ // en movimiento libre se suaviza un poco más
      if(e==='libre'&&!H.pose){const s=1-Math.exp(-22*dt);for(const n in o2){const a=P[n],w=o2[n];for(let i=0;i<w.length;i++)a[i]+=(w[i]-a[i])*(n[0]==='f'&&n!=='furia'?1-Math.exp(-40*dt):s)}}
      else mezcla(P,o2,o2,1)}
  }
  function fin(dt){
    pose(dt);aplica(dt);
    if(H.arma==='mano'){anc.position.copy(mano);anc.quaternion.copy(qA)}else vuelo(dt);
    {const q=H.forja;LU.malla.visible=q?q[0]>.01:!!J.pod.luna;if(LU.malla.visible){LU.pon(q?q[0]:1,q?q[1]:0);LU.cuerda.visible=!q||q[2]>0;LU.cuerda.material.uniforms.a.value=q?q[2]:.55+.25*Math.sin(J.t*3)+(H.arma==='aire'?1:0);LU.cuerda.material.uniforms.t.value=J.t}}
    anc.updateMatrixWorld();pun.set(0,.74,0).applyMatrix4(anc.matrixWorld);med.set(0,.5,.3).applyMatrix4(anc.matrixWorld);
    T.set(0,.15,0).applyMatrix4(anc.matrixWorld);
    const on=H.est==='ataque'&&!H.at.pu&&H.t<H.at.imp+.1&&H.t>.04||H.arma==='aire';
    J.fx.estela(T,pun,on,H.enFuria>0?'#4dfff0':J.pod.fuego?'#ff9a3a':H.at&&H.at.peso?'#ffe2a0':'#9fdcff',H.enFuria>0?1.9:1);
    if(J.pod.fuego&&Math.random()<dt*(on?70:16)){U.copy(T).lerp(pun,Math.random());J.fx.brasa(U,'#ff8a2a',1.2)}
    caraP(dt);
    A.mat.userData.u.uLuz.value=H.arma==='aire'?3.4:H.enFuria>0?6+Math.sin(J.t*14)*1.6:1.1;
    {const k=H.fuV||0,q=o.mat.userData.u;J.fx.furia(H.pos,k,J.tr);q.uFb.value=.22+k*(1.1+.25*Math.sin(J.tr*13));q.uBor.value.copy(BO0).lerp(BO1,Math.min(1,k*1.4))}
  }
  H.fin=fin;
  // ---- cara: parpadeo, esfuerzo, dolor y la boca cuando habla o grita
  const car=[0,0,0,0];let par=2,parT=9;H.gesto=null;
  function caraP(dt){
    const e=H.est,g=H.gesto||{};let oj=g.ojos||0,ab=g.abre||0,fu=g.fuerza||0,dl=g.dolor||0;
    if(!H.vivo){dl=H.t<1.1?1:.25;ab=H.t<1.1?.5:.18;oj=H.t<.9?.2:1}
    else if(e==='herida'||e==='rodilla'){const k=1-lim((H.t-.25)/(e==='rodilla'?.8:.4),0,1);dl=k;ab=.35*k}
    else if(e==='ataque'||e==='lanza'){const a=H.at,k=lim((H.t+.05)/a.imp,0,1)*(1-lim((H.t-(a.imp2||a.imp)-.1)/.3,0,1));fu=Math.max(fu,(a.peso?1:.75)*k);if(a.peso)ab=Math.max(ab,.7*k*k)}
    else if(e==='preso'){fu=1;ab=.3+.2*Math.sin(J.t*8)}
    else if(e==='esquiva'||e==='rueda')fu=Math.max(fu,.45);
    else if(!H.cine){if(H.escudo)fu=Math.max(fu,H.blo>0?1:.4);else if(H.guardia)fu=Math.max(fu,.22);if(H.vida<30){dl=Math.max(dl,.3);ab=Math.max(ab,.10+.08*Math.sin(J.t*6))}else if(H.lanzada>.4)ab=Math.max(ab,.08+.06*Math.sin(J.t*9))}
    if(H.enFuria>0)fu=Math.max(fu,.7);
    const b=J.boca('y');if(b>.05){ab=Math.max(ab,b*.75);dl*=.7}
    if((par-=dt)<0){par=1.6+Math.random()*3.4;parT=0;if(Math.random()<.18)par=.22}parT+=dt;const pk=parT<.17?Math.sin(parT/.17*Math.PI)**.7:0;oj=Math.max(oj,pk);
    const w=[oj,ab,fu*(1-dl*.6),dl],q=[pk>0?60:14,b>.05?30:16,14,16];
    for(let i=0;i<4;i++){car[i]=amor(car[i],w[i],q[i],dt);for(const m of o.cara)m.morphTargetInfluences[i]=i===0&&car[2]+car[3]>.1?Math.max(0,car[0]-(car[2]*.3+car[3]*.45)*car[0]):car[i]}
  }
  function aplica(dt){
    const r=o.raiz;r.rotation.y=H.yaw;r.updateMatrixWorld=THREE.Object3D.prototype.updateMatrixWorld;r.matrixAutoUpdate=false;r.updateMatrix();
    if(H.ang){mR.makeRotationX(H.ang);mR.setPosition(0,.50-.50*Math.cos(H.ang),-.50*Math.sin(H.ang));r.matrix.multiply(mR)}
    r.matrixWorld.copy(r.matrix);r.matrixWorldNeedsUpdate=true;qR.setFromRotationMatrix(r.matrixWorld);
    // el cuerpo se inclina hacia donde acelera
    if(dt>1e-4){U.subVectors(H.v,vA).divideScalar(dt).applyAxisAngle(vy.set(0,1,0),-H.yaw);const li=H.est==='libre'&&!H.cine?1:0;lx=amor(lx,li*lim(U.z*.0085,-.30,.24),9,dt);lz=amor(lz,li*lim(-U.x*.0085,-.24,.24),9,dt)}vA.copy(H.v);
    // el torso llega un poco tarde y se pasa: así se siente el peso
    {const ob=[P.t[0],P.t[1],P.t[2],P.hr[1]];let q=dt;while(q>1e-6){const d=Math.min(q,1/120);q-=d;for(let i=0;i<4;i++){rv[i]+=((ob[i]-rs[i])*(i===3?1500:850)-rv[i]*(i===3?52:33))*d;rs[i]+=rv[i]*d}}}
    const c=h.cad;c.position.set(P.h[0],c.bind.y+P.h[1]-Math.abs(lx)*.12,P.h[2]-lx*.10);c.rotation.set(P.hr[0]+lx*.55,rs[3],P.hr[2]+lz*.6);if(P.gy[0])c.quaternion.premultiply(qA.setFromAxisAngle(vy.set(0,1,0),P.gy[0]));pon(c);
    h.lomo.rotation.set(rs[0]*.45+lx*.2,rs[1]*.45,rs[2]*.45+lz*.2);pon(h.lomo);h.pecho.rotation.set(rs[0]*.55+lx*.2,rs[1]*.55,rs[2]*.55+lz*.2);pon(h.pecho);
    // la cabeza mira al jefe
    const j=H.mira||J.jefe.cabeza;U.setFromMatrixPosition(h.pecho.matrixWorld);T.subVectors(j,U);const yw=lim(angulo(angulo(Math.atan2(T.x,T.z)-H.yaw)-(rs[3]+rs[1]+P.gy[0])),-1.1,1.1),pt=lim(-Math.atan2(T.y-.2,Math.hypot(T.x,T.z)),-.6,.3);
    H.cy=amor(H.cy||0,H.vivo&&!H.ang?yw:0,H.est==='libre'?9:16,dt);h.cabeza.rotation.set(H.est==='rueda'?P.c[0]:(H.vivo?pt:0)-(P.hr[0]+lx*.95+rs[0])*.75+P.c[0],H.cy,-(P.hr[2]+rs[2]+lz)*.6);h.cabeza.rotation.order='YXZ';pon(h.cabeza);
    // piernas
    let atras=0,adel=0;
    for(const [s,mu,pi,pe,f,ro,yf] of [[1,'muI','piI','peI',P.fI,P.kI,P.yF[0]],[-1,'muD','piD','peD',P.fD,P.kD,P.yF[1]]]){
      const g=f[3]||0,sube=Math.max(0,Math.sin(g))*.12+Math.max(0,-Math.sin(g))*.03;
      W(f[0],.09+f[1]+sube,f[2]-Math.sin(Math.max(0,g))*.02,T);Dw(ro[0],ro[1],ro[2],U);ik(h[mu],h[pi],T,U,1,.42,.42);
      qA.setFromEuler(new THREE.Euler(g,yf,0,'YXZ')).premultiply(qR);mira(h[pe],qA);
      vx.setFromMatrixPosition(h[pi].matrixWorld).sub(vy.setFromMatrixPosition(h[mu].matrixWorld));Dw(0,0,1,vz);const a=Math.asin(lim(vx.dot(vz)/.42,-1,1));adel=Math.max(adel,a);atras=Math.max(atras,-a);
    }
    // faldones: nunca atraviesan los muslos
    const bas=P.hr[0];h.falF.rotation.x=-Math.max(.04,adel*.96+.05)-bas*.9;pon(h.falF);h.falA.rotation.x=Math.max(.04,atras*.96+.05)-bas*.9;pon(h.falA);
    // brazo derecho y arma
    vy.set(...P.a);Dw(vy.x,vy.y,vy.z,vy);vz.set(...P.b);Dw(vz.x,vz.y,vz.z,vz);vx.crossVectors(vy,vz).normalize();vz.crossVectors(vx,vy);mB.makeBasis(vx,vy,vz);qA.setFromRotationMatrix(mB);
    const eje=vy.clone();W(P.R[0],P.R[1],P.R[2],T);
    const mu=T.clone();U.setFromMatrixPosition(h.brD.matrixWorld);Dw(...P.pD,U);ik(h.brD,h.anD,mu,U,-1,.28,.30);
    // la mano gira para que el puño agarre el mango
    pon(h.maD);const an=V().setFromMatrixColumn(h.anD.matrixWorld,1).normalize();let ej=H.arma==='mano'?eje:V().setFromMatrixColumn(h.anD.matrixWorld,2);if(H.arma==='mano'&&ej.dot(V().setFromMatrixColumn(h.anD.matrixWorld,2))<-.3){ej=ej.clone().negate()}
    an.addScaledVector(ej,-an.dot(ej));if(an.lengthSq()<.02)an.setFromMatrixColumn(h.anD.matrixWorld,2).addScaledVector(ej,-V().setFromMatrixColumn(h.anD.matrixWorld,2).dot(ej));an.normalize();
    vx.crossVectors(an,ej).normalize();mB.makeBasis(vx,an,ej);const qH=new THREE.Quaternion().setFromRotationMatrix(mB);mira(h.maD,qH);
    mano.set(.018,-.078,.0).applyMatrix4(h.maD.matrixWorld);
    // brazo izquierdo (a dos manos agarra el mango)
    W(P.L[0],P.L[1],P.L[2],T);if(P.dos[0]>0&&H.arma==='mano')T.lerp(U.copy(mano).addScaledVector(eje,-.20),P.dos[0]);
    Dw(...P.pI,U);ik(h.brI,h.anI,T,U,-1,.28,.30);h.maI.rotation.set(0,0,0);pon(h.maI);
    // capa y trenza con inercia
    const inc=P.hr[0]+P.t[0],vad=V(H.v.x+H.impulso.x,0,H.v.z+H.impulso.z).dot(Dw(0,0,1,U)),mi=Math.max(.05,atras*.8);
    const ob=lim(.10+Math.max(0,vad)*.115+Math.sin(J.t*2.3)*.03+Math.max(0,H.raf||0)*.13+Math.sin(J.t*9)*.018*H.mov,mi,1.25);
    capV+=((ob-cap)*70-capV*9)*dt;cap+=capV*dt;if(cap<mi){cap=mi;capV=Math.max(0,capV)}
    // vuelo lateral: la capa se atrasa al girar y el viento la abre
    {const dy=angulo(H.yaw-(H.yA??H.yaw))/Math.max(dt,1e-3);H.yA=H.yaw;const la=V(H.v.x+H.impulso.x,0,H.v.z+H.impulso.z).dot(Dw(1,0,0,U)),ra=Math.sin(J.t*1.3)*.5+Math.sin(J.t*2.9+1)*.3+Math.sin(J.t*5.3)*.2;H.raf=ra;
      const o=lim(-la*.05-lim(dy,-9,9)*.035+ra*.055,-.42,.42);H.cz=H.cz||0;H.czV=((H.czV||0)+((o-H.cz)*55-(H.czV||0)*6.5)*Math.min(dt,.033));H.cz=lim(H.cz+H.czV*Math.min(dt,.033),-.5,.5);const q=H.est==='rueda'?0:H.cz;
      h.capa1.rotation.z=q*.45;h.capa1.rotation.y=q*.25;h.capa2.rotation.z=q*.55+Math.sin(J.t*3.1-.8)*.03;h.capa3.rotation.z=q*.5+Math.sin(J.t*3.1-1.7)*.05;h.capa2.rotation.y=q*.35;h.tr1.rotation.z=q*.30;h.tr2.rotation.z=q*.55+Math.sin(J.t*2.7)*.03;h.tr3.rotation.z=q*.7+Math.sin(J.t*2.7-.7)*.06;
      if(H.uCa){H.uCa.uTc.value=J.t;H.uCa.uAm.value=lim(.55+Math.max(0,ra)*.5+Math.hypot(H.v.x,H.v.z)*.10+(H.fuV||0)*.6,.4,1.7)}}
    h.capa1.rotation.x=lim(cap*.55,.02,.9)-inc*.75+Math.max(0,inc*.0);h.capa1.rotation.x=Math.max(h.capa1.rotation.x,-.02);pon(h.capa1);const cae=Math.max(0,inc-.25-cap*.5);{const w=H.est==='rueda'?lim(H.t/.12,0,1)*lim((.56-H.t)/.12,0,1):0;H.enr=amor(H.enr||0,w,18,dt)}h.capa2.rotation.x=-H.enr*.55+cap*.35+Math.sin(J.t*7-1)*.012*H.mov-cae*.30;pon(h.capa2);h.capa3.rotation.x=-H.enr*.85+cap*.25+Math.sin(J.t*7-2)*.03*H.mov-cae*.62;pon(h.capa3);
    const ct=lim(.16+Math.max(0,vad)*.12+Math.sin(J.t*8)*.02*H.mov,.10,1.1);trV+=((ct-trz)*90-trV*8)*dt;trz+=trV*dt;trz=Math.max(.08,trz);
    h.tr1.rotation.x=trz*.5;pon(h.tr1);h.tr2.rotation.x=trz*.35;pon(h.tr2);h.tr3.rotation.x=trz*.3;pon(h.tr3);
  }
  // clip con ritmo propio y tirón con peso, para los remates
  H.filma=(n,m,ex={})=>t=>{const c=clip(CA,n,cuadroDe(m,t)/30);c.c=[0,0,0];c.dos=[0];c.h[1]-=.05;return Object.assign(c,ex)};
  H.jala=(A0,B0,s,per)=>t=>{const u=lim(t/s,0,1),f=(t%per)/per,g=f<.35?1-(1-f/.35)**3:1-suave((f-.35)/.65),k=lim(u*.75+g*.30*(.4+.6*u),0,1.1),r=mezcla({},{...B,...A0},{...B,...B0},k);const tem=Math.sin(t*47)*.006*(.4+g);r.L[0]+=tem;r.R[1]+=tem;r.t[1]+=Math.sin(t*2.2)*.05;return r};
  H.vibra=(p,q=1)=>t=>{const r=copia({...B,...p}),s=Math.sin(t*2.3);r.h[1]+=s*.010*q;r.t[0]+=s*.025*q;r.t[1]+=Math.sin(t*1.1)*.03*q;r.R[1]+=s*.015*q;return r};
  H.poses={FOR,TRL:{...TRI,b:[1,0,.12]},ALTO,BAJO,TIR1,TIR2,TRI,REZ,B,ROD,CLV};
  H.actua=(p,m=.12)=>{Object.assign(prev,copia(P));H.t=0;H.mez=m;H.pose=p};
  return H;
}
