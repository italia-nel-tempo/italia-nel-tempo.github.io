// arco-di-augusto-aosta: un solo grande fornice fra semicolonne corinzie, il fregio, il basso tetto d'ardesia a quattro
// spioventi e il crocifisso appeso sotto la volta.
import { arc, box, column, drum, ghiera, line, pane, roof, shade, slab, work } from "../parts.js";

const STONE = "#a59880", TRIM = "#bbad92", SLATE = "#56544f", SHADOW = "#6f624e", WOOD = "#33261b";

export default work("arco-di-augusto-aosta", {
  larghezza_m: 19.4, profondita_m: 8.6, altezza_m: 16, fornice_alto_m: 11.4, fornice_largo_m: 8.6, semicolonne: 10,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, r = m.fornice_largo_m / 2;
  const X = W - 0.65, Z = D - 0.65, spring = m.fornice_alto_m - r, PLINTH = 3.4, TOP = 12.6, seg = fine ? 16 : 5;
  const ledge = (x, z, y0, y1, c = TRIM) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.66) });

  // i due piloni e l'arco
  slab(p, { outline: [[-X, 0], [-r, 0], ...arc(-r, r, spring, r, seg), [r, 0], [X, 0], [X, TOP], [-X, TOP]], z: [-Z, Z],
    color: y => shade(STONE, 0.76 + 0.24 * Math.min(1, y / 7)), reveal: shade(STONE, 0.6), cut: (a, b) => a[1] > 0 || b[1] > 0 });
  // i basamenti, con lo zoccolo in basso e la cornice in cima
  for (const s of [-1, 1]) {
    const xs = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
    box(p, xs(r, W), [0, 0.9], [-D, D], shade(STONE, 0.7));
    box(p, xs(r, W - 0.2), [0.9, PLINTH - 0.45], [-D + 0.15, D - 0.15], shade(STONE, 0.86));
    box(p, xs(r, W), [PLINTH - 0.45, PLINTH], [-D, D], shade(TRIM, 0.94), { low: shade(TRIM, 0.6) });
    if (fine) box(p, xs(r - 0.25, r), [spring - 0.5, spring], [-Z - 0.1, Z + 0.1], TRIM, { low: shade(TRIM, 0.6) });
  }
  // trabeazione, cornicione e tetto a quattro spioventi
  ledge(X + 0.1, Z + 0.1, TOP, 13.1);
  ledge(X, Z, 13.1, 14, STONE);
  ledge(W - 0.15, D - 0.1, 14, 14.65);
  roof(p, [-W + 0.15, W - 0.15], [-D + 0.1, D - 0.1], [14.65, H], { hip: 3.6, color: SLATE, low: shade(SLATE, 0.85) });

  const columnAt = (x, z) => {
    if (!fine) { box(p, [x - 0.55, x + 0.55], [PLINTH, TOP], [z - 0.55, z + 0.55], TRIM, { low: shade(TRIM, 0.7) }); return; }
    column(p, x, z, { y0: PLINTH, y1: TOP - 1.1, r0: 0.62, r1: 0.55, n: 10, flute: 0.86, color: TRIM });
    drum(p, { x, z, n: 8, r0: 0.55, r1: 0.65, y0: TOP - 1.1, y1: TOP, color: shade(TRIM, 1.06), low: SHADOW, top: null });
  };
  for (const s of [-1, 1]) {
    for (const x of [-8.15, -5.45, 5.45, 8.15]) columnAt(x, s * Z);
    columnAt(s * X, 0);
  }
  for (const f of [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])]) {
    ghiera(p, f, X, r, spring, { edge: 0.9, seg, color: TRIM, w: 0.14 });
    if (!fine) continue;
    ghiera(p, f, X, r + 0.28, spring, { edge: 0.16, seg, color: SHADOW, w: 0.18 });
    for (let k = 0; k < 17; k++) pane(p, f, 0.7 + k * (2 * X - 1.4) / 16, 0.2, 13.15, 13.95, SHADOW, 0.12);
  }
  // il crocifisso sotto la volta, sulla sua sbarra di ferro
  box(p, [-r, r], [spring - 0.05, spring + 0.15], [-0.1, 0.1], "#3a3632");
  box(p, [-0.24, 0.24], [spring + 0.15, spring + 3.6], [-0.15, 0.15], WOOD);
  box(p, [-1.35, 1.35], [spring + 2.4, spring + 2.85], [-0.15, 0.15], WOOD);
  if (fine) for (const s of [-1, 1]) box(p, [-0.22, 0.22], [spring + 1, spring + 2.4], s > 0 ? [0.15, 0.25] : [-0.25, -0.15], "#c7ab85");
}, { turned: true });
