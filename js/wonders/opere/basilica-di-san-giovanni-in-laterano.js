// basilica-di-san-giovanni-in-laterano: la facciata di travertino a due piani di logge, coi pilastri giganti, il timpano e la
// fila di statue in cima; i due campanili a punta stanno sul fianco del transetto. Le regole di WORKS (works.js).
import { TILE, box, cross, drum, faces, hall, light, line, pane, pediment, rail, shade, wall, work } from "../parts.js";
import { apse, drumDome } from "../parts-chiese.js";

export default work("basilica-di-san-giovanni-in-laterano", {
  lunghezza_m: 146.6, larghezza_m: 121, facciata_m: 65, altezza_facciata_m: 40, altezza_m: 56, altezza_campanili_m: 48,
  statue_fronte: 11, campate_facciata: 5, campanili: 2,
}, (p, fine, m) => {
  const STONE = "#eee7da", TRIM = "#fbf6ea", WALL = "#dcbd93", BRICK = "#c99c74", DARK = "#3d3630", STATUE = "#f6f1e6", LEAD = "#6f777e";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m, X0 = 11.9;
  const front = Z - 2.4, back = front - 6;

  // --- facciata: portico e loggia --------------------------------------------------------------------------------
  box(p, [X0 - W, X0 + W], [0, 34], [back, front], STONE, { low: shade(STONE, 0.84) });
  const f = line([X0 - W, front], [X0 + W, front]);
  const bays = [-23.3, -15, 0, 15, 23.3].slice(0, m.campate_facciata);
  for (const u of bays) {
    const half = u ? 2.7 : 3.6;
    pane(p, f, W + u, half, 0, 11, DARK, 0.1);
    light(p, f, W + u, half, 15, u ? 23.8 : 24.5, { color: "#4d443c", frame: fine ? TRIM : null, edge: 0.6, seg: fine ? 6 : 2, w: 0.14 });
    if (fine) { pane(p, f, W + u, half + 0.6, 14, 15.4, TRIM, 0.3); pane(p, f, W + u, half + 0.8, 11.4, 12.4, TRIM, 0.3); }
  }
  // colonne e pilastri giganti
  for (const u of [-31.3, -28, -19.3, -10, -6.4, 6.4, 10, 19.3, 28, 31.3]) {
    const mid = Math.abs(u) < 11, z1 = mid ? Z : front + 1.4, half = 1.15;
    box(p, [X0 + u - half, X0 + u + half], [0, 28.5], [front - 0.1, z1], TRIM, { low: shade(STONE, 0.86) });
    if (fine) box(p, [X0 + u - half * 1.25, X0 + u + half * 1.25], [26.6, 28.8], [front - 0.1, z1], shade(STONE, 0.9), { low: shade(STONE, 0.7) });
  }
  // trabeazione, attico con la balaustra, timpano
  box(p, [X0 - W - 0.5, X0 + W + 0.5], [28.8, 34], [back, front + 1.8], STONE, { low: shade(STONE, 0.7) });
  box(p, [X0 - W - 0.9, X0 + W + 0.9], [33, 34.2], [back, front + 2.1], TRIM, { low: shade(STONE, 0.65) });
  box(p, [X0 - W, X0 + W], [34.2, 36.4], [back + 2, front + 0.4], STONE);
  if (fine) rail(p, line([X0 - W, front + 0.4], [X0 + W, front + 0.4]), { y: 36.4, h: H - 36.4, n: 36, color: TRIM });
  else box(p, [X0 - W, X0 + W], [36.4, H], [front - 0.2, front + 0.4], TRIM);
  pediment(p, line([X0 - 11.5, front + 1.9], [X0 + 11.5, front + 1.9]), 0, 23, 34.2, 7, { color: TRIM, field: shade(STONE, 0.88), edge: 1.1, out: 0.4, back: 2 });
  // basamento del Cristo al centro
  box(p, [X0 - 4.6, X0 + 4.6], [36, 44], [front - 1.4, front + 0.6], STONE);
  box(p, [X0 - 2.4, X0 + 2.4], [44, 49], [front - 1.2, front + 0.4], TRIM);
  // statue: le due dell'Evangelista e del Battista sul basamento, le altre sulla balaustra
  const figure = (x, y, h) => {
    const z = front - 0.3;
    drum(p, { x, z, n: fine ? 5 : 3, r0: h * 0.2, r1: h * 0.13, y0: y, y1: y + h * 0.74, color: STATUE, low: shade(STATUE, 0.75), top: null });
    drum(p, { x, z, n: fine ? 5 : 3, r0: h * 0.14, r1: 0, y0: y + h * 0.7, y1: y + h, color: shade(STATUE, 0.9), low: STATUE });
  };
  figure(X0, 49, m.altezza_m - 49);
  for (const s of [-1, 1]) for (const [u, y] of [[31.3, H], [28, H], [20, H], [10.2, H], [6, 44]].slice(0, (m.statue_fronte - 1) / 2)) figure(X0 + s * u, y, 7.2);
  cross(p, [X0 + 1.6, front - 0.3], 50, m.altezza_m - 0.5, "#6a645a", fine ? 1.2 : 0, 0.22);

  // --- navata e navatelle -------------------------------------------------------------------------------------------
  const nz = [-9, back];
  hall(p, [X0 - 11, X0 + 11], nz, [0, 30, 36], { axis: "z", color: WALL, tile: TILE, over: 0.8 });
  for (const s of [-1, 1]) hall(p, s < 0 ? [X0 - W + 2, X0 - 11] : [X0 + 11, X0 + W - 1], nz, [0, 19, 22.5], { axis: "z", color: WALL, tile: shade(TILE, 0.92), over: 0.3 });
  if (fine) for (const [x, s] of [[X0 + 11, 1], [X0 - 11, -1]]) {
    const g = line([x, s > 0 ? nz[1] : nz[0]], [x, s > 0 ? nz[0] : nz[1]]);
    for (let k = 0; k < 7; k++) light(p, g, (k + 0.5) * g.span / 7, 1.4, 23.5, 27, { seg: 3, w: 0.1 });
  }
  if (fine) for (const g of [line([X0 + W - 1, back], [X0 + W - 1, -9]), line([X0 - W + 2, -9], [X0 - W + 2, back])]) {
    for (let k = 0; k < 7; k++) light(p, g, (k + 0.5) * g.span / 7, 1.6, 8, 13, { seg: 3, frame: TRIM, edge: 0.4 });
  }
  // cappelle sul fianco nord e, a sud, la cappella con la cupola
  hall(p, [X0 + W - 1, X], [38, 53], [0, 13, 16], { axis: "z", color: BRICK, over: 0 });
  box(p, [X0 - W - 12, X0 - W + 2], [0, 18], [39, 59], WALL, { low: shade(WALL, 0.75) });
  p.within(([x, y, z]) => [x + X0 - W - 5, y + 18, z + 49], () => drumDome(p, { w: 13, h: 20, color: WALL, panel: LEAD, fine, lantern: fine }));

  // --- transetto, abside e sacrestie --------------------------------------------------------------------------------
  const tz = [-41, -9], tx = 57.9;
  hall(p, [-X + 3, tx], tz, [0, 31, 37], { color: WALL, tile: TILE, over: 0.5 });
  box(p, [-X, -X + 22], [0, 16], [-42, 29], BRICK, { low: shade(BRICK, 0.75), top: shade(TILE, 0.9) });
  box(p, [X0 - 18, X0 + 28], [0, 20], [-55, -41], BRICK, { low: shade(BRICK, 0.75), top: shade(TILE, 0.9) });
  const deep = Z - 55;
  p.within(([x, y, z]) => [X0 - x, y, -Z + deep / 2 - z], () => apse(p, { w: 26, d: deep, h: 32, color: BRICK, trim: TRIM, fine }));

  // fianco nord del transetto: portico e loggia a cinque archi, il frontone a lunetta e i due campanili
  box(p, [tx, tx + 2.4], [0, 25], tz, STONE, { low: shade(STONE, 0.8) });
  const g = faces([tx, tx + 2.4], tz).e;
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) * g.span / 5;
    light(p, g, u, 2.2, 0, 7.5, { color: DARK, frame: fine ? TRIM : null, edge: 0.5, seg: fine ? 5 : 2 });
    light(p, g, u, 2.2, 13, 20, { color: "#5c5249", frame: fine ? TRIM : null, edge: 0.5, seg: fine ? 5 : 2 });
  }
  box(p, [tx, tx + 2.9], [11.4, 12.6], tz, TRIM);
  box(p, [tx, tx + 2.9], [24, 25.6], tz, TRIM, { low: shade(STONE, 0.65) });
  const H2 = m.altezza_campanili_m;
  for (let k = 0; k < m.campanili; k++) {
    const z = k ? tz[0] + 4 : tz[1] - 4, x = tx - 3;
    box(p, [x - 3.4, x + 3.4], [25, 39], [z - 3.4, z + 3.4], STONE, { low: shade(STONE, 0.86), top: TRIM });
    for (const h of faces([x - 3.4, x + 3.4], [z - 3.4, z + 3.4])) for (const y of fine ? [28.5, 33.8] : [33.8]) {
      for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 1.3, 0.85, y, y + 2.4, { color: DARK, seg: fine ? 4 : 2 });
    }
    drum(p, { x, z, n: 4, r0: 4.4, r1: 0, y0: 39, y1: H2, color: LEAD });
  }
  if (fine) wall(p, line([tx - 6, tz[1] - 7.4], [tx - 6, tz[0] + 7.4]), { y0: 31, y1: 37, color: STONE });
}, { turned: true });
