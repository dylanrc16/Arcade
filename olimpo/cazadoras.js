// Artemisa y Skadi, las dos cazadoras del capítulo 2: sus cuerpos, sus armas, cómo piensan y cómo pelean.
import * as THREE from 'three';
import {Forja,loft,placa,caja,bola,cono,cil,aro,M,hacia,entre,material,enLineal,RUIDO} from './forma.js';
import {V,esqueleto,vestir,suave,lim,mez,amor,angulo,copia,cuadro} from './huesos.js';
import {cuerpo,cascara,conUV,matPiel,matPelo,pelaje,matPelaje,matOjos,conCara,dientes,hueco} from './cuerpo.js';
import {clip,dur} from './movs.js';
const R=Math.PI/180,suma=(w,...n)=>{let s=0;for(const k of n)s+=w[k]||0;return s};
const PLA='#b9c6d6',PLA2='#8492a4';

// v: 4 Artemisa, 5 Skadi
export function crearCazadora(v){
  const ar=v===4,C=cuerpo('yrsa'),K=C.cuerpo,X=.192;
  const esq=esqueleto({cad:[null,0,.98,0],lomo:['cad',0,1.10,0],pecho:['lomo',0,1.28,0],cabeza:['pecho',0,1.53,.0],
    brD:['pecho',-X,1.43,0],anD:['brD',-X,1.15,0],maD:['anD',-X,.925,0],brI:['pecho',X,1.43,0],anI:['brI',X,1.15,0],maI:['anI',X,.925,0],
    muD:['cad',-.105,.93,0],piD:['muD',-.105,.51,0],peD:['piD',-.105,.09,0],muI:['cad',.105,.93,0],piI:['muI',.105,.51,0],peI:['piI',.105,.09,0],
    capa1:['pecho',0,1.43,-.15],capa2:['capa1',0,1.17,-.19],capa3:['capa2',0,.90,-.21],tr1:['cabeza',0,1.58,-.12],tr2:['tr1',0,1.42,-.215],tr3:['tr2',0,1.28,-.225],
    falF:['cad',0,.99,.10],falA:['cad',0,.99,-.10]});
  const f=new Forja(esq.nombres),pon=(c,o,m)=>{const g=cascara(K,c,o);f.mete(g,{...m,h:g.h})};
  const tor=w=>suma(w,'cad','lomo','pecho','muD','muI')-.5,bra=w=>suma(w,'brD','brI','anD','anI'),pier=w=>suma(w,'cad','muD','muI','piD','piI','peD','peI')-.4;
  const torso=(x,y)=>{const a=suave((y-1.0)/.14),b=suave((y-1.16)/.14);return{cad:1-a,lomo:a*(1-b),pecho:a*b}},dte=(y,y0,h)=>{const t=((y-y0)/h)%1;return t<0?t+1:t};
  const T=ar?{tun:'#c9ced2',cue:'#4d5968',cue2:'#7f8b99',pan:'#4a5563',bot:'#6b5c4b',fal:'#d3d6d6',bor:PLA,cap:'#93a7bd',met:PLA}:{tun:'#3a5a76',cue:'#54493f',cue2:'#6b5c50',pan:'#36424f',bot:'#5a4c40',fal:'#446684',bor:'#a9cbe0',cap:'#3c607e',met:'#7d8c99'};
  // túnica con mangas
  pon((x,y,z,w)=>Math.min(y-.90,1.492-y+Math.max(0,Math.abs(x)-.07)*.5,Math.max(tor(w),(bra(w)-.3))*.3+(bra(w)>.3?Math.min(0,y-(ar?1.255:.99))*4:0)),{inf:(x,y,z)=>.011+.004*Math.sin(y*95+x*30)*(y>1.0&&Math.abs(x)>.14?1:.4),suave:4},{c:T.tun,rug:.95,tx:'lana'});
  // corpiño de escamas (Artemisa) o cuero grueso (Skadi)
  {const y1=ar?1.37:1.42,h=ar?.036:.07;pon((x,y,z,w)=>Math.min(y-1.0,y1-y-(ar?Math.max(0,.10-Math.abs(x))*.35:0),(tor(w)-.30)*.5),{inf:(x,y,z)=>.022+.009*(1-dte(y+(ar?.012*Math.abs(Math.sin(Math.atan2(x,z)*16)):0),1.0,h)),min:.018,suave:30},{c:ar?'#b4c0ce':T.cue,met:ar?.6:0,rug:ar?.55:.75,tx:ar?'hierro':'cuero',t:(x,y,z)=>{const d=dte(y+(ar?.012*Math.abs(Math.sin(Math.atan2(x,z)*16)):0),1.0,h);return d<.16?.5:1}});
   pon((x,y,z,w)=>Math.min(y-(y1-.018)+(ar?Math.max(0,.10-Math.abs(x))*.35:0),y1+.006-y-(ar?Math.max(0,.10-Math.abs(x))*.35:0),(tor(w)-.30)*.5),{inf:.036,min:.03,suave:30},{c:T.met,met:1,rug:.4})}
  // cinturón y hebilla
  pon((x,y,z,w)=>Math.min(y-.972,1.034-y,tor(w)-.05),{inf:.043,min:.036,suave:26},{c:T.cue,rug:.6,tx:'cuero'});
  if(ar)f.mete(aro(.036,.010,24,8,Math.PI*1.4),{m:M(0,1.003,.185,0,0,-Math.PI*1.2),c:PLA,met:1,rug:.3,h:'cad'});
  else for(let k=0;k<9;k++){const a=(-70+k*17.5)*R;f.mete(cono(.011,.055,6),{m:M(Math.sin(a)*.215,.95,Math.cos(a)*.185,Math.PI),c:'#d8cdb2',rug:.6,h:'cad'})}
  // faldones
  const faldon=(a0,a1,c,y1,o,h)=>f.mete(placa([[0,y1,0,.268,.238],[0,y1+(.985-y1)*.33,0,.250,.218],[0,y1+(.985-y1)*.66,0,.228,.196],[0,.985,0,.198,.168]],a0*R,a1*R,.007,14,o.pl),{c,rug:.85,...o,h}),on=(t,i)=>1+Math.sin(t*23)*.026*(3-i);
  const lad=h=>(x,y)=>{const a=suave((.97-y)/.2);return{cad:1-a*.8,[h]:a*.8}},yf=ar?.60:.50,dob=y=>(x,Y)=>Y<y+.035&&Y>y+.012?new THREE.Color(T.bor):new THREE.Color(T.fal);
  faldon(-30,30,T.fal,yf,{tx:'lana',pl:on,t:dob(yf)},'falF');faldon(150,210,T.fal,yf,{tx:'lana',pl:on,t:dob(yf)},'falA');
  for(const s of [1,-1])for(const [a,b] of [[32,70],[72,110],[112,148]])faldon(s>0?a:-b,s>0?b:-a,ar?T.fal:T.cue2,ar?.70:.64,{tx:ar?'lana':'cuero',pl:ar?on:undefined,t:ar?dob(.70):undefined},lad(s>0?'muI':'muD'));
  // piernas
  pon((x,y,z,w)=>Math.min(1.0-y,y-.30,pier(w)),{inf:(x,y,z)=>.010+.005*Math.sin(y*70+Math.sin(x*40)*1.4+z*22)*suave((.72-Math.abs(y-.62))/.5),suave:3},{c:T.pan,rug:.95,tx:'lana'});
  pon((x,y,z,w)=>Math.min((ar?.455:.40)-y,y-.085,suma(w,'piD','piI','peD','peI','muD','muI')-.4),{inf:(x,y,z)=>.013+.012*(1-suave((y-.03)/.07)),min:-.05,suave:60},{c:T.bot,rug:.75,tx:'cuero',t:(x,y)=>y<.03?.45:1.4});
  for(const [s,pi,pe,an,br,ma] of [[-1,'piD','peD','anD','brD','maD'],[1,'piI','peI','anI','brI','maI']]){const x=s*.105,la=q=>q*s;
    f.mete(loft([[x,-.082,0,.022,.020,2.4],[x,-.070,.004,.036,.034,2.6],[x,-.03,.014,.043,.052,2.4],[x,.01,.020,.045,.060,2.3],[x,.05,.012,.047,.050,2.4],[x,.09,.0,.051,.036,2.6],[x,.13,-.008,.052,.028,2.7],[x,.165,-.012,.045,.024,2.7],[x,.19,-.014,.031,.019,2.5],[x,.203,-.016,.012,.010]].map(q=>[q[0]+(q[1]+.03)*.10*s,q[1],q[2]*-1,q[3],q[4],q[5]]),24),{m:M(0,.046,0,90*R),c:T.bot,rug:.75,tx:'cuero',t:(a,Y)=>Y<.018?.4:1.4,h:pe});
    for(const y of ar?[.15,.24,.33]:[.16,.27])pon((a,Y,z,w)=>Math.min(Y-y-Math.sin(Math.atan2(z,a-x))*.012,y+.016+Math.sin(Math.atan2(z,a-x))*.012-Y,suma(w,pi,pe)-.5),{inf:.026,min:.012,suave:60},{c:ar?PLA2:T.cue2,met:ar?.9:0,rug:.55,tx:ar?undefined:'cuero'});
    // brazales y guantes
    if(ar||s<0)pon((a,Y,z,w)=>Math.min(Y-.95,1.12-Y,la(a)-.1,suma(w,an,ma,br)-.5),{inf:.014,min:.010,suave:6},{c:ar?'#8f9caf':T.cue2,met:ar?.9:0,rug:.55,tx:ar?'hierro':'cuero'});
    for(const [y,g] of [[.950,.012],[1.108,.014]])pon((a,Y,z,w)=>Math.min(Y-y,y+g-Y,la(a)-.1,suma(w,an,ma,br)-.5),{inf:.020,min:.017,suave:6},{c:T.met,met:1,rug:.4});
    pon((a,Y,z,w)=>Math.min(.958-Y,Y-.862,la(a)-.1,suma(w,ma,an)-.5),{inf:.0045,min:.003,suave:1},{c:T.cue,rug:.75,tx:'cuero'});
    // hombreras: media luna de plata, o costra de hielo
    if(ar){pon((a,Y,z,w)=>Math.min(la(a)-.150-(Y>1.44?(Y-1.44)*.9:0),Y-1.345,suma(w,br,'pecho')-.5),{inf:(a,Y)=>.026+.008*suave((Y-1.40)/.05),min:.02,suave:14},{c:'#cdd8e4',met:.6,rug:.46,tx:'hierro',t:(a,Y)=>Y<1.362?.6:1})}
    else for(let k=0;k<11;k++){const a=k*2.4,e=.35+(k%4)*.28,d=[s*(.35+Math.abs(Math.cos(a))*.5),Math.sin(e)*1.05,Math.sin(a)*.75],L=Math.hypot(...d),u=d.map(q=>q/L),l=.085+(k%3)*.045;f.mete(cono(.030+(k%3)*.008,l,5),{m:hacia([s*.205+u[0]*(.035+l*.3),1.405+u[1]*(.035+l*.3),u[2]*(.045+l*.3)],u),c:'#9cc9dc',rug:.25,luz:.06,f:1,tx:'hielo',h:br})}}
  // capa
  const cw=(a,y)=>{const p=suave((y-1.12)/.12),b=suave((y-.84)/.12);return{capa1:p,capa2:(1-p)*b,capa3:(1-p)*(1-b)}},yc=ar?.80:.62,an=[];for(let k=0;k<=16;k++){const t=k/16;an.push([0,yc+t*(1.45-yc),-.03-(1-t)*.05,.272-t*.092,.225-t*.09])}
  f.mete(placa(an,118*R,242*R,.006,44,(t,i)=>1+(Math.sin(t*15+i*.06)*.07+Math.sin(t*27+1+i*.12)*.03)*(1-i/17)),{c:T.cap,rug:.95,tx:'lana',h:cw,t:(x,y)=>y>yc+.03&&y<yc+.055?new THREE.Color(T.bor):.55+.5*suave((y-yc)/.5)});
  const pts=C.ojos||[[-.031,1.655,.13],[.031,1.655,.13]],raiz=new THREE.Group();raiz.add(esq.h.cad);
  if(ar){ // media máscara de plata con la luna en la frente
    const oy=pts[0][1],ox=Math.abs(pts[0][0]);pon((x,y,z,w)=>Math.min(y-(oy-.026+Math.abs(x)*.32),oy+.064-y+Math.abs(x)*.10,z-.048,Math.hypot((Math.abs(x)-ox)/1.75,y-oy-.001-(Math.abs(x)-ox)*.20)*1.0-.0092,suma(w,'cabeza')-.4),{inf:(x,y,z)=>.0065+.006*Math.exp(-((x/.008)**2)),min:.0055,suave:3},{c:'#d3deea',met:.55,rug:.42,tx:'hierro',te:.6});
    f.mete(aro(.030,.0062,22,6,Math.PI*1.25),{m:M(0,oy+.072,.128,-.42,0,-Math.PI*1.125),c:'#e2ecf6',met:1,rug:.25,h:'cabeza'});
    // carcaj a la espalda con flechas
    const Q=M(-.05,1.25,-.205,.10,0,.42),q=(g,m,o)=>f.mete(g,{m:Q.clone().multiply(m),h:'pecho',...o});q(loft([[0,-.24,0,.040,.034],[0,-.22,0,.052,.044],[0,.20,0,.062,.052],[0,.215,0,.066,.056]],18),M(),{c:T.cue,rug:.7,tx:'cuero'});for(const y of [-.17,.0,.195])q(aro(.060,.007,20,6),M(0,y,0,90*R,0,0,1+(y-.2)*.15,.86+(y-.2)*.15,1),{c:PLA,met:1,rug:.35});
    for(let k=0;k<7;k++){const a=k*2.4,r=k?.030:0,x=Math.cos(a)*r,z=Math.sin(a)*r*.8,l=.10+(k%3)*.02;q(cil(.0035,.0035,.16+l,5),M(x,.20+l/2,z),{c:'#cfc4a6'});for(let j=0;j<3;j++)q(caja(.0016,.062,.017),M(x,.26+l,z,0,j*2.094,0).multiply(M(0,0,.010)),{c:k%2?'#e7eef5':'#9fb7d0'})}}
  else{ // capucha, y el paño que llevaba en la boca bajado al cuello
    const oy=pts[0][1],bor=(x,y,z)=>Math.max(.078-z-(y<1.57?.03:0),y-(oy+.040-Math.abs(x)*.25));pon((x,y,z,w)=>Math.min(y-1.452,bor(x,y,z),suma(w,'cabeza','pecho')-.4,.17-Math.abs(x)),{inf:(x,y,z)=>.034+.012*suave((y-1.66)/.06)+.030*suave((.02-z)/.10)*suave((y-1.60)/.10)+.005*Math.sin(y*60+z*46),suave:18},{c:'#3c607e',rug:.9,tx:'lana'});
    pon((x,y,z,w)=>Math.min(y-1.47,1.532+Math.max(0,.06-z)*.42-y,suma(w,'cabeza','pecho')-.4),{inf:(x,y,z)=>.013+.004*Math.sin(y*150+x*20)+.010*suave((1.56-y)/.05),suave:16},{c:'#17232f',rug:.95,tx:'lana'});
  }
  const mat=material({esc:4.2,borde:ar?'#e6efff':'#bfe2ff',fb:.22,refl:.95}),L=mat.defines&&mat.defines.LIGERO,ropa=vestir(raiz,esq,f.geo(),mat);
  const mp=matPiel(L,0,ar?'vec3(.42,.46,.50)':'vec3(.03,.032,.04)',ar?'vec4(1.10,1.10,1.16,.55)':'vec4(1.06,.98,.96,.38)'),P=K.P,W=K.W;
  const todas=[ropa,vestir(raiz,esq,conCara(conUV(K,esq.nombres,i=>{const y=P[i*3+1],w=W[i];return y>1.40&&suma(w,'cabeza','pecho')>.5||suma(w,'brD','brI','anD','anI','maD','maI')>.45&&(ar?y<1.31:y<1.0)}),'cuerpo',K),mp)];
  // cara viva: ojos con el iris encendido, cejas, pestañas y boca
  const mo=matOjos(ar?'#cfe4ff':'#5fd0ff'),fina=(g,m)=>{const q=vestir(raiz,esq,g,m);q.castShadow=false;todas.push(q);return q};fina(conUV(C.eyes,esq.nombres),mo);
  const cerca=[fina(conCara(conUV(C.eyebrows,esq.nombres),'eyebrows',C.eyebrows),matPelo('cejas',ar?'#aeb8c4':'#23262c',{corte:.25,brillo:.2})),fina(conCara(conUV(C.eyelashes,esq.nombres),'eyelashes',C.eyelashes),matPelo('pestanas',ar?'#4a5260':'#14161a',{corte:.3,brillo:0})),
    fina(dientes(esq.nombres),new THREE.MeshStandardMaterial({color:'#b9a78c',roughness:.35,envMapIntensity:.25})),fina(hueco(esq.nombres),new THREE.MeshBasicMaterial({color:'#0d0303',side:THREE.DoubleSide}))];
  const corto=(g,a,b,d)=>{const m=vestir(raiz,esq,pelaje(K,esq.nombres,g,{capas:L?6:10,suave:14,...a}),matPelaje(...b));m.castShadow=false;todas.push(m)};
  if(ar){const atras=p=>{const t=suave((1.60-p[1])/.13);return[p[0]*(1-t*.15),p[1],p[2]-t*.112]};todas.push(vestir(raiz,esq,conUV(C.hair,esq.nombres,null,atras),matPelo('pelo','#dfe8f2',{brillo:.8})));
    corto((x,y,z,w)=>Math.min(y-1.405+Math.max(0,-z)*.25-Math.max(0,z)*.12,1.505-y,(.19-Math.abs(x))*.6,suma(w,'pecho','cabeza')-.25),{largo:.042,inf:.034,cae:.4,tonos:0},['#7d8894','#e6edf2'])}
  else{corto((x,y,z,w)=>Math.min(y-1.33+Math.max(0,-z)*.30-Math.max(0,z)*.05,1.515-y,(.225-Math.abs(x))*.6,suma(w,'pecho','cabeza','brD','brI')-.25),{largo:.085,inf:.040,cae:.6},['#3d434a','#b9c2ca']);
    corto((x,y,z,w)=>Math.min(.435-y,y-.33,suma(w,'piD','piI','muD','muI')-.4),{largo:.050,inf:.020,cae:.7},['#3d434a','#aeb7bf']);
    const oy=pts[0][1];corto((x,y,z,w)=>Math.min(.013-Math.abs(Math.max(.078-z,y-(oy+.040-Math.abs(x)*.25))-.010),y-oy-.012,suma(w,'cabeza')-.4),{largo:.034,inf:.040,cae:.05},['#59616a','#d5dde3'])}
  raiz.updateMatrixWorld(true);const sk=new THREE.Skeleton(esq.lista);for(const m of todas)m.bind(sk,new THREE.Matrix4());
  const arma=new THREE.Mesh(ar?geoArco():geoLanza(),mat);arma.castShadow=true;arma.frustumCulled=false;const o={raiz,h:esq.h,mat,mp,mo,arma,cerca,cara:[todas[1],...cerca]};
  if(ar){o.cuerda=[0,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,1,4).translate(0,.5,0),new THREE.MeshBasicMaterial({color:new THREE.Color(.9,1.2,1.5)}));m.frustumCulled=false;arma.add(m);return m});o.fle=new THREE.Mesh(geoFlecha(),matFlecha());o.fle.frustumCulled=false;o.fle.visible=false}
  return o}

