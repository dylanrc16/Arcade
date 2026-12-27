// Partida, tienda, sonido, efectos y guardado.
const $=i=>document.getElementById(i),stage=$('stage'),fxc=$('fx'),fx=fxc.getContext('2d');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const COIN='<svg viewBox="0 0 32 32" width="15" height="15" style="vertical-align:-2px" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#c98506"/><circle cx="16" cy="16" r="11" fill="#ffd45c"/></svg> ';
// ---------- sonido ----------
let AC,out,mus,noise;
function audio(){
 if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();const cp=AC.createDynamicsCompressor();cp.connect(AC.destination);out=AC.createGain();out.connect(cp);mus=AC.createGain();mus.connect(cp);noise=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;vol()}catch(e){AC=null;return}}
 if(AC.state!=='running')AC.resume().catch(()=>{});
}
function vol(){if(AC){out.gain.value=S.snd?.5:0;mus.gain.value=S.mus?.16:0}}
function tone(f,t=0,d=.12,v=.3,type='triangle',to=out,f2){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),a=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,a);if(f2)o.frequency.exponentialRampToValueAtTime(f2,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.005);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(to);o.start(a);o.stop(a+d+.02)}
function nz(t,d,v,fr,q=1,to=out,ty='bandpass'){if(!AC)return;const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),a=AC.currentTime+t;n.buffer=noise;f.type=ty;f.frequency.value=fr;f.Q.value=q;g.gain.setValueAtTime(v,a);g.gain.exponentialRampToValueAtTime(.001,a+d);n.connect(f).connect(g).connect(to);n.start(a,Math.random()*.5,d+.05)}
const SC=[0,2,4,7,9,12,14,16,19,21];let sn=0;
const sfx={
 key(){const k=S.gear.kb,p=.9+Math.random()*.25;nz(0,.035,.55,(k<2?1500:2300)*p,1.6);tone((k<2?170:240)*p,0,.045,.28,'sine');tone(520*2**(SC[sn++%10]/12),0,.06,.035)},
 crit(){tone(880,0,.12,.25);tone(1320,.06,.2,.22)},
 buy(){nz(0,.05,.3,3000);[0,4,7].forEach((n,i)=>tone(440*2**(n/12),i*.055,.13,.24))},
 up(){[0,4,7,12,16].forEach((n,i)=>tone(392*2**(n/12),i*.07,.24,.26));nz(0,.4,.1,5000,.5)},
 no(){tone(180,0,.09,.2,'square')},
 turbo(){tone(160,0,.55,.25,'sawtooth',out,1100);[12,16,19,24].forEach((n,i)=>tone(392*2**(n/12),.4+i*.06,.2,.2))},
 pack(){tone(900,0,.25,.16,'sine',out,300);tone(150,.75,.1,.3,'sine')},
 open(){[0,7,12,16,19,24].forEach((n,i)=>tone(523*2**(n/12),i*.05,.18,.22))},
 bark(){tone(420,0,.09,.3,'sawtooth',out,210);tone(460,.15,.1,.3,'sawtooth',out,220)},
 big(){[0,4,7,12,7,12,16,24].forEach((n,i)=>tone(330*2**(n/12),i*.11,.35,.28));nz(.8,.9,.16,6000,.4)}
};
// música lo-fi generada
const CH=[[0,4,7,11],[-3,0,4,7],[-7,-3,0,4],[-5,-1,2,5]];let mt=0,ms=0;
function music(){if(!AC||!S.mus||AC.state!=='running'||document.hidden)return;const sp=60/(boosts.turbo>0?104:76)/2;if(mt<AC.currentTime)mt=AC.currentTime+.05;
 while(mt<AC.currentTime+.35){const t=mt-AC.currentTime,i=ms%8,c=CH[(ms>>3)%4],sw=i%2?sp*.14:0;
  if(i===0)c.forEach((n,k)=>tone(261.6*2**(n/12),t+k*.02,sp*7,.17,'triangle',mus));if(i===0||i===5)tone(65.4*2**(c[0]/12),t,sp*2.4,.5,'sine',mus);
  if(i===0||i===3||i===4&&ms%16>8)tone(110,t+sw,.14,.75,'sine',mus,42);if(i===2||i===6)nz(t,.13,.42,1700,.7,mus);nz(t+sw,.03,i%2?.13:.2,7500,.8,mus,'highpass');
  if(i%2&&Math.random()<.42){const n=c[Math.floor(Math.random()*4)]+12;tone(261.6*2**(n/12),t+sw,.5,.13,'sine',mus)}mt+=sp;ms++}}
