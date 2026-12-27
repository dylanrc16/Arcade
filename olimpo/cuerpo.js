// Cuerpos humanos (MakeHuman, CC0) ya ajustados al esqueleto del juego, y ropa cortada a su medida.
import * as THREE from 'three';
import {uTex,TRIPLANAR,RUIDO,cargaImagen,texturaDe} from './forma.js';
const CU={},IM={};let EX=null;
export async function cargaCuerpos(avisa){
  const baja=async n=>{const r=await fetch('./mod/'+n+'.json');if(!r.ok)throw Error('No cargó el modelo '+n);CU[n]=lee(Uint8Array.from(atob((await r.json()).d),c=>c.charCodeAt(0)).buffer);avisa&&avisa()};
  await Promise.all([baja('yrsa'),baja('talos'),fetch('./mod/extra.json').then(async r=>{if(!r.ok)throw Error('No cargó extra');EX=leeExtra(Uint8Array.from(atob((await r.json()).d),c=>c.charCodeAt(0)).buffer);avisa&&avisa()}),...['piel','pelo','ojos','cejas','pestanas'].map(async n=>{IM[n]=await cargaImagen('./tex/'+n+'.webp');avisa&&avisa()})]);
}
function lee(ab){
  const n=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n))),o=4+n,r={ojos:h.extra.ojos};
  const T=(C,[a,l])=>new C(ab,o+a,l);
  for(const p of h.partes){const q=T(Uint16Array,p.p),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=p.mn[i%3]+q[i]/65535*(p.mx[i%3]-p.mn[i%3]);
    const si=T(Uint8Array,p.si),sw=T(Uint8Array,p.sw),F=T(Uint16Array,p.f),tri=[],tu=[],FU=p.fu&&T(Uint16Array,p.fu);
    for(let i=0;i<F.length;i+=4)for(const [a,b,c] of [[0,1,2],[0,2,3]]){if(F[i+a]===F[i+b]||F[i+b]===F[i+c]||F[i+a]===F[i+c])continue;tri.push(F[i+a],F[i+b],F[i+c]);if(FU)tu.push(FU[i+a],FU[i+b],FU[i+c])}
    const W=[];for(let i=0;i<p.v;i++){const w={};for(let k=0;k<4;k++)if(sw[i*4+k])w[h.huesos[si[i*4+k]]]=sw[i*4+k]/255;W.push(w)}
    r[p.n]={n:p.v,P,W,tri,tu,U:p.u&&T(Uint16Array,p.u),N:normales(P,tri),lis:{}}}
  return r}
export const cuerpo=n=>CU[n];
// Expresiones de la cara, dientes y el cuerpo del ahogado (misma malla que Yrsa, otras medidas).
export const MORFOS=['ojos','abre','fuerza','dolor'];
function leeExtra(ab){const n=new DataView(ab).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n))),o=4+n,T=(C,[a,l])=>new C(ab,o+a,l);
  const r={morfos:{},dientes:{P:T(Float32Array,h.dientes.p),F:T(Uint16Array,h.dientes.f)}};
  for(const m in h.morfos){r.morfos[m]={};for(const k in h.morfos[m]){const q=h.morfos[m][k];r.morfos[m][k]={i:T(Uint16Array,q.i),d:T(Int16Array,q.d)}}}
  const a=h.ahogado,q=T(Uint16Array,a.p),P=new Float32Array(q.length);for(let i=0;i<q.length;i++)P[i]=a.mn[i%3]+q[i]/65535*(a.mx[i%3]-a.mn[i%3]);r.ahogado={P,ojos:a.ojos};return r}
export function cuerpoAhogado(){const K=CU.yrsa.cuerpo,P=EX.ahogado.P;return EX.K||(EX.K={ojos:EX.ahogado.ojos,cuerpo:{...K,P,N:normales(P,K.tri),lis:{},vec:null}})}
// pone las expresiones en una malla sacada con conUV
function morfa(g,parte,C){const vs=g.userData.vs,n=vs.length,pos=[],nor=[];
  for(const m of MORFOS){const q=EX.morfos[m][parte],D=new Float32Array(C.n*3),A=new Float32Array(n*3);if(q)for(let k=0;k<q.i.length;k++)for(let c=0;c<3;c++)D[q.i[k]*3+c]=q.d[k*3+c]/2e5;
    for(let i=0;i<n;i++)for(let c=0;c<3;c++)A[i*3+c]=D[vs[i]*3+c];pos.push(new THREE.Float32BufferAttribute(A,3));
    const Q=C.P.map((v,i)=>v+D[i]),N=normales(Q,C.tri),B=new Float32Array(n*3);for(let i=0;i<n;i++)for(let c=0;c<3;c++)B[i*3+c]=N[vs[i]*3+c]-C.N[vs[i]*3+c];nor.push(new THREE.Float32BufferAttribute(B,3))}
  g.morphTargetsRelative=true;g.morphAttributes={position:pos,normal:nor};return g}
