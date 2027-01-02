// basilica-di-santa-maria-in-cosmedin: il campanile di mattoni alto e sottile a sette piani di arcate, sopra il portico basso
// a sette archi col piccolo protiro su due colonne. Le regole di WORKS (works.js).
import { TILE, box, column, cross, drum, faces, hall, light, line, pane, shade, tiled, work } from "../parts.js";
import { apse } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-in-cosmedin", {
  lunghezza_m: 53, larghezza_m: 26, altezza_m: 34.2, altezza_portico_m: 8.6, piani_campanile: 7, arcate_portico: 7, finestre_facciata: 3,
}, (p, fine, m) => {
  const BRICK = "#d08b66", LIGHT = "#e3a886", TRIM = "#e9ddc8", DARK = "#3a2219", ROOF = "#a08272", MARBLE = "#eee7da";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, H = m.altezza_portico_m, front = Z - 2.2, back = front - 4;

  // --- il portico: sette archi, le finestrelle e il tetto a una falda ---------------------------------------------------
  box(p, [-X, X], [0, H], [back, front], BRICK, { low: shade(BRICK, 0.8), top: null });
  const f = line([-X, front], [X, front]);
  const at = [-10.8, -7.5, -4.6, -1.6, 2.4, 6.1, 10.1].slice(0, m.arcate_portico);
  for (const u of at) {
    const mid = u === -1.6, half = mid ? 1.4 : Math.abs(u + 1.6) < 3.5 ? 1.15 : 1.4;
    light(p, f, X + u, half, 0, mid ? 3.8 : 3.4, { color: DARK, frame: LIGHT, edge: 0.3, seg: fine ? 6 : 2, w: 0.1 });
    if (!mid && fine) light(p, f, X + u, 0.55, 5.6, 6.9, { color: "#54392c", frame: TRIM, edge: 0.18, seg: 3 });
  }
  tiled(p, [-X, H, front + 0.4], [X, H, front + 0.4], [X, H + 1.9, back], [-X, H + 1.9, back], fine ? 12 : 1, ROOF);
  for (const s of [-1, 1]) p.tri([s * X, H, front], [s * X, H, back], [s * X, H + 1.9, back], shade(BRICK, 0.9));
  // il protiro davanti all'arco di mezzo
  const px = -1.6, half = 2.6;
  for (const s of [-1, 1]) column(p, px + s * 2, Z - 0.5, { y0: 0, y1: 4.6, r0: 0.42, r1: 0.36, n: fine ? 7 : 4, flute: 0.95, color: MARBLE, cap: fine ? [0.5, 0.3, 0.25] : null });
  box(p, [px - half, px + half], [4.6, 7], [front, Z], LIGHT, { low: shade(BRICK, 0.85), top: null });
  const g = line([px - half, Z], [px + half, Z]);
  light(p, g, half, 1.8, 4.6, 4.7, { color: DARK, frame: BRICK, edge: 0.3, seg: fine ? 8 : 3, w: 0.06 });
  p.tri([px - half, 7, Z], [px + half, 7, Z], [px, 8.8, Z], LIGHT);
  for (const s of [-1, 1]) tiled(p, [px + s * (half + 0.2), 6.95, Z], [px + s * (half + 0.2), 6.95, front], [px, 8.95, front], [px, 8.95, Z], 1, ROOF);

  // --- navata e navatelle, la parte alta della facciata, il fondo ---------------------------------------------------------
  const end = -14;
  hall(p, [-6, 5], [end, back], [0, 12.2, 14], { axis: "z", color: BRICK, tile: ROOF, over: 0.4 });
  const h = line([-6, back], [5, back]);
  for (let k = 0; k < m.finestre_facciata; k++) {
    light(p, h, 5.6 + (k - 1) * 1.9, 0.52, 10.9, 12, { color: "#f0e9dc", frame: TRIM, edge: 0.2, seg: fine ? 5 : 2, w: 0.14 });
    if (fine) pane(p, h, 5.6 + (k - 1) * 1.9, 0.36, 11.2, 11.9, "#6d5a4c", 0.3);
  }
  if (fine) pane(p, h, 5.6, 0.35, 12.9, 13.4, DARK, 0.14);
  hall(p, [-X, -6], [end, back], [0, 9.4, 11.6], { axis: "z", color: shade(BRICK, 1.06), tile: shade(ROOF, 0.92), over: 0 });
  hall(p, [5, X], [end, back], [0, 9.4, 11.6], { axis: "z", color: BRICK, tile: shade(ROOF, 0.92), over: 0 });
  if (fine) for (const s of [-1, 1]) {
    const q = s > 0 ? line([X, back], [X, end]) : line([-X, end], [-X, back]);
    for (let k = 0; k < 6; k++) light(p, q, (k + 0.5) * q.span / 6, 0.7, 5, 7, { color: DARK, seg: 3 });
  }
  const deep = 5;
  hall(p, [-12, 1], [-Z + deep, end], [0, 8.2, 10.2], { axis: "z", color: shade(BRICK, 0.96), tile: shade(ROOF, 0.9), over: 0.2 });
  p.within(([a, b, c]) => [-2 - a, b, -Z + deep / 2 - c], () => apse(p, { w: 9, d: deep, h: 9, color: BRICK, trim: TRIM, tile: ROOF, fine }));

  // --- il campanile ------------------------------------------------------------------------------------------------------
  const tx = 6.8, R = 3.1, tz = back - R + 0.2, foot = 11, top = m.altezza_m - 2.2, n = m.piani_campanile, step = (top - foot) / n;
  box(p, [tx - R, tx + R], [0, top], [tz - R, tz + R], "#cf8c66", { low: "#a66a4b", top: null });
  // ogni cornice chiude un piano: il primo, sopra i tetti, ha gli archi ciechi
  const sides = faces([tx - R, tx + R], [tz - R, tz + R]);
  for (let k = 0; k <= n; k++) {
    const y = foot + k * step;
    box(p, [tx - R - 0.4, tx + R + 0.4], [y - 0.35, y + 0.1], [tz - R - 0.4, tz + R + 0.4], TRIM, { low: shade("#a66a4b", 0.75), top: k === n ? ROOF : TRIM });
  }
  for (let k = 0; k < n; k++) {
    const y = foot + k * step, arches = k >= 2 ? 3 : 2;
    for (const q of sides) for (let i = 0; i < (fine ? arches : 2); i++) {
      const u = q.span / 2 + (fine ? (i - (arches - 1) / 2) * 1.8 : (i - 0.5) * 2.6);
      light(p, q, u, fine ? 0.62 : 0.9, y + step * 0.16, y + step * 0.58, { color: k ? DARK : shade(BRICK, 0.6), seg: fine ? 4 : 2, w: 0.08 });
    }
  }
  drum(p, { x: tx, z: tz, n: 4, r0: (R + 0.4) * Math.SQRT2, r1: 0, y0: top, y1: top + 1.2, color: ROOF });
  cross(p, [tx, tz], top + 0.8, m.altezza_m, "#3f3a36", fine ? 0.55 : 0, 0.13);
}, { turned: true });
