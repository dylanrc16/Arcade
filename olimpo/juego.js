// Bucle, cámara, controles, menús y reglas de la pelea.
import * as THREE from 'three';
import {material,entre,cargaCapas,enLineal} from './forma.js';
import {V,lim,mez,suave,amor,angulo} from './huesos.js';
import {crearDestrozos} from './fx2.js';
import {crearMundo,crearAnfora,cargaCielo,RADIO} from './mundo.js';
import {crearEfectos} from './efectos.js';
import {crearHeroina} from './heroina.js';
import {crearClima} from './clima.js';
import {crearBosque} from './mundo2.js';
import {crearMar} from './mundo3.js';
import {crearCap3} from './cap3.js';
import {crearJefe} from './jefe.js';
import {crearAhogados} from './ahogados.js';
import {crearSonido} from './sonido.js';
import {crearEscenas} from './cine.js';
import {cargaCuerpos} from './cuerpo.js';
import {cargaMovs} from './movs.js';
import {crearFoto} from './foto.js';
const $=i=>document.getElementById(i),tactil=matchMedia('(pointer:coarse)').matches,calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DIF={h:{n:'Historia',dano:.55,fuerza:1.35,vel:.88,pausa:1.4},g:{n:'Guerrera',dano:1,fuerza:1,vel:1,pausa:1},r:{n:'Ragnarök',dano:1.5,fuerza:.85,vel:1.14,pausa:.7}};
const CLAVE='dioses-v1';let G={dif:'g',son:1,mejor:{},ganadas:0,pod:{},paso:0};try{G={...G,...JSON.parse(localStorage.getItem(CLAVE)||'{}')}}catch(e){}
const guarda=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(G))}catch(e){}};

// ---------- escenario
const bajo=tactil||(navigator.hardwareConcurrency||4)<=4;
const ren=new THREE.WebGLRenderer({canvas:$('lienzo'),antialias:false,powerPreference:'high-performance'});
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.08;ren.shadowMap.enabled=true;ren.shadowMap.type=bajo?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
{let n=0;const T=22,av=()=>{const b=$('carB');if(b)b.style.transform='scaleX('+Math.min(1,++n/T)+')'};
 try{await Promise.all([cargaCapas(bajo,bajo?2:ren.capabilities.getMaxAnisotropy()>8?8:4,av),cargaCuerpos(av),cargaMovs(av),cargaCielo(bajo).then(av)])}
 catch(e){$('carT').textContent='No se pudieron cargar los modelos. Revisa tu conexión y recarga la página.';throw e}
 $('carT').textContent='Esculpiendo a Talos';await new Promise(r=>setTimeout(r,40))}
const foto=crearFoto(ren,bajo);
const esc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.12,900);
let pr=Math.min(devicePixelRatio||1,bajo?1.5:1.75),fovB=55;
const J={esc,cam,bajo,t:0,ent:{x:0,z:0,m:0},dif:DIF[G.dif]||DIF.g,piezas:[]};
J.son=crearSonido();J.son.alterna(!!G.son);
const mundo=crearMundo(esc,ren,bajo);J.fx=crearEfectos(esc,bajo);J.mundo=mundo;J.des=crearDestrozos(J,bajo);
// hasta dónde se puede caminar; el bosque tiene su propia forma
const circulo=(p,m=0)=>{const r=Math.hypot(p.x,p.z),q=RADIO-m;if(r>q){p.x*=q/r;p.z*=q/r}return p};J.limite=circulo;J.tope=(p,e)=>J.cap>1?J.bos.dist(p.x,p.z)>e||J.bos.choca(p.x,p.z)&&p.y<2.6:Math.hypot(p.x,p.z)>RADIO+e;J.cap=1;let bos=null;
J.luzN=new THREE.PointLight('#ff8a2a',0,16,1.6);esc.add(J.luzN);
J.pod={...G.pod};J.jefe=crearJefe(J);J.her=crearHeroina(J);J.jefe.ubica(0,0,0);J.her.pon(0,11.5,Math.PI);
const E=J.jefe,H=J.her,fx=J.fx,A=J.ahog=crearAhogados(J);const VIDA=4800;E.max=E.vida=VIDA;
// ánforas de hidromiel
const gA=crearAnfora(),mA=material({esc:1.6,refl:.8,cerca:1}),anf=[70,128,232,290,20].map((a,i)=>{const m=new THREE.Mesh(gA,mA);m.castShadow=true;m.position.set(Math.sin(a*.01745)*13.6,0,Math.cos(a*.01745)*13.6);m.rotation.y=i;esc.add(m);return {m,ok:1}});
// ---------- capítulo 2: el bosque se arma la primera vez que se entra
const ANF1=anf.map(a=>a.m.position.clone()),ANF2=[[-3.3,56],[3.4,33],[-11.5,6.5],[11.8,5.5],[1.5,-12.6]];
// cada capítulo trae su lugar: 1 la orilla de Talos, 2 el bosque, 3 el mar congelado. J.bos es el lugar del capítulo en curso
let mar=null;const ANF3=[[-3.0,61.5],[2.0,26],[-11.6,5.5],[11.6,5.0],[0,-12.8]],NIE={1:[.0085,'#18202b'],2:[.0125,'#1c2634'],3:[.0115,'#122a33']};
const lugar=n=>{if(n===2&&!bos){bos=J.bos=crearBosque(J,mundo,bajo);J.clima=crearClima(J,mundo,bajo,bos.br)}if(n===3&&!mar)mar=J.mar=crearMar(J,mundo,bajo);
  J.cap=n;if(bos){J.bos=bos;bos.cierra(0,1);bos.g.visible=n===2;J.clima.limpia()}if(mar){mar.limpia();mar.g.visible=n===3}J.bos=n===3?mar:bos;const L=n>1?J.bos:null;
  mundo.g1.visible=!L;E.o.raiz.visible=!L;mundo.fuegos(L?L.br:null);esc.fog.density=NIE[n][0];esc.fog.color.set(NIE[n][1]);J.limite=L?L.limite:circulo;const AN=n===3?ANF3:ANF2;
  anf.forEach((a,i)=>{if(L){const x=AN[i][0]+(i<2?L.cx(AN[i][1]):0),z=AN[i][1];a.m.position.set(x,Math.min(L.alt(x,z),1),z)}else a.m.position.copy(ANF1[i])});if(L)E.ubica(0,-500,0);mundo.sol.position.set(-11,17,9);mundo.sol.target.position.set(0,0,0)};
const bosque=on=>lugar(on?2:1);
J.anforas=(p,r)=>{let k=0;if(J.cap===2&&J.clima.enciende(p,r)){k=1;const n=J.clima.prendidos;if(n<3)J.dice('Fuego encendido: '+n+' de 3')}
  if(J.cap===2&&Z.furiosa)for(const c of bos.cols)if(c.viva&&Math.hypot(c.x-p.x,c.z-p.z)<1.02+r*.6){Z.tumba(c,H.at&&H.at.peso?2:1);k=1;break}
  if(J.cap===3&&A.mar.corta(p,r))k=1;
  for(const a of anf)if(a.ok&&Math.hypot(a.m.position.x-p.x,a.m.position.z-p.z)<r+.3){k=1;a.ok=0;a.m.visible=false;const q=a.m.position.clone().setY(.6);fx.rocas(q,14,'#a5502a',4,.12);fx.chispas(q,16,'#7dffb0',4);for(let i=0;i<20;i++)fx.iman(q.clone().add(V(entre(-.4,.4),entre(-.3,.4),entre(-.4,.4))),()=>H.mano,'#7dffb0');J.son.anfora();H.vida=Math.min(H.max,H.vida+38);J.dice('Hidromiel: recuperas vida')}return k};
