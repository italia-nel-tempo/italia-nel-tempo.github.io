// ostia-citta-antica: il teatro di mattoni con le gradinate a semicerchio e, alle spalle della scena, il Piazzale delle
// Corporazioni con la fila di colonne, i portici a stanzette coi mosaici, il tempio al centro e i pini a ombrello. Le regole di
// WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, drum, jitter, line, moved, pane, pine, plate, shade, work } from "../parts.js";
import { cavea } from "../parts-antico.js";

export default work("ostia-citta-antica", {
  teatro_m: 80, larghezza_m: 90, lunghezza_m: 125, altezza_m: 15, colonne: 12,
}, (p, fine, m) => {
  const BRICK = "#b26e4b", SEAT = "#b7a993", FLOOR = "#c7b18c", MARBLE = "#ece6d6", GRASS = "#7d9550", PAVE = "#d8d2c2", MOSAIC = "#55524b",
    EARTH = "#b19a74", ROAD = "#85807a";
  const W = m.larghezza_m / 2, D = m.lunghezza_m / 2, depth = 46, tz = -D + depth / 2, stage = -D + depth;

  p.land(() => {
    plate(p, [[-W, -D + 14], [-W + 14, -D], [W - 14, -D], [W, -D + 14], [W, D], [-W, D]], 0.06, EARTH);
    plate(p, [[-29, stage + 7], [29, stage + 7], [29, D], [-29, D]], 0.12, GRASS);
    if (fine) plate(p, [[-W, D - 5], [-31, D - 5], [-31, D], [-W, D]], 0.14, ROAD);
  });

  // --- il teatro, con la cavea aperta verso il piazzale, e i due muri alti ai lati della scena ---
  p.within(moved(0, 0, tz), () => cavea(p, { w: m.teatro_m, d: depth, h: 12.5, half: true, rows: 7, arches: 30, color: BRICK, stone: SEAT, sand: FLOOR, fine }));
  for (const s of [-1, 1]) {
    box(p, [s * 33 - 6, s * 33 + 6], [0, 8.5], [stage - 5, stage], BRICK, { low: shade(BRICK, 0.7), top: shade(SEAT, 1.05) });
    if (fine) pane(p, line([s * 33 - 6, stage], [s * 33 + 6, stage]), 6, 1.6, 0.2, 4.5, "#3d2c22", 0.1);
  }

  // --- la fila di colonne di marmo fra la scena e il piazzale ---
  const column = (x, z, y, h, r, color = MARBLE, capital = true) => {
    drum(p, { x, z, n: fine ? 8 : 4, r0: r, r1: r * 0.86, y0: y, y1: y + h, color, low: shade(color, 0.72), top: shade(color, 1.1) });
    if (capital && fine) box(p, [x - r * 1.3, x + r * 1.3], [y + h, y + h + 0.6], [z - r * 1.3, z + r * 1.3], color, { low: shade(color, 0.8) });
  };
  const row = stage + 4.5;
  for (let k = 0; k < m.colonne; k++) column(-19.25 + k * 3.5, row, 0, 7, 0.75);

  // --- i due portici coi mosaici e le stanzette dei mercanti ---
  const z0 = stage + 8, z1 = D - 6, rooms = fine ? 9 : 1, step = (z1 - z0) / rooms;
  for (const s of [-1, 1]) {
    const at = (a, b) => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    const flat = (xs, za, zb, y, color) => p.quad([xs[0], y, zb], [xs[1], y, zb], [xs[1], y, za], [xs[0], y, za], color);
    flat(at(29, 37), z0, z1, 0.25, PAVE);
    const wall = (a, b, za, zb, h) => box(p, at(a, b), [0, h], [za, zb], BRICK, { low: shade(BRICK, 0.72), top: shade(SEAT, 1.1) });
    wall(W - 1.2, W, z0, z1, 3.6);
    for (let k = 0; fine && k <= rooms; k++) wall(37, W - 1.2, z0 + k * step - (k ? 0.5 : 0), z0 + k * step + (k < rooms ? 0.5 : 0), 2 + 1.8 * jitter(k * 5 + s));
    if (!fine) { wall(37, 38, z0, z1, 2.4); continue; }
    for (let k = 0; k < rooms; k++) {
      flat(at(30.5, 35), z0 + k * step + 1.4, z0 + (k + 1) * step - 1.4, 0.3, MOSAIC);
      flat(at(31.4, 34.1), z0 + k * step + 2.3, z0 + (k + 1) * step - 2.3, 0.35, PAVE);
    }
    for (let k = 0; k <= rooms; k++) column(s * 29.5, z0 + k * step, 0, 1.4 + 2.2 * jitter(k * 3 + s + 7), 0.8, shade(BRICK, 1.12), false);
  }

  // --- il tempio al centro del piazzale: podio, gradini, due colonne in piedi e le basi delle altre ---
  const pz = stage + 36;
  box(p, [-6, 6], [0, 2.6], [pz - 9, pz + 6], BRICK, { low: shade(BRICK, 0.7), top: PAVE });
  box(p, [-4.5, 4.5], [0, 1.3], [pz + 6, pz + 9], SEAT, { top: PAVE });
  for (const x of [-4.4, 4.4]) column(x, pz + 4.4, 2.6, 7.4, 0.85);
  if (fine) {
    for (const x of [-1.5, 1.5]) column(x, pz + 4.4, 2.6, 1.2, 0.85, MARBLE, false);
    box(p, [-4.5, 4.5], [2.6, 5.4], [pz - 8, pz - 6.8], BRICK, { top: SEAT });
  }

  // --- i pini a ombrello, in due file nel giardino ---
  p.land(() => {
    [[-19, -2, 15], [19, 1, 14], [-20, 16, 13.5], [20, 19, 15], [-18, 34, 14], [19, 38, 13], [-21, 50, 12.5]]
      .forEach(([x, dz, h], k) => { if (fine || k < 4) pine(p, [x, 0, stage + 18 + dz], h, h * 0.36, fine); });
  });
}, { turned: true });
