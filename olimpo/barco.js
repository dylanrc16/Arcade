// El barco de Yrsa: casco de tablas encimadas, proa en espiral, escudos y mástil. También sirve para los barcos hundidos.
import {caja,cil,aro,cono,bola,loft,M,hacia,entre} from './forma.js';
import {suave,mez} from './huesos.js';
export const LB=20,WB=3.7; // largo y medio ancho
const ab=Math.abs;
// medio ancho de la cubierta en cada punto; z negativa es la proa
export const anchoB=z=>{const u=Math.min(1,ab(z)/(LB/2));return WB*Math.sqrt(Math.max(0,1-Math.pow(u,2.5)))};
const borda=u=>.82+1.5*Math.pow(ab(u),3.6),quilla=u=>-1.65+1.9*Math.pow(ab(u),5);
// punto del casco: u de popa a proa, v de quilla a borda
const pt=(u,v,g=0)=>{const w=(WB+.12)*Math.sqrt(Math.max(0,1-Math.pow(ab(u),2.5))),k=quilla(u),b=borda(u);return[(w*Math.pow(v,.42)+g)*1,k+(b-k)*v,u*LB/2]};
export function hazBarco(f,m,{limpio=0,mastil=1,roto=0,escudos=1,bajo=false,seed=1,claro=0}={}){
  const met=(g,q,o)=>f.mete(g,{m:m.clone().multiply(q),...o}),NU=bajo?22:34,NV=9,rn=k=>{const s=Math.sin(k*127.1+seed*31.7)*43758.5;return s-Math.floor(s)},TB=claro?['#8a7358','#77634c','#968065','#806b52']:['#5a4230','#4b3728','#66503a','#54402f'];
  // tablas: cada una monta un poco sobre la de abajo
  for(const s of [1,-1])for(let j=0;j<NV;j++){const v0=j/NV,v1=(j+1)/NV+.012,v=[],ix=[],corte=roto?(rn(j+(s>0?20:0))<.34?.15+rn(j*3+s)*.5:9):9;
    for(let i=0;i<=NU;i++){const u=-1+2*i/NU;for(const [q,g] of [[v0,.075],[v1,.030],[v1,-.03],[v0,-.02]]){const p=pt(u,Math.min(1,q),g);v.push(p[0]*s,p[1],p[2])}}
    for(let i=0;i<NU;i++){const u=-1+2*i/NU;if(u>corte)continue;const a=i*4,b=a+4;for(let k=0;k<4;k++){const c=a+k,d=a+(k+1)%4,e=b+k,h=b+(k+1)%4;s>0?ix.push(c,d,h,c,h,e):ix.push(c,h,d,c,e,h)}}
    f.mete({v,i:ix,facetas:1,angulo:1},{m,c:TB[(j*7+(s>0?0:2))%4],rug:.8,tx:'madera',te:.55})}
  // borda, quilla y roda en espiral
  for(const s of [1,-1])for(let i=0;i<NU;i++){const a=pt(-1+2*i/NU,1,.02),b=pt(-1+2*(i+1)/NU,1,.02),d=[(b[0]-a[0])*s,b[1]-a[1],b[2]-a[2]],L=Math.hypot(...d);if(L<.01)continue;met(caja(.13,L*1.06,.15),hacia([(a[0]+b[0])/2*s,(a[1]+b[1])/2,(a[2]+b[2])/2],d),{c:'#3b2a1e',rug:.7,tx:'madera',te:.8})}
  for(const e of [-1,1]){const P=[],n=26;for(let k=0;k<=n;k++){const t=k/n;let y,z;if(t<.5){const q=t/.5;y=.15+q*3.3;z=LB/2-.02+Math.sin(q*1.57)*.62}else{const q=(t-.5)/.5,a=q*7.6,r=.66*(1-q*.80);y=3.45+Math.sin(a)*r+0;z=LB/2+.60-.66+Math.cos(a)*r}P.push([0,y,z*e])}
    for(let k=0;k<n;k++){if(roto&&e<0&&k>8)break;const a=P[k],b=P[k+1],d=b.map((q,i)=>q-a[i]),L=Math.hypot(...d),r=mez(.17,.055,k/n);met(cil(r*.94,r,L*1.18,8),hacia([0,(a[1]+b[1])/2,(a[2]+b[2])/2],d,[.8,1,1.25]),{c:'#45301f',rug:.7,tx:'madera',te:.8})}
    // aros de bronce en la roda
    if(!(roto&&e<0))for(const k of [5,9,12]){const a=P[k],b=P[k+1];met(aro(.17,.03,16,6),hacia(a,[0,b[2]-a[2],-(b[1]-a[1])],1),{c:'#b48a4e',met:1,rug:.4})}}
  // cubierta de tablones
  {const n=bajo?9:13;for(let k=0;k<n;k++){const x=-WB+(k+.5)*2*WB/n,w=2*WB/n-.025;let z=LB/2*Math.pow(Math.max(0,1-Math.pow((ab(x)+w*.5)/WB,2)),1/2.5)-.05;if(z<.6)continue;let a=-z,q=0;while(a<z-.1){const l=Math.min(z-a,3.2+rn(k*5+q)*3.4);if(!(roto&&rn(k*7+q*3)<.3))met(caja(w,.07,l-.03),M(x,-.035+rn(k+q*9)*.006,a+l/2),{c:TB[(k*3+q)%4],rug:.75,tx:'madera',te:.6,t:()=>.95+rn(k*2+q)*.45});a+=l;q++}}
   for(let k=-3;k<=3;k++){const z=k*2.6,w=anchoB(z);met(caja(w*2,.14,.16),M(0,-.13,z),{c:'#3b2a1e',tx:'madera'});for(const s of [1,-1])met(caja(.11,1.0,.13),M(s*(w-.02),.35,z,0,0,-s*.05),{c:'#3b2a1e',tx:'madera'})}}
  // bancas de remo, solo en los hundidos: la cubierta donde se pelea queda libre
  if(!limpio)for(let k=-3;k<=3;k++){if(k===0||roto&&rn(k+40)<.4)continue;const z=k*2.1,w=anchoB(z);met(caja(w*2-.1,.07,.34),M(0,.42,z,0,0,roto?(rn(k+9)-.5)*.2:0),{c:'#66503a',tx:'madera',te:.7})}
  // escudos por fuera de la borda
  if(escudos)for(const s of [1,-1])for(let k=-4;k<=4;k++){if(roto&&rn(k*3+s+60)<.45)continue;const z=k*1.55,w=anchoB(z)+.20,c=[['#35566e','#a9b4bd'],['#7a2f28','#c9b58a'],['#3a4a38','#b8b09a']][((k+9)*2+(s>0?1:0))%3],q=M(s*w,.62,z,0,s*90*Math.PI/180+(-z*.035*s),0).multiply(M(0,0,0,-.10));
    met(cil(.42,.42,.045,24),q.clone().multiply(M(0,0,0,Math.PI/2)),{c:c[0],rug:.8,tx:'madera',t:(x,y,zz)=>1});met(aro(.42,.028,28,6),q,{c:'#6d7177',met:1,rug:.45});met(bola(.10,14,8),q.clone().multiply(M(0,0,.03,0,0,0,1,1,.8)),{c:'#7d8289',met:1,rug:.4});for(let j=0;j<4;j++)met(caja(.80,.05,.012),q.clone().multiply(M(0,0,.026,0,0,j*Math.PI/4)),{c:c[1],rug:.8,tx:'madera'})}
  // mástil con verga y vela recogida
  if(mastil){const h=roto?2.6:7.4,z=6.4;met(cil(roto?.13:.09,.17,h,12),M(0,h/2,z),{c:'#54402f',rug:.75,tx:'madera',te:.7});met(caja(.7,.34,1.1),M(0,.15,z),{c:'#3b2a1e',tx:'madera'});for(const y of [1.2,1.35,1.5])met(aro(.17,.03,16,6),M(0,y,z,Math.PI/2),{c:'#8a7a56',tx:'cuero'});
    if(!roto){met(cil(.07,.07,6.4,8),M(0,6.5,z-.14,0,0,Math.PI/2),{c:'#54402f',tx:'madera'});met(loft([[0,-2.9,0,.10,.10],[0,-2.2,0,.24,.21],[0,-1,0,.27,.22],[0,.3,0,.25,.23],[0,1.6,0,.27,.21],[0,2.5,0,.20,.18],[0,2.95,0,.08,.08]],16,(t,i)=>1+Math.sin(t*5+i*2)*.09),M(0,6.30,z-.30,0,0,Math.PI/2),{c:'#7d7462',rug:.95,tx:'lana'});for(let k=-3;k<=3;k++)met(aro(.27,.02,14,5),M(k*.85,6.33,z-.27,0,Math.PI/2),{c:'#4a3f2e',tx:'cuero'});
      for(const s of [1,-1])for(const [x,zz] of [[anchoB(9)*.8,9],[anchoB(3.2),3.2]]){const a=[0,7.1,z],b=[s*x,.8,zz],d=b.map((q,i)=>q-a[i]),L=Math.hypot(...d);met(cil(.018,.018,L,5),hacia(a.map((q,i)=>(q+b[i])/2),d),{c:'#6a5a42',tx:'cuero'})}}}
}
