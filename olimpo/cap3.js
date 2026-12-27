// Capítulo 3, El mar de dos dueños: el camino sobre el mar congelado, Bersi, las tres fases, la batalla en el barco y las doce luces.
import * as THREE from 'three';
import {entre,Forja,aro,M,material,enLineal} from './forma.js';
import {V,lim,mez,suave,amor,copia} from './huesos.js';
import {POS} from './cazadoras.js';
import {crearColoso} from './coloso.js';
export const PUN3={1:'el barco hundido',3:'la grieta',5:'Poseidón',6:'la cubierta'};

// una luz: el alma de un compañero
let tex=null;const luzT=()=>{if(tex)return tex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.16,'rgba(255,240,205,.9)');r.addColorStop(.4,'rgba(255,196,110,.26)');r.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=r;g.fillRect(0,0,64,64);tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return tex};
const hazLuz=(esc,t=.5)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:luzT(),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false,color:new THREE.Color(1.7,1.5,1.25)}));s.scale.setScalar(t);s.visible=false;esc.add(s);s.t0=t;return s};

export function crearCap3(J){
  const H=J.her,A=J.ahog,mar=A.mar,fx=J.fx,son=J.son,C=J.cine,K=crearColoso(J),T=V(),U=V();let et=0,f2=0,cot=60,hoT=0,evT=0,sm=0;
  const X={K,PUN3,get etapa(){return et},set etapa(v){et=v},get f2(){return f2},set f2(v){f2=v}};const ui=()=>J.ui,B=()=>J.mar,{corre,cara,ante,de,salta,quieta,tomaArma}=C.u;

  // ---------- Bersi: una luz que ronda el ancla y se enciende antes de cada golpe
  const be=hazLuz(J.esc,.15),bL=new THREE.PointLight('#ffc27a',0,5,1.8);J.esc.add(bL);const bp=V(),bm=V();let bT=0,bA=0,bC=0,fijo=null;
  X.bersi={s:be,get p(){return bp},va(p){fijo=p}};const col0=new THREE.Color(1.6,1.35,1.0),col1=new THREE.Color();
  const pasoB=dt=>{const on=(X.ber??!!J.ui.G.bersi)||!!fijo;be.visible=on;if(!on){bL.intensity=0;return}bT+=dt;bA=Math.max(0,bA-dt*1.5);
    if(fijo)bm.copy(typeof fijo==='function'?fijo():fijo);else{T.set(0,.18,0).applyMatrix4(H.anc.matrixWorld);bm.set(T.x+Math.cos(bT*2.3)*.26,T.y-.12+Math.sin(bT*3.1)*.10,T.z+Math.sin(bT*2.3)*.26)}
    if(!bp.lengthSq()||bp.distanceTo(bm)>14)bp.copy(bm);bp.lerp(bm,1-Math.exp(-9*dt));be.position.copy(bp);const pu=1+.12*Math.sin(bT*6)+bA*1.1;be.scale.setScalar(be.t0*pu*(J.boca('b')>.05?1.35:1));col1.copy(col0);if(bA>0)col1.lerp(bC?new THREE.Color(4,.5,.25):new THREE.Color(3.6,2.5,.6),Math.min(1,bA*1.6));be.material.color.copy(col1);
    bL.position.copy(bp);bL.intensity=(C.activa?.22:.55)*pu;if(Math.random()<dt*9)fx.brasa(bp,'#ffce86',.3,.7)};
  X.avisa=r=>{bA=1;bC=r?1:0};

  // ---------- la Red de Rán, anudada en el ancla
  {const f=new Forja();for(let k=0;k<5;k++){f.mete(aro(.050,.0075,14,6),{m:M(0,.34+k*.034,0,Math.PI/2+(k%2?.35:-.35),0,0),c:'#a8985e',rug:.85,tx:'cuero'});}for(let k=0;k<6;k++){const a=k*1.047;f.mete(aro(.017,.005,10,5),{m:M(Math.sin(a)*.062,.31-(k%2)*.03,Math.cos(a)*.062,0,a,0),c:'#d9b56a',met:1,rug:.3})}
   const m=new THREE.Mesh(f.geo(),material({esc:2,refl:.8}));m.castShadow=false;m.visible=false;H.anc.add(m);X.nudo=m}

  // ---------- caer al agua: el frío te devuelve
  const caer=(x,z)=>{let t=0,vy=1,mo=0;H.cubrir(0);H.v.set(0,0,0);H.impulso.set(0,0,0);H.arma=H.va.e='mano';H.est='libre';H.gesto={fuerza:1,abre:1};const q=H.poses.B;H.actua({...q,h:[0,-.05,0],t:[-.25,0,0],c:[-.35,0,0],R:[-.62,1.75,.10],L:[.62,1.80,.05],a:[-.4,.8,.2],pI:[.8,-.3,-.4],pD:[-.8,-.3,-.4],fI:[.22,.10,.22,-.4],fD:[-.24,.22,-.18,.5]},.16);son.dolor(1);son.zum(1);
    H.cine=dt=>{t+=dt;vy-=17*dt;H.pos.y+=vy*dt;H.inv=.5;if(!mo&&H.pos.y<-.5){mo=1;T.copy(H.pos).setY(-.2);fx.chispas(T,34,'#d6fbff',7,{gr:10});fx.polvo(T,10,4,1,'#d6f2f5',.5);fx.onda(T.setY(.05),3,'#9fe6f2',.5);son.hielo(.8)}if(t<.95)return;H.cine=H.pose=H.gesto=null;H.est='libre';H.inv=1.6;T.set(x(),0,z());J.limite(T,.6);H.pon(T.x,T.z,et===5?H.mirarA(J.jefe.pos):Math.PI);ui().corta(et===5?null:Math.PI);H.vida=Math.max(1,H.vida-15*J.dif.dano);J.rojo(.6);son.herida();J.vibra(80);J.dice('El frío te devuelve al hielo')}};
  const pisaH=()=>H.cine||H.est==='esquiva'||H.est==='rueda'||H.est==='preso'?null:B().enH(H.pos.x,H.pos.z,.30);

  // ---------- el capítulo
  X.empieza=(dir=0)=>{ui().arranca(3);f2=0;J.jefe=A;ui().lugar(3);A.prepMar();K.prepara();K.limpia();X.nudo.visible=!!J.pod.red;ui().sinBarra();ui().juego();J.quieto=true;son.nivel('calma');son.duerme(0);ui().corta();H.reinicia();fijo=null;X.ber=dir?true:!!ui().G.bersi;evT=sm=0;if(dir){et=5;poseidon()}else{et=0;X.ber=false;fijo=B().luzB.clone();bp.copy(fijo);llegada()}};
  X.sigue=p=>{ui().arranca(3);f2=0;J.jefe=A;ui().lugar(3);A.prepMar();K.prepara();K.limpia();X.nudo.visible=!!J.pod.red;son.duerme(0);fijo=null;X.ber=true;et=p.e;f2=p.f2|0;X.reintenta();J.titulo('El mar de dos dueños','Sigues desde '+PUN3[p.e])};
  X.reintenta=()=>{H.reinicia();fijo=null;J.velo(0);const b=B(),en=z=>{H.pon(b.cx(z),z,Math.PI);ui().corta(Math.PI)};ui().juego();J.quieto=false;evT=sm=0;K.limpia();mar.limpia();b.limpia();ui().anforas(0);J.jefe=A;son.nivel('calma');if(et===2)et=1;if(et===4)et=3;
    if(et===0){en(b.z0);X.ber=false;fijo=b.luzB.clone();ui().sinBarra()}else X.ber=true;
    if(et===1){en(76);ui().sinBarra()}else if(et===3){en(59.5);ui().sinBarra()}
    else if(et===5){H.pon(0,9.5,Math.PI);ui().corta(Math.PI);b.cierra(2);A.entraMar();if(f2){mar.fase2();mar.sube(0,-17.4,0,1)}pelea()}
    else if(et===6){alBarco();K.entra();cubierta()}};
  const pelea=()=>{J.quieto=false;et=5;ui().barra('t','Poseidón');son.nivel(f2?3:2);son.golpazo();ui().juego();mar.pelea()};
  const cubierta=()=>{J.quieto=false;et=6;J.jefe=K;ui().barra('t','Poseidón, el mar');son.nivel(3);son.golpazo();ui().juego();K.pelea();ui().consejo('puno','Desvía el puño o esquívalo. Mientras quede en la cubierta, pégale.','Desvía el puño con L o esquívalo. Mientras quede en la cubierta, pégale.',6)};
  const alBarco=()=>{A.limpia();b0();H.pon(0,3.2,Math.PI);ui().corta(Math.PI);ui().anforas(1)};const b0=()=>{B().limpia();B().modo(1)};

  X.paso=dt=>{K.paso(dt);if(J.quieto||C.activa||!H.vivo)return;const b=B(),z=H.pos.z;
    if(et===0){if(z<93)ui().consejo('m0','Hay una luz en uno de los barcos.','Hay una luz en uno de los barcos.',5);if(Math.hypot(H.pos.x-b.luzB.x,z-b.luzB.z)<2.6||z<78)bersi()}
    else if(et===1){if(z<65.8){et=2;b.cierra(1);ui().barra('a','Guerreros ahogados');son.nivel(1);A.empieza(1,[1,0,2],()=>{et=3;ui().marca(3);b.cierra(0);ui().sinBarra();son.nivel('calma');H.vida=Math.min(H.max,H.vida+25);J.dice('El paso se abre')})}}
    else if(et===3){ // lo que nada debajo
      if(z<57)sm=amor(sm,1,1.2,dt);if(!evT&&z<51.5){evT=1;cot=57;hoT=.9;son.nivel(2);J.sacude(1);son.piedra(1.2);son.hielo(1.2);J.vibra([60,40,120]);J.habla('b3');b.corta(cot);J.titulo('','');ui().consejo('m3','¡Corre! El hielo se rompe detrás de ti.','¡Corre! El hielo se rompe detrás de ti.',4)}
      const v=evT?1:0;X.sx=amor(X.sx??b.cx(z),v?b.cx(z-3)+Math.sin(J.t*1.1)*1.6:b.cx(z-5)+Math.sin(J.t*.6)*3,1.6,dt);X.sz=v?amor(X.sz??z,z-2.2+Math.sin(J.t*.9)*2.6,2.2,dt):(X.sz=mez(z+9,z-9,(Math.sin(J.t*.45)+1)/2));b.sombra(X.sx,X.sz,Math.PI+(v?Math.sin(J.t*1.1)*.25:.2),sm*(v?1:.8));
      if(evT){cot=Math.min(cot-3.7*J.dif.vel*dt,z+7.5);b.corta(cot);if((hoT-=dt)<0&&z>25){hoT=1.75*J.dif.pausa+.25;const h=z-7.2-Math.random()*1.5,x=b.cx(h)+entre(-1.9,1.9);fx.aviso(V(x,0,h),1.35,.75,true);J.tras(.75,()=>{if(et===3&&evT){b.abre(x,h,1.2,4);if(!X.v5){X.v5=1;J.tras(.3,()=>J.habla('b5'))}}})}
        if(!H.cine&&H.est!=='esquiva'&&H.est!=='rueda'&&z>b.corte+.55){cot=z-5;b.corta(z-1);caer(()=>b.cx(z-5.5),()=>z-5.5);return}}
      if(pisaH()){const p=z-2.4;caer(()=>b.cx(p),()=>p)}
      if(z<20.5){et=4;evT=0;J.sacude(1.1);son.piedra(1.4);son.nivel('calma');J.dice('Se quedó atrás')}}
    else if(et===4){sm=amor(sm,0,1.4,dt);b.sombra(X.sx,X.sz-=dt*7,Math.PI,sm);if(pisaH()){const p=z-2.4;caer(()=>b.cx(p),()=>p)}if(z<11.8){et=5;J.quieto=true;H.vida=H.max;H.cubrir(0);poseidon()}}
    else if(et===5){const o=pisaH();if(o){if(H.presa)return;const a=Math.atan2(H.pos.x-o.x,H.pos.z-o.z);caer(()=>o.x+Math.sin(a)*(o.r+1.3),()=>o.z+Math.cos(a)*(o.r+1.3))}}};
  X.siempre=pasoB;

  // ---------- escenas
  const suelta=()=>{H.gesto=null;H.pose=null;H.cine=null},fin0=f=>()=>{suelta();J.lema('');f();suelta()};
  const llegada=()=>{const b=B(),x=b.cx(b.z0);H.pon(x,b.z0,Math.PI);quieta();const fin=fin0(()=>{J.quieto=false;ui().juego();son.nivel('calma');ui().corta()});
    corre([[.6,()=>J.habla('n11')],[4.0,()=>{son.lejano()}],[8.6,()=>{J.titulo('El mar de dos dueños','Capítulo 3')}],[9.4,()=>{H.gesto={fuerza:.3}}]],
      [[0,()=>V(x+6,11,b.z0+12),()=>V(b.cx(74),2.5,62),52],[5.2,()=>V(x+2.0,5.6,b.z0+8),()=>V(b.cx(76),2.6,64),46],[5.21,()=>b.luzB.clone().add(V(2.6,.5,3.4)),()=>b.luzB.clone().add(V(-.3,.5,0)),44,1],[8.4,()=>b.luzB.clone().add(V(1.7,.3,2.6)),()=>b.luzB.clone().add(V(-.2,.35,0)),38],[8.41,de(1.9,1.0,-2.4),de(-.2,1.38,0),40,1],[11.6,de(1.2,1.4,-1.9),de(-.05,1.48,0),36],[11.61,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[12.2,()=>J.camNormal(1),()=>J.camNormal(2),58]],12.2,fin);salta(fin)};
  const bersi=()=>{const b=B(),L=b.luzB;J.quieto=true;H.cubrir(0);tomaArma();H.est='libre';H.v.set(0,0,0);H.impulso.set(0,0,0);T.set(L.x+1.9,0,L.z+.9);J.limite(T,.4);H.pon(T.x,T.z,Math.atan2(L.x-T.x,L.z-T.z));quieta();let q=0,t=0;const p0=L.clone(),cl=()=>V(H.pos.x+Math.sin(H.yaw)*.85,1.62,H.pos.z+Math.cos(H.yaw)*.85);
    const fin=fin0(()=>{J.quieto=false;fijo=null;X.ber=true;ui().G.bersi=1;et=1;ui().marca(1);ui().juego();ui().corta();son.nivel('calma')});X.ber=true;fijo=p0;
    corre([[.2,()=>{J.habla('y15');H.gesto={fuerza:.2}}],[2.5,()=>{son.carga();q=1;t=J.t;fijo=()=>{const k=suave((J.t-t)/1.5),c=cl();return T.copy(p0).lerp(c,k).add(U.set(Math.sin(J.t*5)*.10,Math.sin(k*3.14)*.7+Math.sin(J.t*3.7)*.05,Math.cos(J.t*4)*.08))};fx.chispas(p0,20,'#ffd9a0',4)}],[4.0,()=>J.habla('b1')],[10.6,()=>{J.habla('y16');H.gesto={fuerza:.05}}],[14.5,()=>J.habla('b2')],
       [18.3,()=>{fijo=()=>T.set(0,.55,0).applyMatrix4(H.anc.matrixWorld);H.actua(H.vibra(H.poses.FOR,.5),.5)}],[18.9,()=>{const p=V(0,.5,0).applyMatrix4(H.anc.matrixWorld);fx.destello(p,1.3,'#ffd9a0',.4);fx.chispas(p,34,'#ffce86',5);fx.onda(H.pos,3,'#ffce86',.5);son.atrapa();J.sacude(.3);J.titulo('Bersi, el cocinero','Va contigo en el ancla y avisa los golpes');H.gesto={fuerza:.1}}]],
      [[0,()=>H.pos.clone().add(V(2.6,1.5,2.2)),()=>L.clone().add(V(0,.4,0)),50],[2.4,()=>H.pos.clone().add(V(1.7,1.55,1.4)),()=>L.clone().add(V(0,.4,0)),44],[2.41,cara(-1.0,.10,1.25),()=>H.pos.clone().setY(1.55).lerp(bp,.45),46,1],[10.5,cara(-.75,.08,1.10),()=>H.pos.clone().setY(1.58).lerp(bp,.45),42],[10.51,cara(.42,-.02,.98),cara(0,-.02,0),34,1],[14.4,cara(.34,-.01,.88),cara(0,-.01,0),31],[14.41,()=>cl().add(V(Math.cos(H.yaw)*1.2,.12,-Math.sin(H.yaw)*1.2)),()=>bp.clone().lerp(H.pos.clone().setY(1.5),.35),42,1],[18.2,()=>cl().add(V(Math.cos(H.yaw)*1.0,.08,-Math.sin(H.yaw)*1.0)),()=>bp.clone().lerp(H.pos.clone().setY(1.5),.35),40],[18.21,()=>H.pos.clone().add(V(Math.sin(H.yaw)*2.0+.7,1.25,Math.cos(H.yaw)*2.0)),()=>V(0,.45,0).applyMatrix4(H.anc.matrixWorld).lerp(H.pos.clone().setY(1.3),.4),44,1],[21.4,()=>H.pos.clone().add(V(Math.sin(H.yaw)*2.3+.4,1.3,Math.cos(H.yaw)*2.3)),()=>V(0,.45,0).applyMatrix4(H.anc.matrixWorld).lerp(H.pos.clone().setY(1.3),.4),46]],21.6,fin);salta(fin)};
  const e7=()=>mar.e;
  const poseidon=()=>{tomaArma();H.escudo=0;H.cola=null;H.est='libre';H.impulso.set(0,0,0);H.v.set(0,0,0);H.pon(0,9.6,Math.PI);B().limpia();B().cierra(2);f2=0;A.entraMar();quieta();const e=e7();e.alto=-3.6;e.fija={...POS.GS,h:[0,-.03,0],R:[-.40,1.20,.18],a:[.02,1,.04],b:[0,0,1],L:[.32,1.0,.12],t:[0,-.05,0],hr:[0,-.12,0],pI:[.8,-.2,-.5]};e.yaw=0;let su=0;
    const fin=fin0(()=>{e.alto=0;e.fija=null;ui().marca(5);ui().G.mar=1;ui().guarda();ui().corta();pelea();ui().consejo('pos','El tridente rompe el hielo donde cae el golpe rojo. No pises los hoyos.','El tridente rompe el hielo donde cae el golpe rojo. No pises los hoyos.',6)});
    const p=()=>e.pos.clone(),sub={userData:{paso:dt=>{if(su){e.alto=Math.min(0,e.alto+dt*2.5);if(e.alto<-.2&&Math.random()<dt*40){T.set(entre(-1.2,1.2),.1,e.pos.z+entre(-1.2,1.2));fx.chispas(T,5,'#d6fbff',6,{gr:10})}}}}};J.piezas.push(Object.assign(new THREE.Object3D(),sub));
    corre([[.3,()=>{son.piedra(.8);J.sacude(.4)}],[1.3,()=>{B().abre(0,-4.5,1.9,2.6);su=1;for(let i=0;i<6;i++){const a=i*1.047;mar.tromba(V(Math.sin(a)*2.3,0,-4.5+Math.cos(a)*2.3),.05+i*.05,0)}son.trueno();J.sacude(1)}],[3.6,()=>J.habla('p1')],[9.4,()=>{J.habla('y17');H.gesto={fuerza:.6}}],[12.0,()=>{J.habla('p7');J.titulo('Poseidón','Dueño de un mar que ya no se mueve');son.golpazo();fx.onda(e.pos,8,'#9fe6f2',.9);J.sacude(.7);e.fija=null}]],
      [[0,()=>V(2.4,1.3,13.2),()=>V(0,1.0,-4.5),50],[1.2,()=>V(1.9,1.2,12.2),()=>V(0,1.2,-4.5),46],[3.4,()=>V(1.5,1.1,10.8),()=>V(0,1.9,-4.5),42],[3.41,ante(e,.75,-.32,2.1),ante(e,0,-.12,0),38,1],[9.3,ante(e,.38,-.10,1.45),ante(e,0,-.05,0),32],[9.31,cara(-.34,-.02,.95),cara(0,-.02,0),32,1],[11.9,cara(-.28,-.01,.86),cara(0,-.01,0),30],[11.91,()=>V(-1.5,.55,3.2),()=>V(0,1.9,-4.5),50,1],[14.4,()=>V(-1.1,.7,4.6),()=>V(0,1.8,-4.5),54],[14.41,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[14.9,()=>J.camNormal(1),()=>J.camNormal(2),58]],14.9,fin);salta(fin)};
  // Rán rompe el borde y reclama a sus muertos
  const media=()=>{const e=e7();if(H.presa)H.suelta_();tomaArma();H.cubrir(0);H.est='libre';H.v.set(0,0,0);H.impulso.set(0,0,0);B().limpia();B().cierra(2);H.pon(0,7.5,Math.PI);quieta();e.pos.set(0,0,-2.5);e.imp.set(0,0,0);e.vel.set(0,0,0);e.yaw=0;e.gol=0;e.est='espera';e.t=0;e.fija=null;f2=1;let gi=0;
    J.piezas.push(Object.assign(new THREE.Object3D(),{userData:{paso:dt=>{if(gi===1)e.yaw=amor(e.yaw,2.5,5,dt);if(gi===2)e.yaw=amor(e.yaw,0,6,dt)}}}));
    const fin=fin0(()=>{e.yaw=0;e.recto=0;gi=0;mar.cine=0;mar.fase2();if(!mar.R.quiere)mar.sube(0,-17.4,0,1);mar.ranP(mar.RP.RQ,.5);ui().marca(5);ui().corta();pelea();A.refuerzo([1]);H.vida=Math.min(H.max,H.vida+20)});
    const R=()=>mar.R,ra=(x,y,z)=>()=>{const c=R().cab,s=Math.sin(R().yaw),k=Math.cos(R().yaw);return V(c.x+s*z+k*x,c.y+y,c.z+k*z-s*x)};
    corre([[.1,()=>{son.nivel('cine');son.piedra(1);J.sacude(.6)}],[1.0,()=>{e.recto=1;mar.sube(0,-17.4,0);mar.ranP(mar.RP.RG,.7);gi=1}],[3.4,()=>{mar.ranP(mar.RP.RQ,.9);J.habla('q1')}],[7.6,()=>{J.habla('p3')}],[12.35,()=>{e.recto=0;gi=2;J.titulo('Rán','La que guarda a los ahogados en su red');son.golpazo();J.sacude(.8);mar.ranP(mar.RP.RG,.3);J.relampago()}]],
      [[0,()=>V(2.6,1.3,5.5),()=>V(0,1.5,-3),50],[1.0,()=>V(2.4,1.0,5.2),()=>V(0,2.4,-9),52],[3.3,()=>V(2.0,.8,4.6),()=>V(0,4.6,-17),54],[3.31,ra(3.4,-2.0,9.5),ra(0,-.6,0),42,1],[7.5,ra(1.8,-1.0,7.4),ra(0,-.4,0),36],[7.51,()=>ante(e,.8,-.05,1.7)(),()=>ante(e,0,-.05,0)(),36,1],[12.3,()=>ante(e,.5,0,1.4)(),()=>ante(e,0,-.03,0)(),32],[12.31,()=>V(-2.6,1.2,8.6),()=>V(.4,3.4,-12),54,1],[15.0,()=>V(-1.6,1.4,10.2),()=>V(.2,3.2,-12),56],[15.01,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[15.5,()=>J.camNormal(1),()=>J.camNormal(2),58]],15.5,fin);salta(fin)};mar.media=media;
  // Poseidón despierta al mar: el hielo revienta y el barco de Yrsa vuelve a flotar
  const despierta=()=>{const e=e7(),R=mar.R;tomaArma();if(R)mar.baja();H.est='libre';quieta();H.pon(e.pos.x*.2,Math.min(9,e.pos.z+4.2),Math.PI);e.yaw=Math.atan2(H.pos.x-e.pos.x,H.pos.z-e.pos.z);son.nivel('cine');let fase=0;
    const cambio=()=>{if(fase)return;fase=1;alBarco();K.entra();K.e.sub=0;quieta();H.pon(0,3.2,Math.PI)},fin=fin0(()=>{cambio();J.velo(0);K.e.sub=1;ui().marca(6);ui().corta(Math.PI);cubierta()});
    corre([[.4,()=>J.habla('p4')],[3.0,()=>{son.carga();J.sacude(.6)}],[4.4,()=>{J.relampago();son.trueno();J.sacude(1.4);J.vibra([80,40,200]);for(const [x,z,r] of [[-5,-3,2.2],[5,1,2.0],[-3,7,1.8],[6,-7,2.3],[0,-9,2.2]])B().abre(x,z,r,20);for(let i=0;i<9;i++){const a=i*.7;mar.tromba(V(Math.sin(a)*(4+i%3*2.5),0,Math.cos(a)*(4+i%3*2.5)),.1+i*.12,0,1.7)}}],[5.5,()=>J.velo(1,.9)],
       [6.8,()=>{cambio();J.velo(0,1.6);son.lejano()}],[8.9,()=>{J.habla('y18');H.gesto={fuerza:.8,abre:.1}}],[10.4,()=>{K.e.sub=0}],[12.0,()=>{K.e.est='grita';K.e.t=0;K.e.prev=copia(K.e.P);K.e.mz=.6;son.trueno();J.relampago();son.golpazo();J.sacude(1.2);J.vibra([60,40,140]);J.titulo('Poseidón, el mar','Ya no tiene cuerpo que cortar. Tiene corazón')}],[13.2,()=>J.habla('p5')],[17.4,()=>{K.e.est='quieto';K.e.t=0;K.e.prev=copia(K.e.P);K.e.mz=.6}]],
      [[0,ante(e,.7,-.25,1.9),ante(e,0,-.05,0),40],[4.2,ante(e,.35,-.10,1.3),ante(e,0,-.02,0),34],[4.21,()=>V(5,5.5,13),()=>V(0,.6,-2),56,1],[6.7,()=>V(4,4.2,12),()=>V(0,1.2,-3),58],[6.79,()=>V(9.5,3.6,9.5),()=>V(0,1.6,0),50,1],[8.8,()=>V(8.2,3.0,8.0),()=>V(0,1.6,0),48],[8.81,cara(.36,-.02,.98),cara(0,-.02,0),32,1],[10.3,cara(.30,-.01,.90),cara(0,-.01,0),31],[10.31,()=>V(1.6,1.2,7.4),()=>V(0,2.2,-12),58,1],[13.1,()=>V(1.2,1.0,6.6),()=>V(0,4.6,-12),60],[13.11,()=>V(-2.2,3.0,-4.6),()=>K.e.cab.clone().add(V(0,-.6,0)),50,1],[17.3,()=>V(-1.3,3.4,-5.0),()=>K.e.cab.clone().add(V(0,-.4,0)),46],[17.31,()=>J.camNormal(1),()=>J.camNormal(2),58,1],[18.0,()=>J.camNormal(1),()=>J.camNormal(2),58]],18.0,fin);salta(fin)};mar.cae=despierta;
  // el final: Rán abre la red
  const almas=[];const final=()=>{const e=K.e;mar.limpia();tomaArma();H.escudo=0;H.est='libre';H.pon(-.2,.8,Math.PI);H.pos.set(-.2,0,.8);quieta();son.nivel('cine');J.jefe=A;while(almas.length<12)almas.push(hazLuz(J.esc,1.0));let al=-1,vu=0,tv=0;const RX=7.6,RZ=-7.4;const b=B();K.des=0;
    const luces=Object.assign(new THREE.Object3D(),{userData:{paso:dt=>{if(al<0)return;al+=dt;for(let i=0;i<12;i++){const s=almas[i],t=al-i*.62;if(t<0)continue;s.visible=i<11||!vu;const a=i*2.399,r=3.2+(i%4)*1.7;if(i<11){const y=-.6+t*1.05+t*t*.03;s.position.set(mez(RX-2.2,Math.sin(a)*r+1.5,suave(t/3))+Math.sin(t*1.3+i)*.25,y,mez(RZ+2,Math.cos(a)*r-9.5,suave(t/3))+Math.cos(t*1.1+i)*.25);s.scale.setScalar(s.t0*(1+.15*Math.sin(J.t*5+i))*lim((26-y)/8,0,1));if(Math.random()<dt*5)fx.brasa(s.position,'#ffd9a0',.3,.6)}}}}});J.piezas.push(luces);
    const lim0=()=>{for(const s of almas)s.visible=false};
    const fin=fin0(()=>{lim0();fijo=null;X.ber=true;K.limpia();mar.quitaR();J.pod.red=1;X.nudo.visible=true;J.ganaMar()});
    const R=()=>mar.R,ra=(x,y,z)=>()=>{const c=R().cab,s=Math.sin(R().yaw),k=Math.cos(R().yaw);return V(c.x+s*z+k*x,c.y+y,c.z+k*z-s*x)};
    // Bersi se va con los demás, se detiene y vuelve
    const sube=()=>{tv=J.t;vu=1;const p0=bp.clone();fijo=()=>{const t=J.t-tv,k=suave(t/2.6);return U.set(p0.x+Math.sin(t*1.4)*.35+.9*k,p0.y+k*2.1,p0.z-1.3*k)}},vuelve=()=>{const p1=bp.clone(),t1=J.t;fijo=()=>{const k=suave((J.t-t1)/1.7),q=T.set(0,.62,0).applyMatrix4(H.anc.matrixWorld);return U.copy(p1).lerp(q,k)}};
    corre([[.3,()=>J.habla('p6')],[2.2,()=>{K.des=.42;son.hielo(.8);J.sacude(.7)}],[4.8,()=>{K.limpia();b.uA.value=.30;son.lejano();fx.onda(V(0,.1,-9),12,'#9ff5ea',1.2)}],[5.6,()=>{mar.sube(RX,RZ,Math.atan2(-RX,.8-RZ),0);mar.R.sub=.0;mar.corR.visible=false;mar.fijo=1}],
       [8.2,()=>{J.habla('q4');mar.ranP(mar.RP.RQ,.8)}],[13.4,()=>{mar.ranP(mar.RP.RA,1.2);al=0;son.carga();fx.onda(V(RX-2.2,-.8,RZ+2),6,'#ffd9a0',1)}],[18.6,()=>{J.habla('y19');H.gesto={fuerza:.05,dolor:.35}}],[19.6,sube],[22.0,()=>{mar.baja()}],[24.2,()=>J.habla('b7')],[28.2,()=>{vuelve();H.gesto={fuerza:0}}],
       [29.8,()=>{const p=V(0,.5,0).applyMatrix4(H.anc.matrixWorld);fx.destello(p,1.2,'#ffd9a0',.4);fx.chispas(p,30,'#ffce86',4);son.atrapa()}],[30.6,()=>J.habla('n12')],[33.0,()=>{H.actua(H.vibra(H.poses.TRL,1),.5);X.nudo.visible=true;J.pod.red=1;fx.destello(H.punta,1.6,'#8dffe0',.6);fx.onda(H.pos,9,'#8dffe0',.9);fx.chispas(H.punta,60,'#8dffe0',7);son.victoria();J.sacude(.6);J.titulo('Red de Rán','Tu ancla arrastra a quien alcanza')}]],
      [[0,()=>V(-2.2,2.0,1.6),()=>e.cab.clone().add(V(0,-.8,0)),58],[4.7,()=>V(-1.4,1.6,3.0),()=>V(K.pos.x*.6,3.4,K.pos.z*.8),56],[4.71,()=>V(-2.4,1.5,4.6),()=>V(4.4,2.0,-6),56,1],[8.1,()=>V(-2.0,1.5,4.2),()=>V(5.6,3.2,-6.6),54],[8.11,ra(1.6,-.8,7.6),ra(0,-.4,0),38,1],[13.3,ra(.9,-.4,6.0),ra(0,-.3,0),33],[13.31,()=>V(-2.6,1.2,5.0),()=>V(3.2,2.6,-6),58,1],[18.4,()=>V(-2.2,1.0,4.6),()=>V(2.0,5.4,-6),60],[18.41,cara(-.40,-.06,.95),cara(0,-.01,0),34,1],[21.0,cara(-.34,-.05,.88),cara(0,0,0),32],[21.01,()=>V(1.9,.9,3.4),()=>bp.clone().lerp(H.pos.clone().setY(1.7),.4),54,1],[28.0,()=>V(1.6,1.0,3.0),()=>bp.clone().lerp(H.pos.clone().setY(1.6),.5),48],[30.4,()=>V(1.3,1.1,2.6),()=>H.pos.clone().setY(1.35),44],[30.41,()=>V(2.4,1.2,4.6),()=>V(-.1,1.6,.5),46,1],[37.4,()=>V(5.2,3.6,10.5),()=>V(0,3.6,-6),54]],37.6,fin);salta(fin)};K.cae=final;
  X.escenas={llegada,bersi,poseidon,media,despierta,final};X.pelea=pelea;

  // avisos la primera vez
  mar.red1=()=>J.tras(.35,()=>J.habla('b4'));J.redVista=n=>{if(n===1)ui().callaC();const s=['Círculo rojo grande: la red de Rán. Sal de ahí.','','La red quedó tirada. Pega sobre la soga que brilla: tres cortes hunden a Rán.'][n];if(s)ui().consejo('red'+n,s,s,5)};
  J.hoyoVisto=()=>{if(X.v5)return;X.v5=1;J.habla('b5')};J.corVisto=()=>{J.habla('b6');ui().consejo('cor','Lánzale el ancla al corazón y luego toca Golpe varias veces para jalarlo.','Lánzale el ancla al corazón con K y luego pulsa J varias veces para jalarlo.',6)};
  X.limpia=()=>{K.limpia();for(const s of almas)s.visible=false;fijo=null;X.ber=undefined;J.velo(0)};
  return X}