// ojos en la grieta
const mOj=enLineal(new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,uniforms:{a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float a;varying vec2 u;void main(){float g=abs(u.y)-(1.-u.x*u.x)*.42*a;float f=smoothstep(.05,-.05,g);float h=exp(-max(g,0.)*5.)*(1.-smoothstep(.6,1.,length(u)));float p=smoothstep(.13,.08,abs(u.x))*f;gl_FragColor=vec4((vec3(.55,.85,1.)*(f*1.3+h*.55)-p*vec3(.9,.8,.6))*min(1.,a*2.),1.);}'}),4);
const ojos=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(44,30),mOj);m.position.set(-8+s*27,86,-180);m.rotation.z=s*.16;m.rotation.x=.4;m.visible=false;esc.add(m);return m});let ojT=0;
J.ojos=v=>{ojT=v;for(const o of ojos)o.visible=!!v;if(!v)mOj.uniforms.a.value=0};

// ---------- tiempo, sacudidas y textos
let pausaG=0,lentoV=1,lentoT=0,sac=0,colaT=[];
// empujón de cámara al conectar: se acerca y se va hacia donde viaja el golpe
let pat=0,patL=0;J.patada=(f,l)=>{pat=f*(calmo?.3:1);patL=l};
J.pausa_golpe=s=>pausaG=Math.max(pausaG,s);J.lento=(v,s)=>{lentoV=v;lentoT=s};J.sacude=v=>sac=Math.min(1.6,Math.max(sac,v*(calmo?.35:1)));
J.vibra=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};J.tras=(s,f)=>colaT.push([s,f]);
let tD;J.dice=s=>{const e=$('dice');e.textContent=s;e.className='';void e.offsetWidth;e.className='on';clearTimeout(tD);tD=setTimeout(()=>e.className='',1700)};
let tT;J.titulo=(a,b='')=>{$('nomA').textContent=a;$('nomB').textContent=b;$('nombre').className=a?'on':'';if(a)$('consejo').className='';clearTimeout(tT);if(a)tT=setTimeout(()=>$('nombre').className='',2900)};
J.lema=s=>{clearTimeout(tL);const e=$('lema');if(s){e.textContent=s;e.className='on'}else e.className=''};
// frases con voz y subtítulo. Devuelve los segundos que dura, o 0 si no hay sonido
const FRASE={n1:'Cuando el Ragnarök rompió el muro entre los mundos, el Olimpo cayó sobre Midgard.',n2:'Los dioses de los dos lados reclaman lo que queda. Yrsa no le reza a ninguno.',n3:'Veintitrés remaban con ella. El mar se los tragó a todos, y le dejó el ancla.',n4:'Los ahogados no descansan. Nadie los deja.',n5:'Con la sangre del coloso, el ancla aprendió a arder.',n6:'Arriba, alguien más lo vio caer.',n7:'',n8:'',
 y1:'Yrsa: Ahogados. No son ustedes los que busco.',y2:'Yrsa: ¿Tú eres el guardián? Estorbas.',y3:'Yrsa: ¡Vamos... jala!',y4:'Yrsa: Se acabó el invierno.',y5:'Yrsa: Hasta los dioses sangran.',y6:'Yrsa: Veintitrés. Voy por ustedes.',y7:'Yrsa: ¡No le rezo a nadie!',
 r7:'Artemisa: ¡Skadi, apágale la luz!',r8:'Artemisa: ¡Ahora! ¡Mientras no se mueve!',s6:'Skadi: Que cierre el invierno.',s7:'Skadi: ¡Sube, niña! ¡Desde arriba!',y13:'Yrsa: Este remo era de los nuestros. Te llevo conmigo, hermano.',y14:'Yrsa: Lobos. Por lo menos ustedes no hablan.',
 n9:'El rastro terminaba en un bosque de dos mundos. Cipreses de Grecia, pinos del norte, y ninguno la quería ahí.',n10:'Una flecha de luna se fundió con el ancla. Desde esa noche, el hierro también sabe cazar.',y8:'Yrsa: Dos ojos en el cielo. Pues que me vean.',y9:'Yrsa: Más ahogados. Ninguno es mío.',y10:'Yrsa: ¿Ya terminaron?',y11:'Yrsa: ¿Quién las mandó?',y12:'Yrsa: Entonces díganle que voy.',
 r1:'Artemisa: La vi primero, gigante. ¡Esa presa es mía!',r2:'Artemisa: Qué honor para ti, mortal. Te va a matar la mejor arquera que ha existido.',r3:'Artemisa: ¡Quítate de mi tiro!',r4:'Artemisa: ¡Skadi! ¡Levántate! No. Entonces lo termino yo.',r5:'Artemisa: Nadie se nos había escapado. Nadie.',r6:'Artemisa: Corres bonito. Otra vez.',
 s1:'Skadi: Tú ves. Yo cazo.',s2:'Skadi: Habla menos. Se te escapan las presas.',s3:'Skadi: ¡Mira a dónde apuntas, niña!',s4:'Skadi: Al fin. Ahora la cacería es mía.',s5:'Skadi: Nos pagaron por ti. Nunca le vimos la cara. Solo la sombra de dos cuervos.',
 t1:'Talos: Nadie pasa. Ni vivos... ni muertos.',t2:'Talos: Pequeña mortal. El bronce no sangra.',t3:'Talos: ¡Mi sangre... arde!',t4:'Talos: ¡Te enterraré con tus muertos!',t5:'Talos: Por fin... silencio.',t6:'Talos: Otra más para el mar.',
 n11:'El mar se congeló a media ola. Dos dioses lo querían, y ninguno lo soltó.',n12:'Doce luces subieron. Una se regresó. Quedan once.',y15:'Yrsa: Ese es mi barco.',y16:'Yrsa: ¿Bersi? Tú no sabías ni remar.',y17:'Yrsa: Devuélveme a los míos.',y18:'Yrsa: Este es mi barco. ¡Fuera!',y19:'Yrsa: Vayan. Yo sigo.',
 b1:'Bersi: ¡Capitana! Soy yo, Bersi. El cocinero. Me morí, pero se me pasó.',b2:'Bersi: Métame en el ancla, que aquí hace un frío de muertos.',b3:'Bersi: ¡Corra! ¡Eso de abajo no es una ballena!',b4:'Bersi: ¡La red! ¡Sáltela!',b5:'Bersi: ¡Se abre el hielo!',b6:'Bersi: ¡El corazón! ¡Enganche el corazón!',b7:'Bersi: Yo me quedo, capitana. ¿Quién le va a cocinar?',
 p1:'Poseidón: ¿Una mortal? ¿Caminando sobre mi mar?',p2:'Poseidón: El mar no perdona. Yo tampoco.',p3:'Poseidón: ¡Rán! ¡Esos muertos son míos!',p4:'Poseidón: ¡Basta! ¡Que despierte el mar!',p5:'Poseidón: Te voy a hundir con tu barco.',p6:'Poseidón: El mar... siempre vuelve.',p7:'Poseidón: Húndete.',
 q1:'Rán: Todo lo que se hunde es mío, griego.',q2:'Rán: Ven a mi red, niña. Aquí ya te esperan.',q3:'Rán: ¡Mi red!',q4:'Rán: Peleaste por ellos más que sus dioses. Llévatelos.'};
