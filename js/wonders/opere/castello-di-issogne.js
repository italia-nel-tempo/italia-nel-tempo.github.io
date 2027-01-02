// castello-di-issogne: il palazzo a ferro di cavallo attorno al cortile con la fontana del melograno, le torrette agli angoli,
// i tetti di pietra coi comignoli merlati, il giardino davanti; fuori è spoglio. Il cortile si apre verso il fronte.
import { ball, box, drum, faces, jitter, line, pane, plate, roof, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("castello-di-issogne", {
  larghezza_m: 72, profondita_m: 78, altezza_m: 30, ali: 3, torrette: 4,
}, (p, fine, m) => {
  const PLASTER = "#c9bda6", OLD = "#b5ab98", STONE = "#958c7e", ROOF = "#8a8c8e", DARK = "#3c332b", IRON = "#4a4238", LEAF = "#5f7f3a", RED = "#b0392c", GRASS = "#6f8f45",
    GRAVEL = "#c3b49a";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, BACK = -Z, FRONT = 14, IN = 14, OUT = 30, H = 16;

  const windows = (f, n, ys, half = 0.9) => {
    for (let k = 0; k < (fine ? n : Math.ceil(n / 3)); k++) for (const y of fine ? ys : ys.slice(1, 2)) {
      pane(p, f, (k + 0.5) * f.span / (fine ? n : Math.ceil(n / 3)), half, y, y + 2.2, DARK, 0.12);
    }
  };
  // un corpo col tetto a falde di lose
  const body = (xs, zs, h, axis, color = PLASTER) => {
    box(p, xs, [0, h], zs, color, { low: shade(color, 0.8), top: null });
    roof(p, [xs[0] - 0.8, xs[1] + 0.8], [zs[0] - 0.8, zs[1] + 0.8], [h, h + 5.5], { axis, hip: 3.5, color: ROOF });
  };

  // le tre ali: quella di fondo col loggiato e le due ai lati
  const wings = [[[-OUT, OUT], [BACK + 2, BACK + 16], H - 1, "x"], [[-OUT, -IN], [BACK + 16, FRONT], H, "z"], [[IN, OUT], [BACK + 16, FRONT], H - 2, "z"]];
  for (const [xs, zs, h, axis] of wings.slice(0, m.ali)) body(xs, zs, h, axis);
  const back = line([-IN, BACK + 16], [IN, BACK + 16]);
  for (let k = 0; k < 5; k++) {
    const u = (k + 0.5) * back.span / 5;
    arched(p, back, u, 2.1, 0, 3.4, { color: DARK, seg: fine ? 4 : 2, w: 0.15 });
    arched(p, back, u, 1.9, H - 6.5, H - 4.4, { color: DARK, seg: fine ? 4 : 2, w: 0.15 });
  }
  if (fine) for (const u of [3, 10, 18, 25]) pane(p, back, u, 0.9, 7, 9.4, DARK, 0.12);
  for (const [f, n] of [[line([-IN, FRONT], [-IN, BACK + 16]), 5], [line([IN, BACK + 16], [IN, FRONT]), 5]]) {
    for (let k = 0; k < 4; k++) arched(p, f, (k + 0.5) * f.span / 4, 2, 0, 3.2, { color: DARK, seg: fine ? 4 : 2, w: 0.15 });
    windows(f, n, [6.5, 10.5]);
  }
  windows(line([-OUT, BACK + 2], [-OUT, FRONT]), 8, [3, 7.5, 11.5]);
  windows(line([OUT, FRONT], [OUT, BACK + 2]), 8, [3, 7, 10.5]);
  windows(line([OUT, BACK + 2], [-OUT, BACK + 2]), 9, [3, 7, 11]);
  for (const s of [-1, 1]) windows(line([s * 22 - 8, FRONT], [s * 22 + 8, FRONT]), 3, [6, 10]);

  // le torri agli angoli, poco più alte del resto, col piede di pietra e la cimasa appuntita
  const towers = [[-OUT, FRONT - 4, 5.5, H + 7], [OUT - 1, FRONT - 5, 5, H + 5], [-OUT, BACK + 5, 3.2, H + 6], [OUT - 1, BACK + 6, 4, H + 4]].slice(0, m.torrette);
  for (const [x, z, r, h] of towers) {
    box(p, [x - r, x + r], [0, 5], [z - r, z + r], STONE);
    box(p, [x - r + 0.3, x + r - 0.3], [5, h], [z - r + 0.3, z + r - 0.3], PLASTER, { top: null });
    drum(p, { x, z, n: 4, turn: 0, r0: (r + 0.5) * Math.SQRT2, r1: 0, y0: h, y1: h + r * 0.9, color: ROOF, top: null });
    if (fine) {
      box(p, [x - 0.15, x + 0.15], [h + r * 0.9 - 0.4, h + r * 0.9 + 1.6], [z - 0.15, z + 0.15], IRON);
      for (const f of faces([x - r + 0.3, x + r - 0.3], [z - r + 0.3, z + r - 0.3])) for (const y of [8, h - 5]) pane(p, f, f.span / 2, 0.8, y, y + 2.2, DARK, 0.15);
    }
  }
  // i comignoli alti, merlati
  for (const [x, z] of [[-22, -2], [-22, 10], [22, -6], [-12, BACK + 9], [12, BACK + 9]].slice(0, fine ? 5 : 2)) {
    const top = x === -22 && z === 10 ? m.altezza_m : 26;
    box(p, [x - 1, x + 1], [H, top - 1], [z - 1, z + 1], OLD);
    box(p, [x - 1.4, x + 1.4], [top - 1, top], [z - 1.4, z + 1.4], STONE);
  }

  // il muro di pietra che chiude il cortile verso il giardino, basso, col portale
  for (const s of [-1, 1]) {
    box(p, s < 0 ? [-IN, -2.5] : [2.5, IN], [0, 4], [FRONT - 1.4, FRONT], STONE);
    box(p, [s * 2.5 - 0.8, s * 2.5 + 0.8], [0, 5.6], [FRONT - 1.7, FRONT + 0.3], OLD);
  }

  // la fontana del melograno in mezzo al cortile: la vasca a otto lati, il fusto di ferro, la chioma coi frutti, ingrandita
  const fz = -6;
  drum(p, { z: fz, n: 8, r0: 4.4, y0: 0, y1: 1.4, color: "#b8ae9a" });
  drum(p, { z: fz, n: 8, r0: 3.7, y0: 1.4, y1: 1.5, color: "#5b7d92" });
  drum(p, { z: fz, n: 5, r0: 0.7, y0: 1.4, y1: 6.5, color: IRON });
  ball(p, [0, 7.8, fz], 3.4, LEAF, fine ? 8 : 5);
  for (let k = 0; k < (fine ? 10 : 4); k++) {
    const a = k * 2.4, y = 7 + 3 * jitter(k);
    const r = 3.3 * Math.cos(Math.asin(Math.min(0.95, Math.max(-0.9, (y - 7.8) / 3.4))));
    box(p, [r * Math.sin(a) - 0.4, r * Math.sin(a) + 0.4], [y, y + 0.8], [fz + r * Math.cos(a) - 0.4, fz + r * Math.cos(a) + 0.4], RED, { low: RED });
  }

  // il giardino davanti, con le aiuole squadrate e il muro di cinta
  p.land(() => {
    plate(p, [[-X, Z], [X, Z], [X, BACK], [-X, BACK]], 0, GRASS);
    plate(p, [[-IN, FRONT - 1.4], [IN, FRONT - 1.4], [IN, BACK + 16], [-IN, BACK + 16]], 0.1, GRAVEL);
    plate(p, [[-26, 36], [26, 36], [26, 17], [-26, 17]], 0.1, GRAVEL);
    for (const x of [-17, 0, 17]) for (const z of fine ? [22, 31] : [26]) {
      box(p, [x - 6.5, x + 6.5], [0.1, 1], [z - 3, z + 3], "#4c6b34", { top: "#86a552" });
    }
    for (const s of [-1, 1]) box(p, s < 0 ? [-X, -X + 1.2] : [X - 1.2, X], [0, 3], [FRONT, Z], STONE);
    box(p, [-X, X], [0, 3], [Z - 1.2, Z], STONE);
    if (fine) for (const [x, z] of [[-30, 33], [30, 30], [30, 20]]) tree(p, [x, 0, z], 9, 2.8, "#46662f", 6);
  });
}, { turned: true });
