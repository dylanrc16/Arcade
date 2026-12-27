// Herramientas para esculpir: lofts, placas y una "forja" que junta todo en una sola malla.
import * as THREE from 'three';

export const azar=(s=>()=>((s=Math.imul(s^s>>>15,1|s)+0x6D2B79F5|0,(s^s>>>14)>>>0)/4294967296))(90210);
export const entre=(a,b)=>a+(b-a)*azar();
const lista=(v,i)=>({v,i});

// anillos: [x,y,z,rx,rz,exponente]. mod(theta,i) multiplica el radio.
export function loft(an,seg=12,mod,tapas=true){
  const v=[],ix=[];
  an.forEach((r,i)=>{
    const e=r[5]||2;
    for(let s=0;s<seg;s++){
      const t=s/seg*Math.PI*2,S=Math.sin(t),K=Math.cos(t),m=mod?mod(t,i):1;
      const q=Math.pow(Math.pow(Math.abs(S),e)+Math.pow(Math.abs(K),e),-1/e)*m;
      v.push(r[0]+S*q*r[3],r[1],r[2]+K*q*r[4]);
    }
  });
  const sube=an[an.length-1][1]>=an[0][1];
  for(let i=0;i<an.length-1;i++)for(let s=0;s<seg;s++){
    const a=i*seg+s,b=i*seg+(s+1)%seg,c=a+seg,d=b+seg;
    sube?ix.push(a,b,d,a,d,c):ix.push(a,d,b,a,c,d);
  }
  if(tapas)for(const [i,arriba] of [[0,!sube],[an.length-1,sube]]){
    const c=v.length/3;v.push(an[i][0],an[i][1],an[i][2]);
    for(let s=0;s<seg;s++){const a=i*seg+s,b=i*seg+(s+1)%seg;arriba?ix.push(a,b,c):ix.push(b,a,c)}
  }
  return lista(v,ix);
}
// Lámina curva con grosor entre dos ángulos (0 = frente, +Z).
export function placa(an,a0,a1,g,seg=8,mod){
  g=Math.abs(g);if(a1<a0)[a0,a1]=[a1,a0];
  const v=[],ix=[],n=an.length,w=seg+1;
  for(const dentro of [0,1])an.forEach((r,i)=>{
    const e=r[5]||2;
    for(let s=0;s<=seg;s++){
      const t=a0+(a1-a0)*s/seg,S=Math.sin(t),K=Math.cos(t),m=mod?mod(t,i):1;
      const q=Math.pow(Math.pow(Math.abs(S),e)+Math.pow(Math.abs(K),e),-1/e);
      v.push(r[0]+S*q*(r[3]*m-dentro*g),r[1],r[2]+K*q*(r[4]*m-dentro*g));
    }
  });
  const o=n*w,cara=(a,b,c,d)=>ix.push(a,b,c,a,c,d),sube=an[n-1][1]>=an[0][1];
  const c2=(a,b,c,d)=>sube?cara(a,b,c,d):cara(d,c,b,a);
  for(let i=0;i<n-1;i++)for(let s=0;s<seg;s++){
    const a=i*w+s;c2(a,a+1,a+w+1,a+w);c2(o+a+w,o+a+w+1,o+a+1,o+a);
  }
  for(let s=0;s<seg;s++){const t=(n-1)*w+s;c2(o+s,o+s+1,s+1,s);c2(t,t+1,o+t+1,o+t)}
  for(let i=0;i<n-1;i++){const a=i*w,b=a+seg;c2(o+a,a,a+w,o+a+w);c2(b,o+b,o+b+w,b+w)}
  const r=lista(v,ix);r.facetas=1;r.angulo=1;return r;
}
export const caja=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
export const bola=(r,a=10,b=8)=>new THREE.SphereGeometry(r,a,b);
export const cono=(r,h,s=6)=>new THREE.ConeGeometry(r,h,s);
export const cil=(a,b,h,s=10)=>new THREE.CylinderGeometry(a,b,h,s);
export const aro=(r,t,s=20,k=6,a=Math.PI*2)=>new THREE.TorusGeometry(r,t,k,s,a);
export const roca=(r,d=0)=>{const g=new THREE.IcosahedronGeometry(r,d);return g};
const O=new THREE.Object3D();
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.set(sx,sy,sz);O.updateMatrix();return O.matrix.clone()};
const ARR=new THREE.Vector3(0,1,0),q0=new THREE.Quaternion(),e1=new THREE.Vector3(1,1,1);
// Lleva una pieza que mira a +Y hacia la dirección dada.
export const hacia=(p,d,esc=1)=>{q0.setFromUnitVectors(ARR,new THREE.Vector3(...d).normalize());return new THREE.Matrix4().compose(new THREE.Vector3(...p),q0,Array.isArray(esc)?new THREE.Vector3(...esc):e1.clone().multiplyScalar(esc))};

