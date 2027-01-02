// basilica-del-redentore: la facciata bianca a timpani sovrapposti in cima alla scalinata, la grande cupola con la statua e i
// due campaniletti sottili a cono. Le regole di WORKS (works.js).
import { box, columns, cross, disc, dome, drum, faces, hall, light, line, pane, pediment, pointed, shade, work } from "../parts.js";

export default work("basilica-del-redentore", {
  lunghezza_m: 76.7, larghezza_m: 33.2, altezza_m: 55, altezza_facciata_m: 30, campanili: 2,
}, (p, fine, m) => {
  const WHITE = "#ece6da", BRICK = "#c27a5c", LEAD = "#aab2b5", DARK = "#3a3029", SHADOW = "#c9c1b2";
  const Z = m.lunghezza_m / 2, F = Z - 6, A = 14.6, N = 9.4, B = 3.6, cz = -10, seg = fine ? 4 : 2;

  // --- la scalinata ---------------------------------------------------------------------------------------------------
  for (let k = 0, n = fine ? 8 : 3; k < n; k++) box(p, [-8.5, 8.5], [k * B / n, (k + 1) * B / n], [F - 0.5, Z - k * (Z - F) / n], "#d8d1c3", { top: WHITE });

  // --- navata, cappelle e contrafforti ----------------------------------------------------------------------------------
  hall(p, [-N, N], [-4, F - 1], [0, 21, 25.5], { axis: "z", color: BRICK, tile: LEAD, over: 0.5 });
  for (const s of [-1, 1]) {
    const x = s * A, xs = s < 0 ? [x, -N] : [N, x];
    box(p, xs, [0, 13], [-3, F - 1], BRICK, { low: shade(BRICK, 0.72), top: null });
    p.quad([x, 13, -3], [x, 13, F - 1], [s * N, 15.5, F - 1], [s * N, 15.5, -3], LEAD);
    const f = s > 0 ? line([x, F - 1], [x, -3]) : line([x, -3], [x, F - 1]);
    for (let k = 0; k < (fine ? 5 : 0); k++) light(p, f, (k + 0.5) * f.span / 5, 1.5, 7, 9, { color: DARK, frame: WHITE, seg });
    // i grandi contrafforti a sperone sopra le cappelle
    for (let k = 0; k < (fine ? 6 : 3); k++) {
      const z = 0 + k * (F - 5) / (fine ? 5 : 2), t = 0.9;
      for (const dz of [-t, t]) p.quad([x, 13, z + dz], [s * N, 13, z + dz], [s * N, 21, z + dz], [s * (A - 1.4), 15.5, z + dz], BRICK);
      p.quad([s * (A - 1.4), 15.5, z - t], [s * (A - 1.4), 15.5, z + t], [s * N, 21, z + t], [s * N, 21, z - t], shade(BRICK, 1.12));
      p.quad([x, 13, z - t], [x, 13, z + t], [s * (A - 1.4), 15.5, z + t], [s * (A - 1.4), 15.5, z - t], WHITE);
    }
  }

  // --- la crociera: due absidi tonde ai lati, il presbiterio e il coro ------------------------------------------------------
  hall(p, [-N - 0.4, N + 0.4], [-28, -4], [0, 22, 26.5], { axis: "z", color: BRICK, tile: LEAD, over: 0.4 });
  for (const s of [-1, 1]) {
    const n = fine ? 10 : 5, r = 16.6 - N, pts = Array.from({ length: n + 1 }, (_, i) => { const a = i * Math.PI / n; return [s * (N + r * Math.sin(a)), cz + s * r * Math.cos(a)]; });
    for (let i = 0; i < n; i++) {
      const f = line(pts[i], pts[i + 1]);
      p.quad(f(0, 0), f(f.span, 0), f(f.span, 18), f(0, 18), [shade(BRICK, 0.72), shade(BRICK, 0.72), BRICK, BRICK]);
      p.tri(f(0, 18, 0.2), f(f.span, 18, 0.2), [s * N, 24, cz], LEAD);
      if (fine) { pane(p, f, f.span / 2, f.span / 2, 17, 18, WHITE, 0.15); if (i % 3 === 1) light(p, f, f.span / 2, 0.8, 8, 12, { color: DARK, frame: WHITE, seg }); }
    }
  }
  hall(p, [-6, 6], [-Z + 4, -28], [0, 17, 20], { axis: "z", color: BRICK, tile: LEAD, over: 0.3 });
  for (let i = 0, n = fine ? 6 : 3; i < n; i++) {
    const at = k => { const a = k * Math.PI / n; return [6 * Math.cos(a), -Z + 4 - 4 * Math.sin(a)]; };
    const f = line(at(i), at(i + 1));
    p.quad(f(0, 0), f(f.span, 0), f(f.span, 15), f(0, 15), [shade(BRICK, 0.72), shade(BRICK, 0.72), BRICK, BRICK]);
    p.tri(f(0, 15, 0.2), f(f.span, 15, 0.2), [0, 18.5, -Z + 4], LEAD);
  }

  // --- la facciata: due ordini di timpani che si intersecano -------------------------------------------------------------------
  const W = 12.6;
  box(p, [-8, 8], [0, 21], [F - 1.6, F], WHITE, { low: SHADOW });
  const f = line([-W, F], [W, F]);
  // le due ali con il mezzo timpano
  for (const s of [-1, 1]) {
    const a = s * 8, b = s * W, z = F - 0.6;
    box(p, s < 0 ? [b, a] : [a, b], [0, 13.5], [F - 1.6, z], WHITE, { low: SHADOW });
    p.tri([a, 13.5, z], [b, 13.5, z], [a, 18, z], WHITE);
    p.quad([b, 13.5, z + 0.5], [a, 18, z + 0.5], [a, 19, z + 0.5], [b, 14.3, z + 0.5], "#fbf7ee");
    p.quad([b, 14.3, z + 0.5], [a, 19, z + 0.5], [a, 19, F - 1.6], [b, 14.3, F - 1.6], SHADOW);
    pane(p, f, W + s * 10.3, 2.2, 12.4, 13.5, SHADOW, 0.1);
    if (fine) light(p, f, W + s * 10.2, 1, B + 2, B + 6, { color: "#8d857a", frame: "#fbf7ee", edge: 0.3, w: -0.4, seg });
  }
  // il timpano maggiore su due semicolonne e due lesene
  columns(p, f, { u0: W - 7, u1: W - 7 + 1, n: 1, y0: B, y1: 18.5, r: 0.9, w: 0.4, sides: fine ? 8 : 4, color: "#fbf7ee" });
  for (const d of [-3.4, 3.4, 7]) columns(p, f, { u0: W + d, u1: W + d + 1, n: 1, y0: B, y1: 18.5, r: 0.9, w: 0.4, sides: fine ? 8 : 4, color: "#fbf7ee" });
  box(p, [-8.4, 8.4], [18.5, 20], [F - 0.4, F + 1.2], "#f7f2e8", { low: SHADOW });
  pediment(p, f, W - 8.4, W + 8.4, 20, 4.6, { color: "#fbf7ee", edge: 0.8, out: 1.2, back: 1.4, field: SHADOW });
  light(p, f, W, 2, B, 10.5, { color: DARK, frame: "#fbf7ee", edge: 0.5, seg });
  pediment(p, f, W - 3, W + 3, 13.2, 2, { color: "#fbf7ee", edge: 0.5, out: 0.5, field: SHADOW });
  // l'attico e il timpano del tetto
  box(p, [-7.4, 7.4], [21, 26], [F - 3.6, F - 1.8], WHITE, { low: SHADOW });
  const g = line([-9.6, F - 3.8], [9.6, F - 3.8]);
  p.tri(g(0, 21, 0), g(19.2, 21, 0), g(9.6, m.altezza_facciata_m - 0.5, 0), WHITE);
  pediment(p, g, 0, 19.2, 25.6, m.altezza_facciata_m - 25.6, { color: "#fbf7ee", edge: 0.7, out: 0.4, field: SHADOW });
  if (fine) for (const [x, y] of [[0, 30], [-7, 26], [7, 26], [-12, 14.3], [12, 14.3]]) drum(p, { x, z: F - (y > 20 ? 3.6 : 1), n: 4, r0: 0.6, r1: 0.25, y0: y - 0.2, y1: y + 2.6, color: "#d9d3c7" });

  // --- la cupola -------------------------------------------------------------------------------------------------------------
  const n = fine ? 16 : 8;
  drum(p, { z: cz, n, r0: 10.4, y0: 22, y1: 32, color: BRICK, top: null });
  drum(p, { z: cz, n, r0: 10.9, y0: 31, y1: 32.4, color: WHITE, top: WHITE });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), r = 10.3;
    light(p, line([r * s - c, cz + r * c + s], [r * s + c, cz + r * c - s]), 1, 0.9, 26.5, 29, { color: DARK, frame: WHITE, edge: 0.25, seg });
  }
  dome(p, { z: cz, y: 32.4, n, profile: pointed(10.2, 2, 11.6, 0.05, fine ? 7 : 3), panel: LEAD });
  drum(p, { z: cz, n: 8, r0: 2.2, y0: 43.6, y1: 48, color: WHITE, top: null });
  dome(p, { z: cz, y: 48, n: 8, profile: fine ? [[2.6, 0], [2, 1.6], [0.5, 2.6]] : [[2.6, 0], [0.5, 2.6]], panel: LEAD });
  drum(p, { z: cz, n: 4, r0: 0.7, r1: 0.35, y0: 50.5, y1: m.altezza_m, color: "#c8c0ae" });

  // --- i due campaniletti tondi col cono ---------------------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const x = s * 9.6, z = cz - 10.5, q = fine ? 10 : 5;
    drum(p, { x, z, n: q, r0: 2.1, y0: 0, y1: 35, color: BRICK, top: null });
    drum(p, { x, z, n: q, r0: 2.6, y0: 34.4, y1: 35.4, color: WHITE });
    drum(p, { x, z, n: q, r0: 1.8, y0: 35.4, y1: 38.8, color: WHITE, top: null });
    if (fine) for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = Math.cos(a), t = Math.sin(a), r = 1.82;
      light(p, line([x + r * t - c * 0.6, z + r * c + t * 0.6], [x + r * t + c * 0.6, z + r * c - t * 0.6]), 0.6, 0.45, 35.9, 37.6, { color: DARK, seg }); }
    drum(p, { x, z, n: q, r0: 2.3, r1: 0, y0: 38.8, y1: 46.5, color: LEAD });
    cross(p, [x, z], 46, 48, "#9a8a5e", fine ? 0.5 : 0, 0.15);
  }
}, { turned: true });