let tL,habl='',habT=0;// qué tanto abre la boca quien habla; sin sonido se mueve al ritmo del subtítulo
J.boca=q=>{const b=J.son.boca(q);return b||J.son.on||q!==habl||J.t>habT?b:.12+.42*Math.abs(Math.sin(J.t*11)*Math.sin(J.t*4.3+1))};
J.habla=n=>{habl=n[0];habT=J.t+J.son.VOZ[n][1]*.92;const d=J.son.voz(n,n[0]==='t'?1.05:1);if(FRASE[n]){J.lema(FRASE[n]);clearTimeout(tL);tL=setTimeout(()=>J.lema(''),1000*Math.max(2.2,J.son.VOZ[n][1]-(n[0]==='t'?2:'nrspq'.includes(n[0])?1.3:.6)))}return 1};
J.barras=on=>document.body.classList.toggle('cine',on);
J.rojo=k=>{const e=$('dano');e.style.opacity=lim(k*1.2,.35,1);setTimeout(()=>e.style.opacity=0,110)};
// tormenta: relámpagos lejanos, más seguidos en cada fase, y el trueno llega después
let tor=7;const tormenta=dt=>{if((tor-=dt)>0)return;tor=[20,17,13,9][desde]*(.7+Math.random()*.7);const f=.35+Math.random()*.35;relT=Math.max(relT,f);J.tras(.5+Math.random()*1.3,()=>J.son.lejano())};
J.calienta=g=>foto.calienta(g,esc,cam);
let relT=0;J.relampago=()=>{relT=1};
// consejos: cada uno sale una vez por partida nueva
const visto=new Set();const TEC=()=>tactil||tocado;let tocado=false,mando=false;
const consejo=(k,a,b,s=4.2)=>{if(visto.has(k))return;if($('nombre').className){clearTimeout(consejo.e);consejo.e=setTimeout(()=>est==='juego'&&!C.activa&&consejo(k,a,b,s),500);return} // no se encima con un título
  visto.add(k);const e=$('consejo');e.textContent=TEC()?a:b;e.className='on';clearTimeout(consejo.t);consejo.t=setTimeout(()=>e.className='',s*1000)};
J.ayuda=rojo=>{if(rojo)consejo('rojo','Destello rojo: no se puede bloquear. Esquiva.','Destello rojo: no se puede bloquear. Esquiva con Espacio.');else consejo('oro','Destello dorado: cubre justo antes del golpe para desviarlo.','Destello dorado: cubre con L justo antes del golpe para desviarlo.')};

// ---------- estados de la partida
let est='menu',reloj=0,muertes=0,desde=1,tFin=0;J.quieto=true;
const C=crearEscenas(J);J.cine=C;const X3=J.c3=crearCap3(J);
const pon=e=>{est=e;document.body.dataset.e=e};
function limpia(){colaT.length=0;X3.limpia();for(const p of J.piezas)esc.remove(p);J.piezas.length=0;for(const a of anf){a.ok=1;a.m.visible=true}J.ojos(0);A.limpia();J.des.limpia();mundo.repara();J.son.calla();E.apaga=0;E.brillo=1;fx.limpia();lentoT=pausaG=0;J.titulo('');J.lema('');$('remate').hidden=true;H.pose=null;H.mira=null}
// de 0 a 3: 0 son los ahogados, 1 a 3 las fases de Talos
const arranca=caza=>{J.son.abre();J.son.tema(caza===3?'mar':caza===1?'caz':'mus');limpia();H.max=100+(G.rec?15:0);muertes=0;reloj=0;visto.clear();dicho=0;J.pod={...G.pod};pinRunas();$('elN').textContent='Guerreros ahogados'};let dicho=0;
function nueva(){if(J.cap>1)lugar(1);arranca();desde=0;J.jefe=A;A.prepara();document.body.dataset.f='a';pon('juego');J.quieto=true;J.son.nivel('calma');C.llegada(!!G.paso)}
J.empiezaAhogados=()=>{J.quieto=false;A.sigue();J.son.nivel(1);pon('juego');consejo('mueve','Muévete con el lado izquierdo de la pantalla. Golpe pega; el cuarto seguido es el más fuerte.','Muévete con WASD. J o clic pega; el cuarto seguido es el más fuerte.',6);J.tras(9,()=>A.activa&&consejo('lanza','Ancla: lánzala desde lejos y llámala de vuelta.','K o clic derecho lanza el ancla. Otra vez, y regresa a tu mano.',5))};
// al limpiar la orilla, el ancla gana una runa y despierta Talos
J.limpio=()=>{H.cubrir(0);J.son.nivel('calma');G.paso=1;guarda();J.tras(.6,()=>eligeRuna(()=>{J.jefe=E;aTalos()}))};
const aTalos=()=>{A.limpia();H.vida=H.max;for(const a of anf){a.ok=1;a.m.visible=true}J.jefe=E;desde=1;document.body.dataset.f='t';$('elN').textContent='Talos';pon('juego');J.quieto=true;J.son.nivel('calma');J.son.duerme(0);camI=0;C.intro()};
function directo(){if(J.cap>1)lugar(1);arranca();H.reinicia();J.jefe=E;E.ubica(...C.sitio,0);E.est='dormido';eligeRuna(aTalos)}
// ---------- capítulo 2. etapa: -3 puente de hielo, -2 el desvío, -1 lobos, 0 sendero, 1 emboscada, 2 pórtico, 3 las cazadoras
// punto de guardado del camino: al volver a entrar se sigue desde la última parte alcanzada
const PUN={'-2':'los lobos',0:'el sendero de flechas',2:'el pórtico',3:'las cazadoras'};let vale=1,suyo=0; // vale: el tiempo cuenta para la marca. suyo: el punto guardado es de esta partida
const marca=e=>{G.punto={e,t:reloj,m:muertes,d:vale?G.dif:''};suyo=1;guarda();if(e<3)J.tras(1.9,()=>J.dice('Camino guardado'))};
function sigueCap2(){const p=G.punto;if(!p||!PUN[p.e])return cap2();if(p.e===3){cap2(1)}else{arranca(1);desde=0;J.jefe=A;bosque(true);A.prepLobos();bos.remo.repara();bos.cruz=1;J.son.duerme(0);etapa=p.e;reintenta2();bos.pte.quita();J.titulo('Los ojos en la grieta','Sigues desde '+PUN[p.e])}reloj=p.t;muertes=p.m;vale=p.d===G.dif;suyo=1}
let etapa=0,lluT=0,evT=0;const Z=A.caza,sinBarra=()=>document.body.dataset.f='n';
function cap2(directoA=0){vale=!directoA;suyo=0;arranca(1);desde=0;J.jefe=A;bosque(true);A.prepLobos();bos.cruz=0;bos.pte.repara();bos.remo.repara();sinBarra();pon('juego');J.quieto=true;J.son.nivel('calma');J.son.duerme(0);camI=0;if(directoA){etapa=3;H.reinicia();C.cazadoras()}else{etapa=-3;C.bosque()}}
J.empiezaSendero=()=>{J.quieto=false;etapa=-3;evT=0;lluT=1.2;camI=0;pon('juego');J.son.nivel('calma');consejo('sen','Sigue el sendero hacia la grieta.','Sigue el sendero hacia la grieta.',5)};
J.empiezaCaza=()=>{J.quieto=false;etapa=3;G.caza=1;marca(3);document.body.dataset.f='c';J.son.nivel(2);J.son.golpazo();pon('juego');Z.pelea();camI=0;consejo('dos','Son dos a la vez. Artemisa pega de lejos, Skadi de cerca.','Son dos a la vez. Artemisa pega de lejos, Skadi de cerca.',5);J.tras(7,()=>consejo('dev','Cubre justo antes de que llegue la flecha y se la devuelves.','Cubre con L justo antes de que llegue la flecha y se la devuelves.',5))};
const CON2={fuego:['La niebla las esconde. Pega junto a tres braseros para encenderlos.',7],cepo:['Con los pies congelados puedes cubrirte. Esquiva varias veces para quebrar el hielo.',5],aire:['Artemisa está en el aire: lánzale el ancla para derribarla.',4],hielo:['El piso resbala. Si Skadi embiste y te quitas, puede chocar contra una columna.',6],columna:['Rompe la columna a golpes para tumbar a Artemisa, o lánzale el ancla.',6]};J.consejo2=k=>consejo(k,CON2[k][0],CON2[k][0],CON2[k][1]);
J.consejoLuna=()=>consejo('luna','Línea roja: sal de ahí o ponte detrás de una columna. Si la otra cazadora queda en medio, le pega a ella.','Línea roja: sal de ahí o ponte detrás de una columna. Si la otra cazadora queda en medio, le pega a ella.',6.5);
const BZ0=95.9,BZ1=84.1;
// pisó donde ya no había hielo: cae al barranco y vuelve al borde con menos vida
const caer=()=>{let t=0,vy=1;H.cubrir(0);H.v.set(0,0,0);H.impulso.set(0,0,0);H.arma=H.va.e='mano';H.est='libre';H.gesto={fuerza:1,abre:1};const q=H.poses.B;H.actua({...q,h:[0,-.05,0],t:[-.25,0,0],c:[-.35,0,0],R:[-.62,1.75,.10],L:[.62,1.80,.05],a:[-.4,.8,.2],pI:[.8,-.3,-.4],pD:[-.8,-.3,-.4],fI:[.22,.10,.22,-.4],fD:[-.24,.22,-.18,.5]},.16);J.son.dolor(1);J.son.zum(1);
  H.cine=dt=>{t+=dt;vy-=17*dt;H.pos.y+=vy*dt;H.inv=.5;if(t<1.0)return;H.cine=H.pose=H.gesto=null;H.est='libre';H.inv=1.4;bos.pte.repara();H.pon(bos.cx(98.2),98.2,Math.PI);camI=0;camYaw=Math.PI;H.vida=Math.max(1,H.vida-15*J.dif.dano);J.rojo(.6);J.son.herida();J.vibra(80);J.dice('El frío te devuelve al borde')}};
