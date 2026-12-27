// Fase final: Poseidón vuelto mar. Un gigante de agua junto al barco, que Yrsa engancha por el corazón y jala a la cubierta.
import * as THREE from 'three';
import {V,lim,mez,suave,amor,angulo,copia,esqueleto,vestir} from './huesos.js';
import {entre} from './forma.js';
import {POS} from './cazadoras.js';
import {matAgua} from './mareas.js';
import {DEFM} from './marinos.js';
const S=10,ALTO=-8.9,UP=V(0,1,0),{GS}=POS;
const CB={...GS,h:[0,0,0],hr:[0,0,0],t:[.10,0,0],c:[.30,0,0],R:[-.44,1.02,.34],a:[-.1,.95,.3],b:[0,-.3,1],L:[.44,1.02,.34],pI:[.9,-.4,-.4],pD:[-.9,-.4,-.4],fI:[.12,0,.05,0],fD:[-.12,0,-.05,0],yF:[0,0],dos:[0]};
export function crearColoso(J){
  const H=()=>J.her,A=J.ahog,mar=A.mar,fx=J.fx,T=V(),U=V(),X=V();let e=null,mw=null,act=false,sitio=0,nA=0;
  const K={pos:V(0,0,-500),cabeza:V(0,6,-12),vida:1,max:1,atur:0,est:'dormido',listo:false,at:null,atN:'',get activa(){return act}};
  const ring=(()=>{const g=new THREE.RingGeometry(1.2,5.2,40,5).rotateX(-Math.PI/2),p=g.attributes.position,q=[];for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,1.0*Math.exp(-((r-1.7)**2)*1.4)-.12*(r>4?r-4:0));q.push(Math.exp(-((r-1.9)**2)*.9))}g.setAttribute('esp',new THREE.Float32BufferAttribute(q,1));g.computeVertexNormals();return g})();
  K.prepara=()=>{if(e)return;A.prepMar();const P=mar.e||A.todos.find(q=>q.v===7),esq=esqueleto(DEFM()),raiz=new THREE.Group();raiz.add(esq.h.cad);mw=matAgua({k:3.4,am:.018,esp:.65});const L=P.o.geos.map(g=>vestir(raiz,esq,g,mw));raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);for(const m of L){m.bind(sk,new THREE.Matrix4());m.castShadow=!J.bajo}
    e=A.hazE({raiz,h:esq.h,mat:mw,mp:{userData:{uGolpe:{value:0}}},mo:null,arma:new THREE.Group(),cerca:[],cara:[]},9,S);e.alto=ALTO;K.e=e;K.mat=mw;const m=new THREE.Mesh(ring,matAgua({k:.7,am:.35,esp:1}));m.frustumCulled=false;m.visible=false;J.esc.add(m);K.anillo=m;
    // la soga del ancla al jalarlo
    const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,7,1,true).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#9a8a5c',roughness:.8}));s.visible=false;s.frustumCulled=false;J.esc.add(s);K.soga=s};
  const di=n=>J.habla(n);
  // ---- dónde se para: proa, o a un costado a la altura de Yrsa
  const lugar=n=>{const z=lim(H().pos.z,-5.5,4.6);return n===0?[0,-12.4]:[n*8.7,z]};
  const cambia=(n,mz=.3)=>{e.prev=copia(e.P);e.est=n;e.t=0;e.mz=mz;K.est=n==='mueve'||n==='suelta'?'quieto':n==='abierto'||n==='jalando'?'quieto':n};
  const loc=(p,o)=>{const x=p.x-e.pos.x,z=p.z-e.pos.z,c=Math.cos(e.yaw),s=Math.sin(e.yaw);return[(x*c-z*s)/S,(p.y-e.alto)/S,(x*s+z*c)/S]};
  K.entra=()=>{K.prepara();act=false;nA=0;sitio=0;K.max=K.vida=1650;K.atur=0;e.gol=0;const[x,z]=lugar(0);K.pos.set(x,0,z);e.pos.set(x,0,z);e.yaw=0;e.sub=1;e.P=copia(CB);e.prev=copia(CB);cambia('quieto',0);e.cd=1.6;mw.userData.u.uDes.value=0;e.o.raiz.visible=true;K.anillo.visible=true;K.tir=0;K.lista=[]};
  K.pelea=()=>{act=true;e.cd=1.2};
  K.limpia=()=>{act=false;if(!e)return;e.o.raiz.visible=false;K.anillo.visible=false;K.soga.visible=false;K.est='dormido';e.est='fuera';K.pos.set(0,0,-500);K.tir=0};
  const cor=()=>e.cor||(e.cor=V());
  // ---- partes que se pueden golpear
  const partes=()=>{const L=[];if(e.est==='aturdido'||e.est==='jalando')L.push({n:'cab',p:e.cab,r:1.5,crit:1,h:e.h.cabeza},{n:'pecho',p:cor(),r:1.7,crit:1,h:e.h.pecho});
    if(e.manR&&e.manR.y<2.0)L.push({n:'mano',p:e.manR,r:1.05,crit:1,h:e.h.maD});if(e.manL&&e.manL.y<2.0)L.push({n:'mano',p:e.manL,r:1.05,crit:1,h:e.h.maI});return L};
  const cercaD=p=>{let m=null,b=99;for(const q of partes()){const d=Math.hypot(q.p.x-p.x,q.p.z-p.z)-q.r;if(d<b){b=d;m=q}}return m&&{q:m,d:b}};
  K.cerca=p=>{const m=cercaD(p);return m&&m.d<3.2?{n:m.q.n,p:m.q.p,r:m.q.r}:{n:'mar',p:K.pos,r:1.5}};
  K.alcance=(p,r)=>{const m=cercaD(p);return m&&m.d<r?{n:m.q.n,p:m.q.p.clone().lerp(T.copy(p).setY(1.1),.45),r:.4,crit:m.q.crit}:null};
  K.toca=(p,r)=>partes().some(q=>q.p.distanceTo(p)<q.r+r);
  K.blanco=()=>{const m=e.est==='aturdido'&&partes()[0];if(m)return{n:m.n,p:m.p,vivo:()=>m.p.clone(),hueso:m.h,aturde:4};
    if(e.est==='abierto')return{n:'cor',p:cor(),vivo:()=>cor().clone(),hueso:e.h.pecho,cine:engancha};
    return{n:'pecho',p:cor(),vivo:()=>cor().clone(),hueso:e.h.pecho,aturde:9}};
  K.dana=(d,p,o={})=>{if(!act||J.quieto)return;const at=e.est==='aturdido';if(o.lanza&&!at)d*=.75;if(at)d*=1.55;K.vida-=d;e.gol=1;if(!at&&e.est!=='abierto'&&e.est!=='jalando')K.atur=Math.min(100,K.atur+(o.peso?16:o.lanza?9:7));
    fx.chispas(p,o.peso?30:16,'#c8fbff',o.peso?9:6,{gr:9});fx.destello(p,o.peso?1.6:1,'#dffcff',.15,Math.random()*3);J.son.carne(o.peso?1:.5);J.son.hielo(.2);J.sacude(o.peso?.5:.22);J.pausa_golpe(o.peso?.09:.05);J.vibra(o.peso?35:14);
    if(K.vida<=0){K.vida=0;muere()}};
  K.ola_=(p,r,d)=>{const m=cercaD(p);if(m&&m.d<r)K.dana(d,m.q.p.clone(),{peso:.8})};K.quema=()=>{};K.golpeado=()=>null;K.empuja=(p,r)=>{for(const q of partes()){const x=p.x-q.p.x,z=p.z-q.p.z,d=Math.hypot(x,z)||.01,m=q.r*.75+r-d;if(m>0){p.x+=x/d*m;p.z+=z/d*m}}};
  const muere=()=>{if(!act)return;act=false;J.quieto=true;H().inv=9;K.tir=0;K.soga.visible=false;if(H().va.e==='clava')H().llamar();cambia('muerto',.6);J.lento(.25,.9);J.sacude(1.2);J.son.golpazo();J.tras(1.2,()=>K.cae&&K.cae())};
  // ---- el jalón: el ancla en el corazón y golpes seguidos para tumbarlo sobre la cubierta
  const engancha=()=>{const h=H();if(e.est!=='abierto'||!act){J.tras(.1,()=>h.llamar());return}cambia('jalando',.25);K.n=0;K.tir=1;fx.destello(cor(),4,'#8dffe0',.35);fx.chispas(cor(),50,'#8dffe0',10);J.son.golpazo();J.sacude(.9);J.lento(.3,.4);J.vibra(80);h.cola=null;h.escudo=0;h.gesto={fuerza:1};h.yaw=h.mirarA(K.pos);
    h.actua(h.jala(h.poses.TIR1,h.poses.TIR2,1.2,.75),.2);h.cine=dt=>{h.v.set(0,0,0);h.est='libre';h.inv=.4;h.yaw+=angulo(h.mirarA(K.pos)-h.yaw)*Math.min(1,dt*6)};J.jalaVista&&J.jalaVista()};
  K.tira=()=>{if(!K.tir||e.est!=='jalando')return 0;K.n++;e.gol=.5;J.sacude(.35);J.vibra(25);J.son.esfuerzo(1);fx.chispas(cor(),14,'#8dffe0',7);H().pos.addScaledVector(X.subVectors(H().pos,K.pos).setY(0).normalize(),.10);J.limite(H().pos,.1);if(K.n>=6)derriba();return 1};
  const libra=()=>{const h=H();h.cine=null;h.pose=null;h.gesto=null;h.est='libre';K.tir=0;K.soga.visible=false;h.llamar()};
  const derriba=()=>{libra();H().inv=1;cambia('aturdido',.45);K.atur=0;J.son.piedra(1.4);J.tras(.32,()=>{J.sacude(1.4);J.son.golpazo();J.vibra([60,30,90]);const p=cor().clone().setY(.2);fx.polvo(p,18,7,1.5,'#d6f2f5',.6);fx.onda(p,8,'#9ff5ea',.7);fx.chispas(p,60,'#d6fbff',10,{gr:10})});J.dice('¡Al barco!');K.vida=Math.max(1,K.vida-70)};
  // ---- ataques
  const AT={puno:{T:2.75,luz:.70,imp:1.18,d:18,tipo:'para'},barre:{T:2.6,luz:.55,imp:1.05,d:20,tipo:'rojo'},lanzas:{T:2.4,luz:.5,imp:.9,d:14,tipo:'suelo'},ola:{T:2.7,luz:.6,imp:1.2,d:18,tipo:'rojo'}};K.AT=AT;
  const alcanza=()=>{const h=H().pos;return Math.hypot(h.x-K.pos.x,h.z-K.pos.z)<8.6};
  const empieza=n=>{e.atN=K.atN=n;e.at=K.at=AT[n];e.avi=e.dado=0;e.lado=Math.random()<.5?1:-1;e.obj=null;cambia('ataque',.25);nA++};K.empieza=n=>empieza(n);
  K.abre=()=>{K.atur=0;cambia('abierto',.4);J.son.desvio();fx.onda(V(K.pos.x,.2,K.pos.z),9,'#8dffe0',.7);J.sacude(.6);J.corVisto&&J.corVisto()};
  const mueve=()=>{const o=[0,-1,1].filter(n=>n!==sitio&&(n||H().pos.z<0));sitio=o[Math.random()*o.length|0]??1;e.mv=0;cambia('mueve',.4);J.son.piedra(.6)};
  const mundoR=t=>{const p=U.copy(e.obj);return p};
  K.paso=dt=>{if(!e||e.est==='fuera')return;const h=H(),v=J.dif.vel;e.t+=dt;const t=e.t*v,B=e.at;let D=copia(CB);const s=Math.sin(J.t*1.2);D.t[0]+=s*.03;D.R[1]+=s*.025;D.L[1]-=s*.02;D.t[1]+=Math.sin(J.t*.8)*.05;
    const a=Math.atan2(h.pos.x-K.pos.x,h.pos.z-K.pos.z),gir=(e.est==='ataque'&&t>B.imp-.2)||e.est==='aturdido'||e.est==='jalando'?0:1.6;e.yaw+=lim(angulo(a-e.yaw),-gir*dt,gir*dt);
    const pu=(p,k=1)=>{const q=loc(p);return q},mz=(A0,B0,k)=>A0.map((x,i)=>mez(x,B0[i],k));let hun=0;
    if(e.est==='quieto'){K.atur=Math.max(0,K.atur-2*dt);if(act&&!J.quieto&&h.vivo&&(e.cd-=dt)<=0){if(K.atur>=100||nA>=4){nA=0;K.abre()}else if(!alcanza()&&Math.random()<.6)mueve();else{const n=alcanza()?['puno','barre','puno','lanzas'][(e.n=(e.n||0)+1)%4]:Math.random()<.5?'lanzas':'ola';empieza(n)}}}
    else if(e.est==='mueve'){const k=lim(e.t/1.9,0,1);hun=Math.sin(k*Math.PI)**.7*7.5;if(k>.5&&!e.mv){e.mv=1;const[x,z]=lugar(sitio);K.pos.set(x,0,z);e.yaw=Math.atan2(h.pos.x-x,h.pos.z-z);J.son.piedra(.9);J.sacude(.5);fx.polvo(T.set(x,-.6,z),14,6,1.4,'#d6f2f5',.5)}if(k>=1){e.cd=.35;cambia('quieto',.3)}}
    else if(e.est==='abierto'){D={...CB,t:[-.22,0,s*.05],c:[-.15,0,0],R:[-.52,1.20,.02],L:[.52,1.22,.02]};D.t=D.t.slice();if(e.t>6.5){e.cd=.5;cambia('quieto',.4)}}
    else if(e.est==='jalando'){const k=K.n/6;D={...CB,h:[0,-.05*k,.12*k],t:[.25+.55*k,Math.sin(J.t*9)*.04,0],c:[-.2,0,0],R:[-.50,1.0,.25-.2*k],L:[.50,1.0,.25-.2*k]};if(e.t>6){libra();J.dice('Se soltó');e.cd=.6;cambia('quieto',.4)}}
    else if(e.est==='aturdido'){const w=Math.sin(e.t*3)*.012,f=1-suave((e.t-5.6)/.9);D={...CB,h:[0,(-.16+w)*f,.20*f],hr:[.55*f,0,0],t:[.85*f+w,0,.05],c:[-.45*f,.25*f,.1],R:[-.42,mez(1.02,.92,f),.62],L:[.40,mez(1.02,.92,f),.60]};if(e.t>6.5){e.cd=.8;nA=0;cambia('quieto',.35)}}
    else if(e.est==='muerto'){D={...CB,h:[0,0,-.05],t:[-.30,0,0],c:[-.55,0,0],R:[-.55,1.35,-.02],L:[.55,1.35,-.02]};if(K.des)mw.userData.u.uDes.value=Math.min(1,mw.userData.u.uDes.value+dt*K.des)}
    else if(e.est==='grita'){D={...CB,t:[-.18,0,0],c:[-.35,0,0],R:[-.56,1.45,.05],L:[.56,1.45,.05]}}
    else if(e.est==='ataque'){const n=e.atN,g=B.imp;if(!e.avi&&t>=B.luz){e.avi=1;const ro=B.tipo==='rojo',q=fx.destello(n==='lanzas'?e.cab:e.manR,ro?5:3.6,ro?'#ff4a2a':'#ffd45a',.45,ro?.785:0);q.sigue=n==='lanzas'?e.cab:e.manR;J.son.alerta(ro);if(n!=='lanzas'){J.ayuda(ro);J.aviso&&J.aviso(e.cab,ro)}}
      const dx=Math.sin(e.yaw),dz=Math.cos(e.yaw);
      if(n==='puno'){if(!e.obj||t<g-.42){(e.obj||(e.obj=V())).set(h.pos.x+h.v.x*.2,.55,h.pos.z+h.v.z*.2);const r=Math.hypot(e.obj.x-K.pos.x,e.obj.z-K.pos.z),m=Math.min(r,8.3);e.obj.x=K.pos.x+(e.obj.x-K.pos.x)/r*m;e.obj.z=K.pos.z+(e.obj.z-K.pos.z)/r*m}
        if(!e.ci&&t>.35){e.ci=1;e.cir=fx.aviso(e.obj,1.7,(g-.35)/v)}if(e.cir&&t<g-.42)e.cir.m.position.set(e.obj.x,.035,e.obj.z);
        const k0=suave(t/.65),k1=suave((t-g+.20)/.20),k2=suave((t-2.15)/.5),ob=loc(e.obj);D.t=mz(mz([.1,0,0],[-.22,.35,0],k0),[.95,-.12,0],k1*(1-k2));D.h=[0,-.03*k1*(1-k2),.20*k1*(1-k2)];D.c=[mez(.3,-.35,k1*(1-k2)),0,0];D.R=mz(mz(mz(CB.R,[-.42,1.90,.10],k0),ob,k1),CB.R,k2);D.L=[.5,1.05,.2];
        if(!e.dado&&t>=g){e.dado=1;e.ci=0;const p=e.obj.clone().setY(0);J.son.piedra(1.2);J.sacude(1);J.vibra(60);fx.polvo(p,14,6,1.2,'#d6f2f5',.6);fx.chispas(p.clone().setY(.4),44,'#d6fbff',9,{gr:10});fx.onda(p,4.5,'#9ff5ea',.5);if(Math.hypot(h.pos.x-p.x,h.pos.z-p.z)<1.75){const r=h.recibe(B.d,T.set(K.pos.x,0,K.pos.z).clone(),'para',9);if(r===2){K.atur=Math.min(100,K.atur+42);e.gol=1;J.dice('¡Desviado!')}}}}
      else if(n==='barre'){const q=lim((t-g)/.62,0,1),k0=suave(t/.6),k2=suave((t-g-.75)/.5),r=lim(Math.hypot(h.pos.x-K.pos.x,h.pos.z-K.pos.z),5.5,7.8);if(!e.obj||t<g-.25){e.r=r;e.obj=e.obj||V()}const w=e.lado*mez(-.95,.95,suave(q)),an=e.yaw+w;e.obj.set(K.pos.x+Math.sin(an)*e.r,.95,K.pos.z+Math.cos(an)*e.r);const ob=loc(e.obj),k1=suave((t-g+.25)/.25);
        D.t=mz([.1,0,0],[.80,w*.35,0],k0*(1-k2));D.h=[0,0,.18*k0*(1-k2)];D.c=[mez(.3,-.3,k0),0,0];const A0=e.lado>0?'R':'L',O0=e.lado>0?'L':'R',al=[e.lado>0?-.62:.62,1.25,.10];D[A0]=mz(mz(CB[A0],al,k0),ob,k1);D[A0]=mz(D[A0],CB[A0],k2);D[O0]=CB[O0].slice();
        if(t>g&&q<1){const m=e.lado>0?e.manR:e.manL;if(Math.random()<dt*70){fx.chispas(m,3,'#d6fbff',5,{gr:9});fx.polvo(T.copy(m).setY(.1),2,3,.7,'#d6f2f5',.4)}if(!e.so){e.so=1;J.son.zum(1);J.sacude(.5)}if(!e.dado&&Math.hypot(m.x-h.pos.x,m.z-h.pos.z)<1.55){e.dado=1;h.recibe(B.d,T.set(m.x*2-h.pos.x,0,m.z*2-h.pos.z).clone(),'rojo',9)}}else e.so=0}
      else{const k0=suave(t/.6),k1=suave((t-g+.15)/.18),k2=suave((t-1.8)/.5);D.t=mz(mz([.1,0,0],[-.25,0,0],k0),[.35,0,0],k1*(1-k2));D.R=mz(mz(mz(CB.R,[-.34,1.95,.05],k0),[-.35,1.15,.50],k1),CB.R,k2);D.L=mz(mz(mz(CB.L,[.34,1.95,.05],k0),[.35,1.15,.50],k1),CB.L,k2);
        if(!e.dado&&t>=g){e.dado=1;J.son.trueno&&J.son.lejano();J.sacude(.5);if(n==='lanzas')for(let i=0;i<7;i++){const q=entre(0,6.28),r=i?entre(1.5,3.6):0;T.set(h.pos.x+Math.sin(q)*r+h.v.x*(i?0:.4),0,h.pos.z+Math.cos(q)*r+h.v.z*(i?0:.4));J.limite(T,.2);mar.tromba(T,1.0+i*.13,B.d)}
          else{const y=sitio===0?0:-sitio*Math.PI/2;if(sitio===0)mar.ola(V(0,0,-10),0,8.2,20,B.d,9.5);else mar.ola(V(sitio*4.6,0,h.pos.z),y,8,9.2,B.d,6.5)}}}
      if(t>=B.T){e.ci=0;e.cd=(n==='puno'?.8:1.0)*Math.max(.7,J.dif.pausa);cambia('quieto',.35)}}
    const k=e.mz>0?suave(lim(e.t/e.mz,0,1)):1;for(const n in D)e.P[n]=D[n].map((x,i)=>mez((e.prev[n]||D[n])[i]??x,x,k));
    e.sub=amor(e.sub,1,1.6,dt);const ag=J.bos.ola?J.bos.ola(K.pos.x,K.pos.z):0;e.alto=ALTO-hun-(1-e.sub)*9+ag*.6;e.pos.x=K.pos.x;e.pos.z=K.pos.z;A.anima(e,dt);
    (e.manR||(e.manR=V())).copy(e.mano);(e.manL||(e.manL=V())).set(-.018,-.078,0).applyMatrix4(e.h.maI.matrixWorld);cor().set(0,.06,.03).applyMatrix4(e.h.pecho.matrixWorld);if(e.est==='aturdido')cor().y=Math.max(.7,cor().y);K.cabeza.copy(e.cab);if(e.est!=='aturdido'&&e.cab.y>5.5)K.cabeza.y=5.5;
    const u=mw.userData.u;u.uCo.value.copy(cor());u.uCk.value=amor(u.uCk.value,e.est==='abierto'||e.est==='jalando'?1.5+.4*Math.sin(J.t*9):e.est==='aturdido'?1.0:e.est==='muerto'?1.8:.32,5,dt);u.uGolpe.value=e.gol*.10;
    const R=K.anillo;R.position.set(K.pos.x,-1.1+ag-hun*.1,K.pos.z);const rs=(1+Math.min(hun,3)*.12)*(e.est==='muerto'?1.2:1);R.scale.set(rs,1.1,rs);R.rotation.y+=dt*.25;if(Math.random()<dt*14)fx.polvo(T.set(K.pos.x+entre(-2.5,2.5),-.6,K.pos.z+entre(-2,2)),1,2,1.1,'#d6f2f5',.35);
    if(K.tir){const s0=K.soga;s0.visible=true;T.copy(H().mano);U.subVectors(H().anc.position,T);const L=Math.max(.1,U.length());s0.position.copy(T);s0.quaternion.setFromUnitVectors(UP,U.divideScalar(L));s0.scale.set(1,L,1)}};
  return K}