// Capas de la textura en arreglo: cada vértice dice de qué está hecho.
const LISTA=['liso','cuero','lana','bronce','hierro','marmol','roca','nieve','madera','hielo'];
export const CAPA=Object.fromEntries(LISTA.map((n,i)=>[n,i]));
const TX={tN:{value:null},tC:{value:null}};let ligero=false;
// Baja la imagen como datos para que ninguna regla de origen impida leerla o subirla a la tarjeta gráfica.
export async function cargaImagen(u,voltea=true){
  const r=await fetch(u);if(!r.ok)throw Error('No cargó '+u);const b=await r.blob();
  try{const i=await createImageBitmap(b,{imageOrientation:voltea?'flipY':'none',premultiplyAlpha:'none',colorSpaceConversion:'none'});return i}
  catch(e){const i=new Image();i.src=URL.createObjectURL(b);await i.decode();return i}}
export function texturaDe(i){const t=new THREE.Texture(i);t.flipY=!(typeof ImageBitmap!=='undefined'&&i instanceof ImageBitmap);t.needsUpdate=true;return t}
export async function cargaCapas(bajo,anis,avisa){
  ligero=bajo;const N=bajo?512:1024,n=LISTA.length,A=new Uint8Array(N*N*4*n),C=new Uint8Array(N*N*4*n);
  const cv=document.createElement('canvas');cv.width=N;cv.height=N*2;const x=cv.getContext('2d',{willReadFrequently:true});
  await Promise.all(LISTA.map(async(q,k)=>{const im=await cargaImagen('./tex/'+q+'.webp',false);x.drawImage(im,0,0,N,N*2);const d=x.getImageData(0,0,N,N*2).data,L=N*N*4;A.set(d.subarray(0,L),k*L);C.set(d.subarray(L),k*L);avisa&&avisa()}));
  for(const [k,d] of [['tN',A],['tC',C]]){const t=new THREE.DataArrayTexture(d,N,N,n);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=anis;t.needsUpdate=true;TX[k].value=t}
}
export class Forja{
  constructor(nombres){this.nom=nombres;this.p=[];this.n=[];this.c=[];this.m=[];this.k=[];this.si=[];this.sw=[]}
  // o: {m matriz, c color, met, rug, luz, h hueso o función de pesos, f facetas, t función de tono(x,y,z)->mult}
  mete(g,o={}){
    let b;
    if(g.listo){b=g.listo}else if(g.v){b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(g.v,3));b.setIndex(g.i);
      if(o.f||g.facetas)b=b.toNonIndexed();b.computeVertexNormals();if(g.angulo&&!o.f)suaviza(b,.75);if(b.index)b=b.toNonIndexed();
    }else{b=g.index?g.toNonIndexed():g.clone();if(o.f)b.computeVertexNormals()}
    if(o.m)b.applyMatrix4(o.m);
    const espejo=o.m&&o.m.determinant()<0,P=b.attributes.position,N=b.attributes.normal,col=new THREE.Color(o.c??'#888');
    const capa=CAPA[o.tx]??(o.luz>.3?0:o.met>.3?(col.r>col.b*1.5?CAPA.bronce:CAPA.hierro):0);
    for(let k=0;k<P.count;k+=3)for(let j=0;j<3;j++){
      const i=espejo?k+[0,2,1][j]:k+j,x=P.getX(i),y=P.getY(i),z=P.getZ(i);
      this.p.push(x,y,z);this.n.push(N.getX(i),N.getY(i),N.getZ(i));
      const t=o.t?o.t(x,y,z):1;
      if(t.isColor)this.c.push(t.r,t.g,t.b);else this.c.push(col.r*t,col.g*t,col.b*t);
      this.m.push(o.met||0,o.rug??.85,o.luz||0);this.k.push(capa,o.te||1);
      if(this.nom){
        let w=typeof o.h==='function'?o.h(x,y,z,i,b):{[o.h]:1};
        let a=Object.entries(w).filter(e=>e[1]>.001).slice(0,4),s=a.reduce((q,e)=>q+e[1],0);
        for(let q=0;q<4;q++){
          const e=a[q];if(e&&this.nom.indexOf(e[0])<0)throw Error('hueso '+e[0]);
          this.si.push(e?this.nom.indexOf(e[0]):0);this.sw.push(e?e[1]/s:0);
        }
      }
    }
    return this;
  }
  geo(){
    const g=new THREE.BufferGeometry(),F=(k,a,n)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));
    F('position',this.p,3);F('normal',this.n,3);F('color',this.c,3);F('aMat',this.m,3);F('aCapa',this.k,2);
    if(this.nom){g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));F('skinWeight',this.sw,4)}
    g.computeBoundingSphere();return g;
  }
}
// Suaviza normales sólo entre caras con ángulo parecido, para que los cantos queden vivos.
function suaviza(b,lim){
  const P=b.attributes.position,N=b.attributes.normal,m=new Map(),k=i=>`${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`;
  const o=N.array.slice();
  for(let i=0;i<P.count;i++){const q=k(i);m.has(q)?m.get(q).push(i):m.set(q,[i])}
  for(const l of m.values())for(const i of l){
    let x=0,y=0,z=0;const a=o[i*3],c=o[i*3+1],d=o[i*3+2];
    for(const j of l){const e=o[j*3],f=o[j*3+1],g=o[j*3+2];if(a*e+c*f+d*g>lim){x+=e;y+=f;z+=g}}
    const L=Math.hypot(x,y,z)||1;N.setXYZ(i,x/L,y/L,z/L);
  }
}