// el arco se toma en el centro: brazos en Y, blanco hacia +Z
const PT=[.68,-.056]; // alto y fondo de las puntas del arco, donde se amarra la cuerda
function geoArco(){const f=new Forja();for(const s of [-1,1]){const N=18,an=[];let p=null;for(let k=0;k<=N;k++){const t=k/N,y=.05+t*.63,z=.055*Math.sin(t*2.2)-.24*t*t+.14*suave((t-.72)/.28)*(t-.72)/.28;an.push([y,z,mez(.020,.007,t)])}
    for(let k=0;k<N;k++){const a=an[k],b=an[k+1],d=[0,(b[0]-a[0])*s,b[1]-a[1]],L=Math.hypot(...d);f.mete(cil(b[2],a[2],L*1.12,8),{m:hacia([0,(a[0]+b[0])/2*s,(a[1]+b[1])/2],d,[.75,1,1.25]),c:k%6===5?'#e8f2fb':PLA,met:1,rug:.30})}
    f.mete(cono(.016,.07,6),{m:hacia([0,.70*s,an[N][1]+.02],[0,s,.9]),c:'#e8f2fb',met:1,rug:.25});f.mete(cono(.030,.12,5),{m:hacia([0,.17*s,.075],[0,s*1.4,.9]),c:PLA2,met:1,rug:.35,f:1});f.mete(caja(.004,.07,.010),{m:M(.014,.30*s,.045),c:'#9fd0ff',luz:.9})}
  f.mete(cil(.018,.018,.15,12),{c:'#39424e',rug:.8,tx:'cuero'});for(const y of [-.075,.075])f.mete(aro(.020,.005,14,6),{m:M(0,y,0,90*R),c:PLA,met:1,rug:.3});return f.geo()}
