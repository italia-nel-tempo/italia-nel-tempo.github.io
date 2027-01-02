// castello-di-miramare: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, PINE, arcade, at, band, box, columns, corbels, disc, drum, faces, flat, frame, jitter, lightTorri, line,
  merlons, moved, pane, plate, prism, ringAt, round, sea, shade, sides, tree, windows, work,
} from "../parts.js";


// Castello di Miramare: la villa merlata di pietra bianca sul suo sperone a picco, la torre quadrata con le quattro torrette, la
// terrazza e la scalinata del giardino. Il lato del giardino qui guarda a sud.
export default work("castello-di-miramare", {
  altezza_torre_sulla_terrazza_m: 29, altezza_corpo_m: 19.5, larghezza_fronte_m: 60.6, torrette_sulla_torre: 4,
}, (p, fine, m) => {
  const WHITE = "#f4efe4", TRIM = "#fffaf0", ROCK = "#b5a88f", ROOF = "#8d9196", SEAT = 5, UP = 11, LAWN = shade(GRASS, 0.92), PINE = "#4f6f45";
  p.within(moved(2, 0, -1, -0.32), () => {
    // lo sperone: scogliera e muraglione, il prato in basso a destra e la terrazza in alto a sinistra
    const shore = [[-43, 10], [-36, 29], [-12, 38], [16, 37], [37, 25], [43, 3], [37, -23], [15, -35], [-16, -32], [-38, -19]];
    const jag = shore.flatMap(([x, z], k) => { const [u, v] = shore[(k + 1) % shore.length];
      return [[x, z], [(x + u) / 2 * (1 + 0.05 * (jitter(k) - 0.3)), (z + v) / 2 * (1 + 0.05 * (jitter(k + 7) - 0.3))]]; });
    const pts = fine ? jag : shore;
    pts.forEach((a, k) => {
      const b = pts[(k + 1) % pts.length], low = shade(ROCK, 0.62 + jitter(k * 3) * 0.2);
      if (!fine) { p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0] * 0.95, SEAT, b[1] * 0.95], [a[0] * 0.95, SEAT, a[1] * 0.95], [low, low, ROCK, ROCK]); return; }
      // scogli: la parete spezzata a mezza altezza e i massi al piede
      const mid = (q, i) => { const e = 0.93 + jitter(i * 5 + 1) * 0.06; return [q[0] * e, 1.8 + jitter(i * 7) * 1.6, q[1] * e]; }, [c, d] = [mid(a, k), mid(b, (k + 1) % pts.length)];
      const up = q => [q[0] * 0.92, SEAT, q[1] * 0.92], rock = shade(ROCK, 0.86 + jitter(k * 11) * 0.2);
      p.tri([a[0], 0, a[1]], [b[0], 0, b[1]], d, [low, low, rock]); p.tri([a[0], 0, a[1]], d, c, [low, rock, rock]);
      p.tri(c, d, up(b), rock); p.tri(c, up(b), up(a), shade(rock, 1.1));
      const e = 0.95, [x, z] = [(a[0] + b[0]) / 2 * e, (a[1] + b[1]) / 2 * e];
      if (k % 3) drum(p, { x, z, n: 5, r0: 2.1, r1: 1, y0: 0, y1: 1.3 + jitter(k) * 1.6, turn: k, color: shade(ROCK, 0.95), low: shade(ROCK, 0.6) });
    });
    plate(p, pts.map(q => q.map(v => v * (fine ? 0.92 : 0.95))), SEAT, "#c9bfa6");
    plate(p, [[9, 13], [32, 13], [33, 21], [15, 31], [9, 31]], SEAT + 0.15, LAWN);
    if (fine) plate(p, [[-3, 28], [5, 25], [5, 32], [-8, 32.5]], SEAT + 0.15, LAWN);
    const upper = [[-39, 8], [-34, 22], [-9, 27], [-2, 12], [7.8, 12], [7.8, -22], [-14, -26], [-32, -17]];
    prism(p, upper, SEAT, UP, { color: "#ddd4c0", low: shade(ROCK, 0.9), top: "#e6decb" });
    if (fine) {
      upper.slice(0, 5).forEach((a, k) => { if (k < 4) { const f = line(a, upper[k + 1]); pane(p, f, f.span / 2, f.span / 2, UP, UP + 1, TRIM, 0); } });
      // l'aiuola tonda con la vasca, la scalinata fra la terrazza e il prato
      drum(p, { x: -23, z: 18, n: 14, r0: 4.2, y0: UP, y1: UP + 0.3, color: LAWN, top: LAWN });
      drum(p, { x: -23, z: 18, n: 14, r0: 2.4, y0: UP + 0.3, y1: UP + 0.6, color: TRIM, top: "#7fa08c" });
      for (let k = 0; k < 8; k++) box(p, [-4.6 + k * 1.3, -3.2 + k * 1.3], [SEAT, UP - k * 0.72], [14, 19], "#e6decb");
    } else p.quad([-4, UP, 14], [-4, UP, 19], [6, SEAT, 19], [6, SEAT, 14], "#e6decb");
    // corpi merlati: finestre ad arco a coppie, archetti sotto i merli, torrette ottagone ai cantoni
    const crown = (f, y, n) => {
      if (fine) corbels(p, f, { n: Math.round(f.span / 0.9), y0: y - 1.7, y1: y - 0.7, out: 0.4, lip: 0.7, color: WHITE, dark: "#a59b88" });
      merlons(p, f, { n, y, h: 1.1, deep: 0.5, w: fine ? 0.4 : 0, color: TRIM, plain: true });
    };
    const turret = (x, z, y0, y1, r = 0.95) => {
      if (fine) drum(p, { x, z, n: 8, r0: r * 0.7, r1: r, y0: y0 - 1.6, y1: y0, color: WHITE, top: null });
      drum(p, { x, z, n: fine ? 8 : 4, r0: r, y0, y1, color: WHITE, top: "#d8d1c2" });
      if (fine) { drum(p, { x, z, n: 8, r0: r, r1: r + 0.35, y0: y1 - 0.9, y1: y1 - 0.3, color: TRIM, top: null });
        merlons(p, ringAt(x, z, r + 0.3), { n: 6, y: y1 - 0.3, h: 0.8, deep: 0.35, color: TRIM, plain: true }); }
    };
    const pairs = (f, us, rows, half = 0.5) => {
      for (const u of us) for (const [a, b] of rows) {
        if (!fine) { pane(p, f, u, half * 2.2, a, b + 0.5, "#5a4a3d"); continue; }
        pane(p, f, u, half * 2 + 0.7, a - 0.3, b + 1, TRIM, 0.06);
        for (const e of [-1, 1]) lightTorri(p, f, u + e * half * 1.12, half, a, b, { seg: 4, w: 0.14 });
        pane(p, f, u, half * 2 + 0.9, a - 0.6, a - 0.3, "#d6cdb9", 0.16);
      }
    };
    const block = (xs, zs, y0, y1, { rows = [], gap = 4.4, corners = [], skip = [] } = {}) => {
      box(p, xs, [y0, y1], zs, WHITE, { low: shade(WHITE, 0.84), top: null });
      flat(p, xs, zs, y1 - 0.4, ROOF, 0);
      faces(xs, zs).forEach((f, k) => {
        crown(f, y1, Math.max(2, Math.round(f.span / (fine ? 1.3 : 9))));
        const n = Math.max(1, Math.round(f.span / (fine ? gap : gap * 2)));
        if (!skip.includes(k)) pairs(f, Array.from({ length: n }, (_, i) => f.span * (i + 0.5) / n), fine ? rows : rows.filter((_, i) => i !== 1));
      });
      const at = [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]];
      for (const k of fine ? corners : corners.slice(0, 2)) turret(...at[k], y1 - 0.6, y1 + 2.6);
    };
    // le altezze delle opere sono alla cima dei merli, alti 1,1
    const W = m.larghezza_fronte_m / 2, T = UP + m.altezza_corpo_m - 1.1, ROWS = [[UP + 1.8, UP + 4], [UP + 7.4, UP + 9.8], [UP + 13, UP + 14.8]], EAST = [7.8, 27.2], LOW = UP + 15.8;
    block([-9.5, 0], [-17, 6], UP, T, { rows: ROWS, corners: [0, 3], skip: [3] });
    block([0, 7.8], [-18, 3.5], UP, T - 2, { rows: ROWS.map(([a, b]) => [a - 0.4, b + 0.2]), gap: 4, skip: [1, 3] });
    block(EAST, [-17.5, 8.8], SEAT, T, { rows: ROWS, gap: 6, corners: [0, 1, 2] });
    block([-5, 15], [-14, -7], T - 3, T + 2.6, { rows: [[T, T + 1]], corners: [0, 3] });
    // l'ala obliqua, più bassa: avancorpo a destra della fronte e portico d'ingresso a sinistra
    p.within(moved(-16.8, 0, 4.4, -0.329), () => {
      const low = [ROWS[0], [UP + 7, UP + 9.4], [UP + 11.8, UP + 13.2]];
      block([-10.65, 10.65], [-9, 9], UP, LOW, { rows: low, corners: [0, 3], skip: fine ? [] : [1] });
      block([3.5, 10], [9, 11.5], UP, LOW + 1, { rows: low.slice(1), gap: 6, corners: [0, 1], skip: [1, 2, 3] });
      box(p, [-10.2, -5], [UP, UP + 5.6], [9, 12.6], WHITE, { top: "#d8d1c2" });
      const porch = line([-10.2, 12.6], [-5, 12.6]);
      lightTorri(p, porch, porch.span / 2, 1.5, UP, UP + 2.6, { frame: TRIM });
      if (fine) {
        for (const f of faces([-10.2, -5], [9, 12.6])) crown(f, UP + 5.6, 5);
        band(p, line([-4.9, 9], [3.4, 9]), { y0: UP + 5.6, y1: UP + 6, out: 0.25, color: TRIM });
      }
    });
    // torretta poligonale nell'angolo
    const bay = [-3, 6.5], n = 8, R = 4.1;
    drum(p, { x: bay[0], z: bay[1], n, r0: R, y0: UP, y1: T + 0.6, color: WHITE, low: shade(WHITE, 0.84), top: ROOF });
    sides(n, R).forEach((g, k) => {
      const f = Object.assign((u, y, w = 0) => { const [a, b, c] = g(u, y, w); return [a + bay[0], b, c + bay[1]]; }, { span: g.span });
      if (![6, 7, 0, 1, 2].includes(k)) return;
      crown(f, T + 0.6, 2);
      if (k === 0 || k === 7 || k === 1) for (const [a, b] of [[UP + 1.6, UP + 4], [UP + 7.4, UP + 11]]) lightTorri(p, f, f.span / 2, 0.8, a, b, { frame: fine ? TRIM : null, seg: fine ? 4 : 2 });
    });
    // loggia terrena ad archi sul prato, cordoni ai piani, veranda verso il mare
    const right = line([EAST[0], 8.8], [EAST[1], 8.8]);
    arcade(p, right, { u0: 1, u1: 18.4, n: 5, y0: SEAT, y1: UP - 0.6, w: 0.05, open: 0.62, spring: SEAT + 2.8, rise: 1, seg: fine ? 6 : 2, color: WHITE });
    if (fine) {
      columns(p, right, { u0: 1, u1: 18.4, n: 5, last: true, y0: SEAT, y1: SEAT + 3.6, r: 0.3, sides: 5, half: true, color: TRIM });
      for (const f of faces(EAST, [-17.5, 8.8])) band(p, f, { y0: UP - 0.6, y1: UP + 0.3, out: 0.5, color: TRIM });
      band(p, right, { y0: UP + 5.8, y1: UP + 6.2, out: 0.25, color: TRIM });
    }
    box(p, [EAST[1], W], [SEAT, UP + 6], [-3, 6], WHITE, { top: "#d8d1c2" });
    const sea = line([W, 6], [W, -3]);
    windows(p, sea, { n: 3, half: 0.95, rows: [[UP + 1.2, UP + 4.8]] });
    crown(sea, UP + 6, fine ? 7 : 3); crown(line([EAST[1], 6], [W, 6]), UP + 6, fine ? 3 : 2);
    // la torre: quadrante, sporto merlato e, due metri sopra i merli, quattro torrette
    const top = UP + m.altezza_torre_sulla_terrazza_m, tx = [19.2, 26.5], tz = [-22, -15], deck = top - 1.4;
    box(p, tx, [SEAT, deck], tz, WHITE, { low: shade(WHITE, 0.8), top: null });
    faces(tx, tz).forEach(f => {
      corbels(p, f, { u0: -0.9, u1: f.span + 0.9, n: fine ? 9 : 4, y0: deck - 2.6, y1: deck - 1.2, out: 0.9, lip: 1.2, color: WHITE, dark: "#8f8575" });
      disc(p, f, f.span / 2, deck - 4.3, 1.4, "#d6cdb9", 0.1, fine ? 14 : 4); disc(p, f, f.span / 2, deck - 4.3, 1.05, "#58605f", 0.2, fine ? 14 : 4);
      if (fine) {
        for (const y of [UP + 13, UP + 17.6]) lightTorri(p, f, f.span / 2, 0.5, y, y + 1.6, { frame: TRIM });
        for (const y of [UP + 11, UP + 20.6]) band(p, f, { y0: y, y1: y + 0.4, out: 0.25, color: TRIM });
      }
      merlons(p, f, { u0: 0.6, u1: f.span - 0.6, n: fine ? 5 : 3, y: deck, h: 1.4, deep: 0.6, w: 0.9, color: TRIM, plain: !fine });
    });
    flat(p, [tx[0] - 0.9, tx[1] + 0.9], [tz[0] - 0.9, tz[1] + 0.9], deck - 0.1, "#cfc8b8", 0);
    const four = [[tx[0], tz[1]], [tx[1], tz[1]], [tx[1], tz[0]], [tx[0], tz[0]]].map(([x, z]) => [x + Math.sign(x - 22) * 0.4, z + Math.sign(z + 18.5) * 0.4]);
    for (const [x, z] of four.slice(0, m.torrette_sulla_torre)) turret(x, z, deck - 1.4, top + (fine ? 1.5 : 2), 1.25);
    if (fine) {
      // i pini e i lecci del parco, gli scalini verso il mare
      for (const [x, z, h] of [[33, 11, 9], [35, 16, 8], [34, -5, 10], [36, 4, 8], [-36, 3, 8], [-33, -8, 9], [-29, -14, 8], [30, 17, 7]]) {
        const y = x < 0 ? UP : SEAT;
        drum(p, { x, z, n: 5, r0: 0.35, y0: y, y1: y + 2, color: "#6b523c", top: null });
        tree(p, [x, y + 1.4, z], h * 0.75, 3, shade(PINE, 0.9 + jitter(x * z) * 0.3), 7);
        tree(p, [x + 0.4, y + h * 0.42, z - 0.3], h * 0.55, 2.2, shade(PINE, 1 + jitter(x) * 0.3), 7);
      }
    }
  });
}, { turned: true, soil: "#a08f74" });