const buzz=n=>{try{if(S.snd)navigator.vibrate?.(n)}catch(e){}};
// ---------- efectos ----------
let W=1,H=1,parts=[],texts=[];
function size(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);const d=Math.min(devicePixelRatio||1,2);fxc.width=W*d;fxc.height=H*d;fx.setTransform(d,0,0,d,0,0);Room?.size(W,H)}
const say=(x,y,t,big,col='#fff')=>{texts.push({x,y,t,big,col,a:0});if(texts.length>26)texts.shift()};
function burst(x,y,n,kind){if(calm)n=Math.min(n,4);for(let i=0;i<n&&parts.length<260;i++){const a=Math.random()*6.28,v=80+Math.random()*(kind==='conf'?420:210);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(kind==='conf'?260:170),r:kind==='conf'?4+Math.random()*4:5+Math.random()*3,k:kind,c:['#ff6250','#ffc93c','#3ddc97','#7cc7ff','#f4efe1'][i%5],a:0,l:kind==='conf'?1.5:.75,s:Math.random()*9})}}
function drawFx(dt){fx.clearRect(0,0,W,H);
 parts=parts.filter(p=>{p.a+=dt;p.vy+=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;fx.globalAlpha=Math.min(1,(p.l-p.a)*4);if(p.a>p.l)return false;const q=Math.cos(p.a*9+p.s);if(p.k==='conf'){fx.fillStyle=p.c;fx.fillRect(p.x-p.r/2,p.y-p.r*q/2,p.r,p.r*1.3*Math.abs(q)+1)}else{fx.fillStyle='#c98506';fx.beginPath();fx.ellipse(p.x,p.y,p.r*Math.abs(q)+1.5,p.r+1.5,0,0,7);fx.fill();fx.fillStyle='#ffd45c';fx.beginPath();fx.ellipse(p.x,p.y,p.r*Math.abs(q),p.r,0,0,7);fx.fill()}return true});
 fx.textAlign='center';fx.lineJoin='round';texts=texts.filter(p=>{p.a+=dt;const L=p.big?1.5:.8;if(p.a>L)return false;const e=1-Math.pow(1-Math.min(1,p.a/L),3);fx.globalAlpha=Math.min(1,(L-p.a)*4);const s=(p.big?29:20)*Math.min(1,.5+p.a*7);fx.font=`900 ${s}px Rubik,sans-serif`;fx.lineWidth=6;fx.strokeStyle='#1f2127';const x=Math.max(60,Math.min(W-60,p.x)),y=Math.max(30,p.y-e*(p.big?80:62));fx.strokeText(p.t,x,y,W-20);fx.fillStyle=p.col;fx.fillText(p.t,x,y,W-20);return true});fx.globalAlpha=1}
