// Talos: cuerpo con pasos propios, ataques, puntos débiles y fases.
import * as THREE from 'three';
import {crearTalos,TAL} from './modelos.js';
import {V,ik,pon,mira,lim,mez,suave,amor,angulo,mezcla,copia,cuadro} from './huesos.js';
import {entre} from './forma.js';
export const BA={h:[0,-.32,0],hr:[0,0,0],t:[.14,0,0],c:[0,0,0],R:[-2.6,2.7,1.3],L:[2.6,2.9,1.3],fD:[0,0,0,0,0],fI:[0,0,0,0,0]};
export const ARR={h:[0,-2.12,-.35],hr:[.22,0,0],t:[.40,0,0],c:[.25,0,0],R:[-1.9,.62,2.5],L:[2.0,.78,2.2],fD:[-.95,.42,-1.75,1,.95],fI:[1.0,0,.55,1,0]};
export const DOR={...ARR,t:[.62,0,0],c:[.5,0,0]};
export const RUG={h:[0,-.25,.1],hr:[-.05,0,0],t:[-.28,0,0],c:[-.35,0,0],R:[-3.6,3.6,.9],L:[3.6,3.7,.9]};
export const CAE={h:[0,-3.55,-2.6],hr:[-1.50,0,.03],t:[-.02,0,0],c:[-.1,0,0],R:[-3.6,.60,-6.2],L:[3.5,.8,-5.6],fD:[-1.15,.12,.95,1,-1.25],fI:[1.3,.12,.8,1,-1.15]};
const UMB=[1,.66,.33,0];

