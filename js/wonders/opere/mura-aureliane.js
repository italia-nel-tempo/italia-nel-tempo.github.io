// Mura aureliane a Porta San Sebastiano: l'arco nella base di marmo bianco fra due alte torri tonde merlate, e ai lati le
// mura di mattoni con una torre quadrata per parte.
import { arc, box, line, merlons, pane, plate, shade, slab, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const MARBLE = "#ded7c6", BRICK = "#b4835f", RED = "#b06f4f", WALL = "#a7785a", TRIM = "#e6dcc6", DARK = "#33251a", DECK = "#a08a6c";

export default work("mura-aureliane", {
  larghezza_m: 95, profondita_m: 16, altezza_m: 28, altezza_mura_m: 12, torri: 4,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, W = m.altezza_mura_m, FACE = 4.2, TX = 11, HALF = 5.3;
  const seg = fine ? 8 : 3;
  // il corpo centrale: il basamento di marmo col fornice passante, sopra il muro di mattoni e i merli
  slab(p, { outline: [[-6, 0], [-2.2, 0], ...arc(-2.2, 2.2, 4, 2.2, seg), [2.2, 0], [6, 0], [6, 9], [-6, 9]], z: [-4, FACE],
    color: y => shade(MARBLE, 0.8 + 0.2 * Math.min(1, y / 5)), reveal: shade(MARBLE, 0.55), cut: (a, b) => a[1] > 0 || b[1] > 0 });
  box(p, [-6, 6], [9, 15], [-4, FACE], BRICK, { top: DECK });
  const mid = line([-6, FACE], [6, FACE]);
  p.quad(mid(0, 8.7, 0.3), mid(12, 8.7, 0.3), mid(12, 9.2, 0.3), mid(0, 9.2, 0.3), TRIM);
  merlons(p, mid, { n: fine ? 6 : 4, y: 15, h: 1.8, deep: 1, color: BRICK, plain: !fine });
  for (const y of [10.2, 12.6]) for (let i = 0; i < 5; i++) {
    if (fine) arched(p, mid, 2 + i * 2, 0.48, y, y + 0.9, { color: DARK });
    else pane(p, mid, 2 + i * 2, 0.48, y, y + 1.35, DARK);
  }

  // le due torri della porta: base quadrata di marmo, un piano di mattoni e la torre col davanti tondo
  for (const s of [-1, 1]) {
    const x = s * TX, high = s < 0 ? H - 1.5 : H - 3, n = fine ? 10 : 5, r = 4.6, axis = Z - r;
    box(p, [x - HALF, x + HALF], [0, 9], [-Z, Z - 0.3], MARBLE, { low: shade(MARBLE, 0.78), top: shade(TRIM, 0.9) });
    box(p, [x - HALF + 0.3, x + HALF - 0.3], [9, 16.5], [-Z + 0.3, Z - 0.6], s < 0 ? shade(BRICK, 1.08) : BRICK, { top: DECK });
    for (const y of [9, 16.5]) p.quad([x - HALF, y - 0.25, Z - 0.1], [x + HALF, y - 0.25, Z - 0.1], [x + HALF, y + 0.2, Z - 0.1], [x - HALF, y + 0.2, Z - 0.1], TRIM);
    // pianta della torre alta: mezzo cerchio davanti, diritta dietro
    const plan = [[x - r, -Z + 1], ...Array.from({ length: n + 1 }, (_, k) => {
      const a = Math.PI * (k / n - 0.5);
      return [x + r * Math.sin(a), axis + r * Math.cos(a)];
    }), [x + r, -Z + 1]];
    const sides = plan.map((a, k) => line(a, plan[(k + 1) % plan.length]));
    sides.forEach(f => wall(p, f, { y0: 16.5, y1: high, color: RED, low: shade(BRICK, 0.9) }));
    plate(p, plan, high - 0.4, DECK);
    sides.forEach((f, k) => {
      merlons(p, f, { n: Math.max(1, Math.round(f.span / (fine ? 2 : 3.4))), y: high, h: 1.5, deep: 0.7, color: RED, plain: !fine });
      const front = k > 0 && k <= n;
      if (!front) return;
      if (fine ? k % 2 === 0 : k === 3) for (const y of [18.2, high - 3]) arched(p, f, f.span / 2, 0.55, y, y + 1.1, { seg: fine ? 4 : 1, color: DARK });
    });
    if (fine) {
      const front = line([x - HALF + 0.3, Z - 0.6], [x + HALF - 0.3, Z - 0.6]);
      for (const u of [3.3, 6.7]) arched(p, front, u, 0.55, 13.6, 14.8, { color: DARK });
    }
  }

  // le mura ai lati, con la torre quadrata, i merli e dietro le arcate del camminamento
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -TX - HALF] : [TX + HALF, X], face = -1, back = -5.5, tx = s * 32;
    box(p, [a, b], [0, W - 1.4], [back, face], WALL, { low: shade(WALL, 0.72), top: DECK });
    const f = line([a, face], [b, face]), r = line([b, back], [a, back]);
    merlons(p, f, { n: fine ? 11 : 5, y: W - 1.4, h: 1.4, deep: 0.8, color: WALL, plain: !fine });
    const n = fine ? 7 : 4;
    for (let i = 0; i < n; i++) arched(p, r, (i + 0.5) * r.span / n, r.span / n * 0.34, 1, W - 5, { rise: r.span / n * 0.34, seg: fine ? 5 : 1, color: "#4f3627" });
    if (fine) for (let i = 0; i < 9; i++) pane(p, f, (i + 0.5) * f.span / 9, 0.18, 6, 7.2, DARK);
    box(p, [tx - 3.8, tx + 3.8], [0, W + 2.4], [back, 2.5], shade(WALL, 1.08), { low: shade(WALL, 0.76), top: DECK });
    for (const t of [line([tx - 3.8, 2.5], [tx + 3.8, 2.5]), line([tx + 3.8, 2.5], [tx + 3.8, back]), line([tx - 3.8, back], [tx - 3.8, 2.5])]) {
      merlons(p, t, { n: fine ? 3 : 2, y: W + 2.4, h: 1.5, deep: 0.8, color: shade(WALL, 1.08), plain: !fine });
      if (fine) arched(p, t, t.span / 2, 0.5, W - 1.5, W - 0.4, { color: DARK });
    }
  }
}, { turned: true });
