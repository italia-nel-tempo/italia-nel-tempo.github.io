// Il lungo impalcato chiaro a carena di nave su pile ellittiche tutte uguali, coi lampioni alti, sopra il Polcevera.
import { box, jitter, plate, prism, roof, round, shade, sweep, line, work, WATER, WINDOW } from "../parts.js";

const DECK = "#c9ced2", PIER = "#d9d9d4", ROAD = "#8c9093", RAIL = "#6f7478", GROUND = "#a49f92";
const HOUSES = ["#d9b99a", "#e0cfb0", "#c98f7a", "#d8d3c8", "#d5ac72"];

export default work("viadotto-genova-san-giorgio", {
  larghezza_m: 400, profondita_m: 110, altezza_m: 50, impalcato_m: 45, larghezza_impalcato_m: 31, pile: 8,
}, (p, fine, form) => {
  const X = form.larghezza_m / 2, Z = form.profondita_m / 2, top = form.impalcato_m, half = form.larghezza_impalcato_m / 2;

  // valle: suolo, torrente, binari e case basse
  p.land(() => {
    const nx = fine ? 16 : 10;
    for (let i = 0; i < nx; i++) for (let j = 0; j < (fine ? 4 : 3); j++) {
      const x0 = -X + 2 * X * i / nx, z0 = -Z + 2 * Z * j / (fine ? 4 : 3), x1 = x0 + 2 * X / nx, z1 = z0 + 2 * Z / (fine ? 4 : 3);
      p.quad([x0, 0.2, z0], [x1, 0.2, z0], [x1, 0.2, z1], [x0, 0.2, z1], shade(GROUND, 0.92 + 0.16 * jitter(i * 7 + j * 13)));
    }
    plate(p, [[-34, -Z], [2, -Z], [22, Z], [-14, Z]], 0.5, "#b9b2a0");
    plate(p, [[-26, -Z], [-6, -Z], [14, Z], [-6, Z]], 0.8, WATER);
    for (const x of [104, 111, 118]) box(p, [x, x + 2.4], [0, 1], [-Z, Z], "#5f5850");
    const n = fine ? 70 : 14;
    for (let k = 0; k < n; k++) {
      let x = -X + 14 + (2 * X - 28) * jitter(k * 3 + 1);
      if ((x > -45 && x < 32) || (x > 96 && x < 130)) x = x < 40 ? -60 - 110 * jitter(k + 40) : 140 + 45 * jitter(k + 40);
      const z = (k % 2 ? 1 : -1) * (24 + (Z - 32) * jitter(k * 5 + 2)), w = 6 + 7 * jitter(k * 7), d = 4 + 3 * jitter(k * 11), h = 7 + 9 * jitter(k * 13);
      const c = HOUSES[k % HOUSES.length];
      box(p, [x - w, x + w], [0, h], [z - d, z + d], c, { low: shade(c, 0.75), top: "#a56a54" });
      if (fine) for (const s of [1, -1]) box(p, [x - w * 0.8, x + w * 0.8], [h * 0.45, h * 0.62], [z + s * d - 0.1, z + s * d + 0.1], WINDOW);
    }
  });

  // pile ellittiche tutte uguali
  const m = fine ? 20 : 8;
  for (let k = 0; k < form.pile; k++) {
    const x = (k < 4 ? -1 : 1) * [195, 150, 100, 50][k % 4];
    const pts = round(4.75, 2.9, m).map(([a, b]) => [x + a, b]);
    prism(p, pts, 0, top - 5.6, { color: PIER, low: shade(PIER, 0.74), top: null });
    box(p, [x - 2.6, x + 2.6], [top - 5.6, top - 4.6], [-1.8, 1.8], RAIL);
  }

  // impalcato a carena: profilo curvo sotto, dritto ai fianchi
  const f = line([-X, 0], [X, 0]), hull = [[0, top - 5], [6, top - 4.7], [10.5, top - 3.7], [13.5, top - 2.2], [half, top - 0.6]];
  for (const s of [1, -1]) {
    sweep(p, f, { profile: hull.map(([w, y]) => [s * w, y]), colors: [shade(DECK, 0.62), shade(DECK, 0.72), shade(DECK, 0.86), DECK], n: fine ? 2 : 1 });
    sweep(p, f, { profile: [[s * half, top - 0.6], [s * half, top]], colors: shade(DECK, 1.1) });
    sweep(p, f, { profile: [[s * (half - 0.4), top], [s * (half - 0.4), top + 1.3]], colors: RAIL });
    // testate
    for (const u of [0, f.span]) for (let i = 0; i + 1 < hull.length; i++) p.quad(f(u, hull[i][1], s * hull[i][0]), f(u, top, s * hull[i][0]), f(u, top, s * hull[i + 1][0]), f(u, hull[i + 1][1], s * hull[i + 1][0]), shade(DECK, 0.7));
  }
  p.quad([-X, top, half], [X, top, half], [X, top, -half], [-X, top, -half], ROAD);
  if (fine) for (const z of [-6.5, 0, 6.5]) p.quad([-X, top + 0.05, z - 0.3], [X, top + 0.05, z - 0.3], [X, top + 0.05, z + 0.3], [-X, top + 0.05, z + 0.3], "#d8d8d0");
  // lampioni ai due bordi, alti come vele
  const H = form.altezza_m, step = fine ? 25 : 50;
  for (let x = -187.5; x <= 188; x += step) for (const s of [-1, 1]) {
    const z = s * (half - 1);
    box(p, [x - 0.45, x + 0.45], [top, fine ? H - 0.9 : H], [z - 0.45, z + 0.45], "#eceee9", { top: null });
    if (fine) box(p, [x - 0.9, x + 0.9], [H - 0.9, H], [z - 0.5, z + 0.5], "#eceee9");
  }
}, { turned: true });
