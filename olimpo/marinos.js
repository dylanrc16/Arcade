// Los dos dueños del mar: Poseidón, de barba de espuma y corona de coral, y Rán, la que guarda a los ahogados en su red.
import * as THREE from 'three';
import {Forja,loft,placa,caja,bola,cono,cil,aro,M,hacia,material} from './forma.js';
import {esqueleto,vestir,suave,lim,mez} from './huesos.js';
import {cuerpo,cuerpoAhogado,normales,cascara,conUV,matPiel,matPelo,pelaje,matPelaje,matOjos,conCara,dientes,hueco} from './cuerpo.js';
const R=Math.PI/180,suma=(w,...n)=>{let s=0;for(const k of n)s+=w[k]||0;return s},rn=(x,k=3.1)=>{const s=Math.sin(x*k*12.9+k*78.2)*43758.5;return s-Math.floor(s)};
const X=.192;export const DEFM=()=>({cad:[null,0,.98,0],lomo:['cad',0,1.10,0],pecho:['lomo',0,1.28,0],cabeza:['pecho',0,1.53,.0],
  brD:['pecho',-X,1.43,0],anD:['brD',-X,1.15,0],maD:['anD',-X,.925,0],brI:['pecho',X,1.43,0],anI:['brI',X,1.15,0],maI:['anI',X,.925,0],
  muD:['cad',-.105,.93,0],piD:['muD',-.105,.51,0],peD:['piD',-.105,.09,0],muI:['cad',.105,.93,0],piI:['muI',.105,.51,0],peI:['piI',.105,.09,0],
  capa1:['pecho',0,1.43,-.15],capa2:['capa1',0,1.17,-.19],capa3:['capa2',0,.90,-.21],tr1:['cabeza',0,1.62,-.08],tr2:['tr1',0,1.46,-.13],tr3:['tr2',0,1.30,-.15],
  ba1:['cabeza',0,1.555,.105],ba2:['ba1',0,1.45,.125],falF:['cad',0,.99,.10],falA:['cad',0,.99,-.10]});
const tor=w=>suma(w,'cad','lomo','pecho','muD','muI')-.5,bra=w=>suma(w,'brD','brI','anD','anI'),pier=w=>suma(w,'cad','muD','muI','piD','piI','peD','peI')-.4;
const torso=(x,y)=>{const a=suave((y-1.0)/.14),b=suave((y-1.16)/.14);return{cad:1-a,lomo:a*(1-b),pecho:a*b}},dte=(y,y0,h)=>{const t=((y-y0)/h)%1;return t<0?t+1:t};
// la cara viva se arma igual para los dos: ojos, cejas, pestañas, dientes y boca, corridos a la medida del cráneo
function cara(raiz,esq,C,Y,todas,{iris,ceja,pest,claras}){
  const dy=C.ojos[0][1]-Y.ojos[0][1],dz=C.ojos[0][2]-Y.ojos[0][2],kx=Math.abs(C.ojos[0][0])/Math.abs(Y.ojos[0][0]),mc=matPelo('cejas',ceja,{corte:.2,brillo:.3}),mu=p=>[p[0]+(Math.sign(p[0])*Math.abs(Y.ojos[0][0]))*(kx-1),p[1]+dy,p[2]+dz],baja=g=>{g.translate(0,dy,dz);return g};
  const fina=(g,m)=>{const q=vestir(raiz,esq,g,m);q.castShadow=false;todas.push(q);return q};if(claras)mc.emissive.set('#46504d');const mo=matOjos(iris);mo.userData.u.uLu.value=.5;fina(conUV(Y.eyes,esq.nombres,null,mu),mo);
  const cerca=[fina(conCara(conUV(Y.eyebrows,esq.nombres,null,p=>{const q=mu(p);q[2]+=.0015;return q}),'eyebrows',Y.eyebrows),mc),fina(conCara(conUV(Y.eyelashes,esq.nombres,null,mu),'eyelashes',Y.eyelashes),matPelo('pestanas',pest,{corte:.3,brillo:0})),
    fina(baja(dientes(esq.nombres)).translate(0,0,-.005),new THREE.MeshStandardMaterial({color:'#a89a80',roughness:.35,envMapIntensity:.25})),fina(baja(hueco(esq.nombres)),new THREE.MeshBasicMaterial({color:'#0a0405',side:THREE.DoubleSide}))];
  return{mo,cerca}}
const cierra=(raiz,esq,todas)=>{raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);for(const m of todas)m.bind(sk,new THREE.Matrix4())};

