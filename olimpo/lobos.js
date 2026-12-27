// Lobos de escarcha de Skadi: rodean, saltan por turnos y se quiebran en hielo al caer.
import * as THREE from 'three';
import {Forja,loft,bola,cono,cil,M,hacia,material} from './forma.js';
import {V,esqueleto,vestir,pon,mira,ik,lim,mez,suave,amor,angulo} from './huesos.js';
const PI2=Math.PI*2,ACO=M(0,0,0,Math.PI/2); // acuesta un loft: su altura pasa a ser el largo del cuerpo
// [largo, alto, medio ancho, medio alto]
const CUE=[[-.68,.80,.05,.07],[-.60,.80,.13,.15],[-.42,.79,.172,.20],[-.15,.78,.150,.182],[.08,.76,.178,.232],[.28,.76,.196,.268],[.45,.83,.180,.250],[.60,.93,.148,.200],[.74,1.04,.126,.165],[.84,1.11,.09,.11]];
const CAB=[[.70,1.10,.10,.11],[.79,1.135,.138,.132],[.885,1.135,.134,.120],[.955,1.105,.092,.090],[1.02,1.082,.066,.068],[1.095,1.070,.056,.054],[1.135,1.064,.034,.034]];
const MAN=[[.88,1.035,.062,.032],[.97,1.016,.050,.026],[1.05,1.012,.040,.020],[1.085,1.014,.018,.012]];
const DEF={cad:[null,0,.80,-.42],lomo:['cad',0,.82,-.10],pecho:['lomo',0,.82,.24],cuello:['pecho',0,.92,.50],cabeza:['cuello',0,1.08,.76],boca:['cabeza',0,1.05,.90],
  cola1:['cad',0,.84,-.64],cola2:['cola1',0,.70,-.80],cola3:['cola2',0,.55,-.93],
  hoI:['pecho',.125,.74,.32],ceI:['hoI',.125,.44,.32],paI:['ceI',.125,.12,.32],hoD:['pecho',-.125,.74,.32],ceD:['hoD',-.125,.44,.32],paD:['ceD',-.125,.12,.32],
  muI:['cad',.12,.76,-.44],roI:['muI',.12,.46,-.44],taI:['roI',.12,.17,-.44],muD:['cad',-.12,.76,-.44],roD:['muD',-.12,.46,-.44],taD:['roD',-.12,.17,-.44]};
