// basilica-di-santa-maria-assunta-ad-aquileia: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  DARK, STONE, WINDOW, arcade, band, box, cross, disc, drum, faces, frame, ghiera, hall, jitter, light, line, moved,
  openwork, pane, plate, shade, sides, tiled, wall, work,
} from "../parts.js";


// Santa Maria Assunta ad Aquileia: basilica romanica di pietra chiara col transetto; a nord il campanile altissimo e isolato,
// con la cella, il tamburo a otto lati e la cuspide di mattoni; davanti alla facciata il portico e il battistero. Girata perché
// si vedano insieme la facciata e il fianco sud.
export default work("basilica-di-santa-maria-assunta-ad-aquileia", {
  lunghezza_m: 65.5, larghezza_m: 30, altezza_m: 23, altezza_campanile_m: 73, lati_del_battistero: 8, archi_per_lato_della_cella: 2,
  larghezza_transetto_m: 45, lato_campanile_m: 16.2,
}, (p, fine, m) => {
  const STONE = "#e9dcc3", WHITE = "#f6efe0", X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, nave = 6.4, H = m.altezza_m;
  const tile = "#ae7059", LOW = shade(STONE, 0.78), DARK = shade(STONE, 0.6);
  const rows = fine ? 22 : 1, few = fine ? 14 : 0;
  p.within(moved(0, 0, 0, 0.5), () => p.within(moved(19, 0, 0), () => {
    // corpo delle navate, transetto e coro quadrato
    const t0 = 13, t1 = 24.5, E = 17.2, arm = m.larghezza_transetto_m / 2, f = faces([-X, t0], [-nave, nave]), g = faces([-X, t0], [-Z, Z]);
    hall(p, [-X, t0 + 5], [-nave, nave], [8, E, H], { color: STONE, tile, low: shade(STONE, 0.9), strips: rows, eave: 0.7 });
    box(p, [-X, t0], [0, 8], [-Z, Z], STONE, { low: LOW, top: null });
    for (const s of [-1, 1]) {
      tiled(p, [-X - 0.4, 7.7, s * (Z + 0.6)], [t0, 7.7, s * (Z + 0.6)], [t0, 12.2, s * nave], [-X - 0.4, 12.2, s * nave], rows, tile);
      p.tri([-X, 8, s * Z], [-X, 8, s * nave], [-X, 12.2, s * nave], STONE);
      const [up, low] = s > 0 ? [f.s, g.s] : [f.n, g.n], n = fine ? 9 : 5;
      wall(p, low, { y0: 7.1, y1: 7.7, w: 0.06, color: DARK });
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n * up.span;
        light(p, up, u, fine ? 0.65 : 0.9, 13.2, 15, { frame: fine ? WHITE : null, seg: fine ? 4 : 2, edge: 0.35 });
        light(p, low, u, fine ? 0.6 : 0.8, 3.4, 5.4, { frame: fine ? WHITE : null, edge: 0.3, seg: fine ? 3 : 2 });
        if (!fine) continue;
        for (let i = 0; i < 4; i++) light(p, up, (k + (i + 0.5) / 4) / n * up.span, 0.45, E - 1.75, E - 1.4, {     // archetti sotto la gronda
          seg: 3, rise: 0.4, color: shade(STONE, 0.72), w: 0.07 });
        const x = -X + (k + 1) / n * up.span - 0.5;                 // contrafforti della navata laterale
        if (k + 1 < n) { box(p, [x, x + 1], [0, 5.6], s > 0 ? [Z, Z + 1.7] : [-Z - 1.7, -Z], shade(STONE, 0.95), { low: LOW }); }
      }
    }
    hall(p, [t0, t1], [-arm, arm], [0, 15.6, 21], { axis: "z", color: STONE, tile, low: LOW, strips: few, eave: 0.7 });
    for (const f of [line([t0, arm], [t1, arm]), line([t1, -arm], [t0, -arm])]) {
      // sul timpano, che col tetto sporge di 0,6
      disc(p, f, f.span / 2, 16.8, 1.2, WINDOW, 0.75);
      for (const s of [-1, 1]) light(p, f, f.span / 2 + s * 2.6, fine ? 0.6 : 0.8, 8.6, 11.4, { frame: fine ? WHITE : null, edge: 0.3, seg: fine ? 4 : 2 });
      if (!fine) continue;
      disc(p, f, f.span / 2, 16.8, 1.7, WHITE, 0.68, 12);
      for (const u of [0.55, f.span - 0.55]) pane(p, f, u, 0.55, 0, 15.2, WHITE, 0.15);
    }
    hall(p, [t1, X], [-7.4, 7.4], [0, 14, 18.4], { color: STONE, tile, low: LOW, strips: few && 6, eave: 0.6 });
    for (const s of [-1, 1]) hall(p, [t1, X - 2.4], [s * 12.2 - 4.2, s * 12.2 + 4.2], [0, 8.4, 11], { color: shade(STONE, 0.97), tile, low: LOW, strips: few && 6 });
    if (fine) { const f = line([X, 7.4], [X, -7.4]); for (const k of [-1, 0, 1]) light(p, f, 7.4 + k * 3.8, 0.7, 5.5, 9, { frame: WHITE, edge: 0.3 }); }
    // facciata: l'oculo, la bifora, le lesene e i portali
    const w = line([-X, -nave], [-X, nave]);
    disc(p, w, nave, 18, fine ? 1.35 : 1.5, WINDOW, 0.78, fine ? 12 : 6);
    if (!fine) pane(p, w, nave, 1.5, 10.6, 13, WINDOW, 0.2);
    if (fine) {
      disc(p, w, nave, 18, 1.85, WHITE, 0.7, 14);
      light(p, w, nave, 2.1, 10.2, 12.6, { color: WHITE, w: 0.1 });
      for (const s of [-1, 1]) { light(p, w, nave + s * 0.85, 0.65, 10.6, 12.6, { w: 0.25 }); ghiera(p, w, nave + s * 4.4, 1.2, 12.4, { foot: 8.6, color: WHITE }); }
      for (const u of [0.45, w.span - 0.45]) pane(p, w, u, 0.45, 0, E, WHITE, 0.3);
      for (const s of [-1, 1]) light(p, line([-X, -Z], [-X, Z]), Z + s * 10.8, 0.6, 4.6, 6.6, { frame: WHITE, edge: 0.3 });
    }
    // portico di Massenzio, chiesa dei Pagani e battistero, in fila verso ovest
    hall(p, [-X - 9, -X], [-6, 6], [0, 6.4, 8.8], { axis: "z", color: WHITE, tile, low: shade(WHITE, 0.72) });
    const q = line([-X - 9, -6], [-X - 9, 6]);
    if (fine) for (const k of [-1, 1]) light(p, q, 6 + k * 4.3, 1.1, 0, 3, { color: "#5b4c3e" });
    for (const [f, u] of [[line([-X - 9, 6], [-X, 6]), 4.5], [line([-X, -6], [-X - 9, -6]), 4.5]]) light(p, f, u, 1.7, 0, 3.4, { color: "#5b4c3e" });
    hall(p, [-X - 22.6, -X - 9], [-2.75, 2.75], [0, 5.2, 7], { color: STONE, tile, low: LOW, over: 0.4 });
    const b = m.lati_del_battistero, br = 7.8, bx = -X - 30;
    drum(p, { x: bx, z: 0, n: b, r0: br, y0: 0, y1: 6.6, color: STONE, low: LOW, top: null });
    drum(p, { x: bx, z: 0, n: b, r0: br + 0.4, r1: 0, y0: 6.5, y1: 9.4, color: "#8d8a83", low: "#6f6d68" });
    if (fine) p.within(moved(bx, 0, 0), () => sides(b, br).forEach((f, k) => { if (k % 2) light(p, f, f.span / 2, 0.5, 3, 4.4, {}); }));
    // campanile: fusto rastremato di conci bianchi, cella con due archi per lato, tamburo e cuspide
    p.within(moved(-X + 26, 0, -39), () => {
      const T = m.altezza_campanile_m, A = 41.5, B = 51.4, C = 59.6, r2 = Math.SQRT2, foot = m.lato_campanile_m / 2 * r2, a = 7.5 * r2, c = 5.9 * r2;
      const rows = fine ? 9 : 1;
      drum(p, { n: 4, r0: foot, r1: foot - 0.4, y0: 0, y1: 2.6, color: WHITE });
      for (let j = 0; j < rows; j++) {
        const [s, t] = [j / rows, (j + 1) / rows], tone = shade(WHITE, 0.93 + jitter(j * 3) * 0.09);
        drum(p, { n: 4, r0: a + (c - a) * s, r1: a + (c - a) * t, y0: 2.6 + (A - 2.6) * s, y1: 2.6 + (A - 2.6) * t, color: tone, low: shade(tone, j ? 0.95 : 0.76),
          top: null });
      }
      faces([-5.9, 5.9], [-5.9, 5.9]).forEach((f, k) => {
        band(p, f, { u0: -0.6, u1: f.span + 0.6, y0: A - 0.6, y1: A + 0.4, out: 0.6, color: WHITE });
        if (fine) openwork(p, f, { u0: 1.1, u1: f.span - 1.1, n: m.archi_per_lato_della_cella, y0: A + 0.4, y1: B - 1, open: 0.66, sill: A + 1.4, spring: B - 4.4,
          rise: 1.6, seg: 6, thick: 1.2, color: WHITE, back: 0.4, top: null });
        else arcade(p, f, { u0: 1.1, u1: f.span - 1.1, n: m.archi_per_lato_della_cella, y0: A + 0.4, y1: B - 1, open: 0.6, sill: A + 1.6, spring: B - 3, color: WHITE,
          dark: "#4d4136" });
        for (const [u, v] of [[0, 1.1], [f.span - 1.1, f.span]]) wall(p, f, { u0: u, u1: v, y0: A + 0.4, y1: B - 1, color: WHITE });
        band(p, f, { u0: -0.8, u1: f.span + 0.8, y0: B - 1, y1: B, out: 0.8, color: "#f6f0e2" });
        if (!fine) return;
        for (const y of [12, 21, 30]) pane(p, f, f.span / 2, 0.28, y, y + 1.8, WINDOW, 1.95 - y * 0.041);
        if (k === 3) disc(p, f, f.span / 2, 37.4, 1.7, "#cfc3ac", 0.5, 12);
      });
      if (fine) { plate(p, [[-5, 5], [5, 5], [5, -5], [-5, -5]], A + 0.6, "#8d7f6b"); drum(p, { n: 6, r0: 1.4, r1: 0.6, y0: A + 4, y1: A + 6.4, color: "#6d7a66" }); }
      plate(p, [[-5.9, 5.9], [5.9, 5.9], [5.9, -5.9], [-5.9, -5.9]], B, "#d8ccb4");
      drum(p, { n: 8, r0: 5.6, y0: B, y1: C - 0.8, color: WHITE, low: shade(WHITE, 0.85), top: null });
      drum(p, { n: 8, r0: 6.1, y0: C - 0.8, y1: C, color: "#f6f0e2" });
      if (fine) sides(8, 5.6).forEach(f => ghiera(p, f, f.span / 2, 0.85, C - 3.4, { foot: B + 1, edge: 0.4, seg: 4, color: "#c3b79e" }));
      drum(p, { n: fine ? 16 : 8, r0: 5.7, r1: 0.25, y0: C, y1: T - 1.6, color: "#c0805f", low: "#9c6248" });
      cross(p, [0, 0], T - 1.8, T, "#6e6a60", 0.5);
    });
  }));
}, { turned: true });
