// El fiordo donde cayó el Olimpo: cielo, terreno, arena y ruinas.
import * as THREE from 'three';
import {Forja,loft,placa,caja,bola,cono,cil,aro,roca,M,hacia,azar,entre,material,RUIDO,cargaImagen,texturaDe,enLineal} from './forma.js';
import {suave,lim,V} from './huesos.js';
const R=Math.PI/180;
export const RADIO=14.6;

const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=suave(x-i),g=suave(y-j);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g};
export function alt(x,z){
  const r=Math.hypot(x,z),m=suave((-z/(r||1)-.45)/.4);
  let y=-.05+suave((r-17.4)/9)*(1.1+n2(x*.16,z*.16)*2.0+n2(x*.5,z*.5)*.35)*(1-m);
  let c=0,a=1,f=.011;for(let k=0;k<7;k++){c+=(1-Math.abs(n2(x*f+7*k,z*f+3)*2-1))*a;a*=.5;f*=2.1}
  y+=suave((r-40)/18)*(n2(x*.31,z*.31)-.5)*.8;y+=suave((r-52)/110)*(Math.pow(c/1.7,2.1)*150+6)*(1-m*.97);
  y-=suave((r-19)/12)*7*m;
  return y;
}

let imC=null;export async function cargaCielo(bajo){imC=await cargaImagen('./tex/cielo'+(bajo?'_m':'')+'.webp')}
const CIELO=`uniform sampler2D t;uniform float pul,ga,ray;varying vec3 vD;
void main(){vec3 d=normalize(vD);float el=asin(clamp(d.y,-1.,1.));vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,(el+.18850)/1.75929);vec3 c=textureLod(t,vec2(u.x,clamp(u.y,.002,.998)),0.).rgb;c*=c*6.;
  // noche de tormenta: nubes frías y casi apagadas; solo la grieta sigue ardiendo
  float lu=dot(c,vec3(.25,.6,.15)),gr=exp(-abs(u.x-.5)*9.5)*smoothstep(-.25,.25,el);
  vec3 no=vec3(.50,.66,.92)*(lu*lu*.16+lu*.13),ar=c*vec3(1.,.62,.36)*(.16+.30*smoothstep(1.2,4.5,lu));c=mix(no,ar,clamp(gr*1.15,0.,1.));
  c+=vec3(.55,.70,1.)*lu*ray*.55;
  c*=ga*(1.+pul*1.4*exp(-abs(u.x-.5)*9.)*smoothstep(-.1,.3,el));gl_FragColor=vec4(c,1.);}`;
// peña: icosaedro roto por ruido, con las aristas gastadas
const ru3=(x,y,z)=>{const h=(a,b,c)=>{const s=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return s-Math.floor(s)},i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=suave(x-i),g=suave(y-j),q=suave(z-k),L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h(i,j,k),h(i+1,j,k),f),L(h(i,j+1,k),h(i+1,j+1,k),f),g),L(L(h(i,j,k+1),h(i+1,j,k+1),f),L(h(i,j+1,k+1),h(i+1,j+1,k+1),f),g),q)};
export const pena=(r0,sem,det=3)=>{const g=roca(1,det),P=g.attributes.position,v=[],ix=[];for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);
    let k=.72+ru3(x*1.3+sem,y*1.3,z*1.3)*.55;k-=Math.pow(1-Math.abs(ru3(x*2.6+sem,y*3.4,z*2.6)*2-1),3)*.16;k+=(ru3(x*6+sem,y*7,z*6)-.5)*.10;
    // planos de fractura
    for(let q=0;q<5;q++){const a=sem*3.1+q*2.4,b=Math.sin(sem*5+q*1.7)*.8,n=[Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],d=(x*n[0]+y*n[1]+z*n[2])*k,m=.60+.12*Math.sin(q*4+sem);if(d>m)k*=m/d}
    v.push(x*k*r0,y*k*r0,z*k*r0);ix.push(i)}
  return{v,i:ix,angulo:1,facetas:1}};

// losa en forma de cuña, para pisos redondos
export const hazCuna=p=>(r0,r1,a0,a1,y,o)=>{const v=[],ix=[],n=Math.max(1,Math.round((a1-a0)*r1/.8)),b=.025;
    for(let k=0;k<=n;k++){const a=a0+(a1-a0)*k/n,S=Math.sin(a),K=Math.cos(a),c=k==0?1:k==n?-1:0,aa=a+c*b/r1,s2=Math.sin(aa),k2=Math.cos(aa);
      v.push(S*r0,y-.1,K*r0, s2*(r0+b),y,k2*(r0+b), s2*(r1-b),y,k2*(r1-b), S*r1,y-.1,K*r1)}
    for(let k=0;k<n;k++)for(let j=0;j<3;j++){const a=k*4+j,c=a+4;ix.push(a,a+1,c+1,a,c+1,c)}
    for(const [k,f] of [[0,0],[n,1]]){const a=k*4;f?ix.push(a,a+1,a+2,a,a+2,a+3):ix.push(a,a+2,a+1,a,a+3,a+2)}
    p.mete({v,i:ix},{f:1,tx:'marmol',...o})};
