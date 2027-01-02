// basilica-di-sant-apollinare-in-classe: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  DARK, TAU, WINDOW, band, box, cross, drum, faces, frame, hall, light, line, moved, pane, profile, ring, shade, sides,
  sweep, tiled, wall, work,
} from "../parts.js";


// Sant'Apollinare in Classe: lunga basilica di mattoni col nartece a ovest, dodici finestre per lato, l'abside a più lati fra
// due cappelle a est e, a nord, il campanile rotondo con le finestre che salendo passano da una a tre luci. Girata con la
// facciata verso la vista predefinita, perché il campanile stia libero di fianco alla navata; in capo al nartece, a nord, il
// corpo a due piani col frontone.
export default work("basilica-di-sant-apollinare-in-classe", {
  lunghezza_m: 49.5, larghezza_m: 32, finestre_per_lato: 12, luci_della_trifora: 3, absidi: 3, altezza_campanile_m: 38.2,
  diametro_campanile_m: 9.6,
}, (p, fine, m) => {
  const BRICK = "#dcb28c", PALE = "#f3e0c4", X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, nave = 8.1, EAVE = 19, RIDGE = 22, AISLE = 8.6, HIGH = 12,
    n = m.finestre_per_lato;
  const tile = "#b9714f", rows = fine ? 28 : 1, DARK = shade(BRICK, 0.6);
  p.within(moved(0, 0, 0, 1), () => p.within(moved(1, 0, 5), () => {
    // navate laterali, navata maggiore e le testate rialzate
    box(p, [-X, X], [0, AISLE], [-Z, Z], BRICK, { low: shade(BRICK, 0.68), top: null });
    hall(p, [-X, X], [-nave, nave], [AISLE, EAVE, RIDGE], { color: BRICK, low: shade(BRICK, 0.9), tile, strips: rows, eave: 0.7 });
    for (const s of [-1, 1]) {
      tiled(p, [-X - 0.3, AISLE - 0.2, s * (Z + 0.6)], [X + 0.3, AISLE - 0.2, s * (Z + 0.6)], [X + 0.3, HIGH, s * nave], [-X - 0.3, HIGH, s * nave], rows, tile);
      for (const x of [-X, X]) p.tri([x, AISLE, s * Z], [x, AISLE, s * nave], [x, HIGH, s * nave], BRICK);
      for (const x of [-X, X]) {
        const [a, b] = [x - 0.5, x + 0.5];
        box(p, [a, b], [EAVE - 0.4, EAVE + 1.4], [s * nave - 0.7, s * nave + 0.7], PALE);
      }
      const g = faces([-X, X], [-nave, nave]), f = faces([-X, X], [-Z, Z]), [up, low] = s > 0 ? [g.s, f.s] : [g.n, f.n];
      wall(p, low, { y0: AISLE - 0.9, y1: AISLE - 0.2, w: 0.06, color: DARK });
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n * up.span;
        if (fine) {
          light(p, up, u, 0.95, 13.6, 15.9, { frame: PALE, edge: 0.5, w: 0.08 });
          light(p, low, u, 0.75, 3.8, 5.6, { frame: PALE, edge: 0.4, w: 0.08, seg: 3 });
        } else { pane(p, up, u, 1, 13.6, 16.7, WINDOW); if (k % 2) pane(p, low, u, 0.9, 3.8, 6.2, WINDOW); }
      }
    }
    for (const s of [-1, 1]) cross(p, [s * X, 0], RIDGE - 0.2, RIDGE + 2.4, "#6e6a60", 0.6);
    // facciata: la trifora e il nartece coi portici
    const w = line([-X, -nave], [-X, nave]);
    for (let k = 0; k < m.luci_della_trifora; k++) light(p, w, nave + (k - 1) * 2.5, fine ? 1.05 : 1, 12.9, 15.2, { frame: fine ? PALE : null, edge: 0.18,
      seg: fine ? 5 : 2, w: 0.12 });
    const [n0, n1] = [-X - 7.5, -X], nz = Z, NH = 7.4;
    box(p, [n0, n1], [0, NH], [-nz, nz], shade(BRICK, 1.03), { low: shade(BRICK, 0.7), top: null });
    p.quad([n0 - 0.5, NH - 0.2, -nz - 0.4], [n0 - 0.5, NH - 0.2, nz + 0.4], [n1, 9.6, nz + 0.4], [n1, 9.6, -nz - 0.4], [shade(tile, 0.82), shade(tile, 0.82), tile, tile]);
    for (const s of [-1, 1]) p.tri([n0, NH, s * nz], [n1, NH, s * nz], [n1, 9.6, s * nz], BRICK);
    const v = line([n0, -nz], [n0, nz]), mid = v.span / 2;
    light(p, v, mid, 1.9, 0, 3.6, { color: "#4d3526", frame: fine ? PALE : null });
    for (const s of [-1, 1]) {
      light(p, v, mid + s * 4.7, 0.8, 2.8, 5, { frame: fine ? PALE : null });
      if (fine) for (let k = 0; k < 3; k++) light(p, v, mid + s * (9.4 + k * 2.3), 0.95, 2.6, 4.6, { color: "#5a4030", frame: "#efe2cf", edge: 0.14 });
    }
    // corpo a due piani in capo al nartece: tre arcate chiuse e, sopra, la bifora
    const tall = [[n0 - 0.2, n0 + 9], [-nz - 10, -nz]], t = line([n0 - 0.2, -nz - 10], [n0 - 0.2, -nz]);
    hall(p, ...tall, [0, 12.4, 15.2], { color: BRICK, low: shade(BRICK, 0.7), tile, strips: fine ? 5 : 0, eave: 0.5 });
    for (const k of [-1, 0, 1]) light(p, t, 5 + k * 2.8, 0.95, 2.4, 5.2, { color: "#5a4030", frame: fine ? PALE : null, seg: fine ? 4 : 2 });
    for (const k of [-1, 1]) light(p, t, 5 + k * 0.8, 0.6, 8.9, 10.6, { frame: fine ? PALE : null, edge: 0.2, seg: fine ? 4 : 2 });
    // abside a più lati e le due cappelle con la loro absidiola
    const chapel = (cx, cz, r, high, tip, count, win) => {
      const lat = sides(10, r);
      p.within(moved(cx, 0, cz, TAU / 4), () => {
        for (const k of [8, 9, 0, 1, 2]) {
          const f = lat[k];
          wall(p, f, { y0: 0, y1: high, color: BRICK, low: shade(BRICK, 0.7) });
          if (fine) band(p, f, { y0: high - 0.5, y1: high, out: 0.35, color: PALE });
          p.tri(f(0, high, 0.4), f(f.span, high, 0.4), [0, tip, -1], [shade(tile, 0.8), shade(tile, 0.8), tile]);
          if (count) light(p, f, f.span / 2, win, high * 0.42, high * 0.62, { frame: fine ? PALE : null, seg: fine ? 4 : 2 });
        }
      });
    };
    chapel(X, 0, 7.3, 12.4, 15.4, 5, 0.85);
    for (const s of [-1, 1]) {
      hall(p, [X, X + 5.4], [s * 11.6 - 3.3, s * 11.6 + 3.3], [0, 5.8, 7.6], { color: BRICK, tile, over: 0.4 });
      chapel(X + 5.4, s * 11.6, 2.1, 4.4, 5.6, fine ? 1 : 0, 0.35);
    }
    // campanile rotondo: cornici fra un piano e l'altro, monofore, bifore, trifore
    const H = m.altezza_campanile_m, R = m.diametro_campanile_m / 2, tx = 13, tz = -Z - 10, q = fine ? 24 : 10;
    hall(p, [tx - 2.4, tx + 2.4], [tz + R - 0.4, -Z], [0, 4.6, 6], { axis: "z", color: BRICK, tile, low: shade(BRICK, 0.7), over: 0.3 });     // passaggio alla navata
    p.within(moved(tx, 0, tz), () => {
      const f = ring(R), levels = [[8.4, 1], [13.4, 1], [18.6, 2], [23.7, 3], [28.7, 3], [33.3, 3]], SHAFT = shade(BRICK, 1.04);
      drum(p, { n: q, r0: R + 1.2, r1: R, y0: 0, y1: 2.4, color: shade(BRICK, 0.92), top: null });
      sweep(p, f, { n: q, profile: [[0, 2.4], [0, 17], [0, H - 2.6]], colors: [[shade(BRICK, 0.85), SHAFT], [SHAFT, SHAFT]] });
      sweep(p, f, { n: q, profile: [[0, H - 2.6], [0.6, H - 2.4], [0.6, H - 1.9]], colors: PALE });
      drum(p, { n: q, r0: R + 0.95, r1: 0, y0: H - 1.9, y1: H - 0.5, color: tile });
      cross(p, [0, 0], H - 0.7, H, "#6e6a60");
      levels.forEach(([y, count], j) => {
        if (fine || j > 1) sweep(p, f, { n: q, profile: [[0, y - 1.3], [0.4, y - 1.2], [0.4, y - 0.7], [0, y - 0.6]].slice(0, fine ? 4 : 3),
          colors: [DARK, PALE, PALE].slice(0, fine ? 3 : 2) });
        for (let k = 0; k < (fine ? 6 : 5); k++) {
          const u = (k + 0.5) / (fine ? 6 : 5), step = 0.03;
          if (!fine) { if (j > 1) pane(p, f, u, 0.016 * count, y, y + 2.5, WINDOW, 0.4); continue; }
          pane(p, f, u, 0.015 * count + 0.0035, y - 0.2, y + 2.7, PALE, 0.1);
          for (let i = 0; i < count; i++) light(p, f, u + (i - (count - 1) / 2) * step, 0.0122, y, y + 1.9, { rise: 0.55, seg: 3, w: 0.2 });
        }
      });
    });
  }));
}, { turned: true });
