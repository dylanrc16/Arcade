// Datos y economía del juego. Para ajustar el ritmo, se cambian los números de aquí.
const GEAR = [ // piezas del setup: 6 niveles visibles (0 a 5). costo = base * crec^(nivel-1)
 {id:'mouse', n:'Mouse', base:50, g:55, fx:t=>`Golpe crítico: ${4*t}%`, names:['Mouse de bolita','Mouse óptico','Mouse gamer','Mouse ultraliviano','Mouse inalámbrico RGB','Mouse que levita']},
 {id:'kb', n:'Teclado', base:120, g:58, fx:t=>`Toques ×${2**t}`, names:['Teclado amarillento','Teclado nuevo','Teclado mecánico','Mecánico RGB','Teclado artesanal','Teclado de luz']},
 {id:'chair', n:'Silla', base:900, g:60, fx:t=>`Gana ${OFFH[t]} h sin abrir el juego`, names:['Silla plástica','Silla de oficina','Silla ergonómica','Silla gamer','Silla gamer pro','Trono']},
 {id:'mon', n:'Monitor', base:2500, g:62, fx:t=>`Cada toque da ${t}% de lo automático`, names:['Monitor de tubo','Pantalla plana usada','Pantalla de 24"','Dos pantallas','Ultraancho curvo','Muro de pantallas']},
 {id:'aud', n:'Audio', base:7000, g:64, fx:t=>`Turbo ×${2+t} por ${10+2*t} s`, names:['Audífonos con tape','Parlantitos','Audífonos con luz','Parlantes de estudio','Parlantes y subwoofer','Sonido envolvente']},
 {id:'desk', n:'Escritorio', base:20000, g:66, fx:t=>`Automático ×${fmt(1.4**t)}`, names:['Mesa coja','Escritorio usado','Escritorio de madera','Escritorio grande','Escritorio elevable','Escritorio flotante']},
 {id:'light', n:'Luces', base:60000, g:68, fx:t=>`Todo ×${fmt(1.3**t)}`, names:['Bombillo pelón','Lámpara de pie','Tira LED','Paneles hexagonales','RGB sincronizado','Noche de neón']},
 {id:'pc', n:'Compu', base:150000, g:70, fx:t=>`Todo ×${fmt(1.6**t)}`, names:['Compu heredada','Compu de oficina','Torre armada en casa','Torre con vidrio','Torre con enfriamiento líquido','Estación cuántica']},
];
const OFFH=[2,3,4,6,8,12];
const GEN = [ // ingresos automáticos: costo sube 17% por unidad
 {id:'bot', n:'Bot de clics', c:15, v:0.2, d:'Un robotito que toca por ti'},
 {id:'free', n:'Trabajitos freelance', c:180, v:1.6, d:'Páginas para conocidos'},
 {id:'cam', n:'Canal de gameplays', c:2400, v:12, d:'Un video nuevo por día'},
 {id:'live', n:'Stream en vivo', c:36000, v:85, d:'El chat no duerme'},
 {id:'app', n:'App propia', c:600000, v:620, d:'Cinco estrellas y un bug'},
 {id:'rack', n:'Servidor casero', c:11000000, v:4600, d:'Calienta el cuarto gratis'},
 {id:'arc', n:'Juego indie', c:220000000, v:36000, d:'Hecho en fines de semana'},
 {id:'cup', n:'Equipo de esports', c:4800000000, v:300000.0, d:'Entrenan en tu sala'},
 {id:'ai', n:'IA que programa', c:120000000000, v:2800000.0, d:'Escribe código mientras duermes'},
];
const DEC = [ // decoración: se compra una vez y se conserva al mudarse
 {id:'rug', n:'Alfombra', c:800, b:.1}, {id:'plant', n:'Planta de interior', c:8000, b:.1},
 {id:'post', n:'Póster de anime', c:60000, b:.15}, {id:'dog', n:'Perrito', c:400000, b:.25},
 {id:'shelf', n:'Estante de mangas', c:3000000, b:.15}, {id:'fridge', n:'Mini refri con frescos', c:25000000, b:.15},
 {id:'neon', n:'Letrero de neón', c:200000000, b:.2}, {id:'katana', n:'Katana de pared', c:1500000000, b:.2},
 {id:'xmas', n:'Luces de Navidad', c:12000000000, b:.25}, {id:'mecha', n:'Robot de colección', c:100000000000, b:.25},
 {id:'moto', n:'Moto en la sala', c:1500000000000, b:.4}, {id:'drone', n:'Dron mascota', c:30000000000000, b:.5},
];
const RANKS=['Cuarto de novato','Setup decente','Setup gamer','Setup pro','Setup épico','Setup legendario'];
const ROOMS=[
 {n:'Tu cuarto de siempre', wall:'#7fb8a4', wall2:'#93c7b4', floor:'#c98d5b', plank:'#b57b4c', view:'volcan'},
 {n:'Apartamento en la ciudad', wall:'#e0785f', wall2:'#ec8b71', floor:'#8a6a55', plank:'#7b5d4a', view:'ciudad'},
 {n:'Casa en la playa', wall:'#4fa3c7', wall2:'#63b3d4', floor:'#e6c996', plank:'#d6b780', view:'playa'},
 {n:'Estación espacial', wall:'#aeb6c6', wall2:'#c2c9d6', floor:'#596175', plank:'#4c5366', view:'espacio'},
];
const MILE=[10,25,50,100,200,300,400,500]; // cada meta duplica ese ingreso
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No'];
function fmt(n){
 if(n<1000)return n<10&&n%1>.04?n.toFixed(1):String(Math.floor(n+.0001));
 let e=Math.floor(Math.log10(n)/3+1e-9);if(e>=SUF.length)return n.toExponential(1).replace('+','');
 let v=n/1000**e;return (v<10?(Math.floor(v*100)/100).toFixed(2):v<100?(Math.floor(v*10)/10).toFixed(1):Math.floor(v))+SUF[e];
}
// sudaderas: [id, nombre, cuerpo, bolsa y gorro, misiones que pide]
const ROPA=[['','Girasol','#ffc93c','#e0a51c',0],['navidad','Navideña','#c4262e','#1f8a4c',8],['biker','Biker','#2b2e36','#ff6250',15],['volcan','Volcán','#ff7a2e','#8a2415',24],['anime','Anime','#ff8fc0','#5b3fd0',34],['arcade','Arcade','#7a35d8','#29e0d0',1/0]];
const suya=r=>S.mis>=r[4]||ARC.tiene(r[0]);
const KEY='setup-gamer-v1';
const fresh=()=>({v:1,epoch:Date.now(),ts:Date.now(),coins:0,run:0,life:0,fame:0,moves:0,gear:Object.fromEntries(GEAR.map(g=>[g.id,0])),gen:Object.fromEntries(GEN.map(g=>[g.id,0])),dec:{},mis:0,taps:0,turbos:0,packs:0,crits:0,day:'',streak:0,snd:1,mus:1,q:1,secs:0});
let S=fresh();
function clean(o){const f=fresh();if(!o||typeof o!=='object')return null;const s={...f,...o,gear:{...f.gear,...o.gear},gen:{...f.gen,...o.gen},dec:{...o.dec}};for(const k of['coins','run','life','fame','moves','mis','taps','ts','epoch'])if(!Number.isFinite(s[k])||s[k]<0)s[k]=f[k];s.ts=Math.min(s.ts,Date.now());return s}
// fórmulas
const boosts={turbo:0,rush:0,tap:0};
const setRank=()=>Math.min(...GEAR.map(g=>S.gear[g.id]));
const decMul=()=>DEC.reduce((a,d)=>a+(S.dec[d.id]?d.b:0),1);
const allMul=()=>1.6**S.gear.pc*1.3**S.gear.light*decMul()*1.25**setRank()*(1+S.fame*.05);
const mile=n=>MILE.filter(m=>n>=m).length;
const genOne=g=>g.v*2**mile(S.gen[g.id])*1.4**S.gear.desk*allMul();
const cps=()=>GEN.reduce((a,g)=>a+(S.gen[g.id]?S.gen[g.id]*genOne(g):0),0);
const tapVal=()=>2**S.gear.kb*allMul()+cps()*.01*S.gear.mon;
const turboMul=()=>2+S.gear.aud, turboLen=()=>10+2*S.gear.aud;
const PRICE=3,rent=()=>PRICE**S.moves; // cada mudanza sube los precios
const gearCost=g=>rent()*g.base*g.g**S.gear[g.id];
const genCost=(g,k)=>rent()*g.c*1.17**S.gen[g.id]*(1.17**k-1)/.17;
const genMax=g=>Math.max(0,Math.floor(Math.log(S.coins*.17/(rent()*g.c*1.17**S.gen[g.id])+1)/Math.log(1.17)));
const fameGain=()=>Math.floor(10*(S.run/FAME0)**.4);
const FAME0=1e11, needFame=()=>10*5**S.moves;
const earn=x=>{S.coins+=x;S.run+=x;S.life+=x};
// misiones
const gl=(i,k)=>({t:k<2?`Mejora: ${GEAR[i].names[k]}`:`Consigue: ${GEAR[i].names[k]}`,n:k,v:()=>S.gear[GEAR[i].id]});
const gn=(i,k)=>({t:k===1?`Empieza: ${GEN[i].n}`:`${GEN[i].n}: llega a ${k}`,n:k,v:()=>S.gen[GEN[i].id]});
const dc=k=>({t:`Decora el cuarto: ${k} ${k>1?'cosas':'cosa'}`,n:k,v:()=>Object.keys(S.dec).length});
const rk=k=>({t:`Completa el "${RANKS[k]}"`,n:GEAR.length,v:()=>GEAR.filter(g=>S.gear[g.id]>=k).length});
const MIS=[{t:'Toca el cuarto 15 veces',n:15,v:()=>S.taps},gn(0,1),gl(0,1),gn(0,5),gl(1,1),{t:'Llena la barra y activa el turbo',n:1,v:()=>S.turbos},gn(1,1),gn(0,10),{t:'Atrapa un paquete sorpresa',n:1,v:()=>S.packs},gl(2,1),dc(1),gn(1,10),gl(3,1),gn(2,1),gl(4,1),dc(2),gl(5,1),gn(2,10),gn(3,1),gl(6,1),gl(7,1),rk(1),dc(4),gn(3,10),gl(1,2),gn(4,1),{t:'Abre 10 paquetes',n:10,v:()=>S.packs},gn(2,25),rk(2),gn(5,1),dc(6),gn(4,25),gl(7,3),gn(6,1),rk(3),{t:'Múdate a un lugar nuevo',n:1,v:()=>S.moves},dc(8),gn(6,25),gn(7,1),rk(4),gn(8,1),dc(10),{t:'Múdate por segunda vez',n:2,v:()=>S.moves},rk(5),dc(12),{t:'Llega a la estación espacial',n:3,v:()=>S.moves}];
const mission=()=>MIS[S.mis]||(k=>({t:`Toca ${fmt(k)} veces en total`,n:k,v:()=>S.taps}))((S.mis-MIS.length+3)*2500);
const misPay=()=>Math.max(20*(S.mis+1),cps()*60,tapVal()*25);
