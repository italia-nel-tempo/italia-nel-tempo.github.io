// duomo-di-monreale: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, STONE, TAU, WINDOW, arcade, at, ball, band, bow, box, disc, drum, faces, frame, hall, hood, light, line,
  moved, openwork, pane, plate, profile, rail, ring, shade, sweep, wall, work,
} from "../parts.js";

// Archi acuti intrecciati: n + 1 colonnine e, da ognuna, un arco che ne scavalca una e finisce su quella dopo.
function laced(p, f, { u0 = 0, u1 = f.span, n, y0, spring, rise, edge, color, w }) {
  const step = (u1 - u0) / n;
  for (let k = 0; k <= n; k++) {
    const u = u0 + k * step;
    pane(p, f, u, edge * 0.8, y0, spring, color, w);
    if (k === 0 || k === n) continue;
    const a = bow(u, step - edge, spring, rise, 6, true), b = bow(u, step + edge, spring, rise + 0.35, 6, true);
    for (let i = 0; i < 6; i++) p.quad(f(...a[i], w), f(...a[i + 1], w), f(...b[i + 1], w), f(...b[i], w), color);
  }
}


// Duomo di Monreale: le tre absidi rivestite di archi intrecciati di lava e calcare, il transetto alto, le due torri diseguali
// sulla facciata e, sul fianco sud, il chiostro quadrato. Girato di un angolo perché absidi e chiostro guardino a sud.
export default work("duomo-di-monreale", {
  lunghezza_m: 102, larghezza_m: 40, altezza_m: 35, altezza_navata_m: 24, absidi: 3, torri: 2, arcate_del_portico: 3, chiostro_m: 56,
  arcate_per_lato: 26, cortile_m: 42,
}, (p, fine, m) => {
  const STONE = "#e0c79c", OCHRE = "#ecd09b", LAVA = "#6b5040", WHITE = "#f0e9da", TILES = "#ad7358", LOW = shade(STONE, 0.72);
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, N = m.altezza_navata_m, w0 = -X + 4, t0 = 17, t1 = 41;
  p.within(moved(0, 0, 0, -0.9), () => p.within(moved(5, 0, -26.5), () => {
    // navata, navate laterali e il presbiterio più alto, coi bracci del transetto
    const za = 15.5;
    box(p, [w0 + 6, t0], [0, 11.5], [-za, za], STONE, { low: LOW, top: null });
    hall(p, [w0 + 4, t0], [-7.6, 7.6], [11.5, N - 3.6, N], { color: STONE, tile: TILES, low: shade(STONE, 0.88) });
    for (const s of [-1, 1]) {
      p.quad([w0 + 6, 11.3, s * (za + 0.5)], [t0, 11.3, s * (za + 0.5)], [t0, 15, s * 7.6], [w0 + 6, 15, s * 7.6], [shade(TILES, 0.8), shade(TILES, 0.8), TILES, TILES]);
      const f = s > 0 ? line([w0 + 8, 7.6], [t0, 7.6]) : line([t0, -7.6], [w0 + 8, -7.6]), g = s > 0 ? line([w0 + 8, za], [t0, za]) : line([t0, -za], [w0 + 8, -za]),
        n = fine ? 9 : 5;
      for (let k = 0; k < n; k++) for (const [e, y] of [[f, 16.2], [g, 6]]) if (fine || e === f) light(p, e, (k + 0.5) / n * f.span, fine ? 0.75 : 1, y, y + 1.9, {
        keen: true, rise: 1.1, seg: fine ? 4 : 2, frame: fine ? LAVA : null, edge: 0.3 });
      if (fine) band(p, f, { y0: N - 4.6, y1: N - 4.1, out: 0.3, color: OCHRE });
    }
    hall(p, [t0 - 3, t0 + 11], [-7.8, 7.8], [15, N + 1, N + 4.6], { color: OCHRE, tile: TILES });
    hall(p, [t0, t0 + 13], [-Z, Z], [0, N - 5, N - 0.8], { axis: "z", color: STONE, tile: TILES, low: LOW });
    hall(p, [t0 + 11, t1], [-8.4, 8.4], [0, N - 1.5, N + 2], { color: STONE, tile: TILES, low: LOW });
    for (const s of [-1, 1]) hall(p, [t0 + 13, t1 - 2], [s * 14 - 5.6, s * 14 + 5.6], [0, N - 7.4, N - 4.6], { color: STONE, tile: TILES, low: LOW });
    if (fine) for (const f of [line([t0, Z], [t0 + 13, Z]), line([t0 + 13, -Z], [t0, -Z])]) {
      for (const u of [3.4, 6.5, 9.6]) light(p, f, u, 0.7, 11, 14, { keen: true, rise: 1.2, frame: LAVA, edge: 0.3 });
      disc(p, f, 6.5, 19.4, 1.3, LAVA); disc(p, f, 6.5, 19.4, 0.9, WINDOW, 0.2);
    }
    // absidi: fasce d'archi acuti intrecciati, scuri sul calcare
    const apses = [[t1, 0, X - t1, N - 1.8, 3], [t1 - 2, -14, 4.7, N - 8, 2], [t1 - 2, 14, 4.7, N - 8, 2]];
    apses.slice(0, m.absidi).forEach(([x, z, r, high, tiers]) => p.within(moved(x, 0, z), () => {
      const f = ring(r), n = fine ? (tiers > 2 ? 14 : 10) : 5, u0 = 0, u1 = 0.5;
      wall(p, f, { u0, u1, n, y0: 0, y1: high, color: OCHRE, low: shade(OCHRE, 0.8) });
      hood(p, f, { u0, u1, n, r, out: 0.6, y: high, tip: high + r * 0.42, color: TILES });
      band(p, f, { u0, u1, n, y0: high - 0.8, y1: high, out: 0.5, color: shade(OCHRE, 1.06) });
      const step = (high - 1.6) / tiers;
      for (let t = 0; t < tiers; t++) {
        const y = 1 + t * step, count = fine ? (tiers > 2 ? 12 : 8) : 4;
        if (fine) laced(p, f, { u0, u1, n: count, y0: y, spring: y + step * 0.5, rise: step * 0.4, edge: 0.0055 * 8 / r, color: LAVA, w: 0.14 });
        else sweep(p, f, { u0, u1, n, profile: [[0.15, y + step * 0.5], [0.15, y + step * 0.85]], colors: shade(LAVA, 1.45) });
        if (fine) for (let k = 0; k < count; k++) { const u = u0 + (k + 0.5) * (u1 - u0) / count;
          if (t < tiers - 1) disc(p, (a, b, c) => f(u + a / (TAU * r), b, c), 0, y + step * 0.3, 0.34, "#a4533c", 0.14, 6); }
      }
      light(p, f, 0.25, 0.85 / (TAU * r) * (tiers > 2 ? 1.4 : 1), high * 0.56, high * 0.7, { keen: true, rise: 1.6, w: 0.3 });
    }));
    // torri di facciata: a nord quella incompiuta con le campane e i merli, a sud quella col ripiano in più
    const S = 5.7, H1 = 27.4, H2 = 21.7, T = m.altezza_m;
    [[-14, H1], [14, H2]].slice(0, m.torri).forEach(([z, high], k) => {
      const x = w0 + 2.2, fs = faces([x - S, x + S], [z - S, z + S]);
      box(p, [x - S, x + S], [0, k ? high : high - 4], [z - S, z + S], STONE, { low: LOW, top: shade(STONE, 0.85) });
      if (fine) for (const f of fs) { band(p, f, { u0: -0.3, u1: f.span + 0.3, y0: 13.4, y1: 14, out: 0.3, color: OCHRE });
        light(p, f, S, 0.7, 16, 18.6, { keen: true, rise: 1.2, frame: OCHRE }); for (const y of [4, 8.6]) pane(p, f, S, 0.2, y, y + 2.4, WINDOW); }
      if (!k) {
        // muro campanario sul fronte ovest, coi merli
        const f = line([x - S, z - S], [x - S, z + S]);
        if (fine) { openwork(p, f, { n: 4, y0: high - 4, y1: high - 1, open: 0.55, sill: high - 3.4, spring: high - 2.4, rise: 0.8, seg: 4, thick: 1.4, color: STONE });
          for (let i = 0; i < 7; i++) { const a = z - S + 0.2 + i * 1.8; box(p, [x - S, x - S + 0.8], [high - 1, high], [a, a + 0.9], STONE);
          } box(p, [x - S, x - S + 1.6], [high - 1, high + 2], [z - S, z - S + 1.8], STONE); }
        else arcade(p, f, { n: 4, y0: high - 4, y1: high, open: 0.5, sill: high - 3.4, spring: high - 1.8, color: STONE });
      } else {
        const q = 4.2, gs = faces([x - q, x + q], [z - q, z + q]), up = T - 1.6, second = high + 6.2;
        box(p, [x - q, x + q], [high, up], [z - q, z + q], shade(STONE, 0.95), { top: shade(STONE, 0.8) });
        for (const f of gs) { light(p, f, q, 1.1, high + 0.8, high + 2.6, { keen: true, rise: 1.4, seg: fine ? 6 : 2, frame: fine ? OCHRE : null });
          if (fine) { light(p, f, q, 1.1, second, second + 1.6, { keen: true, rise: 1.2, seg: 6, frame: OCHRE }); pane(p, f, q, 0.12, second, second + 2.2, STONE, 0.3); } }
        for (const a of [-1, 1]) for (const b of [-1, 1]) box(p, [x + a * (q - 0.6) - 0.6, x + a * (q - 0.6) + 0.6], [up, T], [z + b * (q - 0.6) - 0.6,
          z + b * (q - 0.6) + 0.6], STONE);
      }
    });
    // portico di facciata a tre archi con la balaustra, frontone sopra
    const f = line([-X, -8.3], [-X, 8.3]), PH = 11.4;
    if (fine) { arcade(p, f, { u0: 1.6, u1: 15, n: m.arcate_del_portico, y0: 0, y1: PH, open: 0.78, spring: 6.4, rise: 1.8, seg: 7, depth: 4, color: WHITE,
      dark: "#5e5245" }); rail(p, f, { y: PH, h: 1.4, n: 14, color: "#f6f0e4" }); }
    else arcade(p, f, { u0: 1.6, u1: 15, n: m.arcate_del_portico, y0: 0, y1: PH, open: 0.7, spring: 7.4, color: WHITE, dark: "#5e5245" });
    for (const [a, b] of [[0, 1.6], [15, 16.6]]) wall(p, f, { u0: a, u1: b, y0: 0, y1: PH, color: WHITE });
    p.quad(f(0, PH), f(f.span, PH), f(f.span, PH, -9), f(0, PH, -9), shade(WHITE, 0.9));
    for (const u of [0, f.span]) p.quad(f(u, 0), f(u, PH), f(u, PH, -5), f(u, 0, -5), shade(WHITE, 0.8));
    if (fine) laced(p, line([w0 + 4, -7.6], [w0 + 4, 7.6]), { n: 7, y0: 15, spring: 16.4, rise: 2.4, edge: 0.22, color: LAVA, w: 0.12 });
    // portico rinascimentale sul fianco nord
    const g = line([t0 - 4, -za - 4.2], [w0 + 9, -za - 4.2]);
    if (fine) arcade(p, g, { n: 11, y0: 0, y1: 6.6, open: 0.74, spring: 3.6, rise: 1.6, seg: 4, depth: 3.6, color: WHITE, dark: "#6b5d4e" });
    else wall(p, g, { y0: 0, y1: 6.6, color: shade(WHITE, 0.8) });
    p.quad(g(-0.4, 6.4, 0.4), g(g.span + 0.4, 6.4, 0.4), g(g.span + 0.4, 8, -4.2), g(-0.4, 8, -4.2), TILES);
    // chiostro: muro esterno, tetti a uno spiovente verso il cortile, ventisei archi per lato, il giardino in croce
    const C = m.chiostro_m, cx0 = -X + 5, cz0 = 21.3, q = [[cx0, cx0 + C], [cz0, cz0 + C]], d = (C - m.cortile_m) / 2, n = fine ? m.arcate_per_lato : 9;
    const [xs, zs] = q, inn = [[xs[0] + d, xs[1] - d], [zs[0] + d, zs[1] - d]];
    for (const e of faces(xs, zs)) wall(p, e, { y0: 0, y1: 8.4, color: shade(STONE, 1.03), low: LOW });
    const out = [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], ins = [[inn[0][0], inn[1][1]], [inn[0][1], inn[1][1]], [inn[0][1], inn[1][0]],
      [inn[0][0], inn[1][0]]];
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4, at = ([x, z], y) => [x, y, z];
      p.quad(at(ins[k], 5.6), at(ins[j], 5.6), at(out[j], 8.6), at(out[k], 8.6), [shade(TILES, 0.88), shade(TILES, 0.88), TILES, TILES]);
      const e = line(ins[j], ins[k]);
      if (fine) arcade(p, e, { n, y0: 0, y1: 5.7, open: 0.72, sill: 0.8, spring: 3.4, rise: 0.95, seg: 2, depth: 1.2, color: "#ecd9b4", dark: "#5e4c3a" });
      else arcade(p, e, { n, y0: 0, y1: 5.7, open: 0.6, sill: 0.8, spring: 4, color: "#ecd9b4", dark: "#6d5a45" });
    }
    // cappelle basse fra la navata sud e il chiostro
    const strip = line([w0 + 8, cz0], [t0, cz0]);
    p.quad(strip(0, 5), strip(strip.span, 5), [t0, 5.8, za], [w0 + 8, 5.8, za], TILES);
    p.quad(strip(0, 0), strip(0, 5), [w0 + 8, 5.8, za], [w0 + 8, 0, za], shade(STONE, 0.9));
    const [gx, gz] = [(xs[0] + xs[1]) / 2, (zs[0] + zs[1]) / 2], h = C / 2 - d;
    plate(p, ins, 0.1, "#cdb98f");
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const [x, z] = [gx + a * h * 0.52, gz + b * h * 0.52], e = h * 0.4;
      plate(p, [[x - e, z + e], [x + e, z + e], [x + e, z - e], [x - e, z - e]], 0.25, GRASS);
      if (fine) { drum(p, { x, z, n: 6, r0: 0.5, y0: 0, y1: 2, color: "#7a6248", top: null }); ball(p, [x, 3, z], 1.7, "#4f7040", 6); }
    }
    if (fine) { for (const e of faces([inn[0][0], inn[0][0] + 5], [inn[1][1] - 5, inn[1][1]]).slice(1, 3)) openwork(p, e, { n: 3, y0: 0, y1: 5, open: 0.7,
      sill: 0.8, spring: 3.2, rise: 0.7, seg: 3, thick: 0.4, color: "#ecd9b4" }); drum(p, { x: inn[0][0] + 2.5, z: inn[1][1] - 2.5, n: 8, r0: 1.3, y0: 0, y1: 0.9,
      color: WHITE }); }
  }));
}, { turned: true });
