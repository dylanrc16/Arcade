// El tiempo del capítulo 2: ventisca que tapa la grieta, braseros que se apagan y se encienden, y el claro cubierto de hielo.
import * as THREE from 'three';
import {enLineal,RUIDO} from './forma.js';
import {V,lim,mez,amor,suave} from './huesos.js';

export function crearClima(J,mundo,bajo,br){
  const g=new THREE.Group();J.bos.g.add(g);let tor=0,k=0,hielo=0,kh=0;
  const C0=new THREE.Color('#1c2634'),C1=new THREE.Color('#56697f'),fog=J.esc.fog;
  // copos arrastrados por el viento: siempre alrededor de la cámara
  const N=bajo?420:1000,W=22,p=new Float32Array(N*3),s=new Float32Array(N);for(let i=0;i<N;i++){p[i*3]=Math.random()*W;p[i*3+1]=Math.random()*W;p[i*3+2]=Math.random()*W;s[i]=.5+Math.random()}
  const gn=new THREE.BufferGeometry();gn.setAttribute('position',new THREE.BufferAttribute(p,3));gn.setAttribute('s',new THREE.BufferAttribute(s,1));
  const mN=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{d:{value:V()},k:{value:0},al:{value:innerHeight}},
    vertexShader:`attribute float s;uniform vec3 d;uniform float k,al;varying float a;void main(){vec3 q=mod(position+d*s-cameraPosition,${W}.)-${W/2}.;float r=length(q);a=smoothstep(${W/2}.,6.,r)*smoothstep(.5,1.8,r)*step(fract(s*7.31),.18+k*.82);vec4 v=viewMatrix*vec4(q+cameraPosition,1.);gl_Position=projectionMatrix*v;gl_PointSize=(.030+.035*k)*s*al/max(.3,-v.z);}`,
    fragmentShader:'uniform float k;varying float a;void main(){vec2 u=gl_PointCoord*2.-1.;u=vec2(u.x*.9+u.y*.45,u.y*.9-u.x*.45);u.y*=1.+k*2.2;float f=1.-smoothstep(.25,1.,length(u));gl_FragColor=vec4(vec3(.86,.92,1.),f*a*.62);}'}));
  const copos=new THREE.Points(gn,mN);copos.frustumCulled=false;copos.renderOrder=6;g.add(copos);
  // el cielo no lleva niebla: una cúpula lo va tapando
  const mV=new THREE.MeshBasicMaterial({color:C1,side:THREE.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false});
  const cup=new THREE.Mesh(new THREE.SphereGeometry(330,24,12),mV);cup.renderOrder=-9;cup.frustumCulled=false;cup.visible=false;g.add(cup);
  // capa de hielo que crece desde el centro
  const mH=new THREE.MeshStandardMaterial({color:'#a9d6ea',roughness:.10,metalness:.05,transparent:true,depthWrite:false,envMapIntensity:1.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),uH={value:0};
  mH.onBeforeCompile=q=>{q.uniforms.uH=uH;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform float uH;'+RUIDO).replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=vec3(vP.x,0.,vP.z);float r=length(q),b=vn(q*.9)*2.2+vn(q*3.)*.7,ve=abs(vn(q*.8+5.)-.5)+abs(vn(q*2.1)-.5)*.35,gr=smoothstep(.030,.004,ve),es=vn(q*7.)*.5+vn(q*19.)*.5;
      float bo=uH*17.-r-b;if(bo<0.)discard;diffuseColor.rgb=mix(diffuseColor.rgb*(.55+.35*es),vec3(.95,.98,1.),max(gr*.8,smoothstep(.5,0.,bo)));diffuseColor.a=(.40+gr*.45+smoothstep(.55,.75,es)*.22)*smoothstep(14.7,13.6,r);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.08,.55,max(gr,smoothstep(.45,.8,es)));')};
  const cap=new THREE.Mesh(new THREE.CircleGeometry(14.7,56).rotateX(-Math.PI/2),mH);cap.position.y=.022;cap.receiveShadow=true;cap.renderOrder=1;cap.visible=false;g.add(cap);
  let avB=0;const enCl=br.filter(b=>Math.hypot(b[0],b[1])<16),dV=V();
  const B={enCl,get fuerte(){return k},get tormenta(){return tor},get prendidos(){return enCl.filter(b=>b[2]!==0).length},
    tormenta_(on,ya){tor=on?1:0;for(const b of enCl)b[2]=on?0:1;if(ya)k=tor;J.son.viento&&J.son.viento(on?1:0)},
    hielo_(on,ya){hielo=on?1:0;if(ya)kh=hielo;J.resbala=hielo},
    // un golpe junto al brasero lo vuelve a prender
    enciende(q,r){let n=0;for(const b of enCl)if(b[2]===0&&Math.hypot(b[0]-q.x,b[1]-q.z)<r+.9){b[2]=1;n=1;const c=V(b[0],1.9,b[1]);J.fx.chispas(c,60,'#ff9a3a',8,{gr:-1});J.fx.destello(c,2.6,'#ffb050',.35);J.fx.onda(V(b[0],0,b[1]),5,'#ff9a4a',.6);J.son.furia();J.sacude(.4);J.vibra(40)}return n},
    paso(dt){k=amor(k,tor,tor?1.1:.9,dt);kh=amor(kh,hielo,hielo?.8:2.5,dt);const luz=tor?B.prendidos/3:0,n=suave(k)*(1-.62*Math.min(1,luz));
      fog.density=mez(.0125,.118,n);fog.color.copy(C0).lerp(C1,suave(k*1.2));mV.color.copy(fog.color);mV.opacity=n*.96;cup.visible=n>.01;cup.position.copy(J.cam.position);mundo.contra.intensity=mez(1.7,.45,k);
      dV.x+=dt*mez(.5,8.5,k);dV.y-=dt*mez(.8,2.6,k);dV.z+=dt*mez(.2,3.2,k);mN.uniforms.d.value.copy(dV);mN.uniforms.k.value=k;mN.uniforms.al.value=J.altoPx||innerHeight;
      if(tor&&(avB-=dt)<0){avB=.5;for(const b of enCl)if(b[2]===0){J.fx.destello(V(b[0],1.75,b[1]),1.5,'#ff8a3a',.75);for(let i=0;i<4;i++)J.fx.brasa(V(b[0]+(Math.random()-.5)*.5,1.6,b[1]+(Math.random()-.5)*.5),'#ff9a4a',1.8,1.6)}}
      uH.value=kh;cap.visible=kh>.02;mundo.prende(br)},
    limpia(){B.tormenta_(0,1);B.hielo_(0,1);B.paso(0)}};
  return B}
