// Revelado de la imagen: brillo, rayos de luz, sombra de contacto, color de cine y grano.
import * as THREE from 'three';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function crearFoto(ren,bajo){
  const esc=new THREE.Scene(),cam=new THREE.Camera(),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));q.frustumCulled=false;esc.add(q);
  const pase=(frag,un)=>{const m=new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;'+frag,uniforms:un,depthTest:false,depthWrite:false});m.toneMapped=false;return m};
  const N=bajo?4:5,op={type:THREE.HalfFloatType,depthBuffer:false};let main=null,mip=[],ao=null,ray=null,W=0,H=0;
  const F={ao:!bajo,rayos:true,brillo:1,rojo:0,furia:0,grieta:new THREE.Vector3(0,190,-400),expo:.92,render,tam};
  const uB={t:{value:null},p:{value:new THREE.Vector2()},pr:{value:0}};
  const baja=pase(`uniform sampler2D t;uniform vec2 p;uniform float pr;vec3 s(vec2 o){return min(texture2D(t,u+o*p).rgb,vec3(24.));}
    void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;
    if(pr>.5){float l=max(c.r,max(c.g,c.b));float k=clamp(l-.75,0.,1.5);c*=max(k*k/3.,l-1.5)/max(l,1e-4);}gl_FragColor=vec4(c,1.);}`,uB);
  const uS={t:{value:null},p:{value:new THREE.Vector2()}};
  const sube=pase(`uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.25;for(int i=0;i<4;i++){float a=float(i)*1.5708;c+=texture2D(t,u+vec2(cos(a),sin(a))*p).rgb*.125;c+=texture2D(t,u+vec2(cos(a+.785),sin(a+.785))*p*1.41).rgb*.0625;}gl_FragColor=vec4(c,1.);}`,uS);
  sube.blending=THREE.AdditiveBlending;sube.transparent=true;
  const uA={d:{value:null},iv:{value:new THREE.Matrix4()},pj:{value:new THREE.Matrix4()},p:{value:new THREE.Vector2()}};
  const sombra=pase(`uniform highp sampler2D d;uniform mat4 iv,pj;uniform vec2 p;
    vec3 vp(vec2 c){float z=texture2D(d,c).x;vec4 q=iv*vec4(vec3(c,z)*2.-1.,1.);return q.xyz/q.w;}
    void main(){float z0=texture2D(d,u).x;if(z0>.99999){gl_FragColor=vec4(1.);return;}vec3 P=vp(u);
      vec3 a=vp(u+vec2(p.x,0.))-P,b=P-vp(u-vec2(p.x,0.)),c=vp(u+vec2(0.,p.y))-P,e=P-vp(u-vec2(0.,p.y));
      vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float R=clamp(-P.z*.10,.28,1.6),sr=R*pj[1][1]/-P.z*.5,r=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,s=0.;
      for(int i=0;i<12;i++){float k=(float(i)+.5)/12.;float g=r+float(i)*2.39996;vec2 o=vec2(cos(g)*pj[0][0]/pj[1][1],sin(g))*sr*k;vec3 v=vp(u+o)-P;float l=length(v);s+=max(0.,dot(N,v)/(l+.001)-.08)*smoothstep(1.,.35,l/R);}
      gl_FragColor=vec4(vec3(mix(clamp(1.-s/12.*2.3,0.,1.),1.,smoothstep(9.,24.,-P.z))),1.);}`,uA);
  const uR={t:{value:null},c:{value:new THREE.Vector2()},f:{value:0}};
  const rayos=pase(`uniform sampler2D t;uniform vec2 c;uniform float f;void main(){vec2 d=(c-u)*.92/28.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5);vec2 q=u+d*j;vec3 s=vec3(0.);float w=1.;for(int i=0;i<28;i++){s+=min(texture2D(t,q).rgb,vec3(3.))*w*step(0.,q.y)*step(q.y,1.);w*=.955;q+=d;}gl_FragColor=vec4(s/28.*f,1.);}`,uR);
  const uF={t:{value:null},b:{value:null},a:{value:null},r:{value:null},p:{value:new THREE.Vector2()},ha:{value:0},fb:{value:.5},ex:{value:1},T:{value:0},ro:{value:0},fu:{value:0},rt:{value:0}};
  const fin=pase(`uniform sampler2D t,b,a,r;uniform vec2 p;uniform float ha,fb,ex,T,ro,fu,rt;
    vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}
    void main(){vec2 v=u-.5;vec3 c=texture2D(t,u).rgb;float ca=dot(v,v)*.0022;c.r=texture2D(t,u+v*ca).r;c.b=texture2D(t,u-v*ca).b;c=max(c,0.);
      if(ha>.5){float o=0.;for(int x=0;x<3;x++)for(int y=0;y<3;y++)o+=texture2D(a,u+(vec2(float(x),float(y))-1.)*p*2.).r;o/=9.;float l=max(c.r,max(c.g,c.b));c*=mix(vec3(o)*mix(vec3(1.04,1.,.98),vec3(1.),o),vec3(1.),smoothstep(.8,2.5,l));}
      c+=texture2D(b,u).rgb*fb+texture2D(r,u).rgb;
      if(fu>.01){float r=length(v*vec2(1.15,1.)),g=atan(v.y,v.x);float k=floor(g*26.+sin(rt*3.)*2.);float h=fract(sin(k*91.7+floor(rt*14.)*17.3)*43758.5);float li=step(.80,h)*smoothstep(.55,.80,r+h*.06)*.10;float o=smoothstep(.40,.86,r+.02*sin(g*7.+rt*6.));
        float l0=dot(c,vec3(.25,.6,.15));c=mix(c,vec3(l0)*vec3(.55,1.05,1.12),fu*.42*smoothstep(.16,.55,r));c+=vec3(.02,.42,.48)*fu*(o*(.26+.05*sin(rt*8.))+li);}
      c=aces(c*ex);
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,mix(.84,1.08,smoothstep(.0,.18,c.r-c.b)));
      c+=vec3(-.004,.001,.010)*(1.-smoothstep(0.,.35,l));c*=mix(vec3(1.),vec3(1.03,1.,.955),smoothstep(.35,.95,l));
      c=mix(c,c*c*(3.-2.*c),.22);
      float vg=smoothstep(1.05,.30,length(v*vec2(1.05,1.12)));c*=mix(.38,1.,vg);c=mix(c,c*vec3(1.25,.55,.5),ro);
      c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(.41666))-.055,step(.0031308,c));
      float g=fract(sin(dot(gl_FragCoord.xy+fract(T)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.022*(1.-l*.6);
      gl_FragColor=vec4(c,1.);}`,uF);
  const negro=new THREE.DataTexture(new Uint8Array([0,0,0,255]),1,1);negro.needsUpdate=true;
  function tam(w,h){w=Math.max(8,Math.floor(w));h=Math.max(8,Math.floor(h));if(w===W&&h===H)return;W=w;H=h;for(const r of [main,ao,ray,...mip])r&&(r.depthTexture&&r.depthTexture.dispose(),r.dispose());mip=[];
    main=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:bajo?2:4});if(!bajo){main.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType)}
    let a=w>>1,b=h>>1;for(let i=0;i<N;i++){mip.push(new THREE.WebGLRenderTarget(Math.max(2,a),Math.max(2,b),op));a>>=1;b>>=1}
    if(!bajo)ao=new THREE.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false});ray=new THREE.WebGLRenderTarget(Math.max(2,w>>2),Math.max(2,h>>2),op)}
  const usa=(m,rt)=>{q.material=m;ren.setRenderTarget(rt);ren.render(esc,cam)},v3=new THREE.Vector3(),v4=new THREE.Vector3();
  function render(E,C,t=0){
    const d=ren.getDrawingBufferSize(new THREE.Vector2());tam(d.x,d.y);const auto=ren.autoClear;
    ren.setRenderTarget(main);ren.clear();ren.render(E,C);const sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;
    let s=main;mip.forEach((m,i)=>{uB.t.value=s.texture;uB.p.value.set(1/s.width,1/s.height);uB.pr.value=i?0:1;usa(baja,m);s=m});
    // rayos desde la grieta, si se ve
    v3.copy(F.grieta);C.getWorldDirection(v4);const fr=v4.dot(v4.clone().copy(v3).sub(C.position).normalize());let hay=0;
    if(F.rayos&&fr>.2){v3.project(C);uR.c.value.set(v3.x*.5+.5,v3.y*.5+.5);uR.f.value=THREE.MathUtils.smoothstep(fr,.25,.95)*.24;uR.t.value=mip[1].texture;usa(rayos,ray);hay=1}
    ren.autoClear=false;for(let i=N-1;i>0;i--){uS.t.value=mip[i].texture;uS.p.value.set(1/mip[i].width,1/mip[i].height);usa(sube,mip[i-1])}ren.autoClear=auto;
    const ha=F.ao&&main.depthTexture;if(ha){uA.d.value=main.depthTexture;uA.iv.value.copy(C.projectionMatrixInverse);uA.pj.value.copy(C.projectionMatrix);uA.p.value.set(1/W,1/H);usa(sombra,ao);uF.a.value=ao.texture;uF.p.value.set(1/W,1/H)}
    uF.t.value=main.texture;uF.b.value=mip[0].texture;uF.r.value=hay?ray.texture:negro;uF.ha.value=ha?1:0;uF.fb.value=.16*F.brillo;uF.ex.value=F.expo;uF.T.value=t;uF.ro.value=F.rojo;uF.fu.value=F.furia;uF.rt.value=t%100.;
    usa(fin,null);ren.shadowMap.autoUpdate=sh;
  }
  // deja listos los programas de algo que aparecerá pronto, para que la escena no se trabe
  F.calienta=(g,esc,cam)=>{if(!main||!ren.compileAsync)return;try{ren.setRenderTarget(main);ren.compileAsync(g,cam,esc).catch(()=>{})}catch(e){}ren.setRenderTarget(null)};
  return F;
}