export function crearJefe(J){
  const o=crearTalos(),h=o.h;J.esc.add(o.raiz);
  const E={o,pos:o.raiz.position,yaw:0,vida:1,max:1,atur:0,fase:1,est:'dormido',t:0,listo:false,cabeza:V(0,8,0),nucleo:V(),v:1,ani:[],fuera:0};
  // resorte del cuerpo: cabeceo, giro, ladeo, altura. Cede al recibir golpes y rebota al dar los suyos.
  const g=[0,0,0,0],gv=[0,0,0,0];let an=0;E.golpeCuerpo=(a,b,c,d)=>{gv[0]+=a;gv[1]+=b;gv[2]+=c;gv[3]+=d};
  const P=copia(BA),Pa={},prev=copia(BA);let base=BA,at=null,atN='',cd=1.6,ult='',flash=0,mezT=.25,TL=V(0,0,5),capa=0;
  const pies={D:{p:V(-1.15,0,0),y:0,t:1,a:V(),b:V(),ya:0,yb:0,yaw:0},I:{p:V(1.15,0,0),y:0,t:1,a:V(),b:V(),ya:0,yb:0,yaw:0}};E.pies=pies;
  const Y1=V(0,1,0),T=V(),U=V(),q=new THREE.Quaternion(),eu=new THREE.Euler(),m4=new THREE.Matrix4();
  const W=(x,y,z,s=V())=>s.set(x,y,z).applyAxisAngle(Y1,E.yaw).add(E.pos);
  const loc=(p,s=V())=>s.copy(p).sub(E.pos).applyAxisAngle(Y1,-E.yaw);
  E.W=W;E.P=P;
  const manD=V(),manI=V(),codD=V(),codI=V(),hit=[{n:'manD',p:manD,r:.85},{n:'manI',p:manI,r:1.0},{n:'antD',p:V(),r:.75},{n:'antI',p:V(),r:.9},{n:'pieD',p:V(),r:.75},{n:'pieI',p:V(),r:.75},{n:'rodD',p:V(),r:.7},{n:'rodI',p:V(),r:.7},{n:'nuc',p:E.nucleo,r:1.0}];
  E.hit=hit;E.manD=manD;E.manI=manI;
  const H=()=>J.her;
  const dist=()=>Math.hypot(H().pos.x-E.pos.x,H().pos.z-E.pos.z);

  // ---- ataques. Los tiempos van en segundos a velocidad 1.
  const luz=(mano,rojo)=>{const p=mano==='R'?manD:mano==='L'?manI:mano==='N'?E.nucleo:mano;const d=J.fx.destello(p,rojo?4.2:3.4,rojo?'#ff4a2a':'#ffd45a',.5,rojo?.785:0);d.sigue=p;J.son.alerta(rojo);if(J.ayuda)J.ayuda(rojo);if(J.aviso)J.aviso(p,rojo)};
  const anillo=(p,max,vel,d,r0=1)=>{const a={p:p.clone(),r:r0,max,vel,d,ok:0};E.ani.push(a);const vida=(max-r0)/vel;J.fx.onda(p,1,'#ffb25a',vida,1.5,k=>(r0+(max-r0)*k)/.93);J.fx.onda(p,r0*2.6,'#ffe6c0',.45,1)};
  const golpea=(p,r,d,tipo,f)=>{const D=Math.hypot(H().pos.x-p.x,H().pos.z-p.z);if(D<r+.35)return H().recibe(d,p,tipo,f);return 0};
  const suelo=(p,r,v=1,col)=>{E.golpeCuerpo(-.7*v,0,0,2.2*v);J.fx.polvo(p,Math.round(12*v),5*v,1.5*v,'#d9dde2',.55);J.fx.rocas(p,Math.round(10*v),col||'#a39c90',6*v,.22*v);J.fx.grieta(p,r*1.35,E.fase>1?1:.15);J.fx.onda(p,r*1.7,'#ffe6c0',.4,.9);J.fx.chispas(p,Math.round(16*v),'#ffb648',8*v);J.son.piedra(v);const D=Math.hypot(H().pos.x-p.x,H().pos.z-p.z);J.sacude(lim(1.15*v-D*.06,.2,1.2));J.vibra(35*v)};
  const desviado=()=>{E.atur=Math.min(100,E.atur+26*J.dif.fuerza);flash=.7;if(at&&at.par!==false){arranca('rebote')}};
  const base0=()=>({...BA});
  const lado=s=>s>0?'L':'R',otro=s=>s>0?'R':'L';
  const PN=s=>{ // puñetazo al suelo; s=-1 derecha, 1 izquierda (hielo)
    const M=lado(s),N=otro(s),y=s>0?.78:.60;const pun=()=>[TL.x,y,TL.z];const d=()=>lim((TL.z-3)/3.4,0,1);
    return {T:2.75,lock:.80,av:1.0,k:[[0,BA],[.62,{h:[0,-.05,-.35],hr:[-.05,0,0],t:[-.38,-s*-.55,0],[M]:[s*2.9,9.4,-.9],[N]:[-s*2.6,3.4,2.2]},'io'],[.95,{h:[0,-.02,-.4],hr:[-.06,0,0],t:[-.44,s*.6,0],[M]:[s*2.8,9.8,-1.2],[N]:[-s*2.6,3.4,2.3]},'lin'],
      [1.10,()=>({h:[0,-.95-.45*d(),.5+.3*d()],hr:[.30+.12*d(),0,0],t:[.72+.18*d(),-s*.38,0],c:[-.3,0,0],[M]:pun(),[N]:[-s*3.0,3.2,-.4]}),'in'],[1.95,()=>({h:[0,-1.0-.45*d(),.5+.3*d()],hr:[.30+.12*d(),0,0],t:[.74+.18*d(),-s*.38,0],c:[-.3,0,0],[M]:pun(),[N]:[-s*3.0,3.0,-.4]}),'lin'],[2.75,BA]],
      ev:[[.06,()=>J.son.carga()],[.66,()=>luz(M,0)],[.80,()=>{J.fx.aviso(W(TL.x,0,TL.z),1.9,(1.10-.80)/E.v)}],[1.10,()=>{const p=s>0?manI:manD;const g=golpea(p,1.75,27,'para',9);suelo(p,1.7,1,s>0&&E.fase<3?'#9fd8f2':0);if(s>0&&E.fase<3)J.son.hielo();if(g===2)desviado()}]]}};
  const BAR=()=>{const a=(g,y=.95,r=5.0)=>[Math.sin(g)*r,y,Math.cos(g)*r],c=(tw,g,y)=>({h:[0,-1.35,.25],hr:[.25,tw*.35,0],t:[.62,tw*.75,0],c:[-.35,-tw*.5,0],L:a(g,y),R:[-3.0,3.0,-.6]});
    return {T:2.7,lock:.85,par:true,k:[[0,BA],[.70,{h:[0,-.75,-.2],hr:[.06,.35,0],t:[.28,.85,0],c:[-.1,-.8,0],L:[5.0,2.6,-1.6],R:[-2.2,3.6,2.4]},'io'],[.98,{h:[0,-.85,-.2],hr:[.08,.4,0],t:[.32,.95,0],c:[-.1,-.8,0],L:[4.9,2.2,-2.0],R:[-2.2,3.6,2.4]},'lin'],
      [1.12,()=>c(.75,1.45,1.0),'in'],[1.22,()=>c(.35,.75,.85),'lin'],[1.32,()=>c(-.1,.0,.85),'lin'],[1.42,()=>c(-.5,-.75,.95),'lin'],[1.56,()=>c(-.75,-1.2,1.5),'out'],[2.0,()=>c(-.7,-1.15,1.5)],[2.7,BA]],
      ev:[[.06,()=>J.son.carga()],[.70,()=>luz('L',0)],[1.10,()=>J.son.zum(1)]],
      act:(t,dt)=>{if(t>1.08&&t<1.46){J.fx.polvo(T.copy(manI).setY(0),2,2.5,1.1);const g=segm(codI,manI,1.15)?H().recibe(23,E.pos,'para',10):0;if(g===2)desviado()}}}};
  const PIS=()=>({T:2.25,lock:.9,k:[[0,BA],[.75,{h:[.55,-.10,-.2],hr:[-.06,0,-.05],t:[-.05,.25,0],fD:[-1.2,2.5,1.3,1,-.25],R:[-3.6,3.6,.2],L:[3.6,3.8,.6]},'io'],[.95,{h:[.55,-.06,-.2],hr:[-.07,0,-.05],t:[-.08,.25,0],fD:[-1.2,2.7,1.3,1,-.3],R:[-3.7,3.8,.2],L:[3.7,4.0,.6]},'lin'],[1.06,{h:[.0,-.75,.3],hr:[.12,0,0],t:[.40,0,0],fD:[-1.2,0,1.2,1,0],R:[-3.0,2.4,1.4],L:[3.0,2.7,1.4]},'in'],[1.6,{h:[0,-.65,.3],hr:[.1,0,0],t:[.36,0,0],fD:[-1.2,0,1.2,1,0],R:[-3.0,2.4,1.4],L:[3.0,2.7,1.4]}],[2.25,{...BA,fD:[-1.2,0,1.0,1,0]}]],
      ev:[[.05,()=>J.son.carga()],[.62,()=>luz(hit[4].p,0)],[1.06,()=>{const p=W(-1.2,0,1.4);golpea(p,1.5,24,'suelo',9);suelo(p,1.5,.9);anillo(p,13.5,9.5,14)}]],fin:()=>{pies.D.p.copy(W(-1.2,0,1.0));pies.D.yaw=E.yaw}});
  const DOB=()=>{const d=()=>lim((TL.z-3)/3.4,0,1);const f=()=>({h:[0,-1.25-.4*d(),.7],hr:[.38,0,0],t:[.86,0,0],c:[-.35,0,0],R:[TL.x-.75,.60,TL.z],L:[TL.x+.85,.78,TL.z]});
    return {T:3.1,lock:1.05,av:1.2,interr:1.15,k:[[0,BA],[.85,{h:[0,.02,-.4],hr:[-.1,0,0],t:[-.45,0,0],c:[-.2,0,0],R:[-1.4,10.6,-.3],L:[1.5,10.7,-.3]},'io'],[1.25,{h:[0,.05,-.45],hr:[-.12,0,0],t:[-.52,0,0],c:[-.2,0,0],R:[-1.2,10.8,-.7],L:[1.3,10.9,-.7]},'lin'],[1.40,f,'in'],[2.35,f],[3.1,BA]],
      ev:[[.05,()=>J.son.carga()],[.75,()=>luz(T.copy(manD).lerp(manI,.5).clone(),1)],[1.05,()=>J.fx.aviso(W(TL.x,0,TL.z),3.1,.35/E.v,1)],[1.40,()=>{const p=T.copy(manD).lerp(manI,.5).setY(0).clone();golpea(p,2.9,36,'rojo',13);suelo(p,3,1.5);anillo(p,11,10,13,2);if(E.fase>2)J.des.crater(p,1.6)}]]}};
  const ESQ=()=>({T:2.9,lock:3,interr:1.0,k:[[0,BA],[.75,{h:[0,-.15,0],hr:[-.05,0,0],t:[-.32,.35,0],c:[-.45,0,0],L:[2.7,10.3,.4],R:[-3.2,2.6,.6]},'io'],[1.5,{h:[0,-.10,0],hr:[-.05,0,0],t:[-.36,.35,0],c:[-.45,0,0],L:[2.6,10.6,.3],R:[-3.2,2.5,.6]}],[2.05,{h:[0,-.5,.1],t:[.35,-.1,0],L:[3.2,3.4,2.4],R:[-2.8,2.8,1]},'out'],[2.9,BA]],
      ev:[[.45,()=>luz('L',0)],[1.0,()=>{J.son.hielo(1);J.fx.onda(E.pos,9,'#9fe4ff',.7);const n=E.fase>=3?10:8;for(let i=0;i<n;i++){const r=i?entre(1.4,6.5):0,a=i*2.4+entre(-.4,.4);const w=.85+i*.13;J.tras(i*.13/E.v,()=>{const p=V(H().pos.x+H().v.x*.35+Math.cos(a)*r,0,H().pos.z+H().v.z*.35+Math.sin(a)*r);const R=Math.hypot(p.x,p.z);if(R>14.8)p.multiplyScalar(14.8/R);J.fx.aviso(p,1.25,.95);J.fx.esquirla(p,.95,()=>{golpea(p,1.2,15,'suelo',5);J.fx.rocas(p,6,'#a5dcf5',4.5,.2);J.fx.polvo(p,5,2.5,.8);J.fx.grieta(p,1.2);J.son.hielo(.55);J.sacude(.22)})})}}]]});
  const RAY=()=>{const pt=V();let on=0,tick=0;return {T:4.6,lock:9,sinpar:1,k:[[0,BA],[.9,{h:[0,-.2,-.3],hr:[-.1,0,0],t:[-.45,0,0],c:[-.4,0,0],R:[-4.2,4.4,-.8],L:[4.2,4.5,-.8]},'io'],[1.25,{h:[0,-.35,.0],hr:[.0,0,0],t:[.12,0,0],c:[.1,0,0],R:[-4.0,3.4,-.6],L:[4.0,3.5,-.6]},'in'],[3.7,{h:[0,-.45,.0],hr:[.02,0,0],t:[.18,0,0],c:[.1,0,0],R:[-4.0,3.2,-.6],L:[4.0,3.3,-.6]},'lin'],[4.6,BA]],
      ev:[[.05,()=>J.son.carga()],[.5,()=>luz('N',1)],[1.25,()=>{on=1;J.son.rayo();const a=H().pos;const s=Math.random()<.5?-1:1,l=loc(a);W(l.x+s*3.6,0,Math.max(3,l.z*.7),pt)}],[3.7,()=>{on=0;J.fx.rayo(pt,pt,0,0)}]],
      act:(t,dt)=>{if(t<1.25&&t>.4)for(let i=0;i<2;i++){const p=E.nucleo.clone().add(V(entre(-2,2),entre(-2,2),entre(0,2)));J.fx.iman(p,()=>E.nucleo,'#ff9a2e')}
        if(!on)return;const a=H().pos;T.subVectors(a,pt).setY(0);const L=T.length();pt.addScaledVector(T.normalize(),Math.min(L,(3.5+E.fase*.35)*dt));pt.y=.03;
        J.fx.rayo(E.nucleo,pt,.30+Math.sin(t*50)*.04,1);J.fx.chispas(pt,2,'#ffb040',6);J.fx.brasa(pt);tick-=dt;J.sacude(.16);if((on+=dt)>1.14){on=1;J.fx.grieta(pt,.9,1)}
        if(tick<0&&Math.hypot(a.x-pt.x,a.z-pt.z)<.95){tick=.45;H().recibe(12,pt,'rojo',3)}},
      fin:()=>J.fx.rayo(pt,pt,0,0)}};
  const SAL=()=>{let a,b;return {T:3.2,lock:1.0,k:[[0,BA],[.70,{h:[0,-1.75,-.3],hr:[.3,0,0],t:[.5,0,0],c:[-.5,0,0],R:[-2.8,1.6,-1.6],L:[2.8,1.8,-1.6]},'io'],[.85,{h:[0,-1.8,-.3],hr:[.3,0,0],t:[.5,0,0],c:[-.5,0,0],R:[-2.8,1.5,-1.6],L:[2.8,1.7,-1.6]},'lin'],[1.05,{h:[0,.15,0],hr:[-.1,0,0],t:[-.4,0,0],R:[-2.2,10.2,.2],L:[2.2,10.3,.2]},'out'],[1.55,{h:[0,-.1,0],hr:[0,0,0],t:[-.35,0,0],R:[-1.8,10.4,.2],L:[1.8,10.5,.2]}],[1.72,{h:[0,-1.75,.4],hr:[.35,0,0],t:[.8,0,0],c:[-.3,0,0],R:[-1.4,.6,3.3],L:[1.5,.78,3.3]},'in'],[2.5,{h:[0,-1.7,.4],hr:[.35,0,0],t:[.78,0,0],c:[-.3,0,0],R:[-1.4,.6,3.3],L:[1.5,.78,3.3]}],[3.2,BA]],
      ev:[[.05,()=>J.son.carga()],[.45,()=>luz(E.cabeza,1)],[.85,()=>{a=E.pos.clone();T.subVectors(H().pos,a).setY(0);const L=T.length();b=a.clone().addScaledVector(T.normalize(),lim(L-3.0,0,11));const R=Math.hypot(b.x,b.z);if(R>8.5)b.multiplyScalar(8.5/R);J.fx.aviso(b.clone().add(W(0,0,3.2).sub(E.pos)),3.4,.87/E.v,1);J.fx.polvo(a,14,5,1.6);J.son.pisada(1);J.sacude(.4)}],
        [1.72,()=>{E.alto=0;E.pos.y=0;const p=W(0,0,3.2);golpea(p,3.3,34,'rojo',13);suelo(p,3.4,1.6);anillo(p,14,10.5,14,2);J.fx.grieta(E.pos,3,1);J.des.crater(p,1.75)}]],
      act:t=>{if(a&&t<1.72){const k=lim((t-.85)/.87,0,1);E.pos.lerpVectors(a,b,k);E.alto=Math.sin(k*Math.PI)*4.2}else E.alto=0}}};
  // tres grietas de fuego que corren por la arena
  const FIS=()=>{const f=()=>({h:[0,-1.55,.7],hr:[.40,0,0],t:[.88,0,0],c:[-.5,0,0],R:[-.85,.60,4.3],L:[.95,.78,4.3]});
    return {T:3.0,lock:.95,interr:1.0,k:[[0,BA],[.80,{h:[0,.02,-.4],hr:[-.1,0,0],t:[-.48,0,0],c:[-.2,0,0],R:[-2.6,10.2,-.6],L:[2.7,10.3,-.6]},'io'],[1.15,{h:[0,.05,-.45],hr:[-.12,0,0],t:[-.55,0,0],c:[-.2,0,0],R:[-1.4,10.8,-.9],L:[1.5,10.9,-.9]},'lin'],[1.30,f,'in'],[2.3,f],[3.0,BA]],
      ev:[[.05,()=>J.son.carga()],[.70,()=>luz(E.cabeza,1)],[1.30,()=>{const p=W(0,0,4.3);golpea(p,2.0,28,'rojo',11);suelo(p,2.2,1.4);J.son.rompe();J.des.crater(p,1.35,9);for(const a of [-.44,0,.44])J.des.grieta(p,E.yaw+a,12,3.4)}]]}};
  // embestida: corre a ciegas; si choca con una columna se la echa encima
  const EMB=()=>{let a,b,L=1,col=null,x=0,fue=0,listo=0;const C0={h:[0,-1.25,-.5],hr:[.30,.35,0],t:[.42,.45,0],c:[-.55,-.6,0],R:[-2.3,2.6,-1.0],L:[1.9,3.6,2.0]},C1={h:[0,-1.05,.5],hr:[.42,.30,0],t:[.50,.45,0],c:[-.65,-.6,0],R:[-2.6,3.0,-1.7],L:[1.7,4.0,2.3]};
    return {T:4.2,lock:1.0,emb:1,k:[[0,BA],[.60,C0,'io'],[1.05,{...C0,h:[0,-1.35,-.85]},'lin'],[1.22,C1,'in'],[3.3,C1],[4.2,BA]],
      ev:[[.05,()=>{J.son.carga();J.son.rugido(.7)}],[.55,()=>luz(E.cabeza,1)],[1.05,()=>{a=E.pos.clone();let g=E.yaw;const sal=g=>{const d=V(Math.sin(g),0,Math.cos(g)),q=a.dot(d);return d.multiplyScalar(-q+Math.sqrt(q*q-a.lengthSq()+16.2*16.2)).add(a)};
          const s=sal(g);let m=.36;for(const c of J.mundo.columnas)if(c.viva){const q=Math.abs(angulo(Math.atan2(c.x,c.z)-Math.atan2(s.x,s.z)));if(q<m){m=q;col=c}}
          b=col?V(col.x,0,col.z).multiplyScalar(16.2/Math.hypot(col.x,col.z)):s.multiplyScalar(12.2/16.2);E.yaw=Math.atan2(b.x-a.x,b.z-a.z);L=Math.max(1,a.distanceTo(b));listo=1;J.son.pisada(1);J.fx.polvo(a,12,4,1.4)}]],
      act:(t,dt)=>{if(!listo||t<1.05||fue)return;const v=11*E.v;x=Math.min(L,x+Math.min(v,(t-1.0)*45)*dt);E.pos.lerpVectors(a,b,x/L);if(Math.random()<dt*20)J.fx.polvo(E.pos,2,2.5,1);J.sacude(.22);
        const h=H(),dx=h.pos.x-E.pos.x,dz=h.pos.z-E.pos.z;if(at.i!==9&&Math.hypot(dx,dz)<2.1&&dx*Math.sin(E.yaw)+dz*Math.cos(E.yaw)>-.6){if(h.recibe(32,E.pos,'rojo',13)||h.inv>0)at.i=9}
        if(x>=L){fue=1;if(col){const p=V(col.x,3,col.z);J.mundo.tumba(col,Math.atan2(col.x,col.z)+entre(-.5,.5),q=>{J.fx.polvo(q,7,4,1.5,'#d9dde2',.5);J.fx.rocas(q,5,'#a39c90',5,.24);J.son.piedra(.8);J.sacude(.35)});J.fx.rocas(p,22,'#a8a196',8,.3);J.fx.polvo(p,14,5,1.6,'#d9dde2',.55);J.fx.destello(p,2.2,'#ffe2b0',.2);J.son.rompe();J.son.piedra(1.6);J.sacude(1.3);J.pausa_golpe(.12);J.lento(.3,.5);J.vibra([60,30,90]);J.dice('¡Se estrelló! Pégale con todo');
              const de=b.clone(),ha=b.clone().multiplyScalar(11.4/16.2);soltar();E.est='aturdido';E.poner(ARR,.55);E.t=1.7;E.atur=66;E.reb={de,ha,t:0};E.yaw=Math.atan2(b.x,b.z);E.vira=E.yaw+Math.PI}
          else{J.fx.polvo(E.pos,14,5,1.5);J.son.pisada(1.2);E.t=Math.max(E.t,3.2)}}}}};
  const REB=()=>({T:1.5,lock:0,debil:1,k:[[0,{}],[.16,{h:[0,-.35,-.8],hr:[-.22,.2,0],t:[-.4,.3,0],c:[-.4,0,0],R:[-4.2,6.2,-.6],L:[4.2,6.0,-.6]},'out'],[.8,{h:[0,-.6,-.6],hr:[-.1,.15,0],t:[-.12,.2,0],c:[-.1,0,0],R:[-3.8,3.4,-.2],L:[3.8,3.6,-.2]}],[1.5,BA]],ev:[[0,()=>J.son.rugido(.5)]]});
  const FAB={punD:()=>PN(-1),punI:()=>PN(1),barr:BAR,piso:PIS,doble:DOB,esq:ESQ,rayo:RAY,salto:SAL,rebote:REB,fisura:FIS,embestida:EMB};
  E.FAB=FAB;
  function segm(a,b,r){const p=H().pos,ax=a.x,az=a.z,dx=b.x-ax,dz=b.z-az,k=lim(((p.x-ax)*dx+(p.z-az)*dz)/(dx*dx+dz*dz||1),.25,1);return Math.hypot(p.x-ax-dx*k,p.z-az-dz*k)<r+.35&&mez(a.y,b.y,k)<2.7}
  function arranca(n){if(at&&at.fin&&typeof at.fin==='function')at.fin();Object.assign(prev,copia(P));at=FAB[n]();atN=n;at.i=0;E.at=at;E.atN=n;E.est='ataque';E.t=0;mezT=.22;return at}
  E.arranca=arranca;
  E.poner=(b,m=.35)=>{Object.assign(prev,copia(P));base=b;E.t=0;mezT=m};
  const soltar=()=>{const a=at;at=E.at=null;if(a&&typeof a.fin==='function')a.fin();J.fx.rayo(T,T,0,0)};
  E.quieto=()=>{soltar();E.est='quieto';E.poner(BA,.4);cd=(E.sigue?.18:[0,1.15,.80,.5][E.fase])*J.dif.pausa};
  function elige(){
    const d=dist(),l=loc(H().pos),op=[];const add=(n,w)=>w>0&&op.push([n,n===ult?w*.25:w]);
    if(E.guion&&E.guion.length)return E.guion.shift();
    if(d<7){add(l.x<0?'punD':'punI',3);add('barr',2.4);add('piso',d<4?2.6:1.4)}else add('piso',2.4);
    if(E.fase>=2){add('doble',d<7.5?2:0);add('esq',d>6?2.6:1.3);add('rayo',d>4.5?2:.5)}
    if(E.fase>=3){add('salto',d>5?2.6:1.2);add('fisura',d>4?2.8:1.6);if(d>4.2)add('embestida',3.2)}
    let s=op.reduce((a,b)=>a+b[1],0)*Math.random();for(const [n,w] of op)if((s-=w)<=0)return n;return op[0][0]}

  // ---- blancos y daño
  E.blanco=()=>{
    if(E.blancoCine)return E.blancoCine;
    const g=(n,hu,ex)=>{const b=hit.find(z=>z.n===n);return {n,p:b.p,vivo:()=>sup(b),hueso:h[hu],...ex}};
    const sup=b=>{const f=J.her.pos,d=V(f.x-b.p.x,0,f.z-b.p.z).normalize();return b.p.clone().addScaledVector(d,b.n==='nuc'?.0:b.r*.62)};
    if(at&&at.interr&&E.t<at.interr&&E.t>.2)return atN==='esq'?g('manI','maI',{corta:1}):g('manD','maD',{corta:1});
    if(E.est==='aturdido'||E.fase>1){const l=loc(J.her.pos);if(l.z>.5)return g('nuc','pecho',{crit:1.5})}
    const a=hit[4].p.distanceTo(J.her.pos)<hit[5].p.distanceTo(J.her.pos);return g(a?'pieD':'pieI',a?'peD':'peI',{crit:1.25})};
  E.cerca=p=>{let m=null,d0=99;for(const b of hit){if(b.p.y>2.9&&b.n!=='nuc'||b.p.y>3.6)continue;const d=Math.hypot(b.p.x-p.x,b.p.z-p.z)-b.r;if(d<d0){d0=d;m=b}}return m};
  E.alcance=(p,r)=>{let m=null,d0=0;for(const b of hit){const y=Math.max(0,Math.abs(b.p.y-1.1)-.7),d=Math.hypot(b.p.x-p.x,b.p.z-p.z,y)-b.r-r;if(d<d0){d0=d;m=b}}return m&&{...m,crit:m.n==='nuc'?1.5:1}};
  E.toca=(p,r)=>hit.some(b=>b.p.distanceTo(p)<b.r+r*.6);
  E.dana=(d,p,o={})=>{
    if(!['quieto','ataque','aturdido'].includes(E.est))return;
    if(at&&at.interr&&o.blanco&&o.blanco.corta&&E.t<at.interr){E.atur+=24*J.dif.fuerza;J.dice('¡Interrumpido!');J.lento(.2,.35);J.fx.destello(p,3,'#7ff5ea',.4);arranca('rebote')}
    {const l=loc(p),q=o.peso?1.9*(.6+.4*Math.min(1,o.peso)):o.lanza?1.1:.65,al=lim(p.y/5,.25,1);E.golpeCuerpo(-q*al*(l.z>-.5?1:-1),lim(l.x*.35,-1,1)*-q*.8,lim(l.x*.35,-1,1)*q*.5,-q*.7)}
    d*=(o.crit||1)*(E.est==='aturdido'?1.6:1)*(at&&at.debil?1.2:1);
    if(E.est!=='aturdido')E.atur=Math.min(100,E.atur+(o.aturde||3)*(J.pod.red&&o.lanza&&!o.vuelve?1.8:1)*J.dif.fuerza);
    E.vida-=d;flash=o.peso||o.lanza?.55:.3;const pe=o.peso||0;
    J.fx.chispas(p,pe?34:16,'#ffb648',pe?10:7);J.fx.chispas(p,pe?14:6,E.fase>1?'#ff7a1e':'#ffe0a0',4,{vida:1.6,tam:1.4});if(pe)J.fx.rocas(p,6,E.fase>1?'#ff9a3a':'#b9742f',5,.13);if(p.distanceTo(manI)<1.6&&E.fase<3){J.fx.rocas(p,5,'#a5dcf5',4.5,.14);J.son.hielo(.35)}
    J.fx.destello(p,pe?1.9:1.1,'#ffd28a',.16,Math.random()*3);J.son.carne(pe);J.sacude(pe?.6:o.lanza?.35:.22);J.pausa_golpe(pe?.11:o.lanza?.07:.045);J.vibra(pe?40:15);
    const min=E.max*UMB[E.fase];if(E.vida<=min){E.vida=min;aListo()}
    else if(E.atur>=100&&E.est!=='aturdido'){soltar();E.est='aturdido';E.poner(ARR,.45);E.atur=100;J.son.rugido(.7);J.dice('¡Aturdido! Pégale con todo');J.lento(.3,.5);J.tras(.4,()=>suelo(manD,1.3,.8))}
  };
  // ola y fuego del ancla
  E.ola_=(p,r,d)=>{let m=null,b=r;for(const x of hit){if(x.p.y>3)continue;const q=Math.hypot(x.p.x-p.x,x.p.z-p.z)-x.r;if(q<b){b=q;m=x}}if(m)E.dana(d,m.p.clone(),{peso:.5,aturde:8})};
  let qT=0;const qP=V();E.quema=(s,p)=>{if(!['quieto','ataque','aturdido'].includes(E.est))return;qT=Math.min(4.5,qT+s);qP.copy(p).sub(E.pos)};
  const arde=dt=>{if(qT<=0)return;if(!['quieto','ataque','aturdido'].includes(E.est)){qT=0;return}qT-=dt;E.vida-=9*(J.pod.brasa?1.9:1)*J.dif.fuerza*dt;if(Math.random()<dt*20)J.fx.brasa(T.copy(qP).add(E.pos).add(U.set(entre(-.4,.4),entre(-.2,.6),entre(-.4,.4))),'#ff8a2a',1.5);const min=E.max*UMB[E.fase];if(E.vida<=min){E.vida=min;aListo()}};
  function aListo(){qT=0;soltar();E.est='listo';E.listo=true;E.poner(ARR,.5);E.ani.length=0;J.son.rugido(1);J.lento(.22,.7);J.sacude(.8);J.listo();J.tras(.45,()=>suelo(manD,1.4,.9))}
  // empuja a quien esté dentro de las piernas o los puños
  E.empuja=(p,r)=>{const L=[[hit[4].p,.72],[hit[5].p,.72]];if(manD.y<2.2)L.push([manD,.72]);if(manI.y<2.2)L.push([manI,.92]);if(E.est==='aturdido'||E.est==='listo'||E.est==='dormido'){L.push([W(0,0,.2),1.5]);L.push([W(-.9,0,-1),.9])}
    if(E.est==='muerto')for(let i=0;i<6;i++)L.push([W(0,0,1-i*1.7),1.5]);
    for(const [c,R] of L){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||.01,m=R+r-d;if(m>0){p.x+=dx/d*m;p.z+=dz/d*m}}};

  E.ponFase=n=>{E.reb=null;E.fase=n;E.vida=E.max*UMB[n-1];E.atur=0;E.listo=false;E.ani.length=0;o.peto.visible=n<2;o.hielo.visible=n<3;E.v=([0,1,1.1,1.2][n])*J.dif.vel;E.blancoCine=null;E.alto=0;E.pos.y=0;E.guion=n===1?['punD','piso','barr','punI']:n===2?['doble','rayo','esq']:['embestida','fisura','punD','salto'];o.mat.userData.u.uTinte.value.set(n===3?'#ff6a20':'#ffb060')};
  E.ubica=(x,z,yaw)=>{E.pos.set(x,0,z);E.yaw=yaw;for(const s of ['D','I']){const f=pies[s];f.p.copy(W(s==='D'?-1.15:1.15,0,s==='D'?-.1:.15));f.yaw=yaw;f.t=1;f.y=0}};

  // ---- paso a paso
  E.paso=dt=>{
    const v=E.est==='ataque'?E.v:1;E.t+=dt*v;const yo=E.pos;
    if(E.est==='quieto'){
      cd-=dt;const d=dist(),a=Math.atan2(H().pos.x-yo.x,H().pos.z-yo.z),da=angulo(a-E.yaw);E.yaw+=lim(da,-1.15*E.v*dt,1.15*E.v*dt);
      const s=d>5.4?1:d<3.4?-.55:0;if(s&&Math.abs(da)<1.1){yo.x+=Math.sin(E.yaw)*s*1.75*E.v*dt;yo.z+=Math.cos(E.yaw)*s*1.75*E.v*dt;const R=Math.hypot(yo.x,yo.z);if(R>8.2){const k=Math.max(8.2,R-3.5*dt)/R;yo.x*=k;yo.z*=k}}
      if(H().vivo&&cd<=0&&Math.abs(da)<.55&&!J.quieto){const n=elige();ult=n;E.sigue=!E.sigue&&E.fase>=2&&Math.random()<(E.fase===3?.6:.35);arranca(n)}
    }else if(E.est==='ataque'){
      const t=E.t;if(t<at.lock){const a=Math.atan2(H().pos.x-yo.x,H().pos.z-yo.z);E.yaw+=lim(angulo(a-E.yaw),-1.7*E.v*dt,1.7*E.v*dt);loc(H().pos,TL);
        TL.x+=0;const r=Math.hypot(TL.x,TL.z);let g=Math.atan2(TL.x,TL.z);g=lim(g,-.6,.6);const r2=lim(r,3.2,6.4);if(at.av&&r>6.0&&t<.8){yo.x+=Math.sin(E.yaw)*2.6*E.v*dt;yo.z+=Math.cos(E.yaw)*2.6*E.v*dt}TL.set(Math.sin(g)*r2,0,Math.cos(g)*r2)}
      const A=at;while(at===A&&A.i<A.ev.length&&t>=A.ev[A.i][0]){A.ev[A.i++][1]()}
      if(at===A&&A.act)A.act(t,dt);if(at===A&&t>=A.T)E.quieto();
    }else if(E.est==='aturdido'){if(E.reb){const q=E.reb;q.t=Math.min(1,q.t+dt/.75);const k=1-(1-q.t)**2;E.pos.lerpVectors(q.de,q.ha,k);E.yaw=E.vira+Math.PI*(1-suave(q.t));if(q.t>=1)E.reb=null}E.atur=Math.max(0,100-E.t/5.2*100);if(E.t>5.2){E.atur=0;E.quieto();cd=.7;J.son.rugido(.6)}}
    for(let i=E.ani.length-1;i>=0;i--){const a=E.ani[i];a.r+=a.vel*dt;const d=Math.hypot(H().pos.x-a.p.x,H().pos.z-a.p.z);if(!a.ok&&Math.abs(d-a.r)<.5){const g=H().recibe(a.d,a.p,'suelo',6);if(g||H().inv>0)a.ok=1}if(a.r>=a.max)E.ani.splice(i,1)}
    arde(dt);pose(dt);aplica(dt);
  };
  function pose(dt){
    let r;if(E.est==='ataque'&&at)r=cuadro(Pa,at.k,E.t,BA);
    else{r=mezcla(Pa,BA,base,1);const f=E.est==='muerto'||E.est==='dormido'?.15:1,s=Math.sin(J.t*1.5);r.h[1]+=s*.05*f;r.t[0]+=s*.025*f;if(base===BA||base===RUG){r.R[1]+=s*.12;r.L[1]+=Math.sin(J.t*1.5+.6)*.12}
      if(E.est==='listo'){r.t[1]+=Math.sin(J.t*2.2)*.05}}
    if(E.curva){const k=E.curva(E.t);if(k)r=mezcla({},r,k,1)}
    const k=mezT>0?suave(E.t/mezT):1;mezcla(P,k<1?copia(prev):r,r,k);
  }
  E.dejarPrev=()=>Object.assign(prev,copia(P));
  function pasos(dt){
    const lib=E.est==='quieto'||E.reb||E.est==='ataque'&&E.alto<=0&&atN!=='salto'&&atN!=='piso';
    for(const s of ['D','I']){const f=pies[s],g=pies[s==='D'?'I':'D'];W(s==='D'?-1.15:1.15,0,(s==='D'?-.1:.15)+(E.est==='ataque'&&atN==='embestida'&&E.t>1.1&&E.t<3.1?1.3:0),T);
      if(E.alto>0||atN==='salto'&&at&&E.t>.85){f.p.copy(T);f.yaw=E.yaw;f.t=1;f.y=0;continue}
      if(f.t<1){f.t=Math.min(1,f.t+dt/(atN==='embestida'&&E.est==='ataque'&&E.t>1.05||E.reb?.17:.46)*E.v);const k=suave(f.t);f.b.copy(T);f.p.lerpVectors(f.a,f.b,k);f.yaw=f.ya+angulo(E.yaw-f.ya)*k;f.y=Math.sin(k*Math.PI)*.75;
        if(f.t>=1){f.y=0;J.son.pisada(.8);const d=f.p.distanceTo(H().pos);J.sacude(lim(.34-d*.02,.04,.34));J.fx.polvo(f.p,6,2.4,1)}}
      else if(lib&&g.t>=1&&(f.p.distanceTo(T)>.75||Math.abs(angulo(E.yaw-f.yaw))>.42)){f.t=0;f.a.copy(f.p);f.ya=f.yaw}}
  }
  function aplica(dt){
    const r=o.raiz;E.pos.y=E.alto||0;r.rotation.y=E.yaw;r.updateMatrix();r.matrixWorld.copy(r.matrix);pasos(dt);
    {let q=dt;while(q>1e-6){const d=Math.min(q,1/90);q-=d;for(let i=0;i<4;i++){gv[i]+=(-g[i]*(i===3?120:85)-gv[i]*(i===3?13:10))*d;g[i]=lim(g[i]+gv[i]*d,-.35,.35)}}}
    // al caminar carga el peso sobre la pierna de apoyo
    an=amor(an,E.est==='quieto'?(pies.D.t<1?Math.sin(pies.D.t*3.1416):0)-(pies.I.t<1?Math.sin(pies.I.t*3.1416):0):0,7,dt);
    const c=h.cad,polR=W(-.7,.15,-.85).sub(E.pos).normalize(),polL=W(.7,.15,-.85).sub(E.pos).normalize();
    const LA=TAL.ant+.55,alc=(TAL.bra+LA)*.985;let ox=0,oy=0,oz=0;
    const tronco=()=>{c.position.set(P.h[0]+ox+an*.34,Math.max(.75,c.bind.y+P.h[1]+oy+g[3]-Math.abs(an)*.10),P.h[2]+oz+g[0]*.8);c.rotation.set(P.hr[0]+g[0]*.3,P.hr[1]+g[1]*.4-an*.10,P.hr[2]+g[2]*.5+an*.05);pon(c);h.lomo.rotation.set(P.t[0]*.4+g[0]*.4,P.t[1]*.45+g[1]*.4+an*.09,g[2]*.4-an*.05);pon(h.lomo);h.pecho.rotation.set(P.t[0]*.6+g[0]*.6,P.t[1]*.55+g[1]*.6+an*.10,g[2]*.5-an*.04);pon(h.pecho)};
    // si un puño no alcanza su objetivo, el cuerpo se inclina lo que falte
    for(let i=0;i<3;i++){tronco();let mx=0;for(const [b,m] of [['brD',P.R],['brI',P.L]]){U.copy(h[b].position).applyMatrix4(h.pecho.matrixWorld);W(...m,T);T.sub(U);const f=T.length()-alc;if(f>mx){mx=f;T.normalize().multiplyScalar(Math.min(f,1.6)).applyAxisAngle(Y1,-E.yaw);J._d=T.clone()}}if(mx<.01||E.est==='muerto')break;ox+=J._d.x;oy+=J._d.y*(J._d.y>0?.15:1);oz+=J._d.z}
    // cabeza
    h.cuello.rotation.set(P.c[0]*.3,0,0);pon(h.cuello);const hp=H().pos;T.setFromMatrixPosition(h.cuello.matrixWorld);U.set(hp.x-T.x,hp.y+1-T.y,hp.z-T.z);
    const vivo=E.est!=='muerto'&&E.est!=='dormido',yw=vivo?lim(angulo(Math.atan2(U.x,U.z)-E.yaw)-P.hr[1]-P.t[1],-.8,.8):0,pt=vivo?lim(-Math.atan2(U.y,Math.hypot(U.x,U.z)),-.2,.75):0;
    E.cy=amor(E.cy||0,yw,4,dt);E.cp=amor(E.cp||0,pt,4,dt);h.cabeza.rotation.order='YXZ';h.cabeza.rotation.set(lim(E.cp-(P.hr[0]+P.t[0])*.8,-.75,.6)+P.c[0]*.6,E.cy,0);pon(h.cabeza);E.cabeza.set(0,.7,.55).applyMatrix4(h.cabeza.matrixWorld);
    // piernas
    for(const [s,mu,pi,pe,f,pp] of [[1,'muI','piI','peI',pies.I,P.fI],[-1,'muD','piD','peD',pies.D,P.fD]]){
      const w=pp[3],g=pp[4]*w;T.copy(f.p);T.y=f.y+(E.alto||0);let yaw=f.yaw;if(w>0){W(pp[0],pp[1],pp[2],U);T.lerp(U,w);yaw=f.yaw+angulo(E.yaw-f.yaw)*w}
      T.y+=.5+Math.max(0,Math.sin(g))*.35;U.set(s*.28,.02,1).applyAxisAngle(Y1,yaw);ik(h[mu],h[pi],T,U,1,TAL.mus,TAL.esp);eu.set(g,yaw+s*.14,0,'YXZ');mira(h[pe],q.setFromEuler(eu))}
    ik(h.brD,h.anD,W(P.R[0]+g[1]*1.2,P.R[1]+(E.est==='quieto'?g[0]*1.2:0),P.R[2]-an*.75,T),polR,-1,TAL.bra,LA);ik(h.brI,h.anI,W(P.L[0]+g[1]*1.2,P.L[1]+(E.est==='quieto'?g[0]*1.2:0),P.L[2]+an*.75,T),polL,-1,TAL.bra,LA);
    for(const k of ['maD','maI']){h[k].rotation.set(0,0,0);pon(h[k])}
    manD.set(0,-.55,0).applyMatrix4(h.maD.matrixWorld);manI.set(0,-.55,0).applyMatrix4(h.maI.matrixWorld);
    codD.setFromMatrixPosition(h.anD.matrixWorld);codI.setFromMatrixPosition(h.anI.matrixWorld);
    hit[2].p.lerpVectors(codD,manD,.55);hit[3].p.lerpVectors(codI,manI,.55);hit[4].p.set(0,-.1,.15).applyMatrix4(h.peD.matrixWorld);hit[5].p.set(0,-.1,.15).applyMatrix4(h.peI.matrixWorld);
    hit[6].p.setFromMatrixPosition(h.piD.matrixWorld);hit[7].p.setFromMatrixPosition(h.piI.matrixWorld);E.nucleo.set(0,.65,1.05).applyMatrix4(h.pecho.matrixWorld);
    flash=Math.max(0,flash-dt*5);const u=o.mat.userData.u;u.uGolpe.value=flash*.10;u.uT.value=J.t;u.uGri.value=amor(u.uGri.value,E.est==='dormido'?0:[0,.06,.5,.92][E.fase]*(E.apaga?E.brillo:.35+.65*(E.brillo??1)),1.6,dt);o.matH.userData.u.uGolpe.value=flash*.15;
    const vv=E.brillo??1;u.uLuz.value=vv*(E.est==='aturdido'||E.est==='listo'?1.1+Math.sin(J.t*9)*.5:E.fase===3?1.6+Math.sin(J.t*5)*.3:1.1);
    J.luzN.position.copy(E.nucleo);J.luzN.intensity=(E.fase>1?26:0)*vv*(1+Math.sin(J.t*7)*.15);
    if(E.fase===3&&vivo&&Math.random()<dt*22)J.fx.brasa(Math.random()<.5?manI:E.nucleo,'#ff8a2a',1.6,2);
  }
  E.suelo=suelo;E.aplica=aplica;
  return E;
}