function geoLanza(){const f=new Forja();f.mete(cil(.015,.017,1.75,12),{m:M(0,.20,0),c:'#2f2a2b',rug:.7,tx:'madera'});for(let k=0;k<12;k++)f.mete(aro(.018,.005,12,5),{m:M(0,-.10+k*.014,0,90*R),c:'#4b5a68',rug:.8,tx:'cuero'});
  f.mete(cono(.020,.12,6),{m:M(0,-.73,0,Math.PI),c:'#7d8c99',met:1,rug:.4});for(const y of [1.0,1.07])f.mete(aro(.024,.008,14,6),{m:M(0,y,0,90*R),c:'#9fc4dc',met:1,rug:.35});
  const p=new THREE.Shape();p.moveTo(0,-.06);p.lineTo(.075,.06);p.lineTo(.042,.10);p.lineTo(.050,.30);p.lineTo(0,.56);p.lineTo(-.050,.30);p.lineTo(-.042,.10);p.lineTo(-.075,.06);p.closePath();const g=new THREE.ExtrudeGeometry(p,{depth:.010,bevelEnabled:true,bevelSize:.012,bevelThickness:.018,bevelSegments:1});g.translate(0,1.09,-.005);g.rotateY(-90*R);f.mete(g,{c:'#a9dcf0',rug:.16,luz:.10,tx:'hielo',f:1});
  for(let k=0;k<7;k++){const a=k*2.4,d=[Math.cos(a)*.8,.7+(k%3)*.3,Math.sin(a)*.8],L=Math.hypot(...d);f.mete(cono(.013,.10+(k%3)*.04,5),{m:hacia([d[0]/L*.045,1.06+(k%4)*.02,d[2]/L*.045],d),c:'#a9dcf0',rug:.2,luz:.10,tx:'hielo',f:1})}return f.geo()}
let gFl=null,mFl=null;
export function geoFlecha(){if(gFl)return gFl;const f=new Forja();f.mete(cil(.0055,.0055,.86,6),{m:M(0,-.43,0),c:'#dcd4bd'});f.mete(cono(.017,.10,4),{m:M(0,.03,0,0,0,0,1,1,.5),c:'#cfe6ff',luz:.9,f:1});for(let j=0;j<3;j++)f.mete(caja(.002,.13,.028),{m:M(0,-.78,0,0,j*2.094,0).multiply(M(0,0,.017)),c:'#e9f1f8'});return gFl=f.geo()}
export const matFlecha=()=>mFl||(mFl=material({esc:4,borde:'#dcecff',fb:.6}));

// ---------- posturas
const GA={h:[0,-.05,0],hr:[.02,-.55,0],t:[.03,-.20,0],c:[0,0,0],R:[-.26,1.02,.20],a:[-.18,.93,.30],b:[.35,-.10,.93],L:[.33,1.06,.34],pI:[.8,-.4,-.4],pD:[-.7,-.4,-.7],fI:[.12,0,.17,0],fD:[-.15,0,-.18,0],kI:[.15,.05,1],kD:[-.40,.05,1],yF:[.05,-.65],gy:[0],dos:[0]};
const AP0={...GA,hr:[0,-.50,0],t:[-.02,-.45,0],R:[.02,1.34,.46],L:[.09,1.42,.60],a:[.06,1,.02],b:[0,0,1],pI:[.7,-.6,0],pD:[-.8,.1,-.4]},AP1={...AP0,t:[-.05,-.62,0],R:[-.13,1.49,.13],L:[.05,1.47,.67],pD:[-.8,.35,-.6]},AP2={...AP1,t:[-.07,-.72,0],R:[-.30,1.50,-.08]};
const AR0={...AP1,t:[-.40,-.55,0],c:[-.5,0,0],R:[-.15,1.62,.0],L:[.10,1.78,.42],a:[.05,.62,-.78],b:[0,.80,.60]},AR1={...AR0,R:[-.34,1.60,-.18]};
const PA0={...GA,hr:[-.10,-.2,0],fD:[-.12,.42,.10,0],kD:[-.1,.3,1],h:[0,-.05,-.04]},PA1={...GA,h:[0,-.02,.08],hr:[-.28,.2,0],t:[-.10,-.2,0],fD:[-.05,.92,.72,-.3],kD:[0,.4,1],R:[-.45,1.05,-.05],L:[.5,1.2,.1]};
const SAL={...GA,h:[0,-.02,0],hr:[-.15,-.3,0],fI:[.12,.28,.14,.5],fD:[-.12,.12,-.30,.8],R:[-.55,1.15,.0],L:[.52,1.25,.15]};
const GS={...GA,h:[0,-.12,0],hr:[.06,-.45,0],t:[.14,-.25,0],R:[-.24,1.02,.12],a:[.42,.28,.86],b:[0,-.95,.3],L:[-.03,1.14,.56],pI:[.7,-.7,0],pD:[-.6,-.5,-.7],fI:[.16,0,.26,0],fD:[-.18,0,-.26,0],yF:[.05,-.6]};
const ES0={...GS,h:[0,-.24,-.16],hr:[.05,-.7,0],t:[.12,-.5,0],R:[-.32,1.10,-.26],a:[.20,.02,.98],L:[-.20,1.12,.28],fI:[.16,0,.34,0],fD:[-.2,0,-.32,.1]},ES1={...GS,h:[0,-.26,.22],hr:[.22,.25,0],t:[.22,.35,0],R:[-.12,1.16,.62],a:[.02,.0,1],L:[.02,1.16,.18],fI:[.16,0,-.38,.6],fD:[-.16,0,.44,0],kD:[-.1,.1,1],yF:[.3,-.1]};
const APO={...GS,h:[0,-.30,.02],hr:[.05,0,0],t:[.20,0,0],R:[-.34,1.10,.42],a:[1,.04,.05],b:[0,0,1],L:[.34,1.12,.42],pI:[.8,-.6,-.2],pD:[-.8,-.6,-.2],fI:[.24,0,.16,0],fD:[-.24,0,-.10,0]};
const PL0={...GS,h:[0,0,-.05],t:[-.25,0,0],c:[-.1,0,0],R:[-.10,1.92,.12],a:[0,-1,.10],b:[0,.1,1],L:[.10,1.72,.16],pI:[.8,0,0],pD:[-.8,0,0]},PL1={...GS,h:[0,-.42,.10],hr:[.25,0,0],t:[.45,0,0],R:[-.08,1.20,.52],a:[0,-1,.05],b:[0,.05,1],L:[.09,1.00,.52],fI:[.18,0,.32,0],fD:[-.18,0,-.36,.6]};
const REN={...GA,h:[0,-.46,-.02],hr:[.10,0,0],t:[.42,0,0],c:[.30,0,0],R:[-.24,.62,.30],L:[.22,.60,.32],fI:[.14,0,.28,0],fD:[-.15,.03,-.42,1.15],kI:[.1,.1,1],kD:[-.1,-.2,1],pI:[.7,-.2,-.6],pD:[-.7,-.2,-.6],yF:[.05,-.05]};
const TAM={...GA,h:[0,-.16,-.10],hr:[-.05,.25,.05],t:[.22,.25,.08],c:[.35,.2,.2],R:[-.40,.85,.10],a:[-.3,-.3,.9],b:[0,-.9,.3],L:[.10,1.42,.34],fI:[.18,0,.24,0],fD:[-.20,0,-.32,.2]};
export const POS={GA,GS,PL0,PL1,REN,TAM,SAL,ES0,ES1};
// ---------- ataques. luz: aviso; imp: instante del golpe; cd: descanso después
export const AT={
  flecha:{T:1.45,luz:.55,imp:.98,d:13,tipo:'para',cd:1.5,k:[[0,GA],[.30,AP0],[.62,AP1],[.98,AP1],[1.03,AP2,'out'],[1.20,AP2],[1.45,GA]]},
  triple:{T:1.75,luz:.70,imp:1.18,d:11,tipo:'para',cd:1.9,k:[[0,GA],[.34,AP0],[.80,AP1],[1.18,AP1],[1.23,AP2,'out'],[1.42,AP2],[1.75,GA]]},
  luna:{T:2.95,luz:.50,imp:2.15,d:26,tipo:'rojo',cd:2.2,k:[[0,GA],[.40,AP0],[.95,AP1],[2.15,AP1],[2.20,AP2,'out'],[2.6,AP2],[2.95,GA]]},
  lluvia:{T:1.75,luz:.50,imp:1.00,d:14,tipo:'suelo',cd:2.0,k:[[0,GA],[.40,AP0],[.75,AR0],[1.0,AR0],[1.05,AR1,'out'],[1.3,AR1],[1.75,GA]]},
  patada:{T:.95,luz:.20,imp:.46,d:8,tipo:'para',cd:.4,rad:1.75,f:9,k:[[0,GA],[.30,PA0],[.38,PA0],[.46,PA1,'in'],[.60,PA1],[.95,GA]]},
  barre:{T:1.35,luz:.42,imp:.86,d:15,tipo:'para',cd:1.1,rad:2.5,f:6,clip:'hor',m:[[0,17],[.40,13],[.72,11.4],[.86,8.2],[.98,6],[1.35,2]],dos:.9,sig:'cruz'},
  cruz:{T:1.35,luz:.14,imp:.56,d:15,tipo:'para',cd:1.2,rad:2.5,f:6,clip:'diag',m:[[0,4],[.22,8.6],[.42,9.6],[.56,12.7],[.70,16],[1.35,28]],dos:.9},
  giro:{T:2.0,luz:.46,imp:.90,imp2:1.22,d:13,tipo:'para',cd:1.4,rad:2.75,f:8,clip:'giro',m:[[0,4],[.45,14],[.74,17.6],[.90,21.4],[1.06,28],[1.22,36.4],[1.40,43],[2.0,60]],dos:.5,todo:1},
  estocada:{T:1.75,luz:.44,imp:1.04,d:19,tipo:'para',cd:1.3,rad:1.7,f:9,k:[[0,GS],[.46,ES0,'out'],[.84,ES0],[1.0,ES1,'in'],[1.28,ES1],[1.75,GS]]},
  martillo:{T:2.35,luz:.60,imp:1.22,d:23,tipo:'rojo',cd:1.6,rad:2.7,f:10,clip:'salto',m:[[0,2],[.5,9],[.96,16],[1.10,19.4],[1.22,23.4],[1.5,26.5],[2.35,37]],dos:.9},
  asalto:{T:2.25,luz:.46,imp:1.52,d:19,tipo:'para',cd:2.4,rad:1.7,f:9,k:[[0,GS],[.42,ES0,'out'],[.88,ES0],[1.0,ES1,'in'],[1.60,ES1],[2.25,GS]]},
  cepo:{T:2.0,luz:.46,imp:.94,d:6,tipo:'suelo',cd:1.6,k:[[0,GS],[.42,PL0,'out'],[.80,PL0],[.94,PL1,'in'],[1.45,PL1],[2.0,GS]]},
  glaciar:{T:3.0,luz:.60,imp:1.25,d:15,tipo:'suelo',cd:1.9,k:[[0,GS],[.50,PL0,'out'],[1.10,PL0],[1.25,PL1,'in'],[2.35,PL1],[3.0,GS]]},
  hielera:{T:1.95,luz:.46,imp:.94,d:15,tipo:'suelo',cd:1.6,k:[[0,GS],[.42,PL0,'out'],[.80,PL0],[.94,PL1,'in'],[1.40,PL1],[1.95,GS]]}};

