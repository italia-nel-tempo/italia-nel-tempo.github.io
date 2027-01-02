// arco-di-traiano-ancona: l'arco di marmo alto e stretto, con un solo fornice fra coppie di colonne corinzie, l'attico
// con l'iscrizione, sopra il suo podio con la scalinata.
import { arc, box, column, drum, ghiera, line, pane, shade, slab, work } from "../parts.js";

const MARBLE = "#d8d4c8", WHITE = "#ebe8de", STEP = "#cac4b4", SHADOW = "#8d877b", INK = "#6f6a60";

export default work("arco-di-traiano-ancona", {
  larghezza_m: 11.3, profondita_m: 12, altezza_m: 18.5, fornice_largo_m: 3, colonne: 8, fornici: 1,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, r = m.fornice_largo_m / 2;
  const Y = 5, back = -D, face = -D + 3.4, seg = fine ? 14 : 5, low = c => shade(c, 0.72);
  const mid = (back + face) / 2, deep = (face - back) / 2;
  const ledge = (x, grow, y0, y1, c) => box(p, [-x, x], [y0, y1], [back - 0, face + grow], c, { low: shade(c, 0.66) });

  // il podio sotto l'arco e la scalinata coi due muretti
  box(p, [-W, W], [0, Y], [back, face], shade(STEP, 0.9), { low: low(STEP), top: STEP });
  const n = fine ? 16 : 6, run = D - face;
  for (let i = 0; i < n; i++) box(p, [-W + 1.1, W - 1.1], [0, Y * (1 - (i + 0.5) / n)], [face + run * i / n, face + run * (i + 1) / n], STEP, { low: low(STEP), top: shade(STEP, 1.08) });
  for (const s of [-1, 1]) {
    const x = [s * (W - 1.1), s * W].sort((a, b) => a - b), t = [shade(MARBLE, 0.8), MARBLE];
    const a = (u, y, z) => [u, y, z];
    for (const u of x) p.quad(a(u, 0, face), a(u, 0, D), a(u, 1, D), a(u, Y + 0.5, face), [t[0], t[0], t[1], t[1]]);
    p.quad(a(x[0], Y + 0.5, face), a(x[1], Y + 0.5, face), a(x[1], 1, D), a(x[0], 1, D), WHITE);
    p.quad(a(x[0], 0, D), a(x[1], 0, D), a(x[1], 1, D), a(x[0], 1, D), t[0]);
  }

  // i due piloni e l'arco stretto
  const X = W - 0.55, spring = Y + 6.6;
  slab(p, { outline: [[-X, Y], [-r, Y], ...arc(-r, r, spring, r, seg), [r, Y], [X, Y], [X, Y + 9], [-X, Y + 9]], z: [back + 0.45, face - 0.45],
    color: y => shade(MARBLE, 0.82 + 0.18 * Math.min(1, (y - Y) / 6)), reveal: shade(MARBLE, 0.62), cut: (a, b) => a[1] > Y || b[1] > Y });
  // piedistalli, colonne e capitelli sulle due fronti
  for (const s of [-1, 1]) {
    const z = mid + s * (deep - 0.42);
    for (const x of [-X + 0.25, -r - 0.55, r + 0.55, X - 0.25]) {
      box(p, [x - 0.55, x + 0.55], [Y, Y + 1.7], [z - 0.42, z + 0.42], MARBLE, { low: low(MARBLE), top: WHITE });
      if (fine) {
        column(p, x, z, { y0: Y + 1.7, y1: Y + 8.2, r0: 0.4, r1: 0.35, n: 8, flute: 0.86, color: WHITE });
        drum(p, { x, z, n: 8, r0: 0.35, r1: 0.5, y0: Y + 8.2, y1: Y + 9, color: WHITE, low: SHADOW, top: null });
      } else box(p, [x - 0.36, x + 0.36], [Y + 1.7, Y + 9], [z - 0.36, z + 0.36], WHITE, { low: low(WHITE) });
    }
    const f = s > 0 ? line([-X, face - 0.45], [X, face - 0.45]) : line([X, back + 0.45], [-X, back + 0.45]);
    ghiera(p, f, X, r, spring, { edge: 0.4, seg, color: WHITE, w: 0.1 });
    if (fine) for (const u of [-2.6, 2.6]) for (const y of [Y + 3.6, Y + 5.8]) pane(p, f, X + u, 0.55, y, y + 0.7, SHADOW, 0.08);
  }
  // trabeazione, cornicione e attico con l'iscrizione
  box(p, [-X - 0.1, X + 0.1], [Y + 9, Y + 10.2], [back + 0.05, face - 0.05], MARBLE, { low: low(MARBLE), top: null });
  box(p, [-W + 0.1, W - 0.1], [Y + 10.2, Y + 10.9], [back, face], WHITE, { low: SHADOW, top: WHITE });
  box(p, [-X + 0.4, X - 0.4], [Y + 10.9, H - 0.4], [back + 0.4, face - 0.4], MARBLE, { low: low(MARBLE), top: null });
  box(p, [-X + 0.1, X - 0.1], [H - 0.4, H], [back + 0.15, face - 0.15], WHITE, { low: SHADOW });
  for (const f of [line([-X + 0.4, face - 0.4], [X - 0.4, face - 0.4]), line([X - 0.4, back + 0.4], [-X + 0.4, back + 0.4])]) {
    pane(p, f, f.span / 2, 2.3, Y + 11.3, H - 0.7, shade(MARBLE, 0.78), 0.06);
    if (fine) for (let i = 0; i < 4; i++) pane(p, f, f.span / 2, 2, Y + 11.55 + i * 0.4, Y + 11.7 + i * 0.4, INK, 0.1);
  }
}, { turned: true });
