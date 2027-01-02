// reggia-di-venaria-reale: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, TAU, WINDOW, at, band, box, columns, disc, drum, faces, flat, frame, lightTorri, line, moved, pane, plate,
  prism, rail, ringAt, roof, round, shade, sides, windows, work,
} from "../parts.js";


// Reggia di Venaria Reale: la corte d'onore con la Galleria Grande fra i due padiglioni di mattoni dai tetti a mansarda, la Reggia di
// Diana bianca in fondo, la torre del belvedere, la porta con l'orologio e la fontana. Il lato della corte qui guarda a sud.
export default work("reggia-di-venaria-reale", {
  galleria_lunga_m: 76, galleria_larga_m: 15.3, galleria_alta_m: 20, padiglioni: 2, padiglione_largo_m: 21.5, padiglione_lungo_m: 33.4, padiglione_alto_m: 34,
  reggia_di_diana_larga_m: 77.7,
}, (p, fine, m) => {
  const BRICK = "#c99c7f", PALE = "#f0e4cc", WHITE = "#f6f0e2", SCALE = "#66705c", SLATE = "#7e7a72", ROOF = "#9c5f4b", COURT = "#d8ccb2";
  p.within(moved(0, 0, 0, -0.6), () => p.within(moved(-13, 0, 0), () => {
    const GX = -31, PX = [GX - m.padiglione_largo_m / 2, GX + m.padiglione_largo_m / 2], G = [-46, -46 + m.galleria_lunga_m], TOP = m.padiglione_alto_m, EAVE = TOP - 8;
    prism(p, [[-45, -83], [-21, -103], [61, -104], [61, 78], [-10, 78], [-22, 103], [-40, 105], [-45, 90]], 0, 0.3, { color: COURT, low: shade(COURT, 0.8) });
    // finestre alte dalla cornice chiara, a file; balaustra bianca in cima
    const front = (f, y1, gap, rows, { half = 0.95, arch = false, rail = 1.4 } = {}) => {
      const n = Math.max(1, Math.round(f.span / (fine ? gap : gap * 2.2)));
      for (let k = 0; k < n; k++) for (const [a, b] of fine ? rows : rows.slice(0, 1)) {
        const u = f.span * (k + 0.5) / n;
        if (arch) lightTorri(p, f, u, half, a, b, { seg: fine ? 4 : 2, frame: fine ? PALE : null });
        else windows(p, f, { u0: u - 1, u1: u + 1, n: 1, half: fine ? half : half * 1.5, rows: [[a, b]], frame: fine ? PALE : null });
        if (fine) columns(p, f, { u0: f.span * k / n + 0.02, u1: 999, n: 1, y0: 0.3, y1: y1 - 0.9, r: 0.45, sides: 4, half: true, color: shade(BRICK, 1.08) });
      }
      if (fine) band(p, f, { u0: -0.4, u1: f.span + 0.4, y0: y1 - 0.9, y1, out: 0.5, color: PALE });
      if (rail) pane(p, f, f.span / 2, f.span / 2, y1, y1 + rail, PALE, 0);
      if (rail && fine) windows(p, f, { n: Math.round(f.span / 1.5), half: 0.4, rows: [[y1 + 0.25, y1 + 1.05]], color: "#b9ab92", w: 0.04 });
    };
    // Galleria Grande
    const gx = [GX - m.galleria_larga_m / 2, GX + m.galleria_larga_m / 2], H = m.galleria_alta_m;
    box(p, gx, [0.3, H], G, BRICK, { top: null });
    for (const k of [1, 3]) front(faces(gx, G)[k], H, 5.6, [[2.2, 9.4], [13, 15.4]], { half: 1.5, arch: true, rail: 0 });
    roof(p, [gx[0] - 0.4, gx[1] + 0.4], G, [H, H + 2], { axis: "z", color: "#8c8375" });
    // un padiglione: muri di mattoni, balaustra, mansarda di scaglie verdi con gli abbaini, tetto, comignoli
    const pavilion = zs => {
      box(p, PX, [0.3, EAVE], zs, BRICK, { top: null });
      faces(PX, zs).forEach(f => front(f, EAVE, 4.6, [[1.8, 6.8], [10.7, 16.2], [19.8, 23]]));
      flat(p, PX, zs, EAVE, COURT, 0);
      const [x0, x1, a, b] = [PX[0] + 1.4, PX[1] - 1.4, zs[0] + 1.4, zs[1] - 1.4], step = 2.6;
      const low = [[x0, b], [x1, b], [x1, a], [x0, a]], high = [[x0 + step, b - step], [x1 - step, b - step], [x1 - step, a + step], [x0 + step, a + step]];
      low.forEach((q, k) => {
        const r = low[(k + 1) % 4], [s, t] = [high[k], high[(k + 1) % 4]], rows = fine ? 4 : 1;
        for (let j = 0; j < rows; j++) {
          const on = (u, v, e) => [u[0] + (v[0] - u[0]) * e, EAVE + 5.4 * e, u[1] + (v[1] - u[1]) * e], tint = shade(SCALE, j % 2 ? 1.12 : 0.9);
          p.quad(on(q, s, j / rows), on(r, t, j / rows), on(r, t, (j + 1) / rows), on(q, s, (j + 1) / rows), tint);
        }
        const f = line(q, r), n = Math.round(f.span / (fine ? 4.2 : 9));
        for (let i = 0; i < n; i++) {
          const u = f.span * (i + 0.5) / n, [c, , d] = f(u, 0, -1);
          const at = (e, y, w) => f(u + e, EAVE - 21 + y, w), W = fine ? 0.95 : 1.4;
          p.quad(at(-W, 22, 0.1), at(W, 22, 0.1), at(W, 25, 0.1), at(-W, 25, 0.1), PALE);
          if (!fine) continue;
          p.quad(at(-W, 25, 0.1), at(W, 25, 0.1), at(W, 25.4, -2), at(-W, 25.4, -2), shade(PALE, 0.9));
          for (const e of [-W, W]) p.quad(at(e, 22, 0.1), at(e, 25, 0.1), at(e, 25.4, -2), at(e, 22, -0.6), shade(PALE, 0.75));
          pane(p, f, u, 0.5, EAVE + 1.5, EAVE + 3.4, WINDOW, 0.2);
        }
      });
      roof(p, [x0 + step - 0.4, x1 - step + 0.4], [a + step - 0.4, b - step + 0.4], [EAVE + 5.4, TOP], { axis: "z", hip: 6.4, color: SLATE });
      if (fine) for (const [x, z] of [[-4, 8], [4, 8], [-4, -8], [4, -8]]) box(p, [GX + x - 0.7, GX + x + 0.7], [TOP - 2.6, TOP + 1], [(a + b) / 2 + z - 0.7, (a + b) / 2 + z + 0.7], PALE);
    };
    const long = m.padiglione_lungo_m;
    for (const zs of [[G[1], G[1] + long], [G[0] - long, G[0]]].slice(0, m.padiglioni)) pavilion(zs);
    // Reggia di Diana: intonaco bianco, il corpo di mezzo più alto, i padiglioni ai cantoni coi tetti rossi
    const D0 = -17.8, D1 = D0 + m.reggia_di_diana_larga_m, white = (xs, zs, y1, rise, axis, rows) => {
      box(p, xs, [0.3, y1], zs, WHITE, { low: shade(WHITE, 0.84), top: null });
      faces(xs, zs).forEach(f => {
        const n = Math.max(1, Math.round(f.span / (fine ? 4.6 : 9)));
        windows(p, f, { n, half: fine ? 0.8 : 1.4, rows: fine ? rows : rows.slice(0, 1), color: "#5b4c3e", frame: fine ? "#dfcfae" : null });
        if (fine) band(p, f, { u0: -0.5, u1: f.span + 0.5, y0: y1 - 0.8, y1, out: 0.6, color: WHITE });
      });
      roof(p, [xs[0] - 0.8, xs[1] + 0.8], [zs[0] - 0.8, zs[1] + 0.8], [y1, y1 + rise], { axis, hip: Math.min(xs[1] - xs[0], zs[1] - zs[0]) / 2, color: ROOF });
    };
    const TWO = [[8.6, 12.4], [2, 5.6]], THREE = [[9.4, 13.4], [2, 6], [17.4, 20.4]];
    white([D0, 4], [-100, -74], 16.5, 4, "x", TWO); white([38, D1], [-100, -74], 16.5, 4, "x", TWO);
    white([D0, D0 + 11], [-78, -69], 18.5, 3.4, "x", TWO); white([D1 - 11, D1], [-78, -69], 18.5, 3.4, "x", TWO);
    white([4, 38], [-103, -72], 24, 5, "x", THREE);
    box(p, [PX[1], D0 + 4], [0.3, 19], [-81, -64], BRICK, { low: shade(BRICK, 0.8), top: "#8c8375" });
    if (fine) front(line([PX[1], -64], [D0 + 4, -64]), 19, 4, [[2, 6.8], [10, 14.6]], { rail: 0 });
    // ala verso il belvedere e la torre dai cantoni smussati e dalle grandi finestre
    const wx = [PX[0], PX[1] - 6], wz = [G[1] + long, 90];
    box(p, wx, [0.3, H - 1.4], wz, BRICK, { top: "#8c8375" });
    for (const k of [1, 3]) front(faces(wx, wz)[k], H - 1.4, 4.4, [[2, 7.4], [10.6, 15.6]]);
    const [tx, tz] = [GX + 1.9, 94.4], plan = h => { const [x, z, c] = [h, h + 0.8, 0.42 * h];
      return [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]].map(([u, v]) => [tx + u, tz + v]); };
    // da un ottagono all'altro, dal mezzo lato h0 a quota y0 al mezzo lato h1 a quota y1
    const taper = (h0, y0, h1, y1, color, low = shade(color, 0.8)) => {
      const [q, r] = [plan(h0), plan(h1)];
      q.forEach((a, k) => { const n = (k + 1) % 8; p.quad([a[0], y0, a[1]], [q[n][0], y0, q[n][1]], [r[n][0], y1, r[n][1]], [r[k][0], y1, r[k][1]], [low, low, color, color]); });
    };
    taper(5.3, 0.3, 5.3, 18, BRICK);
    taper(5.9, 17.4, 5.9, 18.6, PALE); plate(p, plan(5.9), 18.6, PALE);
    taper(5, 18.6, 5, 27, BRICK);
    taper(5.9, 27, 3.8, 29.4, SLATE, PALE);
    taper(3.4, 29, 3.1, 31.4, BRICK); taper(3.7, 31.4, 0.4, 33.2, SLATE);
    plan(5).forEach((a, k, all) => {
      const f = line(a, all[(k + 1) % 8]), wide = k % 2 ? 0.7 : 1.7;
      lightTorri(p, f, f.span / 2, wide, 19.8, 23.6, { seg: fine ? 6 : 2, color: "#5b5348", frame: PALE, edge: k % 2 ? 0.3 : 0.6 });
      if (fine && k % 2 === 0) lightTorri(p, f, f.span / 2, 1, 2.4, 8, { frame: PALE, w: 0.5 });
    });
    // la porta con la torre dell'orologio, il palazzo Vecchio, la fontana della corte
    const row = (xs, zs, y1, axis, color) => {
      box(p, xs, [0.3, y1], zs, color, { top: null });
      roof(p, [xs[0] - 0.7, xs[1] + 0.7], [zs[0] - 0.7, zs[1] + 0.7], [y1, y1 + 3], { axis, hip: 3, color: ROOF });
      faces(xs, zs).forEach(f => windows(p, f, { n: Math.max(1, Math.round(f.span / (fine ? 4.4 : 12))), half: fine ? 0.75 : 1.5, rows: fine && y1 > 10 ? [[1.6, 4.2], [7.4, 10]] : [[2.4, 5]] }));
    };
    row([-9, 44], [69.6, 76], 8, "x", "#e2cda8"); row([44, 59], [34, 76], 13, "z", "#e2cda8");
    box(p, [17.4, 24], [0.3, 19], [69, 76.6], BRICK, { top: null });
    drum(p, { x: 20.7, z: 72.8, n: 4, r0: 5.6, r1: 2.2, y0: 19, y1: 22, color: SLATE, top: null });
    box(p, [19.3, 22.1], [21.6, 25], [71.4, 74.2], PALE, { top: null });
    drum(p, { x: 20.7, z: 72.8, n: 4, r0: 2.6, r1: 0, y0: 25, y1: 28.6, color: SLATE });
    for (const f of [line([17.4, 76.6], [24, 76.6]), line([24, 69], [17.4, 69])]) {
      disc(p, f, 3.3, 15.4, 2, "#fbf7ec", 0.14, fine ? 14 : 6); if (fine) { pane(p, f, 3.3, 0.14, 15.4, 16.9, WINDOW, 0.24); pane(p, f, 3.8, 0.5, 15.3, 15.5, WINDOW, 0.24); }
      lightTorri(p, f, 3.3, 1.6, 0.3, 4.6, { seg: fine ? 6 : 2, frame: PALE });
    }
    const tub = Array.from({ length: fine ? 24 : 10 }, (_, k, n = fine ? 24 : 10) => [16 + 9 * Math.sin(k / n * TAU), 8 + 9 * Math.cos(k / n * TAU)]);
    plate(p, tub, 0.45, "#7fa0a0");
    if (fine) {
      const f = ringAt(16, 8, 9);
      band(p, f, { n: 24, y0: 0.3, y1: 1.1, out: 0.9, color: PALE });
      drum(p, { x: 16, z: 8, n: 10, r0: 2, r1: 1.2, y0: 0.4, y1: 2.6, color: PALE });
      for (const [a, b] of [[-19, -9], [41, 58]]) plate(p, [[a, -58], [b, -58], [b, 28], [a, 28]], 0.4, GRASS);
    }
  }));
}, { turned: true });