export function crearPoseidon(bajo){
  const C0=cuerpoAhogado(),Y=cuerpo('yrsa'),K0=C0.cuerpo,P=new Float32Array(K0.P);
  // hombros, espalda y brazos de quien nada desde antes que hubiera barcos
  for(let i=0;i<K0.n;i++){const w=K0.W[i],a=i*3,s=Math.sign(P[a])||1,y=P[a+1],br=suma(w,'brD','brI','anD','anI'),ma=suma(w,'maD','maI'),pi=suma(w,'muD','muI','piD','piI'),t=suma(w,'pecho','lomo','cad'),ca=w.cabeza||0;
    const kp=.16*suave((y-1.05)/.25)*t*(1-ca);P[a]*=1+kp;P[a+2]*=1+kp*1.25+.05*t;if(br+ma>.01){const q=1+.30*br*suave((1.50-y)/.1)+.10*ma,cx=s*X;P[a]=cx+(P[a]-cx)*q+s*.004;P[a+2]*=q}if(pi>.01){const q=1+.17*pi,cx=s*.105;P[a]=cx+(P[a]-cx)*q;P[a+2]*=q}
    if(y>1.44&&y<1.56&&ca+t>.5&&Math.abs(P[a])<.09){const q=1+.16*Math.exp(-(((y-1.49)/.04)**2));P[a]*=q;P[a+2]=.0+P[a+2]*q}}
  const K={...K0,P,N:normales(P,K0.tri),lis:{},vec:null},C={ojos:C0.ojos,cuerpo:K},oy=C.ojos[0][1],oz=C.ojos[0][2];
  const esq=esqueleto(DEFM()),raiz=new THREE.Group();raiz.add(esq.h.cad);const f=new Forja(esq.nombres),pon=(c,o,m)=>{const g=cascara(K,c,o);f.mete(g,{...m,h:g.h})};
  const ORO='#c79a4e',VER='#5f9a8c',TUN='#1d4650',CAP='#1f5a68';
  // túnica, coraza de escamas verdes y ribetes de oro
  pon((x,y,z,w)=>Math.min(y-.90,1.485-y+Math.max(0,Math.abs(x)-.07)*.5,Math.max(tor(w),bra(w)-.3)*.3+(bra(w)>.3?Math.min(0,y-1.28)*4:0)),{inf:(x,y,z)=>.011+.004*Math.sin(y*95+x*30),suave:4},{c:TUN,rug:.8,tx:'lana'});
  const esca=(x,y,z)=>y+.016*Math.abs(Math.sin(Math.atan2(x,z)*13+Math.floor((y-1.0)/.042)*1.57));
  pon((x,y,z,w)=>Math.min(y-1.0,1.435-y-Math.max(0,.09-Math.abs(x))*.45,(tor(w)-.30)*.5),{inf:(x,y,z)=>.024+.011*(1-dte(esca(x,y,z),1.0,.042)),min:.02,suave:26},{c:VER,met:.8,rug:.5,tx:'bronce',t:(x,y,z)=>{const d=dte(esca(x,y,z),1.0,.042);return d<.18?.40:.85+.4*d}});
  pon((x,y,z,w)=>{const b=y+Math.max(0,.09-Math.abs(x))*.45;return Math.min(b-1.418,1.444-b,(tor(w)-.30)*.5)},{inf:.040,min:.034,suave:26},{c:ORO,met:1,rug:.38});
  pon((x,y,z,w)=>Math.min(y-.968,1.040-y,tor(w)-.05),{inf:.048,min:.040,suave:26},{c:'#3a3128',rug:.6,tx:'cuero'});pon((x,y,z,w)=>Math.min(y-.985,1.022-y,tor(w)-.05),{inf:.056,min:.048,suave:26},{c:ORO,met:1,rug:.4});
  // hebilla: concha con perla
  f.mete(loft([[0,0,0,.060,.060],[0,.016,0,.052,.052],[0,.026,0,.02,.02]],26,t=>1+.10*Math.cos(t*11)),{m:M(0,1.003,.205,90*R),c:'#e0c79a',met:.9,rug:.35,h:'cad'});f.mete(bola(.017,12,10),{m:M(0,1.003,.236),c:'#dff3ee',rug:.12,h:'cad'});
  // faldón de tiras con placas y tela debajo
  const lad=h=>(x,y)=>{const a=suave((.97-y)/.2);return{cad:1-a*.8,[h]:a*.8}},fal=(a0,a1,c,y1,r,o,h)=>f.mete(placa([[0,y1,0,.292*r,.262*r],[0,y1+(.985-y1)*.33,0,.272*r,.242*r],[0,y1+(.985-y1)*.66,0,.248*r,.218*r],[0,.985,0,.215*r,.190*r]],a0*R,a1*R,.008,10,o.pl),{c,...o,h});
  for(const [a0,a1,h] of [[-32,32,'falF'],[148,212,'falA'],[34,90,'muI'],[-90,-34,'muD'],[92,146,'muI'],[-146,-92,'muD']]){const H=h[0]==='f'?h:lad(h);fal(a0,a1,TUN,.55,.965,{rug:.85,tx:'lana',pl:(t,i)=>1+Math.sin(t*21)*.03*(3-i),t:(x,y)=>y<.585&&y>.562?new THREE.Color(ORO):.9},H);
    const n=Math.round((a1-a0)/14);for(let k=0;k<n;k++){const a=a0+(k+.5)*(a1-a0)/n;fal(a-5.6,a+5.6,k%2?'#3f5f58':'#4c7067',.66,1.03,{rug:.7,tx:'cuero'},H);if(Math.abs(a)<108)f.mete(bola(.014,8,6),{m:M(Math.sin(a*R)*.296,.70,Math.cos(a*R)*.268),c:ORO,met:1,rug:.4,h:H})}}
  // piernas, botas y grebas
  pon((x,y,z,w)=>Math.min(1.0-y,y-.30,pier(w)),{inf:(x,y,z)=>.010+.004*Math.sin(y*70+Math.sin(x*40)*1.4+z*22),suave:3},{c:'#22383d',rug:.95,tx:'lana'});
  pon((x,y,z,w)=>Math.min(.44-y,y-.085,suma(w,'piD','piI','peD','peI','muD','muI')-.4),{inf:(x,y,z)=>.013+.012*(1-suave((y-.03)/.07)),min:-.05,suave:60},{c:'#3b332b',rug:.75,tx:'cuero',t:1?(x,y)=>y<.03?.45:1.3:0});
  for(const [s,pi,pe,an,br,ma] of [[-1,'piD','peD','anD','brD','maD'],[1,'piI','peI','anI','brI','maI']]){const x=s*.105,la=q=>q*s;
    f.mete(loft([[x,-.082,0,.022,.020,2.4],[x,-.070,.004,.036,.034,2.6],[x,-.03,.014,.043,.052,2.4],[x,.01,.020,.045,.060,2.3],[x,.05,.012,.047,.050,2.4],[x,.09,.0,.051,.036,2.6],[x,.13,-.008,.052,.028,2.7],[x,.165,-.012,.045,.024,2.7],[x,.19,-.014,.031,.019,2.5],[x,.203,-.016,.012,.010]].map(q=>[q[0]+(q[1]+.03)*.10*s,q[1],q[2]*-1,q[3]*1.12,q[4],q[5]]),24),{m:M(0,.046,0,90*R),c:'#3b332b',rug:.75,tx:'cuero',t:(a,q)=>q<.018?.4:1.3,h:pe});
    pon((a,q,z,w)=>Math.min(q-.13,.50+.035*Math.cos(Math.atan2(a-x,z)*2)-q,z+.012-Math.abs(a-x)*.35,suma(w,pi,pe,s<0?'muD':'muI')-.5),{inf:(a,q)=>.024+.006*Math.exp(-(((a-x)/.012)**2)),min:.018,suave:30},{c:VER,met:.85,rug:.48,tx:'bronce'});
    pon((a,q,z,w)=>Math.min(q-(.482+.035*Math.cos(Math.atan2(a-x,z)*2)),.504+.035*Math.cos(Math.atan2(a-x,z)*2)-q,z+.012-Math.abs(a-x)*.35,suma(w,pi,pe,s<0?'muD':'muI')-.5),{inf:.034,min:.028,suave:30},{c:ORO,met:1,rug:.4});
    pon((a,q,z,w)=>Math.min(q-.955,1.125-q,la(a)-.1,suma(w,an,ma,br)-.5),{inf:(a,q)=>.015+.004*Math.sin(q*140),min:.011,suave:8},{c:VER,met:.85,rug:.5,tx:'bronce'});for(const y of [.952,1.114])pon((a,q,z,w)=>Math.min(q-y,y+.014-q,la(a)-.1,suma(w,an,ma,br)-.5),{inf:.026,min:.021,suave:8},{c:ORO,met:1,rug:.4});
    // hombreras: una concha enorme a la izquierda, tres láminas de coral y bronce a la derecha
    if(s>0){for(let j=0;j<3;j++)pon((a,q,z,w)=>Math.min(la(a)-.140-(q>1.44?(q-1.44)*.9:0)-(j?0:.012),q-(1.375-j*.045),(1.52-j*.05)-q,suma(w,br,'pecho')-.45),{inf:(a,q,z)=>.050-j*.012+.012*Math.abs(Math.cos(Math.atan2(z,.06+1.47-q)*8))*(1-j*.2),min:.028,suave:16},{c:['#e6d3b4','#d9b99b','#c79a86'][j],rug:.35,met:.15,t:(a,q,z)=>.72+.4*Math.abs(Math.cos(Math.atan2(z,.06+1.47-q)*8))})}
    else{pon((a,q,z,w)=>Math.min(la(a)-.145-(q>1.44?(q-1.44)*.9:0),q-1.33,suma(w,br,'pecho')-.5),{inf:(a,q)=>.028+.014*(1-dte(q,1.33,.045)),min:.022,suave:16},{c:VER,met:.85,rug:.5,tx:'bronce'});
      for(let k=0;k<9;k++){const a=k*2.4,l=.05+.05*rn(k),d=[s*(.25+rn(k,2)*.4),1,Math.sin(a)*.7],L=Math.hypot(...d);f.mete(cono(.012,l,6),{m:hacia([s*(.205+rn(k,5)*.045),1.475-rn(k,5)*.04+l*.3,Math.sin(a)*.055],d),c:k%2?'#b8483a':'#c9604a',rug:.7,h:br})}}}
  // capa verde mar con la orilla blanca, como una ola que rompe en el suelo
  {const cw=(a,y)=>{const p=suave((y-1.12)/.12),b=suave((y-.84)/.12);return{capa1:p,capa2:(1-p)*b,capa3:(1-p)*(1-b)}},yc=.34,an=[];for(let k=0;k<=18;k++){const t=k/18;an.push([0,yc+t*(1.45-yc),-.03-(1-t)*.05,.315-t*.095,.255-t*.105])}
   f.mete(placa(an,112*R,248*R,.007,48,(t,i)=>1+(Math.sin(t*15+i*.06)*.08+Math.sin(t*27+1+i*.12)*.035)*(1-i/19)),{c:CAP,rug:.85,tx:'lana',h:cw,t:(x,y,z)=>{const e=yc+.05+.035*Math.sin(Math.atan2(x,-z)*14)+.02*Math.sin(Math.atan2(x,-z)*31);return y<e?new THREE.Color('#b9d3d2'):.6+.7*suave((y-yc)/.7)}});
   for(const s of [-1,1])f.mete(loft([[0,0,0,.040,.040],[0,.014,0,.034,.034],[0,.022,0,.012,.012]],20,t=>1+.12*Math.cos(t*9)),{m:M(s*.125,1.425,.105,75*R,0,-s*.3),c:ORO,met:1,rug:.35,h:'pecho'})}
  // corona: aro de bronce, puntas de coral y dos cuernos de caracol
  {const yc=oy+.060,zc=.042;const q=(g,m,o)=>f.mete(g,{m,h:'cabeza',...o});q(loft([[0,yc-.012,zc,.101,.118],[0,yc-.008,zc,.107,.124],[0,yc+.022,zc,.106,.123],[0,yc+.027,zc,.099,.116]],40),undefined,{c:ORO,met:1,rug:.35});
   for(let k=0;k<13;k++){const a=(-120+k*20)*R,c=1-Math.abs(k-6)/9,l=.055+.085*c,x=Math.sin(a)*.100,z=zc+Math.cos(a)*.117,d=[Math.sin(a)*.42,1,Math.cos(a)*.42],L=Math.hypot(...d);q(cil(.004,.012,l,7),hacia([x+d[0]/L*l*.5,yc+.02+d[1]/L*l*.5,z+d[2]/L*l*.5],d),{c:k%2?'#b8483a':'#cf6a50',rug:.65});for(let j=0;j<3;j++){const t=.35+j*.22,s=j%2?1:-1,e=[d[0]+Math.cos(a)*s*1.1,.9,d[2]-Math.sin(a)*s*1.1],m=l*(.42-.08*j),E=Math.hypot(...e);q(cil(.002,.0065,m,6),hacia([x+d[0]/L*l*t+e[0]/E*m*.45,yc+.02+d[1]/L*l*t+e[1]/E*m*.45,z+d[2]/L*l*t+e[2]/E*m*.45],e),{c:'#cf6a50',rug:.65})}}
   q(bola(.016,14,10),M(0,yc+.008,zc+.122),{c:'#7ff0e0',luz:1.1,rug:.15})}
  // barba y melena de espuma: mechones largos y ondulados
  const cb=(x,y)=>{const a=suave((1.555-y)/.05),b=suave((1.47-y)/.07);return{cabeza:1-a,ba1:a*(1-b),ba2:a*b}},cp=(x,y)=>{const a=suave((1.66-y)/.07),b=suave((1.50-y)/.09),c=suave((1.36-y)/.09);return{cabeza:1-a,tr1:a*(1-b),tr2:a*b*(1-c),tr3:a*b*c}};
  const BL=['#c4d3cf','#a9bdb9','#dbe6e2','#8fa8a4'],sup=(x,y)=>{let b=null,q=9;for(let i=0;i<P.length;i+=3){if(P[i+2]<.03||P[i+1]<1.47||P[i+1]>1.68)continue;const e=Math.hypot(P[i]-x,P[i+1]-y)-P[i+2]*.02;if(e<q){q=e;b=[P[i],P[i+1],P[i+2]]}}return b};
  const mechon=(p,l,dx,dz,r,h,c,on=1)=>{const n=7,an=[];for(let k=0;k<=n;k++){const t=1-k/n,q=Math.sin(t*9+p[0]*60)*.010*on*t;an.push([p[0]+dx*t+q,p[1]-l*t,p[2]+dz*Math.sin(Math.min(1,t*1.3)*1.57)+Math.cos(t*8+p[0]*40)*.006*on*t,r*(.25+1.1*Math.sin(Math.min(1,(1-t)*1.1+.06)*1.9)),r*.62*(.25+1.1*Math.sin(Math.min(1,(1-t)*1.1+.06)*1.9))])}f.mete(loft(an,6),{c,rug:.5,tx:'madera',te:.5,h})};
  const yb=oy-.083;for(let k=0;k<(bajo?60:104);k++){const u=-1+2*((k*.618)%1),x=u*.066,fi=k%4,y=yb-.018+.052*Math.abs(u)**1.6-fi*.012,p=sup(x,y);if(!p)continue;mechon([p[0],p[1]+.006,p[2]-.004],(.17+.10*rn(k))*(1-.55*Math.abs(u)),-p[0]*.25+(rn(k,2)-.5)*.04,.030-.02*Math.abs(u),.0082,cb,BL[k%4])}
  for(const s of [-1,1])for(let k=0;k<7;k++){const p=sup(s*(.006+k*.0045),yb+.021-k*.0016);if(p)mechon([p[0],p[1],p[2]+.001],.060+k*.011,s*(.026+k*.006),.006,.0048,cb,BL[k%3],.4)}
  for(let k=0;k<(bajo?44:76);k++){const a=(62+236*((k*.618)%1))*R,l=.26+.16*rn(k,4),r0=.96+.06*(k%2);mechon([Math.sin(a)*.086*r0,oy+.052+.02*rn(k,6),.040+Math.cos(a)*.100*r0],l,Math.sin(a)*.045+(rn(k,7)-.5)*.02,Math.cos(a)*.030-.018,.0112,cp,BL[(k*3)%4])}
  {const g=cascara(K,(x,y,z,w)=>Math.min(Math.max(y-(oy+.052),(.030-z)*.8),y-(oy-.06)),{inf:(x,y,z)=>.013+.004*Math.sin(Math.atan2(x,z-.04)*30),suave:10});f.mete(g,{c:'#a9bdb9',rug:.6,tx:'madera',te:.5,h:g.h})}
  const mat=material({esc:4.2,borde:'#d6fbff',fb:.24,refl:1.0}),L=mat.defines&&mat.defines.LIGERO,ropa=vestir(raiz,esq,f.geo(),mat),W=K.W;
  const mp=matPiel(L,0,'vec3(.40,.47,.45)','vec4(.74,.96,1.02,.62)');
  const todas=[ropa,vestir(raiz,esq,conCara(conUV(K,esq.nombres,i=>{const y=P[i*3+1],w=W[i];return y>1.40&&suma(w,'cabeza','pecho')>.5||suma(w,'brD','brI','anD','anI','maD','maI')>.45&&y<1.34}),'cuerpo',K),mp)];
  const {mo,cerca}=cara(raiz,esq,C,Y,todas,{iris:'#7ffff0',ceja:'#c9d6d2',pest:'#6d7d7a',claras:5});
  const corto=(g,a,b)=>{const m=vestir(raiz,esq,pelaje(K,esq.nombres,g,{capas:L?6:9,suave:10,...a}),matPelaje(...b));m.castShadow=false;todas.push(m)};
  corto((x,y,z,w)=>Math.min(yb+.022-y+Math.abs(x)*.62,y-1.49,z-.030+Math.max(0,Math.abs(x)-.05)*.2,Math.hypot(x/1.7,y-yb)-.0125,suma(w,'cabeza')-.4),{largo:.016,inf:.003,cae:1.1},['#93a6a2','#e6efec',260]);
  cierra(raiz,esq,todas);const arma=new THREE.Mesh(geoTridente(),mat);arma.castShadow=true;arma.frustumCulled=false;return{geos:[ropa.geometry,todas[1].geometry],raiz,h:esq.h,mat,mp,mo,arma,cerca,cara:[todas[1],...cerca]}}

