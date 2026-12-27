// El cuarto en 3D: modelos hechos con cajas y cilindros, luces por nivel y miniaturas para la tienda.
const T=window.THREE, PI=Math.PI;
const Room=(()=>{
if(!T)return null;
const mats={},geos={};
const M=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c}));
const E=c=>mats['e'+c]||(mats['e'+c]=new T.MeshBasicMaterial({color:c}));
const RGB=[0,1,2,3,4,5].map(i=>new T.MeshBasicMaterial({color:new T.Color().setHSL(i/6,1,.6)}));
const glass=new T.MeshLambertMaterial({color:'#bfe6f2',transparent:true,opacity:.3});
const mat=m=>typeof m==='string'?M(m):m;
function bg(w,h,d,r){
 const k=[w,h,d,r].map(v=>v.toFixed(3)).join();if(geos[k])return geos[k];
 r=Math.min(r,w/2.05,h/2.05,d/2.05);const x=w/2-r,y=h/2-r,s=new T.Shape(),q=r*.6;
 s.moveTo(-x,-y+q);s.lineTo(-x,y-q);s.quadraticCurveTo(-x,y,-x+q,y);s.lineTo(x-q,y);s.quadraticCurveTo(x,y,x,y-q);s.lineTo(x,-y+q);s.quadraticCurveTo(x,-y,x-q,-y);s.lineTo(-x+q,-y);s.quadraticCurveTo(-x,-y,-x,-y+q);
 const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:2});g.translate(0,0,-(d/2-r));return geos[k]=g;
}
const put=(m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{m.position.set(x,y,z);m.rotation.set(rx,ry,rz);return m};
const mesh=(g,m)=>{const o=new T.Mesh(g,mat(m));const e=o.material.isMeshBasicMaterial||o.material.transparent;o.castShadow=!e;o.receiveShadow=!e;return o};
// b: caja apoyada en y; c: cilindro apoyado en y; s: esfera
const b=(w,h,d,m,x=0,y=0,z=0,o={})=>put(mesh(bg(w,h,d,o.r??.035),m),x,y+h/2,z,o.rx,o.ry,o.rz);
const c=(r1,r2,h,m,x=0,y=0,z=0,o={})=>put(mesh(geos['c'+[r1,r2,h,o.n]]||(geos['c'+[r1,r2,h,o.n]]=new T.CylinderGeometry(r1,r2,h,o.n||18)),m),x,y+h/2,z,o.rx,o.ry,o.rz);
const s=(r,m,x=0,y=0,z=0,k)=>{const o=put(mesh(geos['s'+r]||(geos['s'+r]=new T.SphereGeometry(r,18,14)),m),x,y,z);if(k)o.scale.set(...k);return o};
const tor=(r,t,m,x,y,z,rx=0,ry=0)=>put(mesh(geos['t'+r+t]||(geos['t'+r+t]=new T.TorusGeometry(r,t,8,24)),m),x,y,z,rx,ry);
const G=(...k)=>{const g=new T.Group();k.flat(3).forEach(o=>o&&g.add(o));return g};
const at=(g,x=0,y=0,z=0,ry=0)=>put(g,x,y,z,0,ry);
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i));
function tex(w,h,f){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.x=x;return t}
const pic=(w,h,t,basic)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),basic?new T.MeshBasicMaterial({map:t,transparent:true}):new T.MeshLambertMaterial({map:t,transparent:true}));return m};
const glowT=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
const glows=[];
function glow(sz,col,x,y,z,k=1){const m=new T.SpriteMaterial({map:glowT,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5});const o=new T.Sprite(m);o.scale.set(sz,sz,1);o.position.set(x,y,z);o.userData.gl=k;return o}

// ---------- pantallas ----------
const COL=['#7ee0a6','#ffc93c','#ff8a7a','#7cc7ff','#f4efe1','#c9a6ff'];
let codeN=0,lines=[];
const scr=tex(256,150,()=>{}),scr2=tex(128,150,()=>{}),crt=tex(128,110,()=>{});
const newLine=()=>{const ind=[0,1,1,2,2,1,0][codeN++%7];return{ind,w:N(1+Math.floor(Math.random()*3),()=>[14+Math.random()*44,COL[Math.floor(Math.random()*6)]])}};
for(let i=0;i<11;i++)lines.push(newLine());
function drawScreens(t,turbo){
 let x=scr.x;x.fillStyle=turbo?`hsl(${t*300%360},75%,30%)`:'#16202b';x.fillRect(0,0,256,150);
 x.fillStyle=turbo?'rgba(255,255,255,.25)':'#223244';x.fillRect(0,0,256,14);['#ff6250','#ffc93c','#3ddc97'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(6+i*11,4,7,7)});
 lines.forEach((l,i)=>{let px=12+l.ind*16;l.w.forEach(([w,k])=>{x.fillStyle=turbo?'#fff':k;x.fillRect(px,22+i*11.6,w,6);px+=w+7})});
 if(t*2%2<1){x.fillStyle='#fff';x.fillRect(12,22+11*11.4,7,8)}scr.needsUpdate=true;
 // pantalla lateral: jueguito de moto
 x=scr2.x;x.fillStyle='#ffb25e';x.fillRect(0,0,128,150);x.fillStyle='#ff6250';x.beginPath();x.arc(64,62,25,0,7);x.fill();x.fillStyle='#35506b';x.beginPath();x.moveTo(0,92);for(let i=0;i<=8;i++)x.lineTo(i*16,72+14*Math.sin(i*1.3+Math.floor(t)*.2));x.lineTo(128,150);x.lineTo(0,150);x.fill();
 x.fillStyle='#2b2e36';x.beginPath();x.moveTo(54,88);x.lineTo(74,88);x.lineTo(124,150);x.lineTo(4,150);x.fill();x.fillStyle='#fff';for(let i=0;i<4;i++){const p=((i/4+t*.9)%1);x.fillRect(64-1-3*p,88+62*p,2+6*p,3+9*p)}
 const mx=64+18*Math.sin(t*1.4);x.fillStyle='#e6e6e6';x.fillRect(mx-4,122,8,16);x.fillStyle='#d8392b';x.fillRect(mx-8,112,16,14);x.fillStyle='#1f2127';x.beginPath();x.arc(mx,107,7,0,7);x.fill();scr2.needsUpdate=true;
 x=crt.x;x.fillStyle=turbo?`hsl(${t*300%360},75%,30%)`:'#0d2a1d';x.fillRect(0,0,128,110);x.fillStyle=turbo?'#fff':'#6dffa8';lines.slice(2).forEach((l,i)=>{let px=8+l.ind*8;l.w.forEach(([w])=>{x.fillRect(px,9+i*11,w*.55,6);px+=w*.55+4})});crt.needsUpdate=true;
}
function type(){lines[lines.length-1].w.length<3?lines[lines.length-1].w.push([12+Math.random()*40,COL[Math.floor(Math.random()*6)]]):(lines.shift(),lines.push(newLine()))}

