// Música por capas y efectos grabados con herramientas/musica.py y efectos.py (instrumentos FluidR3, licencia MIT).
// Si un archivo no llega, queda el sonido sintetizado en vivo.
const FX={"golpe1":[0.12,0.9],"golpe2":[1.14,0.9],"golpe3":[2.16,1.0],"fuerte":[3.28,2.2],"suelo":[5.6,2.6],"paso":[8.32,1.5],"rugido1":[9.94,3.0],"rugido2":[13.06,2.1],"trueno":[15.28,4.4],"lejano":[19.8,5.4],"desvio":[25.32,2.6],"escudo":[28.04,0.9],"dolor":[29.06,0.7],"zum1":[29.88,0.32],"zum2":[30.32,0.45],"hielo":[30.89,1.4],"golpazo":[32.41,4.2],"triunfo":[36.73,7.8]};
// Voces de ElevenLabs tratadas con herramientas/voces.py: n narradora, y Yrsa, t Talos, e esfuerzo, d dolor, a ahogados.
const VOZ={"n1":[0.12,7.64],"n2":[7.88,7.47],"n3":[15.47,7.45],"n4":[23.04,5.51],"n5":[28.67,5.34],"n6":[34.13,4.57],"n7":[38.82,4.76],"n8":[43.7,3.96],"y1":[47.78,3.94],"y2":[51.84,3.47],"y3":[55.43,2.7],"y4":[58.25,2.52],"y5":[60.89,2.78],"y6":[63.79,3.54],"y7":[67.45,2.52],"e1":[70.09,1.32],"e2":[71.53,1.55],"e3":[73.2,1.55],"e4":[74.87,2.17],"d1":[77.16,1.75],"d2":[79.03,1.83],"d3":[80.98,1.62],"t1":[82.72,7.71],"t2":[90.552,6.93],"t3":[97.6,4.77],"t4":[102.488,4.85],"t5":[107.457,5.64],"t6":[113.214,3.99],"a1":[117.323,2.61],"a2":[120.051,2.9],"a3":[123.074,2.74],"a4":[125.931,3.93],"n9":[129.983,9.49],"n10":[139.593,7.65],"y8":[147.363,3.56],"y9":[151.043,3.66],"y10":[154.823,1.93],"y11":[156.873,1.92],"y12":[158.913,2.45],"r1":[161.483,4.74],"r2":[166.343,6.81],"r3":[173.273,2.78],"r4":[176.173,6.57],"r5":[182.863,4.79],"r6":[187.773,3.75],"s1":[191.643,3.68],"s2":[195.441,4.47],"s3":[200.032,3.29],"s4":[203.443,4.88],"s5":[208.447,6.94],"r7":[215.508,3.2],"r8":[218.828,3.39],"s6":[222.338,3.35],"s7":[225.806,3.44],"y13":[229.362,4.72],"y14":[234.202,3.77],"n11":[238.092,7.19],"n12":[245.402,5.72],"y15":[251.242,2.2],"y16":[253.562,3.78],"y17":[257.462,2.41],"y18":[259.992,3.09],"y19":[263.202,3.0],"b1":[266.322,6.49],"b2":[272.932,4.71],"b3":[277.762,3.87],"b4":[281.752,2.69],"b5":[284.562,2.29],"b6":[286.972,3.75],"b7":[290.842,4.21],"p1":[295.172,5.8],"p2":[301.092,5.67],"p3":[306.882,4.89],"p4":[311.895,5.03],"p5":[317.05,4.83],"p6":[322.005,5.23],"p7":[327.354,2.35],"q1":[329.827,6.35],"q2":[336.298,6.35],"q3":[342.77,4.21],"q4":[347.101,6.88]};
const VUELTA=38.4,VIENTO=12,MARGEN=.15,ARCH=['fx','viento','mus_a','mus_b','mus_c','mus_d','voz'];
// volumen de cada capa: tensión, tambores, metales, coro
const CAPAS={calma:[.55,0,0,0],0:[.55,0,0,0],1:[.80,.62,0,0],2:[.70,.78,.66,0],3:[.60,.88,.74,.78],cine:[.95,.25,0,.70],muerte:[.35,0,0,0]};
export function crearSonido(){
  let c,M,fxG,mu,rev,on=true,sig=0,paso=0,int=0,ruido,mg=null,lim2;
  const crudo={},buf={};for(const a of ARCH)crudo[a]=fetch('./son/'+a+'.mp3').then(r=>{if(!r.ok)throw Error(a);return r.arrayBuffer()}).catch(()=>null);
  // las seis pistas arrancan en el mismo instante para que las capas entren a tiempo
  const carga=async()=>{for(const a of ['voz',...ARCH.slice(0,6)]){if(a.startsWith('mus')&&tema!=='mus')continue;const b=await crudo[a];if(b)try{buf[a]=await new Promise((s,n)=>{const p=c.decodeAudioData(b,s,n);p&&p.catch&&p.catch(n)})}catch(e){}
      if(a==='viento'&&buf.viento)giraV()}
    if(tema==='mus')pone('mus')};
  // cada capítulo tiene su música; la de la cacería se baja la primera vez que se entra al bosque
  let tema='mus',fu=[];const pone=t=>{const L=['a','b','c','d'].map(k=>t+'_'+k);if(!c||!L.every(a=>buf[a]))return;const T=c.currentTime+.12;for(const [n,g] of fu){g.gain.cancelScheduledValues(T);g.gain.setTargetAtTime(0,T,.5);n.stop(T+3)}
    fu=L.map(a=>{const n=c.createBufferSource(),g=c.createGain();n.buffer=buf[a];n.loop=true;n.loopStart=MARGEN;n.loopEnd=MARGEN+VUELTA;g.gain.value=0;n.connect(g);g.connect(mu);n.start(T,MARGEN);return[n,g]});mg=fu.map(q=>q[1]);mu.gain.value=.9;S.nivel(int)};
  const cambiaTema=async t=>{if(t===tema)return;tema=t;if(!c)return;await Promise.all(['a','b','c','d'].map(async k=>{const a=t+'_'+k;if(buf[a])return;try{const b=await(crudo[a]||(crudo[a]=fetch('./son/'+a+'.mp3').then(r=>{if(!r.ok)throw Error(a);return r.arrayBuffer()})));buf[a]=await new Promise((s,n)=>{const p=c.decodeAudioData(b,s,n);p&&p.catch&&p.catch(n)});crudo[a]=null}catch(e){crudo[a]=null}}));if(tema===t)pone(t);
    // en un teléfono dos músicas abiertas pesan mucho: se suelta la que ya no suena
    if(tema===t&&buf[t+'_a'])for(const q of ['mus','caz','mar'])if(q!==t)for(const k of 'abcd'){delete buf[q+'_'+k];crudo[q+'_'+k]=null}};
  const giraV=()=>{const n=c.createBufferSource(),g=S.vg=c.createGain();n.buffer=buf.viento;n.loop=true;n.loopStart=MARGEN;n.loopEnd=MARGEN+VIENTO;g.gain.value=.5;n.connect(g);g.connect(M);n.start(0,MARGEN);S.wg&&S.wg.gain.setTargetAtTime(0,c.currentTime,1)};
  // toca un efecto; busca el primer instante audible porque cada navegador deja un silencio distinto al inicio
  const ini={},toca=(n,v=1,o={})=>{const b=buf.fx,q=FX[n];if(!b||!c||!on)return false;if(ini[n]===undefined){const d=b.getChannelData(0),h=b.sampleRate;let i=Math.max(0,Math.floor((q[0]-.05)*h)),f=i+h*.25;while(i<f&&Math.abs(d[i])<.006)i++;ini[n]=Math.max(0,i/h-.002)}
    const T=c.currentTime+(o.t||0),a=c.createBufferSource(),g=c.createGain();a.buffer=b;a.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.va??.10));g.gain.value=v;let s=a;if(o.fil){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.fil;a.connect(f);s=f}s.connect(g);g.connect(fxG);a.start(T,ini[n],q[1]);return true};
  // la música se aparta un momento para que un golpe grande se oiga
  const aparta=(k,s)=>{if(!mg)return;const T=c.currentTime,g=mu.gain;g.cancelScheduledValues(T);g.setTargetAtTime(.9*k,T,.03);g.setTargetAtTime(.9,T+s*.4,s*.5)};
  // una frase a la vez; los quejidos y esfuerzos van sueltos. La música baja mientras alguien habla.
  let hab=null,vzG,esp;const frase=n=>'nytrsbpq'.includes(n[0]);
  const voz=(n,v=1,o={})=>{const b=buf.voz,q=VOZ[n];if(!c||!on)return 0;if(!b){ // aún no termina de cargar
      if(frase(n)){clearTimeout(esp);if((o.i||0)<9)esp=setTimeout(()=>voz(n,v,{...o,i:(o.i||0)+1}),220)}return 0}if(frase(n))calla();
    const T=c.currentTime+(o.t||0),a=c.createBufferSource(),g=c.createGain();a.buffer=b;a.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.va||0));g.gain.value=v;a.connect(g);g.connect(vzG);a.start(T,q[0],q[1]);
    const h={n,a,g,T,q,r:a.playbackRate.value};if(frase(n)){hab=h;aparta(.38,q[1]*.8)}else if(n[0]!=='a')esf=h;return q[1]};
  let esf=null;const calla=()=>{clearTimeout(esp);if(hab&&c){const T=c.currentTime;hab.g.gain.setTargetAtTime(0,T,.05);try{hab.a.stop(T+.3)}catch(e){}hab=null}};
  // qué tanto abre la boca quien habla, leído de la propia grabación
  const boca=q=>{const mide=h=>{if(!h||!buf.voz)return 0;const t=(c.currentTime-h.T)*h.r;if(t<0||t>h.q[1])return 0;const d=buf.voz.getChannelData(0),sr=buf.voz.sampleRate,i=Math.floor((h.q[0]+t)*sr);let e=0;for(let k=0;k<900;k+=6){const x=d[i+k]||0;e+=x*x}return Math.min(1,Math.sqrt(e/150)*4.2)};return q!=='y'?(hab&&hab.n[0]===q?mide(hab):0):Math.max(hab&&hab.n[0]==='y'?mide(hab):0,mide(esf))};
  const S={get on(){return on},tema:cambiaTema,get cual(){return tema},voz,calla,boca,VOZ,
    abre(){if(c){c.resume();return}try{c=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
      M=c.createDynamicsCompressor();M.threshold.value=-14;M.ratio.value=5;const v=S.v=c.createGain();v.gain.value=on?.85:0;M.connect(v);v.connect(c.destination);
      fxG=c.createGain();fxG.connect(M);vzG=c.createGain();vzG.gain.value=1.25;vzG.connect(M);mu=c.createGain();mu.gain.value=.42;mu.connect(M);
      ruido=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=ruido.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const ib=c.createBuffer(2,c.sampleRate*2.2,c.sampleRate);for(let k=0;k<2;k++){const q=ib.getChannelData(k);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3)}
      rev=c.createConvolver();rev.buffer=ib;const rg=c.createGain();rg.gain.value=.33;rev.connect(rg);rg.connect(M);
      const w=c.createBufferSource();w.buffer=ruido;w.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.6;const g=c.createGain();g.gain.value=.045;const l=c.createOscillator(),lg=c.createGain();l.frequency.value=.13;lg.gain.value=190;l.connect(lg);lg.connect(f.frequency);l.start();w.connect(f);f.connect(g);g.connect(M);S.wg=g;w.start();sig=c.currentTime+.1;carga()},
    alterna(v){on=v??!on;if(S.v)S.v.gain.value=on?.85:0;return on},
    viento(v){if(c&&S.vg)S.vg.gain.setTargetAtTime(v?1.7:.5,c.currentTime,.8)},
    duerme(si){if(c)si?c.suspend():c.resume()},
    nivel(n){int=n;if(mg){const v=CAPAS[n]||CAPAS[0],T=c.currentTime;mg.forEach((g,i)=>{g.gain.cancelScheduledValues(T);g.gain.setTargetAtTime(v[i],T,v[i]>g.gain.value?.7:.45)})}},get listo(){return !!mg},get buf(){return buf}};
  const osc=(tipo,f0,f1,dur,vol,t=0,o={})=>{if(!c||!on)return;const T=c.currentTime+t,a=c.createOscillator(),g=c.createGain();a.type=tipo;a.frequency.setValueAtTime(f0,T);a.frequency.exponentialRampToValueAtTime(Math.max(12,f1),T+dur*(o.r||1));g.gain.setValueAtTime(0.0001,T);g.gain.linearRampToValueAtTime(vol,T+(o.at||.004));g.gain.exponentialRampToValueAtTime(.0001,T+dur);let n=a;if(o.fil){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=o.fil;a.connect(f);n=f}n.connect(g);g.connect(o.mu?mu:fxG);if(o.rev)g.connect(rev);a.start(T);a.stop(T+dur+.05)};
  const rui=(tipo,f0,f1,q,dur,vol,t=0,o={})=>{if(!c||!on)return;const T=c.currentTime+t,a=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();a.buffer=ruido;a.loop=true;f.type=tipo;f.Q.value=q;f.frequency.setValueAtTime(f0,T);f.frequency.exponentialRampToValueAtTime(f1,T+dur);g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(vol,T+(o.at||.003));g.gain.exponentialRampToValueAtTime(.0001,T+dur);a.connect(f);f.connect(g);g.connect(o.mu?mu:fxG);if(o.rev)g.connect(rev);a.start(T,Math.random());a.stop(T+dur+.05)};
  const r=(a,b)=>a+Math.random()*(b-a);
  Object.assign(S,{
    zum(p){rui('bandpass',p?300:600,p?1500:2400,1.4,p?.30:.17,p?.5:.32,p?.10:.03,{at:.06})},
    metal(v=1){const b=r(.92,1.08);for(const [f,d] of [[523,.5],[1187,.38],[1913,.25],[2741,.16]])osc('triangle',f*b,f*b*.985,d*v,.10*v,0,{rev:1});rui('highpass',3000,5000,.7,.06,.4*v);osc('sine',150,48,.16,.55*v)},
    carne(p){osc('sine',p?120:170,34,p?.38:.2,p?1.0:.7);rui('lowpass',1400,200,.8,p?.25:.14,p?.9:.6);S.metal(p?.9:.55)},
    piedra(v=1){osc('sine',95,26,.55*v+.1,1.1*v,0,{rev:1});rui('lowpass',900,90,.7,.6*v+.1,1.0*v,0,{rev:1});rui('bandpass',2400,700,1,.18,.25*v)},
    lanza(){rui('bandpass',900,2600,2,.28,.5);osc('sawtooth',90,240,.25,.10,0,{fil:900})},
    arranca(){S.metal(.5);rui('highpass',2000,4200,1,.12,.3)},
    atrapa(){osc('sine',210,60,.18,.8);S.metal(.6);osc('triangle',880,1320,.22,.10,0,{rev:1})},
    desvio(){for(const [f,d] of [[784,1.3],[1568,1.0],[2352,.7],[3136,.5]])osc('triangle',f,f*.995,d,.15,0,{rev:1});rui('highpass',4000,7000,.7,.1,.6);osc('sine',130,38,.4,.9)},
    esquiva(){rui('bandpass',500,1500,.9,.22,.35,0,{at:.05})},
    paso(){rui('lowpass',700,220,.8,.07,.13)},
    herida(){osc('sine',190,50,.25,.8);rui('lowpass',800,150,1,.2,.7)},
    pisada(v=1){osc('sine',70,24,.4,.75*v,0,{rev:1});rui('lowpass',420,70,.7,.3,.6*v)},
    rugido(v=1){for(const [f,k] of [[58,1],[87,.7],[61.5,.8],[116,.35]])osc('sawtooth',f*1.25,f*.62,1.7,.24*v*k,0,{fil:650,at:.18,rev:1});rui('bandpass',520,210,2.2,1.6,.75*v,0,{at:.15,rev:1})},
    carga(){osc('sawtooth',50,130,.7,.13,0,{fil:500,at:.4});rui('bandpass',250,900,2,.7,.18,0,{at:.5})},
    alerta(rojo){osc('triangle',rojo?392:784,rojo?370:784,.35,.17,0,{rev:1});if(rojo)osc('triangle',554,523,.35,.13,0,{rev:1})},
    hielo(v=1){for(let i=0;i<5;i++)osc('triangle',r(1500,4200),r(1200,3000),r(.08,.25),.09*v,i*.02,{rev:1});rui('highpass',2500,5000,.8,.2,.45*v);osc('sine',130,40,.2,.5*v)},
    rayo(){osc('sawtooth',70,96,2.5,.16,0,{fil:1200,at:.1});rui('bandpass',700,1300,.8,2.5,.42,0,{at:.12})},
    anfora(){for(let i=0;i<4;i++)osc('triangle',r(700,2000),r(500,1200),.12,.11,i*.025);[523,659,784].forEach((f,i)=>osc('sine',f,f,.5,.12,.08+i*.07,{rev:1}))},
    furia(){osc('sawtooth',55,220,.9,.28,0,{fil:1400,at:.3,rev:1});S.desvio()},
    rompe(){S.piedra(1.2);S.metal(1.2);for(let i=0;i<6;i++)osc('triangle',r(300,1600),r(200,900),.5,.1,.05+i*.06,{rev:1})},
    lobo(q){if(q===2){osc('triangle',r(820,980),r(380,460),.28,.15,0,{at:.02,rev:1});osc('sawtooth',300,150,.2,.06,0,{fil:900})}else if(q===3)for(const [k,t] of [[1,0],[1.19,.5]]){osc('triangle',270*k,455*k,.55,.12,t,{at:.2,rev:1,r:.8});osc('triangle',455*k,430*k,1.5,.12,t+.42,{at:.12,rev:1});osc('triangle',430*k,250*k,.7,.08,t+1.7,{at:.1,rev:1})}else{for(const [f,v] of [[74,.16],[79,.13],[148,.06]])osc('sawtooth',f*r(.95,1.1),f*.72,.75,v,0,{fil:620,at:.08,rev:1});rui('bandpass',340,210,3,.7,.30,0,{at:.08})}},
    trueno(){rui('lowpass',500,50,.6,2.8,1.4,0,{rev:1});osc('sine',50,20,2.2,.9)},
    victoria(){[[146.8,0],[220,.35],[293.7,.7],[349.2,1.05],[440,1.5]].forEach(([f,t])=>{osc('sawtooth',f,f,2.6,.10,t,{fil:1400,at:.12,rev:1});osc('sawtooth',f*1.004,f*1.004,2.6,.08,t,{fil:1100,at:.12,rev:1})})}
  });
  // versiones grabadas; la sintetizada queda de reserva
  const sup=(n,f)=>{const v=S[n];S[n]=(...a)=>{if(!f(...a))v(...a)}};
  const una=(...l)=>l[Math.floor(Math.random()*l.length)];
  sup('carne',p=>p?toca('fuerte',.5+.5*Math.min(1,p)):toca(una('golpe1','golpe2','golpe3'),.62));
  sup('piedra',(v=1)=>{const k=toca(v<.6?'paso':'suelo',Math.min(1.1,.35+.6*v),{r:v>1.3?.85:1});if(k&&v>1)aparta(.55,1);return k});
  sup('pisada',(v=1)=>toca('paso',.62*v));
  sup('rugido',(v=1)=>{const k=toca(v>=1?'rugido1':'rugido2',Math.min(1.15,.75*v+.15),{va:.12,r:v>=1.3?.9:1});if(k)aparta(.5,2);return k});
  sup('trueno',()=>toca('trueno',.95,{va:.2}));
  S.lejano=()=>toca('lejano',.34,{va:.3});
  sup('desvio',()=>{const k=toca('desvio',.8,{va:.03});if(k)aparta(.45,1.1);return k});
  sup('herida',()=>toca('dolor',.85));
  sup('zum',p=>toca(p?'zum2':'zum1',p?.75:.6,{va:.2}));
  sup('hielo',(v=1)=>toca('hielo',Math.min(1,.25+.55*v),{va:.25}));
  sup('victoria',()=>toca('triunfo',.85,{va:0}));
  // esfuerzo y dolor de Yrsa: no en cada golpe, para que no canse
  let ulE=-9,ulN='';S.esfuerzo=p=>{if(!c||c.currentTime-ulE<(p?1.2:2.2)||!p&&Math.random()<.45)return;ulE=c.currentTime;let n=p?'e4':una('e1','e2','e3');if(n===ulN)n='e2';ulN=n;voz(n,p?.85:.6,{va:.08})};
  S.dolor=f=>voz(f?'d2':una('d1','d3'),f?.95:.75,{va:.08});
  S.ahogado=(v=1,m=0)=>voz(m?'a4':una('a1','a2','a3'),.8*v,{va:.25});
  S.escudo=()=>toca('escudo',.9)||S.metal(.6);
  S.golpazo=()=>{if(toca('golpazo',.9,{va:0}))aparta(.35,1.6)};
  // ---- música: re menor con segundo grado bajo; sube con la pelea
  const bpm=92,D16=60/bpm/4,BAJO=[73.4,73.4,58.3,77.8],LIRA=[293.7,311.1,370,440,466.2,440,370,311.1];
  S.compas=()=>{if(mg)return;if(!c||!on||c.state!=='running')return;if(sig<c.currentTime-.3)sig=c.currentTime+.05;
    while(sig<c.currentTime+.18){const t=sig-c.currentTime,p=paso%16,b=Math.floor(paso/16),f=BAJO[Math.floor(b/2)%4];
      if(typeof int==='number'&&int>0){
        if(p===0&&b%2===0){for(const m of [1,1.5,2.003])osc('sawtooth',f*m,f*m,D16*31,.085,t,{fil:320+int*130,at:.5,mu:1,rev:1})}
        const T1=int>=2?[1,0,0,.5,0,0,.8,0,1,0,0,.5,.7,0,.6,.4]:[1,0,0,0,0,0,.6,0,.9,0,0,0,.5,0,0,0],v=T1[p];
        if(v&&int>=1){osc('sine',104,44,.34,.9*v,t,{mu:1,rev:1});rui('lowpass',500,110,.8,.12,.5*v,t,{mu:1})}
        if(int>=2&&p%4===2)rui('highpass',5000,7000,.8,.05,.16,t,{mu:1});
        if(int>=3&&p%2===0)osc('sawtooth',f*(p%8===6?2.24:2),f*2,.12,.14,t,{fil:800,mu:1});
        if((int===1?p%4===0&&b%4<2:p%2===0&&b%4>=2)){const n=LIRA[(paso*5+b*3)%8];osc('triangle',n,n*.998,.55,.10,t,{mu:1,rev:1})}
        if(int>=2&&b%8===7&&p===0)for(const m of [2,3])osc('sawtooth',f*m,f*m*1.06,D16*14,.10,t,{fil:900,at:.25,mu:1,rev:1});
      }
      sig+=D16;paso++}};
  return S;
}
