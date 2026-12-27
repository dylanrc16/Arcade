// Lo que hay en el camino: el puente de losas de hielo que se rompe y el remo de los ahogados.
import * as THREE from 'three';
import {Forja,loft,caja,bola,cono,cil,aro,M,hacia,material} from './forma.js';
import {V,lim,suave} from './huesos.js';
import {pena} from './mundo.js';
const R=Math.PI/180;
export function crearPuente(J,g,cx,z0,z1){
  const f=new Forja(),mat=material({esc:.7,nieve:.55,borde:'#dff6ff',fb:.75,refl:1.2}),N=8,PAS=[[0,-1],[0,1],[1],[1,0],[0,-1],[-1],[-1,0],[0,1]],L=[];
  f.mete(cil(.98,.84,.34,7),{m:M(0,-.19,0),c:'#9fcfe2',rug:.22,f:1,tx:'hielo'});f.mete(cil(.80,.45,.40,7),{m:M(0,-.52,0,0,.4),c:'#7fb4cc',rug:.25,f:1,tx:'hielo'});
  for(let k=0;k<7;k++)f.mete(cono(.10-.008*k,.55+.35*Math.sin(k*2.1)**2,5),{m:M(Math.sin(k*2.4)*(.25+.06*k),-.88,Math.cos(k*2.4)*(.25+.06*k),Math.PI),c:'#a9dcee',rug:.18,f:1,tx:'hielo'});
  PAS.forEach((q,i)=>q.forEach(c=>{const z=z0-.75-i*(z0-z1-1.5)/(N-1);L.push({x:cx(z)+c*1.6,b:-.012*((i+c+3)%3),z,st:0,t:0,y:0,vy:0,ry:i*1.3+c,rx:0})}));
  const m=new THREE.InstancedMesh(f.geo(),mat,L.length),O=new THREE.Object3D();m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
  const pinta=()=>{L.forEach((s,i)=>{const q=s.st===1?.022:0;O.position.set(s.x+Math.sin(J.t*61+i)*q,s.y+s.b+Math.sin(J.t*47+i*2)*q-(s.st===1?s.t*.05:0),s.z);O.rotation.set(s.rx+Math.sin(J.t*39+i)*q,s.ry,s.rx*.6);O.scale.setScalar(s.y<-13?.001:1.05);O.updateMatrix();m.setMatrixAt(i,O.matrix)});m.instanceMatrix.needsUpdate=true};
  const suelta=s=>{s.st=2;s.vy=0;J.fx.rocas(V(s.x,-.1,s.z),12,'#bfe6f5',3.5,.13);J.fx.polvo(V(s.x,0,s.z),6,2,.8,'#e3eef5',.5);J.son.hielo(.9)};
  const B={L,z0,z1,repara(){for(const s of L)Object.assign(s,{st:0,t:0,y:0,vy:0,rx:0});pinta()},
    quita(){for(const s of L)Object.assign(s,{st:2,t:0,y:-14.5,vy:0});pinta()},
    // cae todo detrás de Yrsa
    derrumba(){L.forEach((s,i)=>{if(s.st<2){s.st=1;s.t=.9-(s.z-z1)*.05;if(s.t>.96)s.t=.96}})},
    // ¿hay losa bajo este punto? la que se pisa empieza a quebrarse
    pisa(p){let b=null,d=1.36;for(const s of L)if(s.st<2){const q=Math.hypot(s.x-p.x,s.z-p.z);if(q<d){d=q;b=s}}if(b&&!b.st&&d<1.05){b.st=1;b.t=0;J.son.hielo(.45);J.vibra(12);J.fx.grieta(V(b.x,.0,b.z),.85,.05);J.fx.rocas(V(b.x,-.3,b.z),4,'#bfe6f5',2,.08)}return !!b},
    paso(dt){let mu=0;for(const s of L){if(s.st===1){mu=1;s.t+=dt;if(s.t>1.05)suelta(s)}else if(s.st===2&&s.y>-14){mu=1;s.vy+=20*dt;s.y-=s.vy*dt;s.rx+=dt*1.6}}if(mu)pinta()}};
  pinta();
  // postes y cuerdas del puente viejo, lo que quedó
  const p=new Forja();for(const [z,q] of [[z0+.65,1],[z1-.65,-1]])for(const s of [-1,1]){const x=cx(z)+s*2.75;p.mete(cil(.10,.14,2.1,8),{m:M(x,.75,z,q*.07,0,-s*.05),c:'#5a3d2a',tx:'madera'});p.mete(pena(.30,z+s,1),{m:M(x+s*.1,.02,z),c:'#6d7177',tx:'roca'});for(let k=0;k<3;k++)p.mete(aro(.135,.022,12,5),{m:M(x,1.42+k*.05,z+q*.05,90*R),c:'#8a7650',tx:'cuero'});p.mete(cil(.115,.10,.09,8),{m:M(x,1.83,z+q*.075),c:'#d8e2ea',tx:'nieve'});
    let a=V(x,1.45,z);for(let k=1;k<9;k++){const b=V(x-s*.05*Math.sin(k),1.45-.95*k*.34-.12*k*k*.10,z-q*(.62*Math.sqrt(k)+.05)),d=b.clone().sub(a),l=d.length();p.mete(cil(.022,.022,l*1.04,5),{m:hacia(a.clone().add(b).multiplyScalar(.5).toArray(),d.toArray()),c:'#75623f',tx:'cuero'});if(k%2&&k>2)p.mete(caja(.55,.05,.17),{m:M(b.x-s*.2,b.y-.05,b.z,.4,.2*k,s*.8),c:'#5a3d2a',tx:'madera'});a=b}}
  const mp=new THREE.Mesh(p.geo(),material({esc:1.5,nieve:.8,borde:'#cfe0ff',fb:.15,refl:.5,cerca:1}));mp.castShadow=mp.receiveShadow=true;g.add(mp);
  // bruma en el fondo del barranco
  const T=new THREE.MeshBasicMaterial({color:'#6d86a8',transparent:true,opacity:.17,depthWrite:false,vertexColors:false}),pl=new THREE.PlaneGeometry(90,15).rotateX(-Math.PI/2);for(let k=0;k<5;k++){const b=new THREE.Mesh(pl,T);b.position.set(cx(90),-11.5+k*1.3,(z0+z1)/2);b.renderOrder=1;g.add(b)}
  return B}