// ---------- piezas del setup ----------
const DW=[2.6,3,3.3,3.7,3.9,4.1]; // ancho de escritorio
const screen=(w,h,t,fr,x,y,z,ry=0,curve)=>at(G(b(w+.1,h+.1,.08,fr,0,-h/2-.05,0,{r:.03}),put(pic(w,h,t,1),0,0,.045)),x,y,z,ry);
const P={
 desk:t=>{const w=DW[t],top=['#b98a5e','#d9cdb8','#a9683c','#8a4f2d','#f4efe1','#2b2e36'][t],leg=['#8f6844','#8d95a3','#7c4a29','#2b2e36','#2b2e36','#444a58'][t],g=G(b(w,.11,1.35,top,0,1.04,0));
  if(t<5)g.add(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([i,j],k)=>t<4?b(.11,1.05,.11,leg,i*(w/2-.13),0,j*.53,{rz:t===0?[.07,-.05,.04,-.09][k]:0}):b(.16,1.05,.16,leg,i*(w/2-.4),0,j*.2)));
  if(t===0)g.add(b(.24,.05,.2,'#e6513f',w/2-.13,0,.53));if(t===2||t===3)g.add(b(.75,.5,1.1,top,w/2-.5,.52,0),b(.2,.04,.04,'#ffc93c',w/2-.5,.78,.56));
  if(t===4)g.add(b(.5,.06,1.2,leg,-w/2+.4,0,0),b(.5,.06,1.2,leg,w/2-.4,0,0),b(.22,.05,.05,E('#3ddc97'),w/2-.4,.99,.67));
  if(t===5)g.add(b(w-.2,.03,1.2,RGB[1],0,1.0,0),c(.4,.6,.08,'#444a58',-1.2,0,0),c(.4,.6,.08,'#444a58',1.2,0,0),c(.3,.3,.03,RGB[3],-1.2,.08,0),c(.3,.3,.03,RGB[3],1.2,.08,0));
  if(t>=3)g.add(b(w-.5,.015,.72,t===5?'#12a594':'#2b2e36',0,1.15,.24,{r:.006}));return g},
 mon:t=>{const f='#1f2127';
  if(t===0)return G(b(.95,.82,.7,'#e2d6b5',0,.12,0,{r:.07}),b(.6,.6,.3,'#cfc19b',0,.2,-.42),b(.5,.12,.5,'#cfc19b',0,0,0),put(pic(.68,.56,crt,1),0,.56,.357),b(.07,.05,.03,E('#3ddc97'),.33,.17,.35));
  const st=(w=.5)=>[b(w,.04,.35,f,0,0,0),b(.09,.4,.07,f,0,.03,-.06)];
  if(t===1)return G(b(.5,.04,.35,'#8d95a3'),b(.1,.35,.08,'#8d95a3',0,.03,-.06),screen(1.0,.64,scr,'#8d95a3',0,.68,0));
  if(t===2)return G(st(),screen(1.4,.8,scr,f,0,.78,0));
  if(t===3)return G(st(.9),screen(1.4,.82,scr,f,-.22,.8,0),screen(.62,1.0,scr2,f,.88,.82,.12,-.35));
  if(t===4)return G(st(1),screen(1.0,.9,scr,f,-.5,.85,0,.12),screen(1.0,.9,scr2,f,.5,.85,0,-.12),b(1.9,.03,.05,RGB[0],0,.33,.03));
  return G(st(1.2),screen(1.35,.8,scr,f,0,.78,0),screen(.75,.8,scr2,f,-1.1,.78,.14,.4),screen(.75,.8,scr2,f,1.1,.78,.14,-.4),at(screen(1.7,.62,scr,f,0,0,0),0,1.58,.02),b(2.7,.03,.06,RGB[2],0,.3,.05))},
 kb:t=>{const base=['#dccb95','#4a4f5c','#2b2e36','#1f2127','#ff6250','#e8fbff'][t],w=t===4?.62:.78,g=G(b(w,.05,.28,base,0,0,0,{r:.02}));
  if(t===3)g.add(b(w+.05,.02,.32,RGB[0],0,0,0,{r:.01}));if(t===5)g.add(b(w+.08,.025,.34,RGB[4],0,0,0,{r:.01}));
  for(let i=0;i<4;i++)for(let j=0;j<9;j++)if(!(t===4&&j>7)){const k=t<2?(t?'#6b7180':'#efe3bd'):t===2?(j===8||j===0?'#ff6250':'#f4efe1'):t===3?RGB[(i+j)%6]:t===4?((i+j)%5?'#f4efe1':'#ffc93c'):RGB[j%6];g.add(b(.062,.035,.045,k,-w/2+.07+j*(w-.14)/(t===4?7:8),.045,-.09+i*.06,{r:.01}))}return g},
 mouse:t=>{const k=['#dccb95','#4a4f5c','#2b2e36','#f4efe1','#1f2127','#f4efe1'][t],y=t===5?.1:0,g=G(s(.1,k,0,.045+y,0,[.72,.6,1.1]));
  if(t<4)g.add(b(.015,.015,.4,'#1f2127',0,.01,-.27,{r:.005}));if(t>=2)g.add(b(.02,.02,.06,t===2?'#ff6250':RGB[2],0,.09+y,-.05,{r:.005}));if(t>=2)g.add(b(.42,.012,.42,t===5?'#0a6e63':'#ff6250',0,-.004,0,{r:.005}));if(t===3)g.add(...N(3,i=>b(.03,.01,.03,'#2b2e36',0,.1,.0+i*.035,{r:.004})));if(t>=4)g.add(c(.09,.09,.012,RGB[4],0,.012+(t===5?.02:0),0));return g},
 chair:t=>{ // mira hacia -z
  if(t===0)return G(b(.72,.07,.7,'#f6f6f2',0,.6,0),b(.7,.75,.07,'#f6f6f2',0,.66,.34,{rx:-.12}),N(4,i=>b(.05,.28,.09,'#7fb8a4',-.21+i*.14,.86,.37,{r:.01,rx:-.12})),[-1,1].flatMap(i=>[b(.07,.62,.07,'#e9e9e2',i*.3,0,-.28,{rz:i*.08}),b(.07,.62,.07,'#e9e9e2',i*.3,0,.28,{rz:i*.08}),b(.07,.05,.6,'#f6f6f2',i*.38,.93,.05),b(.06,.3,.06,'#f6f6f2',i*.38,.65,-.22)]));
  const base=['','#4a4f5c','#8d95a3','#2b2e36','#2b2e36','#e89f0c'][t],A=['','#4d6fa3','#2b2e36','#1f2127','#f4efe1','#b93626'][t],B=['','#4d6fa3','#4a4f5c','#ff6250','#12a594','#ffc93c'][t];
  const g=G(N(5,i=>b(.07,.06,.42,base,Math.sin(i*1.257)*.2,.09,Math.cos(i*1.257)*.2,{ry:i*1.257})),N(5,i=>s(.055,'#1f2127',Math.sin(i*1.257)*.38,.055,Math.cos(i*1.257)*.38)),c(.05,.05,.45,base,0,.12,0),b(.74,.15,.72,A,0,.53,0,{r:.06}));
  if(t<3)g.add(b(.6,t===2?.85:.55,.1,A,0,.8,.36,{r:.05}),b(.08,.4,.06,base,0,.5,.4));
  else g.add(b(.7,1.12,.14,A,0,.68,.38,{r:.07}),b(.3,1.0,.03,B,0,.74,.455,{r:.012}),b(.1,.7,.2,B,-.33,.75,.34,{r:.04}),b(.1,.7,.2,B,.33,.75,.34,{r:.04}),b(.4,.18,.1,B,0,1.45,.29,{r:.04}));
  if(t>=2)g.add(...[-1,1].flatMap(i=>[b(.05,.28,.05,base,i*.4,.6,0),b(.11,.05,.42,B,i*.4,.87,0)]));
  if(t===4)g.add(b(.03,1.05,.03,RGB[1],-.35,.72,.46),b(.03,1.05,.03,RGB[1],.35,.72,.46));
  if(t===5)g.add(b(.9,.1,.1,'#ffc93c',0,1.8,.38),...N(5,i=>c(.0,.07,.2+(i===2?.12:0),'#ffc93c',-.36+i*.18,1.88,.38,{n:6})),s(.06,RGB[0],0,1.72,.47),c(.5,.5,.03,RGB[3],0,.02,0));return g},
 aud:t=>{const box=(h,x,k='#1f2127',cn='#ffc93c')=>G(b(h*.62,h,h*.6,k,x,0,0),c(h*.2,h*.2,.03,cn,x,h*.3-.015,h*.3,{rx:PI/2}),c(h*.11,h*.11,.03,'#f4efe1',x,h*.73-.015,h*.3,{rx:PI/2}));
  if(t===0)return at(G(tor(.13,.025,'#4a4f5c',0,.05,0,PI/2),c(.07,.07,.06,'#2b2e36',-.13,0,.02),c(.07,.07,.06,'#2b2e36',.13,0,.02),b(.07,.065,.09,'#c8ccd4',.05,.02,-.12)),-1.0,0,.35);
  if(t===1)return G(box(.28,-.98,'#dccb95','#8d95a3'),box(.28,.98,'#dccb95','#8d95a3'));
  if(t===2)return at(G(c(.12,.14,.03,'#2b2e36'),c(.02,.02,.4,'#2b2e36'),tor(.14,.03,'#ff6250',0,.38,0),c(.09,.09,.08,RGB[0],-.14,.24,0,{rz:PI/2}),c(.09,.09,.08,RGB[0],.14,.24,0,{rz:PI/2})),-1.02,0,.1);
  if(t===3)return G(box(.55,-1.12),box(.55,1.16));
  if(t===4)return G(box(.6,-1.18,'#f4efe1','#ff6250'),box(.6,1.2,'#f4efe1','#ff6250'),at(box(.8,0,'#2b2e36','#ff6250'),-1.6,-1.15,.75));
  return G(box(.62,-1.25,'#1f2127',RGB[4]),box(.62,1.42,'#1f2127',RGB[4]),at(box(1.0,0,'#1f2127',RGB[2]),-1.75,-1.15,.75),at(box(.42,0,'#1f2127',RGB[4]),-1.6,1.25,-.3),at(box(.42,0,'#1f2127',RGB[4]),1.6,1.25,-.3))},
 light:t=>{ // coordenadas del cuarto
  const L=[];if(t===0)L.push(c(.015,.015,.75,'#2b2e36',-.9,2.75,-.7),c(.05,.05,.1,'#2b2e36',-.9,2.68,-.7),s(.1,E('#fff1b8'),-.9,2.6,-.7),glow(1.1,'#ffe9a0',-.9,2.6,-.7));
  if(t>=1)L.push(at(G(c(.2,.22,.05,'#2b2e36'),c(.025,.025,1.75,'#2b2e36'),c(.16,.3,.34,E(t<3?'#ffe2a0':'#ff9d6b'),0,1.7,0),glow(1.5,t<3?'#ffd98a':'#ff8a5c',0,1.9,0)),-2.62,0,2.62));
  if(t>=2){const m=t<4?E('#35d6c2'):RGB[0];L.push(b(5.9,.05,.04,m,0,3.18,-2.95),b(.04,.05,5.9,t<4?m:RGB[3],-2.95,3.18,0))}
  if(t>=3)L.push(...[[0,0],[.42,.24],[.84,0],[1.26,.24],[.42,-.24]].flatMap(([x,y],i)=>c(.25,.25,.05,t<4?E(['#ff6250','#ffc93c','#35d6c2','#ff9d6b','#7cc7ff'][i]):RGB[i],1.35+x-.35,2.72+y*1.0-.02,-2.95,{rx:PI/2,n:6})));
  if(t>=4)L.push(b(5.9,.05,.05,RGB[1],0,.02,-2.93),b(.05,.05,5.9,RGB[2],-2.93,.02,0));
  if(t>=5)L.push(b(.06,3.2,.06,RGB[4],-2.93,0,-2.93),b(6.24,.05,.06,RGB[5],0,-.09,3.1),b(.06,.05,6.24,RGB[5],3.1,-.09,0),c(.02,.02,.5,'#2b2e36',1.9,2.7,1.9),s(.17,'#c8ccd4',1.9,2.6,1.9),glow(1.3,'#ffffff',1.9,2.6,1.9));return G(L)},
 pc:t=>{const f='#1f2127',fan=(x,y,z,m)=>G(tor(.105,.02,m,x,y,z),c(.04,.04,.02,m,x,y-.01,z,{rx:PI/2}));
  if(t===0)return G(b(.42,.85,.7,'#e2d6b5',0,0,0),b(.3,.05,.02,'#9a8f6f',0,.68,.35,{r:.008}),b(.3,.05,.02,'#9a8f6f',0,.58,.35,{r:.008}),b(.06,.06,.02,E('#3ddc97'),.1,.2,.355,{r:.008}),b(.18,.12,.02,'#ffc93c',-.05,.36,.355,{r:.004,rz:.12}));
  if(t===1)return G(b(.38,.8,.7,'#4a4f5c'),b(.28,.04,.02,'#8d95a3',0,.65,.35,{r:.008}),N(4,i=>b(.26,.02,.02,'#2b2e36',0,.15+i*.07,.35,{r:.006})),b(.05,.05,.02,E('#7cc7ff'),0,.5,.355,{r:.008}));
  const h=[0,0,.9,1.0,1.1,1.25][t],g=G(b(.46,.05,.8,f),b(.46,.05,.8,f,0,h-.05,0),b(.04,h,.8,f,-.21),b(.46,h,.04,f,0,0,-.38),b(.36,.2,.12,'#4a4f5c',0,.08,-.2));
  if(t===2)g.add(b(.03,h-.1,.76,'#ff6250',.21,.05,0,{r:.01}),b(.44,h-.1,.04,f,0,.05,.38),fan(0,.3,.41,E('#ff6250')),fan(0,.6,.41,E('#ff6250')));
  else{g.add(b(.02,h-.1,.74,glass,.22,.05,0,{r:.006}),b(.42,h-.1,.02,glass,0,.05,.39,{r:.006}),...N(3,i=>fan(0,.2+i*(h-.35)/2.3,.36,RGB[(i*2)%6])),b(.24,.08,.5,'#f4efe1',.02,h*.4,-.05),b(.24,.02,.5,RGB[1],.02,h*.4-.02,-.05,{r:.006}),b(.03,h-.2,.03,RGB[3],-.17,.1,.3));
   if(t>=4)g.add(c(.025,.025,.5,RGB[4],.12,h*.45,-.05),c(.025,.025,.4,RGB[4],.12,h*.8,.0,{rx:PI/2}),c(.1,.1,.06,RGB[0],.08,h*.65,-.25,{rz:PI/2}));
   if(t===5)g.add(b(.5,.03,.84,RGB[2],0,h+.0,0,{r:.01}),b(.5,.03,.84,RGB[2],0,-.02,0,{r:.01}),s(.13,RGB[0],0,h+.24,0),tor(.22,.012,E('#ffffff'),0,h+.24,0,1.1),tor(.22,.012,E('#ffffff'),0,h+.24,0,-.6,.8),glow(1,'#8fe8ff',0,h+.24,0))}return g},
};
// ---------- ingresos y decoración ----------
const Q={
 bot:()=>{const g=G(b(.24,.22,.18,'#12a594',0,.06,0),b(.3,.22,.22,'#f4efe1',0,.3,0,{r:.05}),b(.22,.11,.02,'#1f2127',0,.35,.11,{r:.008}),s(.025,E('#7ee0a6'),-.05,.41,.125),s(.025,E('#7ee0a6'),.05,.41,.125),c(.01,.01,.1,'#1f2127',0,.52,0),s(.03,E('#ff6250'),0,.64,0),b(.08,.06,.12,'#1f2127',-.07),b(.08,.06,.12,'#1f2127',.07));g.userData.bob=1;return g},
 free:()=>G(b(1.0,.72,.05,'#a9683c'),b(.9,.62,.02,'#dcb07c',0,.05,.02,{r:.005}),[['#ffc93c',-.28,.36,.1],['#ff8a7a',.02,.4,-.08],['#7fd3c5',.29,.33,.06],['#f4efe1',-.2,.1,-.06],['#ffc93c',.14,.09,.09]].map(([k,x,y,r])=>b(.2,.2,.015,k,x,y,.035,{r:.004,rz:r}))),
 cam:()=>G([0,1,2].map(i=>c(.02,.02,1.15,'#2b2e36',Math.sin(i*2.1)*.17,0,Math.cos(i*2.1)*.17,{rz:Math.sin(i*2.1)*.29,rx:-Math.cos(i*2.1)*.29})),b(.24,.24,.36,'#1f2127',0,1.12,0),c(.09,.1,.16,'#4a4f5c',0,1.16,.24,{rx:PI/2}),c(.07,.07,.02,'#7cc7ff',0,1.23,.325,{rx:PI/2}),s(.025,E('#ff3b2f'),.08,1.38,.13)),
 live:()=>{const t=tex(192,72,(x,w,h)=>{x.fillStyle='#e23a2c';x.beginPath();x.roundRect(0,0,w,h,14);x.fill();x.fillStyle='#fff';x.font='900 42px Rubik,Arial Black,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('EN VIVO',w/2,h/2+3,170)});return G(b(.98,.4,.1,'#1f2127'),put(pic(.9,.33,t,1),0,.2,.056),glow(1.5,'#ff5040',0,.2,.15,.6))},
 app:()=>{const t=tex(90,170,(x)=>{x.fillStyle='#12a594';x.fillRect(0,0,90,170);['#ffc93c','#ff6250','#f4efe1','#7cc7ff','#f4efe1','#ffc93c'].forEach((k,i)=>{x.fillStyle=k;x.beginPath();x.roundRect(12+i%2*36,28+Math.floor(i/2)*36,28,28,7);x.fill()});x.fillStyle='#fff';x.fillRect(20,146,50,9)});return G(b(.2,.05,.2,'#4a4f5c'),at(put(G(b(.28,.52,.05,'#1f2127',0,0,0,{r:.02}),put(pic(.24,.46,t,1),0,.26,.028)),0,.04,0,-.18)))},
 rack:()=>G(b(.85,2.05,.75,'#2b2e36'),N(7,i=>[b(.74,.21,.04,'#4a4f5c',0,.14+i*.265,.37),b(.05,.05,.02,E(i%2?'#3ddc97':'#7cc7ff'),.28,.22+i*.265,.395,{r:.01}),b(.05,.05,.02,E(i%3?'#3ddc97':'#ffc93c'),.19,.22+i*.265,.395,{r:.01}),b(.3,.03,.02,'#1f2127',-.15,.23+i*.265,.395,{r:.01})])),
 arc:()=>{const t=tex(120,40,x=>{x.fillStyle='#ffc93c';x.fillRect(0,0,120,40);x.fillStyle='#b93626';x.font='900 26px Rubik,Arial Black,sans-serif';x.textAlign='center';x.fillText('INDIE',60,30)});return G(b(.8,.9,.75,'#12a594'),b(.8,1.95,.35,'#12a594',0,0,-.2),b(.82,.32,.6,'#ff6250',0,1.65,-.07),put(pic(.72,.24,t,1),0,1.81,.235),put(pic(.64,.6,scr2,1),0,1.27,-.018),b(.82,.08,.45,'#1f2127',0,.88,.18,{rx:.15}),c(.015,.015,.14,'#f4efe1',-.2,.96,.2),s(.045,'#ff6250',-.2,1.12,.2),s(.035,'#ffc93c',.08,.97,.22),s(.035,'#f4efe1',.2,.97,.2))},
 cup:()=>G(b(.55,.5,.55,'#f4efe1'),b(.38,.16,.02,'#ffc93c',0,.17,.275,{r:.006}),c(.14,.17,.07,'#a9683c',0,.5,0),c(.035,.07,.17,'#ffc93c',0,.57,0),c(.21,.09,.32,'#ffc93c',0,.74,0),tor(.09,.022,'#e89f0c',-.22,.93,0),tor(.09,.022,'#e89f0c',.22,.93,0),put(mesh(new T.OctahedronGeometry(.09),E('#fff1b8')),0,1.2,0)),
 ai:()=>{const g=G(c(.3,.36,.12,'#2b2e36'),c(.24,.24,.02,E('#7cf0ff'),0,.12,0),new T.Mesh(new T.ConeGeometry(.42,.8,24,1,true),new T.MeshBasicMaterial({color:'#7cf0ff',transparent:true,opacity:.14,side:2,depthWrite:false})));g.children[2].rotation.x=PI;g.children[2].position.y=.52;const o=G(put(new T.Mesh(new T.IcosahedronGeometry(.27,1),new T.MeshBasicMaterial({color:'#7cf0ff',wireframe:true}))),s(.13,E('#eaffff')),glow(1.2,'#7cf0ff',0,0,0,.8));o.position.y=.95;o.userData.spin=1;g.add(o);return g},
 rug:()=>{const t=tex(256,256,x=>{x.fillStyle='#17776d';x.beginPath();x.roundRect(4,4,248,248,46);x.fill();x.lineWidth=12;x.strokeStyle='#f4efe1';x.beginPath();x.roundRect(22,22,212,212,34);x.stroke();[['#ff6250',128,76],['#ffc93c',180,128],['#7cc7ff',128,180],['#f4efe1',76,128]].forEach(([k,a,e])=>{x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(a,e+5,25,0,7);x.fill();x.fillStyle=k;x.beginPath();x.arc(a,e,25,0,7);x.fill()})});const p=pic(2.7,2.7,t);p.receiveShadow=true;return G(put(p,0,.012,0,-PI/2))},
 plant:()=>G(c(.24,.18,.4,'#f4efe1'),c(.2,.2,.02,'#5b3a28',0,.39,0),N(9,i=>{const a=i*2.4,r=.13+.022*i;return put(mesh(geos['s.2']||(geos['s.2']=new T.SphereGeometry(.2,14,10)),i%2?'#2f9e5b':'#46b96f'),Math.sin(a)*r,.72+(i%4)*.2,Math.cos(a)*r,Math.cos(a)*.6,0,-Math.sin(a)*.6)}).map(m=>(m.scale.set(.42,1.35,.75),m))),
 post:()=>{const t=tex(180,250,(x)=>{x.fillStyle='#ffc93c';x.fillRect(0,0,180,250);x.fillStyle='#ff6250';x.beginPath();x.arc(90,105,66,0,7);x.fill();x.strokeStyle='rgba(255,255,255,.65)';x.lineWidth=5;for(let i=0;i<18;i++){const a=i*.349;x.beginPath();x.moveTo(90+78*Math.cos(a),105+78*Math.sin(a));x.lineTo(90+170*Math.cos(a),105+170*Math.sin(a));x.stroke()}
   x.fillStyle='#23252c';x.beginPath();x.moveTo(38,132);[[30,70],[46,82],[48,42],[72,62],[92,24],[108,58],[136,44],[132,82],[154,78],[142,134]].forEach(p=>x.lineTo(...p));x.fill();x.fillStyle='#ffd9b8';x.beginPath();x.moveTo(54,92);x.lineTo(126,92);x.lineTo(122,132);x.lineTo(90,158);x.lineTo(58,132);x.fill();x.fillStyle='#23252c';x.beginPath();x.moveTo(50,100);x.lineTo(76,72);x.lineTo(82,102);x.lineTo(98,72);x.lineTo(130,100);x.lineTo(128,78);x.lineTo(52,78);x.fill();
   [[62],[100]].forEach(([q])=>{x.fillStyle='#fff';x.fillRect(q,107,20,16);x.fillStyle='#12a594';x.fillRect(q+5,107,11,16);x.fillStyle='#23252c';x.fillRect(q-1,104,22,4)});x.strokeStyle='#23252c';x.lineWidth=3;x.beginPath();x.moveTo(80,140);x.lineTo(100,138);x.stroke();x.fillStyle='#12a594';x.beginPath();x.moveTo(20,205);x.lineTo(70,156);x.lineTo(110,156);x.lineTo(160,205);x.fill();x.fillStyle='#f4efe1';x.fillRect(0,203,180,47);x.fillStyle='#b93626';x.font='900 30px Rubik,Arial Black,sans-serif';x.textAlign='center';x.fillText('RAYO AZUL',90,238,160)});return G(b(.84,1.14,.04,'#1f2127'),put(pic(.76,1.06,t),0,.57,.024))},
 dog:()=>{const f='#c98d4e',w='#fff3df',g=G(c(.52,.56,.16,'#4d8fb8'),c(.43,.43,.05,'#f4efe1',0,.13,0));const d=G(b(.3,.28,.5,f,0,.02,0,{r:.1}),b(.2,.16,.1,w,0,.04,.24,{r:.05}));const h=G(b(.32,.29,.27,f,0,0,0,{r:.1}),b(.18,.13,.14,w,0,.01,.17,{r:.05}),s(.035,'#23252c',0,.12,.25),s(.027,'#23252c',-.085,.18,.14),s(.027,'#23252c',.085,.18,.14),b(.09,.18,.06,'#8a5a2b',-.17,.13,0,{r:.03,rz:.35}),b(.09,.18,.06,'#8a5a2b',.17,.13,0,{r:.03,rz:-.35}),b(.24,.04,.2,'#ff6250',0,-.02,-.02,{r:.015}));h.position.set(0,.27,.24);const tl=G(b(.07,.26,.07,f,0,0,0,{r:.03}));tl.position.set(0,.22,-.24);tl.rotation.x=-.6;d.add(h,tl);d.position.y=.16;g.add(d);g.userData.dog={d,h,tl};return g},
 shelf:()=>G(b(1.3,.06,.34,'#8a4f2d'),b(1.3,.06,.34,'#8a4f2d',0,.55,0),N(13,i=>b(.075,.3+(i*7%4)*.035,.23,['#ff6250','#12a594','#ffc93c','#f4efe1','#4d8fb8'][i*3%5],-.56+i*.085,.06,0,{r:.01,rz:i===12?-.2:0})),N(5,i=>b(.075,.34,.23,['#ffc93c','#b93626','#f4efe1','#12a594','#ff9d6b'][i],-.56+i*.085,.61,0,{r:.01}))),
 mecha:()=>G(b(.09,.17,.11,'#f4efe1',-.07),b(.09,.17,.11,'#f4efe1',.07),b(.26,.2,.16,'#4d6fd0',0,.17,0),b(.1,.06,.03,'#ffc93c',0,.27,.08,{r:.01}),b(.09,.22,.1,'#ff6250',-.18,.16,0),b(.09,.22,.1,'#ff6250',.18,.16,0),b(.13,.12,.12,'#f4efe1',0,.38,0),b(.1,.03,.02,E('#7ee0a6'),0,.43,.06,{r:.008}),b(.02,.12,.02,'#ffc93c',-.05,.48,.05,{r:.005,rz:.5}),b(.02,.12,.02,'#ffc93c',.05,.48,.05,{r:.005,rz:-.5}),b(.03,.55,.03,E('#ff8a7a'),.22,.18,.1,{rx:.4})),
 fridge:()=>G(b(.62,.95,.6,'#ff6250',0,0,0,{r:.07}),b(.63,.02,.61,'#b93626',0,.62,0,{r:.005}),b(.04,.2,.05,'#f4efe1',.2,.7,.31),b(.04,.3,.05,'#f4efe1',.2,.25,.31),c(.055,.055,.17,'#12a594',-.14,.95,.05),c(.055,.055,.17,'#ffc93c',0,.95,-.05),c(.055,.055,.17,'#f4efe1',.14,.95,.08)),
 neon:()=>{const t=tex(256,110,(x)=>{x.lineJoin=x.lineCap='round';const p=()=>{x.beginPath();[[24,0],[104,0]].forEach(([o])=>{x.moveTo(o+62,34);x.lineTo(o+52,24);x.lineTo(o+22,24);x.lineTo(o+10,38);x.lineTo(o+10,74);x.lineTo(o+22,88);x.lineTo(o+52,88);x.lineTo(o+62,76);x.lineTo(o+62,58);x.lineTo(o+40,58)});x.moveTo(196,24);x.lineTo(196,64);x.moveTo(196,86);x.lineTo(196,87);x.stroke()};x.shadowColor='#ff5a7a';x.shadowBlur=20;x.strokeStyle='#ff5a7a';x.lineWidth=17;p();x.shadowBlur=0;x.strokeStyle='#ffe3e8';x.lineWidth=7;p()});const g=G(pic(1.5,.64,t,1),glow(2.2,'#ff4a70',0,0,.1,.7));g.children[0].position.z=.03;return g},
 katana:()=>G(b(1.1,.05,.05,'#e8ebf0',-.12,.12,.08,{r:.012,rz:.06}),b(.36,.06,.06,'#b93626',.58,.155,.08,{r:.015,rz:.06}),b(.04,.15,.12,'#ffc93c',.4,.1,.08,{r:.01}),b(.06,.25,.1,'#5b3a28',-.4,0,.02),b(.06,.25,.1,'#5b3a28',.25,.02,.02)),
 xmas:()=>{const k=['#ff4b3e','#ffc93c','#3ddc97','#7cc7ff'],g=G();for(let i=0;i<16;i++){const u=i/15*5.6-2.8,y=2.98-.16*Math.abs(Math.sin(i*PI/5));g.add(s(.06,E(k[i%4]),u,y,-2.88),s(.06,E(k[(i+2)%4]),-2.88,y,u));if(i<15){g.add(b(.4,.015,.015,'#1f5c3d',u+.18,y+.03,-2.92,{r:.005}),b(.015,.015,.4,'#1f5c3d',-2.92,y+.03,u+.18,{r:.005}))}}return g},
 moto:()=>{const k='#d8392b',f='#1f2127',wh=x=>G(tor(.29,.085,f,x,.36,0),c(.19,.19,.07,'#8d95a3',x,.325,0,{rx:PI/2,n:12}),c(.06,.06,.14,'#ffc93c',x,.29,0,{rx:PI/2}));return G(wh(-.62),wh(.62),b(.5,.32,.26,'#4a4f5c',-.02,.3,0),c(.06,.06,.7,'#c8ccd4',-.35,.02,.18,{rz:PI/2}),b(.52,.26,.3,k,.12,.64,0,{r:.1}),b(.62,.11,.27,f,-.38,.66,0,{r:.05}),b(.3,.14,.2,k,-.66,.7,0,{r:.05,rz:-.25}),b(.24,.28,.26,k,.52,.72,0,{r:.08}),s(.08,E('#fff1b8'),.65,.86,0),c(.03,.03,.62,'#c8ccd4',.55,.35,.1,{rz:.32}),c(.03,.03,.62,'#c8ccd4',.55,.35,-.1,{rz:.32}),b(.05,.05,.66,f,.4,1.02,0),b(.2,.03,.12,k,.62,.68,0),b(.04,.3,.04,f,-.05,.0,.2,{rx:-.4}))},
 drone:()=>{const g=G(b(.3,.13,.3,'#f4efe1',0,0,0,{r:.05}),s(.06,'#1f2127',0,.04,.15),s(.03,E('#7cf0ff'),0,.05,.2),[[-1,-1],[1,-1],[-1,1],[1,1]].flatMap(([i,j],n)=>[b(.05,.04,.3,'#2b2e36',i*.17,.06,j*.17,{ry:i*j*PI/4}),c(.17,.17,.012,new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35}),i*.28,.13,j*.28),c(.03,.03,.02,RGB[n],i*.28,.02,j*.28)]));g.userData.fly=1;return g},
};
// dónde va cada cosa
const POS={bot:[-.95,1.15,-1.72,.5],free:[-1.3,2.02,-2.94,0],cam:[2.45,0,-.55,-.9],live:[2.3,1.72,-2.9,0],app:[1.32,1.15,-1.72,-.1],rack:[-2.45,0,-2.5,0],arc:[-2.5,0,1.75,PI/2],cup:[2.4,0,.55,.2],ai:[.1,0,2.3,0],
 rug:[.25,0,.35,0],plant:[2.62,0,-2.55,0],post:[-2.95,1.45,-1.45,PI/2],dog:[-1.75,0,1.0,.9],shelf:[-2.78,2.55,1.9,PI/2],mecha:[-2.76,3.16,1.55,PI/2],fridge:[-2.6,0,.1,PI/2],neon:[.25,2.98,-2.94,0],katana:[1.75,1.35,-2.94,0],xmas:[0,0,0,0],moto:[1.75,0,1.85,.35],drone:[-.9,2.35,1.6,.7]};
const DX=.35,DZ=-2.22; // centro del escritorio

// ---------- personaje ----------
// la sudadera usa materiales propios para poder cambiar de color
const tela=new T.MeshLambertMaterial({color:'#ffc93c'}),tela2=new T.MeshLambertMaterial({color:'#e0a51c'});
function vestir(){const r=ROPA.find(r=>r[0]===(S.ropa||'')&&suya(r))||ROPA[0];tela.color.set(r[2]);tela2.color.set(r[3])}
function hero(){
 const sk='#e8ae83',ho=tela,hs=tela2,g=G();
 const body=G(b(.5,.58,.34,ho,0,.62,0,{r:.1}),b(.36,.2,.12,hs,0,1.08,.16,{r:.05}),b(.2,.16,.5,'#3a4a66',-.13,.62,-.28,{r:.06}),b(.2,.16,.5,'#3a4a66',.13,.62,-.28,{r:.06}),b(.16,.5,.17,'#3a4a66',-.13,.12,-.46,{r:.05}),b(.16,.5,.17,'#3a4a66',.13,.12,-.46,{r:.05}),b(.18,.11,.28,'#f4efe1',-.13,.02,-.5),b(.18,.11,.28,'#f4efe1',.13,.02,-.5));
 const head=G(b(.44,.42,.42,sk,0,0,0,{r:.13}),b(.49,.3,.46,'#3b2418',0,.2,.03,{r:.12}),b(.47,.26,.2,'#3b2418',0,.05,.15,{r:.08}),b(.14,.12,.12,'#3b2418',.1,.44,-.05,{r:.04,rz:.4}),b(.06,.1,.08,sk,-.23,.12,0,{r:.02}),b(.06,.1,.08,sk,.23,.12,0,{r:.02}));head.position.y=1.24;
 const hp=G(put(tor(.27,.03,'#1f2127',0,.22,0)),c(.1,.1,.08,RGB[0],-.27,.12,0,{rz:PI/2}),c(.1,.1,.08,RGB[0],.27,.12,0,{rz:PI/2}));head.add(hp);
 const arm=i=>{const a=G(b(.15,.15,.34,ho,0,-.07,-.14,{r:.05}),b(.13,.13,.24,ho,0,-.04,-.38,{r:.05}),b(.11,.09,.13,sk,0,-.02,-.53,{r:.04}));a.position.set(i*.31,1.08,-.04);a.rotation.set(-.02,i*.2,0);return a};
 const L=arm(-1),R=arm(1);body.add(L,R);g.add(body,head);return{g,body,head,hp,L,R};
}
// ---------- ventana ----------
const views={
 volcan:n=>tex(240,170,x=>{x.fillStyle=n?'#1d2b52':'#9fdcf0';x.fillRect(0,0,240,170);x.fillStyle=n?'#f4efe1':'#fff6d0';x.beginPath();x.arc(196,34,15,0,7);x.fill();x.fillStyle=n?'#2c4a55':'#5b8f7a';x.beginPath();x.moveTo(20,130);x.lineTo(100,42);x.lineTo(124,42);x.lineTo(215,130);x.fill();x.fillStyle=n?'#ff6250':'#e9f6f4';x.beginPath();x.ellipse(114,32,20,11,0,0,7);x.ellipse(132,20,15,9,0,0,7);x.fill();x.fillStyle=n?'#1c3a33':'#3f9b5c';x.fillRect(0,118,240,60);if(n){x.fillStyle='#ffc93c';for(let i=0;i<16;i++)x.fillRect(i*37%236,126+i*13%36,4,4)}}),
 ciudad:n=>tex(240,170,x=>{x.fillStyle=n?'#26244f':'#ffd9a8';x.fillRect(0,0,240,170);for(let i=0;i<9;i++){const h=50+i*47%85;x.fillStyle=n?['#3a3a74','#312f62'][i%2]:['#c97a63','#b5695a'][i%2];x.fillRect(i*28-4,170-h,27,h);x.fillStyle=n?'#ffc93c':'#ffe9c9';for(let r=0;r<h/16-1;r++)for(let q=0;q<2;q++)if((i*3+r*5+q)%3)x.fillRect(i*28+2+q*10,176-h+r*15,5,7)}}),
 playa:n=>tex(240,170,x=>{x.fillStyle=n?'#1b2f5a':'#ffcf8a';x.fillRect(0,0,240,170);x.fillStyle=n?'#f4efe1':'#ff7a55';x.beginPath();x.arc(120,86,30,0,7);x.fill();x.fillStyle=n?'#17486b':'#2f9fb5';x.fillRect(0,88,240,50);x.fillStyle=n?'#6d6a78':'#f3dca6';x.fillRect(0,132,240,40);x.fillStyle=n?'#0f2530':'#3d6b45';x.fillRect(196,50,7,90);for(let i=0;i<6;i++){x.beginPath();x.ellipse(199+24*Math.cos(i*1.05),50+14*Math.sin(i*1.05),28,6,i*1.05,0,7);x.fill()}}),
 espacio:()=>tex(240,170,x=>{x.fillStyle='#0c1022';x.fillRect(0,0,240,170);x.fillStyle='#fff';for(let i=0;i<60;i++)x.fillRect(i*71%240,i*43%170,1+i%3,1+i%3);x.fillStyle='#3a8fd0';x.beginPath();x.arc(150,130,74,0,7);x.fill();x.fillStyle='#4bb56f';x.beginPath();x.ellipse(135,100,30,16,.4,0,7);x.ellipse(186,134,22,26,.2,0,7);x.fill();x.strokeStyle='#ffc93c';x.lineWidth=5;x.beginPath();x.ellipse(52,46,34,8,-.3,0,7);x.stroke();x.fillStyle='#ff8a5c';x.beginPath();x.arc(52,46,17,0,7);x.fill()}),
};
// ---------- escena ----------
const AMB=[ // fondo, ambiente, sol, color del sol, luz de pantallas, luces de color
 ['#f2b880',2.1,2.4,'#fff2d8',1.5,0],['#eea678',1.9,2.1,'#ffe3b8',3,0],['#c97b78',1.55,1.6,'#ffc9a8',5,7],['#7a5a86',1.25,1.2,'#e8b8d0',7,13],['#3a4478',1.0,.85,'#a8b8ff',9,22],['#1c2450',.85,.6,'#8fa0ff',10,25]];
let R;try{R=new T.WebGLRenderer({canvas:document.getElementById('gl'),antialias:true,powerPreference:'high-performance'})}catch(e){return null}
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const sc=new T.Scene();sc.background=new T.Color(AMB[0][0]);
const cam=new T.OrthographicCamera(-5,5,5,-5,.1,60);
const hemi=new T.HemisphereLight('#ffffff','#b08a70',2),sun=new T.DirectionalLight('#fff',2);
sun.position.set(5,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-5.5,right:5.5,top:5.5,bottom:-5.5,near:1,far:22});sun.shadow.bias=-.0012;sun.shadow.normalBias=.03;
const pS=new T.PointLight('#8fd0ff',2,4,1.6),pA=new T.PointLight('#f0f',0,8,1.4),pB=new T.PointLight('#0ff',0,8,1.4);pS.position.set(DX,1.9,-1.75);pA.position.set(-2.2,1.6,1.2);pB.position.set(1.9,2.4,-1.7);
sc.add(hemi,sun,pS,pA,pB);
const shell=new T.Group(),world=new T.Group();sc.add(shell,world);
const slots={},pops=[];let H=hero(),ambNow=AMB[0].map(v=>v),lt=0;
function setSlot(id,g,pop){if(slots[id])world.remove(slots[id]);slots[id]=g;if(g){world.add(g);if(pop){g.userData.s0=1;pops.push({g,t:0})}}R.shadowMap.needsUpdate=true}
let night=null,roomI=-1;
function buildShell(){
 const ri=Math.min(S.moves,ROOMS.length-1),n=S.gear.light>=3;if(ri===roomI&&n===night)return;roomI=ri;night=n;const r=ROOMS[ri];
 shell.clear();
 shell.add(G(b(6.2,.25,6.2,r.floor,.05,-.25,.05,{r:.03}),N(9,i=>b(.02,.012,6.1,r.plank,-2.4+i*.65,-.004,.05,{r:.004})),b(6.3,3.45,.18,r.wall,.0,-.25,-3.09,{r:.04}),b(.18,3.45,6.3,r.wall2,-3.09,-.25,.0,{r:.04}),b(6,.16,.05,'#f4efe1',0,0,-2.98,{r:.015}),b(.05,.16,6,'#f4efe1',-2.98,0,0,{r:.015})));
 const v=pic(1.62,1.15,views[r.view](n),1);
 const w=at(G(b(1.82,1.35,.08,'#f4efe1',0,-.675,0),v,b(.05,1.15,.05,'#f4efe1',0,-.575,.05,{r:.012}),b(2,.09,.2,'#f4efe1',0,-.76,.07)),-2.97,1.85,.2,PI/2);v.position.z=.045;shell.add(w);
 R.shadowMap.needsUpdate=true;
}
function place(id,pop){ // vuelve a dibujar una pieza según la partida
 if(id in P){const t=S.gear[id];let g=P[id](t);const dy=1.15;
  if(id==='desk')at(g,DX,0,DZ);else if(id==='mon')at(g,DX-.05,dy,DZ-.28);else if(id==='kb')at(g,DX,dy+.01,DZ+.42);else if(id==='mouse')at(g,DX+.66,dy+.01,DZ+.4);else if(id==='chair')at(g,DX,0,-1.02);else if(id==='aud')at(g,DX,dy,DZ-.2);else if(id==='pc')at(g,2.42,0,-1.75);
  setSlot(id,g,pop&&id!=='light');if(id==='light'){buildShell()}if(id==='aud')H.hp.visible=t>=2;
 }else{const on=S.gen[id]||S.dec[id];if(!on){if(slots[id])setSlot(id,null);return}if(slots[id]&&!pop)return;const p=POS[id];setSlot(id,at(Q[id](),...p),pop)}
}
function buildAll(){vestir();buildShell();if(!H.g.parent){world.add(H.g);H.g.position.set(DX,.02,-1.12)}Object.keys(P).forEach(k=>place(k));Object.keys(Q).forEach(k=>{if(slots[k])setSlot(k,null);place(k)});ambNow=null}
// paquete sorpresa
let pack=null;
function dropPack(){const g=G(b(.5,.42,.5,'#d9a05f'),b(.12,.44,.52,'#ff6250',0,-.005,0,{r:.01}),b(.52,.44,.12,'#ff6250',0,-.005,0,{r:.01}),tor(.09,.03,'#ff6250',-.08,.5,0,0,.4),tor(.09,.03,'#ff6250',.08,.5,0,0,-.4),glow(1.9,'#ffe08a',0,.25,0,1.4));at(g,.95,6,.75,.4);g.userData.v=0;pack=g;world.add(g)}
function takePack(){if(pack)world.remove(pack);pack=null;R.shadowMap.needsUpdate=true}
let W=1,Hh=1,yaw=0,yawT=0,zoom=1.25,top=60,unit=1;
function size(w,h){W=w;Hh=h;R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setSize(w,h,false);top=w>560?20:72}
function camera(){const a=PI/4+yaw,el=.56,u=Math.max(9.1/W,8.9/(Hh-top))*zoom;unit=u;cam.left=-W/2*u;cam.right=W/2*u;const sh=(top/2-(W>560?0:10))*u;cam.top=Hh/2*u+sh;cam.bottom=-Hh/2*u+sh;const tx=0,ty=.78,tz=0;cam.position.set(tx+20*Math.sin(a)*Math.cos(el),ty+20*Math.sin(el),tz+20*Math.cos(a)*Math.cos(el));cam.lookAt(tx,ty,tz);cam.updateProjectionMatrix()}
const V=new T.Vector3();
function proj(o,dy=0){if(!o)return null;o.getWorldPosition(V);V.y+=dy;V.project(cam);return{x:(V.x+1)/2*W,y:(1-V.y)/2*Hh}}
let armT=0,armS=0,tScr=0,happy=0,c1=new T.Color(),c2=new T.Color();
function frame(t,dt,turbo){
 // luces por nivel, con transición suave
 const A=AMB[S.gear.light];if(!ambNow){ambNow=[c1.set(A[0]).clone(),A[1],A[2],c2.set(A[3]).clone(),A[4],A[5]]}
 const k=Math.min(1,dt*2.5);ambNow[0].lerp(c1.set(A[0]),k);ambNow[3].lerp(c2.set(A[3]),k);for(const i of[1,2,4,5])ambNow[i]+=(A[i]-ambNow[i])*k;
 sc.background.copy(ambNow[0]);hemi.intensity=ambNow[1];sun.intensity=ambNow[2];sun.color.copy(ambNow[3]);pS.intensity=ambNow[4]*(turbo?1.8:1);
 const hs=turbo?1.1:.09;RGB.forEach((m,i)=>m.color.setHSL((i/6+t*hs)%1,1,.6));
 const lv=S.gear.light,ri=turbo?Math.max(16,ambNow[5]*1.4):ambNow[5];pA.intensity=pB.intensity=ri;
 if(lv>=4||turbo){pA.color.setHSL((t*hs)%1,1,.55);pB.color.setHSL((t*hs+.45)%1,1,.55)}else{pA.color.set('#ff7a5c');pB.color.set('#2fd6c4')}
 if((tScr+=dt)>(turbo?.06:.14)){tScr=0;drawScreens(t,turbo)}
 // personaje
 armS*=Math.exp(-dt*9);const ty=armS;H.L.rotation.x=-.03+Math.max(0,Math.sin(armT*2.1))*.42*ty;H.R.rotation.x=-.03+Math.max(0,Math.cos(armT*2.1))*.42*ty;
 H.head.rotation.x=.05*Math.sin(t*1.6)+(turbo?.14*Math.sin(t*14):0);H.head.rotation.z=.05*Math.sin(t*.8);H.head.position.y=1.24+.012*Math.sin(t*2.4);H.body.scale.y=1+.008*Math.sin(t*2.4)+.03*ty;
 if(!turbo&&ty<.05){H.L.rotation.x+=Math.max(0,Math.sin(t*5))*.08;H.R.rotation.x+=Math.max(0,Math.cos(t*5))*.08}
 happy=Math.max(0,happy-dt);
 for(const id in slots){const g=slots[id];if(!g)continue;const u=g.userData;
  if(u.dog){const e=happy>0||turbo;u.dog.tl.rotation.z=Math.sin(t*(e?26:7))*(e?.7:.35);u.dog.d.position.y=.16+(e?Math.abs(Math.sin(t*9))*.22:0);u.dog.h.rotation.z=.12*Math.sin(t*.9);u.dog.h.rotation.x=.05*Math.sin(t*1.7)}
  if(u.fly){g.position.y=POS.drone[1]+.12*Math.sin(t*1.8);g.position.x=POS.drone[0]+.2*Math.sin(t*.7);g.rotation.z=.08*Math.sin(t*.7)}
  if(u.bob){g.rotation.y=.5+.35*Math.sin(t*1.3);g.position.y=1.15+Math.abs(Math.sin(t*4))*.03}
  if(id==='ai')g.children.forEach(o=>{if(o.userData.spin){o.rotation.y=t*.9;o.position.y=.95+.05*Math.sin(t*2)}});
  if(id==='cup')g.children[g.children.length-1].rotation.y=t*2;
 }
 for(let i=pops.length;i--;){const p=pops[i];p.t+=dt*1.9;const q=Math.min(1,p.t),e=1+Math.pow(2,-9*q)*Math.sin((q*9-.75)*2.09);p.g.scale.setScalar(Math.max(.01,q<1?e:1));R.shadowMap.needsUpdate=true;if(q>=1)pops.splice(i,1)}
 if(pack){const u=pack.userData;if(pack.position.y>.01||u.v){u.v-=14*dt;pack.position.y+=u.v*dt;if(pack.position.y<=0){pack.position.y=0;u.v=u.v<-1.6?-u.v*.42:0}R.shadowMap.needsUpdate=true}else{pack.rotation.z=.07*Math.sin(t*11)*(Math.sin(t*2.2)>0);pack.scale.setScalar(1+.05*Math.sin(t*6))}}
 zoom+=(1-zoom)*Math.min(1,dt*3);yaw+=(yawT+.03*Math.sin(t*.25)-yaw)*Math.min(1,dt*8);camera();R.render(sc,cam);
}
// miniaturas de la tienda
let TR,tsc,tcam;const thumbs={};
function thumb(id,t){
 const key=id+(t??'');if(thumbs[key])return thumbs[key];
 try{if(!TR){const cv=document.createElement('canvas');TR=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true});TR.setSize(144,144,false);tsc=new T.Scene();tsc.background=new T.Color('#cfe3da');const d=new T.DirectionalLight('#fff',2.6);d.position.set(4,8,6);tsc.add(new T.HemisphereLight('#fff','#c0a890',2.1),d);tcam=new T.OrthographicCamera(-1,1,1,-1,.1,60);tcam.position.set(10,8,12);tcam.lookAt(0,0,0)}
 let g;if(id==='light')g=[()=>G(c(.05,.05,.5,'#2b2e36',0,.25,0),c(.12,.12,.16,'#2b2e36',0,.15,0),s(.26,E('#fff1b8'),0,0,0)),()=>G(c(.3,.34,.08,'#2b2e36'),c(.04,.04,1.5,'#2b2e36'),c(.25,.45,.5,E('#ffd98a'),0,1.4,0)),()=>G(N(4,i=>b(1.2,.1,.08,E('#35d6c2'),0,i*.3,0,{rz:.12}))),()=>G([[0,0],[.42,.24],[.84,0],[.42,-.24]].map(([x,y],i)=>c(.25,.25,.08,E(['#ff6250','#ffc93c','#35d6c2','#7cc7ff'][i]),x,y,0,{rx:PI/2,n:6}))),()=>G(N(6,i=>b(1.2,.1,.08,E(['#ff6250','#ffc93c','#3ddc97','#35b6ff','#8f7bff','#ff6fae'][i]),0,i*.18,0))),()=>G(N(4,i=>tor(.25+i*.2,.04,E(['#fff','#ff6fae','#35b6ff','#3ddc97'][i]),0,0,0)))][t]();
 else if(id==='xmas')g=G(N(7,i=>s(.1,E(['#ff4b3e','#ffc93c','#3ddc97','#4d8fd0'][i%4]),i*.26,.18*Math.pow((i-3)/3,2),0)),N(6,i=>b(.27,.03,.03,'#1f5c3d',.13+i*.26,.1+.15*Math.pow((i-2.5)/3,2),0)));
 else g=id in P?P[id](t):Q[id]();
 g.traverse(o=>{if(o.isSprite)o.visible=false});if(id==='chair'||id==='rug')g.rotation.y=id==='rug'?0:2.6;if(id==='aud'&&t>3)g.scale.setScalar(.8);
 tsc.add(g);g.updateMatrixWorld(true);const bx=new T.Box3();g.traverse(o=>{if(o.isMesh)bx.expandByObject(o)});const ce=bx.getCenter(new T.Vector3()),sp=bx.getSize(new T.Vector3()).length()/2*.94;
 tcam.position.set(ce.x+7,ce.y+5.5,ce.z+10);tcam.lookAt(ce);tcam.left=tcam.bottom=-sp;tcam.right=tcam.top=sp;tcam.updateProjectionMatrix();RGB.forEach((m,i)=>m.color.setHSL(i/6,1,.6));drawScreens(1,false);
 TR.render(tsc,tcam);thumbs[key]=TR.domElement.toDataURL('image/png');tsc.remove(g)}catch(e){thumbs[key]=''}return thumbs[key];
}
return{info:()=>({...R.info.render}),size,frame,place,vestir,buildAll,buildShell,thumb,dropPack,takePack,proj,type(){type();armT++;armS=1},cheer(s=1.6){happy=s},turn(d){yawT=Math.max(-.42,Math.min(.42,d))},get yaw(){return yawT},get pack(){return pack},slot:id=>slots[id],hero:()=>H.head,punch(k){zoom=Math.max(.965,zoom-k)},intro(){zoom=1.5}};
})();
