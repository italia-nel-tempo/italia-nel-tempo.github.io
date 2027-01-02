// castel-roncolo: il castello compatto sullo sperone di porfido a picco, i tetti ripidi attorno al cortile e il muro merlato.
import { drum, faces, flat, jitter, line, merlons, pane, plate, prism, roof, round, shade, tree, windows, work } from "../parts.js";

// La fronte è quella dalla parte del torrente: a sinistra la casa a due punte, in mezzo il muro merlato, a destra il palazzo.
export default work("castel-roncolo", {
  lunghezza_m: 66, larghezza_m: 36, tetti: 6, altezza_m: 41, ingombro_x_m: 76, ingombro_z_m: 46,
}, (p, fine, m) => {
  const STONE = "#b7a08c", WHITE = "#e6ddc9", ROOF = "#8a6650", PORPHYRY = "#a0735b", DARK = "#463528", PINE = "#55743f";
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, ROCK = 16, [RX, RZ] = [m.ingombro_x_m / 2, m.ingombro_z_m / 2];

  // lo sperone: pareti quasi a picco, a costoni, col verde al piede
  p.land(() => {
    const n = 12, foot = round(RX, RZ, n), top = round(X + 1, Z + 1, n, 0.55);
    const mid = foot.map(([x, z], k) => { const s = 0.9 + jitter(k * 7) * 0.08; return [x * s, z * s]; });
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, tone = shade(PORPHYRY, 0.78 + jitter(k * 5 + 2) * 0.42);
      p.quad([foot[k][0], 0, foot[k][1]], [foot[j][0], 0, foot[j][1]], [mid[j][0], ROCK * 0.4, mid[j][1]], [mid[k][0], ROCK * 0.4, mid[k][1]], shade(PINE, 0.8 + jitter(k) * 0.4));
      p.quad([mid[k][0], ROCK * 0.4, mid[k][1]], [mid[j][0], ROCK * 0.4, mid[j][1]], [top[j][0], ROCK, top[j][1]], [top[k][0], ROCK, top[k][1]], [shade(tone, 0.8), shade(tone, 0.8), tone, tone]);
    }
    plate(p, top, ROCK, "#8f8a68");
    if (fine) for (const [x, z, h] of [[31, -11, 9], [27, -16, 11], [-32, -11, 8], [-24, -17, 10], [20, -18, 8]]) tree(p, [x, ROCK * 0.4, z], h + 6, 3.4, shade(PINE, 0.9 + jitter(x) * 0.3), 6);
  });

  // corpo di fabbrica con le finestre piccole
  const house = (xs, zs, h, { color = STONE, cols = 3, rows = [[5, 7]] } = {}) => {
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], ROCK, ROCK + h, { color, low: shade(color, 0.74), top: null });
    if (!fine) return;
    const f = faces(xs, zs);
    for (const g of [f.s, f.n]) windows(p, g, { n: cols, half: 0.65, rows: rows.map(([a, b]) => [ROCK + a, ROCK + b]), color: DARK });
    for (const g of [f.e, f.w]) windows(p, g, { n: 2, half: 0.6, rows: rows.map(([a, b]) => [ROCK + a, ROCK + b]), color: DARK });
  };
  const pyramid = (x, z, half, y, top) => drum(p, { x, z, n: 4, r0: half * Math.SQRT2, r1: 0, y0: y, y1: top, color: ROOF, top: null });
  const gable = (xs, zs, y, top, hip, axis = "x", wall = STONE) => roof(p, xs, zs, [y, top], { axis, hip, color: ROOF, wall });

  // la casa a ovest, coi due tetti a punta
  house([-X, -X + 15], [4, Z], 17, { rows: [[4, 6], [9, 11], [13, 14.6]] });
  pyramid(-X + 3.7, (4 + Z) / 2, 3.7, ROCK + 17, ROCK + 23);
  pyramid(-X + 11.4, (4 + Z) / 2, 3.6, ROCK + 17, ROCK + 22);
  // il muro merlato sul ciglio, con poche feritoie
  const front = line([-X + 15, Z - 1], [4, Z - 1]), back = line([4, Z - 3], [-X + 15, Z - 3]);
  for (const f of [front, back]) p.quad(f(0, ROCK), f(f.span, ROCK), f(f.span, ROCK + 11), f(0, ROCK + 11), [shade(STONE, 0.72), shade(STONE, 0.72), STONE, STONE]);
  p.quad(front(0, ROCK + 11), front(front.span, ROCK + 11), front(front.span, ROCK + 11, -2), front(0, ROCK + 11, -2), shade(STONE, 1.08));
  merlons(p, front, { n: fine ? 8 : 5, y: ROCK + 11, h: 2.2, share: 0.6, color: STONE, plain: !fine });
  if (fine) windows(p, front, { n: 4, half: 0.5, rows: [[ROCK + 6, ROCK + 7.6]], color: DARK });
  // il palazzo a est, il più alto, col tetto ripido
  house([4, 25], [-3, Z - 1], 18, { cols: 5, rows: [[5, 7], [9.5, 11.5], [14, 16]] });
  gable([3, 26], [-4, Z], ROCK + 18, m.altezza_m, 5);
  // la casa bassa intonacata, all'estremità
  house([25.5, X], [1, Z - 2], 10, { color: WHITE, cols: 3, rows: [[4, 5.8], [7, 8.6]] });
  gable([25.4, X], [0.4, Z - 1.4], ROCK + 10, ROCK + 14, 2, "x", WHITE);
  // la torretta e l'ala attorno al cortile, dietro
  house([8, 16], [-Z, -10], 19, { cols: 1, rows: [[14.5, 16.5]] });
  pyramid(12, -(Z + 10) / 2, 4.3, ROCK + 19, ROCK + 25);
  house([-20, 5], [-Z + 1, -9], 10, { cols: 6, rows: [[5, 7]] });
  gable([-20.6, 5.6], [-Z + 0.4, -8.4], ROCK + 10, ROCK + 15, 0);
  // il muro di cinta che chiude il cortile a ovest
  const west = line([-X + 1, -10], [-X + 1, 4]);
  for (const f of [west, line([-X + 2.6, 4], [-X + 2.6, -10])]) p.quad(f(0, ROCK), f(f.span, ROCK), f(f.span, ROCK + 8), f(0, ROCK + 8), STONE);
  merlons(p, west, { n: 4, y: ROCK + 8, h: 2, color: STONE, plain: !fine });
  flat(p, [-X + 2, 5], [-10, Z - 2], ROCK + 0.2, "#b3a58c", 0);
}, { turned: true, soil: "#7d6a52" });
