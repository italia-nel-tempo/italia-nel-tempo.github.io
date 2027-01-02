// skyway-monte-bianco: la stazione di Punta Helbronner sulla cresta di roccia e neve, coi volumi grigi a sbalzo, la terrazza
// tonda, e la cabina sferica appesa ai cavi. I cavi scendono verso sinistra. I pezzi comuni sono in parts.js.
import { box, column, drum, jitter, line, mix, pane, shade, work } from "../parts.js";
import { mass } from "../parts-chiese.js";

export default work("skyway-monte-bianco", {
  larghezza_m: 110, profondita_m: 84, altezza_m: 82, quota_stazione_m: 34, terrazza_m: 22, cabina_m: 12, volumi: 4,
}, (p, fine, m) => {
  const ZINC = "#a7aeb4", CONCRETE = "#b9b6ae", GLASS = "#3f5a70", DECK = "#dfe3e6", STEEL = "#d4d8da", CABLE = "#33383d", SNOW = "#eef2f6", ROCK = "#6f6862",
    WHITE = "#f7f8f8", BLACK = "#22272c", WHEEL = "#d9a12e";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, Q = m.quota_stazione_m, H = m.altezza_m;

  // la cresta: anelli di roccia spezzata che salgono alla stazione, con le chiazze di neve
  p.land(() => {
    const n = fine ? 22 : 12;
    const ring = (rx, rz, cx, y, rough, seed) => Array.from({ length: n }, (_, k) => {
      const a = k / n * Math.PI * 2, s = 1 + (jitter(k * 7 + seed) - 0.5) * rough;
      const sq = v => Math.sign(v) * Math.abs(v) ** 0.8;
      return [cx + rx * sq(Math.sin(a)) * s, y && y + (jitter(k * 11 + seed) - 0.5) * 7, rz * sq(Math.cos(a)) * s];
    });
    // il primo anello ha i quattro punti estremi, così la pianta è la stessa nelle due forme
    const foot = Array.from({ length: n }, (_, k) => {
      const a = k / n * Math.PI * 2, sq = v => Math.sign(v) * Math.abs(v) ** 0.6;
      return [X * sq(Math.sin(a)), 0, Z * sq(Math.cos(a))];
    });
    for (const [k, x, z] of [[0, 0, Z], [1, X, 0], [2, 0, -Z], [3, -X, 0]]) {
      let best = 0;
      foot.forEach((q, i) => { if (Math.hypot(q[0] - x, q[2] - z) < Math.hypot(foot[best][0] - x, foot[best][2] - z)) best = i; });
      foot[best] = [x, 0, z];
    }
    const rows = [foot, ring(X * 0.66, Z * 0.66, 3, Q * 0.38, 0.3, 2), ring(X * 0.42, Z * 0.44, 2, Q * 0.7, 0.3, 3), ring(19, 14, 2, Q, 0.12, 4)];
    for (let j = 1; j < rows.length; j++) for (let k = 0; k < n; k++) {
      const q = (k + 1) % n, low = rows[j - 1], high = rows[j];
      // canaloni di neve interi fra coste di roccia, più neve in alto
      const snowy = jitter(k * 13 + 3) < 0.34 || (j === 3 && jitter(k * 7) < 0.7);
      const tone = d => (snowy ? shade(SNOW, 0.92 + jitter(k + j * 3) * 0.08 - d * 0.05) : shade(ROCK, 0.85 + jitter(k * 5 + j * 11) * 0.3 - d * 0.12));
      p.tri(low[k], low[q], high[q], tone(0)); p.tri(low[k], high[q], high[k], tone(1));
    }
    for (let k = 0; k < n; k++) p.tri(rows.at(-1)[k], rows.at(-1)[(k + 1) % n], [2, Q + 1, 0], shade(SNOW, 0.96));
    // le guglie di roccia della cresta
    for (const [x, z, r, h] of [[-34, -12, 10, Q + 12], [30, -14, 11, Q + 6], [40, 12, 8, Q - 8]]) {
      drum(p, { x, z, n: fine ? 7 : 5, r0: r, r1: 0, y0: 6, y1: h, color: mix(ROCK, SNOW, 0.12), low: shade(ROCK, 0.8), top: null });
    }
  });

  // lo zoccolo di cemento e i volumi di zinco che si allargano in alto, con le vetrate
  box(p, [-15, 17], [Q - 6, Q + 11], [-11, 8], CONCRETE, { low: shade(CONCRETE, 0.72) });
  const pods = [[-14, 7, 6, 27], [-3, 9, 6.5, 30], [10, 9, 6, 32], [20, -1, 6, 26]].slice(0, m.volumi);
  pods.forEach(([x, z, half, top], k) => {
    const y0 = Q + 5, y1 = Q + top - 14, y2 = Q + top - 6, lean = k === 3 ? 4 : 0;
    mass(p, [[x - half * 0.62, y0], [x + half * 0.62, y0], [x + half + lean * 0.4, y1 + 3], [x + half + lean * 0.4, y2 + 3], [x - half, y2], [x - half, y1]],
      [z - 5, z + 7], ZINC, { low: shade(ZINC, 0.8) });
    const f = line([x - half, z + 7], [x + half, z + 7]);
    pane(p, f, half, half * 0.78, y1 + 1.5, y2 - 0.8, GLASS, 0.15);
    if (fine) for (const u of [half * 0.55, half * 1, half * 1.45]) pane(p, f, u, 0.2, y1 + 1.5, y2 - 0.8, STEEL, 0.25);
  });

  // le due torrette delle pulegge coi cavi, e l'albero delle antenne
  for (const x of [-9, 5]) {
    box(p, [x - 1, x + 1], [Q + 16, Q + 29], [-2, 2], STEEL);
    box(p, [x - 4, x + 4], [Q + 29, Q + 30.5], [-2.5, 2.5], STEEL);
    box(p, [x - 1.4, x + 1.4], [Q + 26, Q + 29], [2, 2.8], WHEEL);
  }
  for (const s of [-1, 1]) column(p, 1 + s * 1.8, -5, { y0: Q + 11, y1: H - 8, r0: 0.5, n: 4, color: STEEL });
  box(p, [0.4, 1.6], [Q + 11, H], [-5.6, -4.4], STEEL, { low: STEEL });
  for (const y of [H - 9, H - 4]) box(p, [-2.5, 4.5], [y, y + 0.6], [-5.4, -4.6], STEEL, { low: STEEL });

  // la terrazza tonda panoramica sul suo stelo, con la ringhiera
  const R = m.terrazza_m / 2, ty = Q + 30, n = fine ? 18 : 10, tx = 22, tz = -12;
  drum(p, { x: tx, z: tz, n: 6, r0: 2.6, y0: Q - 4, y1: ty - 2, color: STEEL });
  drum(p, { x: tx, z: tz, n, r0: R * 0.55, r1: R, y0: ty - 3, y1: ty, color: STEEL, top: null });
  drum(p, { x: tx, z: tz, n, r0: R, y0: ty, y1: ty + 1, color: WHITE, top: DECK });
  drum(p, { x: tx, z: tz, n, r0: R, y0: ty + 2.8, y1: ty + 3.5, color: STEEL, top: null });
  if (fine) for (let k = 0; k < n; k++) {
    const a = k / n * Math.PI * 2;
    column(p, tx + R * 0.96 * Math.sin(a), tz + R * 0.96 * Math.cos(a), { y0: ty + 1, y1: ty + 2.8, r0: 0.25, n: 3, color: STEEL });
  }

  // i due cavi portanti, dalle pulegge fino al bordo verso valle
  const cable = (a, b, z, t = 0.55) => {
    p.quad([a[0], a[1], z], [b[0], b[1], z], [b[0], b[1] + t, z], [a[0], a[1] + t, z], CABLE);
    p.quad([a[0], a[1] + t, z - t], [b[0], b[1] + t, z - t], [b[0], b[1] + t, z + t], [a[0], a[1] + t, z + t], CABLE);
  };
  const start = [-11, Q + 28], end = [-X + 2, Q + 5], at = x => start[1] + (end[1] - start[1]) * (x - start[0]) / (end[0] - start[0]);
  for (const z of [10, 14]) cable(start, end, z);
  for (const z of [10, 14]) cable([-11, Q + 28], [-9, Q + 29.5], z);
  // la cabina sferica appesa ai cavi, ingrandita: fondo bianco, fascia di vetro scuro, calotta
  const cx = -34, r = m.cabina_m / 2, cy = at(cx) - r - 6, seg = fine ? 14 : 8, cab = { x: cx, z: 12, n: seg };
  drum(p, { ...cab, r0: r * 0.35, r1: r * 0.8, y0: cy - r * 0.78, y1: cy - r * 0.45, color: WHITE, top: null });
  drum(p, { ...cab, r0: r * 0.8, r1: r, y0: cy - r * 0.45, y1: cy - r * 0.1, color: WHITE, top: null });
  drum(p, { ...cab, r0: r, y0: cy - r * 0.1, y1: cy + r * 0.55, color: BLACK, low: BLACK, top: null });
  drum(p, { ...cab, r0: r * 1.02, r1: r * 0.8, y0: cy + r * 0.55, y1: cy + r * 0.8, color: WHITE, top: WHITE });
  box(p, [cx - 0.7, cx + 0.7], [cy + r * 0.8, at(cx)], [11.3, 12.7], BLACK, { low: BLACK });
  box(p, [cx - 3.5, cx + 3.5], [at(cx) - 0.6, at(cx) + 1], [9.5, 14.5], BLACK);
}, { turned: true });