const recuerda=()=>{bos.remo.toma();J.habla('y13');const n=!G.rec;G.rec=1;guarda();H.max=115;H.vida=H.max;J.titulo('El remo perdido',n?'Tu vida máxima sube para siempre':'Recuperas toda la vida')};
const lobos=()=>{etapa=-1;bos.cierra(3);document.body.dataset.f='a';$('elN').textContent='Lobos de escarcha';J.son.nivel(1);J.son.lobo(3);A.lobos(H.pos.z-5,()=>{etapa=0;marca(0);lluT=1.4;bos.cierra(0);sinBarra();J.son.nivel('calma');H.vida=Math.min(H.max,H.vida+20);J.dice('El paso se abre')});J.tras(1.3,()=>J.habla('y14'));J.tras(4.5,()=>consejo('lob','Saltan de a uno. Cúbrete justo cuando brillan y quedan tirados.','Saltan de a uno. Cubre con L justo cuando brillan y quedan tirados.',5))};
const emboscada=()=>{etapa=1;bos.cierra(1);document.body.dataset.f='a';$('elN').textContent='Guerreros ahogados';J.son.nivel(1);A.empieza(1,[1,0,2],()=>{etapa=2;marca(2);lluT=.6;bos.cierra(0);sinBarra();J.son.nivel('calma');H.vida=Math.min(H.max,H.vida+25);J.dice('El paso se abre')});J.tras(.7,()=>J.habla('y9'))};
// flechas que caen por donde va a pasar
const acecho=(dt,cada)=>{if((lluT-=dt)>0)return;lluT=cada*J.dif.pausa;const n=3;J.son.lanza();for(let i=0;i<n;i++){const p=V(H.pos.x+H.v.x*(.95+i*.15)+(i?entre(-1.9,1.9):0),0,H.pos.z+H.v.z*(.95+i*.18)+(i?entre(-1.6,.8):0));J.limite(p,.3);Z.lluvia(p,1.0+i*.16,12)}consejo('cae','Flechas del cielo: sal de los círculos.','Flechas del cielo: sal de los círculos.')};
const pasoCap2=dt=>{if(J.quieto||C.activa||!H.vivo)return;const z=H.pos.z;
  if(etapa===-3){if(z<BZ0&&z>BZ1&&!H.cine&&H.est!=='esquiva'&&H.est!=='rueda'&&!bos.pte.pisa(H.pos))caer();else if(z<99.5)consejo('pte','El hielo aguanta poco. No te detengas.','El hielo aguanta poco. No te detengas.',4);if(z<BZ1-.9){etapa=-2;bos.cruz=1;bos.pte.derrumba();J.sacude(.6);J.dice('Ya no hay regreso');marca(-2)}}
  else if(etapa<0&&bos.remo.on&&Math.hypot(H.pos.x-bos.remo.x,H.pos.z-bos.remo.z)<1.9)recuerda();
  if(etapa===-2){if(z<79)consejo('remo','Algo brilla entre los árboles.','Algo brilla entre los árboles.',4);if(z<64.5)lobos()}
  else if(etapa===0){if(z<56&&!evT){evT=1;J.habla('r1');J.tras(3.6,()=>J.habla('s1'))}if(z<54&&z>46)acecho(dt,1.25);if(z<42.5)emboscada()}
  else if(etapa===2){if(z<26&&z>13)acecho(dt,1.1);if(z<11.8){etapa=3;J.quieto=true;H.vida=H.max;H.cubrir(0);C.cazadoras()}}};
J.ganaCaza=()=>{sinBarra();J.son.nivel('cine');C.finCaza()};
J.ganaBosque=()=>{G.pod.luna=J.pod.luna=1;G.cap2=(G.cap2||0)+1;const M=G.mejor2||(G.mejor2={}),m=M[G.dif],nuevo=vale&&(!m||reloj<m);if(nuevo)M[G.dif]=Math.round(reloj*10)/10;G.punto=null;guarda();$('fT').textContent=reloJ(reloj);$('fM').textContent=M[G.dif]?reloJ(M[G.dif]):'sin marca'+(nuevo&&m?' (nuevo)':'');$('fC').textContent=muertes;$('fD').textContent=J.dif.n;
  $('fH').textContent='Las cazadoras cayeron';$('fX').textContent='Artemisa y Skadi se rindieron. Alguien les pagó para cazarte, y mandó a dos cuervos a mirar.';$('fP').textContent='Flecha de luna: el ancla lanzada salta a otro enemigo cercano. Se queda contigo en todas las peleas.';$('sig2').hidden=true;$('sig3').hidden=$('otraB').hidden=false;$('otra').hidden=true;J.son.nivel(0);pinRunas();pon('fin')};
function reintenta2(){J.son.abre();limpia();H.reinicia();J.jefe=A;camI=0;camYaw=Math.PI;pon('juego');J.quieto=false;anf.forEach(a=>{a.ok=1;a.m.visible=true});
  if(etapa===3){H.pon(0,10.2,Math.PI);bos.cierra(2);A.entraCaza();J.empiezaCaza();return}
  bos.cierra(0);sinBarra();if(etapa===-1)etapa=-2;const z={'-3':104,'-2':etapa<0&&bos.cruz?73:104,0:55.5,1:44,2:26.5}[etapa];if(etapa===-3){bos.cruz=0;bos.pte.repara()}H.pon(bos.cx(z),z,Math.PI);J.son.nivel('calma');lluT=1.5;if(etapa===1)etapa=0}