export function crearCaza(J,A,{cambia,vivo,todos}){
  const H=()=>J.her,T=V(),U=V(),X=V(),q=new THREE.Quaternion(),UP=V(0,1,0),esc=J.esc,fx=J.fx;let act=false,gap=0,fin=0,vozT=0,turno=0;
  const C={AT,get activa(){return act},furiosa:null,poses:{GA,GS,REN}};
  const di=(n,s=7)=>{if(vozT>0&&s)return;vozT=s||6;J.habla(n)};
  // ---- flechas: vuelan, caen del cielo o quedan clavadas
  const FL=Array.from({length:18},()=>{const m=new THREE.Mesh(geoFlecha(),matFlecha());m.visible=false;m.castShadow=true;m.frustumCulled=false;m.scale.setScalar(1.15);esc.add(m);return{m,e:0,t:0,v:V(),o:V()}});let fk=0;
  const libre=()=>{for(let i=0;i<FL.length;i++){const f=FL[fk=(fk+1)%FL.length];if(!f.e)return f}return FL.filter(f=>f.e===3).sort((a,b)=>b.t-a.t)[0]||FL[fk]};
  const apunta=(m,d)=>m.quaternion.setFromUnitVectors(UP,d);
  const dispara=(e,p,d,dano)=>{const f=libre();f.e=1;f.t=0;f.de=e;f.d=dano;f.dev=0;f.br=0;f.m.position.copy(p);f.v.copy(d).normalize();apunta(f.m,f.v);f.m.visible=true};
  // cae en p después de t segundos: círculo en el suelo y golpe
  C.lluvia=(p,t,d=14)=>{const f=libre();f.e=2;f.t=-t;f.d=d;f.o.copy(p).setY(0);f.v.set(entre(-.18,.18),-1,entre(-.10,.25)).normalize();apunta(f.m,f.v);f.m.visible=false;fx.aviso(f.o,1.25,t)};
  const clavada=f=>{f.e=3;f.t=0};
  const pasoF=dt=>{const h=H();for(const f of FL){if(!f.e)continue;f.t+=dt;const p=f.m.position;
    if(f.e===1){const s=(f.dev?34:21)*J.dif.vel*dt;p.addScaledVector(f.v,s);if((f.br+=dt)>.02){f.br=0;fx.brasa(p,f.dev?'#ffd27a':'#bcd8ff',.2,.8)}
      if(f.dev){const e=f.de;if(vivo(e)&&Math.hypot(p.x-e.pos.x,p.z-e.pos.z)<.6){f.e=0;f.m.visible=false;C.hiere(e,60*J.dif.fuerza,p.clone(),{peso:.6},0);if(vivo(e)&&e.est!=='aturdido'){e.pois+=48;if(e.pois>=100)aturde(e)}continue}}
      else if(h.vivo&&Math.hypot(p.x-h.pos.x,p.z-h.pos.z)<.50&&p.y<2){const r=h.recibe(f.d,V(p.x-f.v.x*3,0,p.z-f.v.z*3),'para',4);if(r===2){f.dev=1;f.t=0;f.v.subVectors(f.de.pecho,p).normalize();apunta(f.m,f.v);J.dice('¡De vuelta!')}else if(r){f.e=0;f.m.visible=false;continue}}
      if(!f.dev&&J.bos.choca(p.x,p.z)&&p.y<2.4){fx.chispas(p,8,'#cfe2ff',4);J.son.piedra(.25);clavada(f)}else if(p.y<.12){p.y=.12;fx.polvo(p,3,1.2,.4);clavada(f)}else if(f.t>1.6){f.e=0;f.m.visible=false}}
    else if(f.e===2){if(f.t>-.20){f.m.visible=true;p.copy(f.o).addScaledVector(f.v,f.t*70)}
      if(f.t>=0){p.copy(f.o).addScaledVector(f.v,-.10);p.y=Math.max(p.y,.02);fx.polvo(f.o,6,2.4,.6);fx.chispas(f.o,8,'#cfe2ff',4);fx.onda(f.o,1.5,'#bcd8ff',.3);J.son.piedra(.35);J.sacude(.12);if(h.vivo&&Math.hypot(h.pos.x-f.o.x,h.pos.z-f.o.z)<1.2)h.recibe(f.d,f.o,'suelo',4);clavada(f)}}
    else if(f.t>5){p.y-=dt*.7;if(f.t>6.6){f.e=0;f.m.visible=false}}}};
  // ---- flecha de luna: línea roja que avisa y rayo de plata
  const pl=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5);
  const mA=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{k:{value:0},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k,a;varying vec2 u;void main(){float x=abs(u.x*2.-1.);float e=smoothstep(.86,.95,x);float l=step(x,k)*.24*(.7+.3*x);gl_FragColor=vec4(1.,.22,.12,(e*.8+l+.06)*a);}'}),1.2);
  const mR=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec3 n,v;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',fragmentShader:`uniform float t,a;varying vec3 n,v;varying vec2 u;${RUIDO}void main(){float f=abs(dot(normalize(n),v));float q=.6+.6*vn(vec3(u.x*10.,u.y*30.-t*30.,t));gl_FragColor=vec4(mix(vec3(.25,.50,1.),vec3(.95,.98,1.),pow(f,2.))*pow(f,1.4)*q*a,1.);}`}),5);
  const lin=new THREE.Mesh(pl,mA),ray=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,12,1,true).rotateX(Math.PI/2).translate(0,0,.5),mR);for(const m of [lin,ray]){m.visible=false;m.frustumCulled=false;m.renderOrder=5;esc.add(m)}
  let rT=0;const largo=(p,a)=>{let s=1;const x=Math.sin(a),z=Math.cos(a);while(s<32&&!J.bos.choca(p.x+x*s,p.z+z*s,.05)&&J.bos.dist(p.x+x*s,p.z+z*s)<1.5)s+=.3;return s};
  const sobre=(o,a,L,p)=>{const x=p.x-o.x,z=p.z-o.z,s=x*Math.sin(a)+z*Math.cos(a);return s>.4&&s<L?Math.abs(x*Math.cos(a)-z*Math.sin(a)):99};
  // ---- hielo que brota del suelo
  const gE=new Forja();for(let k=0;k<6;k++)gE.mete(cono(.20-k*.018,1.5-k*.17,5),{m:M(k?Math.sin(k*2.4)*.34:0,(1.5-k*.17)*.38,k?Math.cos(k*2.4)*.34:0,k?Math.cos(k*2.4)*.5:0,k,k?-Math.sin(k*2.4)*.5:0),c:'#9cc9dc',rug:.25,luz:.05,f:1,tx:'hielo'});
  const mE=material({esc:.8,borde:'#dff6ff',fb:.7,refl:1.1}),gEE=gE.geo(),ES=Array.from({length:32},()=>{const m=new THREE.Mesh(gEE,mE);m.visible=false;m.castShadow=true;esc.add(m);return{m,t:9,p:V()}});let ek=0;
  const brota=(p,de,d,dem=0,s=1)=>{const e=ES[ek=(ek+1)%ES.length];e.t=-dem;e.p.copy(p).setY(0);e.d=d;e.de=de;e.s=s;e.m.visible=false;e.m.rotation.y=entre(0,6)};
  const pasoE=dt=>{const h=H();for(const e of ES){if(e.t>3)continue;const a=e.t;e.t+=dt;
    if(a<0&&e.t>=0){if(J.bos.dist(e.p.x,e.p.z)>.6){e.t=9;continue}e.m.visible=true;e.m.position.copy(e.p);fx.rocas(e.p,4,'#a5dcf5',4,.12);fx.polvo(e.p,3,1.6,.6,'#d7ecf7',.4);J.son.hielo(.35);
      if(e.d&&h.vivo&&Math.hypot(h.pos.x-e.p.x,h.pos.z-e.p.z)<.95*e.s)h.recibe(e.d,V(h.pos.x*2-e.p.x,0,h.pos.z*2-e.p.z).lerp(e.de.pos,.8),'suelo',7);
      cruce(e.de,e.p,1.0*e.s)}
    if(e.t>=0){const k=e.t<.12?e.t/.12:e.t<1.3?1:Math.max(0,1-(e.t-1.3)/.5);e.m.scale.set(e.s*(.6+.4*k),Math.max(.01,k)*e.s,e.s*(.6+.4*k));if(e.t>1.8){e.m.visible=false;e.t=9}}}};
  // una le pega a la otra por accidente
  const otra=e=>todos[e.v===4?5:4],cruce=(de,p,r)=>{const o=otra(de);if(vivo(o)&&o.est!=='aturdido'&&o.est!=='remate'&&o.est!=='salta'&&Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<r+.3)estorba(de,o)};
  const estorba=(de,o)=>{o.vida-=90;fx.chispas(o.pecho,40,o.v===4?'#a5dcf5':'#cfe2ff',9);fx.destello(o.pecho,2.2,'#dcecff',.3);J.son.carne(1);J.sacude(.6);J.lento(.3,.5);if(o.vida<=0)rinde(o);else aturde(o);J.tras(.35,()=>di(o.v===5?'s3':'r3',4))};
  const aturde=(e,mudo)=>{e.pois=0;baja(e);if(e.v===4)lin.visible=false;cambia(e,'aturdido',.12);J.son.desvio();fx.onda(e.pos,2.6,'#ffe08a',.4);mudo||J.dice('Aturdida')};
  // caer de la columna: el cuerpo sale hacia afuera mientras baja
  const baja=e=>{if(e.col){const c=e.col,h=H().pos,a=Math.atan2(h.x-c.x,h.z-c.z);e.col=null;if(c.viva)e.imp.set(Math.sin(a)*3,0,Math.cos(a)*3)}};
  // las columnas aguantan cuatro golpes, o uno fuerte y dos sencillos
  const tumba=(c,n)=>{if(!c.viva)return;c.vida-=n;const p=V(c.x+(H().pos.x-c.x)*.5,1.2,c.z+(H().pos.z-c.z)*.5);fx.rocas(p,10,'#a8a196',5,.16);fx.polvo(p,8,3,.9);fx.chispas(p,10,'#ffe2b0',5);J.son.piedra(.9);J.sacude(.45);J.pausa_golpe(.05);J.vibra(25);c.m.position.x=c.x+(c.vida%2?.05:-.05);
    if(c.vida<=0){J.bos.rompe(c);const e=todos[4];if(e&&e.col===c&&vivo(e)){e.col=null;e.vida-=150;J.dice('¡Abajo!');J.lento(.3,.5);H().furia=Math.min(100,H().furia+15);if(e.vida<=0)rinde(e);else aturde(e,1)}}};

  // ---- recibir golpes: aguante, tambaleo y rendición
  C.hiere=(e,d,p,o={},eco)=>{if(!vivo(e)||e.est==='remate'||J.quieto)return;const pe=o.peso||0;
    if(e.col&&e.est!=='salta'&&!o.lanza&&!eco)return tumba(e.col,pe?2:1);if(e.est==='impulso'&&o.lanza){e.vida-=d;if(e.vida<=0)return rinde(e);J.dice('¡En el aire!');J.lento(.3,.5);J.sacude(.8);fx.onda(e.pos,4,'#ffe08a',.5);return aturde(e,1)}
    if(e.est==='salta')d*=.4;if(e.est==='aturdido')d*=1.5;e.vida-=d;e.gol=pe||o.lanza?.9:.6;
    fx.chispas(p,pe?24:12,'#d9e8ff',pe?8:5.5);fx.chispas(p,6,'#ffd9a0',5);fx.destello(p,pe?1.3:.8,'#e6f0ff',.14,Math.random()*3);if(!eco){J.son.carne(pe);J.sacude(pe?.5:.2);J.pausa_golpe(pe?.09:.05);J.vibra(pe?35:14)}
    X.set(e.pos.x-H().pos.x,0,e.pos.z-H().pos.z).normalize();e.imp.copy(X).multiplyScalar((pe?6:o.lanza?4:2)*(e.v===5?.6:1));if(J.pod.red&&o.lanza&&!o.vuelve&&!e.col&&e.est!=='salta'){const m=Math.max(0,Math.hypot(e.pos.x-H().pos.x,e.pos.z-H().pos.z)-1.9);e.imp.copy(X).multiplyScalar(-Math.min(6*m,e.v===5?22:34));fx.onda(e.pos,1.8,'#8dffe0',.35)}
    if(e.vida<=0)return rinde(e);if(e.est==='aturdido')return;
    e.pois+=pe?17:o.lanza?11:5;if(e.pois>=100)return aturde(e);
    if(e.est==='salta')return;const luna=e.est==='ataque'&&(e.at===AT.luna||e.v===5);
    if(e.v===4){if(luna&&!o.lanza&&!pe)return;lin.visible=false;if(++e.nG>=4){e.nG=0;brinca(e)}else{cambia(e,'herido',.05);e.lar=.38}}
    else if(pe&&!luna){cambia(e,'herido',.05);e.lar=.42}};
  const rinde=e=>{if(e.est==='rendida')return;e.vida=0;lin.visible=false;if(H().va.hueso===e.h.pecho)H().llamar();baja(e);cambia(e,'rendida',.45);J.son.carne(1);J.son.hielo(.6);J.lento(.25,.8);J.sacude(.7);fx.onda(e.pos,4,'#cfe2ff',.6);fx.polvo(e.pos,10,3,1);
    const o=otra(e);if(C.fas===1)acabaTor(0);if(vivo(o)){C.furiosa=o;if(o.est==='impulso')cambia(o,'quieto',.2);J.tras(2.2,()=>{if(C.furiosa===o&&vivo(o)&&act){if(o.v===5){J.clima.hielo_(1);J.son.hielo(1.2);J.sacude(.6);J.consejo2('hielo')}else{brinca(o);J.consejo2('columna')}}});o.pois=0;gap=2.6;o.cd=2.6;J.tras(1.0,()=>{vozT=0;di(e.v===4?'s4':'r4',6);if(vivo(o)){fx.onda(o.pos,7,o.v===5?'#8fd8ff':'#dce8ff',.8);fx.chispas(o.pecho,40,'#cfe2ff',8);J.son.carga();J.sacude(.5)}});const h=H();h.vida=Math.min(h.max,h.vida+25);J.titulo(o.v===5?'Skadi':'Artemisa',o.v===5?'Cubre el claro de hielo':'Caza desde lo alto de las columnas')}
    else{act=false;J.quieto=true;H().inv=9;J.tras(1.5,()=>J.ganaCaza())}};
  // el remate no las mata: las deja en el suelo y se levantan
  C.finRemate=(e,cae)=>{if(e.vida<=0){rinde(e);return}cambia(e,'alza',.1);e.cae=cae;e.pois=0;e.cd=1.2;gap=.8};
  // salto largo al otro lado del claro
  const brinca=e=>{lin.visible=false;const h=H().pos;let b=-9;for(let k=0;k<10;k++){const a=k*.628+turno*.2,r=9.6+(k%2)*1.6,x=Math.sin(a)*r,z=Math.cos(a)*r;const d=Math.hypot(x-h.x,z-h.z),w=Math.hypot(x-e.pos.x,z-e.pos.z);const s=-Math.abs(d-9.5)-w*.22-(J.bos.choca(x,z,1)?9:0);if(s>b){b=s;U.set(x,0,z)}}
    let col=null;if(e.v===4&&C.furiosa===e){let m=-99;for(const c of J.bos.cols)if(c.viva&&c!==e.col){const d=Math.hypot(c.x-h.x,c.z-h.z),s=-Math.abs(d-9)+Math.random()*3;if(s>m){m=s;col=c}}if(!col)col=e.col;if(col)U.set(col.x,0,col.z)}e.a0=e.alto||0;e.col=null;e.sc=col;
    e.sa=U.clone();e.s0=e.pos.clone();e.saT=lim(e.s0.distanceTo(U)/11,.55,1.05)+(col?.15:0);e.cBr=5;cambia(e,'salta',.08);fx.polvo(e.pos,8,3,.8);J.son.zum(0)};

  // ---- decidir y moverse
  const empieza=(e,n)=>{e.ch=0;e.at=AT[n];e.atN=n;e.dado=e.dado2=e.avi=0;cambia(e,'ataque',.14);if(n!=='cruz')gap=(C.furiosa?.45:1.05)*Math.max(.88,J.dif.pausa)};
  const escoge=(e,d)=>{const r=Math.random(),f=C.furiosa===e,h=H().pos;turno++;
    if(e.col){e.nT=(e.nT||0)+1;return ['triple','flecha','lluvia'][e.nT%3]}
    if(e.v===5&&C.fas===1&&!f&&d>4)return 'asalto';if(e.v===5&&f&&(e.n||0)%3===2){e.n++;return r<.6?'glaciar':'asalto'}
    if(e.v===4){if(d<2.3)return 'patada';const L=['flecha','triple','flecha','luna','lluvia'];let n=L[(e.n=(e.n||0)+1)%5];if(f&&r<.35)n='hielera';if(n!=='lluvia'&&n!=='hielera'){const a=Math.atan2(h.x-e.pos.x,h.z-e.pos.z);if(largo(e.pos,a)<d-.6)n='lluvia'}return n}
    e.n=(e.n||0)+1;if(f&&e.n%4===0)return 'lluvia5';if(d>6)return r<.55?'hielera':'estocada';if(d>3.2)return r<.6?'estocada':'hielera';return e.n%5===4?'martillo':e.n%3===2?'giro':'barre'};
  C.mente=(e,dt)=>{const h=H().pos,dx=h.x-e.pos.x,dz=h.z-e.pos.z,d=Math.hypot(dx,dz)||.01,a=Math.atan2(dx,dz),f=C.furiosa===e,v=J.dif.vel*(f?1.12:1);let sx=0,sz=0;e.cd-=dt;e.cBr-=dt;e.pois=Math.max(0,(e.pois||0)-3*dt);
    if(e.est==='quieto'){if(C.fas===1&&e.v===5&&d<5&&(e.cerT=(e.cerT||0)+dt)>3.4&&!A.enRemate()){e.cerT=0;brinca(e);return}if(f&&e.v===4&&(e.col?e.nT>=3&&e.cd<=.3:J.bos.cols.some(c=>c.viva)&&e.cd<=.4)&&act&&!J.quieto){brinca(e);return}
      e.yaw+=lim(angulo(a-e.yaw),-6*dt,6*dt);const libreA=act&&!J.quieto&&H().vivo&&!A.enRemate();
      if(e.col){if(libreA&&e.cd<=0&&gap<=0)empieza(e,escoge(e,d))}
      else if(libreA&&e.v===4&&d<3.4&&e.cBr<=0&&e.cd>.2){brinca(e)}
      else if(libreA&&e.cd<=0&&gap<=0&&Math.abs(angulo(a-e.yaw))<.5&&!(todos.some(o=>o!==e&&o.v>=4&&o.est==='ataque'&&o.at.tipo==='rojo'&&!o.dado))){let n=escoge(e,d);if(n==='lluvia5'){e.cd=1;gap=.6;llueve(5);J.son.lanza()}else if(e.v===5&&n==='barre'&&d>2.4){const s=3.6*v;sx=dx/d*s;sz=dz/d*s;e.n--}else empieza(e,n)}
      else if(act){if(e.v===4){const r=d-(C.fas===1?10.5:8.6),s=Math.abs(r)>.6?lim(r*1.2,-2.8,2.4):0;sx=dx/d*s+dz/d*e.lado*1.5;sz=dz/d*s-dx/d*e.lado*1.5;if(Math.random()<dt*.35)e.lado*=-1}
        else{const r=d-(C.fas===1&&e.cd<1.2?8.2:e.cd<=.6?2.1:3.8),s=Math.abs(r)>.3?lim(r*1.6,-1.6,3.6):0;sx=(dx/d*s+dz/d*e.lado*.9)*v;sz=(dz/d*s-dx/d*e.lado*.9)*v;if(Math.random()<dt*.3)e.lado*=-1}
        const o=otra(e);if(vivo(o)){const x=e.pos.x-o.pos.x,z=e.pos.z-o.pos.z,m=Math.hypot(x,z)||.01;if(m<2.2){sx+=x/m*(2.2-m)*2.4;sz+=z/m*(2.2-m)*2.4}}}}
    else if(e.est==='ataque'){const B=e.at,t=e.t*v,n=e.atN;const sigue=n==='luna'?1.72:n==='estocada'?.80:n==='asalto'?.90:B.imp-.12;if(t<sigue)e.yaw+=lim(angulo(a-e.yaw),-(n==='luna'?2.6:6)*dt,(n==='luna'?2.6:6)*dt);
      if(!e.avi&&t>=B.luz){e.avi=1;const ro=B.tipo==='rojo',q=fx.destello(e.v===4?e.arcoP:e.punta,ro?2.6:1.9,ro?'#ff4a2a':'#ffd45a',.42,ro?.785:0);q.sigue=e.v===4?e.arcoP:e.punta;J.son.alerta(ro);J.ayuda&&J.ayuda(ro);J.aviso&&J.aviso(e.cab,ro);if(n==='luna')J.consejoLuna&&J.consejoLuna()}
      if(n==='luna'){e.lu=largo(e.pos,e.yaw);if(t>.5&&t<B.imp){lin.visible=true;lin.position.set(e.pos.x+Math.sin(e.yaw)*.6,.045,e.pos.z+Math.cos(e.yaw)*.6);lin.rotation.y=e.yaw;lin.scale.set(1.5,1,e.lu-.6);mA.uniforms.k.value=suave((t-.5)/(B.imp-.5));mA.uniforms.a.value=(t>sigue?.75+.25*Math.sin(t*50):.75)*suave((t-.5)/.2);if(Math.random()<dt*50)fx.iman(T.copy(e.arcoP).add(U.set(entre(-1,1),entre(-.6,1),entre(-1,1))).clone(),()=>e.arcoP,'#bcd8ff')}}
      if(n==='asalto'&&t>.92&&t<1.56&&!e.ch){const g=C.furiosa===e?1.1:1,x=e.pos.x+Math.sin(e.yaw)*.9,z=e.pos.z+Math.cos(e.yaw)*.9,c=J.bos.cols.find(c=>c.viva&&Math.hypot(c.x-x,c.z-z)<1.15);if(Math.random()<dt*50)fx.polvo(e.pos,2,1.6,.6,'#d7ecf7',.4);
        if(c){e.ch=1;tumba(c,4);e.vida-=120;if(e.vida<=0)return rinde(e);J.dice('¡Contra la columna!');J.son.golpazo();J.lento(.3,.5);return aturde(e,1)}
        if(Math.hypot(x,z)<13.2){const s=(d>1.2||e.dado?15:4)*v*g;sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s}if(!e.dado&&d<B.rad&&Math.abs(angulo(a-e.yaw))<1.1){e.dado=1;pega(e,dx,dz,d)}}
      if(n==='estocada'&&t>.82&&t<1.12){const s=(d>1.2||e.dado?13:4)*v;sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s;if(!e.dado&&d<B.rad&&Math.abs(angulo(a-e.yaw))<1.1){e.dado=1;pega(e,dx,dz,d)}cruce(e,T.set(e.pos.x+Math.sin(e.yaw),0,e.pos.z+Math.cos(e.yaw)),.7)}
      else if((n==='barre'||n==='cruz'||n==='martillo')&&t>B.imp-.26&&t<B.imp){const s=lim((d-1.5)/.2,0,n==='martillo'?10:7);sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s}else if(n==='giro'&&t>.7&&t<1.3){const s=lim((d-1.3)/.3,0,3.4);sx=dx/d*s;sz=dz/d*s}
      if(!e.dado&&t>=B.imp){e.dado=1;if(n!=='asalto')suelta(e,n,B,dx,dz,d,a)}
      if(B.imp2&&!e.dado2&&t>=B.imp2){e.dado2=1;J.son.zum(1);if(d<B.rad)pega(e,dx,dz,d)}
      if(B.sig&&t>=1.0&&e.est==='ataque'&&d<3.4&&(e.n%2||f)){empieza(e,B.sig);e.cd=0}
      else if(e.est==='ataque'&&t>=B.T){e.cd=B.cd*Math.max(.88,J.dif.pausa)*(f?.62:1)*entre(.8,1.25);cambia(e,'quieto',.25);if(n==='patada')brinca(e)}}
    else if(e.est==='salta'){const k=Math.min(1,e.t/e.saT);e.pos.lerpVectors(e.s0,e.sa,k*(2-k)*.6+k*.4);e.alto=mez(e.a0||0,e.sc?e.sc.top:0,k)+Math.sin(k*Math.PI)*(1.0+e.saT*(e.sc?1.8:1.0));e.yaw+=lim(angulo(a-e.yaw),-9*dt,9*dt);if(k>=1){if(e.sc&&e.sc.viva){e.col=e.sc;e.alto=e.sc.top;e.nT=0}else e.alto=e.sc?.01:0;fx.polvo(e.pos,8,3,.8);J.son.pisada&&J.son.pisada(.3);e.cd=Math.min(e.cd,.5);cambia(e,'quieto',.2)}}
    else if(e.est==='apoya'){e.yaw+=lim(angulo(a-e.yaw),-5*dt,5*dt);if(e.t>1.75){e.cd=1.1;cambia(e,'quieto',.25)}}
    else if(e.est==='impulso')vuelo(e,dt,a);
    else if(e.est==='herido'){if(e.t>e.lar)cambia(e,'quieto',.2)}
    else if(e.est==='aturdido'){if(e.t>3.6){cambia(e,'quieto',.3);e.cd=.4}}
    else if(e.est==='alza'){if(e.t>1.15){e.cd=.6;cambia(e,'quieto',.3);if(e.v===4)brinca(e)}}
    if(e.alto>0&&!e.col&&e.est!=='salta'&&e.est!=='impulso'){e.vy=(e.vy||0)+22*dt;e.alto-=e.vy*dt;if(e.alto<=0){e.alto=0;if(e.vy>4){fx.polvo(e.pos,10,3.5,1);J.son.piedra(.6);J.sacude(.4)}e.vy=0}}else e.vy=0;
    if(e.col){e.vel.set(0,0,0);e.pos.x=e.col.x;e.pos.z=e.col.z;e.alto=e.col.top}
    if(e.qT>0&&vivo(e)&&e.est!=='remate'){e.qT-=dt;e.vida-=11*(J.pod&&J.pod.brasa?1.8:1)*dt;if(Math.random()<dt*22)fx.brasa(e.pecho,'#ff8a2a',1.1);if(e.vida<=0)rinde(e)}
    if(e.est==='remate'||e.est==='salta'||e.est==='impulso'||e.col){e.vel.set(0,0,0);return}
    if(e.est==='ataque'&&(sx||sz))e.vel.set(sx,0,sz);else{e.vel.x=amor(e.vel.x,sx,8,dt);e.vel.z=amor(e.vel.z,sz,8,dt)}e.imp.multiplyScalar(Math.exp(-6*dt));e.pos.x+=(e.vel.x+e.imp.x)*dt;e.pos.z+=(e.vel.z+e.imp.z)*dt;J.limite(e.pos,.3)};
  const pega=(e,dx,dz,d)=>{const B=e.at,r=H().recibe(B.d,e.pos,B.tipo,B.f||6);if(r===2){e.pois+=e.v===5?42:55;e.imp.set(-dx/d*5,0,-dz/d*5);e.gol=.8;if(e.pois>=100)aturde(e);else{cambia(e,'herido',.06);e.lar=.85;e.cd=.5}}return r};
  const llueve=n=>{const h=H();for(let i=0;i<n;i++){const a=entre(0,6.28),r=i?entre(1.6,4.2):0;T.set(h.pos.x+Math.sin(a)*r+h.v.x*(i?0:.35),0,h.pos.z+Math.cos(a)*r+h.v.z*(i?0:.35));J.limite(T,.4);C.lluvia(T,1.05+i*.14,AT.lluvia.d)}};
  function suelta(e,n,B,dx,dz,d,a){const h=H(),f=C.furiosa===e;
    if(n==='flecha'||n==='triple'){J.son.lanza();const p=e.arcoP.clone();T.set(h.pos.x+h.v.x*.16-p.x,1.15-p.y,h.pos.z+h.v.z*.16-p.z).normalize();for(const g of n==='triple'?[-.24,0,.24]:f?[-.05,.05]:[0])dispara(e,p,T.clone().applyAxisAngle(UP,g),B.d);fx.destello(p,.7,'#dcecff',.12)}
    else if(n==='lluvia'){J.son.lanza();for(let i=0;i<3;i++)fx.chispas(e.arcoP,6,'#cfe2ff',4,{dir:V(0,2,0)});llueve(f?7:5)}
    else if(n==='hielera'){J.son.hielo(1);J.sacude(.35);const s0=e.v===5?1.5:2;for(let i=0;i<9;i++)brota(T.set(e.pos.x+Math.sin(e.yaw)*(s0+i*1.2),0,e.pos.z+Math.cos(e.yaw)*(s0+i*1.2)),e,B.d,.05+i*.075,1+.02*i)}
    else if(n==='cepo'){J.son.hielo(1);J.sacude(.3);const p=V(h.pos.x+h.v.x*.45,0,h.pos.z+h.v.z*.45);J.limite(p,.2);fx.aviso(p,1.7,.85);J.tras(.85,()=>{if(!act)return;for(let i=0;i<5;i++){const g=i*1.257;brota(T.set(p.x+Math.sin(g)*1.25,0,p.z+Math.cos(g)*1.25),e,0,i*.02,.55)}fx.onda(p,2.4,'#a5dcf5',.35);J.son.hielo(1.1);const H0=H();if(H0.vivo&&Math.hypot(H0.pos.x-p.x,H0.pos.z-p.z)<1.7&&H0.inv<=0){H0.recibe(B.d,p,'suelo',0);if(H0.vivo){H0.congela(1.5);J.consejo2('cepo')}}});J.tras(.55,()=>{const o=todos[4];if(act&&vivo(o)&&o.est==='quieto'){vozT=0;di('r8',4);empieza(o,'flecha')}})}
    else if(n==='glaciar'){J.son.hielo(1.2);J.sacude(.6);const p=e.pos.clone();fx.onda(p,3,'#a5dcf5',.5);fx.grieta(p,2.2,.2);const g0=Math.random()*6.28;[[2.4,6,.05],[4.6,9,.60],[6.9,12,1.15]].forEach(([r,m,t],j)=>{const hu=g0+j*2.1;for(let i=0;i<m;i++){const g=i/m*6.283+j*.3;if(Math.abs(angulo(g-hu))<.62)continue;const q=V(p.x+Math.sin(g)*r,0,p.z+Math.cos(g)*r);if(J.bos.dist(q.x,q.z)>.3)continue;brota(q,e,B.d,t,1.05)}});J.tras(.5,()=>J.son.hielo(.9));J.tras(1.05,()=>J.son.hielo(1))}
    else if(n==='martillo'){const p=V(e.pos.x+Math.sin(e.yaw)*1.7,0,e.pos.z+Math.cos(e.yaw)*1.7);fx.polvo(p,12,4,1.2);fx.grieta(p,2.0,0);fx.onda(p,3.2,'#a5dcf5',.4);J.son.piedra(.9);J.son.hielo(.8);J.sacude(.7);for(let i=0;i<7;i++){const g=i*.9;brota(T.set(p.x+Math.sin(g)*1.35,0,p.z+Math.cos(g)*1.35),e,0,.02+i*.012,.85)}if(Math.hypot(h.pos.x-p.x,h.pos.z-p.z)<2.1)h.recibe(B.d,e.pos,'rojo',B.f)}
    else if(n==='luna'){lin.visible=false;const L=e.lu,p=e.arcoP;rT=.42;ray.visible=true;ray.position.copy(p);ray.rotation.set(0,e.yaw,0);ray.scale.set(.20,.20,L);J.son.lanza();J.son.trueno();J.sacude(.6);J.lento(.5,.12);fx.destello(p,1.5,'#dcecff',.2);const x=Math.sin(e.yaw),z=Math.cos(e.yaw);for(let s=1;s<L;s+=1.3)fx.chispas(T.set(e.pos.x+x*s,1.3,e.pos.z+z*s),2,'#bcd8ff',3);T.set(e.pos.x+x*L,1.2,e.pos.z+z*L);fx.chispas(T,30,'#dcecff',9);fx.rocas(T,8,'#b5ae9f',5,.14);
      const o=otra(e);if(sobre(e.pos,e.yaw,L,h.pos)<.85)h.recibe(B.d,e.pos,'rojo',10);if(vivo(o)&&o.est!=='remate'&&sobre(e.pos,e.yaw,L,o.pos)<.95)estorba(e,o)}
    else{J.son.zum(n==='giro'?1:0);const da=Math.abs(angulo(a-e.yaw));if(d<B.rad&&(B.todo||da<1.15))pega(e,dx,dz,d);if(n!=='patada')cruce(e,T.set(e.pos.x+Math.sin(e.yaw)*1.2,0,e.pos.z+Math.cos(e.yaw)*1.2),.7)}}

  // ---- los dos momentos especiales: la noche blanca a media vida y los ataques en pareja
  let duT=11,duN=0,torT=0;
  const entraTor=()=>{C.fas=1;torT=44;gap=2.6;duT=10;lin.visible=false;for(const f of FL)if(f.e===2){f.e=0}for(const v of [4,5]){const e=todos[v];if(e.est!=='aturdido'){brinca(e);e.cd=2.4+(v===5?1.2:0)}e.cerT=0}
    J.clima.tormenta_(1);J.son.trueno();J.son.carga();J.relampago();J.sacude(.8);J.vibra([40,60,120]);J.son.nivel(3);H().inv=Math.max(H().inv,1);J.titulo('La noche blanca','Apagaron el fuego. Enciende los braseros');vozT=0;di('r7',5);J.tras(1.9,()=>{vozT=0;di('s6',5)});J.consejo2('fuego')};
  const acabaTor=n=>{C.fas=2;J.clima.tormenta_(0);J.son.nivel(2);if(n){J.dice('El fuego las descubre');J.son.golpazo();J.sacude(.7);H().vida=Math.min(H().max,H().vida+20);for(const v of [4,5]){const e=todos[v];if(vivo(e)&&e.est!=='remate'){if(e.est==='salta')e.alto=.01;aturde(e,1)}}}};
  const libre2=()=>vivo(todos[4])&&vivo(todos[5])&&todos[4].est==='quieto'&&todos[5].est==='quieto'&&!A.enRemate()&&H().vivo&&!J.quieto;
  // 1: Skadi le congela los pies y Artemisa dispara. 2: Artemisa sube a la lanza y salta por encima
  function duo(n){const a=todos[4],s=todos[5];gap=n===1?2.6:3.2;a.cd=Math.max(a.cd,2.4);if(n===1){empieza(s,'cepo');gap=2.4;return}
    cambia(s,'apoya',.18);cambia(a,'impulso',.12);a.s0=a.pos.clone();a.ya=0;vozT=0;di('s7',5);J.son.zum(0);const h=H().pos,dx=h.x-s.pos.x,dz=h.z-s.pos.z,d=Math.hypot(dx,dz)||1;a.i1=V(s.pos.x+dx/d*.55,0,s.pos.z+dz/d*.55);const L=Math.min(d+5.5,14);a.i2=V(s.pos.x+dx/d*L,0,s.pos.z+dz/d*L);J.limite(a.i2,1)}
  const vuelo=(e,dt,a)=>{const t=e.t,h=H().pos;e.yaw+=lim(angulo(a-e.yaw),-8*dt,8*dt);if(t<.55){const k=t/.55;e.pos.lerpVectors(e.s0,e.i1,k);e.alto=k*1.15+Math.sin(k*3.1416)*1.1}
    else if(t<.8)e.alto=1.15-(t<.68?.10:0);
    else{const k=Math.min(1,(t-.8)/1.6);if(!e.ya){e.ya=1;fx.onda(e.i1,3,'#a5dcf5',.4);J.son.zum(1);J.sacude(.3);const q=fx.destello(e.arcoP,2,'#ffd45a',.42);q.sigue=e.arcoP;J.son.alerta(0);J.aviso&&J.aviso(e.cab,0);J.consejo2('aire')}
      e.pos.lerpVectors(e.i1,e.i2,k);e.alto=mez(1.15,0,k)+Math.sin(k*3.1416)*3.9;if(e.ya===1&&t>1.45){e.ya=2;J.son.lanza();fx.chispas(e.arcoP,16,'#cfe2ff',6);fx.destello(e.arcoP,1,'#dcecff',.15);for(let i=0;i<8;i++){const g=i*.785,r=i%2?2.6:1.5;T.set(h.x+Math.sin(g)*r,0,h.z+Math.cos(g)*r);J.limite(T,.3);C.lluvia(T,.75+i*.05,12)}T.set(h.x,0,h.z);C.lluvia(T,.70,14)}
      if(k>=1){e.alto=0;fx.polvo(e.pos,10,3.4,.9);J.son.pisada&&J.son.pisada(.5);e.cd=1.4;cambia(e,'quieto',.22)}}};
  const guion=dt=>{if(!act||J.quieto||!H().vivo)return;const a=todos[4],s=todos[5];if(!a||!s)return;
    if(C.fas===0&&vivo(a)&&vivo(s)&&!A.enRemate()&&a.est!=='remate'&&s.est!=='remate'&&a.est!=='alza'&&s.est!=='alza'){const x=a.vida/a.max,y=s.vida/s.max;if(Math.min(x,y)<=.52||x+y<=1.25)entraTor()}
    if(C.fas===1){torT-=dt;const n=J.clima.prendidos;if(n>=3)acabaTor(1);else if(torT<0)acabaTor(0)}
    if(!C.furiosa&&(duT-=dt)<0&&gap<=0&&libre2()){const d=a.pos.distanceTo(s.pos);duN++;duo(C.fas===1||duN%2?1:2);duT=entre(13,18)*Math.max(.88,J.dif.pausa)}};

  // ---- animación
  const cu=(m,t)=>{let i=0;while(i<m.length-2&&t>=m[i+1][0])i++;const a=m[i],b=m[i+1];return mez(a[1],b[1],lim((t-a[0])/(b[0]-a[0]),0,1))};
  C.pose=e=>{const Q=e.Q,B0=e.v===4?GA:GS,vv=J.dif.vel*(C.furiosa===e?1.12:1),v=Math.hypot(e.vel.x,e.vel.z);let o;e.tensa=0;
    if(e.est==='ataque'){const t=e.t*vv,B=e.at;if(B.k){o=copia(cuadro(Q,B.k,t,B0));if(e.v===4&&e.atN!=='patada'){e.tensa=e.atN==='hielera'?0:t>.28&&t<B.imp?1:0}}else{clip(Q,B.clip,cu(B.m,t)/30);Q.dos=[B.dos||0];Q.c=[-.05,0,0];o=Q}}
    else if(e.est==='salta')o=copia(SAL);else if(e.est==='apoya'){o=copia(APO);const s=e.t>.55&&e.t<.8?-.10:e.t>=.8&&e.t<1.0?.14:0;o.R[1]+=s;o.L[1]+=s;o.h[1]+=s*.7}
    else if(e.est==='impulso'){const t=e.t;if(t<.8||t>2.05)o=copia(SAL);else{o=copia(t<1.45?AP1:AP2);o.t[0]=.45;o.c[0]=.25;o.fI=SAL.fI.slice();o.fD=SAL.fD.slice();e.tensa=t<1.45?1:0}}else if(e.est==='rendida'){o=copia(REN);o.t[0]+=Math.sin(J.t*2.2)*.03}
    else if(e.est==='herido'){clip(Q,e.v===4?'golpeA':'golpeB',Math.min(e.t*(.6/e.lar)+.05,.8));Q.dos=[0];Q.c=[.1,0,.1];Q.a=B0.a;Q.b=B0.b;o=Q}
    else if(e.est==='aturdido'){const s=Math.sin(e.t*4.5)*.08;o=copia(TAM);o.t[0]+=s;o.t[1]-=s;o.h[0]+=s*.4;if(e.v===5){o.a=[-.1,.1,.99]}}
    else if(e.est==='alza'){clip(Q,'muere',Math.max(.05,2.3*(1-suave(e.t/1.1))));const k=1-suave((e.t-.35)/.5);Q.a=[mez(B0.a[0],-.95,k),mez(B0.a[1],.05,k),mez(B0.a[2],.3,k)];Q.b=B0.b;Q.dos=[0];Q.c=[0,0,0];o=Q}
    else{o=copia(B0);const s=Math.sin(J.t*1.8+e.v);o.h[1]+=s*.008;o.t[0]+=s*.018;o.R[1]+=s*.008;o.L[1]+=s*.008;
      if(v>.25){const n=v>3.4?'corre':v>2.1?'trota':'anda',l=V(e.vel.x,0,e.vel.z).applyAxisAngle(UP,-e.yaw),at=l.z<-.2?-1:1;e.fas=(e.fas+at*J.dt*v/(n==='anda'?1.5:n==='trota'?3.1:4.2)+1)%1;clip(Q,n,e.fas*dur(n));const k=lim(v/1.1,0,1);
        for(const q of ['h','hr','fI','fD','kI','kD','yF'])o[q]=o[q].map((x,i)=>mez(x,Q[q][i],k));o.h[1]-=e.v===5?.07:.03;const g=lim(Math.atan2(l.x,Math.abs(l.z)+.001),-.9,.9)*at*k*lim(Math.abs(l.x)/v,0,1);o.hr[1]+=g*.6;o.t[1]-=g*.5+o.hr[1]*.4;o.yF=o.yF.map(x=>x+g*.6);o.kI[0]+=g*.5;o.kD[0]+=g*.5}}
    return o};
  // gestos: parpadeo, esfuerzo al pegar, dolor, y la boca con la voz de cada una. De lejos sólo quedan los ojos
  const rostro=(e,dt)=>{const cp=J.cam.position,d=cp.distanceTo(e.cab)/(e.esc>2?e.esc:1),ce=d<5.5,c=e.car||(e.car=[0,0,0,0]);for(const m of e.o.cerca)m.visible=ce;
    e.o.mp.userData.uCara.value=amor(e.o.mp.userData.uCara.value,J.cine&&J.cine.activa?.30*lim((4-d)/2,0,1):.05,6,dt);e.o.mo.userData.u.uLu.value=(e.est==='ataque'||C.furiosa===e?1.9:1.1)*(e.est==='rendida'?.55:1)*(e.luO||1);
    if((e.parp=(e.parp??2)-dt)<0){e.parp=1.8+Math.random()*3.2;e.parT=0}e.parT=(e.parT??9)+dt;const pk=e.parT<.17?Math.sin(e.parT/.17*Math.PI)**.7:0;
    let fu=e.v===7?.5:.18,dl=0,ab=0,oj=pk;const s=e.est;
    if(s==='ataque'){const k=lim(1-Math.abs(e.t-e.at.imp)/.5,0,1);fu=.35+.65*k;ab=e.at.d>14?.6*k*k:.1*k}else if(s==='herido'){dl=1-lim(e.t/.6,0,1);ab=.4*dl}else if(s==='aturdido'||s==='remate'){dl=.8;ab=.25+.08*Math.sin(J.t*7);oj=Math.max(oj,.25)}
    else if(s==='rendida'){dl=.65;ab=.10+.06*Math.sin(J.t*4.5);fu=0}else if(s==='alza')dl=.6;else if(C.furiosa===e)fu=.7;
    const b=J.boca({4:'r',5:'s',7:'p',8:'q'}[e.v]);if(b>.05){ab=Math.max(ab*.4,b*.85);dl*=.75;fu=Math.max(fu,s==='rendida'?0:.35)}
    const w=[oj,ab,fu*(1-dl*.6),dl],r=[pk>0?60:14,b>.05?30:16,12,12];for(let i=0;i<4;i++){c[i]=amor(c[i],w[i],r[i],dt);if(d<9)for(const m of e.o.cara)m.morphTargetInfluences[i]=i===0&&c[2]+c[3]>.1?Math.max(0,c[0]-(c[2]*.3+c[3]*.45)*c[0]):c[i]}};
  // capa, trenza, arco, cuerda y flecha puesta
  C.viste=(e,dt)=>{rostro(e,dt);const h=e.h,w=e.o.arma,S=e.esc;w.visible=e.o.raiz.visible&&!e.sinArma;
    if(e.v===4){(e.arcoP||(e.arcoP=V())).set(.018,-.078,0).applyMatrix4(h.maI.matrixWorld);if(e.est!=='rendida'){const P=e.P,c=Math.cos(e.yaw),s=Math.sin(e.yaw),D=(a,o)=>o.set(a[0]*c+a[2]*s,a[1],a[2]*c-a[0]*s).normalize(),y=D(P.a,V()),z=D(P.b,V());if(e.tensa){z.set(e.arcoP.x-e.mano.x,e.arcoP.y-e.mano.y,e.arcoP.z-e.mano.z).normalize()}const x=V().crossVectors(y,z).normalize();y.crossVectors(z,x);w.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z));w.position.copy(e.arcoP)}
      else{const k=suave((e.t-.1)/.4);w.position.lerp(T.set(e.pos.x+Math.cos(e.yaw)*.55+Math.sin(e.yaw)*.3,.05,e.pos.z-Math.sin(e.yaw)*.55+Math.cos(e.yaw)*.3),k*.3);w.quaternion.slerp(q.setFromEuler(new THREE.Euler(Math.PI/2,0,e.yaw+1.2)),k*.3)}
      w.scale.setScalar(S);w.updateMatrixWorld();const m=e.tensa?w.worldToLocal(T.copy(e.mano)):T.set(0,0,-.13);e.o.cuerda.forEach((c,i)=>{const s=i?-1:1;c.position.set(0,PT[0]*s,PT[1]);U.copy(m).sub(c.position);c.scale.set(1,U.length(),1);c.quaternion.setFromUnitVectors(UP,U.normalize())});
      const fl=e.o.fle;fl.visible=!!e.tensa;if(e.tensa){U.subVectors(e.arcoP,e.mano).normalize();fl.position.copy(e.mano).addScaledVector(U,.86);apunta(fl,U)}e.punta.copy(e.arcoP)}
    else if(e.est==='rendida'){const k=suave((e.t-.1)/.4);w.position.lerp(T.set(e.pos.x-Math.cos(e.yaw)*.6,.05,e.pos.z+Math.sin(e.yaw)*.6),k*.3);w.quaternion.slerp(q.setFromEuler(new THREE.Euler(Math.PI/2,0,-e.yaw)),k*.3)}
    else e.punta.copy(e.mano).addScaledVector(U.set(0,1,0).applyQuaternion(w.quaternion),1.45*S);
    const g=e.pe||(e.pe=[0,0,0,0]),c=Math.cos(e.yaw),s=Math.sin(e.yaw),vx=e.vel.x*c-e.vel.z*s,vz=e.vel.x*s+e.vel.z*c,vi=J.t*2.4+e.v,tx=lim(vz*.10+.07+.05*Math.sin(vi)*Math.sin(vi*.37)-(e.alto?.35:0),-.10,.85),tz=lim(-vx*.09+.05*Math.sin(vi*.8),-.5,.5);
    for(let k=dt;k>1e-6;k-=1/60){const d=Math.min(k,1/60);g[2]+=((tx-g[0])*70-g[2]*8)*d;g[3]+=((tz-g[1])*70-g[3]*8)*d;g[0]=lim(g[0]+g[2]*d,-.12,1);g[1]=lim(g[1]+g[3]*d,-.6,.6)}
    h.capa1.rotation.set(Math.max(0,g[0])*.45,0,g[1]*.35);h.capa2.rotation.set(g[0]*.45+g[2]*.02,0,g[1]*.4);h.capa3.rotation.set(g[0]*.35+g[2]*.03+.05*Math.sin(vi*2.3),0,g[1]*.4);h.tr1.rotation.set(Math.max(0,g[0])*.35,0,g[1]*.4);h.tr2.rotation.set(g[0]*.4,0,g[1]*.5);h.tr3.rotation.set(g[0]*.4+g[2]*.03,0,g[1]*.5)};

  C.entra=()=>{act=false;C.fas=0;duT=11;duN=0;J.bos.repara();J.clima.limpia();for(const v of [4,5])todos[v].col=todos[v].sc=null;C.furiosa=null;gap=1.6;fin=0;turno=0;for(const v of [4,5]){const e=todos[v];e.max=e.vida=v===4?2250:2800;e.sinArma=0;e.est='quieto';e.t=0;e.pois=e.alto=e.nG=e.qT=e.gol=0;e.n=v===4?0:-1;e.cBr=2;e.cd=v===4?1.2:2.4;e.vel.set(0,0,0);e.imp.set(0,0,0);e.fuera=0;e.esco=0;e.pos.set(v===4?-4.6:3.2,0,v===4?-6.5:-4.8);e.yaw=Math.atan2(H().pos.x-e.pos.x,H().pos.z-e.pos.z);e.P=copia(v===4?GA:GS);e.prev=copia(e.P);e.o.raiz.visible=e.o.arma.visible=true}};
  C.pelea=()=>{act=true};
  C.limpia=()=>{act=false;C.fas=0;if(J.cap===2&&J.clima){J.bos.repara();J.clima.limpia()}for(const v of [4,5])if(todos[v])todos[v].col=null;C.furiosa=null;vozT=0;for(const f of FL){f.e=0;f.m.visible=false}for(const e of ES){e.t=9;e.m.visible=false}lin.visible=ray.visible=false;if(todos[4]&&todos[4].o.fle)todos[4].o.fle.visible=false};
  C.paso=dt=>{J.dt=dt;gap-=dt;vozT-=dt;guion(dt);pasoF(dt);pasoE(dt);if(rT>0){rT-=dt;const k=lim(rT/.42,0,1);mR.uniforms.a.value=k*k;mR.uniforms.t.value=J.t;ray.scale.x=ray.scale.y=.10+.16*k;if(rT<=0)ray.visible=false}};
  C.rostro=rostro;C.tumba=tumba;C.tormenta=entraTor;C.duo=duo;C.vuelan=()=>FL.filter(f=>f.e===1);C.estorba=estorba;C.aturde=aturde;C.empieza=empieza;C.brinca=brinca;C.rinde=rinde;
  return C}