const EJE=[['cad',-.45],['lomo',-.08],['pecho',.30],['cuello',.56],['cabeza',.80]];
const wE=(x,y,z)=>{if(z<=EJE[0][1])return{cad:1};for(let i=0;i<EJE.length-1;i++){const [a,p]=EJE[i],[b,q]=EJE[i+1];if(z<q){const k=suave((z-p)/(q-p));return{[a]:1-k,[b]:k}}}return{cabeza:1}};
const h1=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
let MOL=null;
function molde(){
  if(MOL)return MOL;const f=new Forja(Object.keys(DEF)),L=l=>loft(l.map(([z,y,a,b])=>[0,z,-y,a,b,2.2]),16);
  const pelo=new THREE.Color('#8d9bab'),claro=new THREE.Color('#d5dee6'),osc=new THREE.Color('#4d5a6c'),tono=(x,y,z)=>{const u=lim((y-.62-.25*suave((z-.4)/.5))/.40,0,1);return claro.clone().lerp(pelo,suave(u*2)).lerp(osc,suave(u*2-1)*.85).multiplyScalar(.86+.28*h1(Math.round(x*40),Math.round(z*30)))};
  const P={rug:.95,tx:'lana',te:1.6};
  f.mete(L(CUE),{m:ACO,h:wE,t:tono,...P});f.mete(L(CAB),{m:ACO,h:'cabeza',t:(x,y,z)=>tono(x,y,z).lerp(claro,.45*suave((z-.92)/.12)*suave((1.12-y)/.05)),...P});
  f.mete(L(MAN),{m:ACO,h:'boca',c:'#c3ccd4',...P});f.mete(loft([[0,.91,-1.034,.036,.008],[0,1.05,-1.026,.024,.006]],10),{m:ACO,h:'boca',c:'#5b2f38',rug:.4});
  f.mete(bola(.026,10,8),{m:M(0,1.083,1.135,0,0,0,1.15,.85,.8),h:'cabeza',c:'#14161b',rug:.25});
  for(const s of [-1,1]){
    f.mete(bola(.017,8,6),{m:M(s*.077,1.152,.945,0,s*.5,0,1.05,.70,.7),h:'cabeza',c:'#a8f2ff',luz:1.6});
    f.mete(cono(.030,.075,5),{m:hacia([s*.070,1.184,.930],[s*.2,.25,-1],[1,1,.45]),h:'cabeza',c:'#3c4757',...P});
    f.mete(loft([[0,0,0,.048,.026],[0,.07,-.004,.040,.018],[0,.14,-.012,.010,.006]],8),{m:M(s*.080,1.205,.835,-.20,0,-s*.22),h:'cabeza',c:'#56637a',...P});
    f.mete(loft([[0,.012,.016,.026,.006],[0,.09,.006,.014,.004]],6),{m:M(s*.080,1.205,.837,-.20,0,-s*.22),h:'cabeza',c:'#c9a9ac',rug:.8});
    for(const [z,l] of [[1.105,.042],[1.07,.022],[1.04,.022],[1.01,.022]])f.mete(cono(.0085,l,5),{m:M(s*(.024+(1.135-z)*.22),1.036-l*.3,z,Math.PI),h:'cabeza',c:'#e8e4d6',rug:.35});
    for(const [z,l] of [[1.065,.036],[1.03,.020],[1.00,.020]])f.mete(cono(.0075,l,5),{m:M(s*(.018+(1.085-z)*.22),1.036+l*.2,z),h:'boca',c:'#e8e4d6',rug:.35});
    // patas: en reposo cuelgan derechas; la cinemática las dobla
    const b=s>0?'I':'D',pa=(a,c,k,y)=>(x,yy)=>{const t=suave((y+.05-yy)/.10);return{[a]:1-t,[c]:t}},tp=(x,y,z)=>pelo.clone().lerp(osc,.65*suave((y-.05)/.45)).multiplyScalar(.80+.30*h1(Math.round(x*50),Math.round(y*34))),q=(an,h,x,z)=>f.mete(loft(an.map(([y,a,c,d=0])=>[x,y,z+d,a,c]),10),{h,t:tp,...P});
    q([[.86,.03,.06],[.80,.070,.115],[.66,.066,.098],[.54,.052,.066],[.44,.042,.050]],pa('ho'+b,'ce'+b,0,.44),s*.125,.32);q([[.47,.040,.048],[.36,.036,.042],[.20,.029,.032],[.12,.032,.036],[.09,.030,.034]],pa('ce'+b,'pa'+b,0,.12),s*.125,.32);
    q([[.88,.04,.09],[.80,.082,.150],[.66,.078,.130],[.54,.056,.078],[.46,.046,.056]],pa('mu'+b,'ro'+b,0,.46),s*.12,-.44);q([[.49,.046,.056],[.40,.048,.064],[.28,.034,.042],[.20,.029,.040],[.15,.024,.030]],pa('ro'+b,'ta'+b,0,.17),s*.12,-.44);q([[.215,.018,.020,-.030],[.185,.029,.044,-.012],[.13,.028,.034,-.002],[.04,.025,.027],[-.02,.028,.032],[-.05,.028,.032]],'ta'+b,s*.12,-.44);
    for(const [hu,x,y,z] of [['pa'+b,s*.125,.12,.32],['ta'+b,s*.12,-.05,-.44]]){f.mete(loft([[0,-.075,.030,.044,.062],[0,-.045,.030,.048,.066],[0,-.010,.012,.038,.048],[0,.02,0,.028,.032]],10),{m:M(x,y,z),h:hu,c:'#8794a4',...P});for(let k=0;k<4;k++)f.mete(cono(.0075,.038,4),{m:hacia([x+(k-1.5)*.021,y-.066,z+.098-(k%3?0:.012)],[0,-.35,1]),h:hu,c:'#a9dcee',rug:.2,tx:'hielo'})}
  }
  for(const [a,b,u,v] of [['cola1','cola2',[.84,-.62,.040],[.70,-.80,.062]],['cola2','cola3',[.70,-.80,.062],[.55,-.93,.060]],['cola3',null,[.55,-.93,.060],[.38,-1.02,.012]]]){const d=[0,v[0]-u[0],v[1]-u[1]],l=Math.hypot(...d);f.mete(loft([[0,-l*.5,0,u[2],u[2]],[0,0,0,(u[2]+v[2])/2+.006,(u[2]+v[2])/2+.006],[0,l*.5,0,v[2],v[2]]],9),{m:hacia([0,(u[0]+v[0])/2,(u[1]+v[1])/2],d),h:a,t:tono,...P})}
  // mechones: rompen la silueta y corren hacia atrás; el cuello lleva melena
  const mech=(l,n,sem,lar,anc,hue)=>{for(let k=0;k<n;k++){const u=h1(k,sem)*(l.length-1.001),i=Math.floor(u),t=u-i,A=l[i],B=l[i+1],z=mez(A[0],B[0],t),y=mez(A[1],B[1],t),rx=mez(A[2],B[2],t),ry=mez(A[3],B[3],t),a=h1(k,sem+1)*PI2,S=Math.sin(a),K=Math.cos(a),mel=suave((z-.22)/.2)*suave((.86-z)/.1),g=lar*(.7+.6*h1(k,sem+2))*(1+mel*.7),p=[S*rx*.95,y+K*ry*.95,z],d=[S*(.42+mel*.2),K*(.40+mel*.15)-.12,-1],o=new THREE.Vector3(...d).normalize();
      f.mete(cono(anc*(.8+.5*h1(k,sem+3))*(1+mel*.4),g,4),{m:hacia([p[0]+o.x*g*.38,p[1]+o.y*g*.38,p[2]+o.z*g*.38],d,[1,1,.5]),h:hue||((x,yy,zz)=>wE(x,yy,p[2])),t:tono,...P})}};
  mech(CUE,360,3,.125,.027);mech(CAB.slice(0,3),34,11,.085,.024,'cabeza');
  for(const s of [-1,1])for(const [hu,x,z,y0,y1] of [['ho',.125,.32,.80,.16],['mu',.12,-.44,.86,.22]])for(let k=0;k<44;k++){const y=mez(y0,y1,h1(k,z+s)),a=h1(k,z*3+s)*PI2,r=y>.5?(hu==='mu'?.115:.092)*(.62+.38*(y-.5)/.35):.043,fi=y>.5?1:.72,p=[s*x+Math.sin(a)*r*.7,y,z+Math.cos(a)*r];f.mete(cono(.026*fi,.115*fi,4),{m:hacia([p[0],p[1]-.04*fi,p[2]-.01],[Math.sin(a)*.34,-1,Math.cos(a)*.2-.38],[1,1,.5]),h:(y>(hu==='mu'?.47:.45)?hu:hu==='mu'?'ro':'ce')+(s>0?'I':'D'),t:(x,yy,z)=>pelo.clone().lerp(osc,.7*suave((yy-.05)/.45)).multiplyScalar(.8+.35*h1(k,s+9)),...P})}
  for(let k=0;k<34;k++){const t=k/33,c=k<17?'cola2':'cola3',y=mez(.80,.44,t),z=mez(-.67,-.99,t),a=k*2.4;f.mete(cono(.030,.15,4),{m:hacia([Math.sin(a)*.045,y,z+Math.cos(a)*.03],[Math.sin(a)*.4,-1,-.75],[1,1,.5]),h:c,t:tono,...P})}
  // espinas de hielo en el lomo
  for(let k=0;k<11;k++){const z=.58-k*.105,i=CUE.findIndex(c=>c[0]>z),A=CUE[i-1],B=CUE[i],t=(z-A[0])/(B[0]-A[0]),y=mez(A[1],B[1],t)+mez(A[3],B[3],t),l=.13+.10*Math.sin(k*.33)*(.7+.6*h1(k,40));f.mete(cono(.026,l*1.5,5),{m:hacia([(h1(k,41)-.5)*.07,y+l*.35,z-.03],[(h1(k,42)-.5)*.5,1,-.75]),h:(x,yy)=>wE(x,yy,z),c:'#9fdcf2',rug:.18,luz:.16,f:1,tx:'hielo'})}
  return MOL=f.geo()}
