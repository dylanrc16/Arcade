// Guerreros ahogados: salen del agua por oleadas, rodean, avisan y atacan por turnos.
// El objeto A se comporta como un jefe para Yrsa: mismas funciones, pero reparte los golpes entre todos.
import * as THREE from 'three';
import {crearAhogado,crearEscudoViejo} from './modelos.js';
import {crearCazadora,crearCaza} from './cazadoras.js';
import {crearPoseidon} from './marinos.js';
import {crearMareas} from './mareas.js';
import {crearLobo,crearJauria} from './lobos.js';
import {V,ik,pon,mira,lim,mez,suave,amor,angulo,mezcla,copia,cuadro} from './huesos.js';
import {clip,dur} from './movs.js';
const G0={h:[0,-.06,0],hr:[.06,-.2,0],t:[.12,.1,0],c:[0,0,0],R:[-.36,1.0,.22],a:[-.3,.75,.45],b:[0,-.45,.8],L:[.24,1.18,.36],pI:[.5,-.5,-.7],pD:[-.6,-.35,-.7],fI:[.14,0,.2,0],fD:[-.16,0,-.18,0],kI:[.22,.05,1],kD:[-.22,.05,1],yF:[.16,-.16],gy:[0],dos:[0]};
// encorvado, brazos caídos y el arma arrastrando
const PIE={...G0,h:[0,-.10,.02],hr:[.10,-.15,.03],t:[.34,.08,.05],c:[-.18,0,.12],R:[-.34,.80,.24],a:[-.10,.20,.97],b:[0,-.97,.2],L:[.30,.78,.30]};
const SALE={...PIE,h:[0,-.30,0],t:[.95,0,0],c:[.35,0,0],R:[-.42,.95,.55],L:[.42,1.05,.55],a:[-.3,.6,.7],b:[0,-.7,.6]};
const TAMBA={...PIE,h:[0,-.16,-.12],hr:[-.10,.30,.06],t:[-.22,.35,.08],c:[.30,.2,.25],R:[-.62,1.10,-.12],a:[-.5,.3,-.8],b:[0,-.9,.3],L:[.55,1.30,.05],fI:[.18,0,.24,0],fD:[-.20,0,-.32,.2]};
// luz: aviso; imp: instante del golpe
const ATA={
  corto:{T:1.45,luz:.36,imp:.78,d:9,clip:'diag',m:[[0,2],[.34,8],[.64,9.4],[.78,12.7],[.90,16],[1.45,28]],tipo:'para',f:5,rad:1.95},
  revés:{T:1.45,luz:.36,imp:.78,d:9,clip:'hor',m:[[0,17],[.34,13],[.64,11.4],[.78,8.2],[.90,6],[1.45,2]],tipo:'para',f:5,rad:1.95},
  fuerte:{T:2.5,luz:.62,imp:1.24,d:21,clip:'salto',m:[[0,2],[.5,9],[.98,16],[1.12,19.4],[1.24,23.4],[1.5,26.5],[2.5,37]],tipo:'rojo',f:10,rad:2.5,dos:.9}};
// el de pelo largo se lanza a agarrar, el del arpón tira de lejos y el del yelmo se cubre
const CUB={...PIE,h:[0,-.16,.02],hr:[.08,-.40,0],t:[.26,.30,0],c:[-.05,0,0],R:[-.44,1.12,-.02],a:[-.35,.85,-.35],b:[0,.4,.9],L:[.06,1.17,.42],pI:[.7,-.6,.1]};
const ABRE={...PIE,h:[0,-.24,-.10],hr:[.10,0,0],t:[.30,0,0],c:[-.35,0,0],R:[-.66,1.18,.14],a:[-.5,.4,-.75],b:[0,-.9,.4],L:[.66,1.20,.16],pI:[.6,-.5,-.6]},ABRA={...PIE,h:[0,-.14,.16],hr:[.22,0,0],t:[.34,0,0],c:[-.35,0,0],R:[-.17,1.32,.50],a:[-.25,.95,.1],b:[0,-.1,1],L:[.17,1.32,.50],pI:[.8,-.5,-.1],pD:[-.8,-.5,-.1],fI:[.16,0,.34,0],fD:[-.18,0,-.30,.5]};
ATA.tiro={T:2.0,luz:.70,imp:1.14,d:14,clip:'tira',m:[[0,6],[.85,16],[1.04,19.6],[1.14,22],[1.30,25],[2.0,31]],tipo:'para',f:6,rad:0,lejos:1};
ATA.agarra={T:1.95,luz:.45,imp:.98,d:0,tipo:'rojo',f:0,rad:1.45,k:[[0,PIE],[.50,ABRE,'out'],[.80,ABRE],[.98,ABRA,'in'],[1.25,ABRA],[1.95,PIE]]};
export const OLAS=[[1],[0,2],[0,1,2],[3,1,0]];
const T=V(),U=V(),vx=V(),vy=V(),vz=V(),mB=new THREE.Matrix4(),qA=new THREE.Quaternion(),qR=new THREE.Quaternion(),eu=new THREE.Euler();