// el tridente se toma en el centro; las puntas van hacia +Y y el plano de los dientes es X
function geoTridente(){const f=new Forja(),BR='#7fae9f',ORO='#c79a4e';f.mete(cil(.019,.022,1.95,14),{m:M(0,.05,0),c:'#3f5a55',met:.7,rug:.5,tx:'bronce'});for(let k=0;k<30;k++){const a=k*.55,y=-.78+k*.042;if(Math.abs(y)<.16)continue;f.mete(bola(.010,7,5),{m:M(Math.cos(a)*.021,y,Math.sin(a)*.021),c:ORO,met:1,rug:.4})}
  for(let k=0;k<14;k++)f.mete(aro(.021,.0052,14,6),{m:M(0,-.12+k*.018,0,90*R),c:'#2c4a50',rug:.8,tx:'cuero'});f.mete(cono(.030,.17,8),{m:M(0,-1.0,0,Math.PI),c:BR,met:1,rug:.4});f.mete(bola(.034,14,10),{m:M(0,-.90,0),c:ORO,met:1,rug:.4});
  f.mete(loft([[0,.98,0,.024,.024],[0,1.03,0,.046,.040],[0,1.08,0,.034,.030],[0,1.13,0,.030,.026]],16,t=>1+.08*Math.cos(t*8)),{c:ORO,met:1,rug:.38});
  const punta=(x,y,l)=>{const p=new THREE.Shape();p.moveTo(-.012,0);p.lineTo(.012,0);p.lineTo(.011,l*.62);p.lineTo(.034,l*.60);p.lineTo(0,l);p.lineTo(-.034,l*.60);p.lineTo(-.011,l*.62);p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:.010,bevelEnabled:true,bevelSize:.006,bevelThickness:.009,bevelSegments:1});g.translate(x,y,-.005);f.mete(g,{c:'#b9dcd2',met:.95,rug:.28,tx:'bronce',f:1});f.mete(caja(.006,l*.5,.030),{m:M(x,y+l*.30,0),c:'#7ffff0',luz:.75})};
  punta(0,1.12,.50);for(const s of [-1,1]){let p=[0,1.09,0];const n=8;for(let k=1;k<=n;k++){const t=k/n,c=[s*.165*Math.sin(t*1.57),1.09+.115*(1-Math.cos(t*1.57)),0],d=[c[0]-p[0],c[1]-p[1],0],L=Math.hypot(...d);f.mete(cil(.017,.019,L*1.25,8),{m:hacia([(p[0]+c[0])/2,(p[1]+c[1])/2,0],d),c:BR,met:1,rug:.4,tx:'bronce'});p=c}punta(s*.165,1.20,.36);
    for(let k=0;k<3;k++)f.mete(cono(.009,.05+k*.012,6),{m:hacia([s*(.05+k*.045),1.075+k*.03,(k%2?1:-1)*.018],[s*.5,-.6,k%2?1:-1]),c:'#b8483a',rug:.7})}
  return f.geo()}

