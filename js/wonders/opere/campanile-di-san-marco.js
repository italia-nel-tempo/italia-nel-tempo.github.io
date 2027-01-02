// campanile-di-san-marco: il fusto quadrato di mattoni, la cella bianca a quattro archi per lato, il dado di mattoni e la cuspide
// verde con l'angelo d'oro; ai piedi, verso la basilica, la Loggetta di marmo a tre archi. Sta come nel mondo: la Loggetta guarda
// a est. I pezzi comuni sono in parts.js.
import { arcade, band, box, disc, drum, faces, light, moved, pane, rail, shade, wall, work } from "../parts.js";

const BRICK = "#b5664a", STONE = "#ece7dc", ROSE = "#d9b3a0", DARK = "#33271f", COPPER = "#8cc0a8", GOLD = "#edb93c";

export default work("campanile-di-san-marco", {
  altezza_m: 98.6, lato_m: 12, fusto_m: 50, lunghezza_m: 23.6, larghezza_m: 15.2, archi_cella: 4, archi_loggetta: 3,
}, (p, fine, m) => p.within(moved(-4.62, 0, 1.63), () => p.within(moved(0, 0, 0, 0.34), () => {
  const S = m.lato_m / 2, SHAFT = m.fusto_m, TOP = m.altezza_m;
  const sq = (half, y0, y1, color, extra) => box(p, [-half, half], [y0, y1], [-half, half], color, extra);
  const ledge = (half, y0, y1, color = STONE) => sq(half, y0, y1, color, { low: shade(color, 0.7), top: shade(color, 1.05) });
  // il fusto con le lesene e le finestrelle
  sq(S, 0, SHAFT, BRICK, { low: shade(BRICK, 0.72), top: null });
  faces([-S, S], [-S, S]).forEach((f, k) => {
    for (const u of fine ? [0.24, 0.41, 0.59, 0.76] : [0.33, 0.67]) pane(p, f, u * f.span, fine ? 0.45 : 0.6, 2, SHAFT - 1.5, shade(BRICK, 0.76), 0.06);
    if (fine && !k) for (let i = 0; i < 6; i++) light(p, f, 0.13 * f.span, 0.32, 12 + i * 6.4, 13.3 + i * 6.4, { color: DARK, frame: STONE, edge: 0.2, seg: 3 });
    // le arcatelle di pietra in cima al fusto
    wall(p, f, { y0: SHAFT, y1: SHAFT + 3.6, w: 0.1, color: STONE, low: shade(STONE, 0.85) });
    if (fine) for (let i = 0; i < 4; i++) light(p, f, (i + 0.5) / 4 * f.span, 1.15, SHAFT, SHAFT + 1.4, { color: BRICK, w: 0.2, seg: 4 });
  });
  // la cella campanaria
  const y0 = SHAFT + 3.6, y1 = y0 + 11;
  ledge(S + 0.8, y0, y0 + 1);
  const cell = faces([-S, S], [-S, S]);
  for (const f of cell) {
    if (fine) arcade(p, f, { n: m.archi_cella, y0: y0 + 1, y1: y1 - 1.2, open: 0.66, sill: y0 + 2, spring: y0 + 6.6, rise: 0.99, seg: 5, depth: 1.1,
      color: STONE, dark: DARK });
    else {
      wall(p, f, { y0: y0 + 1, y1: y1 - 1.2, color: STONE });
      for (let i = 0; i < m.archi_cella; i++) pane(p, f, (i + 0.5) / m.archi_cella * f.span, 0.95, y0 + 2, y0 + 7.4, DARK, 0.08);
    }
  }
  ledge(S + 0.9, y1 - 1.2, y1);
  // il dado di mattoni col leone o la Giustizia in un riquadro bianco
  const A = S - 0.9, y2 = y1 + 9;
  if (fine) for (const f of faces([-S - 0.4, S + 0.4], [-S - 0.4, S + 0.4])) rail(p, f, { y: y1, h: 1.2, n: 12, color: STONE });
  sq(A, y1, y2, BRICK, { top: null });
  faces([-A, A], [-A, A]).forEach((f, k) => {
    for (const u of [0.4, f.span - 0.4]) pane(p, f, u, 0.4, y1, y2, STONE, 0.12);
    pane(p, f, f.span / 2, f.span / 2, y2 - 1.1, y2, STONE, 0.14);
    if (!fine) { pane(p, f, f.span / 2, 1.4, y1 + 2, y1 + 5.5, STONE, 0.16); return; }
    const u = f.span / 2;
    // Giustizia a nord e a sud, leone alato a est e a ovest
    if (k % 2) {
      pane(p, f, u, 2, y1 + 2.4, y1 + 4.4, STONE, 0.18); disc(p, f, u + 1.5, y1 + 5, 0.95, STONE, 0.22, 7); pane(p, f, u - 0.6, 0.8, y1 + 4.4, y1 + 6.2, STONE, 0.2);
    } else {
      pane(p, f, u, 0.75, y1 + 1.8, y1 + 5.6, STONE, 0.18); disc(p, f, u, y1 + 6.2, 0.75, STONE, 0.22, 7);
      for (const s of [-1, 1]) disc(p, f, u + s * 1.5, y1 + 2.9, 0.85, STONE, 0.2, 6);
    }
  });
  ledge(S - 0.2, y2, y2 + 1.4);
  // la cuspide di rame coi quattro spigoli di pietra
  const base = y2 + 1.4, tip = TOP - 4.6, R = (S - 0.9) * Math.SQRT2;
  drum(p, { n: 4, r0: R, r1: 0.7, y0: base, y1: tip, color: COPPER, low: shade(COPPER, 0.82), top: STONE });
  if (fine) for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const r = R / Math.SQRT2, t = 0.7 / Math.SQRT2;
    p.quad([x * (r + 0.05), base, z * (r - 0.65)], [x * (r + 0.05), base, z * (r + 0.05)], [x * (t + 0.05), tip, z * (t + 0.05)], [x * (t + 0.05), tip, z * (t - 0.1)], STONE);
    p.quad([x * (r - 0.65), base, z * (r + 0.05)], [x * (r + 0.05), base, z * (r + 0.05)], [x * (t + 0.05), tip, z * (t + 0.05)], [x * (t - 0.1), tip, z * (t + 0.05)], STONE);
  }
  // l'angelo d'oro, accentuato
  sq(0.7, tip, tip + 0.8, STONE);
  const feet = tip + 0.8;
  drum(p, { n: fine ? 6 : 3, r0: 1.05, r1: 0.45, y0: feet, y1: TOP - 0.9, color: GOLD, top: null });
  drum(p, { n: fine ? 6 : 3, r0: 0.75, r1: 0, y0: TOP - 1.2, y1: TOP, color: GOLD });
  for (const s of [-1, 1]) p.tri([0, feet + 1.4, 0], [0, TOP - 1.2, 0], [s * 0.5, TOP - 0.2, s * 2.1], GOLD);
  // la Loggetta sul lato est, col suo recinto davanti
  const X = S + 5.4, Z = m.larghezza_m / 2, END = m.lunghezza_m - S - 0.9, H = 9;
  box(p, [S, X - 1.1], [0, H - 1.2], [-Z, Z], ROSE, { low: shade(ROSE, 0.8), top: STONE });
  const front = faces([S, X], [-Z, Z]).e;
  if (fine) arcade(p, front, { n: m.archi_loggetta, y0: 0, y1: 5.6, open: 0.56, sill: 0, spring: 3.2, rise: 1.4, seg: 6, depth: 0.9, color: STONE, dark: DARK });
  else {
    wall(p, front, { y0: 0, y1: 5.6, color: STONE });
    for (let i = 0; i < m.archi_loggetta; i++) pane(p, front, (i + 0.5) / m.archi_loggetta * front.span, 1.35, 0, 4.5, DARK, 0.08);
  }
  wall(p, front, { y0: 5.6, y1: H - 1.2, color: STONE });
  for (const s of [-1, 1]) box(p, [X - 1.1, X], [0, H - 1.2], [s * Z - (s > 0 ? 0.5 : 0), s * Z + (s < 0 ? 0.5 : 0)], STONE);
  if (fine) {
    for (let i = 0; i <= 3; i++) for (const d of [-0.45, 0.45]) {
      const u = i / 3 * front.span + d;
      if (u > 0.1 && u < front.span - 0.1) pane(p, front, u, 0.18, 0.5, 5.2, "#a9594a", 0.14);
    }
    band(p, front, { y0: 5.3, y1: 5.8, out: 0.3, color: STONE });
    for (let i = 0; i < 3; i++) pane(p, front, (i + 0.5) / 3 * front.span, 1.7, 6.1, 7.5, "#bdb3a4", 0.1);
    rail(p, front, { y: H - 1.2, h: 1.2, n: 14, color: STONE });
  } else wall(p, front, { y0: H - 1.2, y1: H, color: STONE });
  // il recinto basso
  const fence = faces([X, END], [-Z + 0.9, Z - 0.9]);
  for (const f of [fence.s, fence.e, fence.n]) {
    if (fine) rail(p, f, { y: 0, h: 1.2, n: 8, color: STONE });
    else wall(p, f, { y0: 0, y1: 1.2, color: STONE });
  }
})));
