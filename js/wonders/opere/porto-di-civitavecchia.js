// porto-di-civitavecchia: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, TAU, TILE, WINDOW, arcade, at, box, broadleaf, coast, drum, horreum, jitter, lerp, line, meadow, mix, moved,
  pine, prism, sea, shade, ship, smooth, steps, wall, work,
} from "../parts.js";


// Porto di Civitavecchia, com'era quello di Traiano: il bacino tondo fra un molo ad arco e uno diritto su arcate, l'isola artificiale davanti
// alla bocca, quattro torri tonde sulle punte, la darsena scavata nella riva. Le altezze sono circa tre volte il vero rispetto alla pianta.
export default work("porto-di-civitavecchia", {
  bacino_diametro_m: 500, moli: 2, molo_levante_m: 350, molo_ponente_m: 250, torri: 4, isola: 1, antemurale_m: 350,
}, (p, fine, m) => {
  const R = m.bacino_diametro_m / 2, MID = R + 15, SEA = 3, QUAY = 12, RX = 484, RZ = 482, [CX, CZ] = [60, -25], SHORE = 1.6, STONE = "#e0cfa8", n = fine ? 40 : 12;
  // punto attorno al centro del bacino: angolo da sud verso est e distanza, oppure scarto [x, z]
  const on = (a, r) => [CX + r * Math.sin(a), CZ + r * Math.cos(a)], off = ([x, z]) => [CX + x, CZ + z];
  const fields = (x, y, z) => mix(meadow(x / 5, y, z / 5), "#c9b888", 0.75 * smooth((330 - Math.hypot(x - CX, z - CZ)) / 60));
  sea(p, RX * 0.985, RZ * 0.985, SEA, fine);
  // la terra: la riva tonda del bacino e, a nord-ovest, la darsena a trapezio col suo canale
  const outer = coast(p, { rx: RX, rz: RZ, k: 0.93, a0: SHORE, a1: TAU - SHORE, n: fine ? 36 : 9, y: QUAY, color: fields });
  const GATE = 3.7, HALF = 0.048, [D, C, B, A] = [[-150, -330], [-280, -335], [-440, -160], [-272, -75]].map(off);
  const side = t => [lerp(D[0], A[0], t), lerp(D[1], A[1], t)], dock = [side(0.157), D, C, B, A, side(0.243)];
  const basin = Array.from({ length: n + 1 }, (_, k) => lerp(SHORE, TAU - SHORE, k / n)), around = [...basin.filter(a => a < GATE - HALF - 0.02), GATE - HALF].map(a => on(a, R));
  const inner = [...around, ...dock, ...[GATE + HALF, ...basin.filter(a => a > GATE + HALF + 0.02)].map(a => on(a, R))];
  prism(p, [...inner, ...[...outer].reverse()], 0, QUAY, { color: "#d6c49b", low: "#8f8062", top: "#a7ad6c" });
  // banchine chiare lungo il bacino e la darsena
  const kerb = (a0, a1, k) => { for (let j = 0; j < k; j++) { const [a, b] = [j, j + 1].map(v => lerp(a0, a1, v / k)),
    q = [on(a, R), on(b, R), on(b, R + 26), on(a, R + 26)]; p.quad(...q.map(([x, z]) => [x, QUAY + 0.6, z]), "#e6d8b4"); } };
  kerb(SHORE, GATE - HALF, fine ? 24 : 9); kerb(GATE + HALF, TAU - SHORE, fine ? 10 : 3);
  for (const [q, t] of [[C, D], [B, C], [A, B]]) { const f = line(q, t); p.quad(f(0, QUAY + 0.5, 0), f(f.span, QUAY + 0.5, 0), f(f.span, QUAY + 0.5, 15), f(0, QUAY + 0.5, 15), "#e6d8b4"); }
  // diga lungo la linea spezzata path: larga da d0 a d1 metri a sinistra di chi la percorre, alta y1
  const dike = (path, d0, d1, y1, color) => {
    const edge = path.map((q, k) => {
      const [a, b] = [path[Math.max(0, k - 1)], path[Math.min(path.length - 1, k + 1)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [d0, d1].map(d => [q[0] + (b[1] - a[1]) / L * d, q[1] - (b[0] - a[0]) / L * d]);
    });
    const wall = (q, t, c) => p.quad([q[0], 0, q[1]], [t[0], 0, t[1]], [t[0], y1, t[1]], [q[0], y1, q[1]], [shade(c, 0.6), shade(c, 0.6), c, c]);
    edge.slice(1).forEach((b, k) => {
      const a = edge[k];
      for (const i of [0, 1]) wall(a[i], b[i], color);
      p.quad(...[a[0], b[0], b[1], a[1]].map(([x, z]) => [x, y1, z]), shade(color, 1.08));
    });
    for (const e of [edge[0], edge.at(-1)]) wall(...e, shade(color, 0.85));
  };
  // torre tonda sul suo basamento
  const tower = ([x, z]) => {
    const t = { x, z, n: fine ? 14 : 5 };
    drum(p, { ...t, r0: 34, r1: 32, y0: 0, y1: QUAY + 4, color: STONE, low: shade(STONE, 0.6) });
    drum(p, { ...t, r0: 23, r1: 20.5, y0: QUAY + 4, y1: 72, color: "#ead9b0", low: "#bda67c", top: "#cdb98e" });
    if (fine) drum(p, { ...t, r0: 24, y0: 72, y1: 79, color: "#f3e6c4", low: "#d9c69c", top: "#cdb98e" });
    drum(p, { ...t, r0: 13, r1: 12, y0: 72, y1: 98, color: "#ead9b0", low: "#c4ae84", top: null });
    drum(p, { ...t, r0: 15.5, r1: 0, y0: 98, y1: 109, color: "#c07a5e", low: TILE });
    if (fine) for (const y of [36, 54]) for (let j = 0; j < 6; j++) {
      const a = (j + 0.5) / 6 * TAU, w = 1.9, out = 22.7 - (y - 16) * 0.035, at = (d, h) => [x + out * Math.sin(a) + d * Math.cos(a), h, z + out * Math.cos(a) - d * Math.sin(a)];
      p.quad(at(-w, y - 4), at(w, y - 4), at(w, y + 4), at(-w, y + 4), WINDOW);
    }
  };
  // il molo di levante, detto del Bicchiere: un arco di cerchio pieno, col muro verso il largo
  const steps = (k, f) => Array.from({ length: k + 1 }, (_, j) => f(j / k));
  const east = steps(fine ? 16 : 5, t => on(SHORE - m.molo_levante_m / MID * t, MID));
  dike(east, -15, 15, QUAY, STONE); dike(east, -15, -6, QUAY + 13, "#d4bf94");
  // il molo di ponente, detto del Lazzaretto: diritto e più corto, su arcate aperte all'acqua
  const root = off([-MID, 0]), lean = 0.1, west = [root, [root[0] + m.molo_ponente_m * Math.sin(lean), root[1] + m.molo_ponente_m * Math.cos(lean)]];
  dike(west, -15, 15, QUAY, STONE); dike(west, 6, 15, QUAY + 13, "#d4bf94");
  for (const [f, s] of [[line(...west), 15], [line(west[1], west[0]), 15]]) arcade(p, f,
    { u0: 6, u1: f.span - 34, n: fine ? 11 : 4, y0: 0, y1: QUAY, w: s + 0.3, open: 0.62, sill: SEA, spring: 6, rise: 4, seg: fine ? 4 : 1, color: STONE,
    low: shade(STONE, 0.7), dark: "#2f3f46" });
  // l'isola artificiale: una scogliera ad arco, il muro sul lato del largo, una torre a ogni capo
  const BEND = 0.9, r = m.antemurale_m / BEND, back = 435 - r, isle = steps(fine ? 14 : 3, t => off([-110 + r * Math.sin(BEND * (t - 0.5)), back + 25 + r * Math.cos(BEND * (t - 0.5))]));
  dike(isle, -20, 18, QUAY - 1, "#b9ab8e"); dike(isle, -14, -2, QUAY + 11, STONE);
  for (const q of [east.at(-1), west[1], isle[0], isle.at(-1)]) tower(q);
  if (fine) for (let j = 0; j < 40; j++) {
    const a = BEND * (lerp(0.06, 0.94, jitter(j * 3)) - 0.5), d = r + 21 + jitter(j * 5) * 6, [x, z] = off([-110 + d * Math.sin(a), back + 25 + d * Math.cos(a)]), s = 4 + jitter(j * 7) * 5;
    p.within(moved(x, 0, z, j), () => box(p, [-s, s], [0, s * 1.3], [-s * 0.8, s * 0.8], shade("#a39a86", 0.85 + jitter(j) * 0.3)));
  }
  // magazzini attorno al bacino
  for (const a of [2, 2.46, 2.92, 3.38]) {
    const [x, z] = on(a, R + 40), c = Math.cos(a), q = Math.sin(a), L = 52;
    horreum(p, line([x - L * c, z + L * q], [x + L * c, z - L * q]), { u0: 2 * L, u1: 0, deep: -40, tall: 24, y: QUAY, n: 8, fine });
  }
  const near = [[-60, 90, 0.5, 74], [96, -40, 2.4, 66]], ships = fine
    ? [...near, [-90, -90, -0.4, 58], [-265, -200, 1.1, 62], [-85, 300, 1.75, 66], [170, 335, 2.6, 66], [-375, 170, 0.6, 62]] : near;
  for (const [x, z, a, L] of ships) { const [u, v] = off([x, z]); ship(p, [u, SEA, v], L, a, fine, 1.15); }
  for (let j = 0; j < (fine ? 60 : 0); j++) {
    const a = lerp(1.95, 3.6, jitter(j * 3 + 2)), [x, z] = on(a, 325 + jitter(j * 5 + 2) * 90);
    if (Math.hypot(x / RX, z / RZ) > 0.9) continue;
    if (j % 3) broadleaf(p, [x, QUAY - 1, z], 7 + jitter(j) * 4, j); else pine(p, [x, QUAY, z], 32 + jitter(j) * 8, 13, true);
  }
}, { turned: true });
