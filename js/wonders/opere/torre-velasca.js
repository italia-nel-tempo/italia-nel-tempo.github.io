// torre-velasca: la torre a fungo, col corpo alto più largo del fusto retto dai puntoni obliqui, il cemento rosato e il
// tetto di rame con l'attico. Le regole di WORKS (works.js).
import { box, faces, jitter, line, pane, roof, shade, work } from "../parts.js";

export default work("torre-velasca", {
  larghezza_m: 45.8, lunghezza_m: 27.7, altezza_m: 106, altezza_mensole_m: 62, sporto_m: 4.5, puntoni: 20,
}, (p, fine, m) => {
  const STONE = "#d5ac93", RIB = "#a88270", PALE = "#dfc3aa", DARK = "#4a3c38", LIT = "#8a8684", COPPER = "#86a596", GREY = "#b9b2aa";
  const W = m.larghezza_m / 2, D = m.lunghezza_m / 2, o = m.sporto_m, w = W - o, d = D - o, B = m.altezza_mensole_m, foot = B - 16, top = 90;

  // --- il fusto e il corpo alto ----------------------------------------------------------------------------------------
  box(p, [-w, w], [0, B], [-d, d], STONE, { low: shade(STONE, 0.72), top: null });
  box(p, [-W, W], [B, top], [-D, D], STONE, { low: shade(STONE, 0.92), top: GREY });
  // il sotto del fungo: fra un puntone e l'altro il corpo alto resta in ombra
  const under = faces([-w, w], [-d, d]);
  under.forEach(f => p.quad(f(0, B - 2.4, 0.05), f(f.span, B - 2.4, 0.05), f(f.span + o, B, o), f(-o, B, o), shade(STONE, 0.62)));

  // --- le finestre, sparse: alcune chiare, altre scure, qualcuna manca ---------------------------------------------------
  const windows = (f, y0, y1, cols, rows, seed) => {
    const step = f.span / cols, tall = (y1 - y0) / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const k = seed + i * 13 + j * 31;
      if (jitter(k) < 0.14) continue;
      pane(p, f, (i + 0.5) * step, step * (jitter(k + 1) < 0.3 ? 0.4 : 0.27), y0 + j * tall + tall * 0.22, y0 + j * tall + tall * 0.8,
        jitter(k + 2) < 0.22 ? LIT : DARK, 0.1);
    }
  };
  const low = faces([-w, w], [-d, d]), high = faces([-W, W], [-D, D]);
  low.forEach((f, s) => {
    if (fine) windows(f, 4, foot, s % 2 ? 5 : 10, 13, s * 97);
    else for (let j = 0; j < 7; j++) pane(p, f, f.span / 2, f.span / 2 - 1.5, 5 + j * 6.6, 7.8 + j * 6.6, shade(STONE, 0.6), 0.08);
  });
  high.forEach((f, s) => {
    if (fine) windows(f, B + 1.5, top - 1, s % 2 ? 7 : 12, 7, 500 + s * 89);
    else for (let j = 0; j < 4; j++) pane(p, f, f.span / 2, f.span / 2 - 1.5, B + 3 + j * 6.4, B + 5.8 + j * 6.4, shade(STONE, 0.58), 0.08);
    pane(p, f, f.span / 2, f.span / 2, top - 0.8, top, PALE, 0.25);
  });

  // --- i puntoni: salgono dritti sul fusto e poi si piegano in fuori fino al corpo alto --------------------------------------
  let left = m.puntoni;
  low.forEach((f, s) => {
    const n = s % 2 ? 4 : 6;
    for (let k = 0; k < n && left > 0; k++, left--) {
      const u = (k + 0.5) * f.span / n, half = 0.6;
      // dove il puntone tocca il corpo alto: più in fuori verso gli spigoli
      const head = u + (u / f.span - 0.5) * 2 * o * 0.6;
      const path = [[u, 0, 0.7], [u, foot, 0.7], [head, B, o + 0.2], [head, B + 2.5, o + 0.2]];
      // la costola che continua sul corpo alto, sopra il puntone
      if (fine) pane(p, high[s], head + o, 0.4, B + 2.5, top, RIB, 0.18);
      for (let i = 0; i + 1 < path.length; i++) {
        const [[a, ya, wa], [b, yb, wb]] = [path[i], path[i + 1]];
        if (!fine && i === 2) continue;
        p.quad(f(a - half, ya, wa), f(a + half, ya, wa), f(b + half, yb, wb), f(b - half, yb, wb), i ? PALE : shade(PALE, 0.86));
        if (fine) for (const e of [-half, half]) p.quad(f(a + e, ya, 0), f(a + e, ya, wa), f(b + e, yb, wb), f(b + e, yb, 0), RIB);
      }
    }
  });

  // --- il tetto di rame a falde, l'attico e i volumi in cima -------------------------------------------------------------
  const inW = W - 3, inD = D - 3;
  const eaves = faces([-W, W], [-D, D]), ridge = faces([-inW, inW], [-inD, inD]);
  eaves.forEach((f, s) => p.quad(f(0, top, 0), f(f.span, top, 0), ridge[s](ridge[s].span, 97, 0), ridge[s](0, 97, 0), shade(COPPER, s % 2 ? 0.9 : 1)));
  box(p, [-inW, inW], [96.9, 100], [-inD, inD], STONE, { low: shade(STONE, 0.9), top: COPPER });
  box(p, [-14, 14], [100, 103], [-5.6, 5.6], STONE, { top: GREY });
  for (const s of [-1, 1]) box(p, s < 0 ? [-14, -8] : [8, 14], [103, m.altezza_m], [-4, 4], shade(STONE, 0.94), { top: GREY });
  if (fine) for (const f of faces([-inW, inW], [-inD, inD])) for (let k = 0; k < 10; k++) pane(p, f, (k + 0.5) * f.span / 10, f.span / 34, 97.6, 99.4, DARK, 0.1);
}, { turned: true });
