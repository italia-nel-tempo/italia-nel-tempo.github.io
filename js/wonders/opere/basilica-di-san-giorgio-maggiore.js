// basilica-di-san-giorgio-maggiore: la facciata bianca con le quattro colonne giganti e il timpano, la cupola di piombo e il
// campanile di mattoni con la cella bianca e la cuspide verde. Le regole di WORKS (works.js).
import { box, cross, disc, dome, drum, faces, hall, light, line, pane, pediment, pointed, shade, work } from "../parts.js";

export default work("basilica-di-san-giorgio-maggiore", {
  lunghezza_m: 88.3, larghezza_m: 57.1, altezza_m: 75, altezza_facciata_m: 27, colonne: 4,
}, (p, fine, m) => {
  const WHITE = "#eeeae0", SHADOW = "#cbc5b8", BRICK = "#b4735a", ROOF = "#a96a52", LEAD = "#9aa0a0", STONE = "#d8d0bf", GREEN = "#78a892", DARK = "#352c24";
  const Z = m.lunghezza_m / 2, A = 2.7, F = Z - 2.2, cz = 8.8, seg = fine ? 4 : 2;

  // --- navata, navatelle, transetto con le due testate tonde -------------------------------------------------------------
  hall(p, [A - 8.2, A + 8.2], [-10, F - 1], [0, 22, 26.4], { axis: "z", color: BRICK, tile: ROOF, over: 0.4 });
  for (const s of [-1, 1]) {
    const x = A + s * 17.4, from = A + s * 8.2;
    box(p, [Math.min(x, from), Math.max(x, from)], [0, 14], [-9, F - 1.6], BRICK, { low: shade(BRICK, 0.74), top: null });
    p.quad([x, 14, -9], [x, 14, F - 1.6], [from, 19, F - 1.6], [from, 19, -9], ROOF);
    const f = s > 0 ? line([x, F - 2], [x, 17]) : line([x, 17], [x, F - 2]);
    for (let k = 0; fine && k < 3; k++) light(p, f, (k + 0.5) * f.span / 3, 2.2, 7, 7.5, { color: DARK, frame: STONE, seg });
  }
  hall(p, [A - 18.5, A + 18.5], [0.6, 17], [0, 22, 26.4], { axis: "x", color: BRICK, tile: ROOF, over: 0.3 });
  const apse = (cx, z, r, from, h, n) => {
    const at = k => { const a = from + k * Math.PI / n; return [cx + r * Math.cos(a), z - r * Math.sin(a)]; };
    for (let i = 0; i < n; i++) {
      const f = line(at(i), at(i + 1));
      p.quad(f(0, 0), f(f.span, 0), f(f.span, h), f(0, h), [shade(BRICK, 0.74), shade(BRICK, 0.74), BRICK, BRICK]);
      p.tri(f(0, h, 0.2), f(f.span, h, 0.2), [cx, h + 4, z], LEAD);
      if (fine && i % 2 === 1) light(p, f, f.span / 2, 0.8, h - 9, h - 5, { color: DARK, frame: STONE, edge: 0.25, seg });
    }
  };
  apse(A - 18.5, cz, 7.3, Math.PI / 2, 22, fine ? 8 : 4);
  apse(A + 18.5, cz, 7.3, -Math.PI / 2, 22, fine ? 8 : 4);

  // --- presbiterio, coro, sagrestie e le due torrette ---------------------------------------------------------------------------
  hall(p, [A - 9, A + 9], [-36.6, -10], [0, 22, 26.6], { axis: "z", color: BRICK, tile: ROOF, over: 0.3 });
  apse(A, -36.6, 7.5, 0, 19, fine ? 8 : 4);
  hall(p, [-28.5, A - 9], [-29.8, -17], [0, 14, 18], { color: BRICK, tile: ROOF, over: 0 });
  hall(p, [A + 9, 28.5], [-22, -6], [0, 14, 18], { color: BRICK, tile: ROOF, over: 0 });
  hall(p, [15, 28.5], [-32.4, -22], [0, 13, 16], { color: BRICK, tile: ROOF, over: 0 });
  for (const s of [-1, 1]) {
    const x = A + s * 7.2, z = -21;
    drum(p, { x, z, n: 6, r0: 1.7, y0: 20, y1: 30, color: STONE, top: null });
    drum(p, { x, z, n: 6, r0: 2, r1: 0, y0: 30, y1: 34, color: LEAD });
  }

  // --- la cupola ------------------------------------------------------------------------------------------------------------------
  const n = fine ? 16 : 8;
  drum(p, { x: A, z: cz, n, r0: 8.4, y0: 24, y1: 31, color: BRICK, top: null });
  drum(p, { x: A, z: cz, n, r0: 8.9, y0: 30.2, y1: 31.4, color: STONE, top: STONE });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), r = 8.35;
    light(p, line([A + r * s - c, cz + r * c + s], [A + r * s + c, cz + r * c - s]), 1, 0.8, 27, 28.8, { color: DARK, frame: STONE, edge: 0.25, seg });
  }
  dome(p, { x: A, z: cz, y: 31.4, n, profile: pointed(8.2, 1.6, 9.2, 0.05, fine ? 7 : 3), panel: LEAD });
  drum(p, { x: A, z: cz, n: 8, r0: 1.9, y0: 40, y1: 43.6, color: STONE, top: null });
  dome(p, { x: A, z: cz, y: 43.6, n: 8, profile: fine ? [[2.2, 0], [1.7, 1.4], [0.4, 2.3]] : [[2.2, 0], [0.4, 2.3]], panel: LEAD });
  cross(p, [A, cz], 45.6, 48.5, "#9a8a5e", fine ? 0.7 : 0, 0.22);

  // --- il campanile ------------------------------------------------------------------------------------------------------------------
  const x = -20, z = -33.4, r = 4.4, q = Math.PI / 4;
  box(p, [x - r, x + r], [0, 44], [z - r, z + r], BRICK, { low: shade(BRICK, 0.72), top: null });
  box(p, [x - r - 0.5, x + r + 0.5], [43.4, 45.4], [z - r - 0.5, z + r + 0.5], WHITE);
  box(p, [x - r + 0.4, x + r - 0.4], [45.4, 53], [z - r + 0.4, z + r - 0.4], WHITE, { low: SHADOW, top: null });
  for (const f of faces([x - r + 0.4, x + r - 0.4], [z - r + 0.4, z + r - 0.4])) {
    for (const d of fine ? [-2.3, 0, 2.3] : [0]) light(p, f, f.span / 2 + d, fine ? 0.85 : 2.5, 46.4, 50.4, { color: DARK, seg });
    if (fine) pane(p, f, f.span / 2, 0.25, 8, 40, shade(BRICK, 0.72), 0.12);
  }
  box(p, [x - r - 0.3, x + r + 0.3], [53, 54.4], [z - r - 0.3, z + r + 0.3], WHITE);
  drum(p, { x, z, n: 8, r0: 3.1, y0: 54.4, y1: 59, color: WHITE, top: null });
  if (fine) for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), d = 2.9;
    light(p, line([x + d * s - c, z + d * c + s], [x + d * s + c, z + d * c - s]), 1, 0.6, 55.2, 57.4, { color: DARK, seg });
  }
  drum(p, { x, z, n: 8, r0: 3.5, r1: 0.45, y0: 59, y1: 71.5, color: GREEN });
  drum(p, { x, z, n: 4, r0: 0.7, r1: 0.35, y0: 71.2, y1: m.altezza_m, color: "#6d6250", turn: q });

  // --- la facciata: ordine gigante, quattro colonne sui plinti e i due mezzi timpani --------------------------------------------
  const W = 17.4, C = 9.2;
  for (let k = 0; k < 3; k++) box(p, [A - C - 1, A + C + 1], [k * 0.4, (k + 1) * 0.4], [F - 0.5, Z - k * 0.7], "#d9d3c6", { top: WHITE });
  box(p, [A - C, A + C], [0, 21], [F - 1.8, F], WHITE, { low: SHADOW });
  const f = line([A - W, F], [A + W, F]);
  for (const s of [-1, 1]) {
    const a = A + s * C, b = A + s * W, zz = F - 0.7;
    box(p, s < 0 ? [b, a] : [a, b], [0, 13.5], [F - 1.8, zz], WHITE, { low: SHADOW });
    p.tri([a, 13.5, zz], [b, 13.5, zz], [a, 19, zz], WHITE);
    p.quad([b, 13.5, zz + 0.6], [a, 19, zz + 0.6], [a, 20.2, zz + 0.6], [b, 14.7, zz + 0.6], "#fbf8f0");
    p.quad([b, 14.7, zz + 0.6], [a, 20.2, zz + 0.6], [a, 20.2, F - 1.8], [b, 14.7, F - 1.8], SHADOW);
    p.quad([a, 12.2, zz + 0.4], [b, 12.2, zz + 0.4], [b, 13.4, zz + 0.4], [a, 13.4, zz + 0.4], SHADOW);
    for (const u of [10.8, 16.4]) box(p, [A + s * u - 0.6, A + s * u + 0.6], [0, 12.2], [zz, zz + 0.5], "#f8f5ec", { low: SHADOW });
    if (fine) { light(p, f, W + s * 13.6, 1.1, 3.4, 7.8, { color: "#a59d90", frame: "#fbf8f0", edge: 0.35, w: -0.5, seg }); pane(p, f, W + s * C * 0.6, 0.8, 7, 11.4, "#a59d90", 0.15); }
  }
  for (const u of [-7.8, -3.3, 3.3, 7.8].slice(0, m.colonne)) {
    box(p, [A + u - 1.25, A + u + 1.25], [0, 4.6], [F - 0.2, F + 1.7], "#f4f1e8", { low: SHADOW });
    drum(p, { x: A + u, z: F + 0.6, n: fine ? 10 : 4, r0: 1, r1: 0.85, y0: 4.6, y1: 19, color: "#fbf8f0", low: SHADOW, top: null });
  }
  box(p, [A - C - 0.4, A + C + 0.4], [19, 21.4], [F - 0.4, F + 1.8], "#f8f5ec", { low: SHADOW });
  pediment(p, f, W - C - 0.4, W + C + 0.4, 21.4, m.altezza_facciata_m - 21.4, { color: "#fbf8f0", edge: 0.9, out: 1.8, back: 1.8, field: SHADOW });
  light(p, f, W, 2, 1.2, 9.6, { rise: 0.1, color: DARK, frame: "#fbf8f0", edge: 0.6, seg });
  if (fine) {
    disc(p, f, W, 23.5, 0.8, DARK, 0.2, 10);
    for (const [u, y] of [[0, 26.6], [-C, 21.6], [C, 21.6], [-W + 0.6, 14.4], [W - 0.6, 14.4]]) drum(p, { x: A + u, z: F - 0.6, n: 4, r0: 0.55, r1: 0.2, y0: y, y1: y + 2.4, color: "#d9d3c7" });
  }
}, { turned: true });