// ---------- tocar ----------
let flow=0,lastTap=0;
const DOWN=new Map();
function hit(x,y,o,dy,r){const p=o&&Room.proj(o,dy);return p&&Math.hypot(p.x-x,p.y-y)<r}
let barkAt=0;
function tap(x,y){
 audio();if(Room?.pack&&hit(x,y,Room.pack,.25,48))return openPack(x,y);
 const dog=Room?.slot('dog');if(dog&&hit(x,y,dog,.35,30)&&performance.now()-barkAt>900){barkAt=performance.now();sfx.bark();Room.cheer(1.5);say(x,y-14,'¡Guau!',0,'#ffc93c')}
 let v=tapVal()*(boosts.turbo>0?turboMul():1)*(boosts.tap>0?10:1);const cr=Math.random()<.04*S.gear.mouse;if(cr){v*=5;S.crits++;sfx.crit();buzz(12)}
 earn(v);S.taps++;lastTap=performance.now();sfx.key();Room?.type();if(!calm)Room?.punch(.007);burst(x,y,cr?14:3,'coin');say(x+(Math.random()-.5)*34,y-18,'+'+fmt(v),cr,cr?'#ffc93c':'#fff');
 if(!(boosts.turbo>0)){flow+=1/45;if(flow>=1){flow=1;boosts.turbo=turboLen();S.turbos++;sfx.turbo();burst(W/2,H*.5,60,'conf');say(W/2,H*.5,'¡MODO TURBO ×'+turboMul()+'!',1,'#ffc93c');Room?.cheer(3)}}
 $('hint').hidden=true;
}
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=stage.getBoundingClientRect();DOWN.set(e.pointerId,{x:e.clientX,y0:Room?.yaw||0});try{stage.setPointerCapture(e.pointerId)}catch(_){}tap(e.clientX-r.left,e.clientY-r.top)});
stage.addEventListener('pointermove',e=>{const d=DOWN.get(e.pointerId);if(d&&Math.abs(e.clientX-d.x)>14)Room?.turn(d.y0+(d.x-e.clientX)*.005)});
for(const k of['pointerup','pointercancel'])stage.addEventListener(k,e=>DOWN.delete(e.pointerId));
stage.addEventListener('keydown',e=>{if(e.target===stage&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();tap(W/2,H*.55)}});
document.addEventListener('contextmenu',e=>e.preventDefault());
// ---------- paquetes ----------
let packIn=35,packT=0;
function openPack(x,y){Room.takePack();packIn=65+Math.random()*60;S.packs++;sfx.open();buzz(20);burst(x,y,45,'conf');burst(x,y,14,'coin');const r=Math.random();
 if(S.packs===1||r<.5||cps()<1){const v=Math.max(cps()*75,tapVal()*50,60);earn(v);say(x,y-20,'+'+fmt(v),1,'#ffc93c')}
 else if(r<.8){boosts.rush=25;say(W/2,y-20,'Hora pico: automático ×5',1,'#ffc93c')}else{boosts.tap=12;say(W/2,y-20,'Dedos de fuego: toques ×10',1,'#ffc93c')}save()}
// ---------- tienda ----------
const TABS=[['gear','Setup'],['gen','Ingresos'],['dec','Cuarto'],['move','Mudanza']];let tab='gear';
const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
TABS.forEach(([id,n])=>{const b=el('button','',n+'<em hidden></em>');b.setAttribute('role','tab');b.onclick=()=>{audio();if(tab!==id){tab=id;$('list').scrollTop=0;list()}};b.id='t-'+id;$('tabs').append(b)});
let rows=[],tq=[];
const setThumb=(img,id,t)=>{const k=id+(t??'');if(img.dataset.k===k)return;img.dataset.k=k;tq.push([img,k,id,t])};
function row(o){const r=el('div','row','<img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><div><h3></h3><p></p><div class="x"></div></div><button class="cap buy"></button>');const [img,mid,btn]=r.children;let hold,rep;
 const stop=()=>{clearTimeout(hold);clearInterval(rep)};btn.addEventListener('pointerdown',()=>{stop();if(o.hold)hold=setTimeout(()=>{rep=setInterval(()=>o.buy(r)||stop(),110)},420)});for(const k of['pointerup','pointercancel','pointerleave'])btn.addEventListener(k,stop);
 btn.onclick=()=>{audio();o.buy(r)};$('list').append(r);const it={r,img,h:mid.children[0],p:mid.children[1],x:mid.children[2],b:btn,o,c:{}};rows.push(it);return it}
