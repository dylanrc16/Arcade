/* Une cada juego con el arcade. Se carga dentro del juego, antes que su código.
   Si el juego se abre solo, sin arcade alrededor, todo responde "no" y el juego sigue igual. */
const ARC = (() => {
  let A = null;
  try { A = parent !== window && parent.ARCADE || null; } catch (e) {}
  const $b = document.createElement('button');
  $b.type = 'button'; $b.id = 'arc-salir'; $b.setAttribute('aria-label', 'Volver al arcade');
  $b.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 2h12a1 1 0 0 1 1 1v7l2 5v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6l2-5V3a1 1 0 0 1 1-1z" fill="#ffc21a"/><path d="M7.500 4.500h9V10h-9z" fill="#1f1430"/><path d="M5.500 14.500h13" stroke="#1f1430" stroke-width="1.800" stroke-linecap="round"/><circle cx="9" cy="18" r="1.300" fill="#1f1430"/><circle cx="15" cy="18" r="1.300" fill="#d92d2a"/></svg>Salir';
  $b.style.cssText = 'position:fixed;top:10px;left:10px;z-index:60;display:flex;align-items:center;gap:6px;width:auto;min-height:44px;height:44px;margin:0;padding:0 14px 0 9px;border:0;border-radius:12px;background:#1f1430;color:#fff;box-shadow:none;font:700 15px/1 system-ui,sans-serif;cursor:pointer;pointer-events:auto;text-shadow:none';
  $b.onclick = e => { e.stopPropagation(); A.salir(); };
  addEventListener('DOMContentLoaded', () => { if (A) document.body.append($b); });
  return {
    tiene: id => !!A && A.tiene(JUEGO, id),
    usar: () => !!A && A.usar(JUEGO),
    fin(puntos) { this.jugando(false); if (A) A.fin(JUEGO, puntos); },
    // para juegos sin final: n es cuántas metas lleva; el arcade paga cada una una sola vez
    hitos(n) { if (A) A.hitos(JUEGO, n); },
    dentro: !!A,
    salir: () => { if (A) A.salir(); },
    jugando(si) { $b.style.display = si ? 'none' : 'flex'; },
    fotos: () => A ? A.fotos() : Promise.resolve(null)
  };
})();