export function crearMundo(esc,ren,bajo){
  const g1=new THREE.Group();esc.add(g1); // lo que sólo existe en el fiordo
  const act=[];
  // ---- cielo: pintado con nubes de verdad volumétricas y guardado en una imagen
  const tC=texturaDe(imC);tC.wrapS=THREE.RepeatWrapping;tC.minFilter=THREE.LinearFilter;tC.generateMipmaps=false;tC.needsUpdate=true;
  const matCielo=()=>new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{t:{value:tC},pul:{value:0},ga:{value:1.},ray:{value:0}},
    vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:CIELO});
  const cielo=new THREE.Mesh(new THREE.SphereGeometry(420,40,24),matCielo());cielo.frustumCulled=false;cielo.renderOrder=-10;esc.add(cielo);
  esc.fog=new THREE.FogExp2('#18202b',.0085);
  // ---- reflejos: el mismo cielo, con suelo nevado
  {const s=new THREE.Scene(),m=matCielo();m.uniforms.ga.value=1.5;s.add(new THREE.Mesh(new THREE.SphereGeometry(60,48,32),m));
   const su=new THREE.Mesh(new THREE.CircleGeometry(58,32),new THREE.MeshBasicMaterial({color:new THREE.Color(.05,.065,.09)}));su.rotation.x=-Math.PI/2;su.position.y=-4;s.add(su);
   const so=new THREE.Mesh(new THREE.SphereGeometry(4.5,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(5,6.2,8)}));so.position.set(-11,17,9).normalize().multiplyScalar(50);s.add(so);
   const p=new THREE.PMREMGenerator(ren);esc.environment=p.fromScene(s,.0).texture;p.dispose()}
  // ---- luces
  const hemi=new THREE.HemisphereLight('#7f9fc8','#262b36',.52);esc.add(hemi);
  const sol=new THREE.DirectionalLight('#a9c3ea',1.75);sol.position.set(-11,17,9);sol.castShadow=true;
  sol.shadow.mapSize.set(bajo?1024:4096,bajo?1024:4096);Object.assign(sol.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:2,far:52});sol.shadow.camera.updateProjectionMatrix();sol.shadow.bias=-.0004;sol.shadow.normalBias=.03;
  esc.add(sol,sol.target);
  const contra=new THREE.DirectionalLight('#ff8436',1.7);contra.position.set(0,9,-20);esc.add(contra);

  // ---- terreno
  const mS=material({esc:.16,nieve:1.05,borde:'#ffe6c4',fb:.10,refl:.55,rel:1.5}),fT=new Forja();
  {const an=[],N=bajo?150:300;let r=16.4;while(r<330){an.push(r);r*=r<30?(bajo?1.06:1.03):(bajo?1.09:1.045)}
   const v=[],ix=[];for(const r of an)for(let s=0;s<N;s++){const a=s/N*6.28319+(r*.13%.04),x=Math.sin(a)*r,z=Math.cos(a)*r;v.push(x,alt(x,z),z)}
   for(let i=0;i<an.length-1;i++)for(let s=0;s<N;s++){const a=i*N+s,b=i*N+(s+1)%N;ix.push(a,b+N,b,a,a+N,b+N)}
   fT.mete({v,i:ix},{c:'#5d6167',rug:.95,tx:'roca'});}
  const terreno=new THREE.Mesh(fT.geo(),mS);terreno.receiveShadow=true;g1.add(terreno);
  // agua del fiordo
  const agua=new THREE.Mesh(new THREE.PlaneGeometry(260,300),new THREE.MeshStandardMaterial({color:'#4a5a66',roughness:.16,metalness:.95}));agua.rotation.x=-Math.PI/2;agua.position.set(0,-2.6,-172);g1.add(agua);

  // ---- arena: hielo, losas de mármol griego y taracea de bronce
  const mP=material({esc:.55,patina:.35,borde:'#fff0d8',fb:.05,refl:.6});
  mP.defines={...mP.defines,SUELO:1};{const k=mP.customProgramCacheKey;mP.customProgramCacheKey=()=>'suelo'+k()};
  {const o=mP.onBeforeCompile;mP.onBeforeCompile=s=>{o(s);s.fragmentShader=s.fragmentShader.replace('// pátina verde',`
       float cp=vn(vBi*.42+3.)*.62+vn(vBi*2.1)*.26+vn(vBi*7.)*.12+smoothstep(10.,17.,length(vBi.xz))*.36+(1.-smoothstep(-.05,-.012,vBi.y))*.10;
       gS=smoothstep(.60,.76,cp-(cT.r-1.)*.10)*(1.-vMat.z)*step(.5,nB.y);
       // borde húmedo donde la nieve se derrite
       float hu=smoothstep(.44,.60,cp)*(1.-gS);diffuseColor.rgb*=1.-hu*.42;gR*=1.-hu*.62;
       if(gS>.01){vec2 pn=vBi.xz*.42;vec3 t=texture(tN,vec3(pn,7.)).xyz,t2=texture(tN,vec3(vBi.xz*1.7,7.)).xyz;gG=mix(gG,-vec3(t.x*2.-1.,0.,t.y*2.-1.)*1.1-vec3(t2.x*2.-1.,0.,t2.y*2.-1.)*.5-vec3(dFdx(cp),0.,dFdy(cp))*0.,gS);gR=mix(gR,t.z,gS);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.57,.67)*texture(tC,vec3(pn,7.)).r*2.,gS);}
       // pátina verde`)}}
  const p=new Forja(),MAR=['#a8a196','#8f8b84','#b5ae9f','#7d7c7b'];
  const cuna=hazCuna(p);
  p.mete(cil(17.6,17.6,.1,72),{m:M(0,-.115,0),c:'#4f7686',rug:.6,tx:'hielo'});
  cuna(0,2.3,0,Math.PI*1.99999,0,{c:'#4a5560',rug:.5});
  for(let k=0;k<16;k++){const a=k*22.5*R;p.mete(cono(.16,k%2?.75:1.15,4),{m:M(Math.sin(a)*(k%2?1.05:1.2),.001,Math.cos(a)*(k%2?1.05:1.2),90*R,0,-a,1,1,.05).premultiply(M()),c:'#c98f3e',met:1,rug:.35})}
  p.mete(aro(.55,.05,28,4),{m:M(0,.0,0,90*R,0,0,1,1,.3),c:'#c98f3e',met:1,rug:.35});p.mete(aro(2.05,.05,60,4),{m:M(0,.0,0,90*R,0,0,1,1,.3),c:'#c98f3e',met:1,rug:.35});
  let r=2.36,fila=0;
  while(r<16.6){const w=fila==4?1.5:1.18,n=Math.round(6.283*(r+w/2)/(fila==4?1.7:1.45)),c0=fila==4;
    for(let k=0;k<n;k++){const a=(k+(fila%2)*.5)/n*6.28319;if(!c0&&r>4.5&&azar()<(r-4)*.013)continue;
      const u=azar();cuna(r+.02,r+w-.02,a+.02/r,a+6.28319/n-.02/r,-.004-u*.016,{c:c0?'#39444f':MAR[k*7%4],rug:c0?.5:.62})
      if(c0){ // greca de bronce
        const am=a+3.14159/n,rm=r+w/2,g=(dx,dz,lx,lz)=>p.mete(caja(lx,.03,lz),{m:M(Math.sin(am)*rm,0,Math.cos(am)*rm,0,am).multiply(M(dx,.0,dz)),c:'#c98f3e',met:1,rug:.36});
        const e=.07,L=6.283*rm/n;g(0,-.55,L*1.03,e);g(-L*.36,-.05,e,1.0);g(0,.42,L*.72,e);g(L*.32,.1,e,.66);g(L*.08,-.2,L*.48,e);g(-L*.12,-.02,e,.36)}
    }r+=w;fila++}
  const piso=new THREE.Mesh(p.geo(),mP);piso.receiveShadow=true;g1.add(piso);

  // ---- ruinas griegas y restos nórdicos
  const f=new Forja(),mR=material({esc:.5,nieve:1,patina:.9,borde:'#ffe2b4',fb:.16,refl:.6,cerca:1});
  {const m0=f.mete.bind(f),MAD=new Set(['#5e3f2a','#4a3121','#7a5436','#6b4a30','#4a3426','#9c2a22','#d8cdb2','#2d5966']),PIE=new Set(['#5c6672','#59626d']);
   f.mete=(g,o)=>m0(g,{tx:o.met||o.luz?undefined:o.c==='#9fb0c4'?'nieve':o.c==='#25463f'?'lana':MAD.has(o.c)?'madera':PIE.has(o.c)?'roca':'marmol',te:MAD.has(o.c)?.8:1,...o})}
  const base=(x,z)=>alt(x,z);
  const nieve=(x,z,r,h=.4)=>{f.mete(pena(1.25,azar()*50,bajo?2:3),{m:M(x,base(x,z)-.05,z,0,azar()*6,0,r,h,r*.9),c:'#9fb0c4',rug:.95})};
  const estria=t=>1-.045*(.5+.5*Math.cos(t*18));
  const tambor=(m,h,r0,r1)=>f.mete(loft([[0,0,0,r0*.97,r0*.97],[0,.04,0,r0,r0],[0,h-.04,0,r1,r1],[0,h,0,r1*.97,r1*.97]],54,estria),{m,c:MAR[Math.floor(azar()*3)],rug:.8});
  // columnas que Talos puede tumbar: una pieza cada una mientras están de pie, y tambores sueltos al caer
  const columnas=[],conTx=(q,g,o)=>q.mete(g,{tx:'marmol',...o});
  const parte=(g,x,z,n,cap,dir)=>{const h=1.55,q=new Forja(),gi=new THREE.Matrix4().makeTranslation(-x,-g.elements[13],-z).multiply(g);let y=.7;const pz=[];
    const tam=(k,m,F)=>conTx(F,loft([[0,0,0,.84-k*.024,.84-k*.024],[0,.04,0,.86-k*.025,.86-k*.025],[0,h-.04,0,.86-(k+1)*.025,.86-(k+1)*.025],[0,h,0,.84-(k+1)*.024,.84-(k+1)*.024]],bajo?36:54,estria),{m,c:MAR[k*5%3],rug:.8});
    for(let k=0;k<n;k++){tam(k,gi.clone().multiply(M(k?entre(-.05,.05):0,y,k?entre(-.05,.05):0,0,azar())),q);const F=new Forja();tam(k,M(0,-h/2,0),F);pz.push({y:y+h/2,r:.82-k*.025,F});y+=h}
    const F=new Forja();if(cap){for(const [Q,m] of [[q,gi.clone().multiply(M(0,y,0))],[F,M(0,-.38,0)]]){conTx(Q,cil(1.05,.72,.42,24),{m:m.clone().multiply(M(0,.2,0)),c:'#d6cfc0'});conTx(Q,caja(2.2,.36,2.2),{m:m.clone().multiply(M(0,.58,0)),c:'#c9c2b4'})}pz.push({y:y+.38,r:.98,F})}
    else conTx(q,pena(.95,azar()*40),{m:gi.clone().multiply(M(.05,y-.12,0,.2,.6,.1,1,.55,1)),c:'#a8a196'});
    const mk=(F,v)=>{const m=new THREE.Mesh(F.geo(),mR);m.castShadow=m.receiveShadow=true;m.visible=v;g1.add(m);return m};
    const C={x,z,y0:g.elements[13],viva:true,m:mk(q,true),pz:pz.map(p=>({y:p.y,r:p.r,m:mk(p.F,false),p:new THREE.Vector3(),v:new THREE.Vector3()})),t:0,alto:y};C.m.position.set(x,C.y0,z);columnas.push(C);nieve(x,z,2.1,.5)};
  // n: cuál, a: hacia dónde cae
  const tumba=(C,a,fx)=>{if(!C.viva)return;C.viva=false;C.t=1e-3;C.an=.02;C.w=.35;C.a=a;C.eje=new THREE.Vector3(Math.cos(a),0,-Math.sin(a));C.fx=fx;C.roto=0};
  const repara=()=>{for(const C of columnas){C.viva=true;C.t=0;C.m.visible=true;C.m.quaternion.identity();for(const p of C.pz)p.m.visible=false}};
  const pasoC=dt=>{for(const C of columnas){if(C.viva||!C.t)continue;
    if(!C.roto){C.w+=Math.sin(Math.max(.05,C.an))*5.2*dt;C.an+=C.w*dt;C.m.quaternion.setFromAxisAngle(C.eje,C.an);
      if(C.an>1.36){C.roto=1;C.m.visible=false;const s=Math.sin(C.a),k=Math.cos(C.a),q=C.m.quaternion,la=new THREE.Quaternion().setFromAxisAngle(C.eje,Math.PI/2);
        for(const p of C.pz){p.p.set(0,p.y,0).applyQuaternion(q).add(C.m.position);p.v.set(s*entre(.2,1.2)+k*entre(-.7,.7),entre(.6,2.2),k*entre(.2,1.2)-s*entre(-.7,.7));p.gi=entre(-.25,.25);p.ro=0;p.m.visible=true;p.la=la.clone().premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),p.gi));p.m.position.copy(p.p);p.m.quaternion.copy(q);C.fx&&C.fx(p.p)}C.t=1e-3}}
    else if(C.t<3){C.t+=dt;for(const p of C.pz){const s=base(p.p.x,p.p.z)+p.r*.86;p.v.y-=16*dt;p.p.addScaledVector(p.v,dt);if(p.p.y<s){p.p.y=s;if(p.v.y<-1.5)p.v.y*=-.24;else p.v.y=0;const f=Math.exp(-5*dt);p.v.x*=f;p.v.z*=f}p.m.position.copy(p.p);p.m.quaternion.slerp(p.la,1-Math.exp(-7*dt))}}}};
  const columna=(x,z,n,inc=0,dir=0,cap,rompe)=>{const g=new THREE.Matrix4().multiplyMatrices(M(x,base(x,z)-.35,z,0,dir),M(0,0,0,inc));
    const b=(gg,m,o)=>f.mete(gg,{m:g.clone().multiply(m),...o});
    b(caja(2.3,.6,2.3),M(0,.2,0),{c:'#b3ac9e'});b(cil(.98,1.08,.24,24),M(0,.6,0),{c:'#c9c2b4'});
    if(rompe)return parte(g,x,z,n,cap,dir);
    let y=.7;for(let k=0;k<n;k++){const h=1.55;tambor(g.clone().multiply(M(k?entre(-.05,.05):0,y,k?entre(-.05,.05):0,0,azar())),h,.86-k*.025,.86-(k+1)*.025);y+=h}
    if(cap){b(cil(1.05,.72,.42,24),M(0,y+.2,0),{c:'#d6cfc0'});b(caja(2.2,.36,2.2),M(0,y+.58,0),{c:'#c9c2b4'})}
    else b(pena(.95,azar()*40),M(.05,y-.12,.0,.2,.6,.1,1,.55,1),{c:'#a8a196'});
    nieve(x,z,2.1,.5)};
  const L=(a,r)=>[Math.sin(a*R)*r,Math.cos(a*R)*r];
  for(const [a,r,n,i,c,ro] of [[148,19,5,.03,1,1],[212,19,4,-.05,0,1],[118,19.6,2,.12,0],[238,19,6,.02,1,1],[90,19.2,5,.05,1,1],[274,19.2,3,.0,0,1],[62,21.5,1,.05,0],[297,19,4,-.05,1,1],[32,19.2,4,.05,0,1],[332,19.2,5,.02,1,1]]){const [x,z]=L(a,r);columna(x,z,n,i,a*R,c,ro)}
  // columna caída, apoyada en la nieve
  for(const [a,rr,g] of [[50,20.5,1.2],[285,24,.5]]){const [x,z]=L(a,rr);for(let k=0;k<3;k++){const m=M(x+Math.sin(g)*k*1.75,base(x+Math.sin(g)*k*1.75,z+Math.cos(g)*k*1.75)+.5,z+Math.cos(g)*k*1.75,0,g).multiply(M(0,0,0,90*R));tambor(m,1.6,.82,.80);nieve(x+Math.sin(g)*(k*1.75+.8),z+Math.cos(g)*(k*1.75+.8),1.3,.5)}}
  // frontón clavado en la nieve
  {const s=new THREE.Shape();s.moveTo(-5,0);s.lineTo(5,0);s.lineTo(0,2.5);s.closePath();const i=new THREE.Path();i.moveTo(-3.6,.4);i.lineTo(3.6,.4);i.lineTo(0,2.0);i.closePath();s.holes.push(i);
   const g=new THREE.ExtrudeGeometry(s,{depth:.9,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:1});const g2=new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-4,.2),new THREE.Vector2(4,.2),new THREE.Vector2(0,2.2)]),{depth:.4,bevelEnabled:false});
   const [x,z]=L(8,25),m=M(x,base(x,z)-.9,z,-.12,188*R,.22);f.mete(g,{m,c:'#cfc8b9',f:1});f.mete(g2,{m:m.clone().multiply(M(0,0,.2)),c:'#9b978f',f:1});
   f.mete(cil(.62,.62,.16,24),{m:m.clone().multiply(M(0,.98,.86,90*R)),c:'#c98f3e',met:1,rug:.4});nieve(x-3,z,3,.9);nieve(x+3,z+.5,2.6,.8)}
  // piedras rúnicas
  for(const [a,r,h] of [[172,20,3.4],[190,21.5,2.6],[75,18.6,2.6],[255,18.4,3.0],[312,18.8,2.7],[20,19.2,2.4]]){const [x,z]=L(a,r),m=M(x,base(x,z)-.5,z,entre(-.06,.06),a*R+Math.PI,entre(-.08,.08));
    f.mete(loft([[0,0,0,.95,.42,3],[0,h*.4,0,.9,.38,3],[0,h*.8,0,.72,.32,2.8],[0,h+.3,0,.36,.2],[0,h+.5,0,.1,.08]],28,(t,i)=>1+Math.sin(t*3+i*2)*.05+Math.sin(t*9+i*5)*.018),{m,c:'#6a6f77',tx:'roca'});
    for(let k=0;k<4;k++){const y=.95+k*.46;if(y>h)break;const q=m.clone().multiply(M(0,y,.385-k*.012));const b=(x,y,l,g)=>f.mete(caja(.045,l,.07),{m:q.clone().multiply(M(x,y,0,0,0,g)),c:'#18d8c6',luz:.9});
      b(-.08,0,.36,0);[[b(.03,.1,.24,.8),0],0];if(k%2)b(.03,-.05,.24,-.8);else b(.03,-.08,.22,.8)}
    nieve(x,z,1.4,.45)}
  // drakkar varado
  {const x=-23,z=-9,m=M(x,base(x,z)-.35,z,.05,.55,.24),v=[],ix=[],N=17,K=9;
   for(let i=0;i<N;i++){const t=i/(N-1)*2-1,w=Math.pow(1-t*t*.985,.6)*1.75,q=Math.pow(Math.abs(t),3.2)*2.6;for(let k=0;k<K;k++){const a=(k/(K-1)*2-1)*88*R;v.push(Math.sin(a)*w,q+1.5-Math.cos(a)*1.5+.0,t*6.4)}}
   for(let i=0;i<N-1;i++)for(let k=0;k<K-1;k++){const a=i*K+k,b=a+1,c=a+K,d=c+1;ix.push(a,c,d,a,d,b)}
   const n=v.length/3,v2=v.slice();for(let i=0;i<n;i++){v2[i*3]*=.93;v2[i*3+1]+=.09}
   f.mete({v,i:ix.slice().reverse()},{m,c:'#5e3f2a',f:1});f.mete({v:v2,i:ix},{m,c:'#4a3121',f:1});
   for(const s of [-1,1]){let pr=null;for(let i=0;i<N;i++){const t=i/(N-1)*2-1,w=Math.pow(1-t*t*.985,.6)*1.72,q=Math.pow(Math.abs(t),3.2)*2.6+1.45,c=[s*w,q,t*6.4];if(pr){const d=c.map((e,j)=>e-pr[j]),l=Math.hypot(...d);f.mete(cil(.09,.09,l*1.05,6),{m:m.clone().multiply(hacia(c.map((e,j)=>(e+pr[j])/2),d)),c:'#7a5436'})}pr=c}
     for(let i=0;i<7;i++){const t=(i-3)*.17,w=Math.pow(1-t*t*.985,.6)*1.75;f.mete(cil(.5,.5,.09,16),{m:m.clone().multiply(M(s*(w+.07),1.4,t*6.4,0,0,90*R)),c:['#9c2a22','#d8cdb2','#2d5966'][i%3]});f.mete(bola(.13,8,6),{m:m.clone().multiply(M(s*(w+.13),1.4,t*6.4)),c:'#8b949c',met:1,rug:.4})}}
   f.mete(cil(.14,.18,5,8),{m:m.clone().multiply(M(0,2.6,0,.0,0,.05)),c:'#5e3f2a'});f.mete(cil(.09,.09,4.4,6),{m:m.clone().multiply(M(0,4.4,0,0,0,80*R)),c:'#5e3f2a'});
   for(const s of [-1,1]){let pr=[0,3.7,s*6.35];for(let k=1;k<9;k++){const a=k/8*2.6,c=[0,3.7+Math.sin(a)*1.25,s*(6.35+(1-Math.cos(a))*.55-.25*Math.max(0,k-5)*.4)];const d=c.map((e,j)=>e-pr[j]),l=Math.hypot(...d)||.1;f.mete(cil(.2-k*.012,.21-k*.012,l*1.15,8),{m:m.clone().multiply(hacia(c.map((e,j)=>(e+pr[j])/2),d)),c:'#7a5436'});pr=c}
     f.mete(bola(.3,8,6),{m:m.clone().multiply(M(0,pr[1],pr[2]-s*.08,0,0,0,.8,.8,1.3)),c:'#7a5436'})}
   for(const [dx,dz] of [[0,0],[1.6,2.5],[-1.6,-2.5],[2.4,4.2],[-2.2,-4.4]])nieve(x+dx,z+dz,2.6,.75)}
  // lanzas y estandartes
  for(let k=0;k<13;k++){const a=k*31+14,rr=18+(k*7%5)*.7,[x,z]=L(a,rr),m=M(x,base(x,z)-.3,z,entre(-.28,.28),azar()*6,entre(-.25,.25));
    f.mete(cil(.032,.036,2.7,6),{m:m.clone().multiply(M(0,1.35,0)),c:'#6b4a30'});f.mete(cono(.09,.42,4),{m:m.clone().multiply(M(0,2.88,0,0,0,0,1,1,.35)),c:'#9aa6b0',met:1,rug:.35,f:1})}
  // pinos nevados con tronco enterrado
  for(let k=0;k<(bajo?46:80);k++){const a=k*137.5,rr=29+(k*37%60)*.62;if(Math.cos(a*R)<-.42)continue;const [x,z]=L(a,rr),h=entre(4,8.5),y=base(x,z)-.4;
    f.mete(cil(.10,.24,h*.95,7),{m:M(x,y+h*.47,z),c:'#4a3426'});
    // ramas en capas, caídas por el peso de la nieve
    const Q=bajo?7:10,G=bajo?14:22;for(let j=0;j<Q;j++){const t=j/(Q-1),R0=h*(.27*(1-t*.88))*entre(.88,1.1),y1=y+h*(.20+t*.72),gi=azar()*6,v=[],ix=[];
      for(let q=0;q<G;q++){const an=q/G*6.283+gi,pu=q%2?1:.52,rr=R0*pu*(.85+.3*Math.abs(Math.sin(q*7.3+j)));v.push(0,y1+h*.075,0, Math.cos(an)*rr*.55,y1+h*.018-(q%2?0:.03*h),Math.sin(an)*rr*.55, Math.cos(an)*rr,y1-h*.052*pu,Math.sin(an)*rr)}
      for(let q=0;q<G;q++){const a=q*3,b=(q+1)%G*3;ix.push(a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2,a,a+1,b+1,a+1,b+2,b+1,a+1,a+2,b+2)}f.mete({v,i:ix},{m:M(x,0,z,entre(-.02,.02)*0,0,0),c:'#2b4038',rug:.95,f:0})}}
  // peñascos en la orilla de la arena
  for(let k=0;k<44;k++){const a=k*8.4+entre(-3,3),rr=entre(17.4,20.5),[x,z]=L(a,rr),s=entre(.35,1.0);f.mete(pena(s*1.35,k*3.7,bajo?2:3),{m:M(x,base(x,z)+s*.12,z,azar()*.6,azar()*6,0,1.15,.8,1),c:'#6d7177',tx:'roca'})}
  const ruinas=new THREE.Mesh(f.geo(),mR);ruinas.castShadow=true;ruinas.receiveShadow=true;g1.add(ruinas);

  // ---- el Olimpo cayendo de cabeza por la grieta
  const o=new Forja();
  {o.mete(loft([[0,0,0,30,22],[0,7,0,27,20],[0,16,0,19,14],[0,28,0,9,8],[0,37,0,1.5,1.5]].flatMap((r,i,L)=>i<L.length-1?[0,.25,.5,.75].map(k=>r.map((v,q)=>v+(L[i+1][q]-v)*k)):[r]),44,(t,i)=>1+Math.sin(t*5+i*.75)*.11+Math.sin(t*11+i*.4)*.06+(ru3(Math.cos(t)*3+9,i*.6,Math.sin(t)*3+9)-.5)*.42),{c:'#7f7a78',tx:'roca'});
   o.mete(caja(36,1.4,24),{m:M(0,-.6,0),c:'#cdbfa6',tx:'marmol'});o.mete(caja(33,1.4,21),{m:M(0,-1.9,0),c:'#d8cbb2',tx:'marmol'});
   for(let k=0;k<7;k++)for(const s of [-1,1]){if(k==5&&s>0)continue;o.mete(cil(1.05,1.2,12,10),{m:M(-15+k*5,-8.5,s*9),c:'#e3d6bd',tx:'marmol'})}
   o.mete(caja(34,2,22),{m:M(0,-15.4,0),c:'#d8cbb2',tx:'marmol'});const s=new THREE.Shape([new THREE.Vector2(-11,0),new THREE.Vector2(0,-5),new THREE.Vector2(11,0)]);const g=new THREE.ExtrudeGeometry(s,{depth:34,bevelEnabled:false});o.mete(g,{m:M(-17,-16.4,0,0,90*R),c:'#cdbfa6',tx:'marmol',f:1});
   for(let k=0;k<26;k++){const a=k*2.4;o.mete(pena(entre(.9,3.2),k*2.3,2),{m:M(Math.cos(a)*entre(24,42),entre(-34,22),Math.sin(a)*24,azar()*3,azar()*3),c:'#a89c8c',tx:'roca'})}}
  const olimpo=new THREE.Mesh(o.geo(),material({esc:.045,borde:'#ffd08a',fb:.6,refl:.6}));olimpo.position.set(-92,88,-190);olimpo.rotation.set(.3,.75,-.28);esc.add(olimpo);
  act.push(t=>{olimpo.position.y=88+Math.sin(t*.16)*1.6;olimpo.rotation.z=-.28+Math.sin(t*.11)*.012});

  // ---- braseros con fuego
  let br=[[160,16.9],[200,16.9],[100,17],[260,17],[45,17.1],[315,17.1]].map(([a,r])=>L(a,r));
  const br1=br;
  const hazBra=(br,g)=>{const fb=new Forja();for(const [x,z] of br){for(let k=0;k<3;k++){const a=k*2.094;fb.mete(cil(.045,.06,1.45,6),{m:hacia([x+Math.sin(a)*.34,.66,z+Math.cos(a)*.34],[-Math.sin(a)*.32,1.3,-Math.cos(a)*.32]),c:'#4b3a2a',met:.8,rug:.5})}
    fb.mete(loft([[0,0,0,.18,.18],[0,.12,0,.42,.42],[0,.36,0,.62,.62],[0,.42,0,.60,.60]],16),{m:M(x,1.2,z),c:'#a86e30',met:1,rug:.4});fb.mete(aro(.61,.045,22,6),{m:M(x,1.6,z,90*R),c:'#d9a441',met:1,rug:.35});
    for(let k=0;k<9;k++)fb.mete(pena(.24,k*3+x,1),{m:M(x+Math.sin(k*2.4)*(k?.33:0),1.58,z+Math.cos(k*2.4)*(k?.33:0)),c:k%3?'#2a1712':'#ff5a14',luz:k%3?.0:.9,tx:'roca',te:2})}
  const bra=new THREE.Mesh(fb.geo(),material({esc:1.6,patina:.8,refl:.8,cerca:1}));bra.castShadow=true;g.add(bra);
    const gF=new THREE.InstancedBufferGeometry();{const q=new THREE.PlaneGeometry(1.7,2.5);gF.index=q.index;gF.setAttribute('position',q.attributes.position);gF.setAttribute('uv',q.attributes.uv);gF.setAttribute('of',new THREE.InstancedBufferAttribute(new Float32Array(br.flatMap(([x,z])=>[x,2.6,z])),3));gF.setAttribute('en',br.en=new THREE.InstancedBufferAttribute(new Float32Array(br.length).fill(1),1));gF.instanceCount=br.length}
    const fuego=new THREE.Mesh(gF,mF);fuego.frustumCulled=false;g.add(fuego)};
  const mF=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2,uniforms:{t:{value:0}},
    vertexShader:'attribute vec3 of;attribute float en;varying vec2 u;varying float s,ce;void main(){u=uv;s=of.x*3.+of.z;ce=smoothstep(2.6,4.6,distance(cameraPosition,of));vec3 d=normalize(cameraPosition-of);vec3 r=normalize(cross(vec3(0,1,0),d));gl_Position=projectionMatrix*viewMatrix*vec4(of+r*position.x*(.35+.65*en)+vec3(0,(position.y+1.25)*(.22+.78*en)-1.25,0),1.);}',
    fragmentShader:`uniform float t;varying vec2 u;varying float s,ce;${RUIDO}void main(){vec2 p=u;float n=vn(vec3(p.x*4.,p.y*3.4-t*3.4,s+t*.5))*.6+vn(vec3(p.x*9.,p.y*7.-t*5.5,s))*.4;float a=1.-smoothstep(.0,.38*(1.-p.y*.9),abs(p.x-.5+(n-.5)*.35*p.y));a*=smoothstep(1.02,.25,p.y+(1.-n)*.65)*smoothstep(0.,.10,p.y);vec3 c=mix(vec3(1.,.25,.04),vec3(1.,.85,.42),a*1.1-p.y*.45);gl_FragColor=vec4(c*a*1.1*ce,a*ce);}`}),3.2);
  hazBra(br,g1);act.push(t=>mF.uniforms.t.value=t);
  // el fuego alumbra de verdad: pocas luces que se quedan en los braseros más cercanos a la pelea
  const luces=[];for(let k=0;k<(bajo?2:3);k++){const l=new THREE.PointLight('#ff8a3a',0,15,1.7);const [x,z]=br[k];l.position.set(x*.96,2.7,z*.96);l.userData={k,i:0};esc.add(l);luces.push(l)}
  const foco=new THREE.Vector3();let tA=0;
  act.push(t=>{const dt=lim(t-tA,0,.1);tA=t;const o=br.map(([x,z,e],k)=>[Math.hypot(x-foco.x,z-foco.z)+(e===0?500:0),k]).sort((a,b)=>a[0]-b[0]).slice(0,luces.length).map(a=>a[1]);
    for(const l of luces){const u=l.userData,si=o.includes(u.k);u.i+=((si?1:0)-u.i)*(1-Math.exp(-4*dt));if(!si&&u.i<.03){const n=o.find(k=>!luces.some(q=>q.userData.k===k));if(n!==undefined){u.k=n;l.position.set(br[n][0]*(br===br1?.96:1),2.7,br[n][1]*(br===br1?.96:1))}}
      l.intensity=u.i*(br[u.k]&&br[u.k][2]===0?.05:1)*(30+Math.sin(t*11+u.k*2)*3+Math.sin(t*17.3+u.k*5)*3.5+Math.sin(t*5.1+u.k)*3)}});
  // rayos de luz que bajan de la grieta
  const mL=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,side:2,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float t;varying vec2 u;void main(){float a=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*smoothstep(0.,.55,u.y)*smoothstep(1.,.8,u.y);gl_FragColor=vec4(vec3(1.,.72,.40)*a*(.12+.03*sin(t*.6+u.x*4.)),1.);}'}),1.6);
  for(let k=0;k<4;k++){const q=new THREE.Mesh(new THREE.PlaneGeometry(15+k*7,150),mL);q.position.set(-36+k*24,58,-150-k*6);q.rotation.z=(k-1.5)*.20;esc.add(q)}act.push(t=>mL.uniforms.t.value=t);

  return {sol,cielo,olimpo,foco,g1,hemi,contra,hazBra,mP,prende(l){let c=0;l.forEach((b,i)=>{const v=l.en.array[i],n=v+((b[2]??1)-v)*.08;if(Math.abs(n-v)>.0005){l.en.array[i]=n;c=1}});if(c)l.en.needsUpdate=true},fuegos(l){br=l||br1;for(const q of luces){q.userData.k=-1;q.userData.i=0;q.intensity=0}},columnas,tumba,repara,pasoC,rayo(v){cielo.material.uniforms.ray.value=v;hemi.intensity=.52+v*1.5},paso(t){for(const a of act)a(t)}};
}

export function crearAnfora(){
  const f=new Forja();
  f.mete(loft([[0,0,0,.14,.14],[0,.05,0,.15,.15],[0,.09,0,.10,.10],[0,.3,0,.27,.27],[0,.55,0,.34,.34],[0,.78,0,.25,.25],[0,.92,0,.11,.11],[0,1.1,0,.10,.10],[0,1.15,0,.17,.17],[0,1.19,0,.16,.16]],20),{tx:'liso',te:.6,t:(x,y)=>new THREE.Color(y>.48&&y<.64?'#c9a86f':(y>.42&&y<.70)||y<.12||y>.98?'#1d1614':'#8c4527'),rug:.45});
  for(const s of [-1,1])f.mete(aro(.15,.026,14,6,Math.PI),{m:M(s*.13,.93,0,0,0,-s*90*R),c:'#1d1614',rug:.5});
  for(let k=0;k<10;k++){const a=k*.628;f.mete(bola(.03,6,4),{m:M(Math.sin(a)*.337,.56,Math.cos(a)*.337),c:'#7dffb0',luz:1})}
  return f.geo();
}
