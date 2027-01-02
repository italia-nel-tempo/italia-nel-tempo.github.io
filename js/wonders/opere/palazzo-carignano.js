// palazzo-carignano: la facciata di mattoni ondulata del Guarini (ali dritte, due seni e il centro che gonfia), il salone ellittico che
// spunta dal tetto, la corte e dall'altra parte la facciata chiara e rossa dell'Ottocento. Le regole di WORKS (works.js). Il fronte
// del Guarini guarda +z. I pezzi comuni sono in parts.js.
import { TAU, ball, box, drum, light, line, pane, plate, round, prism, shade, smooth, work } from "../parts.js";

export default work("palazzo-carignano", {
  larghezza_m: 82.6, lunghezza_m: 90, altezza_m: 32, facciata_alta_m: 23, archi_retro: 9, seni: 2,
}, (p, fine, m) => {
  const BRICK = "#a7624a", DEEP = "#8a4c3a", PALE = "#c98c6c", WHITE = "#e8e4d9", RED = "#a4604a", TILE = "#8f5846", GLASS = "#3d3a38", TRIM = "#d9ab8b",
    DARK = "#2f241e", PAVE = "#bcae9a", BRONZE = "#4d6a5a";
  const W = m.larghezza_m / 2, H = m.facciata_alta_m, Z0 = 43, back = Z0 + 1.4 - m.lunghezza_m, inner = 14;

  // profilo del fronte: z in funzione di x; i seni rientrano, il centro sporge
  const front = x => {
    const a = Math.abs(x);
    if (a >= 24) return Z0;
    if (a >= 15) return Z0 - 5 * smooth((24 - a) / 9);
    return Z0 - 5 + (5 + 1.4) * smooth((15 - a) / 13);
  };
  const xs = fine ? [-W, -33, -24, -21, -18, -15, -12, -9, -5.5, -2, 2, 5.5, 9, 12, 15, 18, 21, 24, 33, W] : [-W, -24, -15, -6, 6, 15, 24, W];
  for (let i = 0; i + 1 < xs.length; i++) {
    const [a, b] = [xs[i], xs[i + 1]], f = line([a, front(a)], [b, front(b)]), n = Math.max(1, Math.round(f.span / (fine ? 5 : 9)));
    const dim = i % 2 ? 1 : 0.96;
    p.quad(f(0, 0), f(f.span, 0), f(f.span, H), f(0, H), [shade(BRICK, 0.8), shade(BRICK, 0.8), shade(BRICK, dim), shade(BRICK, dim)]);
    for (const [y0, y1, out, c] of [[9.2, 10.2, 0.7, PALE], [H - 1, H, 1, PALE]]) p.quad(f(0, y0, out), f(f.span, y0, out), f(f.span, y1, out), f(0, y1, out), c);
    p.quad(f(0, H, 1), f(f.span, H, 1), f(f.span, H, 0), f(0, H, 0), TRIM);
    if (Math.abs(a + b) < 6 && fine) continue;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * f.span / n;
      for (const [y0, y1, frame] of fine ? [[2, 6, true], [7, 8.4, false], [11.6, 16, true], [18, 20, false]] : [[2, 6, false], [11.6, 16, false], [18, 20, false]]) {
        if (frame) pane(p, f, u, 1.35, y0 - 0.5, y1 + 1.1, TRIM, 0.15);
        pane(p, f, u, 0.85, y0, y1, GLASS, 0.3);
      }
      if (fine && n > 1) for (const e of [-f.span / n / 2, f.span / n / 2]) pane(p, f, u + e, 0.35, 0.5, H - 1.2, PALE, 0.35);
    }
  }
  // il portale col balcone, la nicchia e il frontone con la targa di bronzo
  const zc = front(0), mid = line([-6, zc + 0.15], [6, zc + 0.15]);
  light(p, mid, 6, 2.2, 0, 5.4, { color: DARK, w: 0.3, frame: WHITE, edge: 1.1, seg: fine ? 5 : 3 });
  box(p, [-5.4, 5.4], [8.9, 10.4], [zc - 0.4, zc + 1.2], WHITE);
  light(p, mid, 6, 2.4, 10.4, 16.4, { color: "#6b5348", w: 0.3, frame: TRIM, edge: 1, seg: fine ? 6 : 3 });
  light(p, mid, 6, 1.5, 11, 14.6, { color: GLASS, w: 0.5, seg: fine ? 5 : 2 });
  if (fine) for (const s of [-1, 1]) pane(p, mid, 6 + s * 2.9, 0.4, 10.4, 16.4, WHITE, 0.6);
  p.tri([-6.5, H, zc + 0.3], [6.5, H, zc + 0.3], [0, H + 5, zc + 0.3], BRICK);
  pane(p, mid, 6, 2.6, H + 0.4, H + 2.4, BRONZE, 0.5);

  // --- i fianchi, le ali attorno alla corte -----------------------------------------------------------------------------------
  const range = (x, z, h) => {
    box(p, x, [0, h], z, BRICK, { low: shade(BRICK, 0.8), top: null });
    const xm = (x[0] + x[1]) / 2, zm = (z[0] + z[1]) / 2, along = x[1] - x[0] > z[1] - z[0];
    const e = [[x[0], z[1]], [x[1], z[1]], [x[1], z[0]], [x[0], z[0]]];
    const r = along ? [[x[0] + 3, zm], [x[1] - 3, zm]] : [[xm, z[1] - 3], [xm, z[0] + 3]];
    const q = (a, b, c, d, k) => p.quad([a[0], h, a[1]], [b[0], h, b[1]], [c[0], h + 3.5, c[1]], [d[0], h + 3.5, d[1]], shade(TILE, k));
    if (along) { q(e[0], e[1], r[1], r[0], 1.05); q(e[2], e[3], r[0], r[1], 0.9); p.tri([x[0], h, z[0]], [x[0], h, z[1]], [r[0][0], h + 3.5, zm], TILE); p.tri([x[1], h, z[0]], [x[1], h, z[1]], [r[1][0], h + 3.5, zm], TILE); }
    else { q(e[1], e[2], r[1], r[0], 1); q(e[3], e[0], r[0], r[1], 0.88); p.tri([x[0], h, z[1]], [x[1], h, z[1]], [xm, h + 3.5, r[0][1]], TILE); p.tri([x[0], h, z[0]], [x[1], h, z[0]], [xm, h + 3.5, r[1][1]], TILE); }
  };
  range([-W, -inner - 8], [-24, Z0 - 0.1], H - 0.2);
  range([inner + 8, W], [-24, Z0 - 0.1], H - 0.2);
  range([-inner - 8, inner + 8], [16, 30], H - 0.2);
  plate(p, [[-22, 16], [22, 16], [22, -24], [-22, -24]], 0.2, PAVE);
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([W, Z0], [W, -24]) : line([-W, -24], [-W, Z0]), n = fine ? 12 : 4;
    for (let k = 0; k < n; k++) for (const [y0, y1] of fine ? [[2, 6], [11.6, 16], [18, 20]] : [[2, 6], [11.6, 16]]) pane(p, f, (k + 0.5) * f.span / n, 0.9, y0, y1, GLASS, 0.15);
  }
  if (fine) for (const f of [line([-14, 16], [-22, 16]), line([22, 16], [14, 16]), line([14, 16], [-14, 16])]) {
    for (let k = 0; k < Math.round(f.span / 5); k++) for (const [y0, y1] of [[2, 6], [11.6, 16], [18, 20]]) pane(p, f, (k + 0.5) * 5, 0.9, y0, y1, GLASS, 0.15);
  }

  // --- il salone ellittico che spunta sul tetto, dietro il frontone ------------------------------------------------------------
  const n = fine ? 24 : 12, oval = round(15, 11, n).map(([x, z]) => [x, z + 30]);
  prism(p, oval, H - 0.2, 28.5, { color: BRICK, low: DEEP, top: null });
  const lid = round(16, 12, n).map(([x, z]) => [x, z + 30]);
  lid.forEach((a, k) => {
    const b = lid[(k + 1) % n];
    p.quad([a[0], 28.5, a[1]], [b[0], 28.5, b[1]], [b[0], 29.3, b[1]], [a[0], 29.3, a[1]], PALE);
    p.tri([a[0], 29.3, a[1]], [b[0], 29.3, b[1]], [0, 31.4, 30], shade(TILE, 0.95 + (k % 2) * 0.08));
  });
  if (fine) oval.forEach((a, k) => { if (k % 2) return; const b = oval[(k + 1) % n], f = line(a, b); pane(p, f, f.span / 2, 0.8, 25, 27.2, GLASS, 0.15); });

  // --- la facciata dell'Ottocento, verso piazza Carlo Alberto -------------------------------------------------------------------
  const zb = back + 1.6;
  box(p, [-W, W], [0, H + 1], [zb, -24], WHITE, { low: shade(WHITE, 0.82), top: TILE });
  box(p, [-19, 19], [0, 29], [back, -25], WHITE, { low: shade(WHITE, 0.82), top: TILE });
  const bays = (x0, x1, z, count, y3) => {
    const f = line([x1, z], [x0, z]), step = f.span / count;
    for (let k = 0; k < count; k++) {
      const u = (k + 0.5) * step;
      light(p, f, u, step * 0.3, 0, 6.2, { color: DARK, w: 0.15, seg: fine ? 4 : 2 });
      pane(p, f, u, step * 0.42, 10, 20.5, RED, 0.1);
      light(p, f, u, step * 0.24, 11, 16.6, { color: "#6a4038", w: 0.25, seg: fine ? 4 : 2, frame: fine ? WHITE : null });
      if (y3) light(p, f, u, step * 0.24, 22.6, 26, { color: "#6a4038", w: 0.25, seg: fine ? 4 : 2 });
      if (fine) pane(p, f, k * step, 0.45, 0, H, shade(WHITE, 1.08), 0.35);
    }
    for (const y of [8.6, 21, H]) pane(p, f, f.span / 2, f.span / 2, y, y + 0.9, shade(WHITE, 1.1), 0.45);
  };
  bays(-19, 19, back, 3, true);
  bays(19, W, zb, 3, false);
  bays(-W, -19, zb, 3, false);
  // le urne sulle balaustre
  for (const x of fine ? [-19, -14, 14, 19] : [-19, 19]) { box(p, [x - 0.6, x + 0.6], [29, 30.6], [back + 0.2, back + 1.4], WHITE); drum(p, { x, z: back + 0.8, n: 6, r0: 0.9, r1: 0, y0: 30.6, y1: m.altezza_m, color: WHITE }); }
  for (const x of fine ? [-W + 1, -30, 30, W - 1] : [-W + 1, W - 1]) drum(p, { x, z: zb + 0.9, n: 6, r0: 0.8, r1: 0, y0: H + 1, y1: H + 3.4, color: WHITE });
}, { turned: true });