export function crearRan(bajo){
  const Y=cuerpo('yrsa'),K=Y.cuerpo,P=K.P,W=K.W,C=Y,oy=Y.ojos[0][1];
  const D=DEFM();for(let k=1;k<=3;k++){D['ho'+k]=[k>1?'ho'+(k-1):'cabeza',.0,1.64-(k-1)*.17,-.05]}const esq=esqueleto(D),raiz=new THREE.Group();raiz.add(esq.h.cad);
  const f=new Forja(esq.nombres),pon=(c,o,m)=>{const g=cascara(K,c,o);f.mete(g,{...m,h:g.h})},TE='#16333a',ORO='#c9a052',CU='#7d7a5e';
  // vestido de agua oscura, cerrado hasta el cuello y con mangas largas
  pon((x,y,z,w)=>Math.min(y-.80,1.515-y+Math.max(0,Math.abs(x)-.07)*.5,Math.max(tor(w),bra(w)-.3)*.3+(bra(w)>.3?Math.min(0,y-.985)*4:0)),{inf:(x,y,z)=>.014+.006*Math.sin(y*46+Math.sin(x*26)*1.6+z*12)+.010*suave((1.10-y)/.2)*(Math.abs(x)>.14?1:0),suave:5},{c:TE,rug:.42,tx:'lana',t:(x,y)=>.6+.7*suave((y-.95)/.5)});
  // falda que se abre y se hunde en el agua
  f.mete(placa([[0,.35,0,.62,.55],[0,.55,0,.46,.42],[0,.75,0,.33,.29],[0,.90,0,.235,.205],[0,1.02,0,.180,.155]],-180*R,179.9*R,.01,64,(t,i)=>1+(Math.sin(t*13+i*.3)*.07+Math.sin(t*29)*.03)*(4-i)/4),{c:TE,rug:.4,tx:'lana',h:'cad'});
  // red sobre el pecho y los hombros: cuerdas cruzadas con nudos, pegadas al cuerpo
  const cu=(a,y,e)=>{const S=Math.sin(a),Z=Math.cos(a);let q=0,b=.12;for(let i=0;i<P.length;i+=3){if(Math.abs(P[i+1]-y)>.018||suma(W[i/3],'brD','brI','anD','anI','maD','maI')>.45)continue;const r=Math.hypot(P[i],P[i+2]),c=(P[i]*S+P[i+2]*Z)/(r||1);if(c>.965&&c>q-.02){if(c>q)q=c;b=Math.max(b*.2,r)}}return[S*(b+e),y,Z*(b+e)]};
  {const N=14,F=10,pt=[];for(let j=0;j<=F;j++){pt.push([]);for(let i=0;i<N;i++){const a=(i+(j%2)*.5)/N*Math.PI*2;pt[j].push(cu(a,1.02+j*.040,.030))}}
   const cuerda=(a,b)=>{const d=b.map((q,i)=>q-a[i]),L=Math.hypot(...d);if(L>.16)return;f.mete(cil(.0036,.0036,L*1.06,5),{m:hacia(a.map((q,i)=>(q+b[i])/2),d),c:CU,rug:.9,tx:'cuero',h:torso})};
   for(let j=0;j<F;j++)for(let i=0;i<N;i++){const a=pt[j][i],o=j%2;cuerda(a,pt[j+1][(i+o)%N]);cuerda(a,pt[j+1][(i+o+N-1)%N]);f.mete(bola(.0075,6,5),{m:M(...a),c:CU,rug:.9,h:torso});if((i*3+j*5)%11===0)f.mete(bola(.011,8,6),{m:M(a[0]*1.06,a[1],a[2]*1.06),c:ORO,met:1,rug:.35,h:torso})}}
  // cinturón de anillos: el oro que los marineros llevaban para pagarle
  for(let k=0;k<26;k++){const a=k/26*6.283;f.mete(aro(.020,.0052,14,6),{m:M(Math.sin(a)*.196,.985+(k%2)*.012,Math.cos(a)*.172,k%2?.5:0,a+(k%2?.6:-.3)),c:k%3?ORO:'#d9c48a',met:1,rug:.3,h:'cad'})}
  for(const [s,an,ma,br] of [[-1,'anD','maD','brD'],[1,'anI','maI','brI']]){for(let k=0;k<5;k++)pon((x,y,z,w)=>Math.min(y-(.958+k*.026),.968+k*.026-y,x*s-.1,suma(w,an,ma)-.5),{inf:.022,min:.020,suave:8},{c:k%2?ORO:'#d9c48a',met:1,rug:.3});
    for(let j=0;j<3;j++)pon((x,y,z,w)=>Math.min(x*s-.150-(y>1.44?(y-1.44)*.9:0),y-(1.36-j*.04),suma(w,br,'pecho')-.5),{inf:(x,y,z)=>.034-j*.008+.010*Math.sin(Math.atan2(z,.1)*20+j),min:.018,suave:12},{c:['#2b4a34','#34563a','#233d30'][j],rug:.35,tx:'cuero'})}
  // cuello alto de placas de nácar
  pon((x,y,z,w)=>Math.min(y-1.462,1.520+Math.max(0,.05-z)*.25-y,suma(w,'cabeza','pecho')-.4),{inf:(x,y,z)=>.016+.005*Math.abs(Math.cos(Math.atan2(x,z)*9)),min:.012,suave:10},{c:'#b9cfc8',met:.35,rug:.3,t:(x,y,z)=>.6+.5*Math.abs(Math.cos(Math.atan2(x,z)*9))});
  // costillas de ballena abiertas detrás de la cabeza
  for(let k=0;k<11;k++){const u=(k-5)/5,a=u*1.38,l=.62-.16*Math.abs(u);let p=[Math.sin(a)*.05,1.40,-.13];const n=9;for(let j=1;j<=n;j++){const t=j/n,c=[Math.sin(a)*(.05+l*t),1.40+Math.cos(a)*l*t*1.0+.02,-.13-.16*Math.sin(t*2.2)+.10*t*t],d=c.map((q,i)=>q-p[i]),L=Math.hypot(...d),r=.0165*(1-t*.78);f.mete(cil(r*.92,r,L*1.12,7),{m:hacia(c.map((q,i)=>(q+p[i])/2),d,[1,1,.7]),c:'#cfc7ad',rug:.6,h:'pecho'});p=c}}
  f.mete(aro(.30,.006,40,5,2.9),{m:M(0,1.42,-.265,0,0,.12),c:CU,rug:.9,h:'pecho'});f.mete(aro(.43,.006,48,5,2.9),{m:M(0,1.42,-.258,0,0,.12),c:CU,rug:.9,h:'pecho'});
  // melena que flota como si siguiera bajo el agua
  const cp=(x,y)=>{const a=suave((1.66-y)/.07),b=suave((1.49-y)/.10),c=suave((1.32-y)/.10);return{cabeza:1-a,ho1:a*(1-b),ho2:a*b*(1-c),ho3:a*b*c}};
  for(let k=0;k<(bajo?40:64);k++){const a=(64+232*((k*.618)%1))*R,l=.42+.36*rn(k,4),x=Math.sin(a)*.080,z=.028+Math.cos(a)*.092,n=9,an=[],r=.012+.006*rn(k,8);for(let q=0;q<=n;q++){const t=1-q/n,o=Math.sin(t*7+k)*.022*t;an.push([x+Math.sin(a)*.16*t*t+o,oy+.060-l*t,z+(Math.cos(a)*.10-.06)*t+Math.cos(t*6+k*2)*.016*t,r*(.12+Math.sin(Math.min(1,(1-t)*1.05+.04)*2.2)),r*.55*(.12+Math.sin(Math.min(1,(1-t)*1.05+.04)*2.2))])}f.mete(loft(an,6),{c:['#1a2f2b','#0f2322','#27443a','#142a2c'][k%4],rug:.35,tx:'madera',te:.5,h:cp})}
  {const g=cascara(K,(x,y,z,w)=>Math.min(Math.max(y-(oy+.058)-Math.max(0,Math.abs(x)-.03)*-.4,(.018-z)*.8),y-(oy-.09)),{inf:(x,y,z)=>.014+.004*Math.sin(Math.atan2(x,z-.03)*32),suave:10});f.mete(g,{c:'#162b29',rug:.35,tx:'madera',te:.5,h:g.h})}
  // diadema de anzuelos de oro
  for(let k=0;k<9;k++){const a=(-72+k*18)*R,x=Math.sin(a)*.094,z=.030+Math.cos(a)*.106,l=.05+.035*(1-Math.abs(k-4)/5);f.mete(cil(.0022,.0042,l,6),{m:hacia([x,oy+.066+l/2,z],[Math.sin(a)*.3,1,Math.cos(a)*.3]),c:ORO,met:1,rug:.3,h:'cabeza'});f.mete(aro(.012,.0028,12,5,3.6),{m:M(x*1.05+Math.sin(a)*l*.3,oy+.066+l,z*1.02+Math.cos(a)*l*.3,0,a+90*R,2.6),c:ORO,met:1,rug:.3,h:'cabeza'})}
  f.mete(placa([[0,oy+.054,.030,.093,.105],[0,oy+.070,.030,.092,.104]],-90*R,90*R,.004,26),{c:ORO,met:1,rug:.3,h:'cabeza'});
  const mat=material({esc:9,borde:'#a8fff0',fb:.42,refl:1.1}),L=mat.defines&&mat.defines.LIGERO,ropa=vestir(raiz,esq,f.geo(),mat);
  const mp=matPiel(L,0,'vec3(.04,.09,.085)','vec4(.66,.98,.94,.78)');
  const todas=[ropa,vestir(raiz,esq,conCara(conUV(K,esq.nombres,i=>{const y=P[i*3+1],w=W[i];return y>1.44&&suma(w,'cabeza','pecho')>.5||suma(w,'anD','anI','maD','maI')>.45&&y<1.02}),'cuerpo',K),mp)];
  const {mo,cerca}=cara(raiz,esq,C,Y,todas,{iris:'#8dffe6',ceja:'#10211f',pest:'#0b1514'});cierra(raiz,esq,todas);for(const m of todas)m.frustumCulled=false;
  const arma=new THREE.Group();return{raiz,h:esq.h,mat,mp,mo,arma,cerca,cara:[todas[1],...cerca]}}