const put1=(it,k,node,html)=>{if(it.c[k]!==html){it.c[k]=html;node.innerHTML=html}};
function list(){const L=$('list');L.textContent='';rows=[];tq=[];
 TABS.forEach(([id])=>$('t-'+id).setAttribute('aria-selected',id===tab));
 if(tab==='gear')GEAR.forEach(g=>row({buy:()=>buyGear(g),up(it){const t=S.gear[g.id],mx=t>=5,k=gearCost(g);setThumb(it.img,g.id,mx?5:t+1);put1(it,'h',it.h,mx?g.names[5]:g.names[t+1]);put1(it,'p',it.p,mx?`<b>${g.fx(5)}</b>`:`${g.n}: <b>${g.fx(t+1)}</b>`);put1(it,'x',it.x,`<div class="pips">${[1,2,3,4,5].map(i=>`<i class="${i<=t?'f':''}"></i>`).join('')}</div>`);btn(it,mx?'Al máximo':COIN+fmt(k),mx?'done':S.coins>=k?'can':'')}}));
 if(tab==='gen'){const q=el('div','q');[1,10,0].forEach(n=>{const b=el('button','cap',n?'×'+n:'Máximo');b.setAttribute('aria-pressed',S.q===n);b.onclick=()=>{S.q=n;[...q.children].forEach((e,i)=>e.setAttribute('aria-pressed',[1,10,0][i]===n));refresh()};q.append(b)});L.append(q);
  GEN.forEach((g,i)=>row({hold:1,buy:()=>buyGen(g),up(it){const n=S.gen[g.id],seen=i===0||n||S.gen[GEN[i-1].id]||S.life>g.c*.5;it.r.hidden=!(i<2||n||S.gen[GEN[i-1].id]||S.gen[GEN[Math.max(0,i-2)].id]||S.life>g.c*.1);it.r.classList.toggle('lock',!seen);setThumb(it.img,g.id);put1(it,'h',it.h,seen?g.n+(n?` <span style="color:var(--corals)">${n}</span>`:''):'Próximamente');
   put1(it,'p',it.p,n?`<b>${fmt(genOne(g)*n)}/s</b>, cada uno ${fmt(genOne(g))}/s`:seen?`${g.d}. <b>+${fmt(genOne(g))}/s</b>`:'Consigue el ingreso anterior');const nx=MILE.find(m=>m>n),pv=MILE.filter(m=>m<=n).pop()||0;put1(it,'x',it.x,n&&nx?`<div class="pr" title="Al llegar a ${nx} se duplica"><i style="width:${(n-pv)/(nx-pv)*100}%"></i></div><p>A los ${nx} rinde el doble</p>`:'');
   const k=S.q||Math.max(1,genMax(g)),c=genCost(g,k);btn(it,`<small>+${k}</small>${COIN}${fmt(c)}`,S.coins>=c&&seen?'can':'')}}))}
 if(tab==='dec')DEC.forEach((d,i)=>row({buy:()=>buyDec(d),up(it){const o=S.dec[d.id];it.r.hidden=!(o||i<3||S.dec[DEC[i-1].id]||S.dec[DEC[i-2].id]||S.life>d.c*.2);setThumb(it.img,d.id);put1(it,'h',it.h,d.n);put1(it,'p',it.p,`<b>Todo +${Math.round(d.b*100)}%</b>. Se muda contigo`);btn(it,o?'Puesto':COIN+fmt(d.c),o?'done':S.coins>=d.c?'can':'')}}));
 if(tab==='move'){const c=el('div','card');L.append(c);const nx=ROOMS[S.moves+1];c.innerHTML=`<h3>${nx?nx.n:'Remodelar la estación'}</h3><p>Al mudarte empiezas de nuevo con monedas, setup e ingresos, pero conservas la decoración y ganas <b>fama</b>. Cada punto de fama suma 5% a todo, para siempre. En el lugar nuevo los precios son ${PRICE} veces más altos.</p><div class="nums"><div>Fama que tienes<b id="f1"></b></div><div>Ganas si te mudas<b id="f2"></b></div></div><button class="cap big" id="mv"></button><p id="f3" style="margin:12px 0 0;font-size:14px"></p>`;$('mv').onclick=askMove}
 refresh();
}
function btn(it,h,cl){put1(it,'b',it.b,h);if(it.c.cl!==cl){it.c.cl=cl;it.b.className='cap buy '+cl}}
function refresh(){rows.forEach(r=>r.o.up(r));
 $('t-gear').lastChild.hidden=!GEAR.some(g=>S.gear[g.id]<5&&S.coins>=gearCost(g));$('t-gen').lastChild.hidden=!GEN.some((g,i)=>S.coins>=genCost(g,1)&&!S.gen[g.id]&&(i===0||S.gen[GEN[i-1].id]));$('t-dec').lastChild.hidden=!DEC.some(d=>!S.dec[d.id]&&S.coins>=d.c);$('t-move').lastChild.hidden=fameGain()<needFame();
 if(tab==='move'&&$('mv')){const g=fameGain(),n=needFame();$('f1').textContent=fmt(S.fame);$('f2').textContent='+'+fmt(g);$('mv').disabled=g<n;$('mv').textContent=g<n?`Necesitas ganar ${n} de fama`:'Mudarme';const u=FAME0*((g+1)/10)**2.5;$('f3').textContent=`Siguiente punto de fama cuando llegues a ${fmt(u)} monedas ganadas aquí (llevas ${fmt(S.run)}).`}
 const m=mission(),v=Math.min(m.n,m.v()),ok=v>=m.n,e=$('mis');e.className=ok?'ok':'';e.children[0].textContent=ok?'Misión lista: toca para cobrar':m.t;e.children[1].innerHTML=ok?COIN+'+'+fmt(misPay()):`${fmt(v)}/${fmt(m.n)}`;e.children[2].style.width=v/m.n*100+'%';
 $('rank').textContent=RANKS[setRank()];
}
$('mis').onclick=()=>{audio();const m=mission();if(m.v()<m.n)return sfx.no();const p=misPay();earn(p);S.mis++;ARC.hitos(S.mis);sfx.open();burst(W/2,H-20,30,'coin');say(W/2,H-40,'+'+fmt(p),1,'#ffc93c');refresh();save()};
function showOff(id,name){sfx.up();buzz(18);Room?.place(id,true);Room?.cheer(1.6);const o=Room?.slot(id),p=o&&!['light','xmas'].includes(id)?Room.proj(o,.6):{x:W/2,y:H*.45};if(p){burst(p.x,p.y,34,'conf');say(p.x,p.y-24,name,1,'#ffc93c')}}
function buyGear(g){const k=gearCost(g);if(S.gear[g.id]>=5)return;if(S.coins<k){sfx.no();return}const r0=setRank();S.coins-=k;S.gear[g.id]++;showOff(g.id,g.names[S.gear[g.id]]);const r=setRank();if(r>r0)setTimeout(()=>{sfx.big();burst(W/2,H*.4,110,'conf');modal(`<h2>${RANKS[r]}</h2><p>Completaste todas las piezas de nivel ${r}. Premio permanente en este cuarto:</p><div class="amt">Todo ×1.25</div>`,[['¡Qué nivel!',()=>{}]])},700);refresh();save()}
function buyGen(g){const k=S.q||Math.max(1,genMax(g)),c=genCost(g,k);if(S.coins<c){sfx.no();return false}const a=S.gen[g.id],m0=mile(a);S.coins-=c;S.gen[g.id]+=k;if(!a)showOff(g.id,g.n);else if(mile(a+k)>m0){sfx.up();const p=Room?.proj(Room.slot(g.id),.5)||{x:W/2,y:H/2};burst(p.x,p.y,40,'conf');say(p.x,p.y-20,'¡'+g.n+' ×2!',1,'#ffc93c')}else sfx.buy();refresh();save();return true}
function buyDec(d){if(S.dec[d.id])return;if(S.coins<d.c){sfx.no();return}S.coins-=d.c;S.dec[d.id]=1;showOff(d.id,d.n);refresh();save()}
// ---------- ventanas ----------
let mq=[];
function modal(h,bs){mq.push([h,bs]);if($('modal').hidden)next()}
function next(){const m=mq.shift();$('modal').hidden=!m;if(!m)return;const x=$('box');x.innerHTML=m[0];x.style.animation='none';void x.offsetWidth;x.style.animation='';m[1].forEach(([t,f,sec])=>{const b=el('button','cap'+(sec?'':' big'),t);b.onclick=()=>{audio();if(f()!==false)next()};x.append(b)});x.querySelector('button').focus({preventScroll:true})}
function askMove(){const g=fameGain(),nx=ROOMS[S.moves+1];if(g<needFame())return;modal(`<h2>¿Nos mudamos?</h2><p>${nx?`Destino: <b>${nx.n}</b>. `:''}Dejas las monedas, el setup y los ingresos. Te llevas la decoración y ganas fama. Allá todo cuesta ${PRICE} veces más.</p><div class="amt">+${fmt(g)} fama</div>`,[['Mudarme',()=>{S.fame+=g;S.moves++;S.coins=0;S.run=0;const f=fresh();S.gear=f.gear;S.gen=f.gen;boosts.turbo=boosts.rush=boosts.tap=flow=0;Room?.buildAll();Room?.intro();tab='gear';$('list').scrollTop=0;list();sfx.big();burst(W/2,H*.4,120,'conf');say(W/2,H*.45,'¡Casa nueva!',1,'#ffc93c');save(1)}],['Todavía no',()=>{},1]])}
const ropa=()=>ROPA.find(r=>r[0]===(S.ropa||'')&&suya(r))||ROPA[0];
$('gear').onclick=()=>{audio();const t=()=>[S.snd?'Sonidos: sí':'Sonidos: no',S.mus?'Música: sí':'Música: no'];modal(`<h2>Ajustes</h2><p>${fmt(S.taps)} toques, ${fmt(S.life)} monedas en total, ${fmt(S.fame)} de fama.</p>`,[[t()[0],()=>{S.snd^=1;vol();$('box').querySelectorAll('button')[0].textContent=t()[0];save();return false},1],[t()[1],()=>{S.mus^=1;vol();$('box').querySelectorAll('button')[1].textContent=t()[1];save();return false},1],['Sudadera: '+ropa()[1],()=>{const m=ROPA.filter(suya);S.ropa=m[(m.indexOf(ropa())+1)%m.length][0];Room?.vestir();$('box').querySelectorAll('button')[2].textContent='Sudadera: '+ropa()[1];save();return false},1],['Borrar mi partida',()=>{modal('<h2>¿Borrar todo?</h2><p>Se pierde el progreso y no se puede recuperar.</p>',[['No, seguir jugando',()=>{}],['Sí, borrar',()=>{const o=S;S=fresh();S.snd=o.snd;S.mus=o.mus;S.ropa=o.ropa;S.day=today();S.streak=1;Room?.buildAll();list();save(1)},1]])},1],['Volver al juego',()=>{}]])};
// ---------- guardado: en el celular y, si se puede, en la nube ----------
let doc=null,cloudAt=0,busy=false,dirty=false;
function save(now){S.ts=Date.now();dirty=true;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(now)cloud(true)}
async function cloud(force){if(!doc||busy||!dirty||(!force&&Date.now()-cloudAt<30000))return;busy=true;dirty=false;cloudAt=Date.now();try{await doc.set(JSON.parse(JSON.stringify(S)))}catch(e){dirty=true}busy=false}
async function link(){try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc(`data/users/${id}/partida`),sn=await d.get();
 const o=sn.exists?clean(JSON.parse(JSON.stringify(sn.data()))):null;
 if(o&&(started?o.epoch>S.epoch||o.epoch===S.epoch&&o.life>S.life||S.life<5000&&o.life>S.life:0)){S=o;Room?.buildAll();list();vol();back()}
 if(!sn.exists&&sn.metadata?.fromCache)return;doc=d;dirty=true;cloud(true)}catch(e){}}
