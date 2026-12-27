/* Fichas de los juegos. Un juego nuevo = una ficha nueva aquí, su copia en juegos/ y su portada en img/.
   clave    dónde guarda el juego su progreso en el navegador
   monedas  cuántas monedas da una partida según sus puntos (el tope evita que un juego regale de más)
   mayor    datos que solo suben: al juntar dos aparatos gana el más alto
   une      listas que se suman sin repetir
   entero   para juegos cuya partida no se puede mezclar: dice si la de la cuenta (c) le gana a la de aquí (s)
   hito     para juegos sin final, en vez de monedas: [monedas por meta, cuántas metas pagan, nombre]
   marca    qué se lee en el menú, si no es el récord
   menor    datos donde gana el más bajo (tiempos)
   cuenta   dato que el juego usa para abrir premios: [campo, nombre]
   ventaja  se compra varias veces y se gasta sola al empezar una partida
   premios  [id en el juego, nombre, imagen, cuánto pide el juego, precio, campo donde se pone, valor] */
const colones = n => '₡' + String(Math.round(n || 0)).replace(/\B(?=(\d{3})+$)/g, ' ');
// versión corta para las columnas de Récords
const colonesCorto = n => (n = n || 0) >= 1e6 ? '₡' + (n / 1e6).toFixed(1) + '\u00a0M' : n >= 1e4 ? '₡' + Math.floor(n / 1e3) + '\u00a0mil' : colones(n);
const JUEGOS = [
  {
    id: 'ladron-de-comida', nombre: 'Ladrón de comida', color: '#1d7f8c', clave: 'ladron-comida-v1',
    pista: 'Mantené para comer, soltá antes de que volteen.',
    monedas: p => Math.min(60, 4 + p / 350),
    mayor: ['best', 'plates', 'games'], cuenta: ['plates', 'platos'],
    datos: s => [['Récord', s.best], ['Platos', s.plates], ['Partidas', s.games]],
    ventaja: { nombre: 'Hueso de la suerte', que: 'Una oportunidad más antes de que te saquen.', precio: 25 },
    premios: [
      ['cosmico', 'Pelaje cósmico', 11, 1 / 0, 250, 'coat', 'cosmico'],
      ['navidad', 'Navideño', 1, 3, 30, 'cos', 'navidad'], ['gamer', 'Gamer', 2, 10, 50, 'cos', 'gamer'],
      ['biker', 'Biker', 3, 20, 80, 'cos', 'biker'], ['dev', 'Dev', 4, 35, 120, 'cos', 'dev'],
      ['anime', 'Anime', 5, 55, 160, 'cos', 'anime'], ['heroe', 'Héroe', 6, 80, 220, 'cos', 'heroe']]
  },
  {
    id: 'biker-tico', nombre: 'Biker tico', color: '#0b6b4b', clave: 'biker-tico',
    pista: 'Tocá para saltar, mantené para dar mortales.',
    monedas: p => Math.min(60, 4 + p / 150),
    mayor: ['best', 'far', 'cafes', 'mission', 'runs'], cuenta: ['cafes', 'cafés'],
    datos: s => [['Récord', s.best], ['Más lejos', (s.far || 0) + ' m'], ['Cafés', s.cafes]],
    ventaja: { nombre: 'Perezoso de copiloto', que: 'Arrancás con él y te salva un choque. No vale en el reto diario.', precio: 25 },
    premios: [
      ['moto4', 'La Maquinita', 4, 1 / 0, 250, 'bike', 4],
      ['moto1', 'La Pulpera', 1, 60, 60, 'bike', 1], ['moto2', 'La Barrialera', 2, 180, 130, 'bike', 2],
      ['moto3', 'La Carreta', 3, 400, 220, 'bike', 3]]
  },
  {
    id: 'fusion-tica', nombre: 'Fusión tica', color: '#d8492f', clave: 'fusion-tica-v1',
    pista: 'Juntá dos comidas iguales y sale una más grande.',
    monedas: p => Math.min(60, 5 + p / 900),
    mayor: ['best', 'fus', 'games', 'made'], cuenta: ['fus', 'fusiones'],
    datos: s => [['Récord', s.best], ['Fusiones', s.fus], ['Partidas', s.games]],
    ventaja: { nombre: 'Dos comodines', que: 'Empezás la partida con dos comodines de regalo.', precio: 30 },
    premios: [
      ['salon', 'Fondo Salón', 3, 1 / 0, 250, 'bg', 'salon'],
      ['navidad', 'Fondo Navidad', 1, 150, 60, 'bg', 'navidad'], ['playa', 'Fondo Playa', 2, 400, 140, 'bg', 'playa']]
  },
  {
    id: 'perezoso-heroe', nombre: 'Perezoso héroe', color: '#2b7d3f', clave: 'perezoso-heroe',
    pista: 'Mantené para colgarte, soltá cuando brille.',
    monedas: p => Math.min(60, 4 + p / 40),
    mayor: ['best', 'far', 'runs', 'res', 'mission'], cuenta: ['res', 'rescates'],
    datos: s => [['Récord', s.best], ['Más lejos', (s.far || 0) + ' m'], ['Rescates', s.res]],
    ventaja: { nombre: 'Amigo tití', que: 'Salís con un tití que te salva de una caída.', precio: 25 },
    premios: [
      ['capa6', 'Capa de campeón', 6, 1 / 0, 250, 'cape', 6],
      ['capa1', 'Quetzal', 1, 5, 30, 'cape', 1], ['capa2', 'Tricolor', 2, 12, 50, 'cape', 2],
      ['capa3', 'Noche tica', 3, 25, 90, 'cape', 3], ['capa4', 'Hoja de guarumo', 4, 45, 140, 'cape', 4],
      ['capa5', 'Oro precolombino', 5, 80, 220, 'cape', 5]]
  },
  {
    id: 'duelo-anime', nombre: 'Duelo anime', color: '#c8203a', clave: 'duelo-anime-v1',
    pista: 'Esperá la señal ¡YA! y tocá antes que el rival.',
    monedas: p => Math.min(60, 3 + p * 4),
    mayor: ['best', 'wins'], menor: ['ms'], cuenta: ['wins', 'victorias'],
    datos: s => [['Rivales', s.best], ['Reflejo', s.ms ? s.ms + ' ms' : '0 ms'], ['Victorias', s.wins]],
    ventaja: { nombre: 'Llama extra', que: 'Empezás el camino con una vida más.', precio: 25 },
    premios: [
      ['estilo6', 'Estilo Arcade', 6, 1 / 0, 250, 'style', 6],
      ['estilo1', 'Cerezo', 1, 5, 30, 'style', 1], ['estilo2', 'Tigre', 2, 12, 60, 'style', 2],
      ['estilo3', 'Noche', 3, 25, 100, 'style', 3], ['estilo4', 'Dragón', 4, 45, 150, 'style', 4],
      ['estilo5', 'Fantasma', 5, 70, 210, 'style', 5]]
  },
  {
    id: 'pulperia-a-mil', nombre: 'Pulpería a mil', color: '#0b7a78', clave: 'pulperia-a-mil-v1',
    pista: 'Deslizá cada producto hacia quien lo pidió.',
    monedas: p => p ? Math.min(60, 4 + p / 22000) : 1,
    mayor: ['best', 'games', 'learn'], une: ['up', 'seen'], cuenta: ['w', 'colones en la caja'],
    marca: s => s.best ? ['Récord', colones(s.best)] : null,
    datos: s => [['Récord', colonesCorto(s.best)], ['En la caja', colonesCorto(s.w)], ['Días', s.games]],
    ventaja: { nombre: 'Corazón de reserva', que: 'Abrís la pulpería con un corazón más.', precio: 25 },
    premios: [
      ['toldo', 'Pulpería neón', 7, 1 / 0, 250, 'toldo', 'arcade'],
      ['fan', 'Abanico', 1, 100000, 40, 'up'], ['radio', 'Radio con cumbia', 2, 250000, 60, 'up'],
      ['cat', 'Gato de la casa', 3, 500000, 100, 'up'], ['luz', 'Luces de Navidad', 4, 900000, 140, 'up'],
      ['heart', 'Buena fama', 5, 1500000, 180, 'up'], ['sign', 'Rótulo dorado', 6, 2500000, 220, 'up']]
  },
  {
    id: 'setup-gamer', nombre: 'Setup gamer', color: '#3b4bb8', clave: 'setup-gamer-v1',
    pista: 'Tocá el cuarto y mejorá tu setup.',
    hito: [4, 45, 'misión'],
    mayor: [], cuenta: ['mis', 'misiones'],
    entero: (s, c) => !s.gear || !(s.life >= 5000 && c.life >= 5000) || c.epoch === s.epoch ? (c.life || 0) > (s.life || 0) : c.epoch > s.epoch,
    marca: s => s.mis ? ['Misiones', s.mis] : null,
    datos: s => [['Misiones', s.mis], ['Mudanzas', s.moves], ['Fama', s.fame]],
    ventaja: { nombre: 'Café doble', que: 'Al abrirlo cobrás media hora de trabajo de tu setup.', precio: 25, cuando: 'se usa la próxima vez que lo abrás' },
    premios: [
      ['arcade', 'Sudadera Arcade', 5, 1 / 0, 250, 'ropa', 'arcade'],
      ['navidad', 'Sudadera navideña', 1, 8, 40, 'ropa', 'navidad'], ['biker', 'Sudadera biker', 2, 15, 70, 'ropa', 'biker'],
      ['volcan', 'Sudadera volcán', 3, 24, 110, 'ropa', 'volcan'], ['anime', 'Sudadera anime', 4, 34, 160, 'ropa', 'anime']]
  }
];