const eligeRuna=f=>elige('Una runa para el ancla','El mar soltó a sus muertos. Algo de ellos se queda en el hierro. Elige una; dura hasta que caiga Talos.',[['marea','Marea','El cuarto golpe seguido suelta una ola que pega a todo lo que te rodea.'],['hilo','Hilo del destino','El ancla regresa sola y corta fuerte en el camino de vuelta.']],k=>{J.pod[k]=1;f()});
// panel para escoger entre dos poderes
let elOp=null;function elige(t,x,op,f){H.cubrir(0);J.son.calla();pon('elige');$('eT').textContent=t;$('eX').textContent=x;elOp=op.map(([k,n,d],i)=>{const b=$('eB'+i);b.hidden=false;b.innerHTML='<b></b><span></span>';b.firstChild.textContent=n;b.lastChild.textContent=d;const hz=()=>{if(est!=='elige'||performance.now()-tE<450)return;elOp=null;ult=0;J.son.desvio();f(k);pinRunas()};b.onclick=hz;return hz});for(let i=op.length;i<2;i++)$('eB'+i).hidden=true;const tE=performance.now()}
// ---------- capítulo 3: la historia va en cap3.js; aquí sólo lo que comparte con el resto
J.velo=(v,s=.5)=>{const e=$('velo');e.style.transitionDuration=s+'s';e.style.opacity=v};
J.ui={G,guarda,sinBarra:()=>document.body.dataset.f='n',barra:(f,n)=>{document.body.dataset.f=f;$('elN').textContent=n},arranca:n=>{vale=1;suyo=0;arranca(n);desde=0},lugar:n=>lugar(n),juego:()=>pon('juego'),corta:y=>{camI=0;if(y!=null)camYaw=y},consejo:(...a)=>consejo(...a),
  anforas:m=>anf.forEach((a,i)=>{a.ok=m&&i>1?0:1;a.m.visible=!!a.ok;if(m&&i<2)a.m.position.set(i?2.25:-2.2,0,6.9);else if(!m&&J.cap===3){const q=ANF3[i],x=q[0]+(i<2?mar.cx(q[1]):0);a.m.position.set(x,Math.min(mar.alt(x,q[1]),1),q[1])}}),
  callaC:()=>{$('consejo').className=''},marca:e=>{G.punto3={e,t:reloj,m:muertes,d:vale?G.dif:'',f2:X3.f2};suyo=1;guarda();if(e<5)J.tras(1.9,()=>J.dice('Camino guardado'))}};
const cap3=(dir=0)=>{X3.empieza(dir);if(dir)vale=0},sigueCap3=()=>{const p=G.punto3;if(!p||!X3.PUN3[p.e])return cap3();X3.sigue(p);reloj=p.t;muertes=p.m;vale=p.d===G.dif;suyo=1};
J.ganaMar=()=>{ui0();G.pod.red=J.pod.red=1;G.cap3=(G.cap3||0)+1;const M=G.mejor3||(G.mejor3={}),m=M[G.dif],nuevo=vale&&(!m||reloj<m);if(nuevo)M[G.dif]=Math.round(reloj*10)/10;G.punto3=null;guarda();$('fT').textContent=reloJ(reloj);$('fM').textContent=M[G.dif]?reloJ(M[G.dif]):'sin marca'+(nuevo&&m?' (nuevo)':'');$('fC').textContent=muertes;$('fD').textContent=J.dif.n;
  $('fH').textContent='El mar volvió a moverse';$('fX').textContent='Doce de los tuyos subieron libres. Quedan once, y ninguno está en el agua.';$('fP').textContent='Red de Rán: el ancla lanzada arrastra a los enemigos hasta ti. Bersi se queda contigo en todas las peleas.';$('sig2').hidden=$('sig3').hidden=true;$('otra').hidden=false;$('otraB').hidden=true;J.son.nivel(0);pinRunas();pon('fin')};const ui0=()=>J.ui.sinBarra();
const NP={marea:'Marea',hilo:'Hilo del destino',fuego:'Fuego de Talos',brasa:'Brasa viva',fragua:'Golpe de fragua',luna:'Flecha de luna',red:'Red de Rán'};
const pinRunas=()=>{const l=Object.keys(NP).filter(k=>J.pod[k]).map(k=>NP[k]);$('runas').textContent=l.join(' · ');$('pPod').textContent=l.length?'Tu ancla: '+l.join(', ')+'.':''};
J.empieza=()=>{reloj=0;J.quieto=false;J.son.nivel(1);J.son.golpazo();pon('juego');consejo('pie','Talos no cae de un golpe. Pégale a los pies y desvía sus puños.','Talos no cae de un golpe. Pégale a los pies y desvía sus puños.',5.5);J.tras(8,()=>consejo('esq','Esquivar te salva un instante; dos veces seguidas, ruedas. Las ánforas curan si las rompes.','Espacio esquiva; dos veces seguidas, rueda. Las ánforas curan si las rompes.',6))};
J.fase=n=>{desde=n;J.son.nivel(n);J.son.golpazo();for(const a of anf)if(!a.ok){a.ok=1;a.m.visible=true;break}H.vida=Math.min(H.max,H.vida+30);H.inv=1;
  if(n===2)consejo('nuc','Con el pecho abierto, el ancla le duele más. Si levanta el puño y brilla, lánzala y lo interrumpes.','Con el pecho abierto, el ancla le duele más. Si levanta el puño y brilla, lánzala y lo interrumpes.',6)};
J.listo=()=>{$('remate').hidden=false;$('remate').textContent=TEC()?'Toca Golpe para rematar':'Pulsa J o clic para rematar'};
J.remate=()=>{if(J.jefe!==E||C.activa||!E.listo)return;E.listo=false;E.est='cine';$('remate').hidden=true;C.remate(E.fase)};
J.muerte=()=>{muertes++;J.lento(.3,1.2);J.son.nivel('muerte');J.son.trueno();if(desde&&muertes%2===1)setTimeout(()=>est==='juego'&&J.habla('t6'),350);else if(J.cap===3&&muertes%2===1)setTimeout(()=>est==='juego'&&J.habla('p7'),350);else if(J.cap===2&&etapa!==1&&muertes%2===1)setTimeout(()=>est==='juego'&&J.habla('r6'),350);
  setTimeout(()=>{if(est!=='juego')return;J.lema('');pon('muerte');const i=(muertes-1)%4;$('mTxt').textContent=J.cap===3&&i>1?[X3.etapa===6?'Cuando Poseidón se canse, su corazón brilla. Lánzale el ancla y jala.':'El golpe rojo del tridente rompe el hielo. Rueda y aléjate del hoyo.',X3.etapa===6?'El puño que cae en la cubierta se puede desviar.':'Corta tres sogas y Rán suelta a Poseidón.'][i-2]:J.cap===2&&i>1?['Mira el suelo: los círculos y la línea roja avisan dónde pega.','Haz que se estorben: si una le pega a la otra, queda aturdida.'][i-2]:['Los dioses se ríen. Levántate.','Nadie reza por ti. Mejor así.',desde?'El bronce no se cansa. Tú tampoco.':'El mar ya te tuvo una vez. No le gustaste.',desde?'Talos sangró. Puede caer.':'Mira el arma: si brilla dorado, cubre; si brilla rojo, esquiva.'][i];if(i<2)J.son.voz('n'+(7+i))},2500)};
function reintenta(){if(J.cap===2)return reintenta2();if(J.cap===3){J.son.abre();limpia();X3.reintenta();return}J.son.abre();const n=desde?0:A.ola;limpia();H.reinicia();camI=0;pon('juego');J.quieto=false;J.son.nivel(desde||1);E.ponFase(desde||1);
  if(!desde){J.jefe=A;E.ubica(...C.sitio,0);E.est='dormido';E.poner(C.dormido,0);E.brillo=.12;H.pon(0,9.5,Math.PI);A.empieza(n);return}
  J.jefe=E;E.vida=E.max*[1,.66,.33][desde-1];E.ubica(0,0,0);H.pon(0,9.5,Math.PI);E.quieto();if(desde>1)J.dice(DIF[G.dif].n+', fase '+desde)}
const reloJ=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
J.gana=()=>{const m=G.mejor[G.dif],nuevo=!m||reloj<m;if(nuevo)G.mejor[G.dif]=Math.round(reloj*10)/10;G.ganadas++;guarda();$('fT').textContent=reloJ(reloj);$('fM').textContent=reloJ(G.mejor[G.dif])+(nuevo&&m?' (nuevo)':'');$('fC').textContent=muertes;$('fD').textContent=J.dif.n;$('fH').textContent='Talos cayó';$('fX').textContent='Su sangre corre por tu ancla. Y en la grieta, dos cazadoras ya saben tu nombre.';$('sig2').hidden=$('otraB').hidden=false;$('otra').hidden=$('sig3').hidden=true;J.son.nivel(0);G.pod.fuego=1;guarda();
  const falta=[['brasa','Brasa viva','El fuego que dejan tus golpes quema casi el doble.'],['fragua','Golpe de fragua','El ancla explota donde cae cuando la lanzas.']].filter(o=>!G.pod[o[0]]);
  const cierra=()=>{pinRunas();pinta();$('fP').textContent='Fuego de Talos: '+(falta.length>1?'tu ancla ya arde y así empieza la próxima pelea. Si vuelves a vencerlo, ganas el otro poder.':'tienes todos sus poderes.');J.son.nivel(0);pon('fin')};
  if(falta.length)elige('Ganaste el fuego de Talos','Tu ancla ahora quema lo que toca. Elige en qué se convierte; esto ya no se pierde.',falta,k=>{G.pod[k]=1;J.pod[k]=1;guarda();cierra()});else cierra()};