// ---------- volver al juego ----------
const today=()=>{const d=new Date;return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
function yest(){const d=new Date;d.setDate(d.getDate()-1);return[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')}
const dur=s=>s<3600?Math.round(s/60)+' min':(s/3600).toFixed(s%3600<360?0:1)+' h';
function back(){
 const sec=Math.max(0,(Date.now()-S.ts)/1000),cap=OFFH[S.gear.chair]*3600,u=Math.min(sec,cap),v=u*cps()*.5;S.ts=Date.now();
 if(v>0&&sec>120){modal(`<h2>Tu setup siguió trabajando</h2><p>Estuviste fuera ${dur(sec)}${sec>cap?` y tu silla aguanta ${OFFH[S.gear.chair]} h. Mejórala para ganar más tiempo`:''}.</p><div class="amt">+${fmt(v)}</div>`,[['Cobrar',()=>{earn(v);sfx.open();burst(W/2,H*.5,70,'coin');refresh();save()}]])}else if(v>0)earn(v);
 const d=today();if(S.day!==d){if(!S.day&&S.life<100){S.day=d;S.streak=1}else{S.streak=S.day===yest()?S.streak+1:1;S.day=d;const i=(S.streak-1)%7,g=Math.max(200*(i+1),cps()*60*[5,8,12,16,20,30,60][i]);modal(`<h2>Regalo del día</h2><p>Llevas ${S.streak} ${S.streak>1?'días seguidos':'día'}. El séptimo es el más grande.</p><div class="days">${[0,1,2,3,4,5,6].map(k=>`<i class="${k<i?'f':k===i?'n':''}">${k+1}</i>`).join('')}</div><div class="amt">+${fmt(g)}</div>`,[['Abrir regalo',()=>{earn(g);sfx.open();burst(W/2,H*.5,80,'conf');refresh();save()}]])}}
 save()}
// ---------- ciclo ----------
let started=false,shown=0,uiT=0,svT=0,lastF=0,clock=0;
function step(dt){ // avanza la economía
 earn(cps()*(boosts.rush>0?5:1)*dt);S.secs+=dt;if(boosts.turbo>0){boosts.turbo-=dt;flow=Math.max(0,boosts.turbo/turboLen());if(boosts.turbo<=0)flow=0}else if(performance.now()-lastTap>1500)flow=Math.max(0,flow-dt*.05);boosts.rush-=dt;boosts.tap-=dt}
function loop(now){requestAnimationFrame(loop);let dt=(now-lastF)/1000;
 const idle=now-lastTap>4000&&!parts.length&&boosts.turbo<=0;if(dt<(idle?.031:.0155))return;lastF=now;if(dt>5){S.ts=Date.now()-dt*1000;back();dt=0}clock+=Math.min(dt,.1);step(dt);const vis=Math.min(dt,.05);
 if(Room){if(Room.pack){packT-=dt;if(packT<=0){Room.takePack();packIn=40}}else if(S.taps>20&&(packIn-=dt)<=0){Room.dropPack();packT=16;sfx.pack()}Room.frame(clock,vis,boosts.turbo>0)}
 drawFx(vis);shown+=(S.coins-shown)*Math.min(1,dt*12);if(Math.abs(S.coins-shown)<1)shown=S.coins;$('coins').textContent=fmt(shown);
 const tb=$('turbo');tb.children[0].style.transform=`scaleX(${flow})`;
 if((uiT+=dt)>.18){uiT=0;refresh();$('cps').textContent='+'+fmt(cps()*(boosts.rush>0?5:1))+'/s';tb.className=boosts.turbo>0?'on':'';tb.children[1].textContent=boosts.turbo>0?`¡Turbo ×${turboMul()}! ${Math.ceil(boosts.turbo)} s`:flow>.5?'¡Ya casi!':'Toca rápido para el modo turbo';
  $('boost').textContent=boosts.rush>0?`Hora pico ×5: ${Math.ceil(boosts.rush)} s`:boosts.tap>0?`Toques ×10: ${Math.ceil(boosts.tap)} s`:'';music()}
 if((svT+=dt)>5){svT=0;save();cloud()}
 const q=tq.shift();if(q&&Room&&q[0].dataset.k===q[1])q[0].src=Room.thumb(q[2],q[3])||q[0].src;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){save(1);AC?.suspend?.()}else{if(AC)AC.resume().catch(()=>{});if(started&&Date.now()-S.ts>5000)back();lastF=performance.now()}});
addEventListener('pagehide',()=>save(1));
new ResizeObserver(size).observe(stage);
{let o=null;try{o=clean(JSON.parse(localStorage.getItem(KEY)))}catch(e){}if(o)S=o;
size();Room?.buildAll();if(!Room)stage.append(el('p','','<span style="position:absolute;inset:40% 24px auto;text-align:center;font-weight:700">Este navegador no puede mostrar el cuarto en 3D, pero puedes jugar igual: toca aquí.</span>'));
list();back();ARC.jugando(true);$('irme').hidden=!ARC.dentro;$('irme').onclick=()=>ARC.salir();ARC.hitos(S.mis);
if(ARC.usar()){const v=Math.max(cps()*1800,300*rent());earn(v);save();modal(`<h2>Café doble</h2><p>Tu setup hizo media hora de trabajo en un sorbo.</p><div class="amt">+${fmt(v)}</div>`,[['¡A darle!',()=>{sfx.open();burst(W/2,H*.5,60,'coin')}]])}
started=true;shown=S.coins;$('hint').hidden=S.taps>5;lastF=performance.now();requestAnimationFrame(loop);link()}