export function crearRemo(J,g,x,z,yaw){
  const f=new Forja(),A=M(0,.0,0,-.10,0,.13),q=(ge,m,o)=>f.mete(ge,{m:A.clone().multiply(m),...o});
  q(cil(.034,.042,2.0,10),M(0,1.0,0),{c:'#7a5636',tx:'madera'});q(loft([[0,1.9,0,.04,.036],[0,2.05,0,.085,.028],[0,2.35,0,.125,.022],[0,2.75,0,.120,.018],[0,2.85,0,.06,.014]],14),M(),{c:'#8a6440',tx:'madera'});
  for(let k=0;k<5;k++)q(aro(.045,.012,12,5),M(0,1.12+k*.024,0,90*R),{c:'#b59a63',tx:'cuero'});q(caja(.05,.42,.014),M(.07,.92,.06,.1,0,.12),{c:'#7c1f1c',tx:'lana'});q(caja(.045,.34,.014),M(-.045,.95,.065,.15,0,-.10),{c:'#7c1f1c',tx:'lana'});
  const run=(X,Y,l,a)=>q(caja(.016,l,.012),M(X,Y,.026,0,0,a),{c:'#18d8c6',luz:1.1});for(const [k,y] of [[0,2.20],[1,2.40],[2,2.60]]){run(-.02,y,.14,0);run(.018,y+(k%2?.03:-.02),.09,k%2?.8:-.8)}
  // escudo de la tripulación, recostado
  const E=M(.50,.36,.10,-.38,.35,.10),e=(ge,m,o)=>f.mete(ge,{m:E.clone().multiply(m),...o});
  e(loft([[0,-.016,0,.40,.40],[0,.008,0,.40,.40],[0,.012,0,.32,.32],[0,.014,0,.05,.05]],40),M(0,0,0,90*R),{rug:.85,tx:"madera",te:.7,c:"#6e4a30"});
  e(aro(.395,.018,44,7),M(),{c:'#5d6066',met:.8,rug:.6,tx:'hierro'});e(bola(.095,18,12),M(0,0,.03,0,0,0,1,1,.8),{c:'#7a7d84',met:.85,rug:.5,tx:'hierro'});for(let k=0;k<8;k++)e(new THREE.CylinderGeometry(.385,.385,.012,6,1,false,k*45*R,45*R-.02),M(0,0,.016,90*R),{c:k%2?'#a5332a':'#d6c8a6',tx:'madera',te:.7});
  // piedras apiladas, cuerda y nieve
  for(let k=0;k<13;k++){const a=k*2.4,r=.10+.045*k;f.mete(pena(.21-.005*k,k*3.1,1),{m:M(Math.sin(a)*r,.05+.10*Math.max(0,1-k/7),Math.cos(a)*r,k,k*2,0,1,.7,1),c:'#6d7177',tx:'roca'})}
  for(let k=0;k<3;k++)f.mete(aro(.20-.02*k,.026,26,6),{m:M(-.62,.03+.045*k,.35,90*R,0,k),c:'#9a855a',tx:'cuero'});
  const mat=material({esc:1.4,nieve:.55,borde:'#cfe0ff',fb:.25,refl:.6,cerca:1}),m=new THREE.Mesh(f.geo(),mat);m.position.set(x,0,z);m.rotation.y=yaw;m.castShadow=m.receiveShadow=true;g.add(m);let q0=0,on=1;
  return{x,z,get on(){return on},toma(){on=0;q0=1;for(let i=0;i<46;i++)J.tras(i*.02,()=>J.fx.iman(V(x+Math.sin(i*2.4)*.4,.4+i*.05,z+Math.cos(i*2.4)*.4),()=>J.her.mano,'#7ff5ea'));J.fx.onda(V(x,0,z),4,'#4df0e0',.9);J.fx.destello(V(x,2.3,z),2.2,'#7ff5ea',.6);J.son.anfora();J.son.victoria()},repara(){on=1;q0=0},
    paso(dt){const v=on?1.1+.5*Math.sin(J.t*2.4):.25;mat.userData.u.uLuz.value+=(v-mat.userData.u.uLuz.value)*Math.min(1,dt*3);if(on&&Math.random()<dt*7)J.fx.brasa(V(x+(Math.random()-.5)*.7,.3+Math.random()*1.8,z+(Math.random()-.5)*.7),'#4df0e0',1.6,1.3)}}}