const pausa=v=>{if(v&&est==='juego'){pon('pausa');J.son.duerme(1)}else if(!v&&est==='pausa'){pon('juego');J.son.duerme(0);ult=0}};
function menu(){if(J.cap===2&&suyo&&G.punto){G.punto.t=reloj;G.punto.m=muertes;guarda()}if(J.cap===3&&suyo&&G.punto3){G.punto3.t=reloj;G.punto3.m=muertes;guarda()}C.corta();limpia();if(J.cap>1)lugar(1);J.jefe=E;desde=1;H.reinicia();E.ponFase(1);E.ubica(0,0,0);E.quieto();J.quieto=true;H.pon(0,11.5,Math.PI);J.son.duerme(0);J.son.nivel(0);pon('menu');pinta()}
function pinta(){$('directo').hidden=!(G.paso||G.ganadas);$('cap2').hidden=false;$('directo2').hidden=!G.caza;{const p=G.punto,b=$('sigue2');b.hidden=!(p&&PUN[p.e]);if(!b.hidden)b.textContent='Continuar capítulo 2: '+PUN[p.e]}$('directo3').hidden=!G.mar;{const p=G.punto3,b=$('sigue3');b.hidden=!(p&&X3.PUN3[p.e]);if(!b.hidden)b.textContent='Continuar capítulo 3: '+X3.PUN3[p.e]}$('mPod').textContent=G.pod.fuego?'Tu ancla arde: '+['fuego','brasa','fragua','luna','red'].filter(k=>G.pod[k]).map(k=>NP[k]).join(', ')+'.':'';for(const b of document.querySelectorAll('[data-dif]'))b.setAttribute('aria-pressed',b.dataset.dif===G.dif);for(const b of document.querySelectorAll('.bSon'))b.textContent=G.son?'Sonido: sí':'Sonido: no';const m=G.mejor[G.dif];$('mejor').textContent=m?'Tu mejor tiempo en '+DIF[G.dif].n+': '+reloJ(m):{h:'Para vivir la historia: pegan menos y tú pegas más.',g:'La pelea como está pensada.',r:'Más rápido, más duro. Aprende a desviar.'}[G.dif]}
$('jugar').onclick=nueva;$('directo').onclick=directo;$('otra').onclick=()=>J.cap===3?cap3():J.cap===2?cap2():nueva();$('otraB').onclick=()=>J.cap===2?cap2():nueva();$('cap3').onclick=$('sig3').onclick=()=>cap3();$('directo3').onclick=()=>cap3(1);$('sigue3').onclick=sigueCap3;$('sig2').onclick=$('cap2').onclick=()=>cap2();$('directo2').onclick=()=>cap2(1);$('sigue2').onclick=sigueCap2;$('reint').onclick=reintenta;for(const b of document.querySelectorAll('.bMenu'))b.onclick=menu;$('sigue').onclick=()=>pausa(false);$('bPausa').onclick=()=>pausa(true);
for(const b of document.querySelectorAll('[data-dif]'))b.onclick=()=>{G.dif=b.dataset.dif;J.dif=DIF[G.dif];guarda();pinta()};
for(const b of document.querySelectorAll('.bSon'))b.onclick=()=>{G.son=G.son?0:1;J.son.abre();J.son.alterna(!!G.son);guarda();pinta()};
const pc=document.documentElement;if(pc.requestFullscreen){for(const b of document.querySelectorAll('.bPant'))b.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else pc.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}}else for(const b of document.querySelectorAll('.bPant'))b.hidden=true;
$('salta').onclick=()=>C.salta();

// ---------- controles
const tec={},K={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'};
const accion=(a,on)=>{if(est!=='juego')return;if(C.activa){if(on&&(a==='golpe'||a==='esquivar'))C.salta();return}if(a==='cubrir')H.cubrir(on);else if(on)H[a]()};
const KA={KeyJ:'golpe',KeyK:'lanzar',Space:'esquivar',KeyL:'cubrir',ShiftLeft:'cubrir',ShiftRight:'cubrir',KeyF:'enfurecer',KeyI:'enfurecer'};
addEventListener('keydown',e=>{if(est==='elige'){const i={Digit1:0,Numpad1:0,KeyA:0,ArrowLeft:0,Digit2:1,Numpad2:1,KeyD:1,ArrowRight:1}[e.code];if(i!==undefined&&elOp&&elOp[i]){if(e.code[0]==='D'||e.code[0]==='N')elOp[i]();else $('eB'+i).focus()}return}if(e.code==='Escape'||e.code==='KeyP'){pausa(est==='juego');return}if(est!=='juego')return;if(K[e.code]){tec[K[e.code]]=1;e.preventDefault()}if(KA[e.code]){e.preventDefault();if(!e.repeat)accion(KA[e.code],1)}});
addEventListener('keyup',e=>{if(K[e.code])tec[K[e.code]]=0;if(KA[e.code]==='cubrir')accion('cubrir',0)});
addEventListener('blur',()=>{for(const k in tec)tec[k]=0;H.cubrir(0);pausa(true)});document.addEventListener('visibilitychange',()=>document.hidden&&pausa(true));
const jo={id:null,x:0,y:0,dx:0,dy:0},gi={id:null,x:0};let gira=0;const palo=$('palo'),perilla=$('perilla'),zona=$('zona');
zona.addEventListener('pointerdown',e=>{if(est!=='juego')return;e.preventDefault();if(e.pointerType==='mouse'){accion(e.button===2?'lanzar':'golpe',1);return}
  tocado=true;document.body.classList.add('tactil');if(C.activa)return;
  if(e.clientX<innerWidth*.5&&jo.id===null){jo.id=e.pointerId;jo.x=e.clientX;jo.y=e.clientY;jo.dx=jo.dy=0;palo.style.left=jo.x+'px';palo.style.top=jo.y+'px';palo.classList.add('on');perilla.style.transform=''}else if(gi.id===null){gi.id=e.pointerId;gi.x=e.clientX}try{zona.setPointerCapture(e.pointerId)}catch(_){}});
zona.addEventListener('pointermove',e=>{if(e.pointerId===jo.id){let x=e.clientX-jo.x,y=e.clientY-jo.y;const L=Math.hypot(x,y),R=52;if(L>R){x*=R/L;y*=R/L;jo.x=e.clientX-x;jo.y=e.clientY-y;palo.style.left=jo.x+'px';palo.style.top=jo.y+'px'}jo.dx=x/R;jo.dy=y/R;perilla.style.transform=`translate(${x}px,${y}px)`}else if(e.pointerId===gi.id){gira=lim(gira-(e.clientX-gi.x)*.006,-1.3,1.3);gi.x=e.clientX}});
const suelta=e=>{if(e.pointerId===jo.id){jo.id=null;jo.dx=jo.dy=0;palo.classList.remove('on')}if(e.pointerId===gi.id)gi.id=null};for(const n of ['pointerup','pointercancel','lostpointercapture'])zona.addEventListener(n,suelta);
addEventListener('contextmenu',e=>e.preventDefault());
for(const b of document.querySelectorAll('[data-a]')){const a=b.dataset.a;b.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType!=='mouse'){tocado=true;document.body.classList.add('tactil')}b.classList.add('ap');try{b.setPointerCapture(e.pointerId)}catch(_){}accion(a,1)});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{b.classList.remove('ap');if(a==='cubrir')accion('cubrir',0)})}
if(tactil)document.body.classList.add('tactil');
const PB={0:'esquivar',2:'golpe',3:'enfurecer',5:'lanzar',7:'golpe',4:'cubrir',6:'cubrir'},pbA={};
function lee(){let x=(tec.r||0)-(tec.l||0)+jo.dx,y=(tec.d||0)-(tec.u||0)+jo.dy;
  const g=navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean);if(g&&g.mapping==='standard'){if(est==='elige'){for(const [b,i] of [[14,0],[15,1],[2,0],[1,1]])if(g.buttons[b]&&g.buttons[b].pressed&&elOp&&elOp[i]){elOp[i]();break}}const z=v=>Math.abs(v)<.18?0:v;x+=z(g.axes[0]);y+=z(g.axes[1]);gira=lim(gira-z(g.axes[2])*.05,-1.3,1.3);for(const i in PB){const p=g.buttons[i]&&g.buttons[i].pressed;if(!!p!==!!pbA[i]){pbA[i]=p;accion(PB[i],p?1:0)}}if(g.buttons[9]&&g.buttons[9].pressed&&!pbA[9])pausa(est==='juego');pbA[9]=g.buttons[9]&&g.buttons[9].pressed}
  const L=Math.hypot(x,y),m=L<.16?0:Math.min(1,L),a=camYaw;if(!m){J.ent.x=J.ent.z=J.ent.m=0;return}x/=L;y/=L;const s=m>.75?1:m;
  // adelante = hacia donde mira la cámara
  const fx0=Math.sin(a),fz=Math.cos(a);J.ent.x=(fx0*-y-fz*x)*s;J.ent.z=(fz*-y+fx0*x)*s;J.ent.m=s}

