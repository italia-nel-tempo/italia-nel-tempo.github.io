// pont-d-ael: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, WINDOW, arches, band, box, broadleaf, conifer, hills, jitter, line, mix, pane, plate, scatter, semicircle,
  shade, smooth, woodland, work,
} from "../parts.js";


// Pont d'Aël: un muro lungo e sottile di pietra grigia che scavalca con un arco solo la gola del torrente; la cornice alla quota del
// passaggio coperto, le file di aperture che gli danno luce, il parapetto. Attorno, i due versanti di bosco e di roccia.
export default work("pont-d-ael", {
  lunghezza_m: 60.46, larghezza_m: 2.26, archi: 1, luce_arco_m: 14.24, profondita_gola_m: 66, larghezza_gola_m: 12,
}, (p, fine, m) => {
  const FLOOR = 0.4, DECK = FLOOR + m.profondita_gola_m, W = m.larghezza_m / 2, L = m.lunghezza_m / 2, HALF = m.luce_arco_m / 2, SPRING = DECK - 13.8, STONE = "#bdb6a4";
  const edge = m.larghezza_gola_m / 2, RZ = 35;
  const ground = (x, y, z) => {
    const bare = Math.max(smooth((50 - y) / 5) * smooth((26 - Math.abs(x)) / 8), 0.75 * smooth(Math.sin(x / 5 + z / 7 + y / 9) * 3 - 1.7));
    return mix(woodland(x * 1.6, y, z * 1.6), mix("#8b8578", "#b9b19f", 0.5 + 0.5 * Math.sin(x * 1.3 + z / 2.6 + y / 4)), bare);
  };
  const [east, west] = hills(p, { rz: RZ, wide: 15, n: fine ? 11 : 4, open: 0.34, rough: fine ? 2.4 : 0, color: ground,
    line: fine ? [[edge, 0], [6.3, 12], [6.6, 25], [7, 37], [7.6, 47.6], [15, 53.5], [23, 60], [L + 0.4, DECK - 0.1], [36, DECK + 0.3], [43, 58], [49, 34], [54, 0]]
      : [[edge, 0], [7.6, 47.6], [L + 0.4, DECK - 0.1], [37, DECK + 0.3], [49, 34], [54, 0]] });
  plate(p, [[-16, -33], [16, -33], [16, 33], [-16, 33]], 0, "#8a8474");
  p.quad([-14, FLOOR, -33], [14, FLOOR, -33], [14, FLOOR, 33], [-14, FLOOR, 33], "#4f7f9b");
  // il muro, con la ghiera di grandi conci
  arches(p, { from: -L, to: L, z: [-W, W], base: 46.5, openings: [[-HALF, HALF]], spring: SPRING, rise: semicircle(HALF), top: DECK, seg: fine ? 16 : 8, color: STONE, low: shade(STONE, 0.72) });
  const rings = fine ? 15 : 5;
  for (const s of [-1, 1]) {
    const z = s * (W + 0.05);
    for (let k = 0; k < rings; k++) {
      const [a, b] = [k, k + 1].map(v => Math.PI * v / rings);
      p.quad(...[[a, HALF], [b, HALF], [b, HALF + 1.5], [a, HALF + 1.5]].map(([t, r]) => [-r * Math.cos(t), SPRING + r * Math.sin(t), z]), fine ? (k % 2 ? "#a1886d" : "#cfc3aa") : "#bda88c");
    }
    const f = s > 0 ? line([-L, W], [L, W]) : line([L, -W], [-L, -W]);
    band(p, f, { y0: DECK - 5.5, y1: DECK - 4.9, out: 0.45, color: "#e0d8c4" });
    box(p, [-L, L], [DECK, DECK + 1], s > 0 ? [W - 0.38, W] : [-W, 0.38 - W], "#d2cab6", { top: "#e6dfcc" });
    // due file di aperture del passaggio coperto e i fori delle impalcature
    if (fine) for (const [y, n, half] of [[DECK - 4, 11, 0.36], [DECK - 1.9, 15, 0.26], [DECK - 6.6, 9, 0.2]]) for (let k = 0; k < n; k++) {
      const u = m.lunghezza_m * (k + 0.5 + 0.12 * (jitter(k + y) - 0.5)) / n;
      if (y > DECK - 6 || Math.abs(u - L) > 4) pane(p, f, u, half, y - half * 1.2, y + half * 1.2, WINDOW);
    }
  }
  p.quad([-L, DECK + 0.02, -W + 0.38], [L, DECK + 0.02, -W + 0.38], [L, DECK + 0.02, W - 0.38], [-L, DECK + 0.02, W - 0.38], "#cdbf9f");
  for (const s of [-1, 1]) p.quad([s * L, DECK + 0.15, -1], [s * L, DECK + 0.15, 1], [s * 36, DECK + 0.45, 4.5], [s * 36, DECK + 0.45, 2.2], "#cdbf9f");
  if (fine) for (const [k, grid] of [east, west].entries()) scatter(grid,
    { count: 85, v: [0.42, 0.93], seed: 40 + k * 300, ok: (x, y, z) => y > 8 && Math.abs(z) > (Math.abs(x) < 38 ? 5 : 1) }, (q, i) => (
    i % 3 && q[1] < 57 ? conifer(p, q, 6 + jitter(i) * 4, i) : broadleaf(p, q, q[1] < 57 ? 1.9 + jitter(i) : 1.6, i)));
});
