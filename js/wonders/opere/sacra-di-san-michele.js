// sacra-di-san-michele: l'abbazia in cima alla rupe, il blocco altissimo delle absidi con la loggetta in cima, i contrafforti,
// gli archi rampanti sul fianco della chiesa, il campanile e le rovine. Il fronte è quello che si vede dalla pianura.
import { arc, box, column, drum, jitter, line, mix, moved, pane, plate, roof, shade, tree, work, woodland } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("sacra-di-san-michele", {
  larghezza_m: 124, profondita_m: 92, altezza_m: 82, basamento_m: 26, rupe_m: 24, absidi: 3, archi_rampanti: 4,
}, (p, fine, m) => {
  const STONE = "#b0a48f", GREEN = "#7d8a7c", BRICK = "#a8745a", CREAM = "#cbb58e", RUIN = "#8f8175", TRIM = "#d8cdb4", SLATE = "#7a7d82", ROCK = "#877b6c";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, BASE = m.rupe_m, TOP = BASE + m.basamento_m;
  const dark = "#3b3129";

  const windows = (f, us, ys, half, h) => {
    for (const [i, u] of us.entries()) for (const [j, y] of ys.entries()) if (fine || (i + j) % 2 === 0) pane(p, f, u, half, y, y + h, dark, 0.15);
  };
  const block = ([x0, x1], [y0, y1], [z0, z1], color) => box(p, [x0, x1], [y0, y1], [z0, z1], color, { low: shade(color, 0.78) });

  // l'abbazia è girata di un terzo di quarto, perché da davanti si vedano insieme le absidi e il fianco
  p.within(moved(0, 0, 0, -0.45), () => {
    // il basamento: il blocco alto delle absidi, coi contrafforti
    block([8, 30], [BASE - 10, TOP + 8], [-12, 12], STONE);
    for (const x of [8, 18.5, 29]) for (const z of fine ? [12, -14] : [12]) block([x - 1.4, x + 1.4], [BASE - 10, TOP + 2], [z, z + 2], shade(STONE, 1.08));
    const south = line([8, 12], [30, 12]), east = line([30, 12], [30, -12]);
    arched(p, south, 6, 1.6, TOP - 12, TOP - 5, { color: dark, seg: fine ? 4 : 2, w: 0.2 });
    arched(p, south, 16, 1.6, TOP - 2, TOP + 3, { color: dark, seg: fine ? 4 : 2, w: 0.2 });
    // il corpo verde delle absidi sopra il basamento
    block([9, 30], [TOP + 8, TOP + 18], [-11, 11], GREEN);
    windows(line([9, 11], [30, 11]), [5, 11, 17], [TOP + 11], 1, 4);

    // le tre absidi verso est, con la loggetta di colonnine in cima
    for (const [z, r, up] of [[0, 6.5, 0], [-8.2, 3.6, -8], [8.2, 3.6, -8]].slice(0, m.absidi)) {
      const high = TOP + 18 + up;
      drum(p, { x: 30, z, n: fine ? 12 : 8, r0: r, y0: TOP - (up ? 2 : 6), y1: high, color: up ? STONE : GREEN, top: null });
      drum(p, { x: 30, z, n: fine ? 12 : 8, r0: r + 0.4, r1: 0, y0: up ? high : high + 6, y1: up ? high + 3.5 : high + 10.5, color: SLATE, top: null });
      if (up) continue;
      drum(p, { x: 30, z, n: fine ? 12 : 8, r0: r - 1.2, y0: high, y1: high + 5, color: dark, top: null });
      drum(p, { x: 30, z, n: fine ? 12 : 8, r0: r + 0.4, y0: high + 5, y1: high + 6, color: TRIM });
      for (let k = 0; k < (fine ? 9 : 5); k++) {
        const a = -0.2 + k * Math.PI * 1.13 / (fine ? 8 : 4);
        column(p, 30 + r * Math.sin(a), z + r * Math.cos(a), { y0: high, y1: high + 5, r0: fine ? 0.5 : 0.8, n: 4, color: TRIM });
      }
    }
    windows(east, [12], [TOP - 10, TOP + 2], 1.4, 5);

    // la chiesa: la navata alta verso ovest, col tetto a due falde e il timpano sopra le absidi
    block([-26, 30], [TOP - 6, TOP + 20], [-10, 6], STONE);
    block([-26, 30], [TOP + 20, TOP + 24], [-10, 6], BRICK);
    roof(p, [-27, 31], [-11, 7], [TOP + 24, TOP + 31], { color: SLATE, wall: STONE });
    windows(line([-26, 6], [9, 6]), [5, 13, 21, 29], [TOP + 14], 1.1, 4);

    // sul fianco gli archi rampanti: le falde inclinate sui contrafforti, coi pinnacoli
    for (let k = 0; k < m.archi_rampanti; k++) {
      const x = -20 + k * 8.5;
      const y = TOP + 12 + k * 1.4;
      block([x - 1.2, x + 1.2], [TOP - 4, y], [12, 15], shade(STONE, 1.05));
      p.quad([x - 1.4, y, 15], [x + 1.4, y, 15], [x + 1.4, y + 9, 6], [x - 1.4, y + 9, 6], TRIM);
      p.quad([x - 1.4, y - 2, 15], [x + 1.4, y - 2, 15], [x + 1.4, y + 7, 6], [x - 1.4, y + 7, 6], shade(STONE, 0.8));
      for (const s of [-1.4, 1.4]) p.quad([x + s, y - 2, 15], [x + s, y, 15], [x + s, y + 9, 6], [x + s, y + 7, 6], STONE);
      block([x - 0.9, x + 0.9], [y, y + 4], [13.4, 15], TRIM);
    }

    // il campanile quadrato con le bifore, dietro la chiesa
    block([-6, 5], [TOP - 20, m.altezza_m - 3], [-20, -9], STONE);
    drum(p, { x: -0.5, z: -14.5, n: 4, turn: 0, r0: 8.6, r1: 0, y0: m.altezza_m - 3, y1: m.altezza_m, color: BRICK, top: null });
    for (const f of [line([5, -9], [5, -20]), line([5, -20], [-6, -20]), line([-6, -20], [-6, -9]), line([-6, -9], [5, -9])]) {
      for (const y of fine ? [m.altezza_m - 10, m.altezza_m - 19] : [m.altezza_m - 10]) for (const u of [3.4, 7.6]) {
        arched(p, f, u, 1.2, y, y + 3.4, { color: dark, seg: fine ? 4 : 2, w: 0.2 });
      }
    }

    // il monastero a più piani davanti al fianco, e la foresteria merlata più in basso
    block([-34, 3], [BASE - 8, TOP + 4], [13, 25], CREAM);
    roof(p, [-35, 4], [12, 26], [TOP + 4, TOP + 8], { hip: 5, color: SLATE });
    windows(line([-34, 25], [3, 25]), fine ? [4, 10, 16, 22, 28, 33] : [7, 18, 29], fine ? [BASE, BASE + 7, BASE + 14, TOP - 4] : [BASE + 3, BASE + 17], 1.1, 3);
    windows(line([-34, 13], [-34, 25]), [3, 9], [BASE + 7, TOP - 4], 1, 3);
    block([-52, -24], [6, BASE + 2], [24, 34], CREAM);
    for (let x = -51; x < -24; x += fine ? 4 : 9) block([x, x + 2.2], [BASE + 2, BASE + 4.6], [32.5, 34], CREAM);
    windows(line([-52, 34], [-24, 34]), [6, 14, 22], [BASE - 7], 1.2, 3.5);
    // la casetta sotto le absidi e la scalinata
    block([10, 24], [4, BASE - 2], [24, 33], CREAM);
    roof(p, [9, 25], [23, 34], [BASE - 2, BASE + 2], { hip: 4, color: SLATE });
    p.quad([-4, 10, 34], [2, 10, 34], [10, BASE - 2, 16], [4, BASE - 2, 16], TRIM);

    // le rovine: i muri con le grandi arcate del monastero nuovo e la torre della bell'Alda, sola sullo spuntone
    const arches = (x0, y0, w, h, z) => {
      const hole = arc(x0 + 1.5, x0 + w - 1.5, y0 + h * 0.5, w / 2 - 1.5, fine ? 6 : 3);
      mass(p, [[x0, y0], [x0 + 1.5, y0], ...hole, [x0 + w - 1.5, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], [z - 1.2, z + 1.2], RUIN);
    };
    for (const [x, y, h] of [[32, BASE, 18], [40, BASE - 3, 15]]) arches(x, y - 2, 8, h, -14);
    arches(33, BASE - 4, 9, 11, -24);
    block([47, 53], [8, TOP + 8], [-4, 2], shade(RUIN, 0.92));
    block([47, 50], [TOP + 8, TOP + 12], [-4, 2], shade(RUIN, 0.92));

  });

  // la rupe del Pirchiriano coi boschi al piede
  p.land(() => {
    const n = fine ? 22 : 12;
    const ring = (rx, rz, cx, y, rough, seed) => Array.from({ length: n }, (_, k) => {
      const a = k / n * Math.PI * 2, s = 1 + (jitter(k * 7 + seed) - 0.5) * rough;
      const sq = v => Math.sign(v) * Math.abs(v) ** 0.75;
      return [cx + rx * sq(Math.sin(a)) * s, y + (y ? (jitter(k * 11 + seed) - 0.5) * 4 : 0), rz * sq(Math.cos(a)) * s];
    });
    const rows = [ring(X, Z, 0, 0, 0, 1), ring(X - 10, Z - 8, 0, 8, 0.18, 2), ring(46, 32, 1, BASE - 7, 0.2, 3), ring(34, 22, 3, BASE + 1, 0.14, 4)];
    rows.forEach((row, j) => {
      if (!j) return;
      for (let k = 0; k < n; k++) {
        const q = (k + 1) % n, low = rows[j - 1];
        const tone = j === 1 ? woodland(low[k][0], 0, low[k][2]) : shade(mix(ROCK, "#5d6b48", j === 2 && jitter(k * 3) > 0.6 ? 0.6 : 0), 0.78 + jitter(k * 5 + j) * 0.42);
        p.tri(low[k], low[q], row[q], tone); p.tri(low[k], row[q], row[k], shade(tone, 1.1));
      }
    });
    plate(p, rows.at(-1).map(q => [q[0], q[2]]), BASE - 1, shade(ROCK, 0.95));
    for (let k = 0; k < (fine ? 80 : 0); k++) {
      const a = jitter(k * 3 + 1) * Math.PI * 2, s = jitter(k * 5 + 2);
      const x = (X - 5 - s * 9) * Math.sin(a), z = (Z - 5 - s * 7) * Math.cos(a), h = 5 + 4 * jitter(k);
      tree(p, [x, 2 + s * 5, z], h, 2.8, shade("#4f7440", 0.8 + 0.4 * jitter(k * 11)), 5);
    }
  });
}, { turned: true });
