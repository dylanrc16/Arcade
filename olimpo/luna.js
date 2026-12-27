// La flecha de luna: las palas del arco fundidas en el ancla, y todo lo que se ve mientras se forja.
import * as THREE from 'three';
import {Forja,loft,caja,bola,cil,aro,M,hacia,entre,material,enLineal,RUIDO} from './forma.js';
import {V,lim,suave,amor} from './huesos.js';
const R=Math.PI/180,PLA='#c9d6e6',AD=THREE.AdditiveBlending;

// Metal que aparece o se deshace por un borde al rojo blanco. campo: 0 donde empieza, 1 donde acaba
export function plataViva(campo){
  const m=material({esc:4.5,borde:'#e6efff',fb:.45,refl:1}),u={uK:{value:1},uCal:{value:0}},f=m.onBeforeCompile;m.userData.v=u;
  m.onBeforeCompile=s=>{f(s);Object.assign(s.uniforms,u);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uK,uCal;float filo;')
      .replace('#include <color_fragment>',`{float c=${campo}+(vn(vBi*38.)-.5)*.10*step(uK,.999);if(c>uK)discard;filo=smoothstep(.13,.0,uK-c)*step(uK,.999);}\n#include <color_fragment>`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=mix(vec3(.45,.80,1.7),vec3(1.7,2.0,2.4),max(filo,uCal))*(filo*1.6+uCal*uCal*1.25);')};
  m.customProgramCacheKey=()=>'plata'+campo;m.defines={...m.defines};return m}

// Adorno del ancla. Va en su mismo sistema: la caña sube por Y y los brazos abren en Z
export function crearLunaAncla(){
  const f=new Forja(),arco=(g0,g1,r,s)=>{const L=[],N=20;for(let k=0;k<=N;k++){const t=k/N,a=(g0+(g1-g0)*t)*R,q=r(t);L.push([0,.36+Math.cos(a)*q,Math.sin(a)*q*s,t])}return L};
  const tira=(L,gr,o)=>{for(let k=0;k<L.length-1;k++){const a=L[k],b=L[k+1],d=[0,b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);f.mete(cil(gr(b[3]),gr(a[3]),l*1.14,8),{m:hacia([0,(a[1]+b[1])/2,(a[2]+b[2])/2],d,[1.25,1,1]),c:PLA,met:1,rug:.30,...o})}};
  for(const s of [-1,1]){
    // pala del arco: abraza el brazo por fuera y remata en punta vuelta
    const P=arco(8,104,t=>.425+.055*Math.sin(t*Math.PI)+.13*suave((t-.72)/.28),s);tira(P,t=>.019-.012*t);
    tira(arco(16,70,()=>.452,s).map(q=>[q[0],q[1],q[2],q[3]]),()=>.0045,{c:'#a9d4ff',luz:.9});
    const e=P[P.length-1];f.mete(bola(.012,12,8),{m:M(0,e[1],e[2]),c:'#dcecff',luz:.5});
    for(const a of [24,48]){const q=.408;f.mete(aro(.044,.0070,18,6),{m:hacia([0,.36+Math.cos(a*R)*q,Math.sin(a*R)*q*s],[0,-Math.sin(a*R),Math.cos(a*R)*s]).multiply(M(0,0,0,90*R,0,0,.82,1.5,1)),c:PLA,met:1,rug:.32})}
    // luna en cada cara de la caña
    f.mete(aro(.038,.0066,26,8,Math.PI*1.3),{m:M(s*.030,.555,0,0,90*R,Math.PI*.85),c:'#eaf2ff',met:.8,rug:.25,luz:.18});
  }
  for(const y of [.17,.205,.44])f.mete(aro(.0265,.0065,18,6),{m:M(0,y,0,90*R),c:PLA,met:1,rug:.3});
  const mat=plataViva('clamp(abs(vBi.z)/.50+(.60-vBi.y)*.25,0.,1.)*.98'),malla=new THREE.Mesh(f.geo(),mat);malla.castShadow=true;malla.frustumCulled=false;malla.visible=false;
  // cuerda de luz entre las dos puntas
  const L=arco(8,104,t=>.425+.13*suave((t-.72)/.28),1),e=L[L.length-1],mc=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:AD,uniforms:{a:{value:.8},t:{value:0}},vertexShader:'varying vec3 n,v;varying float y;void main(){y=position.y;vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float a,t;varying vec3 n,v;varying float y;void main(){float f=abs(dot(normalize(n),v));gl_FragColor=vec4(mix(vec3(.30,.55,1.),vec3(.95,.98,1.),f)*(.75+.25*sin(y*60.-t*9.))*a,1.);}'}),2.2);
  const cu=new THREE.Mesh(new THREE.CylinderGeometry(.0034,.0034,e[2]*2,6).rotateX(Math.PI/2),mc);cu.position.set(0,e[1],0);cu.frustumCulled=false;malla.add(cu);
  return{malla,cuerda:cu,v:mat.userData.v,pon(k,cal=0){mat.userData.v.uK.value=k;mat.userData.v.uCal.value=cal}}}

