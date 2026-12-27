// El bosque de dos mundos: sendero nevado entre pinos y cipreses, un pórtico griego y el claro de la luna.
import * as THREE from 'three';
import {Forja,loft,caja,bola,cono,cil,aro,M,hacia,azar,entre,material} from './forma.js';
import {suave,lim,V} from './huesos.js';
import {pena,hazCuna} from './mundo.js';
import {crearPuente,crearRemo} from './sendero.js';
const R=Math.PI/180,RA=14.6,Z1=116,BZ=[96,84],HU=[0,75,3.4]; // fin del sendero, bordes del barranco y hueco del remo
// el sendero serpentea; se ensancha en el pórtico, donde hay emboscada
export const cx=z=>Math.sin((z-14)*.075)*4.2*suave((z-10)/8);HU[0]=cx(75)+9.2;
const ancho=z=>3.3+3.3*Math.exp(-(((z-36)/8)**2))+2.9*Math.exp(-(((z-62)/6.5)**2));
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=suave(x-i),g=suave(y-j);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g};
// distancia al terreno pisable: negativa adentro
const dCla=(x,z)=>Math.hypot(x,z)-RA;
const dSen=(x,z)=>{const q=lim(z,8,Z1),a=Math.abs(x-cx(q))-ancho(q);return z>=8&&z<=Z1?a:Math.hypot(Math.max(a,0),z-q)};
const dHu=(x,z)=>{const a=cx(75);return Math.min(Math.hypot(x-HU[0],z-HU[1])-HU[2],Math.hypot(x-lim(x,a,HU[0]),z-HU[1])-1.9)};
export const dist=(x,z)=>Math.min(dCla(x,z),dSen(x,z),dHu(x,z));
// barranco que cruza el valle
const barr=(x,z)=>{const w=.9*(n2(x*.45+3,z*.2)-.5)*suave((Math.abs(x-cx(90))-3.6)/2),k=Math.min(z-BZ[1]+w,BZ[0]-z+w);return suave((k+.15)/.9)};
export function alt2(x,z){
  const d=dist(x,z),r=Math.hypot(x,z);let y=-.055+n2(x*.7,z*.7)*.03;
  y+=suave((d-.5)/4.5)*(1.0+n2(x*.22+9,z*.22)*1.5)+suave((d-3)/22)*(n2(x*.09,z*.09)*6+n2(x*.31,z*.31)*1.2);
  const al=1-.85*suave((-z/(r||1)-.55)/.35); // al fondo el bosque se abre y deja ver la grieta
  {const b=barr(x,z);if(b>0)y-=b*(13.5+n2(x*.3,z*.3)*2)*suave((62-Math.abs(x))/20)}
  y+=suave((d-26)/70)*(14+n2(x*.02+3,z*.02)*46+n2(x*.06,z*.06)*12)*al;
  return y}

