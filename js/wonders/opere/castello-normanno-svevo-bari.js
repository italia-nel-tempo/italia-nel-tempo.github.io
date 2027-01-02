// Castello normanno-svevo di Bari: la cinta aragonese bassa coi bastioni a lancia e il fossato erboso attorno al nucleo svevo con le tre torri quadrate.
import { GRASS, box, faces, line, plate, prism, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WALL = "#d5bc8c", CORE = "#cbb189", TOWER = "#c2a57a", TRIM = "#e6d5ae", TERRACE = "#b7a484", DARK = "#4a3a2a", STONE = "#d9cba8";
// contorni dalla mappa girati col lato verso la città davanti: la cinta, il nucleo e il cortile; le torri [x0, x1, z0, z1]
const OUTER = [[-64.1, 35.2], [-63, 11.3], [-56.4, -21.5], [-54.5, -32.2], [-52.9, -44.5], [-42.8, -47.2], [-44.1, -58.5], [-33.9, -57.8], [-31.9, -50.6], [-5, -57.7],
  [-7, -66.1], [17.2, -79.4], [20.9, -50.5], [10.9, -47.8], [30.3, 30.2], [32.2, 37.7], [46.3, 35.1], [65.6, 79.4], [21.9, 68.2], [21.2, 53.1], [-35.5, 53.3],
  [-35.5, 59.8], [-54.2, 68.5], [-56.3, 54.5], [-65.6, 55.2], [-65.6, 50]];
const KEEP = [[-54, 34], [-25.7, 30.5], [2.8, 29.4], [18.3, 30], [6.6, 24.6], [-9.2, -25], [1.8, -28.4], [-3.1, -44.1], [-18, -39.2], [-44.8, -32.3], [-53, -30], [-58, 0]];
const COURT = [[-43, 19.6], [-8.4, 17.2], [-17.7, -14.7], [-41.4, -11.6]];
const TOWERS = [[3, 19, 24, 40], [-17, 1, -45, -28], [-60, -47, 33, 46]];

// inviluppo convesso, per il prato del fossato
function hull(pts) {
  const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => list.reduce((h, q) => {
    while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (q[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (q[0] - h.at(-2)[0]) <= 0) h.pop();
    return [...h, q];
  }, []);
  return [...half(s).slice(0, -1), ...half(s.reverse()).slice(0, -1)];
}

export default work("castello-normanno-svevo-bari", { larghezza_m: 149, profondita_m: 177, altezza_m: 33, torri: 3, cinta_m: 11, fossato_m: 9 }, (p, fine, m) => {
  const H = m.altezza_m, C = m.cinta_m, g = m.fossato_m;
  const moat = hull(OUTER.flatMap(([x, z]) => [[x - g, z], [x + g, z], [x, z - g], [x, z + g]]));
  p.land(() => {
    plate(p, moat, 0.2, GRASS);
    moat.forEach((a, k) => {
      const f = line(a, moat[(k + 1) % moat.length]);
      wall(p, f, { y0: 0, y1: 1.6, color: STONE });
    });
  });
  // la cinta: muro con la scarpa al piede, il cordone di beccatelli e il parapetto
  const at = (k) => OUTER[(k + OUTER.length) % OUTER.length];
  OUTER.forEach((a, k) => {
    const b = at(k + 1);
    const front = line(a, b), out = front(front.span / 2, 0, 0.5);
    const g = contains(OUTER, out[0], out[2]) ? line(b, a) : front;
    p.quad(g(0, 0, 2), g(g.span, 0, 2), g(g.span, 4), g(0, 4), [shade(WALL, 0.72), shade(WALL, 0.72), shade(WALL, 0.93), shade(WALL, 0.93)]);
    wall(p, g, { y0: 4, y1: C - 3, color: WALL, low: shade(WALL, 0.92) });
    wall(p, g, { y0: C - 3, y1: C - 2, w: 0.6, color: TRIM });
    wall(p, g, { y0: C - 2, y1: C, w: 0.2, color: shade(WALL, 0.9) });
    p.quad(g(0, C, 0.2), g(g.span, C, 0.2), g(g.span, C, -2.5), g(0, C, -2.5), TRIM);
    wall(p, line([g(g.span, 0, -2.5)[0], g(g.span, 0, -2.5)[2]], [g(0, 0, -2.5)[0], g(0, 0, -2.5)[2]]), { y0: 6, y1: C, color: shade(WALL, 0.75) });
    if (fine) for (let u = 1.5; u < g.span - 1; u += 2.6) p.quad(g(u - 0.6, C - 4, 0.12), g(u + 0.6, C - 4, 0.12), g(u + 0.6, C - 3.1, 0.62), g(u - 0.6, C - 3.1, 0.62), DARK);
  });
  plate(p, OUTER, 6, TERRACE);
  // i puntoni: i due a lancia davanti e quelli dietro, più alti della cinta
  for (const pts of [[[21.9, 68.2], [65.6, 79.4], [46.3, 35.1], [32.2, 37.7], [21.2, 53.1]], [[-35.5, 59.8], [-54.2, 68.5], [-56.3, 54.5], [-50, 50], [-35.5, 53.3]],
    [[10.9, -47.8], [20.9, -50.5], [17.2, -79.4], [-7, -66.1], [-5, -57.7]]]) {
    const c = [0, 1].map(i => pts.reduce((s, q) => s + q[i], 0) / pts.length);
    prism(p, pts.map(q => [c[0] + (q[0] - c[0]) * 0.82, c[1] + (q[1] - c[1]) * 0.82]), 6, C + 3, { color: WALL, low: shade(WALL, 0.85), top: TERRACE });
  }
  // il nucleo svevo col cortile
  for (const ring of [KEEP, COURT]) ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], f = line(a, b), out = f(f.span / 2, 0, 0.5);
    const g = contains(ring, out[0], out[2]) !== (ring === COURT) ? line(b, a) : f;
    wall(p, g, { y0: 6, y1: 21, color: CORE, low: shade(CORE, 0.82) });
    wall(p, g, { y0: 20, y1: 21, w: 0.15, color: TRIM });
    if (ring === KEEP && fine) for (let u = 5; u < g.span - 3; u += 8) arched(p, g, u, 0.7, 15, 17, { seg: 3, color: DARK, w: 0.2 });
  });
  plate(p, KEEP, 20.6, TERRACE, COURT);
  plate(p, COURT, 6.2, shade(TERRACE, 1.1));
  // le tre torri quadrate a bugnato: la più alta davanti a destra
  TOWERS.slice(0, m.torri).forEach(([x0, x1, z0, z1], k) => {
    const top = k ? H - 6 : H;
    box(p, [x0, x1], [6, top], [z0, z1], TOWER, { low: shade(TOWER, 0.82), top: shade(TERRACE, 1.05) });
    for (const f of faces([x0, x1], [z0, z1])) {
      wall(p, f, { y0: top - 1.2, y1: top, w: 0.25, color: TRIM });
      arched(p, f, f.span / 2, 0.9, top - 10, top - 7.5, { seg: fine ? 4 : 2, color: DARK, w: 0.2 });
      if (fine) for (let y = 9; y < top - 2; y += 2.4) wall(p, f, { y0: y, y1: y + 0.25, w: 0.05, color: shade(TOWER, 0.85), low: shade(TOWER, 0.85) });
    }
  });
  // l'ingresso sul fronte
  const door = line([-35.5, 53.35], [21.2, 53.15]);
  arched(p, door, 38, 3, 1.5, 5, { seg: fine ? 8 : 3, color: DARK, w: 2.2 });
  box(p, [0.5, 4.5], [0.2, 1.8], [55, 62.5], STONE);
}, { turned: true });

// dentro il poligono
function contains(ring, x, z) {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[j];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) odd = !odd;
  }
  return odd;
}
