// casa-del-fascio-como: il mezzo cubo bianco con la facciata a griglia di logge aperte, cinque campate per quattro piani, e la
// fascia piena a destra; in alto tre campate lasciano vedere il cielo. La piazza è verso +z. I pezzi comuni sono in parts.js.
import { box, faces, line, pane, shade, work } from "../parts.js";

export default work("casa-del-fascio-como", {
  larghezza_m: 33.2, profondita_m: 33.2, altezza_m: 16.6, piani: 4, campate_loggiato: 5, fascia_piena_m: 9,
}, (p, fine, m) => {
  const WHITE = "#ebe8de", WALL = "#a39e90", GLASS = "#333c43", BLIND = "#99a08e", IRON = "#3d3f3e", FLOOR = "#77736a";
  const A = m.larghezza_m / 2, H = m.altezza_m, n = m.campate_loggiato, floors = m.piani;
  const edge = A - m.fascia_piena_m, bay = (edge + A) / n, tall = H / floors, deep = 2.2, post = 0.75, slab = 0.75, deck = 8;
  const inner = A - deep, open = -A + 2 * bay;            // filo del muro sotto le logge; da dove il tetto è aperto

  // la fascia piena, il corpo sotto le logge e quello che resta all'ultimo piano
  box(p, [edge, A], [0, H], [-A, A], WHITE, { low: shade(WHITE, 0.86) });
  box(p, [-A, edge], [0, H - tall], [-A, inner], WALL, { top: FLOOR });
  box(p, [-A, open], [H - tall, H], [-A, inner], WALL, { top: shade(WHITE, 0.95) });
  box(p, [open, edge], [H - tall, H], [-A, A - deck], WALL, { top: shade(WHITE, 0.95) });
  for (const x of [open + bay, open + 2 * bay]) box(p, [x - 0.2, x + 0.2], [H - slab, H], [A - deck, A - 0.6], WHITE);
  // il lucernario di vetrocemento sopra il salone
  box(p, [-7, 5], [H - 0.1, H - 0.02], [-9, 3], "#9aa7a8");
  if (fine) for (let i = 1; i < 6; i++) box(p, [-7 + 2 * i - 0.12, -7 + 2 * i + 0.12], [H - 0.05, H], [-9, 3], WHITE);

  // la griglia: pilastri e solette sul filo della piazza
  for (let i = 0; i <= n; i++) {
    const x = -A + i * bay, [a, b] = i === 0 ? [x, x + post] : i === n ? [x - post / 2, x] : [x - post / 2, x + post / 2];
    box(p, [a, b], [0, H], [A - 0.7, A], WHITE);
  }
  for (let k = 1; k <= floors; k++) {
    const y = k * tall;
    box(p, [-A, edge], [y - slab, y], [k === floors ? A - 0.9 : inner, A], WHITE, { low: shade(WHITE, 0.9), ...(k < floors && { top: FLOOR }) });
  }
  // finestre e porte in fondo alle logge, coi parapetti di ferro
  const front = line([-A, inner], [edge, inner]);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) * bay;
    for (let k = 0; k < floors; k++) {
      const y = k * tall, sky = k === floors - 1 && i >= 2;
      if (k === 0 && i >= 2) {
        pane(p, front, u, bay * 0.43, 0.4, tall - slab, "#262b2e", 0.1);
        if (fine) for (let j = -1; j <= 1; j++) pane(p, front, u + j * bay * 0.2, 0.08, 0.4, tall - slab, "#8d8a74", 0.2);
        continue;
      }
      if (!sky) {
        pane(p, front, u + bay * 0.1, bay * 0.36, y + 0.8, y + tall - slab - 0.4, GLASS, 0.1);
        if (fine && i < 2) pane(p, front, u + bay * 0.1, bay * 0.36, y + 2.1, y + tall - slab - 0.4, BLIND, 0.18);
        if (fine) pane(p, front, u - bay * 0.36, bay * 0.07, y + 0.9, y + 1.9, shade(GLASS, 1.2), 0.1);
      }
      if (k) {
        const rail = line([-A, A - 0.2], [edge, A - 0.2]);
        pane(p, rail, u, bay / 2, y + 0.95, y + 1.12, IRON, 0);
        if (fine) pane(p, rail, u, bay / 2, y + 0.15, y + 0.6, shade(GLASS, 1.35), 0);
      }
    }
  }
  if (fine) {
    const flag = line([-A, A], [edge, A]);
    for (const [u, c] of [[2.5 * bay + 0.9, ["#2f8a4a", "#f2efe6", "#c0392b"]], [3 * bay + 0.4, ["#2b55a6"]]]) {
      c.forEach((color, j) => pane(p, flag, u + j * 0.35, 0.18, tall * 1.2, tall * 2.2, color, 0));
    }
    for (const [k, w] of [[0, 0], [1, 0.2]]) box(p, [open - 0.5 + w, edge], [k * 0.2, (k + 1) * 0.2], [inner, A - 0.1 - w * 2], "#a5a094");
  }
  // gli altri tre lati: finestre incassate in file
  const f = faces([-A, A], [-A, A]);
  for (const [g, u0, u1, count] of [[f.w, 0, 2 * A - deep, 6], [f.n, 0, 2 * A, 6], [f.e, 11, 2 * A, 4]]) {
    const step = (u1 - u0) / count, from = g === f.n ? 2 * A - (open + A) : 0;
    for (let i = 0; i < count; i++) for (let k = 0; k < floors; k++) {
      const u = u0 + (i + 0.5) * step, y = k * tall;
      // dietro, sopra il terrazzo, il muro è aperto sulle tre campate
      if (g === f.n && k === floors - 1 && u < from) { pane(p, g, u, step * 0.4, y + 0.4, y + tall - slab, "#5d6466", 0.08); continue; }
      pane(p, g, u, step * 0.38, y + 1.1, y + tall - 0.9, GLASS, 0.08);
      if (fine) pane(p, g, u, step * 0.38, y + 0.8, y + 1.1, shade(WHITE, 0.72), 0.12);
    }
  }
}, { turned: true });
