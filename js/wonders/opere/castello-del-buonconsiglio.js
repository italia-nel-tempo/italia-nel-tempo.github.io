// castello-del-buonconsiglio: il torrione cilindrico e la loggia veneziana di Castelvecchio, il Magno Palazzo, la cinta merlata e Torre Aquila.
import { box, columns, drum, faces, flat, light, line, merlons, pane, plate, prism, ringAt, roof, shade, tree, windows, work } from "../parts.js";

// La fronte è la vista da ovest, dalla città: Castelvecchio a sinistra (nord), Torre Aquila a destra (sud).
export default work("castello-del-buonconsiglio", {
  lunghezza_m: 184, larghezza_m: 62, rondelle: 3, altezza_m: 48, ingombro_x_m: 186, ingombro_z_m: 62,
}, (p, fine, m) => {
  const STONE = "#d6ccb6", PALACE = "#e4dac4", WALL = "#b3a48f", BRICK = "#c3a896", ROOF = "#a5735c", DARK = "#453a30", LAWN = "#78944d";
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2;

  p.land(() => {
    const [a, b] = [m.ingombro_x_m / 2, m.ingombro_z_m / 2];
    plate(p, [[-a, b], [a, b], [a, -b], [-a, -b]], 0.1, "#b3aa92");
    plate(p, [[46, 16], [74, 16], [74, -14], [46, -14]], 0.4, LAWN);
    if (fine) for (const [x, z] of [[51, -1], [59, 10], [66, -3], [70, 9]]) tree(p, [x, 0.4, z], 12, 3, shade("#4f6f40", 0.9 + (x % 7) / 30), 6);
  });

  // un corpo col parapetto merlato (o col tetto basso) e le finestre sul fronte e sul retro
  const block = (xs, zs, h, color, { crown = true, cols = 0, rows = [] } = {}) => {
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], 0, h, { color, low: shade(color, 0.76), top: null });
    const f = faces(xs, zs);
    if (crown) {
      flat(p, xs, zs, h - 0.6, "#8d6a57", 0.6);
      for (const g of f) merlons(p, g, { n: Math.max(2, Math.round(g.span / (fine ? 5 : 11))), y: h, h: 2.6, share: 0.6, deep: 0.9, color, plain: true });
    } else roof(p, [xs[0] - 1, xs[1] + 1], [zs[0] - 1, zs[1] + 1], [h, h + 5], { hip: 7, color: ROOF });
    if (fine && cols) for (const g of [f.s, f.n]) windows(p, g, { n: cols, half: 0.9, rows, color: DARK });
  };

  // Castelvecchio: alto, merlato, con la loggia veneziana ad archi vicino alla cima
  const C = [-X + 16, -26], CZ = [-6, 14];
  block(C, CZ, 29, STONE, { cols: 9, rows: [[9, 12], [15, 18]] });
  const front = line([C[0], CZ[1]], [C[1], CZ[1]]), n = 7, u0 = front.span * 0.34, step = (front.span * 0.62) / n;
  pane(p, front, u0 + step * n / 2, step * n / 2 + 0.8, 20.4, 27.2, "#f3ecda", 0.06);
  for (let k = 0; k < n; k++) {
    const u = u0 + step * (k + 0.5);
    if (fine) light(p, front, u, step * 0.38, 21.2, 24.2, { rise: 2.2, keen: true, color: "#5a4436", w: 0.16, seg: 4 });
    else pane(p, front, u, step * 0.34, 21.2, 26, "#5a4436", 0.16);
  }
  // il torrione di Augusto, dietro: cilindro col coronamento in aggetto e i merli
  const [tx, tz] = [-X + 33, -8], deck = m.altezza_m - 2.4;
  drum(p, { x: tx, z: tz, n: fine ? 20 : 8, r0: 8.5, y0: 0, y1: deck - 5, color: BRICK, low: shade(BRICK, 0.76), top: null });
  drum(p, { x: tx, z: tz, n: fine ? 20 : 8, r0: 8.5, r1: 10, y0: deck - 5, y1: deck - 3.6, color: STONE, top: null });
  drum(p, { x: tx, z: tz, n: fine ? 20 : 8, r0: 10, y0: deck - 3.6, y1: deck, color: STONE, top: "#8d6a57" });
  merlons(p, ringAt(tx, tz, 10), { n: fine ? 12 : 6, y: deck, h: 2.4, deep: 0.9, color: STONE, plain: true });
  if (fine) for (const u of [-0.1, 0.06]) pane(p, Object.assign(ringAt(tx, tz, 8.5), {}), u, 0.012, deck - 11, deck - 8.5, DARK, 0.2);

  // la Giunta Albertiana e il Magno Palazzo, chiaro, col tetto basso
  block([-26, -10], [-8, 10], 22, PALACE, { cols: 5, rows: [[8, 11], [15, 18]] });
  block([-10, 48], [-10, 14], 22, PALACE, { crown: false, cols: 13, rows: [[5, 7], [10.5, 14], [17, 19.5]] });
  if (fine) columns(p, line([6, 14], [32, 14]), { n: 6, last: true, y0: 10, y1: 15.5, r: 0.7, w: 0.6, sides: 6, half: true, color: "#f2ead8" });
  // il muro lungo verso sud e Torre Aquila
  const curtain = (xa, xb, z, h, color) => {
    prism(p, [[xa, z + 2], [xb, z + 2], [xb, z], [xa, z]], 0, h, { color, low: shade(color, 0.72), top: "#a8987f" });
    merlons(p, line([xa, z + 2], [xb, z + 2]), { n: Math.max(2, Math.round((xb - xa) / (fine ? 5 : 12))), y: h, h: 2.4, share: 0.6, deep: 0.9, color, plain: true });
  };
  curtain(48, X - 16, -6, 14, WALL);
  block([X - 17, X - 4], [-12, 3], 27, STONE, { crown: false, cols: 2, rows: [[10, 13], [19, 22]] });
  // la cinta verso la città, con le tre rondelle
  curtain(-X + 4, X - 6, Z - 7, 9, WALL);
  box(p, [-X, -X + 3], [0, 9], [-Z, Z], WALL, { low: shade(WALL, 0.72) });
  box(p, [X - 3, X], [0, 8], [-12, Z], WALL, { low: shade(WALL, 0.72) });
  box(p, [-X + 3, -X + 18], [0, 9], [-Z, -Z + 3], WALL, { low: shade(WALL, 0.72) });
  for (const [x, z, r, h] of [[-X + 7, Z - 9, 9, 14], [-30, Z - 7, 7, 11], [X - 8, Z - 8, 8, 12]]) {
    drum(p, { x, z, n: fine ? 18 : 8, r0: r, r1: r * 0.9, y0: 0, y1: h, color: "#e0d8c6", low: shade(WALL, 0.85), top: "#b9a98c" });
    if (fine) {
      drum(p, { x, z, n: 18, r0: r * 0.95, y0: h * 0.68, y1: h * 0.76, color: "#f0e9d8", top: null });
      merlons(p, ringAt(x, z, r * 0.9), { n: 7, y: h, h: 2, share: 0.65, deep: 1, color: "#e0d8c6", plain: true });
    }
  }
}, { turned: true });