// Los efectos se pintan en espacio de pantalla; esto los pasa a luz lineal para que brillen al revelar la foto.
export const enLineal=(m,k=1)=>{const f=m.fragmentShader,i=f.lastIndexOf('}');m.fragmentShader=f.slice(0,i)+'gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(2.2))*'+k.toFixed(2)+';}';return m};
export const RUIDO=`
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// Lee una capa por tres lados (o uno en teléfono) y devuelve relieve, rugosidad y color.
export const TRIPLANAR=`
uniform mediump sampler2DArray tN;uniform mediump sampler2DArray tC;
void triplano(vec3 p,vec3 n,float k,out vec3 G,out float ru,out vec3 co){
  vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;G=vec3(0.);ru=0.;co=vec3(0.);
  vec3 dx=dFdx(p),dy=dFdy(p);
  #ifdef LIGERO
  if(w.x>w.y&&w.x>w.z)w=vec3(1.,0.,0.);else if(w.y>w.z)w=vec3(0.,1.,0.);else w=vec3(0.,0.,1.);
  #endif
  if(w.x>.04){vec3 t=textureGrad(tN,vec3(p.zy,k),dx.zy,dy.zy).xyz;vec2 s=(t.xy*2.-1.)*w.x;G-=vec3(0.,s.y,s.x);ru+=t.z*w.x;co+=textureGrad(tC,vec3(p.zy,k),dx.zy,dy.zy).rgb*w.x;}
  if(w.y>.04){vec3 t=textureGrad(tN,vec3(p.xz,k),dx.xz,dy.xz).xyz;vec2 s=(t.xy*2.-1.)*w.y;G-=vec3(s.x,0.,s.y);ru+=t.z*w.y;co+=textureGrad(tC,vec3(p.xz,k),dx.xz,dy.xz).rgb*w.y;}
  if(w.z>.04){vec3 t=textureGrad(tN,vec3(p.xy,k),dx.xy,dy.xy).xyz;vec2 s=(t.xy*2.-1.)*w.z;G-=vec3(s.x,s.y,0.);ru+=t.z*w.z;co+=textureGrad(tC,vec3(p.xy,k),dx.xy,dy.xy).rgb*w.z;}
  co*=2.;
}
vec3 abolla(vec3 vp,vec3 N,vec3 G,vec3 pb,float cara){
  vec3 sx=dFdx(vp),sy=dFdy(vp);vec2 dh=vec2(dot(G,dFdx(pb)),dot(G,dFdy(pb)));
  vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1)*cara;
  return normalize(abs(det)*N-sign(det)*(dh.x*r1+dh.y*r2));
}`;
export const uTex=TX;
// Material único: color, metal, rugosidad, brillo y capa de textura van por vértice.
// esc: vueltas de textura por metro. nieve: cubre lo que mira arriba. grieta: icor que se asoma por el bronce.
export function material({esc=2,patina=0,nieve=0,borde='#ffd9a0',fb=.5,refl=.85,rel=1,grieta=0,vello=0,esm=0,cerca=0,extra={}}={}){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,envMapIntensity:refl,...extra});
  const u=m.userData.u={uLuz:{value:1},uGolpe:{value:0},uEsc:{value:esc},uPat:{value:patina},uNie:{value:nieve},uBor:{value:new THREE.Color(borde)},uFb:{value:fb},uRel:{value:rel},uGri:{value:0},uTinte:{value:new THREE.Color('#ffb060')},uT:{value:0}};
  if(cerca)m.defines={...m.defines,CON_CERCA:cerca}; // se deshace en puntos si queda pegado a la cámara
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,TX);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aMat;attribute vec2 aCapa;varying vec3 vMat;varying vec3 vBi;varying vec3 vBn;flat varying vec2 vCapa;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMat=aMat;vBi=position;vBn=normal;vCapa=aCapa;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vMat;varying vec3 vBi;varying vec3 vBn;flat varying vec2 vCapa;uniform float uLuz,uGolpe,uEsc,uPat,uNie,uFb,uRel,uGri,uT;uniform vec3 uBor,uTinte;float gN,gS,gR,gI;vec3 gG;'+RUIDO+TRIPLANAR+`
      float grietas(vec3 p){vec3 q=p+vec3(vn(p*2.3),vn(p*2.3+7.),vn(p*2.3+13.))*.9;float a=abs(vn(q*1.15)-.5),b=abs(vn(q*2.6+4.)-.5);return max(smoothstep(.022,.002,a),smoothstep(.02,.0,b)*.7*smoothstep(.10,.0,a));}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
        #ifdef CON_CERCA
        if(fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584))))>=smoothstep(2.3,4.2,length(vViewPosition)/float(CON_CERCA)))discard;
        #endif
        vec3 base=diffuseColor.rgb,cT,nB=normalize(vBn);gN=vn(vBi*uEsc*.9)*.6+vn(vBi*uEsc*2.7)*.4;gS=0.;gI=0.;
        triplano(vBi*uEsc*vCapa.y,nB,vCapa.x,gG,gR,cT);gG*=uRel;
        float oro=vMat.x*step(2.5,vCapa.x)*step(vCapa.x,3.5);
        diffuseColor.rgb*=cT*(.80+gN*.40);
        // pátina verde en los huecos del bronce
        float pt=smoothstep(.50,.78,gN*.75+(1.15-cT.r)*.55)*uPat*oro;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.27,.23)*(.55+gN*.9),pt);gR=mix(gR,.85,pt*.8);gI=pt;
        #ifdef CON_NIEVE
        {vec3 gT,cn;float rn;gS=smoothstep(.50,.66,nB.y-(abs(vCapa.x-2.)<.5?.42:0.)+(gN-.5)*.75-(cT.r-1.)*.25)*uNie*(1.-vMat.z);
         if(gS>.01){vec3 pn=vBi*.42;vec4 t=texture(tN,vec3(pn.xz,7.));gG=mix(gG,-vec3(t.x*2.-1.,0.,t.y*2.-1.)*.9,gS);gR=mix(gR,t.z,gS);
         diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.57,.67)*texture(tC,vec3(pn.xz,7.)).r*2.,gS);}}
        #endif`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vMat.y*(.45+gR*1.1),.10,1.);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=vMat.x*(1.-gS)*(1.-gI*.8);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=abolla(-vViewPosition,normal,gG,vBi,faceDirection);')
      .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=base*vMat.z*uLuz*1.5+uTinte*uGolpe;
        #ifdef CON_GRIETA
        if(uGri>0.){float g=grietas(vBi*1.1)*smoothstep(1.02-uGri,1.25-uGri,vn(vBi*.55+3.)+.25)*(1.-vMat.z)*vMat.x;float pu=.75+.35*sin(uT*2.2+vBi.y*1.3);
          totalEmissiveRadiance+=vec3(3.2,1.05,.18)*g*pu;diffuseColor.rgb*=1.-g*.8;}
        #endif`)
      .replace('#include <opaque_fragment>',`float rm=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.5);
        outgoingLight+=uBor*rm*uFb*(.25+.75*smoothstep(-.3,.8,normal.y))*(1.-roughnessFactor*.5);
        #include <opaque_fragment>`);
  };
  m.defines={...m.defines,...(nieve?{CON_NIEVE:1}:{}),...(grieta?{CON_GRIETA:1}:{}),...(ligero?{LIGERO:1}:{})};
  m.customProgramCacheKey=()=>'forja'+(nieve?1:0)+(grieta?1:0)+(ligero?1:0);
  return m;
}
