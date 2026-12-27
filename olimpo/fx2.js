// Piso que se rompe: brasas donde Talos parte las losas, y grietas de fuego que corren por la arena.
import * as THREE from 'three';
import {Forja,material,RUIDO,azar,entre,M,enLineal} from './forma.js';
import {V,lim} from './huesos.js';
export function crearDestrozos(J,bajo){
  const esc=J.esc,plano=new THREE.PlaneGeometry(2,2);plano.rotateX(-Math.PI/2);
  const VS='varying vec2 u;varying vec3 w;void main(){u=uv*2.-1.;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
  const ofs={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,transparent:true,depthWrite:false};
  // cráter: borde irregular, costra oscura y venas al rojo
  const mC=()=>enLineal(new THREE.ShaderMaterial({...ofs,uniforms:{t:{value:0},k:{value:0},br:{value:1},s:{value:azar()*50}},vertexShader:VS,
    fragmentShader:`uniform float t,k,br,s;varying vec2 u;varying vec3 w;${RUIDO}void main(){float r=length(u),g=atan(u.y,u.x);float bo=.80+.16*(vn(vec3(cos(g)*2.2,sin(g)*2.2,s))-.5)*2.+.05*sin(g*11.+s);float d=bo*k-r;if(d<0.)discard;
      float n=vn(vec3(w.xz*2.6,s+t*.05)),m=vn(vec3(w.xz*6.5,s));float ve=smoothstep(.10,.0,abs(n-.5))*.9+smoothstep(.07,.0,abs(m-.5))*.55;float ho=smoothstep(.0,.22,d);
      vec3 cr=vec3(.035,.032,.034)*(.6+m*.9);float pu=.75+.25*sin(t*2.3+n*9.);vec3 c=mix(cr*.5,cr,ho)+mix(vec3(.9,.13,.015),vec3(1.,.55,.14),ve*ve)*ve*ho*br*pu*1.5+vec3(.45,.07,.01)*smoothstep(.62,.36,m)*ho*br*.8;gl_FragColor=vec4(c,smoothstep(0.,.02,d));}`}),1.5);
  const mP=material({esc:.55,patina:.35,borde:'#fff0d8',fb:.05});
  const CR=Array.from({length:4},()=>{const m=new THREE.Mesh(plano,mC());m.renderOrder=2;m.visible=false;esc.add(m);
    const f=new Forja(),N=11;for(let i=0;i<N;i++){const a=i/N*6.283+entre(-.12,.12),r=entre(.86,.99),l=entre(.20,.34),an=entre(.16,.28),v=[],h=.035;
        const q=[[-l,-an],[l*entre(.5,.95),-an*entre(.8,1.1)],[l*entre(.7,1.1),an*.8],[-l*.6,an*1.1]];for(const y of [0,h])for(const [x,z] of q)v.push(x,y,z);
        f.mete({v,i:[4,6,5,4,7,6,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]},{m:M(Math.sin(a)*r,.012+Math.abs(entre(0,.02)),Math.cos(a)*r,entre(.08,.34),a,entre(-.12,.12)),c:['#8f8b84','#a8a196','#7d7c7b'][i%3],tx:'marmol',f:1})}
    const l=new THREE.Mesh(f.geo(),mP);l.castShadow=l.receiveShadow=true;l.visible=false;esc.add(l);return {m,l,v:0,T:1,p:V(),r:1}});
  // grieta de fuego: tira en el suelo y cortina de llamas encima
  const mG=()=>enLineal(new THREE.ShaderMaterial({...ofs,uniforms:{t:{value:0},k:{value:0},a:{value:1},s:{value:0}},vertexShader:VS,
    fragmentShader:`uniform float t,k,a,s;varying vec2 u;varying vec3 w;${RUIDO}void main(){float y=u.y*.5+.5;y=1.-y;if(y>k)discard;float z=(vn(vec3(y*13.,s,1.))-.5)*.9+(vn(vec3(y*37.,s,4.))-.5)*.35;float d=abs(u.x-z*.55);float an=.20*(1.-y*.55)*smoothstep(0.,.04,k-y);float c=smoothstep(an,an*.35,d),h=exp(-d*4.2)*smoothstep(0.,.06,k-y)*smoothstep(1.,.75,abs(u.x));
      vec3 q=mix(vec3(.02),mix(vec3(1.,.22,.02),vec3(1.,.72,.28),smoothstep(an*.8,0.,d)),a)*c+vec3(.75,.15,.02)*h*a*.55;gl_FragColor=vec4(q,max(c*min(1.,a*3.),h*a*.55));}`}),1.9);
  const mL=()=>enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},k:{value:0},a:{value:1},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t,k,a,s;varying vec2 u;${RUIDO}void main(){float x=1.-u.x,y=u.y;if(x>k)discard;float n=vn(vec3(x*22.,y*2.2-t*3.6,s+t*.5))*.6+vn(vec3(x*52.,y*5.-t*6.2,s))*.4;float al=mix(.62,1.,smoothstep(.10,.0,k-x))*(.55+.45*vn(vec3(x*8.,t*1.3,s)));float f=smoothstep(.0,.30,n+.30-y/al*.95)*smoothstep(0.,.05,x)*smoothstep(0.,.02,k-x)*smoothstep(0.,.08,y);
      gl_FragColor=vec4(mix(vec3(1.,.20,.02),vec3(1.,.74,.30),smoothstep(.55,.05,y/al))*f*a*.62,1.);}`}),2.6);
  const pg=new THREE.PlaneGeometry(1,1);pg.rotateY(Math.PI/2);
  const GR=Array.from({length:3},()=>{const m=new THREE.Mesh(plano,mG()),l=new THREE.Mesh(pg,mL());m.renderOrder=3;l.renderOrder=6;m.visible=l.visible=false;esc.add(m,l);return {m,l,v:0,k:0,a:V(),d:V(),L:1,tic:0}});
  const H=()=>J.her;
  const D={
    crater(p,r=1.5,t=11){const R=Math.hypot(p.x,p.z);if(R>13.4)p=p.clone().multiplyScalar(13.4/R);const q=CR.reduce((a,b)=>b.v<a.v?b:a);q.v=q.T=t;q.n=0;q.p.copy(p).setY(0);q.r=r;q.tic=.7;
      q.m.position.set(p.x,.021,p.z);q.m.scale.setScalar(r*1.12);q.l.position.set(p.x,0,p.z);q.l.scale.set(r,r,r);q.l.rotation.y=azar()*6;q.m.visible=q.l.visible=true;q.m.material.uniforms.s.value=azar()*50},
    grieta(p,ang,vel=13,arde=3.6){const g=GR.find(g=>g.v<=0);if(!g)return;g.a.set(p.x,0,p.z);g.d.set(Math.sin(ang),0,Math.cos(ang));const b=g.a.dot(g.d),c=g.a.lengthSq()-15.6*15.6;g.L=-b+Math.sqrt(Math.max(1,b*b-c));g.k=0;g.vel=vel;g.v=g.arde=arde;g.ok=0;g.tic=0;
      const mx=g.a.x+g.d.x*g.L/2,mz=g.a.z+g.d.z*g.L/2;g.m.position.set(mx,.026,mz);g.m.scale.set(.80,1,g.L/2);g.l.position.set(mx,.62,mz);g.l.scale.set(1,1.30,g.L);g.m.rotation.y=g.l.rotation.y=ang;for(const m of [g.m,g.l]){m.visible=true;m.material.uniforms.s.value=azar()*40;m.material.uniforms.a.value=1}},
    limpia(){for(const q of CR){q.v=0;q.m.visible=q.l.visible=false}for(const g of GR){g.v=0;g.m.visible=g.l.visible=false}},
    paso(dt,t){const h=H();
      for(const q of CR){if(!q.m.visible)continue;q.n=Math.min(1,q.n+dt*7);q.v=Math.max(0,q.v-dt);const u=q.m.material.uniforms;u.t.value=t;u.k.value=q.n;const br=lim(q.v/3,0,1);u.br.value=br;
        if(q.v>0){if(Math.random()<dt*7*br)J.fx.brasa(V(q.p.x+entre(-.6,.6)*q.r,.1,q.p.z+entre(-.6,.6)*q.r),'#ff8a2a',1,1);if((q.tic-=dt)<0&&q.v>1&&Math.hypot(h.pos.x-q.p.x,h.pos.z-q.p.z)<q.r*.82){q.tic=.55;h.quemada(5)}}}
      for(const g of GR){if(g.v<=0)continue;const u=g.m.material.uniforms,w=g.l.material.uniforms;u.t.value=w.t.value=t;
        const lx=h.pos.x-g.a.x,lz=h.pos.z-g.a.z,s=lx*g.d.x+lz*g.d.z,d=Math.abs(lx*g.d.z-lz*g.d.x),f=g.k*g.L;
        if(g.k<1){g.k=Math.min(1,g.k+g.vel*dt/g.L);const x=g.k*g.L,p=V(g.a.x+g.d.x*x,.1,g.a.z+g.d.z*x);J.fx.rocas(p,1,'#6d6a66',3.5,.12);if(!bajo||Math.random()<.5)J.fx.chispas(p,2,'#ff9a3a',5);
          if(!g.ok&&d<.85&&s>f-.6&&s<x+.7){const r=h.recibe(16,V(h.pos.x-g.d.x,0,h.pos.z-g.d.z),'suelo',7);if(r||h.inv>0)g.ok=1}}
        else{g.v-=dt;if((g.tic-=dt)<0&&g.v>.6&&d<.42&&s>.6){g.tic=.5;h.quemada(5)}}
        if(g.v>.5&&Math.random()<dt*14){const x=Math.random()*g.k*g.L;J.fx.brasa(V(g.a.x+g.d.x*x,.2,g.a.z+g.d.z*x),'#ff8a2a',1.1,1.4)}
        u.k.value=w.k.value=g.k;u.a.value=w.a.value=lim(g.v/.8,0,1);if(g.v<=0)g.m.visible=g.l.visible=false}}};
  return D}
