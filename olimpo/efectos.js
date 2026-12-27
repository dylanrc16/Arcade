// Chispas, polvo, escombros, anillos, grietas, estelas y avisos.
import * as THREE from 'three';
import {Forja,material,RUIDO,azar,entre,roca,cono,enLineal} from './forma.js';
import {V,lim} from './huesos.js';
const AD=THREE.AdditiveBlending,O=new THREE.Object3D(),CO=new THREE.Color();

class Puntos{
  constructor(esc,n,ad){this.n=n;this.k=0;this.l=Array.from({length:n},()=>({v:0,p:V(),d:V()}));
    const g=this.g=new THREE.BufferGeometry();this.P=new Float32Array(n*3);this.C=new Float32Array(n*4);this.S=new Float32Array(n);
    for(const [k,a,m] of [['position',this.P,3],['col',this.C,4],['tam',this.S,1]]){const b=new THREE.BufferAttribute(a,m);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,b)}
    this.m=new THREE.Points(g,enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:ad?AD:THREE.NormalBlending,uniforms:{al:{value:600}},
      vertexShader:'attribute vec4 col;attribute float tam;uniform float al;varying vec4 c;varying float se;void main(){c=col;se=fract(float(gl_VertexID)*.618)*40.;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(tam*al/max(.4,-p.z),0.,'+(ad?'90.':'260.')+');}',
      fragmentShader:ad?'varying vec4 c;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,r);gl_FragColor=vec4(mix(c.rgb,vec3(1.),smoothstep(.45,0.,r)*.6)*a*c.a,1.);}':'varying vec4 c;varying float se;'+RUIDO+'void main(){vec2 q=gl_PointCoord;float r=length(q-.5)*2.;float n=vn(vec3(q*3.2,se+c.a))*.55+vn(vec3(q*7.5,se))*.3+vn(vec3(q*16.,se))*.15;gl_FragColor=vec4(c.rgb*(.62+.45*n+.25*(1.-q.y)),c.a*smoothstep(.22,.75,n+.42-r*.62)*smoothstep(1.,.55,r));}'}),ad?4.5:.62));
    this.m.frustumCulled=false;this.m.renderOrder=ad?6:5;esc.add(this.m)}
  uno(p,d,vida,tam,col,o={}){const q=this.l[this.k=(this.k+1)%this.n];q.p.copy(p);q.d.copy(d);q.v=q.V=vida;q.t=tam;CO.set(col);q.r=Math.pow(CO.r,.4545);q.g=Math.pow(CO.g,.4545);q.b=Math.pow(CO.b,.4545);q.gr=o.gr??9;q.f=o.f??1.2;q.cr=o.cr||0;q.a=o.a??1;q.im=o.iman||null;q.s=o.suelo??1}
  paso(dt){const {P,C,S}=this;for(let i=0;i<this.n;i++){const q=this.l[i];if(q.v<=0){S[i]=0;C[i*4+3]=0;continue}
    q.v-=dt;const e=Math.exp(-q.f*dt);q.d.multiplyScalar(e);q.d.y-=q.gr*dt;
    if(q.im){const x=q.im(),L=1-q.v/q.V;q.p.lerp(x,L*L*dt*9)}
    q.p.addScaledVector(q.d,dt);if(q.s&&q.p.y<.03){q.p.y=.03;q.d.y*=-.35;q.d.x*=.6;q.d.z*=.6}
    const t=lim(q.v/q.V,0,1);P[i*3]=q.p.x;P[i*3+1]=q.p.y;P[i*3+2]=q.p.z;S[i]=q.t*(q.cr?1+(1-t)*q.cr:.35+.65*t);C[i*4]=q.r;C[i*4+1]=q.g;C[i*4+2]=q.b;C[i*4+3]=q.a*Math.min(1,t*2.2)}
    for(const k of ['position','col','tam'])this.g.attributes[k].needsUpdate=true}
}
const disco=(frag,ad,u={})=>enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,blending:ad?AD:THREE.NormalBlending,uniforms:{f:{value:0},a:{value:1},c:{value:new THREE.Color()},...u},
  vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float f,a;uniform vec3 c;varying vec2 u;'+frag}),ad?2.6:1.1);

