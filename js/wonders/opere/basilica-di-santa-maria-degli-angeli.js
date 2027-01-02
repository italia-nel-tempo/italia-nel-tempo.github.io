// basilica-di-santa-maria-degli-angeli: la facciata a due ordini col portico, la loggia e la statua dorata in cima, la grande
// cupola grigia e un solo campanile. Le regole di WORKS (works.js). La facciata (sud-ovest) guarda +z.
import { GOLD, TILE, WINDOW, band, box, cross, drum, faces, line, pane, shade, wall, work } from "../parts.js";
import { apse, arched, belltower, drumDome, mass, rake } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-degli-angeli", {
  lunghezza_m: 125.5, larghezza_m: 57.4, facciata_m: 43, statua_m: 47, altezza_cupola_m: 75, campanili: 1,
}, (p, fine, m) => {
  const STONE = "#e6ddc9", TRIM = "#f5efe0", SIDE = "#d8c9ac", DARK = "#3f3329", LEAD = "#aab8c2";
  const Z = m.lunghezza_m / 2, W = m.larghezza_m / 2, F = m.facciata_m / 2, front = Z, back = -Z + 12;

  // corpo: cappelle basse ai fianchi, navata e transetto più alti
  box(p, [-W + 0.4, W - 0.4], [0, 17], [back, front - 10.5], SIDE, { top: null });
  for (const s of [-1, 1]) {
    p.quad([s * W, 17, back], [s * W, 17, front - 10.5], [s * 13, 22, front - 10.5], [s * 13, 22, back], s > 0 ? TILE : shade(TILE, 0.9));
    const e = W - 0.4, g = s > 0 ? line([e, front - 10.5], [e, back]) : line([-e, back], [-e, front - 10.5]);
    band(p, g, { y0: 15.8, y1: 17, out: 0.4, color: TRIM });
    for (let k = 0; k < (fine ? 10 : 5); k++) arched(p, g, (k + 0.5) * g.span / (fine ? 10 : 5), 1.4, 6, 10.5, { seg: fine ? 4 : 2, color: WINDOW });
  }
  for (const z of [back, front - 10.5]) for (const s of [-1, 1]) p.tri([s * W, 17, z], [s * 13, 17, z], [s * 13, 22, z], SIDE);
  mass(p, [[-13, 0], [13, 0], [13, 30], [0, 35], [-13, 30]], [back, front - 10.5], STONE);
  for (const s of [-1, 1]) p.quad([s * 13.5, 29.9, back], [s * 13.5, 29.9, front - 10.5], [0, 35.2, front - 10.5], [0, 35.2, back], s > 0 ? TILE : shade(TILE, 0.88));
  box(p, [-W, W], [0, 27], [-23, 0], STONE, { top: null });
  for (const x of [-W, W]) p.tri([x, 27, -23], [x, 27, 0], [x, 31.5, -11.5], STONE);
  for (const z of [[-23, -11.5], [0, -11.5]]) p.quad([-W, 27, z[0]], [W, 27, z[0]], [W, 31.5, z[1]], [-W, 31.5, z[1]], z[0] < -12 ? shade(TILE, 0.9) : TILE);

  // abside tonda in fondo
  drum(p, { z: back, n: fine ? 16 : 8, r0: 12.2, y0: 0, y1: 25, color: STONE, top: null });
  drum(p, { z: back, n: fine ? 16 : 8, r0: 12.2, r1: 0, y0: 25, y1: 31, color: TILE });

  // la facciata: ordine basso col portico, ordine alto al centro con la loggia, volute e timpano
  box(p, [-F, F], [0, 18], [front - 10.5, front - 1.6], STONE, { top: null });
  box(p, [-F - 0.0, F], [18, 20.5], [front - 10.5, front - 1.2], TRIM, { low: shade(TRIM, 0.7) });
  const f = line([-F, front - 1.6], [F, front - 1.6]), u = F;
  const column = (x, y0, y1, r) => drum(p, { x, z: front - 0.8, n: fine ? 6 : 4, r0: r, r1: r * 0.85, y0, y1, color: TRIM, top: null });
  for (const s of [-1, 1]) {
    for (const x of fine ? [4.6, 8, 19.6] : [5, 19.6]) column(s * x, 0, 16.5, 0.8);
    box(p, [s * 14 - 7, s * 14 + 7], [16.5, 18], [front - 1.7, front], TRIM, { low: shade(TRIM, 0.7) });
    pane(p, f, u + s * 14, 2, 0, 8.5, DARK, 0.15);
    pane(p, f, u + s * 14, 2.4, 11, 14.5, shade(STONE, 0.6), 0.15);
  }
  box(p, [-9, 9], [16.5, 18], [front - 1.7, front], TRIM, { low: shade(TRIM, 0.7) });
  arched(p, f, u, 3.4, 0, 9.5, { seg: fine ? 8 : 3, color: DARK, w: 0.15 });
  // ordine alto
  mass(p, [[-13.5, 20.5], [13.5, 20.5], [13.5, 35], [0, 40], [-13.5, 35]], [front - 5, front - 1.6], STONE);
  box(p, [-14.2, 14.2], [33.5, 35], [front - 5.2, front - 0.6], TRIM, { low: shade(TRIM, 0.68) });
  const g = line([-13.5, front - 1.6], [13.5, front - 1.6]);
  arched(p, g, 13.5, 4.6, 20.5, 28, { seg: fine ? 8 : 3, color: shade(DARK, 1.25), w: 0.12 });
  for (const s of [-1, 1]) {
    for (const x of fine ? [6, 12.3] : [12]) column(s * x, 20.5, 33.5, 0.75);
    if (fine) column(s * 2.6, 20.5, 28, 0.45);
    // voluta e statua al capo della facciata
    const v = [[13.5, 33], [14.6, 27], [17, 23], [20, 20.5]];
    for (let i = 0; i + 1 < v.length; i++) for (const z of [front - 2, front - 4]) p.quad([s * 13.4, 20.5, z], [s * v[i + 1][0], 20.5, z], [s * v[i + 1][0], v[i + 1][1], z], [s * 13.4, v[i][1], z], STONE);
    for (let i = 0; i + 1 < v.length; i++) p.quad([s * v[i][0], v[i][1], front - 4], [s * v[i + 1][0], v[i + 1][1], front - 4], [s * v[i + 1][0], v[i + 1][1], front - 2], [s * v[i][0], v[i][1], front - 2], TRIM);
    box(p, [s * 20.5 - 0.9, s * 20.5 + 0.9], [20.5, 22], [front - 3.4, front - 1.6], TRIM);
    drum(p, { x: s * 20.5, z: front - 2.5, n: 4, r0: 0.8, r1: 0.2, y0: 22, y1: 25.5, color: TRIM });
    rake(p, s < 0 ? [-14.2, 35] : [0, 40.6], s < 0 ? [0, 40.6] : [14.2, 35], 1, [front - 3, front - 0.6], TRIM, false);
  }
  band(p, f, { u0: u - 13.5, u1: u + 13.5, y0: 30.8, y1: 31.6, out: 0.5, color: TRIM });
  // la Madonna dorata sul piedistallo, ingrandita
  box(p, [-2, 2], [38, 41], [front - 3.4, front - 0.8], TRIM);
  drum(p, { z: front - 2.1, n: 6, r0: 1.9, r1: 0.8, y0: 41, y1: 45.2, color: GOLD });
  drum(p, { z: front - 2.1, n: 6, r0: 1, r1: 0, y0: 45.2, y1: m.statua_m, color: GOLD });
  for (const s of [-1, 1]) p.tri([0, 44.6, front - 2.1], [s * 1.9, 43, front - 2.1], [0, 42.6, front - 2.1], GOLD);

  // tamburo e cupola sulla crociera
  box(p, [-15, 15], [27, 36], [-26.5, 3.5], STONE, { top: shade(STONE, 0.86) });
  p.within(([x, y, z]) => [x, y + 36, z - 11.5], () => drumDome(p, { w: 30, h: (m.altezza_cupola_m - 36), color: STONE, trim: TRIM, panel: LEAD, rib: "#d8dee2", n: 8, fine }));

  // il campanile a destra, presso l'abside
  p.within(([x, y, z]) => [x + 22, y, z - 46], () => belltower(p, { w: 10, h: 60, color: STONE, trim: TRIM, tile: LEAD, top: "cupola", stages: 4, fine }));
}, { turned: true });