export function crearBosque(J,mundo,bajo){
  const g=new THREE.Group(),mR=material({esc:.5,nieve:1,patina:.9,borde:'#cfe0ff',fb:.14,refl:.55,cerca:1});J.esc.add(g);
  const norte=[]; // árboles del principio del sendero: no se dibujan durante la pelea
  const lados=(z,e=0)=>[cx(z)-ancho(z)-e,cx(z)+ancho(z)+e];
  // ---- terreno: malla fina cerca del sendero y gruesa lejos
  const mS=material({esc:.16,nieve:1.05,borde:'#dfe9ff',fb:.08,refl:.5,rel:1.5});
  {const o=mS.onBeforeCompile,k=mS.customProgramCacheKey;mS.customProgramCacheKey=()=>'sendero'+k();mS.onBeforeCompile=s=>{o(s);
    // la nieve pisada deja ver la tierra en medio del camino
    s.fragmentShader=s.fragmentShader.replace('#ifdef CON_NIEVE\n','#ifdef CON_NIEVE\n        float zz=clamp(vBi.z,8.,116.),cxz=sin((zz-14.)*.075)*4.2*smoothstep(10.,18.,zz),pis=max(smoothstep(2.3,.5,abs(vBi.x-cxz)+(vn(vBi*1.3)-.5)*2.6)*smoothstep(8.,12.,vBi.z)*smoothstep(120.,112.,vBi.z),smoothstep(13.,10.,length(vBi.xz)+(vn(vBi*.8)-.5)*4.));\n')
      .replace('gS=smoothstep(.50,.66,','gS=(1.-pis*.72*smoothstep(.30,.62,vn(vBi*2.2)*.6+vn(vBi*6.)*.4))*smoothstep(.50,.66,')}}
  {const eje=(a,b,p,L)=>{const v=[];for(let q=a;q<=b;q+=p)v.push(q);let q=p,x=a,y=b;const i=[],f=[];while(x>-L||y<L){q*=1.22;if(x>-L){x-=q;i.unshift(x)}if(y<L){y+=q;f.push(y)}}return[...i,...v,...f]};
   const X=eje(-20,20,bajo?1.0:.62,300),Z=eje(-20,122,bajo?1.0:.66,300),v=[],ix=[],n=X.length;for(const z of Z)for(const x of X)v.push(x,alt2(x,z),z);
   for(let j=0;j<Z.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+n,a+n+1,a,a+n+1,a+1)}
   const f=new Forja();f.mete({v,i:ix},{c:'#4e4a45',rug:.95,tx:'roca'});const m=new THREE.Mesh(f.geo(),mS);m.receiveShadow=true;m.frustumCulled=false;g.add(m)}

  // ---- árboles repetidos: dos pinos y un ciprés
  const arbol=(tipo,s)=>{const f=new Forja(),cip=tipo===2,h=cip?7.2:6.4,Q=cip?(bajo?17:30):(bajo?9:14),G=cip?(bajo?14:22):bajo?14:24,rn=k=>h2(k*3.1+s,k*1.7+s*2);
    f.mete(cil(cip?.07:.09,cip?.16:.23,h*(cip?.5:.95),7),{m:M(0,h*(cip?.22:.45),0),c:'#4a3426',tx:'madera',te:.8});
    if(cip)f.mete(loft([[0,.55,0,.12,.12],[0,1.3,0,.48,.48],[0,2.8,0,.60,.60],[0,4.6,0,.46,.46],[0,6.3,0,.18,.18],[0,7.15,0,.02,.02]],12,(t,i)=>1+Math.sin(t*5+i*2.1)*.10),{c:'#263d30',rug:.95,tx:'madera',te:3});
    for(let j=0;j<Q;j++){const t=j/(Q-1),v=[],ix=[],gi=rn(j)*6;
      if(cip){const y=.7+t*5.7,R0=.30+.52*Math.pow(Math.sin(Math.min(1,.16+t*.92)*Math.PI),.75);for(let q=0;q<G;q++){const a=q/G*6.283+gi,pu=q%2?1:.62,ra=rn(j*20+q),rr=R0*(.80+.20*pu)*(.80+.34*ra),al=(.34+.44*ra)*pu;v.push(Math.cos(a)*rr*.62,y-.22,Math.sin(a)*rr*.62,Math.cos(a)*rr*1.02,y+al*.35,Math.sin(a)*rr*1.02,Math.cos(a+.05)*rr*(.92-.1*ra),y+al+.08,Math.sin(a+.05)*rr*(.92-.1*ra))}
        for(let q=0;q<G;q++){const a=q*3,b=(q+1)%G*3;ix.push(a,a+1,b+1,a,b+1,b,a+1,a+2,b+2,a+1,b+2,b+1)}f.mete({v,i:bajo?ix:[...ix,...ix.map((_,i)=>ix[i-i%3+[0,2,1][i%3]])]},{c:['#30483a','#293f33','#38513f'][j%3],rug:.95,tx:'lana',te:.8,t:(x,yy,z)=>.62+.45*suave((Math.hypot(x,z)/R0-.6)/.4)})}
      else{const R0=h*(.29*(1-t*.88))*(.88+.22*rn(j)),y1=h*(.17+t*.74);
        for(let q=0;q<G;q++){const an=q/G*6.283+gi,pu=q%2?1:.52,rr=R0*pu*(.85+.3*Math.abs(Math.sin(q*7.3+j+s)));v.push(0,y1+h*.075,0,Math.cos(an)*rr*.55,y1+h*.018-(q%2?0:.03*h),Math.sin(an)*rr*.55,Math.cos(an)*rr,y1-h*.052*pu,Math.sin(an)*rr)}
        for(let q=0;q<G;q++){const a=q*3,b=(q+1)%G*3;ix.push(a,b+1,a+1,a+1,b+1,b+2,a+1,b+2,a+2,a,a+1,b+1,a+1,b+2,b+1,a+1,a+2,b+2)}f.mete({v,i:ix},{c:'#2b4038',rug:.95,tx:'madera',te:2})}}
    const ge=f.geo();if(cip){const p=ge.attributes.position,n=ge.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)||1;if(r<.2)continue;const y=.30+.5*(p.getY(i)/7.2),l=Math.hypot(1,y);n.setXYZ(i,x/r/l,y/l,z/r/l)}}return ge};
  {const lug=[[[],[]],[[],[]],[[],[]]],lej2=[[[],[]],[[],[]],[[],[]]];let k=0,int=0;const N=bajo?200:520,O=new THREE.Object3D(),CO=new THREE.Color();
   while(k<N&&int++<N*30){const l=Math.random,u=h2(int,1.3),w=h2(int,7.7),q=h2(int,3.9);const z=-46+u*196,x=(w*2-1)*(16+42*q),d=dist(x,z);if(d<2.0||d>46||z>81&&z<99)continue;if(d>9&&h2(int,5.1)>.55+.0*z)continue;
     if(z<-14&&Math.abs(x+2)<13+(-14-z)*.35)continue; // se deja ver el templo y la grieta
     const mito=n2(x*.09+20,z*.09),t=mito>.56?2:h2(int,2.2)<.5?0:1;if([...lug[t][0],...lug[t][1],...lej2[t][0],...lej2[t][1]].some(p=>Math.hypot(p[0]-x,p[1]-z)<1.5))continue;
     (z>82?lej2:lug)[t][d<10?0:1].push([x,z,.72+h2(int,9.1)*.75,h2(int,4.4)*6.28]);k++}
   [0,1,2].forEach(t=>{const ge=arbol(t,t*3.7+1);[...lug[t],...lej2[t]].forEach((L,j)=>{const lej=j%2;if(!L.length)return;const m=new THREE.InstancedMesh(ge,mR,L.length);L.forEach(([x,z,s,r],i)=>{O.position.set(x,alt2(x,z)-.25,z);O.rotation.set((h2(i,1)-.5)*.07,r,(h2(i,2)-.5)*.07);O.scale.set(s,s*(.92+h2(i,3)*.2),s);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,CO.setScalar(.8+h2(i,6)*.4))});m.castShadow=!lej;m.receiveShadow=!lej;m.frustumCulled=false;g.add(m);if(j>1)norte.push(m)})})}

  // ---- ruinas griegas y restos nórdicos
  const f=new Forja(),MAR=['#a8a196','#8f8b84','#b5ae9f'],cho=[];
  const nieve=(x,z,r,h=.4)=>f.mete(pena(1.25,azar()*50,2),{m:M(x,alt2(x,z)-.06,z,0,azar()*6,0,r,h,r*.9),c:'#9fb0c4',rug:.95,tx:'nieve'});
  const estria=t=>1-.045*(.5+.5*Math.cos(t*18));
  const columna=(m,n,e=1,cap=1,roto=0,ff=f)=>{const b=(ge,q,o)=>ff.mete(ge,{m:m.clone().multiply(M(0,0,0,0,0,0,e)).multiply(q),tx:'marmol',...o});b(caja(2.3,.6,2.3),M(0,.0,0),{c:'#b3ac9e'});b(cil(.98,1.08,.24,24),M(0,.4,0),{c:'#c9c2b4'});let y=.5;
    for(let k=0;k<n;k++){const r0=.86-k*.028,r1=r0-.028;b(loft([[0,0,0,r0*.97,r0*.97],[0,.04,0,r0,r0],[0,1.51,0,r1,r1],[0,1.55,0,r1*.97,r1*.97]],bajo?28:44,estria),M(entre(-.03,.03),y,entre(-.03,.03),0,azar()),{c:MAR[k*7%3],rug:.8});y+=1.55}
    if(cap){b(cil(1.02,.70,.42,24),M(0,y+.2,0),{c:'#d6cfc0'});b(caja(2.15,.36,2.15),M(0,y+.58,0),{c:'#c9c2b4'})}else if(roto)b(pena(.92,azar()*40,2),M(.05,y-.14,0,.2,.6,.1,1,.55,1),{c:'#a8a196'});return y*e};
  // claro: cuatro columnas truncas que sirven de cubierta
  const cols=[];for(const [a,n] of [[42,3],[137,1],[222,2],[318,4]]){const x=Math.sin(a*R)*8.7,z=Math.cos(a*R)*8.7,fc=new Forja();const top=columna(M(0,-.12,0,0,a*R),n,.78,0,1,fc)-.12;const m=new THREE.Mesh(fc.geo(),mR);m.position.set(x,0,z);m.castShadow=m.receiveShadow=true;g.add(m);
    const fr=new Forja();for(let k=0;k<7;k++){const b=k*2.4,q=.3+.13*k;fr.mete(pena(.42,k*3.3+a,1),{m:M(Math.sin(b)*q,.02,Math.cos(b)*q,azar(),azar()*6,0,1,.45,1),c:MAR[k%3],tx:'marmol'})}const re=new THREE.Mesh(fr.geo(),mR);re.position.set(x,0,z);re.receiveShadow=true;re.visible=false;g.add(re);
    nieve(x+Math.sin(a*R)*.7,z+Math.cos(a*R)*.7,1.0,.35);const c=[x,z,1.02];cho.push(c);cols.push({x,z,top,m,re,c,viva:1,vida:4})}
  // pórtico sobre el sendero
  {const z=25.2,c=cx(z),w=ancho(z)+.95;let y=0;for(const s of [-1,1])y=columna(M(c+s*w,-.15,z),4,.92);y+=.72;
   f.mete(caja(w*2+3.2,.85,1.9),{m:M(c,y+.36,z,0,0,.012),c:'#c9c2b4',tx:'marmol'});f.mete(caja(w*2+3.7,.32,2.3),{m:M(c,y+.94,z,0,0,.012),c:'#d6cfc0',tx:'marmol'});
   // luna en el dintel, con runas a los lados
   const L=new THREE.Shape();L.absarc(0,0,.62,-.9,Math.PI+.9,false);L.absarc(0,.30,.50,Math.PI+.62,-.62,true);const lu=new THREE.ExtrudeGeometry(L,{depth:.10,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:1});lu.rotateZ(Math.PI);
   f.mete(lu,{m:M(c,y+1.95,z-.05),c:'#c8d4e2',met:1,rug:.35});f.mete(cil(.05,.07,.9,8),{m:M(c,y+1.25,z),c:'#8b949c',met:1,rug:.4});
   for(const q of [-1,1])for(let k=0;k<5;k++)for(const l of [-1,1]){const x=c+l*(1.0+k*.62);f.mete(caja(.055,.42,.03),{m:M(x,y+.36,z+q*.955,0,0,.012),c:'#8fc4ff',luz:.7});f.mete(caja(.05,.22,.03),{m:M(x+.08,y+.36+(k%2?.1:-.1),z+q*.955,0,0,k%2?.8:-.8),c:'#8fc4ff',luz:.7})}
   for(let k=0;k<7;k++)f.mete(cono(.07+azar()*.05,.35+azar()*.6,6),{m:M(c-w+.4+k*(w*2-.8)/6,y-.27,z+(k%2?.6:-.6),Math.PI),c:'#a5cfe6',rug:.2,tx:'hielo'})}
  // templo de Artemisa al fondo del claro
  {const T=M(-3,alt2(-3,-24)-.3,-26.5,0,.10),q=(ge,m,o)=>f.mete(ge,{m:T.clone().multiply(m),tx:'marmol',...o});for(let k=0;k<3;k++)q(caja(17-k*.9,.42,11-k*.9),M(0,.2+k*.42,0),{c:MAR[k]});
   let y=0;for(let i=0;i<6;i++)for(const s of [1,-1]){if(s<0&&i%2)continue;const n=i===4&&s>0?2:4;const t=columna(T.clone().multiply(M(-6.75+i*2.7,1.35,s*4)),n,.78,n===4,1);if(n===4)y=t}
   y+=1.35+.55;q(caja(16.3,.8,2),M(0,y+.4,4),{c:'#c9c2b4'});q(caja(16.3,.8,2),M(0,y+.4,-4),{c:'#a8a196'});
   const s=new THREE.Shape([new THREE.Vector2(-8.4,0),new THREE.Vector2(8.4,0),new THREE.Vector2(0,2.7)]),h=new THREE.Path([new THREE.Vector2(-6.2,.4),new THREE.Vector2(6.2,.4),new THREE.Vector2(0,2.2)]);s.holes.push(h);q(new THREE.ExtrudeGeometry(s,{depth:1.6,bevelEnabled:false}),M(0,y+.8,3.2),{c:'#cfc8b9',f:1});q(caja(12.4,1.9,.3),M(0,y+1.7,3.9,0,0,0,1,1,1),{c:'#8f8b84'});
   q(aro(.62,.09,26,8,Math.PI*1.35),M(0,y+1.75,4.12,0,0,Math.PI*.83),{c:'#c8d4e2',met:1,rug:.35});
   for(let k=0;k<4;k++)f.mete(pena(1,k*9,2),{m:M(-3+entre(-9,9),alt2(-3,-19)+.1,-19+entre(-1,1),azar(),azar()*6),c:'#a8a196',tx:'marmol'})}
  // piedras rúnicas junto al sendero
  for(const [z,s,h] of [[110,1,2.6],[100.5,-1,2.3],[80,-1,3.0],[54,1,2.4],[53,-1,3.1],[47,1,2.2],[19,-1,2.9],[33,-1,2.5]]){const x=lados(z,1.1)[s>0?1:0],m=M(x,alt2(x,z)-.35,z,entre(-.06,.06),(s>0?-1:1)*1.2+Math.PI*0,entre(-.08,.08));
    f.mete(loft([[0,0,0,.85,.38,3],[0,h*.4,0,.8,.34,3],[0,h*.8,0,.64,.29,2.8],[0,h+.3,0,.32,.18],[0,h+.5,0,.1,.08]],26,(t,i)=>1+Math.sin(t*3+i*2)*.05+Math.sin(t*9+i*5)*.018),{m,c:'#6a6f77',tx:'roca'});
    for(let k=0;k<4;k++){const y=.85+k*.44;if(y>h)break;const q=m.clone().multiply(M(0,y,.355-k*.012)),b=(X,Y,l,a)=>f.mete(caja(.045,l,.07),{m:q.clone().multiply(M(X,Y,0,0,0,a)),c:'#18d8c6',luz:.9});b(-.08,0,.34,0);b(.03,k%2?-.05:-.08,.23,k%2?-.8:.8)}nieve(x,z,1.2,.4)}
  // postes nórdicos con cráneo y cuernas, marca de coto de caza
  for(const [z,s] of [[106,-1],[81.5,1],[70.5,-1],[43,-1],[30,1],[16.5,1]]){const x=lados(z,.5)[s>0?1:0],m=M(x,alt2(x,z)-.4,z,entre(-.06,.06),Math.atan2(cx(z)-x,6),entre(-.06,.06)),b=(ge,q,o)=>f.mete(ge,{m:m.clone().multiply(q),...o});
    b(cil(.07,.10,2.9,8),M(0,1.45,0),{c:'#5e3f2a',tx:'madera'});for(let k=0;k<3;k++)b(aro(.105,.018,12,5),M(0,1.5+k*.045,0,90*R),{c:'#7a6a4a',tx:'cuero'});
    b(loft([[0,-.30,.10,.05,.05],[0,-.16,.07,.07,.07],[0,.0,.02,.12,.11],[0,.12,-.02,.10,.10],[0,.17,-.03,.03,.03]],12),M(0,2.78,.12,-.25),{c:'#d8cdb2',tx:'liso'});for(const l of [-1,1]){b(bola(.034,8,6),M(l*.07,2.80,.215),{c:'#15110d'});let p=[l*.07,2.90,.08];for(let k=0;k<5;k++){const c=[l*(.07+.13*(k+1)-.012*k*k),2.90+.03*(k+1)+.045*k*k*.75,.08-.03*k],d=c.map((e,i)=>e-p[i]),L=Math.hypot(...d);b(cil(.018-k*.002,.021-k*.002,L*1.1,6),hacia(c.map((e,i)=>(e+p[i])/2),d),{c:'#b9a582',tx:'madera'});if(k>0)b(cono(.013,.17,6),hacia([c[0],c[1]+.07,c[2]],[l*.25,1,.2]),{c:'#c9b792',tx:'madera'});p=c}}}
  // peñascos y nieve amontonada en las orillas
  for(let k=0;k<(bajo?62:100);k++){const z=13+k*1.05*(bajo?1.6:1),s=k%2?1:-1;if(z>115)break;const x=lados(z,entre(.7,2.2))[s>0?1:0];if(z>81.5&&z<98.5||dHu(x,z)<1)continue;if(dCla(x,z)<1)continue;const e=entre(.3,.85);f.mete(pena(e*1.35,k*3.7,2),{m:M(x,alt2(x,z)+e*.10,z,azar()*.6,azar()*6,0,1.15,.8,1),c:'#6d7177',tx:'roca'});if(k%3===0)nieve(x+s*.9,z+.6,1.5,.4)}
  for(let k=0;k<26;k++){const a=(26+k*12.2)*R,r=entre(15.4,17.4);const x=Math.sin(a)*r,z=Math.cos(a)*r,e=entre(.35,.9);if(dSen(x,z)<.9)continue;f.mete(pena(e*1.35,k*2.9,2),{m:M(x,alt2(x,z)+e*.10,z,azar()*.6,azar()*6,0,1.15,.8,1),c:'#6d7177',tx:'roca'})}
  nieve(HU[0]+2.6,HU[1]+1.6,1.6,.5);nieve(HU[0]+2.4,HU[1]-1.9,1.3,.4);
  const mr=new THREE.Mesh(f.geo(),mR);mr.castShadow=mr.receiveShadow=true;mr.frustumCulled=false;g.add(mr);

  // ---- piso del claro: luna de plata rodeada de runas
  {const p=new Forja(),cuna=hazCuna(p),PL={c:'#c3cfdd',met:1,rug:.34};cuna(0,2.5,0,Math.PI*1.99999,0,{c:'#3f4a58',rug:.45});
   const L=new THREE.Shape();L.absarc(0,0,1.75,.62,Math.PI*2-.62,false);L.absarc(.72,0,1.24,Math.PI*2-.97,.97,true);const lu=new THREE.ShapeGeometry(L,40);p.mete(lu,{m:M(-.15,.006,0,-90*R,0,.5),...PL});
   for(const r of [2.28,3.5])p.mete(aro(r,.05,72,4),{m:M(0,0,0,90*R,0,0,1,1,.3),...PL});
   cuna(2.56,3.44,0,Math.PI*1.99999,-.006,{c:'#4a5560',rug:.5});for(let k=0;k<18;k++){const a=k*20*R,q=M(Math.sin(a)*3,.0,Math.cos(a)*3,0,a),b=(x,z,l,g)=>p.mete(caja(.06,.02,l),{m:q.clone().multiply(M(x,.004,z,0,g)),...PL,luz:.10});b(-.1,0,.5,0);b(.02,(k%3-1)*.12,.28,k%2?.8:-.8);if(k%4===0)b(.12,0,.42,0)}
   let r=3.56,fila=0;while(r<10.4){const w=1.16,n=Math.round(6.283*(r+w/2)/1.5);for(let k=0;k<n;k++){const a=(k+(fila%2)*.5)/n*6.28319;if(r>5&&azar()<(r-4.6)*.045)continue;cuna(r+.02,r+w-.02,a+.02/r,a+6.28319/n-.02/r,-.004-azar()*.016,{c:['#9d9890','#87847f','#aaa498','#777675'][k*7%4],rug:.6})}r+=w;fila++}
   const m=new THREE.Mesh(p.geo(),mundo.mP);m.receiveShadow=true;g.add(m)}
  // ---- fuegos
  const br=[[lados(112,.1)[0],112],[lados(98.8,.1)[1],98.8],[lados(81,.1)[0],81],[HU[0]-1.2,HU[1]-3.1],[lados(68,.1)[1],68],[lados(55,.1)[1],55],[lados(45.5,.1)[0],45.5],[lados(27,-.5)[0],27],[lados(27,-.5)[1],27],[lados(17.5,.1)[0],17.5],...[72,108,180,252,288].map(a=>[Math.sin(a*R)*14.9,Math.cos(a*R)*14.9])];mundo.hazBra(br,g);
  // ---- muros de hielo de Skadi: cierran el paso en la emboscada y en la pelea
  const mH=material({cerca:1.7,esc:.55,borde:'#dff6ff',fb:.7,refl:1.1});
  const muro=(z,w)=>{const f=new Forja(),c=cx(z);for(let k=0;k<(w*3.4|0);k++){const x=-w+k*2*w/(w*3.4),l=entre(1.7,3.3),r=entre(.28,.5);f.mete(cono(r,l,5),{m:M(x,l*.42,entre(-.45,.45),entre(-.22,.22),azar()*6,entre(-.25,.25)),c:'#8db7c9',rug:.3,luz:.04,f:1,tx:'hielo'})}
    const m=new THREE.Mesh(f.geo(),mH);m.castShadow=true;m.position.set(c,0,z);m.visible=false;g.add(m);return{m,c,z,w,k:0,q:0}};
  const muros=[muro(47.2,ancho(47)+1),muro(27.9,ancho(28)+.6),muro(14.9,ancho(15)+1.6),muro(71.2,ancho(71)+1),muro(53,ancho(53)+1)];
  const pte=crearPuente(J,g,cx,...BZ),remo=crearRemo(J,g,HU[0]+1.0,HU[1],-Math.PI/2-.35);cho.push([HU[0]+1.0,HU[1],.42]);;
  // zona pisable: 0 todo, 1 emboscada, 2 claro cerrado
  let zona=0;const T=V();
  const B={g,br,pte,remo,z0:112,cruz:0,muros,get zona(){return zona},cx,alt:alt2,dist,choca:(x,z,r=0)=>cho.some(c=>!c[3]&&Math.hypot(x-c[0],z-c[1])<c[2]+r),cols,
    rompe(c){if(!c.viva)return;c.viva=0;c.c[3]=1;c.m.visible=false;c.re.visible=true;for(let y=.4;y<c.top;y+=.8)J.fx.rocas(T.set(c.x,y,c.z),bajo?7:11,'#a8a196',6,.30);J.fx.polvo(T.set(c.x,.3,c.z),18,5,1.8);J.son.rompe();J.son.piedra(1.3);J.sacude(1);J.vibra([40,30,80])},
    repara(){for(const c of cols){c.viva=1;c.vida=4;c.c[3]=0;c.m.visible=true;c.re.visible=false;c.m.position.x=c.x}},
    cierra(n){zona=n;for(const m of norte)m.visible=n!==2;const q=[n===1,n===1,n===2,n===3,n===3];muros.forEach((w,i)=>{if(q[i]&&!w.q){J.son.hielo(1.1);J.sacude(.5);for(let k=0;k<5;k++)J.fx.rocas(T.set(w.c+entre(-w.w,w.w),.4,w.z),5,'#a5dcf5',5,.2)}else if(!q[i]&&w.q){J.son.hielo(.9);for(let k=0;k<6;k++)J.fx.rocas(T.set(w.c+entre(-w.w,w.w),1,w.z),9,'#a5dcf5',6,.28)}w.q=q[i]?1:0;if(!w.q){w.k=0;w.m.visible=false}})},
    limite(p,m=0){
      if(zona===2){const r=Math.hypot(p.x,p.z),q=RA-.7-m;if(r>q){p.x*=q/r;p.z*=q/r}}
      else if(zona!==3&&dHu(p.x,p.z)+m<=0);
      else{if(zona===1)p.z=lim(p.z,29+m,46-m);else if(zona===3)p.z=lim(p.z,54.2+m,70-m);else if(B.cruz)p.z=Math.min(p.z,BZ[1]-.7-m);const a=dCla(p.x,p.z)+m,z=lim(p.z,8,Z1-m),w=ancho(z)-m,b=Math.abs(p.x-cx(z))-w;
        if(a>0&&(b>0||p.z>Z1-m)){if(a<Math.max(b,p.z-Z1+m)){const r=Math.hypot(p.x,p.z),q=RA-m;p.x*=q/r;p.z*=q/r}else{p.z=Math.min(p.z,Z1-m);const q=lim(p.x,cx(z)-w,cx(z)+w),k=dHu(p.x,p.z)+m;if(zona!==3&&k<Math.abs(p.x-q)&&p.z<Z1-m){const h=HU[0],u=lim(p.x,cx(75),h),d1=Math.hypot(p.x-h,p.z-75)-HU[2],d2=Math.hypot(p.x-u,p.z-75)-1.9,o=d1<d2?h:u,r=(d1<d2?HU[2]:1.9)-m,l=Math.hypot(p.x-o,p.z-75)||1;p.x=o+(p.x-o)/l*r;p.z=75+(p.z-75)/l*r}else p.x=q}}}
      for(const c of cho){if(c[3])continue;const dx=p.x-c[0],dz=p.z-c[1],d=Math.hypot(dx,dz)||.01,k=c[2]+.38-d;if(k>0){p.x+=dx/d*k;p.z+=dz/d*k}}return p},
    paso(dt){pte.paso(dt);remo.paso(dt);for(const w of muros)if(w.q){w.k=Math.min(1,w.k+dt*2.4);w.m.visible=true;w.m.scale.set(1,Math.max(.01,1-(1-w.k)**3),1)}}};
  g.visible=false;return B}
