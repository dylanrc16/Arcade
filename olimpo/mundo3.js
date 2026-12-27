// El mar de dos dueños: olas congeladas a media caída, barcos hundidos en el hielo y agua negra debajo.
import * as THREE from 'three';
import {Forja,loft,caja,cono,cil,aro,bola,M,hacia,azar,entre,material,RUIDO} from './forma.js';
import {suave,lim,mez,amor,V} from './huesos.js';
import {pena} from './mundo.js';
import {hazBarco,anchoB,LB} from './barco.js';
const R=Math.PI/180,RA=14.6,Z1=100,NH=6;
export const cx=z=>Math.sin((z-14)*.07)*4.4*suave((z-10)/8);
const ancho=z=>3.7+3.2*Math.exp(-(((z-61)/6.5)**2))+2.6*Math.exp(-(((z-83)/6)**2));
const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=suave(x-i),g=suave(y-j);return (h2(i,j)*(1-f)+h2(i+1,j)*f)*(1-g)+(h2(i,j+1)*(1-f)+h2(i+1,j+1)*f)*g};
const dCla=(x,z)=>Math.hypot(x,z)-RA,dSen=(x,z)=>{const q=lim(z,8,Z1),a=Math.abs(x-cx(q))-ancho(q);return z>=8&&z<=Z1?a:Math.hypot(Math.max(a,0),z-q)};
export const dist=(x,z)=>Math.min(dCla(x,z),dSen(x,z));
// oleaje detenido: lomos largos con la cresta afilada
const lomo=(x,z,e,a)=>{const u=(x*Math.cos(a)+z*Math.sin(a))*e+n2(x*e*.8+5,z*e*.8)*1.6;return Math.pow(1-Math.abs(Math.sin(u)),1.7)};
export function alt3(x,z){const d=dist(x,z),r=Math.hypot(x,z)||1;let y=0;if(d<.2)return 0;
  const al=1-.88*suave((-z/r-.62)/.30); // al fondo el mar se abre hacia la grieta
  y+=suave((d-.4)/5)*(.35+lomo(x,z,.34,.4)*1.3+n2(x*.5,z*.5)*.25);y+=suave((d-6)/20)*lomo(x,z,.115,1.1)*7*al;y+=suave((d-28)/60)*(8+lomo(x,z,.036,.6)*42)*al;return y}
// orilla quebrada de un hoyo y del hielo que se desploma: la misma cuenta en el dibujo y aquí
const bor=(a,s)=>1+.11*Math.sin(a*3+s)+.07*Math.sin(a*5+s*2.3)+.05*Math.sin(a*9+s*4.1),dien=x=>.85*Math.sin(x*.9)+.5*Math.sin(x*2.3+1)+.28*Math.sin(x*5.7+2);
// olas del mar suelto
const OLA=[[.42,.91,.20,.90,1],[-.80,.60,.31,1.15,.55],[.95,-.31,.52,1.6,.26],[.20,-.98,.85,2.1,.13]];

