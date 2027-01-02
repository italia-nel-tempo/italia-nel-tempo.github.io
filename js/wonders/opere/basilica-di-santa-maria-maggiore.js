// basilica-di-santa-maria-maggiore: il campanile di mattoni, il più alto di Roma, con la cuspide grigia; le due cupole gemelle
// verso l'abside; la facciata a loggia stretta fra due palazzi ocra. Le regole di WORKS (works.js).
import { TILE, box, cross, drum, faces, hall, light, line, pane, pediment, plate, rail, shade, work } from "../parts.js";
import { apse, drumDome } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-maggiore", {
  lunghezza_m: 102, larghezza_m: 84, altezza_m: 75, altezza_cupole_m: 51.5, altezza_palazzi_m: 25, cupole: 2, arcate_loggia: 3,
  campanili: 1,
}, (p, fine, m) => {
  const STONE = "#eee5d3", TRIM = "#f8f2e4", OCHRE = "#d9a96c", BRICK = "#b06a4a", DARK = "#403229", LEAD = "#8d97a3", SPIRE = "#b9bfc4";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, H = m.altezza_palazzi_m, front = Z, W = 14.5;
  const ROOF = "#b9aa96";

  // --- facciata: portico a cinque vani e loggia -----------------------------------------------------------------------
  box(p, [-W, W], [0, H - 2], [front - 8, front - 1.6], STONE, { low: shade(STONE, 0.82) });
  const f = line([-W, front - 1.6], [W, front - 1.6]);
  for (let k = -2; k <= 2; k++) pane(p, f, W + k * 5.6, 2.1, 0, 9.2, DARK, 0.12);
  for (let k = 0; k < m.arcate_loggia; k++) {
    const u = (k - 1) * 8.6, mid = !u;
    light(p, f, W + u, mid ? 3.1 : 2.6, 14, mid ? 21 : 18.6, { color: "#4a3b31", seg: fine ? 8 : 3, frame: fine ? TRIM : null, edge: 0.6, w: 0.16 });
  }
  // colonne davanti e marcapiani
  for (const u of [-14, -8.4, -2.9, 2.9, 8.4, 14]) {
    if (fine || Math.abs(u) !== 14) box(p, [u - 0.6, u + 0.6], [0, 9.6], [front - 1.7, front], TRIM, { low: shade(STONE, 0.86) });
    }
  if (fine) for (const u of [-12.6, -4.5, 4.5, 12.6]) box(p, [u - 0.6, u + 0.6], [12.6, 23], [front - 1.7, front - 0.7], TRIM);
  box(p, [-W, W], [9.6, 12.4], [front - 1.7, front], STONE, { low: shade(STONE, 0.65) });
  box(p, [-W, W], [23, H - 1.4], [front - 2, front - 0.4], TRIM, { low: shade(STONE, 0.65) });
  const g = line([-W, front], [W, front]);
  if (fine) {
    for (const u of [-9.6, 0, 9.6]) pediment(p, g, W + u - 3.6, W + u + 3.6, 12.4, 2.4, { color: TRIM, edge: 0.6, out: 0.2, back: 1 });
    rail(p, line([-W, front - 0.6], [W, front - 0.6]), { y: H - 1.4, h: 1.6, n: 18, color: TRIM });
  }
  pediment(p, line([-5, front - 0.3], [5, front - 0.3]), 0, 10, H - 1.4, 3.4, { color: TRIM, edge: 0.7, out: 0.3, back: 1 });
  // le statue in cima
  for (const [u, y] of [[-13, H], [-6.2, H], [0, H + 2.6], [6.2, H], [13, H]]) {
    drum(p, { x: u, z: front - 1.2, n: fine ? 5 : 3, r0: 1, r1: 0.6, y0: y, y1: y + (fine ? 3.4 : 4.6), color: STONE, top: null });
    if (fine) drum(p, { x: u, z: front - 1.2, n: 5, r0: 0.7, r1: 0, y0: y + 3.2, y1: y + 4.6, color: shade(STONE, 0.9) });
  }

  // --- i palazzi ai lati ------------------------------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const xs = s < 0 ? [-X + 1, -W] : [W, X - 1], zs = [s < 0 ? 10 : 19, front - 1.5];
    box(p, xs, [0, H - 1.6], zs, OCHRE, { low: shade(OCHRE, 0.74), top: ROOF });
    box(p, [xs[0] - (s < 0 ? 1 : 0), xs[1] + (s > 0 ? 1 : 0)], [H - 1.6, H], [zs[0], zs[1] + 0.9], TRIM, { low: shade(STONE, 0.65), top: ROOF });
    const sides = faces(xs, zs);
    for (const h of [sides.s, s < 0 ? sides.w : sides.e]) {
      const n = Math.round(h.span / 5.4), step = h.span / n;
      for (const y of [9.4, 17]) if (fine || y > 10) pane(p, h, h.span / 2, h.span / 2, y - 0.4, y + 0.4, TRIM, 0.06);
      for (let k = 0; k < (fine ? n : 3); k++) for (const y of fine ? [2.5, 11.5, 19] : [17]) {
        const u = fine ? (k + 0.5) * step : (k + 0.5) * h.span / 3;
        if (fine) pane(p, h, u, 1.35, y - 0.4, y + 4, TRIM, 0.1);
        pane(p, h, u, 0.9, y, y + 3.4, DARK, 0.2);
      }
      if (fine) for (let k = 0; k <= n; k++) pane(p, h, Math.max(0.4, Math.min(h.span - 0.4, k * step)), 0.4, 0, H - 1.6, shade(STONE, 0.96), 0.08);
    }
  }

  // --- navata, navatelle -----------------------------------------------------------------------------------------------
  hall(p, [-11, 11], [-31, front - 8], [0, 28, 32], { axis: "z", color: STONE, tile: TILE, over: 0.5 });
  for (const s of [-1, 1]) hall(p, s < 0 ? [-23, -11] : [11, 19], [-6, front - 8], [0, 15, 17.5], { axis: "z", color: shade(OCHRE, 1.05), tile: shade(TILE, 0.92), over: 0.2 });
  if (fine) for (const h of [line([11, 40], [11, -2]), line([-11, -2], [-11, 40])]) for (let k = 0; k < 6; k++) {
    light(p, h, (k + 0.5) * h.span / 6, 1.5, 20, 24, { seg: 3, w: 0.1 });
  }

  // --- le due cappelle con le cupole, il fondo e l'abside -----------------------------------------------------------------
  const DOME = m.altezza_cupole_m, dz = -15.5;
  for (let k = 0; k < m.cupole; k++) {
    const s = k ? 1 : -1, xs = s < 0 ? [-X + 1, -11] : [11, X - 1], x = s * 28.5;
    box(p, xs, [0, H - 1], [-44, -4], STONE, { low: shade(STONE, 0.74), top: ROOF });
    box(p, [xs[0] - 0.3, xs[1] + 0.3], [H - 1, H + 0.2], [-44.3, -3.7], TRIM, { low: shade(STONE, 0.65), top: ROOF });
    const sides = faces(xs, [-44, -4]);
    for (const h of [sides.n, s < 0 ? sides.w : sides.e]) {
      const n = Math.round(h.span / 7);
      for (let j = 0; j < (fine ? n : 2); j++) for (const y of fine ? [4, 15] : [15]) {
        const u = (j + 0.5) * h.span / (fine ? n : 2);
        if (fine) pane(p, h, u, 1.8, y - 0.5, y + 5.5, TRIM, 0.1);
        pane(p, h, u, 1.2, y, y + 5, DARK, 0.2);
      }
    }
    p.within(([a, b, c]) => [a + x, b + H, c + dz], () => drumDome(p, { w: 18.5, h: DOME - H, color: STONE, trim: TRIM, panel: LEAD, rib: "#c9ccd0", fine }));
  }
  // fondo verso la piazza dell'Esquilino, con l'abside sporgente
  box(p, [-11, 11], [0, H - 1], [-42.5, -31], STONE, { low: shade(STONE, 0.74), top: ROOF });
  box(p, [-11, 11], [H - 1, H + 0.2], [-42.8, -31], TRIM, { low: shade(STONE, 0.65), top: ROOF });
  const deep = Z - 42.5;
  p.within(([a, b, c]) => [-a, b, -Z + deep / 2 - c], () => apse(p, { w: 20, d: deep, h: 27, color: STONE, trim: TRIM, tile: LEAD, fine }));

  // --- il campanile --------------------------------------------------------------------------------------------------------
  const tx = 13, tz = 38, R = 4.6, top = 62;
  box(p, [tx - R, tx + R], [0, top], [tz - R, tz + R], BRICK, { low: shade(BRICK, 0.75), top: STONE });
  for (const y of [34, 43, 52, top]) box(p, [tx - R - 0.5, tx + R + 0.5], [y - 0.9, y], [tz - R - 0.5, tz + R + 0.5], TRIM, { low: shade(STONE, 0.6) });
  const bell = faces([tx - R, tx + R], [tz - R, tz + R]);
  for (const h of bell) {
    for (const y of fine ? [45, 54] : [54]) for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 2, 1.2, y, y + 3.6, { color: DARK, frame: fine ? TRIM : null, edge: 0.35, seg: fine ? 4 : 2 });
    if (!fine) continue;
    for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 2, 1.1, 36, 39.4, { color: shade(BRICK, 0.5), seg: 4 });
  }
  // l'orologio verso la piazza
  const clock = (r, color, w) => plate({ tri: (a, b, c) => p.tri(...[a, b, c].map(([u, , v]) => bell.s(bell.s.span / 2 + u, 29.5 + v, w)), color) },
    Array.from({ length: fine ? 12 : 6 }, (_, k) => [r * Math.cos(k / (fine ? 12 : 6) * Math.PI * 2), r * Math.sin(k / (fine ? 12 : 6) * Math.PI * 2)]), 0, color);
  if (fine) clock(2.8, TRIM, 0.15);
  clock(2.2, "#dfe5e8", 0.25);
  drum(p, { x: tx, z: tz, n: 4, r0: (R - 0.4) * Math.SQRT2, r1: 0, y0: top, y1: m.altezza_m - 2.4, color: SPIRE, low: shade(SPIRE, 0.75) });
  cross(p, [tx, tz], m.altezza_m - 4, m.altezza_m, "#8a7440", fine ? 1 : 0, 0.25);
}, { turned: true });
