// basilica-di-san-francesco-ad-assisi: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, TAU, WINDOW, arcade, band, box, cross, disc, dome, drum, faces, frame, hall, light, line, moved, openwork,
  pane, plate, profile, roof, rose, shade, sides, wall, work,
} from "../parts.js";


// San Francesco ad Assisi: la chiesa superiore, bianca, coi contrafforti cilindrici e la facciata a capanna col rosone, sopra
// la chiesa inferiore e le grandi arcate di sostegno; il campanile quadrato sul fianco sud. Girata di un angolo verso sud,
// perché si vedano insieme la facciata, che guarda a est, e il fianco del campanile.
export default work("basilica-di-san-francesco-ad-assisi", {
  lunghezza_m: 80, basamento_largo_m: 50, altezza_campanile_m: 60, campate: 4, archi_per_lato_della_cella: 3,
}, (p, fine, m) => {
  const WHITE = "#efe6d8", PINK = "#ddb9a2", WARM = "#d9bd95", TILES = "#b3917b", P = 12, U = P + 9, EAVE = U + 19.6, RIDGE = U + 24;
  const x0 = -44, x1 = 51, z1 = m.basamento_largo_m / 2, z0 = -z1, fx = 37, ax = fx - m.lunghezza_m, zc = -9, h = 8;
  const LOW = shade(WHITE, 0.76);
  p.within(moved(0, 0, 0, -0.62), () => p.within(moved(-3.5, 0, 0), () => {
    // sostruzioni: gli archi alti a sud e a ovest, la piazza inferiore, il prato davanti alla facciata
    const b = faces([x0, x1], [z0, z1]);
    for (const [f, n] of [[b.s, 22], [b.w, 11]]) {
      if (fine) arcade(p, f, { n, y0: 0, y1: P, open: 0.6, sill: 1, spring: 7.6, rise: 1.3, seg: 4, depth: 1.6, color: WARM, dark: "#6d543a" });
      else arcade(p, f, { n: n >> 1, y0: 0, y1: P, open: 0.5, sill: 1, spring: 9, color: WARM, dark: "#7a6046" });
      if (fine) band(p, f, { y0: P - 1, y1: P - 0.4, out: 0.4, color: shade(WARM, 1.1) });
    }
    for (const f of [b.n, b.e]) wall(p, f, { y0: 0, y1: P, color: WARM });
    plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], P, "#d8c6a8");
    box(p, [fx, x1], [P, U], [z0, 5], WARM, { top: GRASS });
    box(p, [fx, fx + 4.5], [U, U + 0.3], [zc - h - 2, 5], "#e2d6c0");
    p.quad([24, P, 10], [24, P, 5], [fx + 4, U, 5], [fx + 4, U, 10], "#e2d2b6");      // scala dalla piazza al prato
    for (const z of [5, 10]) p.tri([24, P, z], [fx + 4, P, z], [fx + 4, U, z], shade(WARM, 0.95));
    // portico basso lungo il bordo della piazza
    const porch = line([x1, z1 - 4], [12, z1 - 4]);
    if (fine) openwork(p, porch, { n: 14, y0: P, y1: P + 3.8, open: 0.72, spring: P + 2, rise: 1, seg: 3, thick: 0.5, color: WARM });
    else wall(p, porch, { y0: P, y1: P + 3.8, color: "#a88963" });
    box(p, [12, x1], [P, P + 3.4], [z1 - 0.5, z1], WARM);
    roof(p, [11.6, x1 + 0.4], [z1 - 4.6, z1 + 0.4], [P + 3.6, P + 5], { color: TILES });
    // convento a ovest, sul bordo
    hall(p, [x0 + 1, -17], [15.5, z1 - 0.6], [P, P + 6, P + 8], { color: WARM, tile: TILES });
    hall(p, [x0 + 0.8, x0 + 8.5], [z0 + 1, 15.5], [P, P + 5.6, P + 7.4], { axis: "z", color: WARM, tile: TILES });
    if (fine) { const f = line([x0 + 1, z1 - 0.6], [-17, z1 - 0.6]); for (let k = 0; k < 9; k++) light(p, f, 1.6 + k * 2.9, 0.6, P + 2, P + 4, { seg: 3 }); }
    // chiesa inferiore e superiore, transetto, abside a più lati
    const tx = [-35, -18];
    box(p, [tx[0], fx], [P, U], [zc - h - 2.6, zc + h + 2.6], shade(WHITE, 0.96), { low: LOW, top: "#c9b79c" });
    hall(p, [tx[1], fx - 0.8], [zc - h, zc + h], [U, EAVE, RIDGE], { color: WHITE, tile: TILES, low: shade(WHITE, 0.86) });
    hall(p, tx, [zc - 15.6, zc + 15.6], [P, U + 21.5, U + 27.7], { axis: "z", color: WHITE, tile: TILES, low: LOW });
    p.within(moved(tx[0], 0, zc, -TAU / 4), () => {
      const lat = sides(10, (tx[0] - ax) / Math.cos(Math.PI / 10));
      for (const k of [8, 9, 0, 1, 2]) {
        wall(p, lat[k], { y0: P, y1: EAVE - 2, color: WHITE, low: LOW });
        p.tri(lat[k](0, EAVE - 2, 0.3), lat[k](lat[k].span, EAVE - 2, 0.3), [0, RIDGE - 2, -2], TILES);
        if (fine) light(p, lat[k], lat[k].span / 2, 0.9, U + 3, U + 11, { keen: true, rise: 1.6, frame: PINK, edge: 0.3 });
      }
    });
    const ts = [line([tx[0], zc + 15.6], [tx[1], zc + 15.6]), line([tx[1], zc - 15.6], [tx[0], zc - 15.6])];
    for (const f of ts) light(p, f, f.span / 2, fine ? 2.3 : 2.4, U + 3, U + 8, { keen: true, rise: 3.4, frame: fine ? PINK : null, edge: 0.4, seg: fine ? 6 : 2 });
    if (fine) for (const f of ts) { for (const k of [-1, 0, 1]) pane(p, f, f.span / 2 + k * 1.15, 0.12, U + 3, U + 9.4, WHITE, 0.35);
      disc(p, f, f.span / 2, U + 9.4, 0.9, WHITE, 0.36, 8); }
    // campate: contrafforti cilindrici e, fra loro, le bifore acute
    const bay = (fx - 2 - tx[1]) / m.campate;
    for (const s of [-1, 1]) {
      const f = s > 0 ? line([tx[1], zc + h], [fx, zc + h]) : line([fx, zc - h], [tx[1], zc - h]);
      for (let k = 1; k <= m.campate; k++) {
        const x = tx[1] + k * bay - (k === m.campate ? 1 : 0), last = k === m.campate, z = zc + s * (h + 0.7);
        drum(p, { x, z, n: fine ? 10 : 5, r0: 2.1, y0: U, y1: EAVE + (last ? 6 : 0.4), color: last ? WHITE : PINK, low: shade(PINK, 0.8), top: null });
        drum(p, { x, z, n: fine ? 10 : 5, r0: 2.6, r1: 0, y0: EAVE + (last ? 6 : 0.4), y1: EAVE + (last ? 7.6 : 2), color: TILES });
        if (last || !fine || (s > 0 && x < -4)) continue;       // contrafforti inclinati della chiesa inferiore
        const [a, b] = [z + s * 1.8, z + s * 7];
        p.quad([x - 0.7, U + 6, a], [x + 0.7, U + 6, a], [x + 0.7, U - 1, b], [x - 0.7, U - 1, b], WHITE);
        p.quad([x - 0.7, P, b], [x + 0.7, P, b], [x + 0.7, U - 1, b], [x - 0.7, U - 1, b], LOW);
        for (const e of [-0.7, 0.7]) p.quad([x + e, P, a], [x + e, P, b], [x + e, U - 1, b], [x + e, U + 6, a], shade(WHITE, 0.86));
      }
      for (let k = 0; k < m.campate; k++) {
        const u = s > 0 ? (k + 0.5) * bay : f.span - (k + 0.5) * bay;
        light(p, f, u, fine ? 1.15 : 1.5, U + 4.6, U + 13, { keen: true, rise: 2.6, seg: fine ? 6 : 2, frame: fine ? PINK : null, edge: 0.35 });
        if (fine) pane(p, f, u, 0.14, U + 4.6, U + 13.6, WHITE, 0.35);
      }
    }
    // facciata a capanna: portale doppio, rosone, occhio
    const w = line([fx, zc + h + 1.6], [fx, zc - h - 1.6]), mid = w.span / 2, top = U + 28.5, eave = EAVE - 0.4;
    const face = [[0, U], [w.span, U], [w.span, eave], [mid, top], [0, eave]];
    for (const d of [0, -1.6]) for (let i = 1; i < 4; i++) p.tri(w(...face[0], d), w(...face[i], d), w(...face[i + 1], d), d ? shade(WHITE, 0.85) : WHITE);
    for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 0]]) p.quad(w(...face[i]), w(...face[j]), w(...face[j], -1.6), w(...face[i], -1.6),
      i === 2 || i === 3 ? shade(TILES, 1.1) : shade(WHITE, 0.9));
    if (fine) {
      for (const y of [U + 9.2, eave - 0.3]) band(p, w, { y0: y, y1: y + 0.6, out: 0.4, color: PINK });
      light(p, w, mid, 3, U, U + 3.9, { keen: true, rise: 3.6, seg: 8, color: "#dfc7b0", frame: PINK, edge: 0.8 });
      for (const s of [-1, 1]) light(p, w, mid + s * 1.35, 1, U, U + 3, { keen: true, rise: 1.4, color: "#5d3b2a", w: 0.35 });
      rose(p, w, mid, U + 14, 3.4, { n: 14, stone: "#f8f1e4" });
      for (const s of [-1, 1]) for (const v of [-1, 1]) disc(p, w, mid + s * 3.5, U + 14 + v * 3.3, 0.5, PINK, 0.12, 6);
      disc(p, w, mid, eave + 4.2, 1.35, PINK); disc(p, w, mid, eave + 4.2, 1, WINDOW, 0.2);
    } else { light(p, w, mid, 2.6, U, U + 5, { color: "#5d3b2a", rise: 2.6, seg: 2 }); disc(p, w, mid, U + 14, 2.8, "#8d7c6b", 0.12, 6);
      disc(p, w, mid, eave + 4.2, 1.1, WINDOW, 0.12, 5); }
    cross(p, [fx - 0.8, zc], top - 0.3, top + 2.6, "#6e6a60");
    // protiro della chiesa inferiore e loggia col campaniletto, all'angolo della facciata
    hall(p, [15.5, 25], [zc + h, zc + h + 10], [P, P + 8.6, P + 11], { axis: "z", color: PINK, tile: TILES });
    light(p, line([15.5, zc + h + 10], [25, zc + h + 10]), 4.75, 3.2, P, P + 4.4, { color: "#6d5242", seg: fine ? 8 : 3, frame: fine ? "#f4ece0" : null, edge: 0.7 });
    const lx = 31, lz = zc + h + 5.6;
    box(p, [lx - 3.6, fx], [P, U + 4], [zc + h, lz + 3.4], WHITE, { low: LOW, top: PINK });
    if (fine) {
      for (const f of faces([lx - 3, lx + 3], [lz - 3, lz + 3])) openwork(p, f, { n: 1, y0: U + 4, y1: U + 9, open: 0.5, spring: U + 6.4, rise: 1.4,
        seg: 5, thick: 0.8, color: PINK });
      openwork(p, line([lx + 3, lz + 1.6], [fx, lz + 1.6]), { n: 2, y0: U + 4, y1: U + 7.4, open: 0.64, spring: U + 5.8, rise: 0.8, seg: 4, thick: 0.6, color: PINK });
    } else box(p, [lx - 3, lx + 3], [U + 4, U + 9], [lz - 3, lz + 3], PINK);
    drum(p, { x: lx, z: lz, n: fine ? 10 : 6, r0: 2.9, y0: U + 9, y1: U + 10, color: PINK, top: null });
    dome(p, { x: lx, z: lz, y: U + 10, n: fine ? 10 : 6, profile: [[2.9, 0], [2.3, 1.9], [0, 3.2]], panel: "#80675b" });
    cross(p, [lx, lz], U + 13, U + 15.4, "#6e6a60");
    // campanile: quattro ripiani segnati da lesene e archetti, trifore, cella coi tre archi per lato
    const s = 6.1, cx = -6.4, cz = zc + h + s + 0.6, T = P + m.altezza_campanile_m, CAP = U + 44, B = CAP - 9;     // croce, gronda, piede della cella
    box(p, [cx - s, cx + s], [P, B], [cz - s, cz + s], WHITE, { low: LOW, top: "#a08d78" });
    for (const f of faces([cx - s, cx + s], [cz - s, cz + s])) {
      const n = m.archi_per_lato_della_cella;
      if (fine) {
        for (const y of [U + 11.6, U + 21.6, B]) band(p, f, { u0: -0.35, u1: f.span + 0.35, y0: y - 0.7, y1: y, out: 0.35, color: "#fbf5ea" });
        for (const u of [0.35, f.span / 3, f.span * 2 / 3, f.span - 0.35]) pane(p, f, u, 0.3, P, B, "#fbf5ea", 0.18);
        for (const i of [-1, 0, 1]) for (const j of i ? [-0.45, 0.45] : [-0.85, 0, 0.85]) light(p, f, f.span / 2 + i * 4 + j, 0.32, B - 6.6, B - 4, { seg: 3 });
        for (const y of [U + 5, U + 15.6]) for (const j of [-0.4, 0.4]) light(p, f, f.span / 2 + j, 0.26, y, y + 1.6, { seg: 2 });
        openwork(p, f, { n, y0: B, y1: CAP, open: 0.62, sill: B + 1.2, spring: B + 5.8, rise: 1.25, seg: 6, thick: 1.1, color: WHITE, back: 0.4 });
      } else arcade(p, f, { n, y0: B, y1: CAP, open: 0.6, sill: B + 1.2, spring: B + 6.8, color: WHITE, dark: "#5c5046" });
    }
    if (fine) for (const k of [-1, 1]) drum(p, { x: cx + k * 1.9, z: cz, n: 6, r0: 1.2, r1: 0.5, y0: B + 2.4, y1: B + 4.6, color: "#6d7a66" });
    drum(p, { x: cx, z: cz, n: 4, r0: (s + 0.9) * Math.SQRT2, r1: 0, y0: CAP, y1: T - 3.4, color: TILES, low: shade(TILES, 0.8) });
    cross(p, [cx, cz], T - 3.8, T, "#6e6a60");
  }));
}, { turned: true });
