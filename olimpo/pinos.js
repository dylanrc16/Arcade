// Pinos nevados: ramas en espiral, dobladas por el peso, con ramitas recortadas en el propio material.
import * as THREE from 'three';
import {RUIDO} from './forma.js';
const uT={value:0};
// h: alto en metros. s: semilla, para que cada tipo salga distinto
export function geoPino(h,s,bajo){
  const P=[],N=[],F=[],ix=[],rn=k=>{const q=Math.sin(k*127.1+s*311.7)*43758.5453;return q-Math.floor(q)};
  const pt=(x,y,z,nx,ny,nz,u,v,k)=>{const l=Math.hypot(nx,ny,nz)||1;P.push(x,y,z);N.push(nx/l,ny/l,nz/l);F.push(u,v,k);return P.length/3-1};
  const rueda=(y0,r0,y1,r1,n,k)=>{const b=P.length/3;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),q=Math.sin(a);pt(c*r0,y0,q*r0,c,.2,q,i/n,0,k);pt(c*r1,y1,q*r1,c,.2,q,i/n,1,k)}for(let i=0;i<n;i++){const a=b+i*2;ix.push(a,a+1,a+3,a,a+3,a+2)}};
  rueda(-1.1,h*.040,h*.93,h*.006,7,0);
  rueda(h*.17,h*.062,h*.90,h*.004,7,2); // corazón oscuro: tapa el cielo entre las ramas
  const M=bajo?92:176,S=bajo?2:3,an=u=>(.35+.65*Math.min(1,u/.3))*Math.pow(1-u,.6);
  const rama=(y,a,L,sube,W)=>{const c=Math.cos(a),q=Math.sin(a),b=P.length/3;
    for(let i=0;i<=S;i++){const u=i/S,r=L*u*(1-.10*u),cy=y+L*(sube*u-(.52+sube*.7)*u*u),w=W*Math.max(.04,an(u)),in_=sube-(1.04+sube*1.4)*u; // pendiente
      for(const e of [-1,0,1]){const x=c*r-q*w*e,z=q*r+c*w*e;pt(x,cy-Math.abs(e)*w*.55,z,-c*in_*.6+c*.45-q*e*.55,1,-q*in_*.6+q*.45+c*e*.55,u,e,1)}}
    for(let i=0;i<S;i++)for(const e of [0,1]){const o=b+i*3+e;ix.push(o,o+1,o+4,o,o+4,o+3)}};
  for(let j=0;j<M;j++){const t=Math.pow(j/(M-1),.86),y=h*(.15+t*.79)+(rn(j)-.5)*h*.02,L=h*(.300*(1-t*.90))*(.74+.42*rn(j+50))*(t<.08?.8:1);rama(y,j*2.39996+rn(j+9)*.5,L,.10+.30*t+rn(j+21)*.10,L*(.34+.12*rn(j+33))+.07)}
  for(let k=0;k<3;k++)rama(h*.93,k*2.1+s,h*.075,1.5,h*.022);
  const g=new THREE.BufferGeometry(),A=(n,a,m)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,m));A('position',P,3);A('normal',N,3);A('aF',F,3);g.setIndex(ix);g.computeBoundingSphere();return g}
let mat=null;
export function matPino(){if(mat)return mat;
  const m=mat=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.92,envMapIntensity:.55,side:THREE.DoubleSide,alphaToCoverage:true});
  m.onBeforeCompile=s=>{s.uniforms.uT=uT;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aF;varying vec3 vF;varying vec3 vBi;uniform float uT;')
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vF=aF;vBi=position;{float f=uT*1.1;
        #ifdef USE_INSTANCING
        f+=instanceMatrix[3].x*.35+instanceMatrix[3].z*.22;vBi+=instanceMatrix[3].xyz*.37;
        #endif
        float k=.0022*position.y*position.y;transformed.x+=k*(sin(f)+.4*sin(f*2.3));transformed.z+=k*.6*sin(f*1.3+1.);if(aF.z>.5&&aF.z<1.5)transformed.y+=.035*aF.x*sin(f*2.1+position.x*3.+position.z*2.);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vF;varying vec3 vBi;float cob;'+RUIDO)
      .replace('#include <color_fragment>',`#include <color_fragment>
        if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>=smoothstep(2.3,4.2,length(vViewPosition)))discard;
        cob=1.;float bn=vn(vBi*7.),fn=vn(vBi*31.);vec3 tin=diffuseColor.rgb;
        if(vF.z<.5)diffuseColor.rgb=mix(vec3(.030,.020,.014),vec3(.115,.078,.055),vn(vBi*vec3(26.,5.,26.)))*tin;
        else if(vF.z>1.5)diffuseColor.rgb=vec3(.012,.023,.018)*(.5+bn)*tin;
        else{float v=abs(vF.y),u=vF.x,k=u*13.-v*2.6,fw=fwidth(k),q=abs(fract(k)-.5)*2.;q=mix(q,.5,smoothstep(.35,1.1,fw));
          float bor=1.02-.92*v*sqrt(v)+(fn-.5)*.42*smoothstep(.1,.5,v);cob=clamp((bor-q)/max(fwidth(bor-q),.08)+.5,0.,1.);if(cob<.05)discard;
          float raiz=.34+.66*smoothstep(.0,.65,u);
          diffuseColor.rgb=mix(vec3(.018,.042,.031),vec3(.060,.112,.074),fn*.6+(1.-q)*.4)*raiz*tin;
          if(gl_FrontFacing){float ni=smoothstep(.36,.54,vn(vBi*2.3)*.55+bn*.35+.16*(1.-v)+.10*u-.06*q);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.49,.60)*(.72+.35*fn)*(.55+.45*raiz),ni*.92);}
          else diffuseColor.rgb*=.62;}`)
      .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nif(vF.z>.5&&vF.z<1.5)normal=normalize(vNormal);')
      .replace('#include <dithering_fragment>','gl_FragColor.a=cob;')};
  m.customProgramCacheKey=()=>'pino';return m}
// lista: [x,y,z,escala,giro,tono]
export function siembra(g,ge,lista,sombra){const m=new THREE.InstancedMesh(ge,matPino(),lista.length),O=new THREE.Object3D(),C=new THREE.Color();
  lista.forEach(([x,y,z,s,r,t],i)=>{O.position.set(x,y,z);O.rotation.set(Math.sin(r*7)*.035,r,Math.cos(r*5)*.035);O.scale.set(s,s*(.92+.2*Math.abs(Math.sin(r*3))),s);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,C.setScalar(t))});
  m.castShadow=!!sombra;m.receiveShadow=!!sombra;m.frustumCulled=false;m.onBeforeRender=()=>{uT.value=performance.now()/1000%3600};g.add(m);return m}