export function crearMar(J,mundo,bajo){
  const g=new THREE.Group(),gH=new THREE.Group(),gB=new THREE.Group();J.esc.add(g);g.add(gH,gB);const fx=J.fx;
  const uH={value:Array.from({length:NH},()=>new THREE.Vector4(0,0,0,0))},uC={value:999},uB={value:new THREE.Vector4(0,0,0,0)},uA={value:.03},uT={value:0},uN={value:0};
  // ---------- piso de hielo
  const mS=material({esc:.22,borde:'#c9f4ff',fb:.10,refl:1.15,rel:1.2});
  {const o=mS.onBeforeCompile,k=mS.customProgramCacheKey;mS.customProgramCacheKey=()=>'marh'+k();mS.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,{uH,uC,uB,uTm:uT});
    s.fragmentShader=s.fragmentShader.replace('void main() {',`uniform vec4 uH[${NH}];uniform float uC,uTm;uniform vec4 uB;
      vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
      float gri(vec2 p,float w){p+=(vn(vec3(p*2.3,1.7))-.5)*.32;vec2 c=floor(p),f=p-c;float a=9.,b=9.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(i,j);float d=length(g+h22(c+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
        float an=.35+.65*vn(vec3(p*.7,6.));return smoothstep(w*an,0.,b-a)*smoothstep(.30,.55,vn(vec3(p*.45,2.)));}
      float bestia(vec2 p){vec2 d=p-uB.xy;float c=cos(uB.z),s=sin(uB.z);vec2 q=vec2(d.x*c-d.y*s,d.x*s+d.y*c);
        float f=smoothstep(1.25,.55,length(q/vec2(.95,1.2)-vec2(0.,.1)));                                    // cabeza
        f=max(f,smoothstep(1.2,.5,length((q+vec2(sin(q.y*.5+uTm*1.6)*.25,3.6))/vec2(1.55,3.1))));            // espalda
        float pe=vn(vec3(q.x*1.7+sin(q.y*.7+uTm*2.)*.8,q.y*.16,2.));f=max(f,smoothstep(.42,.62,pe)*smoothstep(2.9,.7,abs(q.x))*smoothstep(-13.,-6.,q.y)*smoothstep(-.4,-2.4,q.y)); // cabellera
        for(float k=-1.;k<2.;k+=2.){vec2 b=q-vec2(k*(1.7+.5*sin(uTm*1.8)),-1.6-.9*sin(uTm*1.8+k));f=max(f,smoothstep(1.2,.4,length(vec2(b.x*.9+b.y*k*.7,b.y*.45))));}   // brazos
        return f*uB.w;}
      void main() {
      {vec2 P=vBi.xz;float o=.85*sin(P.x*.9)+.5*sin(P.x*2.3+1.)+.28*sin(P.x*5.7+2.);if(P.y>uC+o)discard;
       for(int i=0;i<${NH};i++){vec4 h=uH[i];if(h.z<=0.)continue;vec2 d=P-h.xy;float l=length(d);if(l>h.z*1.3)continue;float a=atan(d.x,d.y);if(l<h.z*(1.+.11*sin(a*3.+h.w)+.07*sin(a*5.+h.w*2.3)+.05*sin(a*9.+h.w*4.1)))discard;}}`)
      .replace('float roughnessFactor=clamp(vMat.y*(.45+gR*1.1),.10,1.);',`
        vec3 vd=normalize(vBi-cameraPosition);vec2 P=vBi.xz,pa=vd.xz/max(-vd.y,.22);float llano=smoothstep(.80,.97,nB.y);
        float sn=smoothstep(.50,.72,vn(vBi*.33)*.55+vn(vBi*1.1)*.30+gN*.25+(1.-llano)*.10+smoothstep(12.5,17.,length(P))*smoothstep(24.,14.,P.y)*.16);
        vec2 p1=P+pa*.30,p2=P+pa*1.0;
        vec3 hi=mix(vec3(.004,.020,.030),vec3(.012,.085,.105),smoothstep(.25,.8,vn(vec3(p2*.35,3.))))*(.75+.5*cT.r);
        #ifndef LIGERO
        hi+=vec3(.03,.10,.115)*gri(p2*.42+4.,.10);
        hi+=vec3(.12,.20,.22)*smoothstep(.80,.90,vn(vec3(p1*7.,2.)))*smoothstep(.5,.7,vn(vec3(p1*.6,8.)));
        #endif
        hi+=vec3(.07,.16,.18)*gri(p1*.34,.07);
        // mosaico hundido del salón de Poseidón, visto a través del hielo
        {float r=length(p2),a=atan(p2.x,p2.y);float an=smoothstep(.07,.02,abs(r-4.6))+smoothstep(.07,.02,abs(r-5.5))+smoothstep(.05,.01,abs(r-9.2));an+=smoothstep(.5,.2,abs(fract(a*3.8197)-.5)*6.)*step(4.6,r)*step(r,5.5);
         vec2 t=vec2(abs(p2.x),-p2.y);float tr=step(t.x,.09)*step(-3.6,t.y)*step(t.y,3.4);tr=max(tr,step(abs(t.x-1.25),.09)*step(1.1,t.y)*step(t.y,2.9));tr=max(tr,step(abs(t.y-1.1),.10)*step(t.x,1.34));
         hi+=vec3(.20,.135,.05)*min(1.,an+tr)*(.35+.65*vn(vec3(p2*2.,5.)))*step(r,9.4);}
        float be=uB.w>0.?bestia(P+vd.xz/max(-vd.y,.55)*.8):0.;hi*=1.-.9*smoothstep(.02,.35,be);hi+=vec3(.05,.30,.27)*be*be*(.55+.6*vn(vec3(P*1.3+uTm*.2,uTm*.6)))*(1.+.25*sin(uTm*3.));sn*=1.-.75*be;
        float g0=gri(P*.28,.028);hi=mix(hi,vec3(.30,.42,.46),g0*.55);
        float bo=0.;for(int i=0;i<${NH};i++){vec4 h=uH[i];if(h.z>0.)bo=max(bo,smoothstep(h.z*1.12+.55,h.z*.95,length(P-h.xy)));}
        {float o=.85*sin(P.x*.9)+.5*sin(P.x*2.3+1.)+.28*sin(P.x*5.7+2.);bo=max(bo,smoothstep(1.5,.0,uC+o-P.y));}
        hi=mix(hi,vec3(.16,.34,.38),bo*.55);hi+=vec3(.35,.45,.47)*bo*gri(P*1.3,.10);sn*=1.-bo*.5;
        vec3 lad=mix(vec3(.018,.10,.125),vec3(.10,.27,.31),smoothstep(.0,5.,vBi.y))*(.6+.6*cT.r);
        hi=mix(lad,hi,llano);
        diffuseColor.rgb=mix(hi,vec3(.40,.47,.54)*cT.r,sn);
        gG*=.18+.8*max(sn,1.-llano);
        float roughnessFactor=clamp(mix(mix(.34,.13+gN*.10,llano),.92,sn),.08,1.);`)}}
  const eje=(a,b,p,L)=>{const v=[];for(let q=a;q<=b;q+=p)v.push(q);let q=p,x=a,y=b;const i=[],f=[];while(x>-L||y<L){q*=1.22;if(x>-L){x-=q;i.unshift(x)}if(y<L){y+=q;f.push(y)}}return[...i,...v,...f]};
  const malla=(X,Z,al)=>{const v=[],ix=[],n=X.length;for(const z of Z)for(const x of X)v.push(x,al(x,z),z);for(let j=0;j<Z.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+n,a+n+1,a,a+n+1,a+1)}return{v,i:ix}};
  {const f=new Forja();f.mete(malla(eje(-22,22,bajo?1.05:.68,300),eje(-22,106,bajo?1.1:.72,300),alt3),{c:'#4a6a74',rug:.4,tx:'hielo'});const m=new THREE.Mesh(f.geo(),mS);m.receiveShadow=true;m.frustumCulled=false;gH.add(m)}
  // ---------- agua: quieta bajo el hielo, brava cuando el mar despierta
  const mW=new THREE.MeshStandardMaterial({color:'#05161c',roughness:.10,metalness:0,envMapIntensity:1.25});
  mW.customProgramCacheKey=()=>'mar3'+(bajo?1:0);mW.onBeforeCompile=s=>{Object.assign(s.uniforms,{uA,uTm:uT,uN});
    const on=OLA.map(([a,b,k,w,h])=>`q=${k.toFixed(3)}*(${a.toFixed(3)}*p.x+${b.toFixed(3)}*p.y)+${w.toFixed(3)}*uTm;y+=${h.toFixed(3)}*sin(q);d+=vec2(${(a*k*h).toFixed(4)},${(b*k*h).toFixed(4)})*cos(q);`).join('\n');
    const F=`uniform float uA,uTm,uN;varying vec3 vP;vec3 ola(vec2 p){float y=0.,q;vec2 d=vec2(0.);${on}return vec3(d,y)*uA;}`;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+F).replace('#include <begin_vertex>','#include <begin_vertex>\nvec3 oo=ola(position.xz);transformed.y+=oo.z;vP=transformed;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+RUIDO+F)
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 oo=ola(vP.xz);float fn=0.;vec2 dd=oo.xy;{vec3 q=vec3(vP.xz*.9+vec2(uTm*.5,uTm*.3),uTm*.5);float a=vn(q),b=vn(q+vec3(.25,0.,0.)),c=vn(q+vec3(0.,.25,0.));dd+=vec2(b-a,c-a)*(.35+uA*.9);
         q=vec3(vP.xz*3.1-vec2(uTm*.7,uTm*.9),uTm*.9);a=vn(q);dd+=(vec2(vn(q+vec3(.3,0.,0.)),vn(q+vec3(0.,.3,0.)))-a)*(.22+uA*.35);}
        float cr=smoothstep(.35,1.35,oo.z/max(uA,.05))*smoothstep(.15,.6,uA);vec2 fq=vec2(vP.x*.9+vP.z*.42,vP.z*.38-vP.x*.17);float f1=vn(vec3(fq*1.7+uTm*.3,uTm*.25)),f2=vn(vec3(fq.yx*4.3+7.,uTm*.5)),f3=vn(vec3(vP.xz*mat2(.8,.6,-.6,.8)*6.1,uTm*.8)),ef=f1*.45+f2*.33+f3*.22;fn=smoothstep(.60,.78,ef+cr*.16)*cr*.8;
        float ca=0.;if(uN>0.){vec2 h=vec2(max(abs(vP.x)-3.7*sqrt(max(0.,1.-pow(min(abs(vP.z)/10.,1.),2.5))),0.),max(abs(vP.z)-10.,0.));ca=smoothstep(2.6,.2,length(h)+(vn(vec3(vP.xz*2.,uTm))-.5)*1.8)*uN;}
        fn=max(fn,smoothstep(.62,.95,ca*.62+ef*.62)*.9);
        diffuseColor.rgb=mix(diffuseColor.rgb+vec3(.0,.055,.06)*smoothstep(-.4,1.4,oo.z/max(uA,.05))*smoothstep(.1,.5,uA),vec3(.52,.62,.66),fn*.85);`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.10,.85,fn);')
      .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(normalize(vec3(-dd.x,1.,-dd.y)),0.)).xyz);')};
  let agua;{const X=eje(-30,30,bajo?1.5:1.0,300),Z=eje(-30,30,bajo?1.5:1.0,300),q=malla(X,Z,()=>0),ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(q.v,3));ge.setIndex(q.i);ge.computeVertexNormals();agua=new THREE.Mesh(ge,mW);agua.frustumCulled=false;agua.position.y=-.42;g.add(agua)}
  const olaEn=(x,z)=>{let y=0;for(const [a,b,k,w,h] of OLA)y+=h*Math.sin(k*(a*x+b*z)+w*uT.value);return y*uA.value};
  // ---------- olas de hielo a media caída
  const mO=material({esc:.34,nieve:.8,borde:'#c4f6ff',fb:.55,refl:1.0,rel:1.4,cerca:1});
  {const o=mO.onBeforeCompile,k=mO.customProgramCacheKey;mO.customProgramCacheKey=()=>'olah'+k();mO.onBeforeCompile=s=>{o(s);
    // la luz se cuela por la cresta delgada y las vetas del agua quedaron marcadas
    s.fragmentShader=s.fragmentShader.replace('float metalnessFactor=',`{float al=smoothstep(1.5,5.2,vBi.y)*(1.-gS),ve=smoothstep(.30,.75,vn(vec3(vBi.x*.9+vn(vBi)*.8,vBi.y*2.2+vBi.z*2.2+vn(vBi*.8)*2.5,1.)));diffuseColor.rgb*=.82+.3*ve;totalEmissiveRadiance+=vec3(.012,.075,.085)*al*al*(.6+.8*ve);roughnessFactor=mix(roughnessFactor,.22,(1.-gS)*.7);}
      float metalnessFactor=`)}}
  const olaHielo=(s,w)=>{const f=new Forja(),NX=bajo?16:26,rn=k=>h2(k*1.7+s*9.1,k*3.3+s);
    // perfil de una ola que revienta hacia +Z: espalda, cresta, labio y pared cóncava
    const PF=[[-4.2,-.6],[-3.3,.5],[-2.3,1.9],[-1.35,3.3],[-.45,4.35],[.55,5.0],[1.55,5.15],[2.45,4.80],[3.1,4.15],[3.42,3.42],[3.30,3.20],[2.95,3.72],[2.35,4.20],[1.60,4.38],[.85,4.10],[.35,3.45],[.10,2.6],[.10,1.7],[.38,.8],[1.0,.0],[1.7,-.6]],n=PF.length,v=[],ix=[];
    for(let i=0;i<=NX;i++){const t=i/NX*2-1,e=suave((t+1)/.42)*(1-.93*Math.pow(lim((t+.25)/1.25,0,1),1.25)),x=t*w*.6,a=.86+.24*n2(i*.42+s*7,s),ad=(n2(i*.5+s*3,4)-.2)*.9+(i%2?.16:-.10);
      for(let j=0;j<n;j++){const [z,y]=PF[j],la=j>5&&j<14?suave((e-.25)/.6):1,q=(n2(i*.9+s,j*.8)-.5)*.30;let Y=y*(.12+.88*e)*a,Z=z;if(j>5&&j<14)Z=mez(.6+(z-.6)*.25,z+ad*(y>3.4?.6:.3),la);v.push(x+q*.6,Math.max(-.7,Y+q*(j>7&&j<11?1.8:.8)),Z*(.55+.45*e)+q)}}
    for(let i=0;i<NX;i++)for(let j=0;j<n-1;j++){const a=i*n+j,b=a+n;ix.push(a,a+1,b+1,a,b+1,b)}
    f.mete({v,i:ix,facetas:1,angulo:1},{c:'#3f8794',rug:.3,tx:'hielo',t:(x,y)=>mez(.55,1.35,suave(y/5))});
    // gotas y chorros que se helaron cayendo del labio
    for(let k=0;k<(bajo?12:24);k++){const i=2+Math.floor(rn(k)*(NX-4)),p=(i*n+9)*3,l=.35+rn(k+50)*1.35;f.mete(cono(.05+rn(k+9)*.09,l,6),{m:M(v[p]+(rn(k+20)-.5)*.3,v[p+1]+.12-l/2,v[p+2]-.06,Math.PI+(rn(k+3)-.5)*.2,0,(rn(k+6)-.5)*.2),c:'#7fc3cf',rug:.2,tx:'hielo'})}
    // dedos de espuma helada que salen del labio, siempre pegados a él
    for(let i=1;i<NX-1;i++)for(let q=0;q<(bajo?1:2);q++){const p=(i*n+8)*3,l=(.35+rn(i*3+q)*.75)*suave((v[p+1]-1)/2.5),d=[(rn(i+q*7)-.5)*.7,-.25+rn(i*5+q)*.7,1],L=Math.hypot(...d);if(l<.12)continue;f.mete(cono(.05+l*.10,l,5),{m:hacia([v[p]+d[0]/L*l*.35,v[p+1]+d[1]/L*l*.35,v[p+2]+d[2]/L*l*.35],d),c:'#8fcfd9',rug:.22,tx:'hielo',f:1})}
    return f.geo()};
  const ruinas=[]; // no se dibujan durante la pelea
  {const L=[[],[],[]],LN=[[],[],[]],pon=(x,z,ry,s,i,y)=>((z>27?LN:L)[i%3]).push([x,y??alt3(x,z)-.35,z,ry,s]);
   // a los lados del camino, con la cresta encima de quien pasa
   [[97,1,1.0],[92,-1,1.15],[88,1,.8],[75,1,1.0],[70.5,-1,1.1],[66,1,.9],[56,-1,1.0],[50,1,1.25],[44.5,-1,1.1],[39,1,1.05],[34,-1,1.2],[28.5,1,1.1],[23.5,-1,.9]].forEach(([z,s,e],i)=>pon(cx(z)+s*(ancho(z)+1.7+e*1.6),z,-s*90*R+(h2(i,3)-.5)*.22,e,i,-.25));
   for(let k=0;k<(bajo?14:26);k++){const z=100-k*(bajo?6:3.3),s=k%2?1:-1,x=cx(Math.max(z,8))+s*(ancho(z)+14+h2(k,8)*15);if(dCla(x,z)<12)continue;pon(x,z,-s*90*R+(h2(k,2)-.5)*.5,1.4+h2(k,5)*.9,k+1)}
   // anillo de la arena: un remolino que se detuvo
   for(let k=0;k<13;k++){const a=(42+k*23)*R;if(k===12)continue;const r=20.2+h2(k,6)*2.2,x=Math.sin(a+Math.PI)*r,z=Math.cos(a+Math.PI)*r;if(z>12&&Math.abs(x)<8)continue;pon(x,z,Math.atan2(-x,-z)+.32,1.15+h2(k,4)*.55,k,-.3)}
   pon(-9.6,18.4,90*R-.12,1.0,2,-.3);pon(12.2,16.6,-90*R+.1,1.0,2,-.3);
   for(let k=0;k<9;k++){const a=(150+k*30)*R,x=Math.sin(a)*(38+h2(k,1)*14),z=Math.cos(a)*(38+h2(k,1)*14);if(z<-20&&Math.abs(x)<20||z>14)continue;pon(x,z,Math.atan2(-x,-z)+.3,2.2+h2(k,2)*1.6,k)}
   const O=new THREE.Object3D(),CO=new THREE.Color();for(let t=0;t<3;t++){const ge=olaHielo(t+1,[9.5,12,8][t]);for(const [Q,nor] of [[L[t],0],[LN[t],1]]){if(!Q.length)continue;const m=new THREE.InstancedMesh(ge,mO,Q.length);Q.forEach(([x,y,z,ry,s],i)=>{O.position.set(x,y,z);O.rotation.set(0,ry,0);O.scale.set(s*(i%2?-1:1),s*(.92+h2(i,t)*.22),s);if(O.scale.x<0)O.scale.x*=-1;O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,CO.setScalar(.85+h2(i,9)*.3))});m.castShadow=!bajo||!nor;m.receiveShadow=true;m.frustumCulled=false;gH.add(m);if(nor)ruinas.push(m)}}}
  // ---------- barcos hundidos, columnas del salón de Poseidón y témpanos
  const mR=material({esc:.8,nieve:.95,borde:'#cfe9ff',fb:.16,refl:.6,cerca:1}),cho=[];
  {const f=new Forja(),fn=new Forja(),B=[[cx(83)-9.2,.55,83,.10,.42,.30,1,0],[cx(47)+9.5,1.0,48,-.34,2.5,-.42,1,3],[cx(57)-12.5,1.6,60,.28,.9,.55,1,4],[-15.5,.9,-15,-.45,2.2,.35,1,5],[17.5,1.2,-13,-.62,-.5,-.25,1,6],[cx(95)+12,2.0,96,.5,-.6,-.4,1,7]];
   B.forEach(([x,y,z,rx,ry,rz,ro,s],i)=>{if(bajo&&i===5)return;hazBarco(z>27?fn:f,M(x,y,z,rx,ry,rz),{roto:i?1:0,limpio:0,claro:1,bajo:true,seed:s,mastil:1,escudos:i<3?1:0})});
   const MAR=['#8f9a98','#7d8886','#a2aca8'],col=(q,x,z,n,rx,rz)=>{const m=M(x,alt3(x,z)-.5,z,rx,h2(x,z)*6,rz);q.mete(cil(1.05,1.1,.5,20),{m,c:MAR[0],tx:'marmol'});let y=.25;for(let k=0;k<n;k++){q.mete(loft([[0,0,0,.84,.84],[0,.05,0,.88,.88],[0,1.5,0,.85,.85],[0,1.55,0,.82,.82]],bajo?20:32,t=>1-.045*(.5+.5*Math.cos(t*16))),{m:m.clone().multiply(M(0,y,0,0,k*.7)),c:MAR[k%3],rug:.7,tx:'marmol'});y+=1.55}if(n>3){q.mete(cil(1.1,.72,.45,20),{m:m.clone().multiply(M(0,y+.2,0)),c:MAR[2],tx:'marmol'});q.mete(caja(2.2,.36,2.2),{m:m.clone().multiply(M(0,y+.6,0)),c:MAR[2],tx:'marmol'})}};
   col(f,-11,-19,4,.05,-.10);col(f,-6.5,-22.5,3,-.12,.06);col(f,11.5,-19.5,5,.02,.13);col(f,6.5,-24,2,.1,0);col(f,16.8,2,3,.10,.12);col(f,-17,4,4,-.06,-.14);col(fn,cx(36)-6.4,36.5,3,.1,-.2);col(fn,cx(78)+7.4,79,4,-.05,.16);col(fn,cx(64)+9.4,63,2,.2,.1);
   for(let k=0;k<(bajo?46:80);k++){const z=16+k*1.05*(bajo?1.75:1),s=k%2?1:-1;if(z>99)break;const x=cx(z)+s*(ancho(z)+entre(.5,1.8)),e=entre(.3,.95);if(dCla(x,z)<.6)continue;(z>27?fn:f).mete(new THREE.IcosahedronGeometry(e,1),{m:M(x,alt3(x,z)+e*.1,z,azar()*3,azar()*6,0,1.2,.75,1),c:'#4d94a1',rug:.25,f:1,tx:'hielo'})}
   for(let k=0;k<22;k++){const a=(30+k*14)*R,r=entre(15.3,17),x=Math.sin(a)*r,z=Math.cos(a)*r,e=entre(.35,.9);if(dSen(x,z)<.8)continue;f.mete(new THREE.IcosahedronGeometry(e,1),{m:M(x,alt3(x,z)+e*.1,z,azar()*3,azar()*6,0,1.2,.8,1),c:'#4d94a1',rug:.25,f:1,tx:'hielo'})}
   for(const [q,n] of [[f,0],[fn,1]]){const m=new THREE.Mesh(q.geo(),mR);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;gH.add(m);if(n)ruinas.push(m)}}
  // la proa del barco de Yrsa llega hasta el camino
  const luzB=V(cx(83)-3.5,1.95,80.6);
  // ---------- hoyos: agua a la vista, canto grueso y placas que flotan
  const NS=48,mC=material({esc:.5,borde:'#dffaff',fb:.8,refl:1.0,extra:{side:THREE.DoubleSide}}),canto=()=>{const ge=new THREE.BufferGeometry(),n=NS+1,p=new Float32Array(n*3*3),ix=[],c=new Float32Array(n*9).fill(1),a=new Float32Array(n*9),k=new Float32Array(n*6);for(let j=0;j<2;j++)for(let i=0;i<NS;i++){const u=j*n+i;ix.push(u,u+n,u+1,u+1,u+n,u+n+1)}for(let i=0;i<n*3;i++){const f=i<n?1.2:i<2*n?.75:.18;c[i*3]=.36*f;c[i*3+1]=.72*f;c[i*3+2]=.80*f;a[i*3+1]=.3;a[i*3+2]=i<n?.10:.02;k[i*2]=9;k[i*2+1]=1}
    ge.setAttribute('position',new THREE.BufferAttribute(p,3));ge.setAttribute('color',new THREE.BufferAttribute(c,3));ge.setAttribute('aMat',new THREE.BufferAttribute(a,3));ge.setAttribute('aCapa',new THREE.BufferAttribute(k,2));ge.setIndex(ix);ge.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*9),3));const m=new THREE.Mesh(ge,mC);m.frustumCulled=false;m.visible=false;gH.add(m);return m};
  const HO=Array.from({length:NH},(_,i)=>({i,x:0,z:0,r:0,R:0,s:0,t:0,on:0,m:canto()})),cor=canto();
  const pintaH=h=>{const p=h.m.geometry.attributes.position,n=NS+1;for(let i=0;i<n;i++){const a=i/NS*Math.PI*2,r=h.r*bor(a,h.s),S=Math.sin(a),K=Math.cos(a);p.setXYZ(i,h.x+S*r,.01,h.z+K*r);p.setXYZ(i+n,h.x+S*(r-.03),-.20,h.z+K*(r-.03));p.setXYZ(i+2*n,h.x+S*(r+.05),-.62,h.z+K*(r+.05))}p.needsUpdate=true;h.m.geometry.computeVertexNormals()};
  const pintaC=()=>{const p=cor.geometry.attributes.position,n=NS+1,c=cx(Math.max(uC.value,8));for(let i=0;i<n;i++){const x=c-16+32*i/NS,z=uC.value+dien(x);p.setXYZ(i,x,.01+(alt3(x,z)),z);p.setXYZ(i+n,x,-.25,z-.02);p.setXYZ(i+2*n,x,-.8,z-.1)}p.needsUpdate=true;cor.geometry.computeVertexNormals()};
  // placas sueltas
  const gP=(()=>{const f=new Forja();f.mete(loft([[0,-.13,0,.86,.72],[0,-.10,0,.98,.86],[0,.07,0,1,.88],[0,.10,0,.93,.80]],7,(t,i)=>1+.16*Math.sin(t*2+1)+.10*Math.sin(t*3)),{c:'#6fb0bc',rug:.3,f:1,tx:'hielo'});return f.geo()})();
  const PL=Array.from({length:bajo?18:30},()=>{const m=new THREE.Mesh(gP,mC);m.visible=false;m.castShadow=false;m.receiveShadow=true;g.add(m);return{m,t:0,v:0,on:0,x:0,z:0,e:1,f:0,dx:0,dz:0}});let pk=0;
  const placa=(x,z,e,v=6)=>{const p=PL[pk=(pk+1)%PL.length];Object.assign(p,{x,z,e,t:0,v,on:1,f:Math.random()*6,dx:entre(-.5,.5),dz:entre(-.5,.5)});p.m.visible=true;p.m.rotation.set(entre(-.4,.4),entre(0,6),entre(-.4,.4))};
  const T=V();
  const abre=(x,z,r,v=14)=>{const h=HO.find(q=>!q.on)||HO.reduce((a,b)=>a.t>b.t?a:b);Object.assign(h,{x,z,R:r,r:.05,s:Math.random()*6,t:0,v,on:1});h.m.visible=true;
    J.son.hielo(1.1);J.son.piedra(.7);J.sacude(.5);T.set(x,.1,z);fx.rocas(T,bajo?9:16,'#8fd2de',6,.24);fx.polvo(T,8,3.4,1,'#cfeaf2',.5);fx.chispas(T,16,'#bff2ff',6);fx.onda(T,r*2.1,'#9fe6f2',.5);for(let i=0;i<(bajo?3:5);i++){const a=i*1.3+h.s,q=r*(.25+.45*Math.random());placa(x+Math.sin(a)*q,z+Math.cos(a)*q,r*entre(.16,.30),v)}return h};
  const enH=(x,z,m=0)=>HO.find(h=>h.on&&h.r>.5&&Math.hypot(x-h.x,z-h.z)<h.r*bor(Math.atan2(x-h.x,z-h.z),h.s)-m);
  // ---------- muros de hielo
  const mH=material({cerca:1.7,esc:.55,borde:'#dff6ff',fb:.7,refl:1.1});
  const muro=(z,w)=>{const f=new Forja(),c=cx(z);for(let k=0;k<(w*3.4|0);k++){const x=-w+k*2*w/(w*3.4),l=entre(1.7,3.3),r=entre(.28,.5);f.mete(cono(r,l,5),{m:M(x,l*.42,entre(-.45,.45),entre(-.22,.22),azar()*6,entre(-.25,.25)),c:'#6fb4c2',rug:.3,luz:.04,f:1,tx:'hielo'})}const m=new THREE.Mesh(f.geo(),mH);m.castShadow=true;m.position.set(c,0,z);m.visible=false;gH.add(m);return{m,c,z,w,k:0,q:0}};
  const muros=[muro(70.4,ancho(70)+1),muro(53.2,ancho(53)+1),muro(15.2,ancho(15)+1.8)];
  // ---------- barco de la última pelea, con mar abierto y témpanos alrededor
  {const f=new Forja();hazBarco(f,M(),{limpio:1,bajo,seed:0});for(const s of [1,-1]){f.mete(aro(.30,.06,20,7),{m:M(s*2.2,.10,8.2,90*R),c:'#8a7a56',tx:'cuero'});f.mete(aro(.24,.06,20,7),{m:M(s*2.2,.20,8.2,90*R),c:'#7a6a4a',tx:'cuero'})}for(const [x,z,a] of [[2.55,3.6,.1],[-2.6,5.2,-.15],[-2.45,3.9,.3]]){f.mete(loft([[0,0,0,.26,.26],[0,.1,0,.31,.31],[0,.35,0,.35,.35],[0,.6,0,.31,.31],[0,.7,0,.27,.27]],16),{m:M(x,0,z,0,a),c:'#5a4230',tx:'madera'});for(const y of [.12,.56])f.mete(aro(.33,.02,20,5),{m:M(x,y,z,90*R),c:'#6d7177',met:1,rug:.5})}
   const mB=material({esc:.9,nieve:.25,borde:'#cfe9ff',fb:.16,refl:.9,cerca:1}),m=new THREE.Mesh(f.geo(),mB);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;gB.add(m)}
  const TE=[];{const f=new Forja();f.mete(new THREE.IcosahedronGeometry(1,2),{c:'#5aa3b0',rug:.25,f:1,tx:'hielo',m:M(0,0,0,.3,.4,0,1.2,.8,1)});f.mete(cono(.7,1.6,6),{m:M(.2,.8,.1,.15,0,-.2),c:'#7cc0cc',rug:.25,f:1,tx:'hielo'});const ge=f.geo(),n=bajo?12:22,m=new THREE.InstancedMesh(ge,mO,n);for(let i=0;i<n;i++){const a=i*2.4,r=15+i*2.6+h2(i,2)*6;TE.push([Math.sin(a)*r,Math.cos(a)*r,1+h2(i,5)*2.6,a])}m.frustumCulled=false;gB.add(m);TE.m=m}
  gB.visible=false;
  const br=[[cx(94)-ancho(94)+.2,94],[cx(83)+ancho(83)-.6,84.5],[cx(74)-ancho(74)+.1,74],[cx(64.5)+ancho(64.5)-.5,65],[cx(57)-ancho(57)+.5,57],[cx(27)+ancho(27)-.1,27],[cx(19)-ancho(19)+.1,19],...[60,120,240,300].map(a=>[Math.sin(a*R)*15,Math.cos(a*R)*15])];mundo.hazBra(br,gH);
  let zona=0,cot=999,corT=0,bes=null,desp=0;const O=new THREE.Object3D();
  const B={g,br,z0:96,muros,luzB,cx,HO,anchoB,get zona(){return zona},alt:(x,z)=>zona===3?-3:Math.max(0,alt3(x,z)),ola:olaEn,agua,uA,
    dist:(x,z)=>zona===3?Math.max(Math.abs(x)-anchoB(z),Math.abs(z)-LB/2):dist(x,z),choca:(x,z,r=0)=>zona===3&&Math.hypot(x,z-6.4)<.3+r,
    abre,enH,cierraH(h){h.v=Math.min(h.v,h.t+.01)},placa,
    // el hielo se desploma detrás: hasta z
    corta(z){if(z<cot){cot=z}},get corte(){return uC.value},
    // sombra que nada debajo
    sombra(x,z,a,k){uB.value.set(x,z,a,k)},
    modo(n){ // 0 hielo, 1 mar suelto con el barco
      desp=n;gH.visible=!n;gB.visible=!!n;uA.value=n?.62:.03;uN.value=n;agua.position.y=n?-1.05:-.42;zona=n?3:0;for(const p of PL){p.on=0;p.m.visible=false}},
    limpia(){for(const h of HO){h.on=0;h.r=0;h.m.visible=false}for(const p of PL){p.on=0;p.m.visible=false}cot=uC.value=999;cor.visible=false;uB.value.w=0;B.modo(0);B.cierra(0,1)},
    cierra(n,mudo){const lej=w=>!mudo&&Math.abs(J.cam.position.z-w.z)>4;zona=n;for(const m of ruinas)m.visible=n!==2;const q=[n===1,n===1,n===2];muros.forEach((w,i)=>{if(q[i]&&!w.q){if(!mudo){J.son.hielo(1.1);J.sacude(.5)}}else if(!q[i]&&w.q){if(!mudo)J.son.hielo(.9);if(lej(w))for(let k=0;k<6;k++)fx.rocas(T.set(w.c+entre(-w.w,w.w),1,w.z),9,'#8fd2de',6,.28)}w.q=q[i]?1:0;if(!w.q){w.k=0;w.m.visible=false}})},
    limite(p,m=0){
      if(zona===3){const z=lim(p.z,-8.2+m,8.6-m);p.z=z;const w=Math.max(.2,anchoB(z)-.45-m);p.x=lim(p.x,-w,w);const dx=p.x,dz=p.z-6.4,d=Math.hypot(dx,dz)||.01;if(d<.62){p.x=dx/d*.62;p.z=6.4+dz/d*.62}return p}
      if(zona===2){const r=Math.hypot(p.x,p.z),q=RA-.7-m;if(r>q){p.x*=q/r;p.z*=q/r}return p}
      if(zona===1)p.z=lim(p.z,54.4+m,69.2-m);const a=dCla(p.x,p.z)+m,z=lim(p.z,8,Z1-m),w=ancho(z)-m,b=Math.abs(p.x-cx(z))-w;
      if(a>0&&(b>0||p.z>Z1-m)){if(a<Math.max(b,p.z-Z1+m)){const r=Math.hypot(p.x,p.z),q=RA-m;p.x*=q/r;p.z*=q/r}else{p.z=Math.min(p.z,Z1-m);p.x=lim(p.x,cx(z)-w,cx(z)+w)}}return p},
    paso(dt){uT.value+=dt;
      if(cot<uC.value){if((corT-=dt)<=0){corT=.11;const z0=uC.value>200?cot+1.2:uC.value,z1=Math.max(cot,z0-entre(.6,1.3));uC.value=z1;cor.visible=true;pintaC();const c=cx(Math.max(z1,8)),w=ancho(z1)+1;for(let i=0;i<2;i++)placa(c+entre(-w,w),z0-entre(0,.8),entre(.35,.9),2.6);T.set(c+entre(-w,w),.2,z1);fx.rocas(T,bajo?4:7,'#8fd2de',5,.22);fx.polvo(T,3,2.6,.9,'#cfeaf2',.45);if(Math.random()<.5)J.son.hielo(.5)}}
      for(const h of HO){const u=uH.value[h.i];if(!h.on){u.z=0;continue}h.t+=dt;const r=h.R*(h.t<.28?suave(h.t/.28):h.t>h.v?1-suave((h.t-h.v)/1.3):1);if(h.t>h.v+1.3){h.on=0;h.r=0;h.m.visible=false;u.z=0;continue}if(Math.abs(r-h.r)>.001){h.r=r;pintaH(h)}u.set(h.x,h.z,h.r,h.s)}
      for(const p of PL){if(!p.on)continue;p.t+=dt;const k=p.t<.35?p.t/.35:1,fin=Math.max(0,(p.t-p.v)/1.4);if(fin>=1){p.on=0;p.m.visible=false;continue}p.x+=p.dx*dt*.4;p.z+=p.dz*dt*.4;p.m.position.set(p.x,agua.position.y+.06+olaEn(p.x,p.z)+Math.sin(p.t*2+p.f)*.05-fin*.6+(1-k)*.4,p.z);p.m.rotation.x+=((Math.sin(p.t*1.3+p.f)*.12)-p.m.rotation.x)*Math.min(1,dt*3);p.m.rotation.z+=((Math.cos(p.t*1.1+p.f)*.12)-p.m.rotation.z)*Math.min(1,dt*3);p.m.scale.setScalar(p.e)}
      if(desp){TE.forEach(([x,z,s,a],i)=>{const zz=((z+uT.value*.9+70)%140+140)%140-70,q=Math.hypot(x,zz)<13?14/Math.max(Math.hypot(x,zz),.5):1;O.position.set(x*q,agua.position.y-.25*s+olaEn(x*q,zz*q)*.8,zz*q);O.rotation.set(Math.sin(uT.value*.7+a)*.12,a,Math.cos(uT.value*.6+a)*.12);O.scale.setScalar(s);O.updateMatrix();TE.m.setMatrixAt(i,O.matrix)});TE.m.instanceMatrix.needsUpdate=true}
      for(const w of muros)if(w.q){w.k=Math.min(1,w.k+dt*2.4);w.m.visible=true;w.m.scale.set(1,Math.max(.01,1-(1-w.k)**3),1)}}};
  g.visible=false;return B}