export const conCara=(g,parte,C)=>morfa(g,parte,C);
// hueco oscuro de la boca: su mitad de abajo baja con la mandíbula
export function hueco(nombres){const g=new THREE.SphereGeometry(1,16,12);g.scale(.0235,.0175,.026);g.translate(0,1.586,.083);const P=g.attributes.position,n=P.count,k=nombres.indexOf('cabeza'),si=new Uint16Array(n*4),sw=new Float32Array(n*4),pos=[0,.030,.004,.013].map(b=>{const A=new Float32Array(n*3);for(let i=0;i<n;i++){const t=(1.590-P.getY(i))/.02;if(t>0)A[i*3+1]=-b*Math.min(1,t*1.4)}return new THREE.BufferAttribute(A,3)});
  for(let i=0;i<n;i++){si[i*4]=k;sw[i*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.morphTargetsRelative=true;g.morphAttributes={position:pos};return g}
export function dientes(nombres){const {P,F}=EX.dientes,tri=[];for(let i=0;i<F.length;i+=4){tri.push(F[i],F[i+1],F[i+2]);if(F[i+3]!==F[i])tri.push(F[i],F[i+2],F[i+3])}
  const C={n:P.length/3,P,tri,N:normales(P,tri)},g=new THREE.BufferGeometry(),n=C.n;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('normal',new THREE.BufferAttribute(C.N,3));
  const si=new Uint16Array(n*4),sw=new Float32Array(n*4),k=nombres.indexOf('cabeza');for(let i=0;i<n;i++){si[i*4]=k;sw[i*4]=1}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(tri);g.userData.vs=Array.from({length:n},(_,i)=>i);return morfa(g,'teeth',C)}
export function normales(P,tri){const N=new Float32Array(P.length);
  for(let i=0;i<tri.length;i+=3){const a=tri[i]*3,b=tri[i+1]*3,c=tri[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;
    for(const k of [a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}
  for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
function alisa(C,k){ // promedio con vecinos, k vueltas
  if(!k)return{P:C.P,N:C.N};if(C.lis[k])return C.lis[k];
  if(!C.vec){C.vec=Array.from({length:C.n},()=>new Set());for(let i=0;i<C.tri.length;i+=3)for(let j=0;j<3;j++){const a=C.tri[i+j],b=C.tri[i+(j+1)%3];C.vec[a].add(b);C.vec[b].add(a)}C.vec=C.vec.map(s=>[...s])}
  let P=C.P;for(let q=0;q<k;q++){const O=new Float32Array(P.length);for(let i=0;i<C.n;i++){const v=C.vec[i],m=v.length;if(!m){O.set([P[i*3],P[i*3+1],P[i*3+2]],i*3);continue}let x=0,y=0,z=0;for(const j of v){x+=P[j*3];y+=P[j*3+1];z+=P[j*3+2]}O[i*3]=P[i*3]*.4+x/m*.6;O[i*3+1]=P[i*3+1]*.4+y/m*.6;O[i*3+2]=P[i*3+2]*.4+z/m*.6}P=O}
  return C.lis[k]={P,N:normales(P,C.tri)}}
// Corta la piel donde campo(x,y,z,pesos)>0, la alisa, la separa del cuerpo y le pone canto.
export function cascara(C,campo,{inf=.01,min,suave=0,canto=1,espejo}={}){
  const L=alisa(C,suave),P=C.P,N=C.N,val=new Float32Array(C.n);for(let i=0;i<C.n;i++)val[i]=campo(P[i*3],P[i*3+1],P[i*3+2],C.W[i]);
  const V=[],nuevo=new Map(),ix=[];
  const crea=i=>{let r=nuevo.get(i);if(r!==undefined)return r;const a=i*3,nx=L.N[a],ny=L.N[a+1],nz=L.N[a+2];r=V.length;
    V.push({b:[P[a],P[a+1],P[a+2]],n:[nx,ny,nz],m:[N[a],N[a+1],N[a+2]],s:[L.P[a],L.P[a+1],L.P[a+2]],w:C.W[i]});nuevo.set(i,r);return r};
  const entre=(i,j)=>{const k=i<j?i*65536+j+1e10:j*65536+i+1e10;let r=nuevo.get(k);if(r!==undefined)return r;const t=val[i]/(val[i]-val[j]),A=V[crea(i)],B=V[crea(j)],m=(a,b)=>a.map((v,q)=>v+(b[q]-v)*t),w={};
    for(const q in A.w)w[q]=A.w[q]*(1-t);for(const q in B.w)w[q]=(w[q]||0)+B.w[q]*t;r=V.length;V.push({b:m(A.b,B.b),n:m(A.n,B.n),m:m(A.m,B.m),s:m(A.s,B.s),w});nuevo.set(k,r);return r};
  for(let i=0;i<C.tri.length;i+=3){const t=[C.tri[i],C.tri[i+1],C.tri[i+2]],d=t.map(v=>val[v]>0),c=d[0]+d[1]+d[2];if(!c)continue;if(c===3){ix.push(...t.map(crea));continue}
    const pol=[];for(let k=0;k<3;k++){const a=t[k],b=t[(k+1)%3];if(val[a]>0)pol.push(crea(a));if((val[a]>0)!==(val[b]>0))pol.push(entre(a,b))}for(let k=1;k<pol.length-1;k++)ix.push(pol[0],pol[k],pol[k+1])}
  const p=[],w=[],q=[];
  for(const v of V){const o=typeof inf==='function'?inf(v.b[0],v.b[1],v.b[2],v.n):inf,mi=min??o*.6;let x=v.s.map((s,k)=>s+v.n[k]*o);const d=x.reduce((s,e,k)=>s+(e-v.b[k])*v.m[k],0);if(d<mi)x=x.map((e,k)=>e+v.m[k]*(mi-d));p.push(...x);w.push(v.w)}
  if(canto){const E=new Map();for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3];E.set(a+'_'+b,[a,b])}
    const dup=new Map(),du=(a,dentro)=>{const K=a+(dentro?'d':'f');if(dup.has(K))return dup.get(K);const r=p.length/3,v=V[a];if(dentro)p.push(...v.b.map((e,k)=>e-v.m[k]*.002));else p.push(p[a*3],p[a*3+1],p[a*3+2]);w.push(v.w);dup.set(K,r);return r};
    for(const [k,[a,b]] of E)if(!E.has(b+'_'+a)){const a1=du(a,0),b1=du(b,0),a2=du(a,1),b2=du(b,1);ix.push(b1,a1,a2,b1,a2,b2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
  g.setAttribute('vi',new THREE.Float32BufferAttribute(w.map((_,i)=>i),1));
  return {listo:g.toNonIndexed(),w,h:(x,y,z,i,b)=>w[b.attributes.vi.getX(i)]}}
// Malla con coordenadas de textura (piel, pelo, ojos).
export function conUV(C,nombres,filtro,mueve){
  const m=new Map(),p=[],n=[],u=[],si=[],sw=[],ix=[],vs=[];
  for(let i=0;i<C.tri.length;i+=3){const t=[0,1,2].map(k=>C.tri[i+k]);if(filtro&&!t.every(filtro))continue;
    for(let k=0;k<3;k++){const v=t[k],q=C.tu[i+k],K=v*65536+q;let r=m.get(K);if(r===undefined){r=p.length/3;m.set(K,r);vs.push(v);let P=[C.P[v*3],C.P[v*3+1],C.P[v*3+2]];if(mueve)P=mueve(P);p.push(...P);n.push(C.N[v*3],C.N[v*3+1],C.N[v*3+2]);u.push(C.U[q*2]/65535,C.U[q*2+1]/65535);
      const e=Object.entries(C.W[v]);for(let j=0;j<4;j++){si.push(e[j]?nombres.indexOf(e[j][0]):0);sw.push(e[j]?e[j][1]:0)}}ix.push(r)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(ix);g.computeBoundingSphere();g.userData.vs=vs;return g}
const tx=(n,srgb=1,max=2048)=>{const t=texturaDe(IM[n]);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;return t};
export const uGolpeY={value:0};
const CAB='uniform float uGolpe;varying vec3 vBi;varying vec3 vBn;',VER=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBi;varying vec3 vBn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBi=position;vBn=normal;')};
// piel de ahogado: pálida, con venas y ojeras
const AHOGADA=`ptz=0.;{float lu=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(vec3(.50,.66,.62)*lu,diffuseColor.rgb*vec3(.62,.80,.76),.22)*1.05;
        vec3 qv=vBi*vec3(26.,15.,26.)+vn(vBi*30.)*1.4;float ve=smoothstep(.055,.0,abs(vn(qv)-.5))*smoothstep(.35,.6,vn(vBi*9.+5.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.035,.085,.10),ve*.62);
        float oj=smoothstep(.030,.008,length(vec2((abs(vBi.x)-.031)*.9,vBi.y-1.655)))*step(.05,vBi.z);diffuseColor.rgb*=1.-oj*.85;float al=smoothstep(.50,.72,vn(vBi*11.)*.7+vn(vBi*38.)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.075,.035),al*.7);}`;
// otra: color del cuero cabelludo de quien no es Yrsa; va sin pintura de guerra y con su propio destello
// tono: palidez y tinte de la piel; uCara: luz suave de frente que acompaña los primeros planos
export function matPiel(ligero,muerto,otra,tono='vec4(1.,1.,1.,0.)'){const uCa={value:0},uG=muerto||otra?{value:0}:uGolpeY;
  const m=new THREE.MeshStandardMaterial({map:tx('piel'),roughness:.52,envMapIntensity:.62});if(ligero)m.defines={...m.defines,LIGERO:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,uTex,{uGolpe:uG,uCara:uCa});VER(s);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uCara;'+CAB+RUIDO+TRIPLANAR+'float pR,ptz;vec3 pG;')
     .replace('#include <map_fragment>',`#include <map_fragment>
       {vec3 cT;triplano(vBi*9.,normalize(vBn),1.,pG,pR,cT);float n=vn(vBi*14.)*.6+vn(vBi*41.)*.4;
        diffuseColor.rgb*=vec3(.90,.80,.74)*(.90+.16*n);
${muerto?AHOGADA:`        // mejillas, nariz y nudillos con frío
        // pintura de guerra: una franja sobre el ojo izquierdo que baja a la mandíbula
        float fr=step(.05,vBi.z)*step(1.55,vBi.y);float x=vBi.x-.031-(vBi.y-1.652)*-.10+(vn(vBi*90.)-.5)*.006,yy=vBi.y+(vn(vBi*vec3(260.,40.,60.))-.5)*.03;ptz=fr*(smoothstep(.0135,.0105,abs(x))+smoothstep(.0035,.0022,abs(x-.0205)))*smoothstep(1.588,1.606,yy)*smoothstep(1.715,1.70,yy);
        ptz*=${otra?'0.':'smoothstep(.22,.42,vn(vBi*170.)*.6+vn(vBi*60.)*.5)'};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.13,.15),ptz*.9);float cue=smoothstep(.0,.012,vBi.y-1.705-max(0.,vBi.z-.03)*.45)*step(1.5,vBi.y)+smoothstep(.0,.02,.02-vBi.z)*step(1.60,vBi.y);diffuseColor.rgb=mix(diffuseColor.rgb,${otra||'vec3(.16,.085,.04)'},clamp(cue,0.,1.));
${otra?`{vec4 to=${tono};float lu=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,lu*to.rgb,to.w*(1.-clamp(cue,0.,1.)));float la=smoothstep(.0175,.012,abs(vBi.x))*smoothstep(.0085,.0045,abs(vBi.y-1.594))*step(.10,vBi.z);diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.50,.50),la*.7);}`:''}
`}
        // hollín y polvo de batalla
        float ho=smoothstep(.52,.85,vn(vBi*7.+3.)*.65+n*.4);diffuseColor.rgb*=1.-ho*.38;}`)
     .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*(.72+pR*.5)+ptz*.2;')
     .replace('#include <normal_fragment_maps>','normal=abolla(-vViewPosition,normal,pG*.22,vBi,faceDirection);')
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.69,.38)*uGolpe;')
     // la luz entra un poco en la piel: el borde de la sombra se tiñe de rojo
     .replace('#include <opaque_fragment>',`float nv=clamp(dot(normalize(vViewPosition),normal),0.,1.);float som=1.-smoothstep(.0,.35,dot(reflectedLight.directDiffuse,vec3(.33)));
       outgoingLight+=diffuseColor.rgb*${muerto?'vec3(.02,.10,.11)':'vec3(.20,.045,.02)'}*som*(1.-ptz)*.55+${muerto?'vec3(.35,.85,.9)*pow(1.-nv,3.)*.10':'vec3(1.,.78,.6)*pow(1.-nv,4.)*.14'};
       ${otra?'outgoingLight+=diffuseColor.rgb*vec3(.62,.72,.92)*uCara*(.25+.75*pow(nv,1.3));':''}
       #include <opaque_fragment>`)};
  if(muerto)m.roughness=.34;m.userData.uGolpe=uG;m.userData.uCara=uCa;m.customProgramCacheKey=()=>'piel'+(ligero?1:0)+(muerto?'m':'')+(otra||'');return m}
export function matPelo(n,color,{corte=.38,rug=.5,brillo=1}={}){
  const m=new THREE.MeshStandardMaterial({map:tx(n),color,roughness:rug,side:THREE.DoubleSide,alphaToCoverage:true,envMapIntensity:.5});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uGolpe:uGolpeY,uBr:{value:brillo},uCo:{value:corte}});VER(s);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+CAB+'uniform float uBr,uCo;float cob;'+RUIDO)
     .replace('#include <map_fragment>','#include <map_fragment>\ncob=clamp((diffuseColor.a-uCo)/max(fwidth(diffuseColor.a),.08)+.5,0.,1.);if(cob<.03)discard;diffuseColor.rgb*=.8+.4*vn(vBi*32.);')
     .replace('#include <opaque_fragment>',`vec3 vv=normalize(vViewPosition);float k=pow(clamp(1.-abs(dot(vv,normal)-.55)*1.7,0.,1.),5.);
       outgoingLight+=diffuseColor.rgb*k*1.1*uBr*clamp(dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(1.2)),0.,1.6)+vec3(1.,.69,.38)*uGolpe;
       outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.45)*pow(1.-abs(dot(vv,normal)),2.5)*.5*uBr;
       #include <opaque_fragment>`)};
  {const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.a=cob;')}}
  m.customProgramCacheKey=()=>'pelo';return m}
// brillo: color con que alumbra el iris de las cazadoras
export function matOjos(brillo){const m=new THREE.MeshStandardMaterial({map:tx('ojos'),roughness:.12,envMapIntensity:.9,color:'#b9b4ad',alphaTest:.5});if(brillo){const u={uIris:{value:new THREE.Color(brillo)},uLu:{value:1}};m.userData.u=u;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uIris;uniform float uLu;float iri;')
    .replace('#include <map_fragment>','#include <map_fragment>\niri=smoothstep(.02,.10,sampledDiffuseColor.g-sampledDiffuseColor.r);float li=dot(sampledDiffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,uIris*li*1.6,iri);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=uIris*iri*(.35+li*2.2)*uLu;')};m.customProgramCacheKey=()=>'ojosB'}return m}
// Pelaje por capas: cada capa deja ver menos hebras.
export function pelaje(C,nombres,campo,{largo=.05,capas=10,suave=4,inf=.012,cae=.5,tonos=['#3c3128','#a8967e']}={}){
  const p=[],n=[],b=[],hh=[],si=[],sw=[],ca=cascara(C,campo,{inf,suave,canto:0}),G=ca.listo,P=G.attributes.position,N=G.attributes.normal;
  for(let k=0;k<capas;k++){const h=k/(capas-1);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),L=largo*h;
    p.push(x+nx*L,y+ny*L-cae*L*h,z+nz*L);n.push(nx,ny,nz);b.push(x,y,z);hh.push(h);const e=Object.entries(ca.w[G.attributes.vi.getX(i)]);for(let j=0;j<4;j++){si.push(e[j]?nombres.indexOf(e[j][0]):0);sw.push(e[j]?e[j][1]:0)}}}
  const g=new THREE.BufferGeometry(),F=(q,a,m)=>g.setAttribute(q,new THREE.Float32BufferAttribute(a,m));F('position',p,3);F('normal',n,3);F('aB',b,3);F('aH',hh,1);g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));F('skinWeight',sw,4);return g}
export function matPelaje(a='#3a2f27',b='#b3a187',dens=210){
  const m=new THREE.MeshStandardMaterial({roughness:.95,envMapIntensity:.45,alphaToCoverage:true});const u={uA:{value:new THREE.Color(a)},uB:{value:new THREE.Color(b)},uD:{value:dens},uGolpe:uGolpeY};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aB;attribute float aH;varying vec3 vB;varying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=aB;vH=aH;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;varying float vH;uniform vec3 uA,uB;uniform float uD,uGolpe;float cob;'+RUIDO)
     .replace('#include <map_fragment>',`vec3 q=vB*uD;q+=(vn(vB*24.)-.5)*vH*5.;float me=vn(vB*26.);float a=vn(q)*.75+vn(q*2.1)*.25;float um=.30+vH*(.42-me*.16);cob=vH<.01?1.:clamp((a-um)/max(fwidth(a),.05)+.5,0.,1.);if(cob<.03)discard;
       diffuseColor.rgb=mix(uA*.35,mix(uA,uB,vH*.75+me*.35),.15+vH*.95);`)
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.,.69,.38)*uGolpe;').replace('#include <dithering_fragment>','gl_FragColor.a=cob;')};
  m.customProgramCacheKey=()=>'pelaje';return m}