export function crearEfectos(esc,bajo){
  const chi=new Puntos(esc,bajo?320:520,true),pol=new Puntos(esc,bajo?110:190,false),d=V(),z=V();
  const plano=new THREE.PlaneGeometry(2,2);plano.rotateX(-Math.PI/2);
  const pool=(n,mat)=>Array.from({length:n},()=>{const m=new THREE.Mesh(plano,mat());m.visible=false;m.renderOrder=3;esc.add(m);return {m,v:0}});
  const sig=l=>l.reduce((a,b)=>b.v<a.v?b:a);
  // ondas de choque
  const ani=pool(7,()=>disco('void main(){float r=length(u);float e=smoothstep(.80,.96,r)*smoothstep(1.,.97,r);float b=smoothstep(.55,.95,r)*smoothstep(1.,.95,r)*.35;gl_FragColor=vec4(c*(e+b)*a,1.);}',true));
  // avisos en el suelo
  const avi=pool(16,()=>disco('void main(){float r=length(u);if(r>1.)discard;float e=smoothstep(.90,.95,r);float l=step(r,f)*.34+smoothstep(.05,0.,abs(r-f))*.5;gl_FragColor=vec4(c,(e*.9+l)*a);}',false));
  // grietas
  const tx=(()=>{const k=document.createElement('canvas');k.width=k.height=256;const x=k.getContext('2d');x.translate(128,128);x.lineCap='round';
    const g=x.createRadialGradient(0,0,4,0,0,70);g.addColorStop(0,'rgba(20,26,34,.75)');g.addColorStop(1,'rgba(20,26,34,0)');x.fillStyle=g;x.fillRect(-128,-128,256,256);
    const rama=(a,r,w,p)=>{let X=Math.cos(a)*r,Y=Math.sin(a)*r;for(let i=0;i<9;i++){x.lineWidth=w*=.84;x.strokeStyle='rgba(18,24,32,.9)';x.beginPath();x.moveTo(X,Y);a+=entre(-.45,.45);X+=Math.cos(a)*13;Y+=Math.sin(a)*13;x.lineTo(X,Y);x.stroke();if(p&&azar()<.3){const q=[X,Y];x.save();x.translate(X,Y);rama(a+entre(-1,1),0,w*.7,0);x.restore()}if(Math.hypot(X,Y)>118)break}};
    for(let i=0;i<11;i++)rama(i*.571+entre(-.15,.15),8,7,1);return new THREE.CanvasTexture(k)})();
  const gri=pool(12,()=>{const m=disco('uniform sampler2D tx;uniform float br;void main(){vec4 q=texture2D(tx,u*.5+.5);vec3 k=mix(vec3(.10,.13,.17),c,br*q.a);gl_FragColor=vec4(k,q.a*a);}',false,{tx:{value:tx},br:{value:0}});m.polygonOffsetFactor=-2;return m});
  // escombros
  const NR=bajo?60:100,rg=roca(1,0);rg.scale(1.1,.62,.85);rg.rotateZ(.4);const roc=new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({roughness:.8,flatShading:true}),NR);roc.frustumCulled=false;roc.castShadow=true;
  const rl=Array.from({length:NR},()=>({v:0,p:V(),d:V(),r:V(),w:V()}));let rk=0;for(let i=0;i<NR;i++){O.scale.setScalar(0);O.updateMatrix();roc.setMatrixAt(i,O.matrix);roc.setColorAt(i,CO.set('#fff'))}esc.add(roc);
  // esquirlas de hielo que caen
  const eg=cono(.42,3,5);eg.rotateX(Math.PI);eg.translate(0,1.5,0);const eM=new THREE.MeshStandardMaterial({color:'#a5dcf5',roughness:.15,emissive:'#2f7fa5',emissiveIntensity:.5,flatShading:true});
  const esq=Array.from({length:12},()=>{const m=new THREE.Mesh(eg,eM);m.visible=false;m.castShadow=true;esc.add(m);return {m,v:0}});
  // estela del arma
  const NT=22,tg=new THREE.BufferGeometry(),tp=new Float32Array(NT*6),ta=new Float32Array(NT*2);tg.setAttribute('position',new THREE.BufferAttribute(tp,3));tg.setAttribute('al',new THREE.BufferAttribute(ta,1));
  {const ix=[];for(let i=0;i<NT-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}tg.setIndex(ix)}
  const tm=new THREE.Mesh(tg,enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:AD,uniforms:{c:{value:new THREE.Color('#8fe9ff')},g:{value:1}},vertexShader:'attribute float al;varying float a;void main(){a=al;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float g;varying float a;void main(){gl_FragColor=vec4(c*a*a*.34*g,1.);}'}),3.2));tm.frustumCulled=false;tm.renderOrder=6;esc.add(tm);
  const hist=[];
  // destellos
  const dm=()=>enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,blending:AD,uniforms:{a:{value:0},c:{value:new THREE.Color()},g:{value:0}},vertexShader:'varying vec2 u;uniform float a;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0,0,0,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec2 u;uniform float a,g;uniform vec3 c;void main(){float s=sin(g),k=cos(g);vec2 p=vec2(u.x*k-u.y*s,u.x*s+u.y*k);float r=length(u);float e=max(0.,1.-abs(p.x)*22.*(.15+r))*max(0.,1.-abs(p.y))+max(0.,1.-abs(p.y)*22.*(.15+r))*max(0.,1.-abs(p.x));float h=exp(-r*5.);gl_FragColor=vec4((c*(h*1.2+e)+vec3(e*e*.7+h*h*.6))*a*smoothstep(1.,.6,r),1.);}'}),2.6);
  const des=Array.from({length:6},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),dm());m.visible=false;m.renderOrder=9;m.frustumCulled=false;esc.add(m);return {m,v:0}});
  // rayo de icor
  const rg2=new THREE.CylinderGeometry(1,1,1,14,1,true);rg2.translate(0,.5,0);
  const rm=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:AD,side:2,uniforms:{t:{value:0},a:{value:0}},vertexShader:'varying vec3 n;varying vec3 v;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);v=-normalize(p.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*p;}',
    fragmentShader:`uniform float t,a;varying vec3 n;varying vec3 v;varying vec2 u;${RUIDO}void main(){float f=abs(dot(normalize(n),v));float q=.65+.5*vn(vec3(u.x*12.,u.y*14.-t*22.,t));gl_FragColor=vec4(mix(vec3(1.,.35,.05),vec3(1.,.9,.6),pow(f,3.))*pow(f,1.6)*q*a,1.);}`}),6);
  const rayo=new THREE.Mesh(rg2,rm);rayo.visible=false;rayo.frustumCulled=false;rayo.renderOrder=7;esc.add(rayo);
  // aura de la furia: llamas alrededor del cuerpo, remolino en el piso y luz propia
  const VA='varying vec2 u;uniform float lado;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);p.xyz+=vec3(1.,0.,0.)*position.x+up*position.y;p.xyz*=1.+lado/length(p.xyz);gl_Position=projectionMatrix*p;}';
  const aura=[.45,-.30].map((l,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(i?2.5:3.3,i?2.9:3.7).translate(0,i?1.10:1.45,0),enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:AD,uniforms:{t:{value:0},a:{value:0},lado:{value:l},fr:{value:i}},vertexShader:VA,
    fragmentShader:`uniform float t,a,fr;varying vec2 u;${RUIDO}void main(){float y=u.y*.5+.5;vec2 q=vec2(u.x*1.9,u.y*1.5);float n=vn(vec3(q.x*2.,q.y*1.7-t*3.6,t*.8+fr*9.))*.55+vn(vec3(q.x*4.6,q.y*3.6-t*6.4,t+fr*5.))*.30+vn(vec3(q.x*10.,q.y*7.-t*9.,t))*.15;
      float w=mix(.60,.34,y)*smoothstep(-.02,.16,y);float d=abs(u.x+(n-.5)*.75*y)/max(w,.02);float cu=smoothstep(1.2,.35,d);
      // lenguas: el ruido se afila hacia arriba y deja huecos por donde se ve el fondo
      float fl=smoothstep(.40,.60,n+cu*.22-y*.30)*cu*smoothstep(1.,.5,y);float bo=smoothstep(.40,.50,n+cu*.22-y*.30)-smoothstep(.50,.66,n+cu*.22-y*.30);
      float hu=mix(1.,smoothstep(.35,.95,d)*.8+.05,fr);vec3 c=vec3(.01,.30,.42)*fl+vec3(.12,.95,.90)*bo*cu*smoothstep(1.,.45,y);gl_FragColor=vec4(c*hu*a,1.);}`}),i?.75:1.15));m.frustumCulled=false;m.renderOrder=i?8:4;m.visible=false;esc.add(m);return m});
  const rem=new THREE.Mesh(plano,disco('uniform float t;'+RUIDO+'void main(){float r=length(u),g=atan(u.y,u.x);float n=vn(vec3(cos(g+r*3.-t*2.6)*2.4,sin(g+r*3.-t*2.6)*2.4,r*5.-t*1.5));float s=smoothstep(.48,.74,n)*smoothstep(1.,.55,r)*smoothstep(.10,.32,r);float e=smoothstep(.055,.0,abs(r-.82-.03*sin(g*9.+t*5.)))*.8;gl_FragColor=vec4(c*(s+e)*a,1.);}',true,{t:{value:0}}));rem.material.uniforms.c.value.setStyle('#3fe8dc','');rem.visible=false;rem.renderOrder=3;esc.add(rem);
  const lFu=new THREE.PointLight('#39e6da',0,11,1.5);esc.add(lFu);
  // nieve en el aire
  const NN=bajo?260:480,ng=new THREE.BufferGeometry(),np=new Float32Array(NN*3);for(let i=0;i<NN*3;i++)np[i]=azar();ng.setAttribute('position',new THREE.BufferAttribute(np,3));
  const nm=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},al:{value:600},ce:{value:V()}},vertexShader:'uniform float t,al;uniform vec3 ce;varying float o;void main(){vec3 b=vec3(26.,14.,26.);vec3 p=position*b+vec3(t*1.3+sin(t*.7+position.y*20.)*.4,-t*(.7+position.x*.6),t*.5);p=mod(p-ce+b*.5,b)-b*.5+ce;vec4 q=viewMatrix*vec4(p,1.);o=smoothstep(.6,2.5,-q.z)*smoothstep(13.,8.,-q.z);gl_Position=projectionMatrix*q;gl_PointSize=(.028+.03*position.z)*al/max(.5,-q.z);}',fragmentShader:'varying float o;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,.97,.92,o*.8*smoothstep(1.,.3,r));}'}),.8);
  const nie=new THREE.Points(ng,nm);nie.frustumCulled=false;nie.renderOrder=4;esc.add(nie);

  const X={
    chispas(p,n=14,col='#ffb648',vel=6,o={}){for(let i=0;i<n;i++){d.set(entre(-1,1),entre(-.2,1.2),entre(-1,1)).normalize().multiplyScalar(vel*entre(.35,1.2));if(o.dir)d.addScaledVector(o.dir,vel*.6);chi.uno(p,d,entre(.25,.75)*(o.vida||1),entre(.05,.13)*(o.tam||1),col,o)}},
    polvo(p,n=10,vel=3,tam=1,col='#dfe6ee',a=.5){for(let i=0;i<n;i++){const g=i/n*6.283+entre(-.3,.3);d.set(Math.cos(g)*vel*entre(.5,1.1),entre(.3,1.4),Math.sin(g)*vel*entre(.5,1.1));z.copy(p);z.y+=.15;pol.uno(z,d,entre(.6,1.3),tam*entre(.7,1.3),col,{gr:-.2,f:2.4,cr:1.6,a})}},
    brasa(p,col='#ff9a2e',tam=1,vy=1.4){d.set(entre(-.4,.4),entre(.3,1)*vy,entre(-.4,.4));chi.uno(p,d,entre(.6,1.3),entre(.05,.11)*tam,col,{gr:-1.2,f:.8})},
    iman(p,fn,col){d.set(entre(-3,3),entre(1,5),entre(-3,3));chi.uno(p,d,entre(1.2,1.9),entre(.12,.24),col,{gr:0,f:1.2,iman:fn,suelo:0})},
    onda(p,r,col='#ffd9a0',vida=.5,a=1,sig0){const q=sig(ani);q.v=q.V=vida;q.r=r;q.a=a;q.m.material.uniforms.c.value.setStyle(col,'');q.m.position.set(p.x,.05,p.z);q.m.visible=true;q.fn=sig0;return q},
    aviso(p,r,vida,rojo){const q=sig(avi);q.v=q.V=vida;q.m.position.set(p.x,.035,p.z);q.m.scale.setScalar(r);q.m.material.uniforms.c.value.setStyle(rojo?'#ff3a22':'#ffc83a','');q.m.visible=true;return q},
    grieta(p,r,br=0){const q=sig(gri);q.v=q.V=14;q.m.position.set(p.x,.018,p.z);q.m.rotation.y=azar()*6;q.m.scale.setScalar(r);q.br=br;q.m.material.uniforms.c.value.setStyle('#ff8a2a','');q.m.visible=true},
    rocas(p,n,col='#b9b3a8',vel=6,tam=.2){for(let i=0;i<n;i++){const q=rl[rk=(rk+1)%NR];q.p.copy(p);q.p.x+=entre(-.5,.5);q.p.z+=entre(-.5,.5);q.d.set(entre(-1,1)*vel*.7,entre(.4,1.2)*vel,entre(-1,1)*vel*.7);q.r.set(azar()*6,azar()*6,0);q.w.set(entre(-9,9),entre(-9,9),0);q.t=tam*entre(.4,1.4);q.v=entre(1.6,3);roc.setColorAt(rk,CO.set(col))}roc.instanceColor.needsUpdate=true},
    esquirla(p,vida,fn){const q=sig(esq);q.v=q.V=vida;q.p=p.clone();q.fn=fn;q.cae=0;q.m.visible=false;q.m.rotation.set(0,azar()*6,0)},
    destello(p,tam=1,col='#ffd27a',vida=.35,g=0){const q=sig(des);q.v=q.V=vida;q.m.position.copy(p);q.t=tam;q.m.material.uniforms.c.value.setStyle(col,'');q.m.material.uniforms.g.value=g;q.m.visible=true;return q},
    rayo(a,b,g,al){rayo.visible=al>0;if(al<=0)return;rayo.position.copy(a);d.subVectors(b,a);const L=d.length();rayo.quaternion.setFromUnitVectors(z.set(0,1,0),d.normalize());rayo.scale.set(g,L,g);rm.uniforms.a.value=al},
    estela(a,b,on,col,g=1){tm.material.uniforms.g.value=g;if(on){hist.unshift([a.clone(),b.clone(),1]);if(col)tm.material.uniforms.c.value.setStyle(col,'')}if(hist.length>NT)hist.length=NT},
    furia(p,k,t){const v=k>.01;for(const m of aura){m.visible=v;if(v){m.position.set(p.x,p.y,p.z);m.material.uniforms.a.value=k*(.88+.12*Math.sin(t*21));m.material.uniforms.t.value=t}}rem.visible=v;if(v){rem.position.set(p.x,.045,p.z);rem.scale.setScalar(1.55+.35*k);rem.material.uniforms.t.value=t;rem.material.uniforms.a.value=k*.42}lFu.position.set(p.x,1.5,p.z);lFu.intensity=k*(13+Math.sin(t*17)*4+Math.sin(t*29)*3)},
    limpia(){O.position.set(0,-99,0);O.scale.setScalar(0);O.updateMatrix();for(let i=0;i<NR;i++){rl[i].v=0;roc.setMatrixAt(i,O.matrix)}roc.instanceMatrix.needsUpdate=true;for(const l of [ani,avi,esq,des])for(const q of l){q.v=0;q.m.visible=false}rayo.visible=false},
    alto(px,fov){const v=px/(2*Math.tan(fov*Math.PI/360));chi.m.material.uniforms.al.value=v;pol.m.material.uniforms.al.value=v;nm.uniforms.al.value=v},
    paso(dt,t,cam){
      chi.paso(dt);pol.paso(dt);
      for(const q of ani)if(q.v>0){q.v-=dt;const k=1-q.v/q.V,s=q.fn?q.fn(k):q.r*(1-(1-k)**2.2);q.m.scale.setScalar(Math.max(.01,s));q.m.material.uniforms.a.value=q.a*(1-k)**.8;if(q.v<=0)q.m.visible=false}
      for(const q of avi)if(q.v>0){q.v-=dt;const k=1-q.v/q.V;q.m.material.uniforms.f.value=k;q.m.material.uniforms.a.value=Math.min(1,k*8)*.85;if(q.v<=0)q.m.visible=false}
      for(const q of gri)if(q.v>0){q.v-=dt;q.m.material.uniforms.a.value=Math.min(1,q.v/3)*.85;q.m.material.uniforms.br.value=q.br*lim((q.v-q.V+4)/4,0,1);if(q.v<=0)q.m.visible=false}
      let c=0;for(let i=0;i<NR;i++){const q=rl[i];if(q.v<=0)continue;c=1;q.v-=dt;q.d.y-=17*dt;q.p.addScaledVector(q.d,dt);if(q.p.y<q.t*.45){q.p.y=q.t*.45;q.d.y*=-.32;q.d.x*=.62;q.d.z*=.62;q.w.multiplyScalar(.5)}
        q.r.addScaledVector(q.w,dt);O.position.copy(q.p);O.rotation.set(q.r.x,q.r.y,0);O.scale.setScalar(q.t*lim(q.v*2.5,0,1));O.updateMatrix();roc.setMatrixAt(i,O.matrix)}if(c)roc.instanceMatrix.needsUpdate=true;
      for(const q of esq)if(q.v>0){q.v-=dt;const y=lim(q.v/.38,0,1);if(q.v<.38){q.m.visible=true;q.m.position.set(q.p.x,-.25+y*17,q.p.z)}if(q.v<=0){q.m.visible=false;q.fn&&q.fn(q.p)}}
      for(let i=0;i<hist.length;i++)hist[i][2]-=dt*6.5;while(hist.length&&hist[hist.length-1][2]<=0)hist.pop();
      for(let i=0;i<NT;i++){const h=hist[Math.min(i,hist.length-1)];if(!h){ta[i*2]=ta[i*2+1]=0;continue}h[0].toArray(tp,i*6);h[1].toArray(tp,i*6+3);const a=i<hist.length?Math.max(0,h[2]):0;ta[i*2]=a*.15;ta[i*2+1]=a}
      tg.attributes.position.needsUpdate=tg.attributes.al.needsUpdate=true;tm.visible=hist.length>1;
      for(const q of des)if(q.v>0){q.v-=dt;const k=q.v/q.V;q.m.scale.setScalar(q.t*(.6+.4*k));q.m.material.uniforms.a.value=Math.sin(Math.min(1,k*1.3)*Math.PI*.5);if(q.v<=0)q.m.visible=false}
      rm.uniforms.t.value=t;nm.uniforms.t.value=t;nm.uniforms.ce.value.copy(cam.position);
    }};
  return X;
}
