// Escenas: llegada, los tres remates y el final. Cada una es una lista de tiempos y una cámara.
import * as THREE from 'three';
import {V,lim,mez,suave,amor} from './huesos.js';
import {entre} from './forma.js';
import {crearForja} from './luna.js';
import {BA,ARR,DOR,RUG,CAE} from './jefe.js';

const TIRO=[[0,4],[.36,16.5],[.47,18.5],[.55,22],[.72,25.5],[1.05,30]],CLAVA=[[0,2],[.14,8],[.28,16],[.36,19],[.46,23.4],[.60,25],[1,26.5]];
export function crearEscenas(J){
  const H=J.her,E=J.jefe,PO=H.poses,fx=J.fx,son=J.son;let act=null;
  const rel=(x,y,z)=>E.W(x,0,z).setY(y); // punto relativo al jefe
  // cam: [[t, pos fn|V, look fn|V, fov, corte]]
  function corre(ev,cam,T,fin){act={t:0,i:0,ev:ev.sort((a,b)=>a[0]-b[0]),cam,T,fin};J.barras(true);document.getElementById('salta').hidden=true}
  const lee=p=>typeof p==='function'?p():p;
  const cab=V(),cara=(x,y,z)=>()=>{cab.set(0,.105,.05).applyMatrix4(H.o.h.cabeza.matrixWorld);const s=Math.sin(H.yaw),c=Math.cos(H.yaw);return V(cab.x+s*z+c*x,cab.y+y,cab.z+c*z-s*x)}; // punto respecto a la cara de Yrsa
  const C={get activa(){return !!act},
    salta(){if(!act||!act.salta)return;const f=act.salta;act=null;f()},
    paso(dt){if(!act)return;const a=act;a.t+=dt;while(act===a&&a.i<a.ev.length&&a.t>=a.ev[a.i][0])a.ev[a.i++][1]();if(act===a&&a.t>=a.T){act=null;J.barras(false);H.pose=null;H.cine=null;H.mira=null;H.gesto=null;a.fin&&a.fin()}},
    camara(p,l){if(!act)return 0;const c=act.cam;let i=0;while(i<c.length-1&&act.t>=c[i+1][0])i++;const a=c[i],b=c[i+1];
      if(b&&!b[4]){const k=suave((act.t-a[0])/(b[0]-a[0]));p.copy(lee(a[1])).lerp(lee(b[1]),k);l.copy(lee(a[2])).lerp(lee(b[2]),k);return mez(a[3],b[3],k)}
      p.copy(lee(a[1]));l.copy(lee(a[2]));return a[3]}};
  const enFrente=(z,x=0)=>{const p=E.W(x,0,z);H.pon(p.x,p.z,Math.atan2(E.pos.x-p.x,E.pos.z-p.z));H.impulso.set(0,0,0);H.v.set(0,0,0);H.est='libre';H.cola=null;H.escudo=0;H.enFuria=0};
  const quieta=()=>{H.cine=()=>{H.v.set(0,0,0);H.est='libre'}};
  const tomaArma=()=>{H.arma=H.va.e='mano'};

  // ---------- llegada: la historia, y el mar devuelve a los ahogados
  const TX=0,TZ=-8.1;C.sitio=[TX,TZ];C.dormido=DOR;
  C.llegada=corta=>{
    E.ponFase(1);E.ubica(TX,TZ,0);E.est='dormido';E.poner(DOR,0);E.brillo=.12;E.o.mat.userData.u.uGolpe.value=0;H.reinicia();H.pon(0,9.5,Math.PI);quieta();
    const fin=()=>{H.gesto=null;H.pose=null;H.cine=null;J.barras(false);J.lema('');J.quieto=false;J.empiezaAhogados()};
    corre([[.3,()=>J.habla('n1')],[6.8,()=>J.habla('n2')],[13.0,()=>J.habla('n3')],[19.3,()=>J.habla('n4')],
      [20.6,()=>{J.ahog.sale(0,1);son.carga();J.sacude(.35)}],[22.4,()=>son.ahogado(1)],
      [23.5,()=>{J.habla('y1');H.gesto={fuerza:.35}}]],
      [[0,()=>V(-6,1.0,17),()=>V(-14,12,-10),48],[3.5,()=>V(-4.4,1.2,15.2),()=>V(-1,4.4,-3),46],[6.7,()=>V(-3.4,1.2,14.6),()=>V(-.5,3.4,-3),44],
       [6.71,()=>H.pos.clone().add(V(1.15,1.45,-1.55)),()=>H.pos.clone().add(V(0,1.42,0)),34,1],[12.9,()=>H.pos.clone().add(V(.45,1.62,-1.25)),()=>H.pos.clone().add(V(0,1.60,0)),30],
       [12.91,()=>H.anc.position.clone().add(V(-.75,-.25,-1.05)),()=>H.anc.position.clone().add(V(0,.12,0)),36,1],[16.5,()=>H.anc.position.clone().add(V(-.85,.30,-1.0)),()=>H.anc.position.clone().add(V(.02,.38,0)),36],[19.2,cara(-.55,-.10,1.05),cara(0,-.04,0),36],
       [19.21,()=>H.pos.clone().add(V(2.3,1.55,1.9)),()=>H.pos.clone().add(V(-.9,1.0,-4)),50,1],[23.4,()=>H.pos.clone().add(V(1.9,1.35,1.4)),()=>H.pos.clone().add(V(-.9,1.15,-4)),46],
       [23.41,cara(.34,-.02,.95),cara(0,-.02,0),32,1],[26.4,cara(.28,-.01,.86),cara(0,-.01,0),30],[26.41,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[27.1,()=>J.camNormal(1),()=>J.camNormal(2),58]],
      27.1,fin);
    if(corta){act.t=19.2;act.i=act.ev.findIndex(e=>e[0]>=19.2)}
    document.getElementById('salta').hidden=false;act.salta=()=>{if(act)act=null;son.calla();if(!J.ahog.vivos().length)J.ahog.sale(0,1);fin()}};

  // ---------- Talos despierta
  C.intro=()=>{
    E.ponFase(1);E.ubica(TX,TZ,0);E.est='dormido';E.poner(DOR,0);E.brillo=.12;E.o.mat.userData.u.uGolpe.value=0;tomaArma();H.escudo=0;H.furia=Math.min(H.furia,60);H.inv=1;H.cola=null;H.est='libre';H.impulso.set(0,0,0);H.v.set(0,0,0);{const p=E.W(0,0,11.5);H.pon(p.x,p.z,Math.PI)}quieta();
    corre([[.2,()=>{son.pisada(1);J.sacude(.5);H.gesto={fuerza:.2}}],[1.1,()=>{E.brillo=1;son.carga();J.sacude(.4);fx.chispas(E.cabeza,20,'#ffb040',4)}],
      [1.8,()=>{son.hielo(1);J.sacude(.5);for(let i=0;i<4;i++)fx.rocas(E.W(entre(-2,2),0,entre(-1,2)).setY(entre(1,5)),8,'#a5dcf5',5,.22);E.poner(BA,1.3);son.pisada(1)}],
      [3.3,()=>{E.poner(RUG,.45);son.rugido(1.2);J.sacude(1);fx.onda(E.pos,14,'#ffd9a0',.9);J.titulo('Talos','El guardián de bronce, hijo de la fragua del Olimpo')}],
      [5.3,()=>{E.poner(BA,.8)}],[5.7,()=>J.habla('t1')],[11.1,()=>{J.habla('y2');H.gesto={fuerza:.45}}]],
      [[0,()=>H.pos.clone().add(V(1.2,1.5,2.6)),()=>rel(0,3.6,0),50],[1.0,()=>H.pos.clone().add(V(1.0,1.45,2.2)),()=>rel(0,3.8,0),48],
       [1.01,()=>rel(-1.3,2.5,7.2),()=>E.cabeza.clone(),34,1],[1.8,()=>rel(-1.2,2.4,6.9),()=>E.cabeza.clone(),32],[3.2,()=>rel(-1.8,1.2,9.5),()=>E.cabeza.clone().setY(6.2),52],[5.4,()=>rel(-1.2,1.3,10.6),()=>rel(0,6.0,0),54],
       [5.41,()=>rel(2.6,4.6,7.4),()=>E.cabeza.clone(),40,1],[11.0,()=>rel(1.5,3.9,6.6),()=>E.cabeza.clone(),36],
       [11.01,cara(-.36,-.04,.95),cara(0,-.02,0),32,1],[13.6,cara(-.28,-.02,.88),cara(0,-.01,0),30],[13.61,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[14.3,()=>J.camNormal(1),()=>J.camNormal(2),58]],
      14.3,()=>{H.gesto=null;J.lema('');E.brillo=1;E.quieto();J.empieza()});
    document.getElementById('salta').hidden=false;act.salta=()=>{son.calla();H.gesto=null;E.brillo=1;H.pose=null;H.cine=null;J.barras(false);J.lema('');J.titulo('');E.quieto();J.empieza()};
  };

  // ---------- remate 1: le arranca el peto
  const rem1=()=>{
    enFrente(6.2);tomaArma();E.poner(ARR,.2);let pl=null;
    const centro=()=>E.W(0,0,0).setY(4.2),pecho=()=>E.nucleo;
    H.cine=dt=>{H.v.set(0,0,0);H.est='libre'};
    const clavo={p:E.nucleo,vivo:()=>V(0,.70,1.18).applyMatrix4(E.o.h.pecho.matrixWorld),hueso:E.o.h.pecho,cine:()=>{son.carne(1);son.metal(1);J.sacude(.8);J.pausa_golpe(.1);fx.chispas(E.nucleo,50,'#ffb648',10);fx.destello(E.nucleo,3,'#ffd27a',.3)}};
    corre([[0,()=>{H.actua(H.filma('tira',TIRO),.18)}],
      [.55,()=>{E.blancoCine=clavo;H.suelta()}],
      [1.0,()=>{H.actua(H.jala(PO.TIR1,PO.TIR2,1.2,.42),.22);J.habla('y3');H.gesto={fuerza:1}}],[1.0,()=>son.carga()],
      [1.35,()=>{J.vibra(30);J.sacude(.35);fx.chispas(E.nucleo,24,'#ff8a2a',5)}],[1.7,()=>{J.sacude(.5);J.vibra(40);fx.chispas(E.nucleo,40,'#ff8a2a',7);son.metal(.8)}],
      [2.25,()=>{ // el peto se desprende como pieza suelta
        const m=pl=new THREE.Mesh(E.o.peto.geometry,E.o.mat);m.castShadow=true;m.matrixAutoUpdate=false;J.esc.add(m);J.piezas.push(m);E.o.peto.visible=false;
        const hb=E.o.h.pecho,M0=hb.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(-hb.bind.x,-hb.bind.y,-hb.bind.z));
        const p0=V(),q0=new THREE.Quaternion(),s=V();const G=new THREE.Matrix4().makeTranslation(0,6.2,.9);M0.clone().multiply(G).decompose(p0,q0,s);const d=E.W(3.4,0,17.6),ax=V(1,.2,.35).normalize(),qq=new THREE.Quaternion();let t=0;
        const Gi=G.clone().invert();m.userData.paso=dt=>{t=Math.min(1,t+dt/1.5);const p=p0.clone().lerp(d,t);p.y=mez(p0.y,.55,t)+Math.sin(t*Math.PI)*5;qq.setFromAxisAngle(ax,t*7.3);m.matrix.compose(p,qq.multiply(q0),s).multiply(Gi);m.matrixWorldNeedsUpdate=true;if(t>=1&&!m.userData.fin){m.userData.fin=1;m.userData.paso=null;son.metal(1.2);son.piedra(.9);J.sacude(.6);fx.polvo(d,14,4,1.4)}};
        son.rompe();J.sacude(1.2);J.lento(.25,.7);J.vibra([60,40,90]);J.pausa_golpe(.12);fx.chispas(E.nucleo,90,'#ff9a2e',13);fx.rocas(E.nucleo,22,'#b9742f',8,.2);fx.onda(E.pos,8,'#ffb060',.6);E.fase=2;E.poner(RUG,.35);son.rugido(1);H.llamar()}],
      [3.2,()=>{H.gesto=null;H.actua(PO.B,.3)}],[3.9,()=>{E.poner({...RUG,t:[-.45,0,0],c:[-.6,0,0]},.4);son.rugido(.8);J.habla('t3');J.sacude(1);fx.onda(E.pos,15,'#ff9a40',.9);J.titulo('Corazón de icor','La sangre de los dioses arde. Lánzale el ancla al pecho')}],[5.4,()=>E.poner(BA,.5)]],
      [[0,()=>rel(-2.2,1.7,9.4),()=>rel(.3,2.8,1),52],[.55,()=>rel(-1.9,1.6,9.0),()=>rel(.3,3.1,1),50],[.56,()=>rel(-9.4,1.5,6.6),()=>rel(0,2.55,3.3),48,1],[2.2,()=>rel(-8.2,1.3,6.9),()=>rel(0,2.4,3.6),43],[2.9,()=>rel(-7.4,1.2,9.0),()=>rel(0,4.4,1.5),58],[3.8,()=>rel(-1.2,1.3,10.6),()=>rel(0,6.2,0),52],[5.4,()=>rel(-.8,1.4,11.2),()=>rel(0,6.1,0),54],[6.1,()=>J.camNormal(1),()=>J.camNormal(2),55]],
      6.1,()=>{tomaArma();E.ponFase(2);E.quieto();J.fase(2)});
  };
  // ---------- remate 2: revienta el hielo del brazo
  const rem2=()=>{
    enFrente(6.0,1.2);tomaArma();E.poner(ARR,.2);quieta();
    const hom=()=>V(1.95,7.3,.5).sub(E.o.h.brI.bind).applyMatrix4(E.o.h.brI.matrixWorld);
    const bl={p:V(),vivo:hom,hueso:E.o.h.brI,cine:()=>{son.hielo(1.2);son.carne(1);J.sacude(.8);J.pausa_golpe(.1);const p=hom();fx.chispas(p,40,'#9fe8ff',9);fx.rocas(p,14,'#a5dcf5',6,.25)}};
    const trozos=n=>{for(const p of [hom(),E.codI||E.manI,E.manI]){fx.rocas(p,n,'#a5dcf5',7,.32);fx.chispas(p,30,'#bff2ff',9)}};
    corre([[0,()=>H.actua(H.filma('tira',TIRO.map(x=>[x[0]*.91,x[1]])),.18)],[.5,()=>{bl.p.copy(hom());E.blancoCine=bl;H.suelta()}],
      [1.0,()=>H.actua(H.vibra(PO.TRI,1.5),.3)],[1.1,()=>{H.gesto={fuerza:1,abre:.3};son.furia();fx.chispas(H.anc.position,40,'#4df0e0',6)}],
      [1.7,()=>{son.hielo(1);J.sacude(.5);trozos(5)}],[2.15,()=>{E.o.hielo.visible=false;trozos(26);son.hielo(1.5);son.rompe();J.sacude(1.3);J.lento(.22,.8);J.vibra([60,40,100]);J.pausa_golpe(.12);fx.destello(hom(),3.2,'#bff2ff',.35);fx.onda(E.pos,10,'#9fe8ff',.7);E.fase=3;E.poner({...RUG,L:[4.2,5.4,1.0]},.4);H.llamar()}],
      [2.75,()=>J.habla('y4')],[3.0,()=>{H.gesto=null;H.actua(PO.B,.3)}],[4.35,()=>J.habla('t4')],[3.7,()=>{E.poner({...RUG,R:[-3.4,8.6,.6],L:[3.4,8.8,.6],t:[-.4,0,0]},.45);son.rugido(1.5);J.sacude(1.2);fx.onda(E.pos,16,'#ff6a20',.9);J.titulo('La furia de la fragua','Ya nada lo enfría')}],[6.2,()=>E.poner(BA,.5)]],
      [[0,()=>rel(3.2,1.7,9.2),()=>rel(.8,2.9,1),52],[.52,()=>rel(3.0,1.6,8.9),()=>rel(.8,3.2,1),50],[.53,()=>rel(9.6,1.6,6.4),()=>rel(1.0,2.9,3.0),50,1],[2.1,()=>rel(8.6,1.4,6.8),()=>rel(1.0,2.8,3.2),45],[3.0,()=>rel(7.0,1.2,9.4),()=>rel(.4,4.6,1),58],[3.6,()=>rel(1.0,1.2,10.6),()=>rel(0,6.6,0),54],[6.6,()=>rel(.6,1.3,11.4),()=>rel(0,6.3,0),55],[7.4,()=>J.camNormal(1),()=>J.camNormal(2),55]],
      7.4,()=>{tomaArma();E.ponFase(3);E.quieto();J.fase(3)});
  };
  // ---------- remate 3: el clavo del tobillo, como en el mito
  const rem3=()=>{
    tomaArma();E.poner({...BA,h:[0,-.7,0],t:[.45,0,0],c:[.3,0,0],R:[-2.6,2.4,1.6],L:[2.6,2.6,1.4]},.5);for(const s of ['D','I']){const f=E.pies[s];f.p.copy(E.W(s==='D'?-1.15:1.15,0,s==='D'?-.1:.15));f.yaw=E.yaw}
    const ini=E.W(-2.5,0,7.0),fin=E.W(-3.05,0,.35);H.pon(ini.x,ini.z,E.yaw+Math.PI);
    const clavo=()=>V(-.85-.47,.52,-.04).sub(E.o.h.peD.bind).applyMatrix4(E.o.h.peD.matrixWorld);let k=0,gush=0;
    H.cine=dt=>{H.est='libre';if(k<1){k=Math.min(1,k+dt/1.15);const p=ini.clone().lerp(fin,k);H.v.copy(fin).sub(ini).divideScalar(1.15);H.pos.x=p.x;H.pos.z=p.z;H.yaw=k<.8?Math.atan2(fin.x-ini.x,fin.z-ini.z):H.mirarA(clavo());if(k>=1)H.v.set(0,0,0)}else{H.v.set(0,0,0);H.yaw=H.mirarA(clavo())}
      if(gush){const p=clavo();for(let i=0;i<3;i++){const d=E.W(-1,0,.1).sub(E.pos).multiplyScalar(entre(2,5));d.y=entre(2,6);fx.chispas(p,1,i?'#ff8a1e':'#ffc860',2,{dir:d.multiplyScalar(.5),tam:1.8,vida:1.5})}}};
    corre([[1.15,()=>{H.gesto={fuerza:1,abre:.5};H.actua(H.filma('salto',CLAVA,{dos:[.9]}),.14)}],
      [1.63,()=>{son.carne(1);son.metal(1.3);J.pausa_golpe(.16);J.lento(.15,.7);J.sacude(1);J.vibra([70,30,70]);fx.chispas(clavo(),80,'#ffb040',11);fx.destello(clavo(),1.5,'#ffd27a',.3)}],
      [2.0,()=>{H.actua(H.jala({...PO.BAJO,dos:[0]},PO.TIR2,.35,.7),.2);son.rompe();gush=1;J.sacude(.8);fx.onda(clavo(),4,'#ffb040',.5)}],
      [2.7,()=>{H.actua({...PO.CLV.esq,...PO.B},.3);son.rugido(1.2);E.poner({...RUG,h:[0,-.6,0],t:[-.1,.3,0]},.6);J.sacude(.6)}],
      [3.05,()=>J.habla('y5')],[2.9,()=>{H.gesto={fuerza:.3};const a=H.pos.clone(),b=E.W(-5.6,0,5.6);let q=0;H.cine=dt=>{H.est='libre';q=Math.min(1,q+dt/1.0);H.v.copy(b).sub(a).multiplyScalar(q<1?1:0);H.pos.x=mez(a.x,b.x,q);H.pos.z=mez(a.z,b.z,q);H.yaw=q<.85?Math.atan2(b.x-a.x,b.z-a.z):H.mirarA(E.pos);if(gush)fx.chispas(clavo(),2,'#ff8a1e',4,{tam:1.6})};H.pose=null}],
      [3.9,()=>{E.poner(ARR,.7);J.tras(.55,()=>{E.suelo(E.manD,1.6,1.1)});gush=.5}],
      [5.2,()=>{E.est='muerto';E.poner(CAE,1.25);son.rugido(.8);gush=0}],
      [6.35,()=>{son.piedra(2);son.metal(1);son.trueno();J.sacude(1.6);J.vibra([120,40,160]);J.lento(.35,.6);for(let i=0;i<4;i++){const p=E.W(entre(-2,2),0,-2.5-i*1.9);fx.polvo(p,16,6,2.2);fx.rocas(p,12,'#a39c90',8,.3);fx.grieta(p,3.2,.6)}fx.onda(E.W(0,0,-4),15,'#ffe6c0',.9)}],
      [5.0,()=>J.habla('t5')],[7.6,()=>{E.apaga=1;H.gesto=null}],
      [8.0,()=>{const p=H.pos;H.pon(p.x,p.z,H.mirarA(E.W(0,0,-5)));quieta();H.actua(H.vibra(PO.TRI),.8);son.furia();for(let i=0;i<9;i++)J.tras(i*.16,()=>{for(let j=0;j<14;j++)fx.iman(E.nucleo.clone().add(V(entre(-1.4,1.4),entre(-.4,.6),entre(-1.4,1.4))),()=>H.punta,'#ffa030')})}],
      [9.5,()=>{J.titulo('Sangre de Talos','Yrsa se queda con su poder');son.victoria();J.sacude(.4);fx.destello(H.punta,1.6,'#ffc060',.7);fx.onda(H.pos,7,'#ffb040',.8);H.enFuria=.01;J.pod.fuego=1}],[10.3,()=>J.habla('n5')],
      [12.3,()=>{H.actua(H.vibra(PO.REZ),.7)}],[12.9,()=>{son.trueno();J.relampago();J.sacude(.5);J.ojos(1)}],[14.5,()=>J.habla('n6')],[17.9,()=>{J.habla('y6')}],[15.6,()=>{son.trueno();J.relampago()}]],
      [[0,()=>rel(-5.2,.9,8.5),()=>rel(-2.4,1.4,3),50],[1.2,()=>rel(-6.3,.9,3.3),()=>rel(-2.2,1.45,.2),52],[1.5,()=>rel(-5.8,.8,2.8),()=>rel(-2.0,1.2,.2),48],[2.6,()=>rel(-5.0,.7,1.9),()=>rel(-1.7,1.1,.2),40],[2.61,()=>rel(-6.5,1.2,11.5),()=>rel(-1.2,4.6,0),54,1],[4.9,()=>rel(-8.8,1.4,10.0),()=>rel(-1,4.0,-.5),56],[6.5,()=>rel(-11.0,1.9,4.6),()=>rel(0,2.2,-3.0),58],[7.8,()=>rel(-10.6,2.2,3.6),()=>rel(0,1.6,-3.4),56],
       [7.81,()=>H.pos.clone().add(E.W(1.6,0,3.2).sub(E.pos)).setY(.9),()=>H.pos.clone().setY(1.6),42,1],[12.0,()=>H.pos.clone().add(E.W(2.2,0,3.6).sub(E.pos)).setY(1.0),()=>H.pos.clone().setY(1.75),44],
       [12.4,()=>H.pos.clone().add(V(1.0,1.2,4.2)),()=>V(-8,40,-150),50],[17.7,()=>H.pos.clone().add(V(.8,1.2,4.6)),()=>V(-8,52,-150),46],[17.71,cara(.32,-.04,.95),cara(0,-.02,0),34,1],[21.2,cara(.26,-.02,.84),cara(0,-.01,0),30]],
      21.2,()=>{J.lema('');J.gana()});
  };
  // ================= capítulo 2
  const cab2=e=>V(0,.12,.06).applyMatrix4(e.h.cabeza.matrixWorld),ante=(e,x,y,z)=>()=>{const p=cab2(e),s=Math.sin(e.yaw),c=Math.cos(e.yaw);return V(p.x+s*z+c*x,p.y+y,p.z+c*z-s*x)},de=(x,y,z)=>()=>H.pos.clone().add(V(x,y,z));
  const salta=f=>{document.getElementById('salta').hidden=false;act.salta=()=>{act=null;son.calla();H.gesto=null;H.pose=null;H.cine=null;J.barras(false);J.lema('');J.titulo('');f()}};
  C.u={corre,cara,ante,de,salta,quieta,tomaArma};
  // llega al bosque
  C.bosque=()=>{const B=J.bos;H.reinicia();H.pon(B.cx(B.z0),B.z0,Math.PI);H.pos.x=B.cx(B.z0);quieta();const x=B.cx(B.z0),fin=()=>{H.gesto=null;J.lema('');J.empiezaSendero()};
    corre([[.5,()=>J.habla('n9')],[6.5,()=>{J.relampago();son.trueno()}],[9.9,()=>{J.habla('y8');H.gesto={fuerza:.35}}]],
      [[0,()=>V(x+5,10,B.z0+14),()=>V(B.cx(80),2.2,68),50],[5.4,()=>V(x+1.5,5.2,B.z0+10),()=>V(B.cx(80),2.6,68),46],[5.41,de(2.1,1.0,-2.6),de(-.3,1.35,0),40,1],[9.6,de(1.3,1.4,-2.0),de(-.05,1.48,0),36],[9.61,cara(.34,-.02,.95),cara(0,-.02,0),32,1],[12.7,cara(.26,-.01,.84),cara(0,-.01,0),30],[12.71,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[13.4,()=>J.camNormal(1),()=>J.camNormal(2),58]],13.4,fin);salta(fin)};
  // las dos esperan en el claro
  C.cazadoras=()=>{const A=J.ahog,h=()=>A.todos[4],k=()=>A.todos[5];tomaArma();H.escudo=0;H.cola=null;H.est='libre';H.impulso.set(0,0,0);H.v.set(0,0,0);H.pon(0,10.2,Math.PI);J.bos.cierra(2);A.entraCaza();quieta();const fin=()=>{H.gesto=null;J.lema('');J.empiezaCaza()};
    corre([[.3,()=>{son.carga();J.sacude(.3)}],[2.3,()=>J.habla('r2')],[7.9,()=>J.habla('s2')],[11.0,()=>{J.habla('y10');H.gesto={fuerza:.3}}],[12.3,()=>{J.titulo('Artemisa y Skadi','Dos cazadoras y una sola presa');son.golpazo();fx.onda(h().pos,6,'#dce8ff',.8);fx.onda(k().pos,6,'#8fd8ff',.8)}]],
      [[0,()=>V(3.0,1.3,14.2),()=>V(-.6,1.5,-4),52],[2.2,()=>V(1.9,1.25,12.6),()=>V(-.6,1.4,-4),44],[2.21,()=>ante(h(),-.75,-.22,1.9)(),()=>ante(h(),.05,-.12,0)(),36,1],[7.7,()=>ante(h(),-.40,-.05,1.15)(),()=>ante(h(),.02,-.05,0)(),32],[7.71,()=>ante(k(),.65,-.30,1.7)(),()=>ante(k(),-.05,-.10,0)(),36,1],[10.8,()=>ante(k(),.38,-.10,1.15)(),()=>ante(k(),-.02,-.04,0)(),32],[10.81,cara(.34,-.02,.95),cara(0,-.02,0),32,1],[12.2,cara(.28,-.01,.86),cara(0,-.01,0),30],[12.21,()=>V(-1.4,.55,2.4),()=>V(-.8,1.75,-7),52,1],[14.6,()=>V(-1.0,.65,3.6),()=>V(-.8,1.7,-7),54],[14.61,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[15.1,()=>J.camNormal(1),()=>J.camNormal(2),58]],15.1,fin);salta(fin)};
  // se rinden, confiesan y entregan la flecha
  let cu=null;const cuervos=()=>{if(!cu){cu=[0,1].map(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#030406',side:2,fog:false}),al=s=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute([0,0,.35,s*1.1,0,.25,0,0,-.35,s*1.1,0,.25,s*2.3,0,-.35,s*.9,0,-.30,0,0,-.35,s*1.1,0,.25,s*.9,0,-.30],3));return new THREE.Mesh(b,m)},c=new THREE.Mesh(new THREE.ConeGeometry(.22,1.9,6).rotateX(Math.PI/2),m);g.a=[al(1),al(-1)];g.add(...g.a,c);J.esc.add(g);return g})}cu.forEach((g,i)=>{g.visible=true;let t=0;g.userData.paso=dt=>{t+=dt;const p=-5.5+t*3.1-i*1.9;g.scale.setScalar(.72);g.position.set(p,12.6+Math.sin(t*.8+i)*.4+i*.9,-20-i);g.rotation.y=Math.PI/2;const f=Math.sin(t*7+i*2)*.6;g.a[0].rotation.z=f;g.a[1].rotation.z=-f;if(t>9)g.visible=false};J.piezas.push(g)})};
  C.finCaza=()=>{const A=J.ahog,h=A.todos[4],k=A.todos[5];A.caza.limpia();fx.limpia();tomaArma();J.barras(true);for(const [e,x,z,y] of [[h,-1.15,-1.9,.25],[k,1.25,-2.1,-.25]]){e.pos.set(x,0,z);e.yaw=y;e.vel.set(0,0,0);e.imp.set(0,0,0);e.alto=0;if(e.est!=='rendida')e.est='rendida';e.t=2;e.gol=0}H.est='libre';H.vivo=1;H.pon(0,1.5,Math.PI);quieta();
    H.forja=[0,0,0];let F=null;const ACERO=H.ancMat.userData.u,T0=14.8,q=(t,f)=>[T0+t,f],W=(a,b,c)=>()=>V(a,b,c);
    const fin=()=>{H.gesto=null;H.forja=null;ACERO.uGolpe.value=0;if(F)F.fin();h.sinArma=1;J.lema('');J.pod.luna=1;J.ganaBosque()};
    // ---- la forja: el arco sube, se derrite bajo la luna y abraza el ancla en tres golpes
    const base=V(),alto=V(),ej=V(),ob=V(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),eu=new THREE.Euler();let ft=0,cal=0,ver=0,hilo=0,pv=0;
    const ancla=(y,s=V())=>s.set(0,y,0).applyMatrix4(H.anc.matrixWorld);
    const listo=()=>{F=crearForja(J,h.o.arma.geometry);F.v.uK.value=0;J.calienta(F.g);H.luna.malla.visible=true;J.calienta(H.luna.malla)};
    const prende=()=>{F.v.uK.value=1;F.arco.position.copy(h.o.arma.position);F.arco.quaternion.copy(h.o.arma.quaternion);F.arco.scale.copy(h.o.arma.scale);base.copy(F.arco.position);qa.copy(F.arco.quaternion);h.sinArma=1;ft=0;
      F.cada=dt=>{ft+=dt;const a=F.arco,t=ft;ancla(.52,ob);ancla(0,F.uc.B.value);ej.set(0,1,0).transformDirection(H.anc.matrixWorld);F.uc.Y.value.copy(ej);
        // sube despacio, vuela y se queda flotando detrás del ancla
        const s1=suave(lim(t/1.7,0,1)),s2=suave(lim((t-1.7)/1.35,0,1));alto.set(base.x,1.55+Math.sin(t*2.2)*.05,base.z);const x=ob.x,y=ob.y+.16+Math.sin(t*2)*.03,z=ob.z-.34;
        a.position.lerpVectors(base,alto,s1);a.position.set(a.position.x+(x-a.position.x)*s2,a.position.y+(y-a.position.y)*s2+Math.sin(s2*Math.PI)*.9,a.position.z+(z-a.position.z)*s2);
        eu.set(0,t*2.2*(1-s2)+Math.PI/2*s2,Math.PI/2*s2);qb.setFromEuler(eu);a.quaternion.copy(qa).slerp(qb,s1);F.uc.A.value.copy(a.position);
        const d=lim((t-3.35)/1.9,0,1);F.v.uK.value=1-d;F.v.uCal.value=Math.max(.10*s1+.35*lim((t-1.7)/1.3,0,1),lim((t-2.9)/.6,0,1)*.85);
        F.ci=lim((t-3.3)/2.5,0,1);F.ciA=lim((t-3.3)/.3,0,1)*(1-lim((t-5.6)/.3,0,1));
        F.haz.position.set(ob.x,0,ob.z);F.hz=lim((t-2.7)/.7,0,1)*(t<8.6?1:Math.max(0,1-(t-8.6)/1.6))*.9;F.hzB=28*(1-suave(lim((t-2.7)/.75,0,1)));
        F.sel.position.set(0,.03,0);F.sa=lim((t-3.4)/.5,0,1)*(1-lim((t-12.5)/2.5,0,1));F.sk=lim((t-3.4)/1.4,0,1);
        cal=Math.max(0,cal-dt*.62);pv+=(ver-pv)*(1-Math.exp(-9*dt));H.forja[0]=pv;H.forja[1]=cal;H.forja[2]=hilo>0?hilo=Math.max(.8,hilo-dt*2.4):0;ACERO.uTinte.value.set('#9cc4ff');ACERO.uGolpe.value=cal*cal*.55;
        F.p0.copy(ob).setY(ob.y+.2);F.p0.z-=.75;F.luz=t<1.7?0:(5*lim((t-1.7)/1.2,0,1)+12*cal+7*F.hz)*(t<13?1:Math.max(0,1-(t-13)/2));
        if(t>.2&&t<3.3&&Math.random()<dt*46)fx.brasa(V(a.position.x+entre(-.12,.12),a.position.y+entre(-.6,.6)*(.2+s1*.8),a.position.z+entre(-.12,.12)),'#cfe2ff',.8,-.5);
        if(t>3.4&&t<5.5&&Math.random()<dt*60)fx.brasa(V(a.position.x+entre(-.6,.6),a.position.y+entre(-.08,.08),a.position.z),'#e8f2ff',1,-1.2);
        if(cal>.25&&Math.random()<dt*50)fx.brasa(ancla(entre(.3,.75)).add(V(entre(-.4,.4),0,0)),'#dcecff',.9,1.6);
        const l=lim((t-8.55)/.8,0,1);F.lu=l*(1-.8*lim((t-11.0)/.5,0,1))*(1-lim((t-13)/1.2,0,1));F.lk=suave(l);F.luna.position.set(H.pos.x-.05,3.0+l*.25,H.pos.z+2.6);F.luna.rotation.y=0}};
    const golpe=n=>()=>{cal=1;ver=[.52,1,1][n];if(n===2)hilo=3;const p=n===2?ancla(.5):ancla(.55).add(V(n?.38:-.38,0,0));H.gesto={fuerza:1,abre:n===2?.5:.1};fx.destello(p,n===2?1.3:.5,'#e6f0ff',n===2?.4:.24,n*.6);fx.chispas(p,n===2?80:46,'#dcecff',n===2?8:6,{vida:1.5});fx.chispas(p,24,'#8fc0ff',4,{vida:2});fx.onda(H.pos,n===2?9:4.5,'#bcd8ff',n===2?.8:.5,1.1);
      J.sacude([.5,.6,1.1][n]);J.pausa_golpe(n===2?.12:.07);J.vibra(n===2?[60,30,110]:35);son.desvio();son.piedra(n===2?1.1:.5);if(n===2){son.golpazo();J.relampago();son.trueno();fx.polvo(H.pos,12,8,.8)}};
    const alza=()=>{H.actua(H.vibra(PO.TRL,1.3),.34);H.gesto={fuerza:1,abre:.35};son.furia()};
    const estalla=()=>{cal=1;const p=H.punta;J.titulo('Flecha de luna','Tu ancla ahora salta de un enemigo a otro');son.victoria();son.golpazo();J.relampago();J.sacude(1);J.lento(.45,.7);J.vibra([40,30,140]);fx.destello(p,1.7,'#eaf3ff',.6);fx.onda(H.pos,11,'#dcecff',1,1.2);fx.chispas(p,90,'#e6f0ff',9,{vida:1.8});fx.polvo(H.pos,10,8,.8);J.pod.luna=1};
    const pa=(x,y,z)=>()=>ancla(.5).add(V(x,y,z));
    corre([[.2,listo],[.5,()=>J.habla('r5')],[4.5,()=>{J.habla('y11');H.gesto={fuerza:.4}}],[6.1,()=>J.habla('s5')],[10.6,cuervos],[12.6,()=>{J.habla('y12');H.gesto={fuerza:.45}}],
      q(0,()=>{prende();son.carga();son.hielo(.3)}),q(.5,()=>{H.gesto={fuerza:.15};H.actua(H.vibra(PO.FOR,.6),.7)}),q(1.7,()=>{son.lanza();son.zum(0)}),q(2.75,()=>{son.rayo();J.sacude(.3)}),q(3.35,()=>{son.hielo(.5);H.gesto={fuerza:.5}}),q(4.4,()=>son.carga()),
      q(5.75,golpe(0)),q(6.45,golpe(1)),q(7.25,golpe(2)),q(8.05,alza),q(8.55,estalla),q(10.1,()=>{H.gesto={fuerza:.2};J.habla('n10')}),q(17.2,()=>{J.relampago();son.trueno()})],
      [[0,()=>V(2.6,1.5,4.4),()=>V(0,1.0,-1.6),48],[1.6,()=>V(2.2,1.4,3.8),()=>V(0,.95,-1.6),44],[1.61,ante(h,.45,.02,1.15),ante(h,0,-.05,0),34,1],[4.3,ante(h,.30,.02,.95),ante(h,0,-.05,0),31],[4.31,cara(-.34,-.06,.95),cara(0,-.02,0),32,1],[6.0,cara(-.28,-.04,.88),cara(0,-.01,0),30],[6.01,ante(k,-.45,.02,1.15),ante(k,0,-.05,0),34,1],[10.5,ante(k,-.30,.02,.98),ante(k,0,-.05,0),31],[10.51,()=>V(1.6,1.0,6.5),()=>V(-4,17,-60),46,1],[12.4,()=>V(1.6,1.0,6.5),()=>V(2,18,-60),44],[12.41,cara(.34,-.02,.95),cara(0,-.02,0),32,1],[T0-.02,cara(.26,-.01,.84),cara(0,-.01,0),30],
       // el arco se levanta de la nieve
       [T0,()=>V(base.x-.2,.42,base.z+2.1),()=>F?F.arco.position.clone():base.clone(),40,1],[T0+1.95,()=>V(base.x+.3,.95,base.z+2.5),()=>F.arco.position.clone(),44],
       // llega al ancla y se derrite
       [T0+1.96,W(1.35,1.05,-1.15),()=>ancla(.5).lerp(F.arco.position,.45),58,1],[T0+3.3,W(.75,1.25,-1.15),pa(0,.12,0),50],[T0+5.7,W(-.45,1.42,-.95),pa(0,.02,0),40],
       // tres golpes, tres cortes
       [T0+5.71,pa(-.66,.06,-1.30),pa(-.08,.06,0),36,1],[T0+6.40,pa(-.58,.08,-1.18),pa(-.08,.06,0),35],[T0+6.41,pa(.66,.14,-1.28),pa(.08,.06,0),36,1],[T0+7.2,pa(.56,.12,-1.16),pa(.08,.06,0),35],[T0+7.21,W(.1,.42,-1.15),W(0,1.45,1.3),62,1],[T0+8.0,W(.1,.36,-1.35),W(0,1.55,1.3),62],
       // la alza con la luna a la espalda
       [T0+8.01,W(-.7,.32,-1.0),W(0,1.95,1.5),64,1],[T0+11.4,W(.35,.34,-1.6),W(0,2.05,1.5),64],
       // cómo quedó
       [T0+11.41,pa(-1.15,-.10,-1.15),pa(0,-.02,0),40,1],[T0+14.0,pa(.95,.06,-1.25),pa(0,-.02,0),40],
       [T0+14.01,()=>V(-2.0,1.0,4.9),()=>V(0,1.6,0),46,1],[T0+18.6,()=>V(-.6,2.6,9.5),()=>V(0,4.5,-10),52]],T0+18.6,fin);salta(fin)};
  C.remate=n=>{son.zum(1);son.nivel('cine');son.golpazo();J.lento(1,0);{const R=Math.hypot(E.pos.x,E.pos.z);if(R>7){E.reb=null;E.ubica(E.pos.x*6/R,E.pos.z*6/R,Math.atan2(-E.pos.x,-E.pos.z))}}J.des.limpia();(n===1?rem1:n===2?rem2:rem3)()};
  C.corta=()=>{act=null;H.gesto=null;H.forja=null;H.ancMat.userData.u.uGolpe.value=0;J.luzN.intensity=0;J.luzN.color.set('#ff8a2a');son.calla();H.pose=null;H.cine=null;H.mira=null;J.barras(false)};
  return C;
}
