// basilica-di-san-lorenzo-fuori-le-mura: il portico basso di colonne chiare col tetto di coppi, la facciata liscia di mattoni
// con tre finestre e, dietro a destra, il campanile romanico con l'orologio. Le regole di WORKS (works.js).
import { TILE, box, column, cross, drum, faces, hall, light, line, pane, plate, shade, tiled, work } from "../parts.js";
import { apse, cloister } from "../parts-chiese.js";

export default work("basilica-di-san-lorenzo-fuori-le-mura", {
  lunghezza_m: 108, larghezza_m: 55, facciata_m: 25, altezza_m: 33, altezza_facciata_m: 17, colonne_portico: 6, finestre_facciata: 3,
  campanili: 1,
}, (p, fine, m) => {
  const BRICK = "#dc9f7b", WALL = "#cf9470", MARBLE = "#f2ece0", DARK = "#4a2f27", OLD = "#b08a6c", PLASTER = "#d9a870";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m, X0 = -X + 13, porch = Z - 8;

  // --- il portico: sei colonne fra due pilastri, la trabeazione e il tetto di coppi -----------------------------------------
  plate(p, [[X0 - W, Z], [X0 + W, Z], [X0 + W, porch], [X0 - W, porch]], 0.3, "#b9ae9c");
  pane(p, line([X0 - W, porch], [X0 + W, porch]), W, W, 0, 7.4, "#5a3d31", 0.05);
  const g = line([X0 - W, porch], [X0 + W, porch]);
  light(p, g, W, 1.8, 0, 3.6, { color: "#3a2018", frame: fine ? MARBLE : null, edge: 0.4, seg: 2, w: 0.14 });
  if (fine) for (const u of [-7.5, 7.5]) pane(p, g, W + u, 1.1, 0, 3.4, "#33221b", 0.14);
  for (const s of [-1, 1]) box(p, s < 0 ? [X0 - W, X0 - W + 2] : [X0 + W - 2, X0 + W], [0, 7.4], [Z - 2, Z - 0.4], MARBLE);
  const n = m.colonne_portico, gap = (m.facciata_m - 4) / (n + 1);
  for (let k = 1; k <= n; k++) {
    column(p, X0 - W + 2 + k * gap, Z - 1.2, { y0: 0, y1: 7.4, r0: 0.6, r1: 0.5, n: fine ? 7 : 4, flute: 0.94, color: MARBLE, cap: fine ? [0.75, 0.4, 0.3] : null });
  }
  box(p, [X0 - W, X0 + W], [7.4, 8.9], [porch, Z], MARBLE, { low: shade(MARBLE, 0.75), top: null });
  if (fine) pane(p, line([X0 - W, Z], [X0 + W, Z]), W, W - 0.2, 7.9, 8.4, "#8c5a50", 0.04);
  tiled(p, [X0 - W - 0.2, 8.9, Z], [X0 + W + 0.2, 8.9, Z], [X0 + W - 1.5, 11.4, porch], [X0 - W + 1.5, 11.4, porch], fine ? 16 : 2, "#9d7a66");
  for (const s of [-1, 1]) p.tri([X0 + s * (W + 0.2), 8.9, Z], [X0 + s * W, 8.9, porch], [X0 + s * (W - 1.5), 11.4, porch], "#7d6051");

  // --- la facciata di mattoni, le navatelle, la navata e il fondo più antico --------------------------------------------------
  const F = 7;
  box(p, [X0 - F, X0 + F], [0, H - 0.6], [porch - 1.2, porch], BRICK, { low: shade(BRICK, 0.85) });
  const f = line([X0 - F, porch], [X0 + F, porch]);
  for (let k = 0; k < m.finestre_facciata; k++) {
    light(p, f, F + (k - 1) * 4, 1.05, 12.2, 14.6, { color: "#f3efe6", frame: "#8a5a47", edge: 0.25, seg: fine ? 6 : 2 });
    if (fine) for (const y of [12.6, 13.4, 14.2]) pane(p, f, F + (k - 1) * 4, 0.85, y, y + 0.3, "#9a8d82", 0.3);
  }
  hall(p, [X0 - F, X0 + F], [-6, porch - 1.2], [0, H - 0.6, H + 1.6], { axis: "z", color: BRICK, tile: shade(TILE, 0.9), over: 0.7, hip: 2.5 });
  for (const s of [-1, 1]) {
    hall(p, s < 0 ? [X0 - W, X0 - F] : [X0 + F, X0 + W], [-6, porch], [0, 9.4, 11.4], { axis: "z", color: WALL, tile: TILE, over: 0 });
    if (!fine) continue;
    const h = s > 0 ? line([X0 + F, porch - 2], [X0 + F, -6]) : line([X0 - F, -6], [X0 - F, porch - 2]);
    for (let k = 0; k < 8; k++) light(p, h, (k + 0.5) * h.span / 8, 0.9, 12.4, 15, { color: DARK, seg: 3 });
  }
  // il presbiterio, la chiesa di Pelagio II, con l'abside
  hall(p, [X0 - W, X0 + W], [-23, -6], [0, 13.5, 17], { axis: "z", color: OLD, tile: shade(TILE, 0.85), over: 0.4 });
  for (const h of fine ? [line([X0 + W, -6], [X0 + W, -23]), line([X0 - W, -23], [X0 - W, -6])] : []) {
    for (let k = 0; k < 4; k++) light(p, h, (k + 0.5) * h.span / 4, 1, 8, 11, { color: DARK, seg: 3 });
  }

  // --- il monastero attorno al chiostro ----------------------------------------------------------------------------------
  const mz = [-Z, -23], court = [-X + 31, X - 4];
  box(p, [-X, court[0]], [0, 12], mz, PLASTER, { low: shade(PLASTER, 0.74), top: shade(TILE, 0.95) });
  box(p, [court[1], X], [0, 12], mz, PLASTER, { low: shade(PLASTER, 0.74), top: shade(TILE, 0.95) });
  box(p, court, [0, 12], [-Z, -46], PLASTER, { low: shade(PLASTER, 0.74), top: shade(TILE, 0.9) });
  box(p, court, [0, 12], [-27, -23], PLASTER, { low: shade(PLASTER, 0.74), top: shade(TILE, 0.9) });
  p.within(([a, b, c]) => [a + (court[0] + court[1]) / 2, b, c - 36.5], () => cloister(p, { w: court[1] - court[0], d: 19, h: 7, bays: 5, color: PLASTER, fine }));
  const out = faces([-X, X], mz);
  for (const h of [out.n, out.e, out.w]) {
    const k = Math.round(h.span / (fine ? 5 : 14));
    for (let i = 0; i < k; i++) for (const y of fine ? [3, 7.6] : [7.6]) pane(p, h, (i + 0.5) * h.span / k, 0.8, y, y + 2, DARK, 0.1);
  }

  // --- il campanile ---------------------------------------------------------------------------------------------------------
  const tx = X0 + W + 4, tz = -15, R = 3.8, top = m.altezza_m - 3.4;
  box(p, [tx - R, tx + R], [0, top], [tz - R, tz + R], "#cf9066", { low: "#a26c4d", top: null });
  for (const y of [18, 23.6, top]) box(p, [tx - R - 0.35, tx + R + 0.35], [y - 0.6, y], [tz - R - 0.35, tz + R + 0.35], MARBLE, { low: shade(MARBLE, 0.6) });
  for (const h of faces([tx - R, tx + R], [tz - R, tz + R])) {
    for (const y of fine ? [19, 24.8] : [24.8]) for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 1.6, 0.95, y, y + 2.3, { color: DARK, frame: fine ? MARBLE : null, edge: 0.25, seg: fine ? 4 : 2 });
    if (fine) for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 1.6, 0.8, 13.5, 16, { color: DARK, seg: 3 });
  }
  const s = faces([tx - R, tx + R], [tz - R, tz + R]).s;
  const dial = (r, color, w) => { const q = Array.from({ length: fine ? 12 : 6 }, (_, k) => { const a = k / (fine ? 12 : 6) * Math.PI * 2; return s(s.span / 2 + r * Math.cos(a), 21 + r * Math.sin(a), w); });
    for (let i = 1; i + 1 < q.length; i++) p.tri(q[0], q[i], q[i + 1], color); };
  dial(2, "#f6f3ec", 0.5);
  drum(p, { x: tx, z: tz, n: 4, r0: (R + 0.35) * Math.SQRT2, r1: 0, y0: top, y1: m.altezza_m - 1.4, color: shade(TILE, 0.95) });
  cross(p, [tx, tz], m.altezza_m - 2.2, m.altezza_m, "#5d584f", fine ? 0.6 : 0, 0.16);
}, { turned: true });