// ---------- cámara
let camYaw=Math.PI,camI=0;const cp=V(),cl=V(),np=V(),nl=V(),tmp=V();
let altC=0;
function normal(dt){
  const q0=J.jefe,ho=q0===A,dx=q0.pos.x-H.pos.x,dz=q0.pos.z-H.pos.z,d=Math.hypot(dx,dz);if(gi.id===null)gira=amor(gira,0,1.6,dt);
  const a=Math.atan2(dx,dz)+gira;if(d>1.0)camYaw+=angulo(a-camYaw)*(1-Math.exp(-(ho?(d<2?1.6:3.2):d<3?3:7)*dt));
  const ver=cam.aspect<1,D=(ho?3.9:mez(5.6,4.8,lim((d-3)/6,0,1)))*(ver?1.25:1)*(1+.10*(H.lanzada||0)),al=mez(1.66,1.86,lim((d-3)/6,0,1)),S=Math.sin(camYaw),K=Math.cos(camYaw),hom=ver?.35:ho?1.12:.98;
  np.set(H.pos.x-S*D-K*hom,al,H.pos.z-K*D+S*hom);if(J.cap>1)np.y=Math.max(np.y,J.bos.alt(np.x,np.z)+.75);else{const R=Math.hypot(np.x,np.z);if(R>19)np.y+=(R-19)*.18}
  nl.set(H.pos.x+S*5,ho?1.30:q0===X3.K?mez(1.6,3.2,lim((d-3)/6,0,1)):mez(2.65,2.3,lim((d-3)/5,0,1)),H.pos.z+K*5);
  if(ho){np.y=J.cap>1?Math.max(1.82,J.bos.alt(np.x,np.z)+.85):1.82;const pe=J.cap===2&&etapa===3&&Z.furiosa&&Z.furiosa.v===4?Z.furiosa.alto||0:0;altC=amor(altC,pe,3,dt);nl.y+=altC*.36*lim(9/Math.max(d,4),0,1.6);np.y-=altC*.10;const x=np.x-E.pos.x,z=np.z-E.pos.z,r=Math.hypot(x,z)||.01;if(r<5){np.x+=x/r*(5-r);np.z+=z/r*(5-r);np.y+=(5-r)*.2}}
}
J.camNormal=q=>{normal(0);return q===1?np.clone():nl.clone()};
function camara(dt){
  let f=fovB;
  if(est==='menu'){const a=J.t*.05;const ver=cam.aspect<1;np.set(ver?.6:-2.6+Math.sin(a)*.8,1.35,17.3);nl.set(ver?0:-2.7+Math.sin(a)*.6,ver?3.4:4.1,0);cp.copy(np);cl.copy(nl);f=ver?64:50}
  else{const g=C.camara(np,nl)||(J.jefe.camara?J.jefe.camara(np,nl):0);if(g){cp.copy(np);cl.copy(nl);f=cam.aspect<1?g*1.32:g;const dx=J.jefe.pos.x-H.pos.x,dz=J.jefe.pos.z-H.pos.z;camYaw=Math.atan2(dx,dz)}
    else{normal(dt);if(!camI){cp.copy(np);cl.copy(nl);camI=1}const k=1-Math.exp(-11*dt);cp.lerp(np,k);cl.lerp(nl,1-Math.exp(-8*dt));f+=(H.fuV||0)*5+(H.est==='grito'?-9:0);f+=H.est==='esquiva'||H.est==='rueda'?3:5*(H.lanzada||0)}}
  cam.fov=est==='menu'||C.activa?f:amor(cam.fov,f,8,dt);cam.position.copy(cp);
  if(pat>.01&&!C.activa){pat*=Math.exp(-9*dt);const S=Math.sin(camYaw),K=Math.cos(camYaw);cam.position.x+=S*pat*.30-K*-patL*pat*.12;cam.position.z+=K*pat*.30+S*-patL*pat*.12;cam.position.y-=pat*.06}
  if(est==='juego'&&!C.activa&&H.vivo&&!calmo){const b=lim((H.mov-3)/4,0,1)*.022;cam.position.y+=Math.sin(J.t*17)*b;cam.position.x+=Math.sin(J.t*8.5)*b*.6}
  if(sac>0){sac=Math.max(0,sac-dt*2.1);const q=sac*sac*.16,t=J.tr*37;cam.position.x+=Math.sin(t*1.3)*q;cam.position.y+=Math.sin(t*1.7+2)*q;tmp.copy(cl);tmp.x+=Math.sin(t*1.1+1)*q*2;tmp.y+=Math.cos(t*1.9)*q*2;cam.lookAt(tmp)}else cam.lookAt(cl);
  cam.updateProjectionMatrix();
}

// ---------- marcador
const ui={v:$('vida'),f:$('furia'),j:$('jv'),jr:$('jr'),s:$('ja')};let jr=1,uv={};const uC=Object.fromEntries(['ca','cs'].map(k=>{const c=$(k),q=s=>c.querySelector(s);return[k,{c,v:q('.v'),R:q('.r'),a:q('.a'),r:1}]}));const pinS=(k,v)=>{v=Math.round(lim(v,0,1)*500)/500;if(uv[k]!==v){uv[k]=v;ui[k].style.transform=`scaleX(${v})`}};
// si el destello del ataque queda fuera de cuadro, se marca en el borde de la pantalla
let avT=0,avP=null;const eAv=$('aviso');J.aviso=(p,rojo)=>{X3.avisa(rojo);avT=.5;avP=p;eAv.className=rojo?'rojo':''};
function aviso(dt){avT-=dt;if(avT<=0||C.activa||!avP){avT=0;if(avP){avP=null;eAv.style.opacity=0}return}
  tmp.copy(avP).project(cam);const at=tmp.z>1;let x=at?-tmp.x:tmp.x,y=at?-tmp.y:tmp.y;if(!at&&Math.abs(x)<.96&&Math.abs(y)<.94){eAv.style.opacity=0;return}
  const m=Math.max(Math.abs(x)/.9,Math.abs(y)/.84);x/=m;y/=m;eAv.style.opacity=Math.min(1,avT*5);eAv.style.transform=`translate(${(x*.5+.5)*an}px,${(-y*.5+.5)*al}px) scale(${1+Math.sin((.5-avT)*6.283)*.35})`}
