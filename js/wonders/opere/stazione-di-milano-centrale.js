// stazione-di-milano-centrale: il fronte bianco largo e monumentale coi tre grandi varchi e i cavalli alati, e dietro le cinque
// volte di ferro e vetro, la centrale la più alta. Le regole di WORKS (works.js).
import { arc, box, columns, line, moved, pane, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("stazione-di-milano-centrale", {
  larghezza_m: 200, lunghezza_m: 220, altezza_m: 42, altezza_volta_m: 33.3, luce_volta_m: 72, volte: 5, pegasi: 2,
}, (p, fine, m) => {
  const STONE = "#e3dfd2", PALE = "#f0ede2", SHADE = "#b9b4a6", DARK = "#36343a", ROOF = "#a5a29b", GLASS = "#8fa0a8", IRON = "#575f66", RIB = "#d3d9da", PAVE = "#a79f92";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, H = m.altezza_m, F = Z - 4, back = F - 50, C = 35;

  // --- il corpo centrale: tre varchi fra le colonne giganti, la trabeazione e l'attico coi cavalli alati -----------------
  box(p, [-C, C], [0, 27], [back, F], STONE, { low: shade(STONE, 0.8), top: ROOF });
  box(p, [-C - 1, C + 1], [24.5, 28], [back, F + 2], PALE, { low: shade(STONE, 0.72), top: STONE });
  box(p, [-C + 2, C - 2], [28, H - 3], [back + 6, F - 2], STONE, { low: shade(STONE, 0.9), top: ROOF });
  for (const [a, b] of [[-C + 5, -14], [-10.5, 10.5], [14, C - 5]]) box(p, [a, b], [H - 3, H], [back + 10, F - 3], PALE, { low: shade(STONE, 0.9), top: ROOF });
  const front = line([-C, F], [C, F]), attic = line([-C + 2, F - 2], [C - 2, F - 2]);
  for (const k of [-1, 0, 1]) pane(p, front, C + k * 19.5, 6.6, 0, 19, DARK, 0.15);
  for (const u of [-29.5, -10, 10, 29.5]) {
    columns(p, front, { u0: C + u - 1.8, u1: C + u + 1.8, n: 1, last: true, y0: 0, y1: 24.5, w: 1.2, r: 1.1, sides: fine ? 6 : 3, color: PALE, low: SHADE });
  }
  for (let k = -3; k <= 3; k++) pane(p, attic, C - 2 + k * 8.4, 2.4, 31, 36, DARK, 0.15);
  pane(p, attic, C - 2, C - 2, 28.2, 29.4, PALE, 0.4);
  // il cavallo alato: corpo, collo e testa, zampe e le due ali alzate
  [-1, 1].slice(0, m.pegasi).forEach(s => p.within(([x, y, z]) => [s * (C - 5.5 + x * 1.7), 28 + y * 1.27, F - 1 + z * 1.5], () => {
    const c = "#c9c3b2";
    box(p, [-2.2, 2.2], [0, 2], [-1.6, 1.6], SHADE, { top: SHADE });
    box(p, [-1.6, 1.4], [3.6, 6], [-0.8, 0.8], c, { top: PALE });
    box(p, [0.7, 2.2], [5.6, 8.6], [-0.5, 0.5], c, { top: PALE });
    box(p, [1.4, 3], [7.6, 9], [-0.45, 0.45], c, { top: PALE });
    for (const x of [-1.3, 0.8]) box(p, [x, x + 0.5], [2, 3.6], [-0.4, 0.4], c, { top: null });
    for (const z of [-0.9, 0.9]) p.tri([-1.4, 5.6, z], [0.9, 5.8, z], [-3, 11, z * 2.2], PALE);
  }));

  // --- le due ali e i padiglioni agli estremi ----------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const xs = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    box(p, xs(C, X - 20), [0, 23], [back, F - 9], STONE, { low: shade(STONE, 0.8), top: ROOF });
    box(p, xs(X - 20, X - 1), [0, 27], [back, F - 2], STONE, { low: shade(STONE, 0.8), top: ROOF });
    box(p, xs(X - 21, X), [24.5, 27.5], [back, F - 1], PALE, { low: shade(STONE, 0.72), top: ROOF });
    box(p, xs(C, X - 20), [20.5, 22], [F - 10, F - 8], PALE, { low: shade(STONE, 0.72), top: PALE });
    const wing = line([xs(C, X - 20)[0], F - 9], [xs(C, X - 20)[1], F - 9]), end = line([xs(X - 20, X - 1)[0], F - 2], [xs(X - 20, X - 1)[1], F - 2]);
    const n = fine ? 6 : 3;
    for (let k = 0; k < n; k++) {
      arched(p, wing, (k + 0.5) * wing.span / n, wing.span / n * 0.28, 0, 9, { seg: fine ? 5 : 2, color: DARK });
      pane(p, wing, (k + 0.5) * wing.span / n, wing.span / n * 0.24, 13, 19, DARK, 0.12);
    }
    if (fine) columns(p, wing, { n, last: true, y0: 10.5, y1: 20.5, w: 0.5, r: 0.7, sides: 4, half: true, color: PALE, low: SHADE });
    arched(p, end, end.span / 2, 4.4, 0, 12, { seg: fine ? 6 : 2, color: DARK });
    for (const u of [0.25, 0.5, 0.75]) pane(p, end, end.span * u, 1.5, 19, 22.5, DARK, 0.12);
    const flank = s > 0 ? line([X - 1, F - 2], [X - 1, back]) : line([-X + 1, back], [-X + 1, F - 2]);
    for (let k = 0; k < (fine ? 7 : 2); k++) pane(p, flank, (k + 0.5) * flank.span / (fine ? 7 : 2), 1.8, 4, 20, shade(DARK, 1.3), 0.12);
  }

  // --- le cinque volte sopra i binari ------------------------------------------------------------------------------------
  const B = back, A = -Z, mid = m.luce_volta_m / 2, side = 44.9, last = X - mid - side;
  const bays = [[-mid, mid, 8, m.altezza_volta_m], [mid, mid + side, 8, 22], [-mid - side, -mid, 8, 22], [mid + side, mid + side + last, 8, 15],
    [-X, -mid - side, 8, 15]].slice(0, m.volte);
  p.quad([-X, 0.2, B], [X, 0.2, B], [X, 0.2, A], [-X, 0.2, A], PAVE);
  for (const [a, b, spring, top] of bays) {
    const seg = fine ? 10 : 5, pts = arc(a, b, spring, top - spring, seg), rise = top - spring;
    const tone = y => shade(GLASS, 0.78 + 0.34 * (y - spring) / rise);
    for (let i = 0; i < seg; i++) {
      const [q, t] = [pts[i], pts[i + 1]];
      p.quad([...q, B], [...t, B], [...t, A], [...q, A], tone((q[1] + t[1]) / 2));
      // il timpano di ferro e vetro in fondo
      p.tri([...q, A], [...t, A], [(a + b) / 2, spring, A], shade(IRON, 0.85));
    }
    p.quad([a, 0, A], [b, 0, A], [b, spring, A], [a, spring, A], shade(DARK, 1.2));
    const ribs = fine ? 8 : 2;
    for (let k = 0; k <= ribs; k++) {
      const z = A + 0.1 + k * (B - A - 1.6) / ribs;
      for (let i = 0; i < seg; i++) {
        const [q, t] = [pts[i], pts[i + 1]];
        p.quad([q[0], q[1] + 0.06, z], [t[0], t[1] + 0.06, z], [t[0], t[1] + 0.06, z + 1.4], [q[0], q[1] + 0.06, z + 1.4], IRON);
      }
    }
    // il lucernario lungo il colmo
    const m2 = (a + b) / 2, half = (b - a) * 0.09;
    if (fine) p.quad([m2 - half, top + 0.02, A], [m2 + half, top + 0.02, A], [m2 + half, top + 0.02, B], [m2 - half, top + 0.02, B], RIB);
  }
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([X, B], [X, A]) : line([-X, A], [-X, B]);
    wall(p, f, { y0: 0, y1: 8, color: SHADE });
  }
}, { turned: true });
