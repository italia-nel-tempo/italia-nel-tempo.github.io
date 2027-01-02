// duomo-di-orvieto: la facciata gotica a tre cuspidi fra quattro pilastri con le guglie, i mosaici dorati e il rosone; i fianchi
// a fasce bianche e scure con le cappelle semicilindriche. Le regole di WORKS (works.js). La facciata (ovest) guarda +z.
import { WINDOW, box, disc, drum, line, pane, rose, shade, wall, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export default work("duomo-di-orvieto", {
  lunghezza_m: 90.6, larghezza_m: 52.2, facciata_m: 33.7, altezza_m: 51, colmo_m: 34, pilastri: 4, cappelle_per_fianco: 5,
}, (p, fine, m) => {
  const WHITE = "#e8e0cf", BAND = "#847d77", STONE = "#e9dcc2", TRIM = "#f3ead6", GOLD = "#d9a845", BLUE = "#5d7196", ROOF = "#a7968a", DARK = "#42352c";
  const Z = m.lunghezza_m / 2, c = -2.35, W = m.facciata_m / 2, A = W - 2.4, N = 9, front = Z - 1.6, R = m.colmo_m;

  // muro a fasce alterne di travertino e basalto
  const striped = (f, y0, y1, u0 = 0, u1 = f.span) => {
    const n = Math.max(2, Math.round((y1 - y0) / (fine ? 1.5 : 4.8)));
    for (let k = 0; k < n; k++) wall(p, f, { u0, u1, y0: y0 + k * (y1 - y0) / n, y1: y0 + (k + 1) * (y1 - y0) / n,
      color: k % 2 ? BAND : WHITE, low: shade(k % 2 ? BAND : WHITE, 0.95) });
  };
  const flank = (x, s, z0, z1) => (s < 0 ? line([x, z0], [x, z1]) : line([x, z1], [x, z0]));

  // navata alta e navate laterali
  const back = -Z;
  for (const s of [-1, 1]) {
    striped(flank(c + s * N, s, back, front), 17, 30);
    striped(flank(c + s * A, s, back, front), 0, 17);
    p.quad([c + s * (A + 0.4), 17, back], [c + s * (A + 0.4), 17, front], [c + s * N, 21, front], [c + s * N, 21, back], shade(ROOF, s > 0 ? 1 : 0.85));
    p.quad([c + s * (N + 0.6), 30, back], [c + s * (N + 0.6), 30, front], [c, R, front], [c, R, back], s > 0 ? ROOF : shade(ROOF, 0.85));
    for (let k = 0; fine && k < 6; k++) {
      const g = flank(c + s * N, s, -17, front - 2), u = (k + 0.5) * g.span / 6;
      arched(p, g, u, 0.9, 22, 26.5, { seg: 4, keen: true, rise: 1.6, color: DARK, w: 0.1 });
    }
    // le cappelle semicilindriche sul fianco
    for (let k = 0; k < m.cappelle_per_fianco; k++) {
      const z = -10 + k * 10.5, x = c + s * A, sides = fine ? 10 : 5, n = fine ? 9 : 1;
      for (let j = 0; j < n; j++) drum(p, { x, z, n: sides, r0: 2.4, y0: j * 12 / n, y1: (j + 1) * 12 / n, color: !fine ? "#b9b2a6" : j % 2 ? BAND : WHITE, top: null });
      drum(p, { x, z, n: sides, r0: 2.4, r1: 0, y0: 12, y1: 14, color: ROOF });
    }
    if (fine) for (let k = 0; k < 5; k++) {
      const g = flank(c + s * A, s, -15, front - 2);
      arched(p, g, (k + 0.5) * g.span / 5, 0.6, 7, 12.5, { seg: 3, keen: true, rise: 1, color: DARK, w: 0.08 });
    }
  }
  // timpani di fondo e abside
  for (const z of [back, front]) {
    p.tri([c - N, 30, z], [c + N, 30, z], [c, R, z], WHITE);
    for (const s of [-1, 1]) p.tri([c + s * A, 17, z], [c + s * N, 17, z], [c + s * N, 21, z], WHITE);
  }
  const end = line([c + A, back], [c - A, back]);
  striped(end, 0, 17);
  striped(end, 17, 30, A - N, A + N);
  arched(p, end, A, 2.2, 9, 22, { seg: fine ? 6 : 2, keen: true, rise: 3.6, color: WINDOW, w: 0.12 });

  // le due cappelle del transetto
  for (const s of [-1, 1]) {
    const x1 = s * m.larghezza_m / 2, x0 = c + s * A, [za, zb] = [-29, -12], mid = (za + zb) / 2;
    const out = flank(x1, s, za, zb);
    striped(out, 0, 22);
    striped(s > 0 ? line([x0, zb], [x1, zb]) : line([x1, zb], [x0, zb]), 0, 22);
    striped(s > 0 ? line([x1, za], [x0, za]) : line([x0, za], [x1, za]), 0, 22);
    p.tri([x1, 22, za], [x1, 22, zb], [x1, 27.5, mid], WHITE);
    p.quad([x0, 22, za], [x1, 22, za], [x1, 27.5, mid], [x0, 27.5, mid], shade(ROOF, 0.85));
    p.quad([x0, 22, zb], [x1, 22, zb], [x1, 27.5, mid], [x0, 27.5, mid], ROOF);
    arched(p, out, out.span / 2, 1.3, 8, 15, { seg: fine ? 5 : 2, keen: true, rise: 2.2, color: DARK, w: 0.12 });
  }

  // la facciata
  const f = line([c - W, front], [c + W, front]), u = W;
  mass(p, [[c - W, 0], [c + W, 0], [c + W, 28], [c + 6.7, 28], [c + 6.7, 39], [c - 6.7, 39], [c - 6.7, 28], [c - W, 28]], [front - 1.4, front], STONE, { fade: 12 });
  const panel = (pts, color, w) => { for (let i = 1; i + 1 < pts.length; i++) p.tri(f(u + pts[0][0], pts[0][1], w), f(u + pts[i][0], pts[i][1], w), f(u + pts[i + 1][0], pts[i + 1][1], w), color); };
  // le tre cuspidi coi mosaici
  const gable = (x, half, y0, y1) => {
    mass(p, [[c + x - half, y0], [c + x + half, y0], [c + x, y1]], [front - 0.8, front + 0.1], STONE, { fade: 1 });
    panel([[x - half * 0.72, y0 + (y1 - y0) * 0.1], [x + half * 0.72, y0 + (y1 - y0) * 0.1], [x, y0 + (y1 - y0) * 0.8]], GOLD, 0.2);
    if (fine) panel([[x - half * 0.25, y0 + (y1 - y0) * 0.14], [x + half * 0.25, y0 + (y1 - y0) * 0.14], [x, y0 + (y1 - y0) * 0.45]], BLUE, 0.28);
    rake(p, [c + x - half, y0], [c + x, y1], 0.6, [front - 0.8, front + 0.5], TRIM, false);
    rake(p, [c + x, y1], [c + x + half, y0], 0.6, [front - 0.8, front + 0.5], TRIM, false);
  };
  gable(0, 6.7, 39, 47);
  for (const s of [-1, 1]) gable(s * 11.1, 4.6, 28, 37);
  // mosaici ai lati del rosone e sopra i portali, loggia
  for (const s of [-1, 1]) {
    panel([[s * 11.1 - 3.6, 22.5], [s * 11.1 + 3.6, 22.5], [s * 11.1 + 3.6, 26.5], [s * 11.1 - 3.6, 26.5]], GOLD, 0.15);
    panel([[s * 2, 23.5], [s * 5.8, 20], [s * 5.8, 26.5], [s * 2, 26.5]], GOLD, 0.15);
    if (fine) panel([[s * 11.1 - 1.2, 23.2], [s * 11.1 + 1.2, 23.2], [s * 11.1 + 1.2, 25.6], [s * 11.1 - 1.2, 25.6]], BLUE, 0.22);
  }
  box(p, [c - W, c + W], [27, 28.2], [front - 0.1, front + 0.5], TRIM, { low: shade(TRIM, 0.6) });
  // rosone nel riquadro
  panel([[-4.3, 29], [4.3, 29], [4.3, 37.6], [-4.3, 37.6]], TRIM, 0.08);
  if (fine) {
    for (let k = 0; k < 7; k++) { pane(p, f, u - 3.6 + k * 1.2, 0.3, 36.4, 37.4, shade(STONE, 0.6), 0.16); pane(p, f, u - 3.6 + k * 1.2, 0.3, 39.2, 39.8, shade(STONE, 0.6), 0.16); }
    rose(p, f, u, 32.8, 3.2, { n: 14, stone: "#d9c9ad", w: 0.16, seg: 18 });
    for (let k = 0; k < 24; k++) pane(p, f, 1 + k * (m.facciata_m - 2) / 23, 0.25, 28.4, 29, shade(STONE, 0.55), 0.14);
  } else { disc(p, f, u, 32.8, 3.2, "#d9c9ad", 0.16, 8); disc(p, f, u, 32.8, 2.4, WINDOW, 0.24, 8); }
  // i tre portali strombati, ognuno col suo timpano
  for (const [x, half, spring, top] of [[0, 4.6, 12.5, 25], [-11.1, 2.7, 10, 19], [11.1, 2.7, 10, 19]]) {
    const seg = fine ? 7 : 3;
    panel([[x - half - 1, spring + 2], [x + half + 1, spring + 2], [x, top]], TRIM, 0.2);
    panel([[x - half * 0.6, spring + 3], [x + half * 0.6, spring + 3], [x, top - 2]], GOLD, 0.28);
    arched(p, f, u + x, half, 0, spring, { seg, rise: half, color: TRIM, w: 0.36 });
    arched(p, f, u + x, half * 0.78, 0, spring, { seg, rise: half * 0.78, color: shade(STONE, 0.7), w: 0.44 });
    arched(p, f, u + x, half * 0.45, 0, spring - 2, { seg, rise: half * 0.45, color: DARK, w: 0.52 });
  }
  // i quattro pilastri a fasci con le guglie
  for (const x of [-W + 1.45, -6.7, 6.7, W - 1.45].slice(0, m.pilastri)) {
    const inner = Math.abs(x) < 8, tip = inner ? m.altezza_m : 45, body = tip - 10.5, xc = c + x, z = front + 0.2;
    box(p, [xc - 1.45, xc + 1.45], [0, 13], [front - 1.4, Z], STONE, { low: shade(STONE, 0.72) });
    box(p, [xc - 1.05, xc + 1.05], [13, body], [front - 1.4, Z - 0.3], STONE, { top: TRIM });
    if (fine) for (const dx of [-0.55, 0.55]) pane(p, line([xc - 1.05, Z - 0.3], [xc + 1.05, Z - 0.3]), 1.05 + dx, 0.17, 13.5, body - 0.5, shade(STONE, 0.66), 0.05);
    drum(p, { x: xc, z, n: fine ? 8 : 4, r0: 1.25, y0: body, y1: body + 3.5, color: TRIM, top: null });
    drum(p, { x: xc, z, n: fine ? 8 : 4, r0: 1.15, r1: 0, y0: body + 3.5, y1: tip, color: shade(STONE, 0.92) });
    for (const s of [-1, 1]) drum(p, { x: xc + s * 1.1, z: Z - 0.8, n: 4, r0: 0.45, r1: 0, y0: body, y1: body + 5, color: TRIM });
  }
}, { turned: true });