const mira=$('mira'),bF=$('bFuria'),bL=$('bAncla');let uL='',uF=-1,uX='';J.escudoVisto=()=>consejo('escudo','Se cubre con el escudo. El cuarto golpe seguido lo rompe; el ancla lanzada también lo gasta.','Se cubre con el escudo. El cuarto golpe seguido lo rompe; el ancla lanzada también lo gasta.');
function marcador(dt){pinS('v',H.vida/H.max);pinS('f',H.furia/100);if(etapa===3&&J.cap===2)for(const [i,k] of [[4,'ca'],[5,'cs']]){const e=A.todos[i];if(!e)continue;const v=lim(e.vida/e.max,0,1),u=uC[k];u.r=v>u.r?v:amor(u.r,v,3,dt);u.v.style.transform=`scaleX(${v})`;u.R.style.transform=`scaleX(${u.r})`;u.a.style.transform=`scaleX(${lim((e.pois||0)/100,0,1)})`;u.c.classList.toggle('caida',v<=0)}
  const v=J.jefe.vida/J.jefe.max;pinS('j',v);jr=v>jr?v:amor(jr,v,3,dt);pinS('jr',jr);pinS('s',(J.jefe===E?E.atur:J.jefe.atur||0)/100);
  const l=H.arma==='mano'?'Lanzar':'Llamar';if(l!==uL){uL=l;bL.lastElementChild.textContent=l;bL.classList.toggle('fuera',l==='Llamar')}
  const f=H.furia>=100&&H.enFuria<=0?1:0;if(f!==uF){uF=f;bF.classList.toggle('lista',!!f);document.body.classList.toggle('llena',!!f);if(f)consejo('furia','Furia llena: toca Furia para pegar más fuerte y curarte.','Furia llena: pulsa F para pegar más fuerte y curarte.')}
  if(J.jefe===X3.K){const q=X3.K.tir?'j':'';if(q!==uX){uX=q;const b=$('remate');b.hidden=!q;b.textContent=TEC()?'¡Toca Golpe para jalar!':'¡Pulsa J para jalar!'}}else
  // aviso para rematar a un ahogado aturdido o soltarse
  if(J.jefe===A&&!C.activa){const q=H.presa?'suelta':H.arma==='mano'&&A.rematable(H.pos)?'remata':'';if(q!==uX){uX=q;const b=$('remate');b.hidden=!q;b.textContent=q==='suelta'?(TEC()?'¡Toca Golpe varias veces!':'¡Pulsa J varias veces!'):TEC()?'Toca Golpe para rematar':'Pulsa J o clic para rematar'}}else if(uX){uX='';$('remate').hidden=true}
  $('remB').hidden=!(H.vida<30&&H.vivo&&!C.activa);
  const ver=est==='juego'&&!C.activa&&H.vivo&&H.arma==='mano'&&['quieto','ataque','aturdido'].includes(J.jefe.est);
  if(ver){const b=J.jefe.blanco();tmp.copy(b.p).project(cam);const on=tmp.z<1&&Math.abs(tmp.x)<1&&Math.abs(tmp.y)<1;mira.style.opacity=on?1:0;mira.style.transform=`translate(${(tmp.x*.5+.5)*an}px,${(-tmp.y*.5+.5)*al}px)`;mira.className=b.corta?'corta':''}else mira.style.opacity=0}

// ---------- bucle
let an=1,al=1;function mide(){an=innerWidth;al=innerHeight;const ver=an<al;fovB=ver?70:58;cam.aspect=an/al;ren.setPixelRatio(pr);ren.setSize(an,al,false);J.altoPx=al*pr/(2*Math.tan(fovB*Math.PI/360));fx.alto(al*pr,fovB)}
addEventListener('resize',mide);
J.tr=0;
function paso(dr){
  J.tr+=dr;let dt=dr;if(pausaG>0){pausaG-=dr;dt=dr*.02}else if(lentoT>0){lentoT-=dr;dt=dr*lentoV}
  J.t+=dt;lee();
  if(est!=='pausa'&&est!=='elige'){
    if(est==='juego'&&!C.activa&&H.vivo&&!E.listo&&(desde||J.cap>1))reloj+=dr;
    if(!dicho&&desde===1&&est==='juego'&&!C.activa&&E.vida<E.max*.86){dicho=1;J.habla('t2')}
    if(C.activa)J.ent.x=J.ent.z=J.ent.m=0;
    C.paso(dt);for(let i=colaT.length-1;i>=0;i--)if((colaT[i][0]-=dt)<=0){const f=colaT[i][1];colaT.splice(i,1);f()}
    E.paso(dt);A.paso(dt);H.paso(dt);for(const p of J.piezas)p.userData.paso&&p.userData.paso(dt);
    if(E.apaga)E.brillo=amor(E.brillo,0,1.1,dt);
    if(ojT)mOj.uniforms.a.value=amor(mOj.uniforms.a.value,1,1.8,dt);
    relT=Math.max(0,relT-dr*2.2);mundo.cielo.material.uniforms.pul.value=.10+Math.sin(J.t*.9)*.06+relT*.9+(ojT?.15:0);mundo.rayo(relT*(calmo?.25:1)*(.65+.35*Math.sin(relT*22)));mundo.foco.copy(H.pos);
    mundo.paso(J.t);mundo.pasoC(dt);if(J.cap===2){bos.paso(dt);J.clima.paso(dt);pasoCap2(dt);if(etapa===3&&Z.furiosa&&Z.activa&&!Z.sub){Z.sub=1;J.son.nivel(3)}else if(!Z.furiosa)Z.sub=0}if(J.cap===3){mar.paso(dt);X3.paso(dt)}X3.siempre(dt);if(J.cap>1){const s=mundo.sol,q=.25,x=Math.round(H.pos.x/q)*q,z=Math.round(H.pos.z/q)*q;s.target.position.set(x,0,z);s.position.set(x-11,17,z+9)}J.des.paso(dt,J.t);camara(dr*(pausaG>0?.3:1));fx.paso(dt,J.t,cam);
  }
  foto.furia=calmo?(H.fuV||0)*.5:H.fuV||0;if(est==='juego'){marcador(dr);aviso(dr);if(!C.activa)tormenta(dr);J.son.compas()}
}
let ult=0,ac=0,nC=0,lentoN=0;
function cuadro(t){requestAnimationFrame(cuadro);if(window.__manual)return;const d=ult?(t-ult)/1000:.016;ult=t;if(est==='pausa')return;
  paso(Math.min(d,.05));foto.render(esc,cam,J.tr);
  // si el teléfono no da, baja la resolución y después las sombras
  if(d<.25){ac+=d;if(++nC>=70){const m=ac/nC;ac=nC=0;if(m>.0225){if(pr>1.05){pr=Math.max(1,pr*.84);mide()}else if(foto.ao){foto.ao=false}else if(pr>.72){pr=Math.max(.7,pr*.86);mide()}else if(foto.rayos){foto.rayos=false}else if(++lentoN>2&&mundo.sol.castShadow&&m>.03)mundo.sol.castShadow=false}}}}
mide();E.quieto();pinta();pon('menu');
addEventListener('pointerdown',()=>J.son.abre(),{once:true});
ren.compile(esc,cam);paso(.016);foto.render(esc,cam,J.tr);$('carga').remove();requestAnimationFrame(cuadro);
window.__juego={cap3,sigueCap3,consejo,bosque,lugar,X3,cap2,sigueCap2,get etapa(){return etapa},set etapa(v){etapa=v},A,directo,aTalos,elige:i=>elOp&&elOp[i](),G,foto,mundo,J,E,H,C,paso,ren,esc,cam,nueva,reintenta,get est(){return est},dibuja:()=>foto.render(esc,cam,J.tr),fase(n){desde=n;reintenta()}};
