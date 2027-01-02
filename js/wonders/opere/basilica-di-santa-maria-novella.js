// basilica-di-santa-maria-novella: la facciata di marmo bianco e verde con le due grandi volute, il tondo e il timpano, e il
// campanile con la cuspide ripida di mattoni. Le regole di WORKS (works.js).
import { TILE, box, cross, disc, drum, faces, hall, line, pane, shade, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-novella", {
  lunghezza_m: 103, larghezza_m: 61.5, facciata_m: 33.2, altezza_m: 68, altezza_facciata_m: 33.2, volute: 2, portali: 3,
}, (p, fine, m) => {
  const WHITE = "#f1ede1", SCROLL = "#e9e3d4", GREEN = "#46594e", PINK = "#c9998a", STONE = "#c3a577", BRICK = "#a9674a", ROOF = "#a5654c", DARK = "#2f2620";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m, cx = -5.8, front = Z - 0.6;

  // --- la facciata di marmo --------------------------------------------------------------------------------------------
  const C = 7.8, LOW = 12, ATTIC = 16.4, TOP = 28;
  const f = line([cx - W, front], [cx + W, front]);
  const bar = (u0, u1, y0, y1, color, w = 0.08) => p.quad(f(W + u0, y0, w), f(W + u1, y0, w), f(W + u1, y1, w), f(W + u0, y1, w), color);
  box(p, [cx - W, cx + W], [0, ATTIC], [front - 2, front], WHITE, { low: shade(WHITE, 0.82) });
  box(p, [cx - C, cx + C], [ATTIC, TOP], [front - 2, front], WHITE, { top: null });
  // lo zoccolo alto e i fianchi a fasce
  for (let k = 0; k < (fine ? 8 : 0); k++) for (const s of [-1, 1]) bar(s * W - (s > 0 ? 1.5 : 0), s * W + (s < 0 ? 1.5 : 0), 1 + k * 1.4, 1.6 + k * 1.4, GREEN);
  if (fine) for (let k = 0; k < 10; k++) for (const s of [-1, 1]) bar(s * C - (s > 0 ? 1.1 : 0), s * C + (s < 0 ? 1.1 : 0), ATTIC + 0.5 + k * 1.1, ATTIC + 1 + k * 1.1, GREEN);
  // portale di mezzo ad arco, portali di fianco col frontoncino, arcate cieche
  arched(p, f, W, 3.6, 0, 8, { seg: fine ? 10 : 4, color: PINK, w: 0.14 });
  arched(p, f, W, 2.9, 0, 8, { seg: fine ? 10 : 4, color: GREEN, w: 0.2 });
  bar(-1.9, 1.9, 0, 7.4, DARK, 0.3);
  for (const s of [-1, 1]) {
    const u = s * 10;
    p.tri(f(W + u - 2, 5.6, 0.2), f(W + u + 2, 5.6, 0.2), f(W + u, 9, 0.2), GREEN);
    bar(u - 1.05, u + 1.05, 0, 5.4, DARK, 0.3);
    for (const a of [5.4, 13.8]) arched(p, f, W + s * a, 1.35, 0.6, 3.6, { rise: 1.7, keen: true, seg: fine ? 6 : 2, color: GREEN, w: 0.14 });
    if (fine) for (let k = 0; k < 5; k++) {
      const a = 4.9 + k * 2.5;
      arched(p, f, W + s * a, 1.05, 6.6, 9.8, { seg: 5, color: GREEN, w: 0.1 });
      arched(p, f, W + s * a, 0.62, 6.6, 9.8, { seg: 5, color: WHITE, w: 0.18 });
    }
  }
  for (const u of [-15.9, -3.9, 3.9, 15.9]) box(p, [cx + u - 0.5, cx + u + 0.5], [0, LOW - 0.6], [front, front + 0.6], GREEN, { low: shade(GREEN, 0.7) });
  // la trabeazione e l'attico a quadrati
  box(p, [cx - W, cx + W], [LOW - 0.6, LOW], [front - 0.2, front + 0.6], WHITE, { low: GREEN });
  box(p, [cx - W, cx + W], [ATTIC - 0.5, ATTIC], [front - 0.2, front + 0.6], WHITE, { low: GREEN });
  for (let k = 0; k < (fine ? 15 : 7); k++) {
    const n = fine ? 15 : 7, u = -W + (k + 0.5) * 2 * W / n;
    bar(u - W / n * 0.6, u + W / n * 0.6, LOW + 0.8, ATTIC - 1.3, GREEN);
    if (fine) bar(u - 0.35, u + 0.35, LOW + 1.4, ATTIC - 1.9, WHITE, 0.16);
  }
  // il piano alto: lesene a fasce, il tondo, le tarsie
  for (const u of [-6.9, -3.6, 3.6, 6.9]) {
    bar(u - 0.5, u + 0.5, ATTIC, TOP - 1.4, GREEN, 0.14);
    if (fine) for (let y = ATTIC + 0.8; y < TOP - 2; y += 1.4) bar(u - 0.5, u + 0.5, y, y + 0.6, WHITE, 0.2);
  }
  disc(p, f, W, 21, 3.4, GREEN, 0.18, fine ? 18 : 8);
  disc(p, f, W, 21, 2.6, PINK, 0.24, fine ? 16 : 8);
  disc(p, f, W, 21, 2.1, "#425a6c", 0.3, fine ? 14 : 8);
  if (fine) for (const u of [-5.3, 5.3]) for (const y of [18.6, 21.6, 24.6]) disc(p, f, W + u, y, 0.75, GREEN, 0.14, 8);
  bar(-C, C, TOP - 1.4, TOP, WHITE, 0.3);
  bar(-C, C, TOP - 1.6, TOP - 1.4, GREEN, 0.34);
  // il timpano col sole e la croce
  for (const z of [front - 2, front + 0.1]) p.tri([cx - C - 0.6, TOP, z], [cx + C + 0.6, TOP, z], [cx, H - 0.2, z], WHITE);
  rake(p, [cx - C - 0.6, TOP], [cx, H], 0.6, [front - 2, front + 0.6], WHITE, fine);
  rake(p, [cx, H], [cx + C + 0.6, TOP], 0.6, [front - 2, front + 0.6], WHITE, fine);
  p.tri(f(W - 5.4, TOP + 0.5, 0.2), f(W + 5.4, TOP + 0.5, 0.2), f(W, H - 1.4, 0.2), GREEN);
  p.tri(f(W - 4.2, TOP + 0.75, 0.26), f(W + 4.2, TOP + 0.75, 0.26), f(W, H - 1.75, 0.26), WHITE);
  disc(p, f, W, TOP + 1.9, 1.25, shade(GREEN, 1.15), 0.32, fine ? 12 : 6);
  // le due volute: dal piano alto scendono in curva fino ai capi, col grande tondo intarsiato
  const curve = [[C, 24.6], [C + 1.1, 23.6], [C + 2, 21.6], [C + 3.8, 20], [C + 6, 19], [W - 0.6, 18], [W - 0.6, ATTIC]];
  for (const s of [-1, 1]) {
    const at = ([u, y], w) => [cx + s * u, y, front + w];
    for (let k = 0; k + 1 < curve.length; k++) {
      for (const w of [0.12, -1]) p.tri(at([C, ATTIC], w), at(curve[k], w), at(curve[k + 1], w), SCROLL);
      p.quad(at(curve[k], 0.12), at(curve[k + 1], 0.12), at(curve[k + 1], -1), at(curve[k], -1), SCROLL);
      p.quad(at([curve[k][0], curve[k][1] - 0.5], 0.2), at([curve[k + 1][0], curve[k + 1][1] - 0.5], 0.2), at(curve[k + 1], 0.2), at(curve[k], 0.2), GREEN);
    }
    disc(p, f, W + s * (C + 2.7), ATTIC + 2, 1.75, GREEN, 0.28, fine ? 14 : 6);
    disc(p, f, W + s * (C + 2.7), ATTIC + 2, 1.15, PINK, 0.34, fine ? 12 : 6);
  }
  cross(p, [cx, front - 0.6], H - 0.3, H + 2.2, "#5d584f", fine ? 0.7 : 0, 0.18);

  // --- le navate --------------------------------------------------------------------------------------------------------
  const back = front - 2, T0 = -32, T1 = -8;
  hall(p, [cx - C, cx + C], [T1, back], [0, 25, 30], { axis: "z", color: STONE, tile: ROOF, over: 0.4 });
  for (const s of [-1, 1]) {
    const edge = cx + s * (W - 0.8), in_ = cx + s * C;
    box(p, s < 0 ? [edge, in_] : [in_, edge], [0, 15.5], [T1, back], STONE, { low: shade(STONE, 0.72), top: null });
    p.quad([edge + s * 0.4, 15.5, T1], [edge + s * 0.4, 15.5, back], [in_, 19.5, back], [in_, 19.5, T1], ROOF);
    const g = (x, h) => (s > 0 ? line([x, back], [x, T1]) : line([x, T1], [x, back]));
    for (let k = 0; k < (fine ? 6 : 3); k++) {
      const n = fine ? 6 : 3, u = (k + 0.5) * g(edge).span / n;
      arched(p, g(edge), u, 0.9, 5, 11, { keen: true, rise: 1.5, seg: fine ? 4 : 2, color: DARK });
      disc(p, g(in_), u, 22.4, 1.1, DARK, 0.12, fine ? 8 : 4);
    }
  }
  // --- il transetto col rosone e le cappelle di fondo -----------------------------------------------------------------------
  hall(p, [-X, X], [T0, T1], [0, 22, 29], { axis: "x", color: STONE, tile: ROOF, over: 0 });
  for (const s of [-1, 1]) {
    const g = s > 0 ? line([X, T1], [X, T0]) : line([-X, T0], [-X, T1]);
    disc(p, g, g.span / 2, 20, 3, shade(STONE, 1.2), 0.1, fine ? 14 : 6);
    disc(p, g, g.span / 2, 20, 2.2, DARK, 0.18, fine ? 14 : 6);
    if (fine) for (const u of [g.span * 0.3, g.span * 0.7]) arched(p, g, u, 0.8, 5, 12, { keen: true, rise: 1.4, seg: 4, color: DARK });
  }
  box(p, [-24.5, 19.5], [0, 17], [-Z + 5, T0], STONE, { low: shade(STONE, 0.72), top: ROOF });
  box(p, [cx - C, cx + C], [0, 23], [-Z, T0], shade(STONE, 0.96), { low: shade(STONE, 0.72), top: ROOF });
  const g = line([cx + C, -Z], [cx - C, -Z]);
  arched(p, g, C, 1.6, 6, 17, { keen: true, rise: 2.4, seg: fine ? 6 : 2, color: DARK });

  // --- il campanile con la cuspide ripida -------------------------------------------------------------------------------------
  const tx = -26.5, tz = -29.5, R = 3.2, SHAFT = 49;
  box(p, [tx - R, tx + R], [0, SHAFT], [tz - R, tz + R], STONE, { low: shade(STONE, 0.72), top: null });
  for (const y of [33, 40.5, SHAFT - 0.6]) box(p, [tx - R - 0.3, tx + R + 0.3], [y, y + 0.6], [tz - R - 0.3, tz + R + 0.3], shade(STONE, 1.22));
  for (const h of faces([tx - R, tx + R], [tz - R, tz + R])) {
    for (const s of [-1, 1]) arched(p, h, h.span / 2 + s * 1.1, 0.8, 42.5, 46, { seg: fine ? 5 : 2, color: DARK, w: 0.14 });
    if (fine) arched(p, h, h.span / 2, 0.9, 34.5, 37.5, { seg: 5, color: DARK, w: 0.14 });
    p.tri(h(0, SHAFT, 0.15), h(h.span, SHAFT, 0.15), h(h.span / 2, SHAFT + 5.5, 0.15), STONE);
  }
  drum(p, { x: tx, z: tz, n: 4, r0: R * Math.SQRT2, r1: 0, y0: SHAFT, y1: m.altezza_m - 0.9, color: BRICK });
  cross(p, [tx, tz], m.altezza_m - 2.4, m.altezza_m, "#8a7440", fine ? 0.6 : 0, 0.22);
}, { turned: true });
