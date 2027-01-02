// arena-di-verona: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TAU, arcade, at, band, moved, openwork, pane, plate, profile, ring, round, shade, sweep, wall, work,
} from "../parts.js";


// Arena di Verona: anello di due ordini di arcate, la cavea intera a gradoni coi vomitori e, staccate davanti, le quattro
// arcate su tre ordini dell'«Ala», unico resto dell'anello esterno. Girata perché l'Ala stia verso la vista predefinita.
export default work("arena-di-verona", {
  anello_lungo_m: 138, anello_largo_m: 109, altezza_anello_m: 19.5, asse_maggiore_m: 152.43, asse_minore_m: 123.23, altezza_ala_m: 32,
  arcate: 72, arcate_ala: 4, arena_lunga_m: 75.68, arena_larga_m: 44.43, vomitori: 64,
}, (p, fine, m) => {
  const PINK = "#dfae90", PALE = "#f0d6bd", SEAT = "#ecd6be", BRICK = "#b98a6d", N = m.arcate, H = m.altezza_anello_m, BAY = 1 / N;
  const f = ring(m.anello_lungo_m / 2, m.anello_largo_m / 2), out = ring(m.asse_maggiore_m / 2, m.asse_minore_m / 2);
  // ordini dell'Ala: base, cima, soglia, altezza dell'arco; nell'anello il secondo finisce prima, sotto una fascia di mattoni
  const ORDERS = [[0, 10.2, 0, 7.1], [10.2, 20.5, 11.8, 6.3], [20.5, m.altezza_ala_m - 1.2, 21.8, 4.5]], TOP = H - 0.9;
  p.within(moved(0, 0, 0, 2.75), () => {
    for (const [y0, y1, sill, tall] of [ORDERS[0], [ORDERS[1][0], TOP, ...ORDERS[1].slice(2)]]) {
      if (fine) {
        arcade(p, f, { n: N, y0, y1, open: 0.6, sill, spring: sill + tall - 1.7, rise: 1.7, seg: 4, depth: y0 ? 1.9 : 4, color: y0 ? "#d3a88c" : PINK, low: shade(PINK, 0.8),
          dark: "#3a2a20" });
        band(p, f, { n: N, y0: y1 - (y0 ? 0.4 : 0.9), y1, out: 0.7, color: PALE });
      } else arcade(p, f, { n: N / 2, y0, y1, open: 0.5, sill, spring: sill + tall, color: y0 ? "#d3a88c" : PINK, dark: "#8a6650" });
    }
    const n = fine ? 48 : 18, top = 1.6;
    sweep(p, f, { n, profile: [[0, TOP], [0, H], [-top, H], [-top, H - 1.1]], colors: [[shade(BRICK, 0.95), PINK], PALE, shade(PINK, 0.8)] });
    // cavea: fasce di gradoni dal podio al parapetto; ogni fascia è scura al piede e chiara in cima
    const arena = [m.arena_lunga_m / 2, m.arena_larga_m / 2], rim = [m.anello_lungo_m / 2 - top, m.anello_largo_m / 2 - top], FOOT = 1.53;
    const at = (u, t, lift = 0) => {
      const [a, b] = arena.map((v, k) => v + (rim[k] - v) * t);
      return [a * Math.sin(u * TAU), FOOT + 0.4 + (H - 1.5 - FOOT) * t + lift, b * Math.cos(u * TAU)];
    };
    const rows = fine ? 15 : 3;
    for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) {
      const [a, b, u, v] = [j / rows, (j + 1) / rows, k / n, (k + 1) / n], walk = fine && j % 4 === 3, c = walk ? shade(SEAT, 0.92) : SEAT;
      p.quad(at(u, a), at(v, a), at(v, b), at(u, b), [shade(c, 0.62), shade(c, 0.62), c, c]);
    }
    if (fine) for (let r = 0; r < 4; r++) for (let k = 0; k < m.vomitori / 4; k++) {     // vomitori
      const u = (k + (r % 2 ? 0.5 : 0.25)) / (m.vomitori / 4), t = 0.2 + r * 0.22, d = 0.0035;
      p.quad(at(u - d, t, 0.25), at(u + d, t, 0.25), at(u + d, t + 0.05, 0.35), at(u - d, t + 0.05, 0.35), "#46362b");
    }
    sweep(p, ring(...arena), { n, profile: [[0, 0.4], [0, FOOT + 0.4]], colors: [["#8d7763", SEAT]] });
    plate(p, round(...arena, n), 0.5, "#d9bb8c");
    // l'Ala
    const c = 0.635, [u0, u1] = [c - m.arcate_ala / 2 * BAY, c + m.arcate_ala / 2 * BAY], WING = "#ecccb4";
    for (const [y0, y1, sill, tall] of ORDERS) {
      if (!fine) { arcade(p, out, { u0, u1, n: m.arcate_ala, y0, y1, open: 0.5, sill, spring: sill + tall, color: WING, dark: "#5a4334" });
        wall(p, out, { u0, u1, y0, y1, w: -2.6, color: WING }); }
      else openwork(p, out, { u0, u1, n: m.arcate_ala, y0, y1, open: 0.6, sill, spring: sill + tall - 1.8, rise: 1.8, seg: 8, thick: 2.6, color: y0 ? WING : shade(WING,
        0.95), low: shade(WING, 0.86) });
      for (const u of [u0, u1]) p.quad(out(u, y0), out(u, y1), out(u, y1, -2.6), out(u, y0, -2.6), shade(WING, 0.88));
      if (!fine) continue;
      for (let k = 0; k <= m.arcate_ala; k++) { const u = u0 + k * BAY, d = 0.0011; pane(p, out, u + (k ? (k === m.arcate_ala ? -d : 0) : d), d, y0, y1 - 1, PALE, 0.35); }
      band(p, out, { u0, u1, n: m.arcate_ala, y0: y1 - 1, y1, out: 1, color: PALE });
    }
    sweep(p, out, { u0, u1, n: m.arcate_ala, profile: [[0.6, m.altezza_ala_m - 1.2], [0.6, m.altezza_ala_m], [-2.6, m.altezza_ala_m], [-2.6, m.altezza_ala_m - 1.2]],
      colors: [PALE, "#f6e8d8", shade(WING, 0.8)] });
    // il muro che la lega all'anello, al primo ordine
    for (const u of [u0 + BAY * 0.12, u1 - BAY * 0.12]) p.quad(out(u, 0, -2), out(u, 10, -2), f(u, 10, -0.5), f(u, 0, -0.5), shade(BRICK, 0.95));
  });
}, { turned: true });
