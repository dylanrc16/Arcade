// Modelos: Yrsa y Talos sobre cuerpos humanos de verdad, con ropa y armadura cortadas a su medida; el ancla Rompeolas.
import * as THREE from 'three';
import {Forja,loft,placa,caja,bola,cono,cil,aro,roca,M,hacia,azar,entre,material} from './forma.js';
import {esqueleto,vestir,suave,lim} from './huesos.js';
import {cuerpo,cascara,conUV,matPiel,matPelo,matOjos,pelaje,matPelaje,conCara,dientes,hueco,cuerpoAhogado} from './cuerpo.js';
const R=Math.PI/180;
const CUERO='#5a3826',CUERO2='#7a4f33',CUERO3='#2e1d15',TELA='#34424e',LANA='#2b2e35',ROJO='#7e241d',ROJO2='#5f1a15',HIERRO='#92979b',ORO='#cf9a3c';
const MAD=new THREE.Color('#6b4a2e'),ESR=new THREE.Color('#8f1f1a'),ESB=new THREE.Color('#c4b795');
const ORT=new THREE.Color('#b98a3a'),DOR=new THREE.Color('#a9762c'),HIE=new THREE.Color('#92979b');
const suma=(w,...n)=>{let s=0;for(const k of n)s+=w[k]||0;return s};
export function crearYrsa(){
  const C=cuerpo('yrsa'),K=C.cuerpo,X=.192;
  const esq=esqueleto({
    cad:[null,0,.98,0],lomo:['cad',0,1.10,0],pecho:['lomo',0,1.28,0],cabeza:['pecho',0,1.53,.0],
    brD:['pecho',-X,1.43,0],anD:['brD',-X,1.15,0],maD:['anD',-X,.925,0],
    brI:['pecho',X,1.43,0],anI:['brI',X,1.15,0],maI:['anI',X,.925,0],
    muD:['cad',-.105,.93,0],piD:['muD',-.105,.51,0],peD:['piD',-.105,.09,0],
    muI:['cad',.105,.93,0],piI:['muI',.105,.51,0],peI:['piI',.105,.09,0],
    capa1:['pecho',0,1.43,-.15],capa2:['capa1',0,1.17,-.19],capa3:['capa2',0,.90,-.21],
    tr1:['cabeza',0,1.58,-.12],tr2:['tr1',0,1.42,-.215],tr3:['tr2',0,1.28,-.225],
    falF:['cad',0,.99,.10],falA:['cad',0,.99,-.10]});
  const f=new Forja(esq.nombres),pon=(c,o,m)=>{const g=cascara(K,c,o);f.mete(g,{...m,h:g.h});return g};
  const torso=(x,y)=>{const a=suave((y-1.0)/.14),b=suave((y-1.16)/.14);return{cad:1-a,lomo:a*(1-b),pecho:a*b}};
  const tor=w=>suma(w,'cad','lomo','pecho','muD','muI')-.5,bra=w=>suma(w,'brD','brI','anD','anI'),pier=w=>suma(w,'cad','muD','muI','piD','piI','peD','peI')-.4;
  const diente=(y,y0,h)=>{const t=((y-y0)/h)%1;return t<0?t+1:t};
  // túnica de lana con mangas cortas
  pon((x,y,z,w)=>Math.min(y-.90,1.492-y+Math.max(0,Math.abs(x)-.07)*.5,Math.max(tor(w),(bra(w)-.3)*(y>1.255?1:-1)+(y-1.255)*0)*.3+(bra(w)>.3?Math.min(0,(y-1.255))*4:0)),{inf:(x,y,z)=>.011+.004*Math.sin(y*95+x*30)*(y>1.2&&Math.abs(x)>.14?1:.4),suave:4},{c:TELA,rug:.95,tx:'lana'});
  // coraza de cuero en láminas que se montan
  const lam=(x,y,z)=>.024+.011*(1-diente(y,1.03,.072));
  pon((x,y,z,w)=>Math.min(y-1.0,1.455-y-Math.max(0,Math.abs(x)-.10)*.8,(tor(w)-.30)*.5),{inf:lam,min:.021,suave:40},{c:CUERO,rug:.72,tx:'cuero',t:(x,y)=>{const d=diente(y,1.03,.072);return d<.10?.55:d>.9?1.25:1}});
  // remaches
  const sup=(ang,y,ex=0)=>{ // punto sobre la coraza en esa dirección
    let m=null,b=-1;const L=cascaraY;for(let i=0;i<L.length;i+=3){if(Math.abs(L[i+1]-y)>.013)continue;const a=Math.atan2(L[i],L[i+2]);let d=Math.abs(Math.atan2(Math.sin(a-ang),Math.cos(a-ang)));if(d>.075)continue;const r=Math.hypot(L[i],L[i+2]);if(r>b){b=r;m=[L[i],L[i+1],L[i+2]]}}
    return m&&[Math.sin(ang)*(b+ex),y,Math.cos(ang)*(b+ex)]};
  const cascaraY=cascara(K,(x,y,z,w)=>Math.min(y-1.0,1.45-y,(tor(w)-.30)*.5),{inf:lam,min:.021,suave:40,canto:0}).listo.attributes.position.array;
  for(let k=0;k<5;k++)for(let j=0;j<14;j++){const a=(j+.5)/14*Math.PI*2-Math.PI,y=1.045+k*.072;if(y>1.36||Math.abs(Math.sin(a))>.93&&y>1.25)continue;const p=sup(a,y,.001);if(p)f.mete(bola(.0062,8,6),{m:M(...p),c:ORO,met:1,rug:.4,h:torso})}
  // correa cruzada con hebilla
  {const pts=[];for(let k=0;k<=26;k++){const t=k/26,a=-1.05+t*2.0,y=1.40-t*.36;const p=sup(a,y,.006)||null;if(p)pts.push(p)}
   for(let k=0;k<pts.length-1;k++){const a=pts[k],b=pts[k+1],d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],an=Math.atan2(m[0],m[2]);
     const Z=new THREE.Vector3(Math.sin(an),0,Math.cos(an)),Y=new THREE.Vector3(...d).normalize(),Q=new THREE.Vector3().crossVectors(Y,Z).normalize();Z.crossVectors(Q,Y);const mm=new THREE.Matrix4().makeBasis(Q,Y,Z).setPosition(...m);
     f.mete(caja(.036,l*1.25,.007),{m:mm,c:CUERO3,rug:.6,tx:'cuero',h:torso});if(k===9){f.mete(aro(.024,.0045,18,6),{m:mm.clone().multiply(M(0,0,.006)),c:ORO,met:1,rug:.35,h:torso});f.mete(caja(.004,.045,.004),{m:mm.clone().multiply(M(0,0,.008)),c:ORO,met:1,rug:.35,h:torso})}}}
  // cinturón
  pon((x,y,z,w)=>Math.min(y-.975,1.032-y,tor(w)-.05),{inf:.043,min:.036,suave:26},{c:CUERO3,rug:.55,tx:'cuero'});
  const hz=.192;
  f.mete(cil(.046,.05,.016,28),{m:M(0,1.003,hz-.012,90*R),c:ORO,met:1,rug:.42,h:'cad'});f.mete(aro(.046,.005,28,6),{m:M(0,1.003,hz-.004),c:ORO,met:1,rug:.35,h:'cad'});
  for(let k=0;k<3;k++)f.mete(aro(.021,.0038,16,5,Math.PI*1.35),{m:M(Math.sin(k*2.094)*.016,1.003+Math.cos(k*2.094)*.016,hz-.001,0,0,-k*2.094),c:'#8a5f1d',met:1,rug:.4,h:'cad'});
  for(const [x,z,ry] of [[-.212,.04,-78],[.20,-.075,112]]){const g=new THREE.SphereGeometry(1,14,10);f.mete(g,{m:M(x,.955,z,0,ry*R,0,.042,.05,.028),c:CUERO2,h:'cad',rug:.8,tx:'cuero'});f.mete(caja(.07,.03,.052),{m:M(x,.982,z,0,ry*R),c:CUERO,h:'cad',rug:.75,tx:'cuero'});f.mete(bola(.007,8,6),{m:M(x+Math.sin(ry*R)*.029,.972,z+Math.cos(ry*R)*.029),c:ORO,met:1,rug:.4,h:'cad'})}
  // faldones: tela al frente y atrás, cuero a los lados
  const faldon=(a0,a1,c,y1,o,h)=>f.mete(placa([[0,y1,0,.262,.232],[0,y1+(.985-y1)*.33,0,.247,.215],[0,y1+(.985-y1)*.66,0,.226,.194],[0,.985,0,.198,.168]],a0*R,a1*R,.007,14,o.pl),{c,rug:.85,...o,h});
  const lad=h=>(x,y)=>{const a=suave((.97-y)/.2);return{cad:1-a*.8,[h]:a*.8}},on=(t,i)=>1+Math.sin(t*21)*.022*(3-i);
  faldon(-25,25,ROJO,.54,{tx:'lana',pl:on},'falF');faldon(155,205,ROJO2,.54,{tx:'lana',pl:on},'falA');
  for(const [a,b,c] of [[27,62,CUERO],[64,108,CUERO2],[110,153,CUERO]])for(const s of [1,-1]){const h=lad(s>0?'muI':'muD');faldon(s>0?a:-b,s>0?b:-a,c,.66,{tx:'cuero',rug:.75},h);
    for(let k=0;k<4;k++){const g=(a+(b-a)*(k+.5)/4)*s*R;f.mete(bola(.0065,7,5),{m:M(Math.sin(g)*.262,.682,Math.cos(g)*.232),c:ORO,met:1,rug:.4,h})}}
  for(const [y,g] of [[.545,.022],[.60,.008]])f.mete(placa([[0,y,0,.2655,.2355],[0,y+g,0,.264,.234]],-25*R,25*R,.01,14,(t)=>1+Math.sin(t*21)*.066),{c:ORO,rug:.55,met:.8,h:'falF'});
  // pantalón de lana con arrugas
  const arr=(x,y,z)=>.010+.005*Math.sin(y*70+Math.sin(x*40)*1.4+z*22)*suave((.72-Math.abs(y-.62))/.5);
  pon((x,y,z,w)=>Math.min(1.0-y,y-.30,pier(w)),{inf:arr,suave:3},{c:LANA,rug:.95,tx:'lana'});
  // botas: caña y pie alisado para que no se marquen los dedos
  pon((x,y,z,w)=>Math.min(.415-y,y-.085,suma(w,'piD','piI','peD','peI')-.4),{inf:(x,y,z)=>.013+.012*(1-suave((y-.03)/.07))+.004*Math.sin(y*85)*suave((y-.12)/.1)*(1-suave((y-.34)/.05)),min:-.05,suave:60},{c:CUERO3,rug:.7,tx:'cuero',t:(x,y)=>y<.03?.45:1.5});
  for(const [s,pi,pe,mu,an,br,ma] of [[-1,'piD','peD','muD','anD','brD','maD'],[1,'piI','peI','muI','anI','brI','maI']]){const x=s*.105,lado=v=>v*s;
    f.mete(loft([[x,-.082,0,.022,.020,2.4],[x,-.070,.004,.036,.034,2.6],[x,-.03,.014,.043,.052,2.4],[x,.01,.020,.045,.060,2.3],[x,.05,.012,.047,.050,2.4],[x,.09,.0,.051,.036,2.6],[x,.13,-.008,.052,.028,2.7],[x,.165,-.012,.045,.024,2.7],[x,.19,-.014,.031,.019,2.5],[x,.203,-.016,.012,.010]].map(q=>[q[0]+(q[1]+.03)*.10*s,q[1],q[2]*-1,q[3],q[4],q[5]]),28),{m:M(0,.046,0,90*R),c:CUERO3,rug:.7,tx:'cuero',t:(X,Y)=>Y<.018?.4:1.5,h:pe});
    // correas de la bota
    for(const y of [.14,.215])pon((X,Y,z,w)=>Math.min(Y-y,y+.022-Y,(suma(w,pi,pe)-.5)),{inf:.026,min:.012,suave:60},{c:CUERO2,rug:.6,tx:'cuero'});
    // greba de hierro al frente, con filete de oro
    const gre=(X,Y,z,w,m=0)=>Math.min(Y-.12-m,.47-m-Y,(z+.006-m)*1.0,suma(w,pi,mu)-.4,lado(X)-.0);
    pon((X,Y,z,w)=>gre(X,Y,z,w),{inf:(X,Y,z)=>.021+.012*Math.exp(-(((X-x)/.012)**2)),min:.015,suave:12},{c:HIERRO,met:.95,rug:.62,tx:'hierro',t:(X,Y,z)=>Y<.134||Y>.456||z<.008?DOR:HIE});
    // rodillera
    pon((X,Y,z,w)=>Math.min(.052-Math.hypot((X-x)*.9,Y-.505),z-.01,lado(X)),{inf:(X,Y,z)=>.034+.014*(1-Math.hypot(X-x,Y-.505)/.052),min:.026,suave:10},{c:HIERRO,met:.95,rug:.6,tx:'hierro'});
    // brazal de cuero con aros de metal
    pon((X,Y,z,w)=>Math.min(Y-.945,1.115-Y,lado(X)-.1,suma(w,an,ma,br)-.5),{inf:.009,min:.006,suave:6},{c:CUERO,rug:.7,tx:'cuero'});
    for(const [y,g] of [[.950,.014],[1.016,.009],[1.094,.016]])pon((X,Y,z,w)=>Math.min(Y-y,y+g-Y,lado(X)-.1,suma(w,an,ma,br)-.5),{inf:.018,min:.015,suave:6},{c:s<0?ORO:HIERRO,met:1,rug:.5});
    // guante sin dedos
    pon((X,Y,z,w)=>Math.min(.958-Y,Y-.862,lado(X)-.1,suma(w,ma,an)-.5),{inf:.0045,min:.003,suave:1},{c:CUERO3,rug:.75,tx:'cuero'});
  }
  // hombrera derecha: cuatro láminas de hierro sobre cuero
  const hom=(x,y,z,w)=>Math.min(-x-.128-(y>1.44?(y-1.44)*.9:0),y-1.315,(suma(w,'brD','pecho')-.5));
  pon((x,y,z,w)=>hom(x,y,z,w)+.012,{inf:.022,min:.016,suave:12},{c:CUERO,rug:.7,tx:'cuero'});
  for(let k=0;k<4;k++){const y0=1.322+k*.036;pon((x,y,z,w)=>Math.min(hom(x,y,z,w),y-y0+Math.abs(z)*.18,y0+.052-y-Math.abs(z)*.18+(k===3?.1:0)),{inf:(x,y,z)=>.040-k*.0015+.010*(1-lim((y-y0+Math.abs(z)*.18)/.05,0,1)),min:.03,suave:14},{c:k%2?HIERRO:'#6d7880',met:.95,rug:.6,tx:'hierro'});
    for(const z of [-.045,0,.045])f.mete(bola(.0058,8,6),{m:M(-.192-.088+Math.abs(z)*.5+k*.006,y0+.016-Math.abs(z)*.18,z),c:ORO,met:1,rug:.4,h:'brD'})}
  // capa de lana
  const cw=(X,y)=>{const a=suave((y-1.12)/.12),b=suave((y-.84)/.12);return{capa1:a,capa2:(1-a)*b,capa3:(1-a)*(1-b)}};
  const an=[];for(const t of [0,.0125,.0225,.0325,.052,.0735,.11,.16,.22,.28,.34,.41,.48,.55,.62,.69,.76,.83,.89,.95,1]){an.push([0,.64+t*.81,-.03-(1-t)*.05,.285-t*.105,.235-t*.10])}
  const pl=(t,i)=>1+(Math.sin(t*15+i*.05)*.075+Math.sin(t*27+1+i*.11)*.03)*(1-i/21);
  f.mete(placa(an,116*R,244*R,.006,56,pl),{c:ROJO,rug:.95,tx:'lana',h:cw,t:(x,y)=>y>.672&&y<.70?ORT:y<.664&&y>.655?ORT:.62+.45*suave((y-.66)/.45)});
  // broches que sujetan la capa
  for(const s of [-1,1]){f.mete(cil(.021,.024,.012,18),{m:hacia([s*.108,1.418,.098],[s*.35,.35,1]),c:ORO,met:1,rug:.4,h:'pecho'});f.mete(bola(.009,10,8),{m:M(s*.111,1.421,.107),c:'#0c5f63',rug:.2,h:'pecho'})}
  // anillas de la trenza
  for(const [y,z,r] of [[1.455,-.215,.034],[1.30,-.228,.029]])f.mete(cil(r,r,.018,18),{m:M(.004,y,z),c:ORO,met:1,rug:.42,h:y>1.4?'tr2':'tr3'});
  // escudo pequeño en el antebrazo izquierdo (cara hacia +X)
  const esc=M(.272,1.02,0,0,0,-90*R);
  const E=(g,o)=>f.mete(g,{...o,m:esc.clone().multiply(o.m||M()),h:'anI'});
  E(loft([[0,-.012,0,.235,.235],[0,.006,0,.235,.235],[0,.016,0,.20,.20],[0,.030,0,.13,.13],[0,.036,0,.05,.05]],48),{rug:.8,tx:'madera',te:.7,t:(x,y,z)=>{const a=Math.floor((Math.atan2(z,y-1.02)+Math.PI)/(Math.PI/4)+.02),v=Math.abs(((z+.3)/.047)%1-.5)>.47?.25:1;return (x<.271?MAD:a%2?ESR:ESB).clone().multiplyScalar(v)}});
  E(aro(.232,.013,48,8),{m:M(0,0,0,90*R),c:HIERRO,met:1,rug:.6,tx:'hierro'});
  for(let k=0;k<16;k++){const a=k*22.5*R;E(bola(.0085,8,6),{m:M(Math.sin(a)*.232,.013,Math.cos(a)*.232),c:ORO,met:1,rug:.4})}
  E(bola(.062,24,14),{m:M(0,.032,0,0,0,0,1,.7,1),c:HIERRO,met:1,rug:.5,tx:'hierro'});E(aro(.066,.009,28,6),{m:M(0,.034,0,90*R),c:ORO,met:1,rug:.45});
  for(let k=0;k<4;k++)E(caja(.022,.007,.16),{m:M(Math.sin(k*90*R)*.145,.026,Math.cos(k*90*R)*.145,0,k*90*R).multiply(M(0,0,0,.09)),c:HIERRO,met:1,rug:.6,tx:'hierro'});

  const raiz=new THREE.Group();raiz.add(esq.h.cad);
  const mat=material({esc:4.2,borde:'#ffdcb0',fb:.22,refl:.8});
  // la lana ondea: olas que bajan por la capa y crecen hacia el borde
  const uCa={uTc:{value:0},uAm:{value:.6},uHu:{value:new THREE.Vector2(esq.nombres.indexOf('capa2'),esq.nombres.indexOf('capa3'))}};
  {const o=mat.onBeforeCompile,k=mat.customProgramCacheKey;mat.customProgramCacheKey=()=>'capa'+k.call(mat);mat.onBeforeCompile=s=>{o(s);Object.assign(s.uniforms,uCa);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTc,uAm;uniform vec2 uHu;').replace('#include <skinning_vertex>',`#include <skinning_vertex>
      {float w=0.;for(int i=0;i<4;i++){float b=float(skinIndex[i]);w+=skinWeight[i]*(abs(b-uHu.x)<.5?.45:abs(b-uHu.y)<.5?1.:0.);}
       if(w>.01&&position.y<1.3){float a=position.y*11.+uTc*7.5,c=position.x*7.;float q=sin(a+c)*.55+sin(a*1.7-c*1.6+uTc*2.3)*.3+sin(uTc*3.1+c*.6)*.35;transformed+=normalize(objectNormal)*sign(dot(normal,vec3(position.x*.6,0.,-1.)))*q*.034*w*uAm;}}`)}}
  const malla=vestir(raiz,esq,f.geo(),mat);
  // piel, sólo donde se ve
  const P=K.P,W=K.W;
  const gP=conUV(K,esq.nombres,i=>{const y=P[i*3+1],w=W[i];return y>1.40&&suma(w,'cabeza','pecho')>.5||suma(w,'brD','brI','anD','anI','maD','maI')>.45&&y<1.31});
  const piel=vestir(raiz,esq,conCara(gP,'cuerpo',K),matPiel(mat.defines.LIGERO));
  const atras=p=>{const t=suave((1.60-p[1])/.13);return[p[0]*(1-t*.15),p[1],p[2]-t*.112]};
  const pelo=vestir(raiz,esq,conUV(C.hair,esq.nombres,null,atras),matPelo('pelo','#c98f56'));
  const ojos=vestir(raiz,esq,conUV(C.eyes,esq.nombres),matOjos());ojos.castShadow=false;
  const cej=vestir(raiz,esq,conCara(conUV(C.eyebrows,esq.nombres),'eyebrows',C.eyebrows),matPelo('cejas','#6d4526',{corte:.25,brillo:.2}));cej.castShadow=false;
  const pes=vestir(raiz,esq,conCara(conUV(C.eyelashes,esq.nombres),'eyelashes',C.eyelashes),matPelo('pestanas','#2a1a12',{corte:.3,brillo:0}));pes.castShadow=false;
  const die=vestir(raiz,esq,dientes(esq.nombres),new THREE.MeshStandardMaterial({color:'#b9a78c',roughness:.35,envMapIntensity:.25}));die.castShadow=false;
  const hue=vestir(raiz,esq,hueco(esq.nombres),new THREE.MeshBasicMaterial({color:'#0d0303',side:THREE.DoubleSide}));hue.castShadow=false;
  // cuello y botas de piel de lobo
  const nC=mat.defines.LIGERO?7:12;
  const g1=pelaje(K,esq.nombres,(x,y,z,w)=>Math.min(y-1.385+Math.max(0,-z)*.25-Math.max(0,z)*.12,1.51-y,(.20-Math.abs(x))*.6,suma(w,'pecho','cabeza')-.25),{largo:.062,inf:.034,capas:nC,suave:14,cae:.55});
  const pe=vestir(raiz,esq,g1,matPelaje());pe.castShadow=false;
  raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);const todas=[malla,piel,pelo,ojos,cej,pes,die,hue,pe];for(const m of todas)m.bind(sk,new THREE.Matrix4());
  return {raiz,h:esq.h,malla,mat,uCa,todas,cara:[piel,cej,pes,die,hue]};
}

export function crearAncla(){
  const f=new Forja();
  f.mete(cil(.019,.022,.98,16),{m:M(0,.22,0),c:'#5a6872',met:.9,rug:.7,tx:'hierro'});
  for(let k=0;k<26;k++)f.mete(aro(.0235,.0055,16,6),{m:M(0,-.15+k*.0105,0,90*R+.16),c:CUERO2,rug:.8,tx:'cuero'});
  f.mete(aro(.055,.012,30,8),{m:M(0,-.32,0,0,90*R),c:ORO,met:1,rug:.35});
  f.mete(bola(.042,20,14),{m:M(0,.70,0,0,0,0,1,1.15,1),c:ORO,met:1,rug:.35});
  f.mete(cono(.034,.13,8),{m:M(0,.80,0),c:HIERRO,met:1,rug:.3,f:1});
  // brazos del ancla en el plano YZ
  for(const s of [-1,1]){
    const N=22,an=[];for(let k=0;k<=N;k++){const g=.046-.016*k/N;an.push([0,k/N,0,g*.62,g,3])}
    const g=loft(an,16);
    for(let i=0;i<g.v.length;i+=3){const a=g.v[i+1]*80*R,rr=.36+g.v[i+2];g.v[i+1]=.36+Math.cos(a)*rr;g.v[i+2]=Math.sin(a)*rr*s}
    if(s>0)for(let i=0;i<g.i.length;i+=3){const t=g.i[i];g.i[i]=g.i[i+1];g.i[i+1]=t}
    f.mete(g,{c:'#76848e',met:.95,rug:.66,tx:'hierro'});
    // uña con filo
    const p=new THREE.Shape();p.moveTo(-.02,-.16);p.lineTo(.11,.0);p.lineTo(.02,.10);p.lineTo(-.075,.03);p.closePath();
    const gu=new THREE.ExtrudeGeometry(p,{depth:.018,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});gu.translate(0,0,-.009);
    f.mete(gu,{m:M(0,.45,s*.36,0,s>0?-90*R:90*R),c:'#b9c3ca',met:1,rug:.45,tx:'hierro',f:1});
    // runas encendidas
    for(const [y,z,r] of [[.708,.09,.25],[.672,.18,.5],[.615,.255,.78]])for(const l of [-1,1])f.mete(caja(.006,.034,.009),{m:M(l*.031,y,s*z,s*r),c:'#18d8c6',luz:1});
  }
  for(let k=0;k<4;k++)for(const l of [-1,1])f.mete(caja(.005,.03,.008),{m:M(l*.0215,.30+k*.07,0,k%2?.5:-.5),c:'#18d8c6',luz:1});
  const mat=material({esc:5,borde:'#d5f3ff',fb:.25});
  const m=new THREE.Mesh(f.geo(),mat);m.castShadow=true;m.frustumCulled=false;return {malla:m,mat};
}

// Dónde está la superficie del cuerpo de Talos en una altura (d=1 frente, -1 espalda)
function zEn(x,y,d){const K=cuerpo('talos').cuerpo,P=K.P;let b=null;for(let i=0;i<P.length;i+=3)if(Math.abs(P[i]-x)<.28&&Math.abs(P[i+1]-y)<.16&&(b===null||P[i+2]*d>b*d))b=P[i+2];return b}
const BR='#9b7040',BR2='#7f5a36',BR3='#c0934f',OSC='#1b1512',ICOR='#ff8a18',HIELO='#8db7c9';
export const TAL={bra:2.45,ant:2.45,mus:1.95,esp:1.85,hombro:7.2};
export function crearTalos(){
  const esq=esqueleto({
    cad:[null,0,4.5,0],lomo:['cad',0,5.05,0],pecho:['lomo',0,5.9,0],cuello:['pecho',0,7.75,.15],cabeza:['cuello',0,8.05,.25],
    brD:['pecho',-1.95,7.2,0],anD:['brD',-1.95,4.75,0],maD:['anD',-1.95,2.3,0],
    brI:['pecho',1.95,7.2,0],anI:['brI',1.95,4.75,0],maI:['anI',1.95,2.3,0],
    muD:['cad',-.85,4.3,0],piD:['muD',-.85,2.35,0],peD:['piD',-.85,.5,0],
    muI:['cad',.85,4.3,0],piI:['muI',.85,2.35,0],peI:['piI',.85,.5,0]});
  const ZN=zEn(0,6.55,1),atras=y=>zEn(0,y,-1);
  const f=new Forja(esq.nombres),peto=new Forja(esq.nombres),hielo=new Forja(esq.nombres);
  const met=(c,rug=.42)=>({c,met:.95,rug:rug*1.35});
  const C=cuerpo('talos'),K=C.cuerpo,pon=(F,c,o,m)=>{const g=cascara(K,c,o);F.mete(g,{...m,h:g.h})};
  const torso=(x,y)=>{const a=suave((y-4.7)/.5),b=suave((y-5.5)/.7);return{cad:1-a,lomo:a*(1-b),pecho:a*b}};
  const tor=w=>suma(w,'cad','lomo','pecho','cuello','muD','muI'),brz=w=>suma(w,'brD','brI','anD','anI','maD','maI'),lado=(x,s)=>x*s;
  // la estatua: cuerpo entero de bronce viejo, con la cara de bronce dentro del yelmo
  pon(f,(x,y,z,w)=>1,{inf:0,min:0,canto:0},{c:BR,met:.95,rug:.62,t:(x,y,z)=>y>7.95?.45:1});
  // núcleo del pecho y costillas
  f.mete(bola(.42,28,20),{m:M(0,6.55,ZN-.10,0,0,0,1,1,.6),c:ICOR,luz:1.4,rug:.3,h:'pecho'});
  f.mete(aro(.5,.11,40,12),{m:M(0,6.55,ZN-.03),...met(BR3,.3),h:'pecho'});
  for(let k=0;k<6;k++){const a=k*60*R+.5;f.mete(caja(.1,.42,.12),{m:M(Math.sin(a)*.74,6.55+Math.cos(a)*.74,ZN-.04-Math.abs(Math.sin(a))*.12,0,0,-a),...met(BR,.35),h:'pecho'})}
  // PETO musculado (se arranca en la segunda fase): la misma anatomía, un dedo más afuera
  const pet=(x,y,z,w)=>Math.min(y-4.95,7.42-y+Math.max(0,Math.abs(x)-.6)*.12,(suma(w,'cad','lomo','pecho')-.52)*2,1.62-Math.abs(x)+(y<6.6?.3:0));
  pon(peto,pet,{inf:.13,min:.10,suave:3},{...met(BR,.52),t:(x,y,z)=>{const d=Math.min(y-4.95,7.42-y+Math.max(0,Math.abs(x)-.6)*.12);return d<.13?1.35:1}});
  pon(peto,(x,y,z,w)=>Math.min(pet(x,y,z,w),.10-Math.abs(y-7.30-Math.max(0,Math.abs(x)-.6)*.12)),{inf:.19,min:.16,suave:4},met(BR3,.5));
  pon(peto,(x,y,z,w)=>Math.min(pet(x,y,z,w),.09-Math.abs(y-5.04)),{inf:.19,min:.16,suave:4},met(BR3,.5));
  // sol grabado en el pecho
  const zS=ZN+.12;peto.mete(cil(.60,.68,.14,48),{m:M(0,6.72,zS,86*R),...met(BR3,.45),h:'pecho'});peto.mete(aro(.50,.045,48,8),{m:M(0,6.72,zS+.02,-4*R),...met(BR,.4),h:'pecho'});
  for(let k=0;k<12;k++){const a=k*30*R;peto.mete(cono(.05,.30,4),{m:M(Math.sin(a)*.28,6.72+Math.cos(a)*.28,zS+.075,0,0,-a,1,1,.6),...met(BR3,.45),h:'pecho'})}
  // columna de bronce en la espalda
  for(let k=0;k<7;k++){const y=5.15+k*.32,z=atras(y);f.mete(bola(.13,14,10),{m:M(0,y,z-.03,0,0,0,1.25,.9,.8),...met(BR3,.5),h:torso})}
  // cinturón y pteruges
  f.mete(loft([[0,4.62,.06,1.422,1.076],[0,4.7,.06,1.524,1.147],[0,4.95,.06,1.499,1.135],[0,5.02,.06,1.372,1.030]],26),{...met(BR3,.34),h:'cad'});
  f.mete(loft([[0,3.5,.06,1.651,1.264],[0,4.0,.06,1.524,1.147],[0,4.7,.06,1.334,1.006]],20),{c:'#2a1712',rug:.95,tx:'lana',h:(x,y)=>{const t=suave((4.7-y)/1.2)*.72,q=suave(x/.8+.5);return{cad:1-t,muI:t*q,muD:t*(1-q)}}});
  for(let k=0;k<18;k++){const a=(k+.5)*20-180,s=Math.abs(a)<20||Math.abs(a)>160?null:(a>0?'muI':'muD');
    f.mete(placa([[0,3.28,.06,1.930,1.521],[0,4.0,.06,1.702,1.310],[0,4.75,.06,1.448,1.100]],(a-8.6)*R,(a+8.6)*R,.07,3),{c:k%2?'#4d291d':'#5d3324',rug:.8,tx:'cuero',h:(x,y)=>{const t=suave((4.7-y)/1.2)*.72;return s?{cad:1-t,[s]:t}:{cad:1-t,muD:t/2,muI:t/2}}});
    f.mete(placa([[0,3.24,.06,1.975,1.562],[0,3.5,.06,1.892,1.486]],(a-7.6)*R,(a+7.6)*R,.13,3),{...met(BR3,.35),h:s?((x,y)=>({cad:.28,[s]:.72})):(x,y)=>({cad:.28,muD:.36,muI:.36})})}
  // piernas
  for(const [s,mu,pi,pe] of [[-1,'muD','piD','peD'],[1,'muI','piI','peI']]){const x=s*.85;
    // grebas: siguen la pantorrilla, con rodillera y filetes
    const gre=(X,Y,z,w)=>Math.min(Y-.72,2.62-Y,lado(X,s),z+.30+(Y>2.1?-(Y-2.1)*.9:0),suma(w,pi,mu,pe)-.4);
    pon(f,gre,{inf:(X,Y,z)=>.11+.10*Math.exp(-(((X-x)/.07)**2)),min:.08,suave:8},{...met(BR,.5),t:(X,Y,z)=>Y<.86||Y>2.5||z<-.20?1.3:1});
    pon(f,(X,Y,z,w)=>Math.min(.36-Math.hypot(X-x,(Y-2.38)*.85),z-.05,lado(X,s)),{inf:(X,Y,z)=>.2+.16*(1-lim(Math.hypot(X-x,Y-2.38)/.4,0,1)),min:.16,suave:8},met(BR3,.45));
    for(const y of [.80,1.95])pon(f,(X,Y,z,w)=>Math.min(.06-Math.abs(Y-y),lado(X,s),suma(w,pi,pe)-.4),{inf:.17,min:.14,suave:10},met(BR3,.45));
    // musleras
    pon(f,(X,Y,z,w)=>Math.min(Y-2.85,3.75-Y,z+.1,lado(X,s),suma(w,mu)-.5),{inf:.10,min:.08,suave:6},{...met(BR2,.5),t:(X,Y)=>Y<2.97?1.5:1});
    // sandalia: suela y correas
    f.mete(loft([[x,-.52,0,.30,.09,2.8],[x,-.4,0,.40,.10,2.8],[x,.1,0,.40,.10,2.8],[x,.65,0,.50,.10,2.8],[x,1.0,0,.42,.09,3]],24),{m:M(s*.03,.07,.0,90*R),c:'#3a2017',rug:.85,tx:'cuero',h:pe});
    for(const z0 of [.15,.55])pon(f,(X,Y,z,w)=>Math.min(.075-Math.abs(z-z0),lado(X,s),.62-Y,Y-.05),{inf:.05,min:.04,suave:6},{c:'#5b2f22',rug:.75,tx:'cuero'});
    // clavo de icor en el tobillo
    f.mete(cil(.17,.2,.12,14),{m:M(x+s*.40,.52,-.04,0,0,90*R),...met(BR3,.3),h:pe});
    f.mete(bola(.13,12,8),{m:M(x+s*.47,.52,-.04,0,0,0,.6,1,1),c:ICOR,luz:1.5,h:pe});
  }
  // brazos
  for(const [s,br,an,ma] of [[-1,'brD','anD','maD'],[1,'brI','anI','maI']]){const x=s*1.95;
    // brazalete del brazo, brazal del antebrazo y nudilleras
    pon(f,(X,Y,z,w)=>Math.min(.17-Math.abs(Y-5.95),lado(X,s)-1.0),{inf:.10,min:.08,suave:6},{...met(BR3,.45)});
    const bz=(X,Y,z,w)=>Math.min(Y-2.45,4.22-Y,lado(X,s)-.9);
    pon(f,bz,{inf:(X,Y)=>.10+.03*(Y-2.4),min:.08,suave:8},{...met(BR,.5),t:(X,Y)=>Math.abs(Y-3.3)<.05?.55:1});
    for(const y of [2.52,3.30,4.12])pon(f,(X,Y,z,w)=>Math.min(.075-Math.abs(Y-y),lado(X,s)-.9),{inf:.17+.03*(y-2.4),min:.14,suave:8},met(BR3,.45));
    for(let k=0;k<3;k++)f.mete(cono(.12,.42,6),{m:hacia([x+s*(.58+k*.06),2.86+k*.46,0],[s,.25,0]),...met(BR3,.45),h:an});
    pon(f,(X,Y,z,w)=>Math.min(1.80-Y,Y-1.42,(lado(X,s)-1.95),suma(w,ma)-.5),{inf:.10,min:.07,suave:4},met(BR3,.45));
  }
  // hombrera derecha con cresta griega
  const homb=(x,y,z,w)=>Math.min(-x-1.12-(y>7.3?(y-7.3)*.5:0),y-6.25,suma(w,'brD','pecho')-.5);
  for(let k=0;k<4;k++){const y0=6.30+k*.36;pon(f,(x,y,z,w)=>Math.min(homb(x,y,z,w),y-y0+Math.abs(z)*.12,y0+.50-y-Math.abs(z)*.12+(k===3?2:0)),{inf:(x,y,z)=>.24-k*.012+.10*(1-lim((y-y0+Math.abs(z)*.12)/.48,0,1)),min:.18,suave:10},{...met(k%2?BR3:BR,.48),t:(x,y,z)=>y-y0+Math.abs(z)*.12<.09?1.3:1})}
  // cabeza: interior oscuro, yelmo corintio
  f.mete(loft([[0,8.83,.15,.60,.72],[0,9.0,.14,.61,.73],[0,9.25,.1,.52,.64],[0,9.45,.06,.33,.42],[0,9.53,.05,.12,.16]],40),{...met(BR,.42),h:'cabeza'});
  f.mete(placa([[0,7.95,.06,.70,.68],[0,8.25,.12,.60,.68],[0,8.6,.15,.59,.71],[0,8.86,.15,.60,.72]],72*R,288*R,.07,36),{...met(BR,.34),h:'cabeza'});
  for(const s of [-1,1]){
    f.mete(placa([[0,7.72,.40,.40,.52],[0,8.0,.28,.52,.66],[0,8.3,.18,.585,.72],[0,8.56,.15,.595,.725]],s*13*R,s*74*R,.075*s,20),{...met(BR,.32),h:'cabeza'});
    f.mete(placa([[0,8.78,.16,.63,.76],[0,8.9,.16,.64,.77]],s*3*R,s*80*R,.1*s,20),{...met(BR3,.28),h:'cabeza'});
    f.mete(placa([[0,8.48,.155,.605,.74],[0,8.57,.155,.61,.745]],s*13*R,s*74*R,.08*s,20),{...met(BR3,.45),h:'cabeza'});
    f.mete(bola(.105,12,8),{m:M(C.ojos[s>0?0:1][0],C.ojos[0][1],C.ojos[0][2]+.0,0,s*.2,-s*.16,1.25,.62,.7),c:ICOR,luz:1.8,h:'cabeza'});
  }
  f.mete(loft([[0,8.18,.93,.05,.05],[0,8.4,.93,.085,.07],[0,8.9,.90,.07,.06]],8),{...met(BR3,.28),h:'cabeza'});
  // cresta partida
  for(let k=0;k<84;k++){const a=(-62+k*2.2)*R,rot=k>50&&k<59,rr=(rot?.14:.46)+.05*Math.sin(k*2.7)+.03*Math.sin(k*7.1);
    f.mete(caja(.10+.03*Math.sin(k*3.3),rr,.034),{m:M(.012*Math.sin(k*5.1),9.0+Math.cos(a)*(.55+rr/2),.1-Math.sin(a)*(.68+rr/2),-a+.05*Math.sin(k*4.3),0,.03*Math.sin(k*9)),c:['#2a4549','#1f3437','#34565a'][k%3],rug:.95,tx:'madera',h:'cabeza'})}
  for(let k=0;k<22;k++){const a=(-64+k*8.7)*R;f.mete(caja(.17,.09,.12),{m:M(0,9.0+Math.cos(a)*.55,.1-Math.sin(a)*.69,-a),...met(BR3,.45),h:'cabeza'})}
  // HIELO de Jotun: hombro y brazo izquierdos
  const ice=(p,d,r,l,h)=>hielo.mete(cono(r,l,5),{m:hacia([p[0]+d[0]*l*.3,p[1]+d[1]*l*.3,p[2]+d[2]*l*.3],d),c:HIELO,rug:.30,luz:.03,f:1,tx:'hielo',h});
  for(let k=0;k<20;k++){const a=k*2.4,e=.25+(k%5)*.18,d=[Math.cos(a)*Math.cos(e)*.8+.25,Math.sin(e)*1.0,Math.sin(a)*Math.cos(e)*.8],L=Math.hypot(...d);
    const u=d.map(v=>v/L);ice([1.95+u[0]*.55,7.25+u[1]*.55,u[2]*.55],u,.2+(k%3)*.07,.7+(k%4)*.26,'brI')}
  for(const [x,y,z,g,k] of [[1.75,7.05,.05,1.25,3],[2.35,6.7,.45,.72,8],[2.3,6.75,-.5,.75,12],[1.5,7.5,.35,.6,17],[1.7,7.45,-.45,.62,23],[2.2,7.6,0,.7,31]])hielo.mete(roca(g,k===3?1:0),{m:M(x,y,z,k,k*.7,k*.3),c:HIELO,rug:.30,luz:.03,f:1,tx:'hielo',h:'brI'});
  {const an=[];for(let k=0;k<=13;k++){const y=.98+k*.285,b=k===0?.42:k===13?.5:.80+.10*Math.sin(k*2.1)+(k<4?.06:0);an.push([1.95+.05*Math.sin(k*3.1),y,.05*Math.cos(k*2.3),b,b*1.05])}
   hielo.mete(loft(an,13,(t,i)=>1+Math.sin(t*4+i*2.1)*.07+Math.sin(t*7-i*1.3)*.06),{c:HIELO,rug:.30,luz:.03,f:1,tx:'hielo',h:(x,y)=>({maI:1-suave((y-1.9)/.7),anI:suave((y-1.9)/.7)})})}
  for(let k=0;k<34;k++){const a=k*2.4,y=1.2+(k%11)*.31,g=.62+(k%3)*.08;hielo.mete(roca(.24+(k*7%5)*.045,0),{m:M(1.95+Math.cos(a)*g,y,Math.sin(a)*g,k,k*2,0,.8,1.5,.8),c:HIELO,rug:.30,luz:.03,f:1,tx:'hielo',h:y<2?'maI':'anI'})}
  for(let k=0;k<16;k++){const a=k*2.4,y=1.55+(k%8)*.36;const d=[Math.cos(a),.35,Math.sin(a)];ice([1.95+d[0]*.62,y,d[2]*.62],d.map(v=>v/1.06),.15+(k%3)*.05,.5+(k%4)*.16,y<2?'maI':'anI')}
  // runas nórdicas grabadas a fuego en el antebrazo derecho
  for(let k=0;k<5;k++){const y=2.9+k*.28,zr=zEn(-1.95,y,1)+.10+.03*(y-2.4);f.mete(caja(.04,.2,.05),{m:M(-1.95,y,zr,0,0,.0),c:'#18d8c6',luz:.55,h:'anD'});f.mete(caja(.04,.13,.05),{m:M(-1.95+.05,y+.05*(k%2?1:-1),zr,0,0,k%2?.8:-.8),c:'#18d8c6',luz:.55,h:'anD'})}
  const raiz=new THREE.Group();raiz.add(esq.h.cad);
  const mat=material({esc:.62,patina:1,borde:'#ffcf8f',fb:.30,refl:.95,rel:.55,grieta:1}),matH=material({esc:.55,borde:'#dff6ff',fb:.8,refl:1.1});
  const cu=vestir(raiz,esq,f.geo(),mat),mp=vestir(raiz,esq,peto.geo(),mat),mh=vestir(raiz,esq,hielo.geo(),matH);
  raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);for(const m of [cu,mp,mh])m.bind(sk,new THREE.Matrix4());
  return {raiz,h:esq.h,cuerpo:cu,peto:mp,hielo:mh,mat,matH};
}

// ---------- guerreros ahogados: un molde común y tres cabezas y armas distintas
let MOL=null;
function moldeAhogado(){
  if(MOL)return MOL;const C=cuerpoAhogado(),K=C.cuerpo,X=.192;
  const def={cad:[null,0,.98,0],lomo:['cad',0,1.10,0],pecho:['lomo',0,1.28,0],cabeza:['pecho',0,1.53,.0],brD:['pecho',-X,1.43,0],anD:['brD',-X,1.15,0],maD:['anD',-X,.925,0],brI:['pecho',X,1.43,0],anI:['brI',X,1.15,0],maI:['anI',X,.925,0],
    muD:['cad',-.105,.93,0],piD:['muD',-.105,.51,0],peD:['piD',-.105,.09,0],muI:['cad',.105,.93,0],piI:['muI',.105,.51,0],peI:['piI',.105,.09,0],
    capa1:['cabeza',0,1.555,.105],capa2:['capa1',0,1.475,.115],tr1:['cabeza',0,1.69,.03],tr2:['tr1',0,1.585,.01],tr3:['tr2',0,1.50,.0],falF:['cad',0,.99,.10],falA:['cad',0,.99,-.10]};
  const nom=Object.keys(def),OX='#7b604c',ALGA='#23331f',ALGA2='#34451f',MOJ='#56696a',PAN='#5a5244';
  const tor=w=>suma(w,'cad','lomo','pecho','muD','muI')-.5,bra=w=>suma(w,'brD','brI','anD','anI'),rn=(x,k)=>{const s=Math.sin(x*k+k*1.7)*43758.5;return s-Math.floor(s)};
  // borde roto: dientes irregulares según el ángulo
  const roto=(x,z,a)=>{const g=Math.atan2(x,z)*5.2,i=Math.floor(g),f=g-i;return a*(rn(i,3.1)*(1-f)+rn(i+1,3.1)*f+.35*Math.abs(Math.sin(g*4.1)))};
  const base=f=>{const pon=(c,o,m)=>{const g=cascara(K,c,o);f.mete(g,{...m,h:g.h})};
    pon((x,y,z,w)=>Math.min(y-.93,1.475-y+Math.max(0,Math.abs(x)-.07)*.6,(tor(w)*.6+(bra(w)>.3?(y-1.30-roto(z,x,.05))*3:0)),.9),{inf:(x,y,z)=>.009+.006*Math.sin(y*60+x*36+z*20),suave:6},{c:MOJ,rug:.55,tx:'lana',t:(x,y)=>.65+.6*suave((y-.95)/.4)});
    pon((x,y,z,w)=>Math.min(1.0-y,y-.36-roto(x-Math.sign(x)*.105,z,.17),suma(w,'cad','muD','muI','piD','piI')-.4),{inf:(x,y,z)=>.010+.006*Math.sin(y*64+z*30),suave:4},{c:PAN,rug:.6,tx:'lana'});
    // faldón de tela rota y cuerda en la cintura
    for(const [a0,a1,h,y1] of [[-34,30,'falF',.62],[146,216,'falA',.55],[40,96,'muI',.70],[-100,-44,'muD',.66]])f.mete(placa([[0,y1,0,.242,.212],[0,y1+(1-y1)*.35,0,.228,.198],[0,y1+(1-y1)*.7,0,.206,.176],[0,.995,0,.180,.152]],a0*R,a1*R,.006,10,(t,i)=>1+Math.sin(t*17+a0)*.035*(3-i)),{c:h==='falF'?'#6a5c46':MOJ,rug:.6,tx:'lana',h:h[0]==='f'?h:((x,y)=>{const q=suave((.97-y)/.2)*.8;return{cad:1-q,[h]:q}})});
    for(let k=0;k<3;k++)f.mete(aro(1,.075,30,6),{m:M(0,.985+k*.017,.006,90*R,0,k*.6,.176+k*.002,.150,.12),c:'#6d6246',rug:.9,tx:'cuero',h:'cad'});
    f.mete(loft([[.03,.80,.155,.007,.007],[.025,.88,.16,.010,.010],[.02,.98,.158,.010,.010]],8),{c:'#6d6246',rug:.9,h:'falF'});
    // vendas del antebrazo
    for(const [s,an] of [[-1,'anD'],[1,'anI']])pon((x,y,z,w)=>Math.min(y-.955,1.10-y,x*s-.1,suma(w,an,an==='anD'?'maD':'maI')-.5,.02*Math.sin(y*150+Math.atan2(z,x-s*X)*1)+.012),{inf:.006,min:.004,suave:4},{c:'#4e4a3a',rug:.8,tx:'lana'});
    // percebes y algas
    const sup=(x,y,d)=>{const P=K.P;let b=null,q=9;for(let i=0;i<P.length;i+=3){const e=Math.hypot(P[i]-x,P[i+1]-y);if(P[i+2]*d>.0&&e<q){q=e;b=[P[i],P[i+1],P[i+2]]}}return b};
    for(let k=0;k<34;k++){const a=k*2.4,q=(k%9)*.012,x=(k<20?.135:-.10)+Math.cos(a)*q,y=(k<20?1.405:1.16)+Math.sin(a)*q,d=k<20?(k%2?1:-1):1,p=sup(x,y,d);if(!p)continue;f.mete(cono(.010+(k%3)*.004,.022,7),{m:hacia([p[0],p[1],p[2]+d*.012],[p[0]*1.2,.25,d*.9]),c:k%4?'#a7a48f':'#7f8a7c',rug:.85,h:'pecho'})}
    for(let k=0;k<7;k++){const a=(-60+k*52)*R,x=Math.sin(a)*.150,z=Math.cos(a)*.115,l=.20+rn(k,2.2)*.22;f.mete(placa([[x,1.40-l,z*1.12,.020,.004],[x*1.02,1.40-l*.6,z*1.18,.030,.006],[x,1.41-l*.25,z*1.12,.026,.006],[x*.8,1.44,z*.75,.016,.004]],-170*R,170*R,.003,6),{c:k%2?ALGA:ALGA2,rug:.35,h:(X,y)=>{const q=suave((y-1.10)/.14);return{lomo:1-q,pecho:q}}})}
  };
  const ojo=f=>{for(const p of C.ojos)f.mete(bola(.0118,12,8),{m:M(p[0],p[1],p[2]+.001),c:'#4fd6f2',luz:1.5,h:'cabeza'})};
  const boca=f=>f.mete(bola(1,14,10),{m:M(0,C.ojos[0][1]-.083,.110,0,0,0,.027,.015,.023),c:'#020303',rug:1,h:'cabeza'});
  // barba de algas: cada hebra nace de la mandíbula
  const cara=(x,y)=>{const P=K.P;let b=null,q=9;for(let i=0;i<P.length;i+=3){if(P[i+2]<.04||P[i+1]<1.5||P[i+1]>1.62)continue;const e=Math.hypot(P[i]-x,P[i+1]-y);if(e<q-.0004||e<q+.002&&b&&P[i+2]>b[2]){q=Math.min(q,e);b=[P[i],P[i+1],P[i+2]]}}return b};
  const barba=(f,n,l0)=>{for(let k=0;k<n;k++){const u=-1+2*k/(n-1),x=u*.058,fi=k%2,p=cara(x,1.545+.040*Math.abs(u)**1.6-fi*.010+(Math.abs(u)<.45&&k%3===0?.014:0)),l=l0*(.45+rn(k,1.9)*.75)*(1-.45*Math.abs(u)),d=(rn(k,5.3)-.5)*.05,r=.0055+rn(k,7.7)*.0035;if(!p)continue;
    f.mete(loft([[p[0]*1.05+d,p[1]-l,p[2]*.92,.0012,.0012],[p[0]*1.10+d*.7,p[1]-l*.6,p[2]*.99,r*.8,r*.5],[p[0]*1.08+d*.2,p[1]-l*.25,p[2]+.006,r,r*.7],[p[0],p[1]+.004,p[2]-.003,r*.9,r*.7]],6),{c:['#3c4a26','#2b3a24','#55602f'][k%3],rug:.35,h:cuelgaB})}};
  // el pelo y la barba cuelgan de huesos propios: la raíz sigue al cráneo y las puntas se mecen
  const cuelga=(x,y)=>{const a=suave((1.695-y)/.07),b=suave((1.60-y)/.07),c=suave((1.515-y)/.07);return{cabeza:1-a,tr1:a*(1-b),tr2:a*b*(1-c),tr3:a*b*c}},cuelgaB=(x,y)=>{const a=suave((1.558-y)/.05),b=suave((1.49-y)/.06);return{cabeza:1-a,capa1:a*(1-b),capa2:a*b}};
  const ZC=.044; // centro del cráneo
  const greña=(f,n,l0)=>{const g=cascara(K,(x,y,z,w)=>Math.min(Math.max(1.735-1.1*Math.max(0,.10-z)-1.735+y-1.72,(.045-z)*.8),y-1.60),{inf:(x,y,z)=>.010+.004*Math.sin(Math.atan2(x,z-ZC)*34),suave:10});f.mete(g,{c:'#29332b',rug:.35,h:g.h});
    for(let k=0;k<n;k++){const a=(46+268*k/(n-1))*R,l=l0*(.6+rn(k,4.4)*.7),x=Math.sin(a)*.090,z=ZC+Math.cos(a)*.108,d=(rn(k,3.7)-.5)*.05;f.mete(loft([[x*1.15+d,1.66-l,z*1.05-.012,.0015,.0015],[x*1.20+d*.6,1.66-l*.6,z*1.08-.010,.010,.006],[x*1.08,1.68,z,.014,.008],[x*.80,1.752,ZC+(z-ZC)*.76,.013,.007]],6),{c:['#29332b','#1f2a22','#3a4a2c'][k%3],rug:.32,h:cuelga})}
    for(const [x,l] of [[-.052,.17],[-.030,.11],[.036,.15],[.058,.19]])f.mete(loft([[x*1.35,1.735-l,.150,.001,.001],[x*1.2,1.735-l*.5,.160,.0045,.003],[x,1.735,.146,.008,.005],[x*.7,1.768,.10,.009,.005]],6),{c:'#29332b',rug:.32,h:'cabeza'})};
  const yelmo=(f,c=OX)=>{const g=[[0,1.695,ZC,.100,.118,2.2],[0,1.740,ZC,.097,.114,2.2],[0,1.787,ZC-.002,.074,.088],[0,1.822,ZC-.003,.040,.048],[0,1.842,ZC-.004,.010,.012]];f.mete(loft(g.map(q=>[q[0],q[1],-q[2]*-1,...q.slice(3)]),30),{c,met:.75,rug:.8,tx:'hierro',h:'cabeza'});
    f.mete(loft([[0,1.686,ZC,.105,.123,2.2],[0,1.709,ZC,.105,.123,2.2]],30),{c:'#8a6f52',met:.75,rug:.75,tx:'hierro',h:'cabeza'});f.mete(caja(.017,.075,.010),{m:M(0,1.660,.174,-.10),c:'#8a6f52',met:.75,rug:.75,tx:'hierro',h:'cabeza'});
    for(const s of [-1,1])f.mete(placa([[0,1.580,ZC-.004,.090,.098],[0,1.64,ZC,.097,.112],[0,1.695,ZC,.101,.119]],s*58*R,s*112*R,.006*s,8),{c,met:.75,rug:.8,tx:'hierro',h:'cabeza'});
    f.mete(placa([[0,1.610,ZC-.006,.100,.122],[0,1.66,ZC,.101,.119],[0,1.695,ZC,.101,.119]],112*R,248*R,.006,14),{c,met:.75,rug:.8,tx:'hierro',h:'cabeza'});
    for(let k=0;k<9;k++){const a=.75+.32*Math.cos(k*2.4),y=1.735+.030*Math.sin(k*2.4);f.mete(cono(.006+(k%3)*.003,.014,7),{m:hacia([Math.sin(a)*.096,y,ZC+Math.cos(a)*.112],[Math.sin(a),.35,Math.cos(a)]),c:'#b7b39c',rug:.85,h:'cabeza'})}};
  const capucha=f=>{const g=cascara(K,(x,y,z,w)=>Math.min(y-1.455,Math.max(.088-z-(y<1.56?.03:0),y-1.728),suma(w,'cabeza','pecho')-.4,.19-Math.abs(x)+roto(x,z,.03)),{inf:(x,y,z)=>.020+.012*suave((y-1.66)/.06)+.005*Math.sin(y*60+z*46),suave:14});f.mete(g,{c:'#41504c',rug:.55,tx:'lana',h:g.h})};
  const red=f=>{for(let k=0;k<9;k++){const a=k/9*Math.PI*2;for(const q of [1,-1])f.mete(loft(Array.from({length:7},(_,i)=>{const y=1.10+i*.055,b=a+q*(i*.32);return [Math.sin(b)*(.165+.02*Math.sin(i*.5)),y,.008+Math.cos(b)*(.128+.012*Math.sin(i*.5)),.0036,.0036]}),5),{c:'#8a8062',rug:.9,h:(x,y)=>{const t=suave((y-1.16)/.14);return{lomo:1-t,pecho:t}}})}};
  const geo=[]; // 0 yelmo, 1 greña, 2 capucha, 3 contramaestre
  for(let v=0;v<4;v++){const f=new Forja(nom);base(f);ojo(f);boca(f);if(v===0){yelmo(f);barba(f,13,.09)}else if(v===1)greña(f,22,.26);else if(v===2){capucha(f);barba(f,17,.17)}else{yelmo(f,'#6f7d6c');barba(f,23,.30);red(f);
      for(let k=0;k<11;k++){const a=(-100+k*20)*R;f.mete(cono(.010,.045+.030*(k%2)+.012*(k%3),6),{m:hacia([Math.sin(a)*.098,1.735,ZC+Math.cos(a)*.114],[Math.sin(a)*.45,1,Math.cos(a)*.45]),c:'#a07a66',rug:.8,h:'cabeza'})}}geo.push(f.geo())}
  // armas: hacha oxidada, espada rota, arpón, uña de ancla con mango
  const arma=v=>{const f=new Forja();if(v===0){f.mete(cil(.014,.017,.72,10),{m:M(0,.16,0),c:'#3b3024',rug:.8,tx:'madera'});const p=new THREE.Shape();p.moveTo(.0,-.035);p.lineTo(.12,-.095);p.quadraticCurveTo(.165,0,.125,.085);p.lineTo(0,.035);p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.008,bevelSegments:1});g.translate(0,0,-.006);f.mete(g,{m:M(0,.44,0,0,-90*R),c:OX,met:.75,rug:.85,tx:'hierro',f:1});f.mete(cil(.024,.024,.08,8),{m:M(0,.44,0),c:OX,met:.75,rug:.85,tx:'hierro'})}
    else if(v===1){f.mete(cil(.014,.014,.16,10),{m:M(0,0,0),c:'#2c231a',rug:.8,tx:'cuero'});f.mete(caja(.024,.022,.16),{m:M(0,.09,0),c:OX,met:.75,rug:.8,tx:'hierro'});f.mete(bola(.024,10,8),{m:M(0,-.09,0),c:OX,met:.75,rug:.8,tx:'hierro'});const p=new THREE.Shape();p.moveTo(-.026,0);p.lineTo(.026,0);p.lineTo(.024,.44);p.lineTo(.004,.52);p.lineTo(-.008,.47);p.lineTo(-.024,.50);p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:.006,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:1});g.translate(0,.10,-.003);f.mete(g,{m:M(0,0,0,0,-90*R),c:'#6f5a45',met:.8,rug:.8,tx:'hierro',f:1})}
    else if(v===2){f.mete(cil(.013,.016,1.35,10),{m:M(0,.18,0),c:'#4a3d2c',rug:.85,tx:'madera'});f.mete(cono(.026,.20,4),{m:M(0,.95,0),c:OX,met:.75,rug:.8,tx:'hierro',f:1});for(const s of [-1,1])f.mete(cono(.012,.10,4),{m:hacia([0,.83,s*.028],[0,-1,s*.55]),c:OX,met:.75,rug:.8,tx:'hierro',f:1});f.mete(aro(.022,.007,12,5),{m:M(0,.80,0,90*R),c:'#6d6246',rug:.9})}
    else{f.mete(cil(.019,.023,1.10,12),{m:M(0,.26,0),c:'#3b3024',rug:.85,tx:'madera'});const p=new THREE.Shape();p.moveTo(-.03,-.10);p.lineTo(.17,-.20);p.quadraticCurveTo(.27,.0,.20,.20);p.lineTo(-.03,.09);p.lineTo(-.10,.04);p.lineTo(-.19,.0);p.lineTo(-.10,-.05);p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:.026,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});g.translate(0,0,-.013);f.mete(g,{m:M(0,.74,0,0,-90*R),c:'#5c5145',met:.8,rug:.85,tx:'hierro',f:1});for(let k=0;k<8;k++)f.mete(cono(.012,.024,6),{m:hacia([.02,.70+Math.cos(k*2.4)*.05,Math.sin(k*2.4)*.05+.04],[1,.1,0]),c:'#a7a48f',rug:.85})}
    return f.geo()};
  const P=K.P,W=K.W,piel=conUV(K,nom,i=>{const y=P[i*3+1],w=W[i];return y>1.385&&suma(w,'cabeza','pecho')>.5||suma(w,'brD','brI','anD','anI','maD','maI')>.35||y<.60});
  return MOL={def,nom,geo,arma:[0,1,2,3].map(arma),piel}}
export function crearAhogado(v){
  const O=moldeAhogado(),esq=esqueleto(O.def),raiz=new THREE.Group();raiz.add(esq.h.cad);
  const mat=material({esc:4.2,borde:'#bfeee8',fb:.18,refl:1.1}),mp=matPiel(mat.defines&&mat.defines.LIGERO,1);
  const ropa=vestir(raiz,esq,O.geo[v],mat),piel=vestir(raiz,esq,O.piel,mp);raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);for(const m of [ropa,piel])m.bind(sk,new THREE.Matrix4());
  const arma=new THREE.Mesh(O.arma[v],mat);arma.castShadow=true;arma.frustumCulled=false;return {raiz,h:esq.h,mat,mp,arma}}

// escudo podrido del ahogado: tablas, aro oxidado y percebes. Mira hacia +Z
let ESD=null;
export function crearEscudoViejo(mat){
  if(!ESD){const f=new Forja(),t=[];const Q=M(0,0,0,90*R);
    f.mete(loft([[0,-.014,0,.335,.335],[0,.006,0,.335,.335],[0,.018,0,.29,.29],[0,.034,0,.17,.17],[0,.038,0,.05,.05]],44,(a,i)=>i<3&&Math.sin(a*3+1)>.86?.93:1),{m:Q,rug:.85,tx:'madera',te:.7,t:(x,y,z)=>{const v=Math.abs(((x+.5)/.082)%1-.5)>.45?.22:1,q=Math.floor((Math.atan2(y,x)+Math.PI)/(Math.PI/3));return new THREE.Color(q%2?'#4d5a4c':'#6b5a42').multiplyScalar(v)}});
    f.mete(aro(.330,.015,44,7),{c:'#6f5642',met:.75,rug:.85,tx:'hierro'});f.mete(bola(.078,20,12),{m:M(0,0,.036,0,0,0,1,1,.75),c:'#7a6a58',met:.8,rug:.75,tx:'hierro'});
    for(let k=0;k<10;k++){const a=k*36*R;f.mete(bola(.012,7,5),{m:M(Math.sin(a)*.305,Math.cos(a)*.305,.022),c:'#8b7a66',met:.8,rug:.7})}
    for(let k=0;k<9;k++){const a=2.2+.5*Math.sin(k*2.4),r=.20+.06*Math.cos(k*2.4);f.mete(cono(.012+(k%3)*.004,.024,7),{m:hacia([Math.sin(a)*r,Math.cos(a)*r,.032],[.1,.1,1]),c:'#a7a48f',rug:.85})}
    ESD=f.geo()}
  const m=new THREE.Mesh(ESD,mat);m.castShadow=true;m.frustumCulled=false;return m}