export function crearLobo(){
  const esq=esqueleto(DEF),raiz=new THREE.Group();raiz.add(esq.h.cad);const mat=material({esc:5,borde:'#d8ecff',fb:.42,refl:.7});
  const m=vestir(raiz,esq,molde(),mat);raiz.updateMatrixWorld(true);m.bind(new THREE.Skeleton(esq.lista),new THREE.Matrix4());return{raiz,h:esq.h,mat,arma:new THREE.Group()}}

const SAL={T:1.75,luz:.40,imp:.98,d:11,f:6},MOR={T:1.25,luz:.26,imp:.62,d:8,f:4};
export function crearJauria(J,todos,{cambia,vivo,muere,empuja}){
  const H=()=>J.her,T=V(),U=V(),W0=V(),UP=V(0,1,0),X1=V(1,0,0),qY=new THREE.Quaternion(),qA=new THREE.Quaternion();let cd=1.5,ul=null;const C={};
  // entran corriendo desde los árboles
  C.entra=(L,z)=>{cd=2.6;L.forEach((e,i)=>{const s=i%2?1:-1,x=J.bos.cx(z)+s*(8+i),zz=z-2+i*1.4;e.pos.set(x,0,zz);e.max=e.vida=125;e.est='entra';e.t=-i*.55;e.yaw=-s*Math.PI/2;e.gol=e.qT=e.fuera=e.esco=0;e.alto=0;e.lado=s;e.imp.set(0,0,0);e.vel.set(0,0,0);e.g={hy:0,pi:0,lo:0,cu:0,ca:0,bo:0,ro:0,sa:0};e.o.raiz.visible=true})};
  C.turno=dt=>{cd-=dt;const L=todos.filter(e=>e.v===6&&vivo(e)&&e.est!=='entra');if(cd>0||!L.length||!H().vivo||J.quieto||L.some(e=>e.est==='ataque'))return;const q=L.filter(e=>e.est==='quieto'&&e.pos.distanceTo(H().pos)<7);if(!q.length)return;const e=q.length>1&&q[0]===ul?q[1]:q[Math.floor(Math.random()*q.length)];ul=e;const d=e.pos.distanceTo(H().pos);
    e.at=d>2.8?SAL:MOR;e.dado=e.avi=0;cambia(e,'ataque',.1);J.son.lobo(0);cd=(e.at===SAL?2.0:1.5)*J.dif.pausa*(L.length<2?.8:1)};
  C.mente=(e,dt)=>{const h=H().pos,dx=h.x-e.pos.x,dz=h.z-e.pos.z,d=Math.hypot(dx,dz)||.01,a=Math.atan2(dx,dz),v=J.dif.vel;let sx=0,sz=0,k=9;const gira=w=>e.yaw+=lim(angulo(a-e.yaw),-w*dt,w*dt);
    if(e.est==='entra'){if(e.t<0)return;const lx=J.bos.cx(e.pos.z)+e.lado*2.2,x=lx-e.pos.x;if(!e.oi){e.oi=1}sx=Math.sign(x)*6.4;e.pos.x+=sx*dt;e.vel.set(sx,0,0);if(Math.random()<dt*24)J.fx.polvo(e.pos,2,1.4,.5,'#dfeaf2',.4);if(Math.sign(x)!==Math.sign(lx-e.pos.x)||e.t>2){J.son.lobo(0);cambia(e,'quieto')}return}
    if(e.est==='quieto'){gira(4.5);const r=d-(3.9+e.lado*.35),s=Math.abs(r)>.3?lim(r*1.5,-2.4,4.6):0;sx=(dx/d*s+dz/d*e.lado*1.7)*v;sz=(dz/d*s-dx/d*e.lado*1.7)*v;if((e.gi=(e.gi||2)-dt)<0){e.gi=2+Math.random()*2.5;if(Math.random()<.5)e.lado*=-1}
      for(const q of todos)if(q!==e&&q.v===6&&vivo(q)){const x=e.pos.x-q.pos.x,z=e.pos.z-q.pos.z,m=Math.hypot(x,z)||.01;if(m<2.2){sx+=x/m*(2.2-m)*3;sz+=z/m*(2.2-m)*3}}}
    else if(e.est==='ataque'){const B=e.at,t=e.t*v,sal=B===SAL;if(t<(sal?.60:B.imp-.12))gira(7);
      if(!e.avi&&t>=B.luz){e.avi=1;const f=J.fx.destello(e.cab,1.7,'#ffd45a',.38,0);f.sigue=e.cab;J.son.alerta(0);J.ayuda&&J.ayuda(0);J.aviso&&J.aviso(e.cab,0);if(sal)e.lar0=lim(d-1.2,.9,5.5)}
      const i0=sal?.62:B.imp-.16,i1=sal?1.04:B.imp+.04;if(t>i0&&t<i1){const s=e.dado?2:(sal?(e.lar0||2)/.42:lim((d-1.3)/.16,0,7))*v;sx=Math.sin(e.yaw)*s;sz=Math.cos(e.yaw)*s;k=99;if(!e.zu){e.zu=1;J.son.zum(0);if(sal)J.fx.polvo(e.pos,7,2.4,.7,'#dfeaf2',.45)}}
      e.alto=sal&&t>i0&&t<1.10?Math.sin((t-i0)/(1.10-i0)*Math.PI)*.62:0;
      if(!e.dado&&t>(sal?.72:B.imp-.05)&&t<(sal?1.10:B.imp+.12)&&d<1.75&&Math.abs(angulo(a-e.yaw))<1){const r=H().recibe(B.d,e.pos,'para',B.f);e.dado=1;if(r===2){e.alto=0;cambia(e,'herido');e.lar=1.7;e.imp.set(-dx/d*6,0,-dz/d*6);e.gol=.8;J.son.lobo(2)}else if(r)e.imp.set(-dx/d*3,0,-dz/d*3)}
      if(t>=B.T){e.zu=0;cambia(e,'quieto')}}
    else if(e.est==='herido'){e.alto=Math.max(0,(e.alto||0)-3*dt);e.zu=0;if(e.t>e.lar)cambia(e,'quieto')}
    else if(e.est==='muerto'){e.alto=Math.max(0,(e.alto||0)-3*dt);if(e.t>.34&&!e.hecho){e.hecho=1;const p=T.copy(e.pecho);J.son.hielo(1.1);J.son.rompe();J.fx.rocas(p,26,'#bfe6f5',6,.16);J.fx.rocas(e.pos,12,'#e6f3fa',4,.10);J.fx.polvo(p,14,3.4,1.1,'#e3eef5',.6);J.fx.chispas(p,30,'#bdeeff',7);J.fx.onda(e.pos,2.6,'#a5dcf5',.4);e.o.raiz.visible=false}if(e.t>1.2)e.est='fuera'}
    if(e.qT>0&&vivo(e)){e.qT-=dt;e.vida-=16*(J.pod.brasa?1.8:1)*dt;if(Math.random()<dt*22)J.fx.brasa(e.pecho,'#ff8a2a',1.1);if(e.vida<=0)muere(e)}
    e.vel.x=amor(e.vel.x,sx,k,dt);e.vel.z=amor(e.vel.z,sz,k,dt);e.imp.multiplyScalar(Math.exp(-6*dt));e.pos.x+=(e.vel.x+e.imp.x)*dt;e.pos.z+=(e.vel.z+e.imp.z)*dt;J.limite(e.pos,.2)};
  // cuerpo completo en cada cuadro: columna, cola y patas con apoyo en el suelo
  C.cuerpo=(e,dt)=>{const h=e.h,r=e.o.raiz,S=e.esc,g=e.g,c=Math.cos(e.yaw),s=Math.sin(e.yaw),v=Math.hypot(e.vel.x,e.vel.z),lx=v>.1?(e.vel.x*c-e.vel.z*s)/v:0,lz=v>.1?(e.vel.x*s+e.vel.z*c)/v:1,gal=suave((v-3.2)/2),L=mez(.95,2.3,gal);e.fas=((e.fas||0)+dt*v/L)%1;const f=e.fas*PI2,an=lim(v/.8,0,1);
    const B=e.at,t=e.t*J.dif.vel,sal=e.est==='ataque'&&B===SAL,mor=e.est==='ataque'&&B===MOR;let m={hy:-.06+Math.sin(J.t*2.2+e.fas)*.008,pi:.062,lo:0,cu:.38,ca:-.30,bo:.10,ro:0,sa:0},K=11;
    if(sal){if(t<.60){const k=suave(t/.45);m={hy:-.11-.14*k,pi:-.05+.16*k,lo:.10*k,cu:.38+.10*k,ca:-.45,bo:.25*k,ro:0,sa:0}}else if(t<1.10){const k=(t-.62)/.48;m={hy:.02,pi:mez(-.42,.36,suave(k)),lo:-.10,cu:.05-.25*suave(k*2),ca:-.15+.10*k,bo:t<.98?.75:.05,ro:0,sa:1};K=26}else m={...m,hy:-.11-.10*(1-suave((t-1.1)/.4)),bo:.2}}
    if(mor){if(t<B.imp-.14)m={hy:-.13,pi:.02,lo:.12,cu:.10,ca:-.15,bo:.35,ro:0,sa:0};else if(t<B.imp+.10){m={hy:-.10,pi:0,lo:-.12,cu:.55,ca:-.42,bo:t<B.imp?.8:.02,ro:.18,sa:0};K=30}}
    if(e.est==='herido'){const k=Math.max(0,1-e.t*2.2);m={hy:-.12-.08*k,pi:-.10*k,lo:.18*k,cu:.62,ca:-.10+.3*k,bo:.35*k,ro:.30*k*(e.lado),sa:0};if(e.lar>1){m.hy=-.20;m.cu=.80;m.ca=.05+Math.sin(e.t*7)*.10}}
    if(e.est==='muerto')m={hy:-.40*suave(e.t*4),pi:.2,lo:.2,cu:.5,ca:0,bo:.5,ro:.9*e.lado,sa:0};
    if(e.est==='entra')m={...m,cu:.22,ca:-.22,bo:.3};
    for(const q in g)g[q]=amor(g[q],m[q],K,dt);
    const y=e.est==='entra'&&J.bos.alt?Math.max(0,J.bos.alt(e.pos.x,e.pos.z)+.05):0;r.position.y=(e.alto||0)+y;r.rotation.y=e.yaw;r.scale.setScalar(S);r.updateMatrix();r.matrixWorld.copy(r.matrix);qY.setFromAxisAngle(UP,e.yaw);
    const bo=an*(1-g.sa);h.cad.position.set(0,.80+g.hy+Math.sin(f*2+.6)*mez(.012,0,gal)*bo+Math.sin(f+1.2)*.055*gal*bo,-.42);h.cad.rotation.set(g.pi+Math.sin(f+.3)*.13*gal*bo,Math.sin(f)*.05*bo*(1-gal),g.ro);pon(h.cad);
    h.lomo.rotation.set(g.lo*.5+Math.sin(f-.5)*.13*gal*bo,-Math.sin(f)*.05*bo*(1-gal),0);pon(h.lomo);h.pecho.rotation.set(-g.lo*.6-Math.sin(f+.4)*.13*gal*bo,0,0);pon(h.pecho);
    const hp=H().pos,yw=e.est==='muerto'||e.est==='entra'?0:lim(angulo(Math.atan2(hp.x-e.pos.x,hp.z-e.pos.z)-e.yaw),-.9,.9);e.cy=amor(e.cy||0,yw,7,dt);
    h.cuello.rotation.set(g.cu*.8-g.pi*.6,e.cy*.45,0,'YXZ');pon(h.cuello);h.cabeza.rotation.set(g.ca-g.pi*.4+Math.sin(f+2)*.05*bo,e.cy*.55,Math.sin(J.t*.9+e.lado)*.05,'YXZ');pon(h.cabeza);h.boca.rotation.x=.06+g.bo*.62;pon(h.boca);
    const ct=gal*.55+g.sa*.6;h.cola1.rotation.set(-ct*.8+.05,Math.sin(J.t*3+e.lado)*.12+Math.sin(f)*.1*bo,0);pon(h.cola1);h.cola2.rotation.set(-ct*.5-Math.sin(f)*.12*bo,Math.sin(J.t*3-.7+e.lado)*.16,0);pon(h.cola2);h.cola3.rotation.set(-ct*.35-Math.sin(f-.7)*.16*bo,Math.sin(J.t*3-1.4)*.18,0);pon(h.cola3);
    const W=(x,yy,z,o)=>o.set(x,yy,z).applyMatrix4(r.matrixWorld),D=(x,yy,z,o)=>o.set(x,yy,z).applyQuaternion(qY).normalize(),st=mez(.60,.26,gal),am=L*st*.5/S;
    const pie=(o,x,z0)=>{const p=(e.fas+o)%1;let q,su=0;if(p<st)q=1-2*p/st;else{const k=(p-st)/(1-st);q=-1+2*suave(k);su=Math.sin(k*Math.PI)}return[x+lx*q*am*an,su*mez(.10,.17,gal)*an,z0+lz*q*am*an,su]};
    for(const [b,x,o] of [['I',.125,mez(.25,.45,gal)],['D',-.125,mez(.75,.57,gal)]]){const p=pie(o,x*.9,.36),q=[x*.8,g.pi<0?.62+.25*g.sa*0:.38,.98-.25*suave((t-.8)/.3)],k=g.sa;p[0]=mez(p[0],q[0],k);p[1]=mez(p[1],q[1]-.09,k);p[2]=mez(p[2],q[2],k);
      W(p[0],p[1]+.085,p[2]-.01,T);D(0,-.1,-1,U);ik(h['ho'+b],h['ce'+b],T,U,-1,.30*S,.32*S);mira(h['pa'+b],qA.setFromAxisAngle(X1,p[3]*.9+k*.6).premultiply(qY))}
    for(const [b,x,o] of [['I',.12,0],['D',-.12,mez(.5,.12,gal)]]){const p=pie(o,x,-.46),k=g.sa;p[0]=mez(p[0],x,k);p[1]=mez(p[1],.34-.3*suave((t-.85)/.25),k);p[2]=mez(p[2],mez(-1.02,-.30,suave((t-.82)/.28)),k);
      // el corvejón queda atrás y arriba del pie
      const in_=mez(.30,.92,Math.max(p[3]*.8,k));W(p[0],p[1]+.075+.22*Math.cos(in_),p[2]-.22*Math.sin(in_),T);D(0,.1,1,U);ik(h['mu'+b],h['ro'+b],T,U,1,.30*S,.29*S);mira(h['ta'+b],qA.setFromAxisAngle(X1,-in_).premultiply(qY))}
    e.pecho.set(0,.04,.06).applyMatrix4(h.pecho.matrixWorld);e.cab.set(0,.10,.14).applyMatrix4(h.cabeza.matrixWorld);(e.punta||(e.punta=V())).copy(e.cab);e.mano.copy(e.cab);
    e.gol=Math.max(0,e.gol-dt*5);e.o.mat.userData.u.uGolpe.value=e.gol*.12;e.o.mat.userData.u.uLuz.value=1+(e.est==='ataque'?.8:0)};
  return C}