export function crearAhogados(J){
  const E=J.jefe,todos=[];let foco=null,cd=2,ola=0,espera=0,act=false,turno=0;
  const nuevo=v=>hazE(v===7?crearPoseidon(J.bajo):v===6?crearLobo():v>=4?crearCazadora(v):crearAhogado(v),v),hazE=(o,v,es)=>{const e={v,o,h:o.h,pos:o.raiz.position,yaw:0,vel:V(),imp:V(),vida:1,max:1,est:'fuera',t:0,gol:0,P:copia(PIE),prev:copia(PIE),mz:.2,esc:es||v===7?es||1.27:v===6?1.15:v===5?1.12:v===4?1.02:v===3?1.2:.97+v*.025,fas:v*.3,lado:v%2?1:-1,pecho:V(),cab:V(),mano:V(),qT:0,Q:{}};
    o.raiz.scale.setScalar(e.esc);o.raiz.visible=o.arma.visible=false;J.esc.add(o.raiz,o.arma);if(o.fle)J.esc.add(o.fle);if(v===0){e.pl=crearEscudoViejo(o.mat);e.pl.visible=false;J.esc.add(e.pl)}return e};
  // dos copias de los sencillos bastan: nunca hay más de tres a la vez
  const prepara=()=>{if(!todos.length)for(const v of [0,1,2,3])todos.push(nuevo(v))};
  const vivo=e=>e.est!=='fuera'&&e.est!=='muerto'&&e.est!=='rendida'&&!(e.est==='sale'&&e.t<.7)&&!(e.est==='entra'&&e.t<.35),vivos=()=>todos.filter(vivo);
  const H=()=>J.her,cambia=(e,n,mz=.12)=>{e.prev=copia(e.P);e.est=n;e.t=0;e.mz=mz};
  const TIROS=[];let X=null,nX=0;const lejos=V(0,1.2,0),fPos=V(0,0,6);
  const A={todos,tiros:TIROS,max:1,vida:1,atur:0,est:'dormido',listo:false,at:null,pos:fPos,cabeza:V(0,1.6,6),get ola(){return ola},get activa(){return act},prepara,vivos};
  const cen=e=>e.pecho;
  const caza=A.caza=crearCaza(J,A,{cambia,vivo,todos});
  const mar=A.mar=crearMareas(J,A,{cambia,vivo,todos,hazE}),mnt=e=>e.v>=7?mar:caza;let pose7=null;
  // Poseidón sólo está en la lista durante su capítulo
  A.prepMar=()=>{prepara();if(!pose7)pose7=nuevo(7);if(!todos.includes(pose7))todos.push(pose7);mar.preRan()};
  A.sacaMar=()=>{const i=todos.indexOf(pose7);if(i>=0){pose7.est='fuera';oculta(pose7);todos.splice(i,1)}};
  A.entraMar=()=>{A.prepMar();act=true;ola=-1;espera=0;cd=9;A.est='quieto';mar.entra(pose7);A.max=pose7.max;A.vida=pose7.vida;foco=pose7};
  // ahogados que salen a media pelea, sin contar como oleada
  A.refuerzo=L=>{const f=foco;A.sale(-1,0,L);foco=f;cd=2};
  A.prepCaza=()=>{A.sacaMar();prepara();for(const v of [4,5])if(!todos[v])todos.push(nuevo(v))};
  A.prepLobos=()=>{A.prepCaza();while(todos.length<9)todos.push(nuevo(6))};
  // los lobos no salen del agua: llegan corriendo entre los árboles y se turnan aparte
  A.lobos=(z,fin)=>{A.prepLobos();const L=todos.slice(6,9);act=true;ola=1;espera=0;A.est='quieto';jau.entra(L,z);A.max=L.reduce((s,e)=>s+e.max,0);A.vida=A.max;foco=L[0];A.fin=fin};
  A.entraCaza=()=>{A.prepCaza();act=true;ola=-1;espera=0;cd=9;A.est='quieto';caza.entra();foco=todos[4]};
  // flecha de luna: a quién salta el ancla después de pegar
  A.rebote=b=>{let m=null,k=8;for(const e of vivos())if(e!==b.e){const d=e.pos.distanceTo(b.e?b.e.pos:H().pos);if(d<k){k=d;m=e}}return m&&{n:m,e:m,p:cen(m),vivo:()=>cen(m).clone(),hueso:m.h.pecho,aturde:10}};
  // caminando sin enemigos, Yrsa y la cámara miran sendero adelante
  const guia=()=>{const h=H().pos,z=Math.max(h.z-9,0);fPos.set(J.bos.cx(z),0,z);A.cabeza.set(fPos.x,1.5,z)};
  // lista y fin: una emboscada suelta, fuera de las oleadas de la orilla
  A.empieza=(n,lista,fin)=>{prepara();act=true;ola=n;turno=0;A.sale(n,0,lista);A.fin=fin};
  A.sale=(n,quietos,lista)=>{A.fin=null;ola=n;A.est='quieto';espera=0;cd=quietos?9:n===0?2.4:1.9;const L=lista||OLAS[n],a0=Math.atan2(H().pos.x-E.pos.x,H().pos.z-E.pos.z);
    L.forEach((v,i)=>{const e=todos[v],k=L.length===1?.12:L.length===2?(i?.42:-.42):(i-1)*.62,b=H().yaw+k,r=v===3?5.4:4.6+i*.3;e.pos.set(H().pos.x+Math.sin(b)*r,0,H().pos.z+Math.cos(b)*r);
      J.limite(e.pos,1.4);fuera(e.pos,1);
      e.yaw=Math.atan2(H().pos.x-e.pos.x,H().pos.z-e.pos.z);e.max=e.vida=v===3?820:n===0?140:165;e.esco=v===0?4:0;e.fuera=0;if(e.pl)e.pl.visible=true;e.imp.set(0,0,0);e.vel.set(0,0,0);e.qT=0;e.gol=0;e.est='sale';e.t=-i*.45;e.hecho=0;e.P=copia(SALE);e.prev=copia(SALE);e.lado=i%2?1:-1;e.o.raiz.visible=e.o.arma.visible=true});
    A.max=L.reduce((s,v)=>s+todos[v].max,0);A.vida=A.max;foco=todos[L[0]]};
  A.sigue=()=>{act=true;cd=2.2;espera=0};
  A.limpia=()=>{if(X)finX(1);if(H()&&H().presa)H().suelta_();TIROS.length=0;caza.limpia();mar.limpia();A.fin=null;act=false;A.est='dormido';foco=null;for(const e of todos){e.est='fuera';oculta(e)}};
  const oculta=e=>{e.o.raiz.visible=e.o.arma.visible=false;if(e.o.fle)e.o.fle.visible=false;if(e.pl)e.pl.visible=false};
  // Talos dormido estorba: nadie lo atraviesa
  const fuera=(p,r)=>{const dx=p.x-E.pos.x,dz=p.z-.1-E.pos.z,d=Math.hypot(dx,dz)||.01,m=2.55+r-d;if(m>0){p.x+=dx/d*m;p.z+=dz/d*m}};
  // a quién mira y persigue Yrsa: el más cercano, con preferencia por la dirección del control
  const elige=()=>{const h=H(),j=J.ent,a=j.m>.3?Math.atan2(j.x,j.z):h.yaw;let m=null,b=99;for(const e of vivos()){const dx=e.pos.x-h.pos.x,dz=e.pos.z-h.pos.z,d=Math.hypot(dx,dz);let s=d-(j.m>.3?2.4:1.1)*Math.cos(angulo(Math.atan2(dx,dz)-a));if(e===foco)s-=.9;if(e.est==='ataque')s-=.5;if(s<b){b=s;m=e}}
    if(m)foco=m;if(foco&&foco.est!=='fuera'){const q=foco;fPos.set(q.pos.x,0,q.pos.z);A.cabeza.copy(q.cab)}return m};

  // ---- lo que Yrsa le pregunta a un jefe
  A.cerca=p=>{const e=foco&&vivo(foco)?foco:elige();return e&&{n:e,p:cen(e),r:.36*e.esc}};
  A.alcance=(p,r)=>{let m=null,b=0;for(const e of vivos()){const d=Math.hypot(e.pos.x-p.x,e.pos.z-p.z)-.36*e.esc-r;if(d<b){b=d;m=e}}return m&&{n:m,p:cen(m).clone(),r:.30,crit:1}};
  A.toca=(p,r)=>vivos().some(e=>Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<.42*e.esc+r&&p.y<2.1);
  A.blanco=()=>{const e=foco&&vivo(foco)?foco:elige();if(e)return{n:e,e,p:cen(e),vivo:()=>cen(e).clone(),hueso:e.h.pecho,aturde:10};
    const y=H().yaw,p=V(H().pos.x+Math.sin(y)*8,.2,H().pos.z+Math.cos(y)*8);return{p,vivo:()=>p.clone()}};
  A.dana=(d,p,o={})=>{const L=o.blanco&&o.blanco.e?[o.blanco.e]:vivos().filter(e=>Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<(o.lanza?1.0:o.peso?1.75:1.35)*(e.v===3?1.15:1));
    L.sort((a,b)=>a.pos.distanceToSquared(p)-b.pos.distanceToSquared(p));L.forEach((e,i)=>hiere(e,d*(i?.75:1),i?cen(e).clone():p,o,i))};
  A.ola_=(p,r,d)=>{for(const e of vivos())if(Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<r)hiere(e,d,cen(e).clone(),{peso:.8},1)};
  A.quema=(s,p)=>{for(const e of vivos())if(Math.hypot(e.pos.x-p.x,e.pos.z-p.z)<1.5)e.qT=Math.min(5,e.qT+s)};
  A.golpeado=()=>null;
  A.empuja=(p,r)=>{for(const e of vivos()){const dx=p.x-e.pos.x,dz=p.z-e.pos.z,d=Math.hypot(dx,dz)||.01,m=(e.v===6?.62:.36)*e.esc+r-d;if(m>0){p.x+=dx/d*m*.7;p.z+=dz/d*m*.7;e.pos.x-=dx/d*m*.3;e.pos.z-=dz/d*m*.3}}fuera(p,r)};

  function hiere(e,d,p,o,eco){
    if(e.v===4||e.v===5||e.v===7)return mnt(e).hiere(e,d,p,o,eco);if(!vivo(e)||e.est==='remate')return;const pe=o.peso||0,fu=pe||o.lanza;
    if(e.esco>0&&e.est!=='aturdido'&&e.est!=='agarrado'){const a=Math.atan2(H().pos.x-e.pos.x,H().pos.z-e.pos.z);if(Math.abs(angulo(a-e.yaw))<1.25){
      e.esco-=H().enFuria>0||pe?4:o.lanza?2:1;const q=e.pl.position;T.set(e.pos.x-H().pos.x,0,e.pos.z-H().pos.z).normalize();e.imp.copy(T).multiplyScalar(pe?6:2.6);J.fx.chispas(q,16,'#ffcf8a',6);J.fx.rocas(q,3,'#6b5a42',3.5,.07);J.fx.destello(q,1.1,'#ffe2b0',.14,Math.random()*3);J.son.escudo();J.sacude(.25);J.pausa_golpe(.05);J.vibra(20);e.gol=.3;
      if(e.esco<=0){e.pl.visible=false;J.fx.rocas(q,18,'#6b5a42',6,.12);J.fx.polvo(q,8,3,.6,'#b9a98c',.45);J.son.rompe();J.sacude(.6);J.lento(.3,.3);J.dice('Escudo roto');cambia(e,'aturdido',.08)}else J.escudoVisto&&J.escudoVisto();return}}
    if(e.est==='aturdido')d*=1.6;e.vida-=d;e.gol=fu?.9:.6;
    J.fx.chispas(p,pe?26:13,'#9ff0e6',pe?8:5.5);J.fx.chispas(p,6,'#ffd9a0',5);J.fx.polvo(p,pe?6:3,2,.5,'#9cc4c4',.35);J.fx.destello(p,pe?1.3:.8,'#d8fff6',.14,Math.random()*3);
    if(!eco){J.son.carne(pe);J.sacude(pe?.5:.2);J.pausa_golpe(pe?.10:.05);J.vibra(pe?35:14)}if(J.pod.red&&o.lanza&&!o.vuelve&&!eco&&e.v!==6){const m=Math.max(0,Math.hypot(e.pos.x-H().pos.x,e.pos.z-H().pos.z)-1.7);A.jalon={e,v:Math.min(6*m,40)}}if(e.v===6){J.son.lobo(2);J.fx.rocas(p,5,'#bfe6f5',4,.08)}else if(Math.random()<.6)J.son.ahogado(.7,e.v===3);
    T.set(e.pos.x-H().pos.x,0,e.pos.z-H().pos.z).normalize();if(A.jalon&&A.jalon.e===e){e.imp.copy(T).multiplyScalar(-A.jalon.v);A.jalon=null;J.fx.onda(e.pos,1.8,'#8dffe0',.35);J.fx.chispas(cen(e),14,'#8dffe0',6);J.son.zum(1)}else e.imp.copy(T).multiplyScalar((pe?8.5:o.lanza?6:3.4)*(e.v===3?.45:1));
    if(e.vida<=0){if(e.est==='agarrado')H().suelta_();return muere(e,pe)}if(e.est==='agarrado')return;
    // el contramaestre aguanta los golpes sencillos sin soltar el suyo
    if(!fu&&e.est!=='aturdido'&&(e.v===3&&e.est!=='quieto'||e.est==='ataque'&&e.avi&&!e.dado))return;
    if(e.est!=='aturdido'||pe)cambia(e,'herido',.05);e.b=Math.random()<.5;e.lar=pe?.75:.42}
  function muere(e,pe){e.vida=0;cambia(e,'muerto',.08);e.hecho=0;if(e.v!==6)J.son.ahogado(1.1,e.v===3);J.fx.onda(e.pos,2.2,'#8fe6dc',.4);H().furia=H().enFuria>0?H().furia:Math.min(100,H().furia+9);
    if(H().va.hueso===e.h.pecho&&H().va.e==='clava')H().llamar();if(!vivos().length&&!todos.some(q=>q.est==='sale'||q.est==='entra')){J.lento(.25,.7);J.sacude(.6)}}

  const jau=crearJauria(J,todos,{cambia,vivo,muere});
  function mente(e,dt,ataca){if(e.v>=4)return mnt(e).mente(e,dt);
    const h=H().pos,dx=h.x-e.pos.x,dz=h.z-e.pos.z,d=Math.hypot(dx,dz)||.01,a=Math.atan2(dx,dz);let sx=0,sz=0;const v=J.dif.vel;
    if(e.est==='sale'){if(e.t>=0&&!e.hecho){e.hecho=1;J.fx.onda(e.pos,1.9,'#8fe6dc',.7);J.fx.grieta(e.pos,1.2,.1);J.fx.polvo(e.pos,10,2.6,1.2,'#a9cfd0',.5);J.fx.chispas(e.pos,22,'#a8f0ea',5);J.son.hielo(.35);J.son.ahogado(.9,e.v===3)}if(e.t>1.25)cambia(e,'quieto',.45)}
    else if(e.est==='quieto'){
      e.yaw+=lim(angulo(a-e.yaw),-4*dt,4*dt);
      if(ataca&&e.v===2&&d>2.7&&!e.fuera){if(Math.abs(angulo(a-e.yaw))<.25&&H().vivo&&d<11){e.at=ATA.tiro;e.dado=e.avi=0;cambia(e,'ataque',.2);cd=(ola===0?1.7:([1.25,1.05,.95][ola-1]||2.6))*J.dif.pausa}}
      else if(ataca&&!e.fuera){if(d>(e.v===1&&e.quiere?2.7:1.75)){const s=(e.v===3?2.5:3.1)*v;sx=dx/d*s;sz=dz/d*s}else if(Math.abs(angulo(a-e.yaw))<.5&&H().vivo){const n=e.v===3&&(turno%2===0||Math.random()<.4)?'fuerte':e.v===1&&e.quiere?'agarra':Math.random()<.5?'corto':'revés';turno++;if(e.v===1)e.quiere=ola>0?!e.quiere:(e.nA=(e.nA||0)+1)%3===2;e.at=ATA[n];e.dado=e.avi=0;cambia(e,'ataque',.18);cd=(ola===0?1.7:([1.25,1.05,.95][ola-1]||2.6))*J.dif.pausa}}
      else{const lejosD=e.v===2?6.4:3.3+e.v*.25,r=d-lejosD;const s=(Math.abs(r)>.35?lim(r*1.4,-1.5,1.9):0)*v;sx=dx/d*s+dz/d*e.lado*.7;sz=dz/d*s-dx/d*e.lado*.7}
      for(const q of todos)if(q!==e&&vivo(q)){const x=e.pos.x-q.pos.x,z=e.pos.z-q.pos.z,m=Math.hypot(x,z)||.01;if(m<1.5){sx+=x/m*(1.5-m)*2.4;sz+=z/m*(1.5-m)*2.4}}}
    else if(e.est==='ataque'){const A0=e.at,t=e.t*v;if(t<A0.imp-.10)e.yaw+=lim(angulo(a-e.yaw),-5*dt,5*dt);
      if(!e.avi&&t>=A0.luz){e.avi=1;const rojo=A0.tipo==='rojo',f=J.fx.destello(e.punta||e.mano,rojo?2.6:1.9,rojo?'#ff4a2a':'#ffd45a',.42,rojo?.785:0);f.sigue=e.punta;J.son.alerta(rojo);J.ayuda&&J.ayuda(rojo);J.aviso&&J.aviso(e.cab,rojo)}
      if(!A0.lejos&&t>A0.imp-.24&&t<A0.imp){const s=lim((d-1.15)/.20,0,A0.dos?9:6.5);sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s}
      if(A0.lejos){if(!e.dado&&t>=A0.imp){e.dado=1;tira(e)}}
      else if(A0===ATA.agarra){if(t>A0.imp-.24&&t<A0.imp){sx*=1.25;sz*=1.25}if(!e.dado&&t>=A0.imp){e.dado=1;J.son.zum(0);J.son.ahogado(1);if(d<A0.rad&&Math.abs(angulo(a-e.yaw))<.9&&H().agarrada(e)){cambia(e,'agarrado',.12);e.tic=0;J.sacude(.5);J.vibra(60)}}}
      else if(!e.dado&&t>=A0.imp){e.dado=1;J.son.zum(A0.dos?1:0);const da=Math.abs(angulo(a-e.yaw));
        if(A0.dos){const p=V(e.pos.x+Math.sin(e.yaw)*1.5,0,e.pos.z+Math.cos(e.yaw)*1.5);J.fx.polvo(p,10,4,1.1);J.fx.grieta(p,1.7,.2);J.fx.onda(p,2.6,'#ff9a6a',.35);J.fx.rocas(p,8,'#8f8a80',5,.13);J.son.piedra(.8);J.sacude(.5)}
        if(H().est!=='preso'&&d<A0.rad&&da<(A0.dos?1.2:1.0)){const r=H().recibe(A0.d,e.pos,A0.tipo,A0.f);if(r===2){cambia(e,'aturdido',.08);e.imp.set(-dx/d*4,0,-dz/d*4);e.gol=.8}}}
      if(t>=A0.T)cambia(e,'quieto',.3)}
    else if(e.est==='herido'){if(e.t>e.lar)cambia(e,'quieto',.2)}
    else if(e.est==='agarrado'){const h=H();cd=Math.max(cd,1.1);if(h.presa!==e){cambia(e,'aturdido',.1)}else{const q=.60;e.pos.x+=(h.pos.x-Math.sin(e.yaw)*q-e.pos.x)*Math.min(1,dt*14);e.pos.z+=(h.pos.z-Math.cos(e.yaw)*q-e.pos.z)*Math.min(1,dt*14);if((e.tic+=dt)>.6){e.tic=0;h.aprieta(5)}}}
    else if(e.est==='remate'){}
    else if(e.est==='aturdido'){if(e.t>2.9)cambia(e,'quieto',.35)}
    else if(e.est==='muerto'){if(e.t>1.5&&!e.hecho){e.hecho=1;J.fx.onda(e.pos,1.7,'#8fe6dc',.8);J.fx.polvo(e.pos,8,1.6,1,'#a9cfd0',.4)}if(e.t>2.7){e.est='fuera';oculta(e)}}
    if(e.qT>0&&vivo(e)){e.qT-=dt;e.vida-=13*(J.pod&&J.pod.brasa?1.8:1)*dt;if(Math.random()<dt*22)J.fx.brasa(cen(e),'#ff8a2a',1.1);if(e.vida<=0)muere(e)}
    if(e.est==='remate'){e.vel.set(0,0,0);return}
    e.vel.x=amor(e.vel.x,sx,9,dt);e.vel.z=amor(e.vel.z,sz,9,dt);if(e.est==='ataque'&&(sx||sz)){e.vel.x=sx;e.vel.z=sz}e.imp.multiplyScalar(Math.exp(-6*dt));
    e.pos.x+=(e.vel.x+e.imp.x)*dt;e.pos.z+=(e.vel.z+e.imp.z)*dt;if(vivo(e))fuera(e.pos,.4);J.limite(e.pos)
  }

  // ---- arpón: vuela, se desvía de vuelta a su dueño y él lo recoge con la cuerda
  function tira(e){const p=e.mano.clone(),h=H(),v=V(h.pos.x+h.v.x*.12-p.x,h.pos.y+1.1-p.y,h.pos.z+h.v.z*.12-p.z).normalize();e.fuera=1;TIROS.push({e,p,v,t:0,q:0,dev:0});J.son.lanza()}
  const recoge=(z,k)=>{z.q=k;z.t=0;z.p0=z.p.clone()};
  function vuela(dt){for(let i=TIROS.length-1;i>=0;i--){const z=TIROS[i],e=z.e,w=e.o.arma;z.t+=dt;
    if(!vivo(e)){if(e.est==='fuera'||e.t>1.4){TIROS.splice(i,1);e.fuera=0}else if(z.q!==1){z.q=1}continue}
    if(z.q===0){z.p.addScaledVector(z.v,(z.dev?27:17)*J.dif.vel*dt);if((z.br=(z.br||0)+dt)>.022){z.br=0;J.fx.brasa(z.p,z.dev?'#ffd27a':'#8fe6dc',.25,.9)};const h=H();
      if(z.dev){if(Math.hypot(z.p.x-e.pos.x,z.p.z-e.pos.z)<.6){hiere(e,70*J.dif.fuerza,z.p.clone(),{peso:.8},0);if(vivo(e))cambia(e,'aturdido',.08);recoge(z,1)}}
      else if(h.vivo&&Math.hypot(z.p.x-h.pos.x,z.p.z-h.pos.z)<.62){const r=h.recibe(ATA.tiro.d,e.pos,'para',6);if(r===2){z.dev=1;z.t=0;z.v.subVectors(cen(e),z.p).normalize();J.dice('¡De vuelta!')}else if(r)recoge(z,1)}
      if(z.q===0&&(z.t>1.7||z.p.y<.1||J.tope(z.p,3))){J.fx.polvo(z.p,5,2,.5);J.son.piedra(.35);recoge(z,1)}
      vz.copy(z.v);vx.set(0,1,0).cross(vz).normalize();vy.crossVectors(vz,vx);w.position.copy(z.p);qA.setFromUnitVectors(vy.set(0,1,0),z.v);w.quaternion.copy(qA)}
    else{ // en el suelo un momento y regresa a rastras
      const k=suave((z.t-.7)/.7);if(z.t<.02||!z.s)z.s=z.p.clone().setY(.05);w.position.copy(z.s).lerp(T.copy(e.mano),k);if(k<.9){U.subVectors(e.mano,z.s).setY(.02).normalize().negate();qA.setFromUnitVectors(vy.set(0,1,0),U);w.quaternion.copy(qA)}
      if(z.t>=1.4){TIROS.splice(i,1);e.fuera=0}}
    w.updateMatrixWorld()}}

  // ---- remates con el ancla: patada y clavada, gancho por la espalda, o los tres golpes del contramaestre
  const listoX=e=>e.v!==6&&e.est==='aturdido'&&e.t>.12&&(e.v!==3||e.vida<e.max*.4);
  A.rematable=p=>{if(X||H().arma!=='mano')return null;let m=null,b=2.7;for(const e of vivos())if(listoX(e)){const d=Math.hypot(e.pos.x-p.x,e.pos.z-p.z);if(d<b){b=d;m=e}}return m};
  const CLV0=[[0,4],[.10,9],[.26,17],[.33,19.5],[.42,23.4],[.62,25],[1.2,30]];
  A.ejecuta=e=>{const h=H(),dir=V(e.pos.x-h.pos.x,0,e.pos.z-h.pos.z).normalize(),tipo=e.v===3||e.v===5||e.v===7?2:nX++%2;h.yaw=Math.atan2(dir.x,dir.z);foco=e;
    X={e,t:0,i:0,dir,tipo,p0:h.pos.clone(),s:Math.random()<.5?1:-1,c:V(e.pos.x+h.pos.x,0,e.pos.z+h.pos.z).multiplyScalar(.5)};
    h.cola=null;h.escudo=0;h.impulso.set(0,0,0);h.v.set(0,0,0);h.est='libre';h.gesto={fuerza:1};h.inv=9;cambia(e,'remate',.10);cd=9;h.cine=pasoX;e.yaw=h.yaw+Math.PI;e.fin=0;
    X.ev=(tipo===0?[[0,()=>h.actua(h.filma('patada',[[0,4],[.10,9],[.17,13.2],[.26,16],[.40,24]]),.06)],[.17,()=>golX(.5,26,1)],[.40,()=>{h.gesto={fuerza:1,abre:.7};h.actua(h.filma('salto',CLV0,{dos:[.9]}),.10);J.son.esfuerzo(1)}],[.82,()=>golX(1.3,400,2)],[1.45,()=>{h.gesto=null;h.actua(h.poses.B,.28)}],[1.75,finX]]
      :tipo===1?[[0,()=>h.actua(h.filma('hor',[[0,17],[.12,11.5],[.20,8.2],[.32,5],[.5,2]]),.06)],[.20,()=>golX(.7,40,0)],[.44,()=>{h.gesto={fuerza:1,abre:.6};J.son.esfuerzo(1);h.actua(h.filma('giro',[[0,15],[.14,18.6],[.26,21.4],[.40,28],[.56,36.4],[.72,43],[.95,50]],{}),.10)}],[1.0,()=>golX(1.3,400,2)],[1.45,()=>{h.gesto=null;h.actua(h.poses.B,.28)}],[1.75,finX]]
      :[[0,()=>h.actua(h.filma('diag',[[0,2],[.13,9],[.22,12.7],[.36,17],[.5,22]]),.06)],[.22,()=>golX(.7,60,0)],[.46,()=>h.actua(h.filma('hor',[[0,17],[.12,11.5],[.20,8.2],[.32,5],[.5,2]]),.08)],[.66,()=>golX(.8,60,0)],[.92,()=>{h.gesto={fuerza:1,abre:1};h.actua(h.filma('salto',[[0,2],[.16,9],[.36,17],[.44,19.5],[.54,23.4],[.75,25],[1.4,30]],{dos:[.9]}),.10);J.son.esfuerzo(1)}],[1.46,()=>golX(1.5,900,2)],[2.1,()=>{h.gesto=null;h.actua(h.poses.B,.28)}],[2.45,finX]])};
  // f: fuerza de la sacudida, d: daño, n: 1 patada, 2 golpe final
  const golX=(f,d,n)=>{const e=X.e,p=cen(e).clone();if(e.v>=4)d=n===2?230:35;e.vida-=d;e.gol=1;if(e.esco>0){e.esco=0;if(e.pl)e.pl.visible=false}X.gol=X.t;X.n=(X.n||0)+1;J.fx.chispas(p,n===2?50:18,'#9ff0e6',n===2?10:6);J.fx.chispas(p,n===2?18:6,'#ffd9a0',7);J.fx.destello(p,n===2?.95:.6,'#9fe9df',.10,Math.random()*3);if(J.pod.fuego)J.fx.chispas(p,20,'#ff8a1e',7);J.son.carne(n===1?.4:1);J.son.ahogado(1.1,e.v===3);J.sacude(f*.8);J.pausa_golpe(n===2?.13:.07);J.vibra(n===2?[50,30,70]:30);
    if(n===2){X.cae=X.t;J.lento(.3,.4);J.fx.onda(p,3.4,'#8fe6dc',.5);J.fx.polvo(p,12,4,1);J.fx.grieta(p,1.4,.1);J.son.piedra(.6);const h=H();h.vida=Math.min(h.max,h.vida+10);if(h.enFuria<=0)h.furia=Math.min(100,h.furia+18)}};
  const pasoX=dt=>{const h=H();if(!X){h.cine=null;return}X.t+=dt;h.est='libre';h.inv=.5;const x=X;
    // Yrsa se acomoda a la distancia justa del cuerpo
    const e=x.e,q=x.tipo===0&&x.t>.40?.95:x.tipo===2?1.30:1.12;T.set(e.pecho.x-x.dir.x*q,0,e.pecho.z-x.dir.z*q);const k=1-Math.exp(-(x.t>.40?11:16)*dt);h.pos.x+=(T.x-h.pos.x)*k;h.pos.z+=(T.z-h.pos.z)*k;h.v.set(0,0,0);
    if(x.n===1&&x.tipo===0)e.pos.addScaledVector(x.dir,Math.max(0,1-(x.t-.17)*3)*2.4*dt);
    while(X===x&&x.i<x.ev.length&&x.t>=x.ev[x.i][0])x.ev[x.i++][1]()};
  function finX(corta){const e=X.e,h=H();X=null;h.cine=null;h.pose=null;h.gesto=null;h.inv=corta===1?0:.6;h.est='libre';h.t=0;cd=corta===1?2:.9;if(corta!==1){const cae=e.t;if(e.v>=4)return mnt(e).finRemate(e,cae);muere(e,0);e.t=1.45;e.fin=cae}}
  A.camara=(p,l)=>{if(!X)return 0;const x=X,u=x.t,d=x.dir;x.c.lerp(T.copy(x.e.pecho).lerp(H().pos,.45),.12);const a=2.55+(x.tipo===2?.5:0)-Math.min(.5,u*.35),s=x.s;p.set(x.c.x+d.z*a*s-d.x*(.9-u*.3),1.12+u*.12,x.c.z-d.x*a*s-d.z*(.9-u*.3));l.set(x.c.x,x.tipo===0&&u>.7?.75:.98,x.c.z);return 46};
  A.enRemate=()=>!!X;

  // ---- animación
  const cuadroDe=(m,t)=>{let i=0;while(i<m.length-2&&t>=m[i+1][0])i++;const a=m[i],b=m[i+1];return mez(a[1],b[1],lim((t-a[0])/(b[0]-a[0]),0,1))};
  function pose(e,dt){
    let Q=e.Q,o;const v=Math.hypot(e.vel.x,e.vel.z);
    if(e.v>=4&&e.est!=='remate')o=mnt(e).pose(e);
    else if(e.est==='ataque'&&e.at.k){o=cuadro(Q,e.at.k,e.t*J.dif.vel,PIE)}
    else if(e.est==='agarrado'){o=copia(ABRA);const s=Math.sin(e.t*23)*.02,q=Math.sin(e.t*9)*.05;o.t[1]+=q;o.R[0]+=s;o.L[0]+=s;o.h[0]+=q*.4;o.c[0]=-.5+q}
    else if(e.est==='remate'){const x=X&&X.e===e?X:null,u=x?x.t:9;
      if(!x||x.cae!==undefined||x.tipo===0&&x.n){const t0=x?(x.tipo===0?.17:x.cae):0,t=u-t0;clip(Q,'muere',Math.min(t*(x&&x.tipo===0?2.0:1.5)+.15,2.36));const k=suave((t-.3)/.35);Q.a=[mez(-.1,-.95,k),mez(.2,.05,k),mez(.97,.3,k)];Q.b=[mez(0,.3,k),mez(-.97,0,k),mez(.2,.95,k)];if(k>.5)Q.R[1]=Math.max(.10,Q.R[1]);Q.dos=[0];Q.c=[0,0,0];o=Q}
      else if(x.n){clip(Q,x.n%2?'golpeB':'golpeA',Math.min((u-x.gol)*1.5+.06,.75));Q.dos=[0];Q.c=[.25,0,.3];Q.a=PIE.a;Q.b=PIE.b;Q.h[1]-=.12;Q.t[1]+=x.n%2?.5:-.5;o=Q}else o=TAMBA}
    else if(e.est==='ataque'){clip(Q,e.at.clip,cuadroDe(e.at.m,e.t*J.dif.vel)/30);Q.dos=[e.at.dos||0];Q.c=[-.1,0,0];Q.h[1]-=.08;Q.t[0]+=.14;o=Q}
    else if(e.est==='herido'){clip(Q,e.b?'golpeA':'golpeB',Math.min(e.t*(.6/e.lar)+.05,.8));Q.dos=[0];Q.c=[.1,0,.2];Q.a=PIE.a;Q.b=PIE.b;Q.h[1]-=.05;o=Q}
    else if(e.est==='aturdido'){const s=Math.sin(e.t*5)*.10;o={...TAMBA,t:[TAMBA.t[0]+s,TAMBA.t[1]-s,.08+s],h:[s*.4,-.16,-.12]}}
    else if(e.est==='muerto'){clip(Q,'muere',e.fin?2.36:Math.min(e.t*1.25,2.36));const k=suave((e.t-.5)/.5);Q.a=[mez(-.1,-.95,k),mez(.2,.05,k),mez(.97,.3,k)];Q.b=[mez(0,.3,k),mez(-.97,0,k),mez(.2,.95,k)];if(k>.5)Q.R[1]=Math.max(.10,Q.R[1]);Q.dos=[0];Q.c=[0,0,0];o=Q}
    else if(e.est==='sale'){const k=suave(lim(e.t/1.25,0,1)),s=Math.sin(e.t*7)*.10*(1-k);o=mezcla({},SALE,PIE,k);o.R[1]+=s+.35*Math.sin(k*3.14);o.L[1]-=s-.30*Math.sin(k*3.14)}
    else{o=copia(e.esco>0?CUB:PIE);const s=Math.sin(J.t*1.7+e.v*2);o.h[1]+=s*.012;o.t[0]+=s*.03;o.t[2]+=Math.sin(J.t*.9+e.v)*.05;o.c=[-.18+s*.03,0,.12+Math.sin(J.t*.7+e.v*3)*.08];
      if(v>.25){const n=v>2.4?'trota':'anda',l=V(e.vel.x,0,e.vel.z).applyAxisAngle(vy.set(0,1,0),-e.yaw),at=l.z<-.2?-1:1;e.fas=(e.fas+at*dt*v/(n==='anda'?1.45:3.1)+1)%1;clip(Q,n,e.fas*dur(n));const k=lim(v/1.1,0,1);
        for(const q of ['h','hr','fI','fD','kI','kD','yF'])o[q]=o[q].map((x,i)=>mez(x,Q[q][i]*(q==='h'?1:1),k));o.h[1]-=.07;o.t[0]+=.10;o.t[1]=mez(o.t[1],Q.t[1]*1.3,k);if(!(e.esco>0))o.L=o.L.map((x,i)=>mez(x,Q.L[i],k*.75));
        const g=lim(Math.atan2(l.x,Math.abs(l.z)+.001),-.9,.9)*at*k*lim(Math.abs(l.x)/v,0,1);o.hr[1]+=g*.6;o.t[1]-=g*.5;o.yF=o.yF.map(x=>x+g*.6);o.kI[0]+=g*.5;o.kD[0]+=g*.5}}
    const k=e.mz>0?suave(lim(e.t/e.mz,0,1)):1;mezcla(e.P,k<1?copia(e.prev):o,o,k)}
  function aplica(e,dt){
    const P=e.P,h=e.h,r=e.o.raiz,S=e.esc;let y=e.alto||0;if(e.est==='sale')y=-1.75*(1-suave(lim(e.t/1.05,0,1)));if(e.est==='muerto'&&e.t>1.5)y=-.75*suave((e.t-1.5)/1.15);
    r.position.y=y;r.rotation.y=e.yaw;r.updateMatrix();r.matrixWorld.copy(r.matrix);r.matrixWorldNeedsUpdate=false;qR.setFromAxisAngle(vy.set(0,1,0),e.yaw);
    const W=(a,b,c,s)=>s.set(a,b,c).applyMatrix4(r.matrixWorld),D=(a,s)=>s.set(a[0],a[1],a[2]).applyQuaternion(qR).normalize();
    const c=h.cad;c.position.set(P.h[0],c.bind.y+P.h[1],P.h[2]);c.rotation.set(P.hr[0],P.hr[1],P.hr[2]);if(P.gy&&P.gy[0])c.quaternion.premultiply(qA.setFromAxisAngle(vy.set(0,1,0),P.gy[0]));pon(c);
    h.lomo.rotation.set(P.t[0]*.45,P.t[1]*.45,P.t[2]*.45);pon(h.lomo);h.pecho.rotation.set(P.t[0]*.55,P.t[1]*.55,P.t[2]*.55);pon(h.pecho);
    const hp=H().pos,yw=e.est==='muerto'||e.est==='aturdido'||e.est==='rendida'||e.est==='alza'?0:e.recto?-P.hr[1]-P.t[1]:lim(angulo(Math.atan2(hp.x-e.pos.x,hp.z-e.pos.z)-e.yaw-P.hr[1]-P.t[1]),e.v>=4?-1.25:-.9,e.v>=4?1.25:.9);e.cy=amor(e.cy||0,yw,6,dt);
    h.cabeza.rotation.order='YXZ';h.cabeza.rotation.set(-(P.hr[0]+P.t[0])*(e.est==='muerto'?.2:.72)+P.c[0],e.cy,P.c[2]);pon(h.cabeza);
    let ad=0,at=0;
    for(const [s,mu,pi,pe,f,ro,yf] of [[1,'muI','piI','peI',P.fI,P.kI,P.yF[0]],[-1,'muD','piD','peD',P.fD,P.kD,P.yF[1]]]){const g=f[3]||0,su=Math.max(0,Math.sin(g))*.12+Math.max(0,-Math.sin(g))*.03;
      W(f[0],.09+f[1]+su,f[2]-Math.sin(Math.max(0,g))*.02,T);D(ro,U);ik(h[mu],h[pi],T,U,1,.42*S,.42*S);mira(h[pe],qA.setFromEuler(eu.set(g,yf,0,'YXZ')).premultiply(qR));
      vx.setFromMatrixPosition(h[pi].matrixWorld).sub(vy.setFromMatrixPosition(h[mu].matrixWorld));D([0,0,1],vz);const a=Math.asin(lim(vx.dot(vz)/(.42*S),-1,1));ad=Math.max(ad,a);at=Math.max(at,-a)}
    h.falF.rotation.x=-Math.max(.04,ad*.96+.05)-P.hr[0]*.9;pon(h.falF);h.falA.rotation.x=Math.max(.04,at*.96+.05)-P.hr[0]*.9;pon(h.falA);
    // brazo del arma: el puño gira para agarrar el mango
    D(P.a,vy);D(P.b,vz);vx.crossVectors(vy,vz).normalize();vz.crossVectors(vx,vy);mB.makeBasis(vx,vy,vz);qA.setFromRotationMatrix(mB);const qAr=qA.clone(),eje=vy.clone();
    W(P.R[0],P.R[1],P.R[2],T);D(P.pD,U);ik(h.brD,h.anD,T.clone(),U,-1,.28*S,.30*S);pon(h.maD);const hz=V().setFromMatrixColumn(h.anD.matrixWorld,2).normalize(),an=V().setFromMatrixColumn(h.anD.matrixWorld,1).normalize();let ej=eje.clone();if(ej.dot(hz)<-.3)ej.negate();
    an.addScaledVector(ej,-an.dot(ej));if(an.lengthSq()<.02)an.copy(hz).addScaledVector(ej,-hz.dot(ej));an.normalize();vx.crossVectors(an,ej).normalize();mB.makeBasis(vx,an,ej);mira(h.maD,qA.setFromRotationMatrix(mB));
    e.mano.set(.018,-.078,0).applyMatrix4(h.maD.matrixWorld);
    W(P.L[0],P.L[1],P.L[2],T);if(P.dos[0]>0)T.lerp(U.copy(e.mano).addScaledVector(eje,-.22*S),P.dos[0]);D(P.pI,U);ik(h.brI,h.anI,T,U,-1,.28*S,.30*S);h.maI.rotation.set(0,0,0);pon(h.maI);
    if(e.v>=4){const w=e.o.arma;if((e.v===5||e.v===7)&&e.est!=='rendida'&&!e.fuera){w.position.copy(e.mano);w.quaternion.copy(qAr);w.scale.setScalar(S)}if(!e.punta)e.punta=V();mnt(e).viste(e,dt)}else
    // pelo y barba cuelgan hacia abajo, se atrasan con la velocidad y los mece el viento
    {const q=e.pe||(e.pe=[0,0,0,0]),vi=J.t*2.6+e.v*2,ra=.10+.07*Math.sin(vi*1.7)*Math.sin(vi*.43);U.set(-e.vel.x*.13+ra,-1,-e.vel.z*.13+.10*Math.sin(vi)).applyQuaternion(qA.setFromRotationMatrix(h.cabeza.matrixWorld).invert());
      const mx=Math.atan2(-U.z,Math.max(.15,-U.y)),mz=Math.atan2(U.x,Math.max(.15,-U.y));for(let k=dt;k>1e-6;k-=1/60){const d=Math.min(k,1/60);q[2]+=((mx-q[0])*95-q[2]*7)*d;q[3]+=((mz-q[1])*95-q[3]*7)*d;q[0]=lim(q[0]+q[2]*d,-1.1,1.1);q[1]=lim(q[1]+q[3]*d,-.7,.7)}
      const a=lim(q[0],-.05,.9),b=lim(q[0],-1,.05),z=q[1];h.tr1.rotation.set(a*.30,0,z*.22);h.tr2.rotation.set(a*.45+q[2]*.02,0,z*.40);h.tr3.rotation.set(a*.40+q[2]*.03,0,z*.45);h.capa1.rotation.set(b*.55,0,z*.5);h.capa2.rotation.set(b*.45-Math.abs(q[2])*.02,0,z*.4)}
    for(const n of ['capa1','capa2','capa3','tr1','tr2','tr3'])h[n]&&pon(h[n]);
    const w=e.o.arma;if(e.v<4){if(!e.fuera){w.position.copy(e.mano);w.quaternion.copy(qAr)}w.scale.setScalar(S);(e.punta||(e.punta=V())).copy(e.mano).addScaledVector(eje,(e.v===2?.85:.55)*S)}
    if(e.pl&&e.pl.visible){U.set(0,-.10,0).applyMatrix4(h.anI.matrixWorld);T.setFromMatrixPosition(h.maI.matrixWorld);U.lerp(T,.75);vz.set(Math.sin(e.yaw+P.hr[1]*.3+P.t[1]*.4),.10,Math.cos(e.yaw+P.hr[1]*.3+P.t[1]*.4)).normalize();vx.set(0,1,0).cross(vz).normalize();vy.crossVectors(vz,vx);mB.makeBasis(vx,vy,vz);e.pl.quaternion.setFromRotationMatrix(mB);e.pl.position.copy(U).addScaledVector(vz,.075);e.pl.scale.setScalar(S)}
    e.pecho.set(0,.10,.06).applyMatrix4(h.pecho.matrixWorld);e.cab.set(0,.12,.06).applyMatrix4(h.cabeza.matrixWorld);
    e.gol=Math.max(listoX(e)?.18+.16*Math.sin(J.t*11):0,e.gol-dt*5);e.o.mat.userData.u.uGolpe.value=e.gol*(e.v>=4?.07:.14);e.o.mp.userData.uGolpe.value=e.gol*(e.v>=4?.07:.14);const f=e.est==='muerto'?Math.max(0,1-e.t*1.4):1;e.o.mat.userData.u.uLuz.value=f*(1+Math.sin(J.t*6+e.v)*.2)*(e.est==='ataque'?1.5:1)}

  A.anima=aplica;A.hazE=hazE;A.paso=dt=>{if(J.cap===2)caza.paso(dt);if(J.cap===3)mar.paso(dt);if(J.cap>1&&!vivos().length&&!J.quieto)guia();if(!act&&!todos.some(e=>e.est!=='fuera'))return;elige();cd-=dt;
    // sólo ataca uno a la vez (dos en Ragnarök): los demás rodean
    const L=vivos().filter(e=>e.est!=='sale'&&e.v<4),n=L.filter(e=>e.est==='ataque').length,tope=J.dif.pausa<.8?2:1;let el=null;
    if(cd<=0&&n<tope&&H().vivo&&!J.quieto&&!X&&!H().presa){let b=99;for(const e of L)if(e.est==='quieto'){if(e.fuera)continue;const d=e.pos.distanceTo(H().pos)-(e===A.ul?-1.6:0)-(e.v===3?1.2:e.v===2?3.4:0);if(d<b){b=d;el=e}}if(el)A.ul=el}
    let vi=0;for(const e of todos)if(e.est!=='fuera'){e.t+=dt;if(e.v===6){jau.mente(e,dt);if(e.est!=='fuera'){jau.cuerpo(e,dt);vi+=Math.max(0,e.vida)}continue}mente(e,dt,e===el);if(e.est==='fuera')continue;pose(e,dt);aplica(e,dt);vi+=Math.max(0,e.vida)}
    jau.turno(dt);vuela(dt);A.vida=J.cap===3&&ola<0&&pose7?Math.max(0,pose7.vida):vi;if(J.cap===3&&ola<0&&pose7)A.max=pose7.max;A.est=vivos().length?'quieto':'dormido';
    if(act&&ola>=0&&!J.quieto&&!vivos().length&&!todos.some(e=>e.est==='sale'||e.est==='entra')){espera+=dt;if(espera>1.5){if(A.fin){const f=A.fin;A.fin=null;act=false;f()}else if(ola<OLAS.length-1)A.sale(ola+1);else{act=false;J.limpio&&J.limpio()}}}};
  return A;
}
