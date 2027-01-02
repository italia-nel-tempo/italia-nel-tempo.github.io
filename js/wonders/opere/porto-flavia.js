// porto-flavia: il portale grigio con la bocca ad arco e la torretta a finestre, appeso a metà di una falesia chiara a picco sul mare, con la grotta sopra. Fronte verso +z.
import { box, crag, faces, line, merlons, pane, plate, shade, slab, wall, work, WATER } from "../parts.js";
import { arched } from "../parts-chiese.js";

const ROCK = "#ddd6c9", WARM = "#d0b9a0", GREY = "#b5b0a6", CONCRETE = "#a9a79b", DARK = "#241f1c", BUSH = "#5f7a42";

export default work("porto-flavia", { larghezza_m: 44, profondita_m: 24, altezza_m: 55, quota_bocca_m: 16, finestre_torre: 3 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, y = m.quota_bocca_m;
  // il mare e la falesia sono paesaggio
  p.land(() => {
  plate(p, [[-X, Z], [X, Z], [X, -2], [-X, -2]], 0.4, WATER);
  plate(p, [[-X, Z], [X, Z], [X, Z - 0.01], [-X, Z - 0.01]], 0, WATER);
  p.quad([-X, 0, Z], [X, 0, Z], [X, 0.4, Z], [-X, 0.4, Z], WATER);
  // la falesia: più sporgente al piede, piatta dove sta il portale
  const xs = fine ? [-22, -18, -14, -10, -7, -2, 3, 8, 11, 15, 19, 22] : [-22, -14, -7, 8, 15, 22];
  const tops = x => (x < -16 ? 38 : x < -8 ? 50 : x < 4 ? H : x < 10 ? 52 : x < 17 ? 46 : 34);
  const face = (x, level) => {
    const flat = x >= -7 && x <= 8 ? 1 : 0, bulge = Math.abs(x) > 16 ? -3 : Math.abs(x) > 9 ? 1.5 : 0;
    return [[5.5, 3.8, 3.8, 2.5, -1][level], [6.5, 3, 3, 2.5, -1][level]][1 - flat] + (flat || level > 3 ? 0 : bulge);
  };
  const levels = [k => 0, k => 15, k => 30, k => tops(xs[k]) * 0.82, k => tops(xs[k])];
  crag(p, { rows: levels.map((level, j) => ({ y: level, pts: xs.map(x => [x, face(x, j)]) })), color: (h, k) => shade(k % 7 === 0 ? WARM : k % 3 ? ROCK : GREY, 0.88 + 0.2 * (((k * 37) % 11) / 11)) });
  // cima, fianchi e dorso
  for (let k = 0; k + 1 < xs.length; k++) {
    const [a, b] = [xs[k], xs[k + 1]];
    p.quad([a, tops(a), face(a, 4)], [b, tops(b), face(b, 4)], [b, tops(b) * 0.9, -Z], [a, tops(a) * 0.9, -Z], shade(ROCK, 0.85));
    p.quad([a, 0, -Z], [b, 0, -Z], [b, tops(b) * 0.9, -Z], [a, tops(a) * 0.9, -Z], shade(k % 2 ? GREY : ROCK, 0.74 + 0.05 * (k % 3)));
  }
  for (const [k, x] of [[0, -X], [xs.length - 1, X]]) {
    const edge = [0, 1, 2, 3, 4].map(j => [x, levels[j](k), face(x, j)]);
    for (let j = 0; j < 4; j++) p.quad(edge[j], edge[j + 1], [x, edge[j + 1][1] * 0.9, -Z], [x, edge[j][1] * 0.9, -Z], shade(ROCK, 0.76 + 0.04 * j));
  }
  // macchia sulla cima e sulle cenge
  for (const [x, h, z, r] of [[-19, 37, 0, 2.6], [-12, 49, -4, 3], [12, 45, -4, 2.8], [19, 33, -2, 2.4], [-11, 30, 3.4, 1.8]]) box(p, [x - r, x + r], [h - 1, h + 1], [z - r * 0.6, z + r * 0.6], BUSH, { top: shade(BUSH, 1.15) });
  });
  // il portale col nome, sopra la bocca ad arco
  const z = 6.6, mouth = [[-1, y], [-1, y + 5.5], ...(fine ? [[-1.5, y + 7]] : []), [-3.5, y + 7.8], ...(fine ? [[-5.5, y + 7]] : []), [-6, y + 5.5], [-6, y]];
  slab(p, { outline: [[-7.5, y - 1], [-7.5, y + 12.5], [1.4, y + 12.5], [1.4, y - 1], [-1, y - 1], ...mouth, [-6, y - 1]], z: [4, z], color: CONCRETE });
  box(p, [-6.2, -0.8], [y - 1, y + 7.8], [4.1, 4.3], DARK);
  box(p, [-7.9, 1.6], [y + 12.5, y + 13.2], [4, z + 0.3], shade(CONCRETE, 1.15));
  const sign = line([-7.5, z], [1.4, z]);
  pane(p, sign, 4, 3.8, y + 8.6, y + 11.8, shade(CONCRETE, 1.18), 0.1);
  if (fine) for (const [row, count, half, h] of [[10.7, 5, 0.22, 0.75], [9, 6, 0.42, 1.3]]) for (let k = 0; k < count; k++) pane(p, sign, 4 + (k - (count - 1) / 2) * half * 2.7, half * 0.75, y + row, y + row + h * 0.9, DARK, 0.2);
  else for (const [h, w] of [[10.8, 2.2], [9.2, 3.2]]) pane(p, sign, 4, w, y + h, y + h + 0.8, DARK, 0.2);
  // balcone davanti alla bocca
  box(p, [-7, 0], [y - 1.6, y - 1], [4, z + 1.2], shade(CONCRETE, 0.85));
  if (fine) for (let x = -6.8; x <= 0; x += 1.2) box(p, [x, x + 0.18], [y - 1, y + 0.4], [z + 1, z + 1.18], DARK);
  box(p, [-7, 0], [y + 0.3, y + 0.55], [z + 1, z + 1.18], DARK);
  // la torretta a destra, con le finestre ad arco una sopra l'altra
  const tx = [1.4, 7.4], tz = [3.6, z + 0.5];
  box(p, tx, [y - 2, y + 17.5], tz, shade(CONCRETE, 1.04), { low: shade(CONCRETE, 0.8) });
  const front = line([tx[0], tz[1]], [tx[1], tz[1]]);
  for (let k = 0; k < m.finestre_torre; k++) {
    const at = y + 1.5 + k * 5;
    if (fine) arched(p, front, 3, 1.25, at - 0.2, at + 2.1, { rise: 1.25, seg: 4, color: shade(CONCRETE, 1.22), w: 0.08 });
    arched(p, front, 3, 0.9, at, at + 2, { rise: 0.9, seg: fine ? 4 : 2, color: DARK, w: 0.18 });
  }
  pane(p, front, 3, 2.1, y - 1.3, y - 0.2, shade(CONCRETE, 1.25), 0.15);
  box(p, [tx[0] - 0.4, tx[1] + 0.4], [y + 17.5, y + 18.2], [tz[0], tz[1] + 0.4], shade(CONCRETE, 1.15));
  if (fine) for (const f of faces(tx, tz)) merlons(p, f, { n: 4, y: y + 18.2, h: 0.9, color: CONCRETE, plain: true });
  // la grotta in alto, coi terrazzi e il muro in fondo
  const cave = [[-9, 33], [-10, 38], [-7, 43], [-1, 45], [5, 43.5], [8, 39], [8, 35], [1, 33]];
  slab(p, { outline: cave, z: [3.4, 4.2], color: "#4a3b30", cut: () => false });
  box(p, [-7.5, 0.5], [35, 40.5], [4.2, 4.6], "#a58c70");
  if (fine) for (const x of [-6, -3.4]) arched(p, line([x - 1, 4.6], [x + 1, 4.6]), 1, 0.65, 36, 38, { rise: 0.65, seg: 3, color: DARK, w: 0.06 });
  for (const [x0, x1, h] of [[-9.5, -0.5, 34], [-2, 8.4, 40]]) {
    box(p, [x0, x1], [h, h + 0.7], [4, 7], "#c9bba2");
    if (fine) { for (let x = x0; x <= x1; x += 1.5) box(p, [x, x + 0.16], [h + 0.7, h + 2], [6.8, 6.96], DARK); box(p, [x0, x1], [h + 2, h + 2.2], [6.8, 6.96], DARK); }
  }
  for (const x of [-1.8, 3.2]) box(p, [x, x + 0.9], [34, 40], [5.6, 6.4], "#c9bba2");
}, { turned: true });