// Arco que se deshace, cintas de plata, haz de luna y media luna del final
export function crearForja(J,geoArco){
  const g=new THREE.Group(),fx=J.fx;
  const ma=plataViva('(1.-abs(vBi.y)/.72)*.98'),arco=new THREE.Mesh(geoArco,ma);arco.castShadow=true;arco.frustumCulled=false;g.add(arco); // se deshace del centro... a las puntas: uK baja
  // cintas: tres hebras que salen del arco y se enrollan en el ancla
  const N=90,p=[],ix=[];for(let j=0;j<3;j++)for(let i=0;i<=N;i++){for(const s of [-1,1])p.push(i/N,s,j);if(i<N){const a=(j*(N+1)+i)*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}
  const gc=new THREE.BufferGeometry();gc.setAttribute('position',new THREE.Float32BufferAttribute(p,3));gc.setIndex(ix);
  const uc={k:{value:0},a:{value:0},t:{value:0},A:{value:V()},B:{value:V()},Y:{value:V(0,1,0)}};
  const mc=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:AD,uniforms:uc,vertexShader:`uniform float k,t;uniform vec3 A,B,Y;varying vec2 u;varying float vis;
    vec3 cam(float q,float j){float e=smoothstep(0.,.42,q);vec3 X=normalize(cross(Y,vec3(.13,.1,1.))),Z=cross(X,Y);vec3 c=mix(A+vec3(0.,sin(e*3.14)*.5+(j-1.)*.32*(1.-e),0.),B+Y*mix(1.02,.10,smoothstep(.30,1.,q)),e);
      float an=j*2.0944+q*19.+t*1.6,r=(.10+.62*smoothstep(.05,.40,q)*pow(1.-q*.93,1.1));return c+(X*cos(an)+Z*sin(an))*r;}
    void main(){float L=.42,s=position.x,q=clamp(k*(1.+L)-L*(1.-s),0.,1.),j=position.z;vec4 a=viewMatrix*vec4(cam(q,j),1.),b=viewMatrix*vec4(cam(min(q+.004,1.004),j),1.);vec2 d=normalize(b.xy-a.xy+1e-5);
      a.xy+=vec2(-d.y,d.x)*position.y*.030*sin(s*3.14159)*(1.1-.5*q);u=vec2(s,position.y);vis=step(.0005,q)*step(q,.9995);gl_Position=projectionMatrix*a;}`,
    fragmentShader:'uniform float a,t;varying vec2 u;varying float vis;void main(){float f=1.-u.y*u.y;gl_FragColor=vec4(mix(vec3(.35,.62,1.),vec3(1.,1.,1.),f*f)*f*(.7+.3*sin(u.x*40.-t*20.))*smoothstep(0.,.25,u.x)*vis*a,1.);}'}),4);
  const cin=new THREE.Mesh(gc,mc);cin.frustumCulled=false;cin.renderOrder=6;g.add(cin);
  // haz de luna que baja de la grieta
  const mh=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:AD,uniforms:{a:{value:0},t:{value:0},b:{value:0}},vertexShader:'varying vec3 n,v,w;void main(){w=position;vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform float a,t,b;varying vec3 n,v,w;${RUIDO}void main(){float f=pow(abs(dot(normalize(n),v)),1.6),an=atan(w.z,w.x);float r=vn(vec3(cos(an)*5.,sin(an)*5.,t*.35))*.7+vn(vec3(cos(an)*13.,w.y*.35-t*1.1,sin(an)*13.))*.5;float baja=smoothstep(b-1.5,b+.4,w.y);gl_FragColor=vec4(vec3(.42,.62,1.)*f*(.25+r*r*1.3)*baja*(1.-smoothstep(12.,27.,w.y))*a,1.);}`}),1.5);
  const haz=new THREE.Mesh(new THREE.CylinderGeometry(2.6,.62,28,36,1,true).translate(0,14,0),mh);haz.frustumCulled=false;haz.renderOrder=5;g.add(haz);
  // sello del piso y media luna de luz a su espalda
  const ms=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,blending:AD,uniforms:{a:{value:0},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a,k;varying vec2 u;float an(float r,float q,float w){return smoothstep(w,0.,abs(r-q));}void main(){float r=length(u),g=atan(u.y,u.x),q=k*7.;float l=an(r,2.28,.09)+an(r,3.5,.09)+an(r,2.28,.5)*.25+an(r,3.5,.5)*.25;float ru=step(.55,fract(g*2.8648))*step(2.5,r)*step(r,3.3)*.30;float o=an(r,q,.55)*1.2*(1.-k);gl_FragColor=vec4(vec3(.45,.70,1.)*((l+ru)*smoothstep(q+.2,q-.6,r)+o+.20*smoothstep(2.6,0.,r))*a*smoothstep(7.,5.5,r),1.);}'}),1.3);
  const sel=new THREE.Mesh(new THREE.CircleGeometry(7,48).rotateX(-Math.PI/2),ms);sel.position.y=.03;sel.renderOrder=3;g.add(sel);
  const ml=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,fog:false,blending:AD,uniforms:{a:{value:0},k:{value:0},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float a,k,t;varying vec2 u;${RUIDO}void main(){vec2 p=u*1.7;float A=length(p)-.80,B=length(p-vec2(0.,.34))-.72,c=max(A,-B);float g=atan(p.x,-p.y),vis=smoothstep(k*3.3,k*3.3-.35,abs(g));float d=smoothstep(.015,-.02,c),h=exp(-max(c,0.)*6.5)*.55+exp(-max(c,0.)*22.)*.7;float ra=pow(vn(vec3(cos(g)*6.,sin(g)*6.,t*.4)),3.)*exp(-length(p)*1.1)*1.1;float tx=.72+.45*vn(vec3(p*5.,1.));
      gl_FragColor=vec4((vec3(.50,.60,.78)*d*tx*tx+vec3(.22,.38,.75)*h)*vis*a+vec3(.35,.55,1.)*ra*a*k*smoothstep(1.7,.9,length(p)),1.);}`}),1.7);
  const luna=new THREE.Mesh(new THREE.PlaneGeometry(9,9),ml);luna.renderOrder=2;luna.frustumCulled=false;g.add(luna);
  const F={g,arco,uc,haz,luna,sel,v:ma.userData.v,luz:0,hz:0,hzB:28,ci:0,ciA:0,lu:0,lk:0,sa:0,sk:0,p0:V()};let t=0;
  g.userData.paso=dt=>{t+=dt;uc.t.value=mh.uniforms.t.value=ml.uniforms.t.value=t;uc.k.value=F.ci;uc.a.value=F.ciA;cin.visible=F.ciA>.01;mh.uniforms.a.value=F.hz;mh.uniforms.b.value=F.hzB;haz.visible=F.hz>.01;ml.uniforms.a.value=F.lu;ml.uniforms.k.value=F.lk;luna.visible=F.lu>.01;ms.uniforms.a.value=F.sa;ms.uniforms.k.value=F.sk;sel.visible=F.sa>.01;arco.visible=F.v.uK.value>.01;
    J.luzN.color.set('#a9ccff');J.luzN.intensity=F.luz;J.luzN.position.copy(F.p0);F.cada&&F.cada(dt)};
  F.fin=()=>{J.esc.remove(g);const i=J.piezas.indexOf(g);if(i>=0)J.piezas.splice(i,1);J.luzN.intensity=0;J.luzN.color.set('#ff8a2a')};
  J.esc.add(g);J.piezas.push(g);return F}
