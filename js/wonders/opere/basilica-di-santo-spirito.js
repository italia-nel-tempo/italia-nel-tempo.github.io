// basilica-di-santo-spirito: la facciata liscia a intonaco chiaro dal profilo curvo, con l'occhio tondo e tre porte; dietro
// la cupola di coppi col lanternino e il campanile alto. Le regole di WORKS (works.js).
import { TILE, box, cross, disc, dome, drum, faces, hall, line, pane, pointed, shade, sides, work } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("basilica-di-santo-spirito", {
  lunghezza_m: 97.5, larghezza_m: 73.2, facciata_m: 30.6, altezza_m: 70, altezza_facciata_m: 32, altezza_cupola_m: 40, portali: 3,
}, (p, fine, m) => {
  const PLASTER = "#e6d3a6", SIDE = "#dcc494", GREY = "#8a8376", WOOD = "#7b5233", ROOF = "#a7664c", DOME = "#b35c41", TRIM = "#ebe2cc", DARK = "#33291f";
  const Z = m.lunghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m, cx = 9.55, C = 7.4, front = Z - 0.4;

  // --- la facciata: profilo curvo a volute -------------------------------------------------------------------------------
  const right = [[W, 17], [W - 0.7, 18], [W - 2.6, 18.6], [11, 19.8], [10, 21.8], [10.4, 23.4], [9.6, 24.6], [8, 24.6], [C, 23.6], [C, 28], [5, 28.6], [4.4, 29.4], [0, H - 0.2]];
  const outline = [[-W, 0], [W, 0], ...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  p.within(([a, b, c]) => [a + cx, b, c], () => {
    mass(p, outline, [front - 1.6, front], PLASTER, { fade: 7 });
    // il filo scuro di coronamento, che disegna il profilo
    const edge = right.slice().reverse().concat();
    for (let k = 0; k + 1 < edge.length; k++) for (const s of [1, -1]) {
      const [a, b] = [edge[k], edge[k + 1]];
      p.quad([s * a[0], a[1] - 0.45, front + 0.15], [s * b[0], b[1] - 0.45, front + 0.15], [s * b[0], b[1] + 0.15, front + 0.15], [s * a[0], a[1] + 0.15, front + 0.15], "#a4664a");
      p.quad([s * a[0], a[1] + 0.15, front + 0.15], [s * b[0], b[1] + 0.15, front + 0.15], [s * b[0], b[1] + 0.15, front - 1.6], [s * a[0], a[1] + 0.15, front - 1.6], GREY);
    }
    const f = line([-W, front], [W, front]);
    pane(p, f, W, W - 0.05, 0, 1.6, GREY, 0.1);
    for (let k = 0; k < m.portali; k++) {
      const u = W + (k - 1) * 9, half = k === 1 ? 2 : 1.6, h = k === 1 ? 9 : 7.4;
      pane(p, f, u, half + 0.45, 0, h + 0.45, GREY, 0.18);
      pane(p, f, u, half, 0, h, shade(WOOD, 0.6), 0.28);
    }
    disc(p, f, W, 20.8, 3.4, TRIM, 0.14, fine ? 20 : 8);
    disc(p, f, W, 20.8, 2.6, GREY, 0.2, fine ? 18 : 8);
    disc(p, f, W, 20.8, 1.9, DARK, 0.26, fine ? 14 : 8);
    cross(p, [0, front - 0.6], H - 0.4, H + 2, "#5d584f", fine ? 0.7 : 0, 0.18);
  });

  // --- navata e navatelle -------------------------------------------------------------------------------------------------
  const back = front - 1.6, T0 = -35.5, T1 = -3.5;
  hall(p, [cx - C, cx + C], [T1, back], [0, 24.5, 28], { axis: "z", color: SIDE, tile: ROOF, over: 0.4 });
  for (const s of [-1, 1]) {
    const edge = cx + s * (W - 0.4), in_ = cx + s * C;
    box(p, s < 0 ? [edge, in_] : [in_, edge], [0, 15.5], [T1, back], SIDE, { low: shade(SIDE, 0.75), top: null });
    p.quad([edge + s * 0.4, 15.5, T1], [edge + s * 0.4, 15.5, back], [in_, 18.4, back], [in_, 18.4, T1], ROOF);
    const g = x => (s > 0 ? line([x, back], [x, T1]) : line([x, T1], [x, back]));
    const n = fine ? 8 : 3;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * g(edge).span / n;
      arched(p, g(edge), u, 0.8, 5, 10.5, { seg: fine ? 4 : 2, color: DARK });
      arched(p, g(in_), u, 0.75, 20, 22.5, { seg: fine ? 4 : 2, color: DARK });
    }
  }
  // --- transetto e coro -----------------------------------------------------------------------------------------------------
  const x0 = -22.8, x1 = 36.5;
  for (const [xs, zs, axis] of [[[x0, x1], [-27, -12], "x"], [[cx - C, cx + C], [-Z + 2.5, T1], "z"]]) {
    hall(p, xs, zs, [0, 24.5, 28], { axis, color: SIDE, tile: ROOF, over: 0 });
  }
  box(p, [x0, x1], [0, 15.5], [T0, T1], SIDE, { low: shade(SIDE, 0.75), top: shade(ROOF, 0.92) });
  box(p, [cx - 16.5, cx + 16.5], [0, 15.5], [-Z, T0], SIDE, { low: shade(SIDE, 0.75), top: shade(ROOF, 0.92) });
  for (const s of [-1, 1]) {
    const g = s > 0 ? line([x1, T1], [x1, T0]) : line([x0, T0], [x0, T1]);
    for (let k = 0; k < (fine ? 5 : 2); k++) arched(p, g, (k + 0.5) * g.span / (fine ? 5 : 2), 0.8, 5, 10.5, { seg: fine ? 4 : 2, color: DARK });
    disc(p, g, g.span / 2, 20, 1.8, DARK, 0.1, fine ? 12 : 6);
  }

  // --- la cupola sulla crociera ------------------------------------------------------------------------------------------------
  const dx = 7.4, dz = -19, R = 7.4;
  drum(p, { x: dx, z: dz, n: 8, r0: R, y0: 22, y1: 31, color: SIDE, top: null });
  drum(p, { x: dx, z: dz, n: 8, r0: R + 0.4, y0: 30.4, y1: 31, color: TRIM, top: null });
  if (fine) for (const g of sides(8, R)) disc(p, (u, y, w) => { const [a, b, c] = g(u, y, w); return [a + dx, b, c + dz]; }, g.span / 2, 28.4, 1, DARK, 0.12, 8);
  dome(p, { x: dx, z: dz, y: 31, n: 8, profile: pointed(R * 0.98, 1.3, 4.8, 0.05, fine ? 6 : 2), panel: DOME });
  drum(p, { x: dx, z: dz, n: fine ? 8 : 4, r0: 1.4, y0: 35.6, y1: 38, color: TRIM });
  drum(p, { x: dx, z: dz, n: fine ? 8 : 4, r0: 1.8, r1: 0, y0: 38, y1: m.altezza_cupola_m, color: GREY });

  // --- il campanile ----------------------------------------------------------------------------------------------------------------
  box(p, [-27.6, cx - W + 0.4], [0, 12], [-3.5, 5.6], SIDE, { low: shade(SIDE, 0.72), top: ROOF });   // il corpo del convento che lo lega alla chiesa
  const tx = -32, tz = 1, R2 = 4.6, SHAFT = 59;
  box(p, [tx - R2, tx + R2], [0, SHAFT], [tz - R2, tz + R2], SIDE, { low: shade(SIDE, 0.72), top: null });
  for (const y of [28, 42, SHAFT - 1.2]) box(p, [tx - R2 - 0.4, tx + R2 + 0.4], [y, y + 1.2], [tz - R2 - 0.4, tz + R2 + 0.4], GREY, { low: shade(GREY, 0.7) });
  for (const g of faces([tx - R2, tx + R2], [tz - R2, tz + R2])) {
    arched(p, g, g.span / 2, 2, 46, 52.5, { seg: fine ? 8 : 2, color: GREY, w: 0.12 });
    arched(p, g, g.span / 2, 1.4, 46.5, 52.3, { seg: fine ? 8 : 2, color: DARK, w: 0.24 });
    if (fine) disc(p, g, g.span / 2, 35, 1.3, DARK, 0.12, 10);
  }
  drum(p, { x: tx, z: tz, n: 8, r0: 3.4, y0: SHAFT, y1: 63.5, color: TRIM, top: null });
  dome(p, { x: tx, z: tz, y: 63.5, n: 8, profile: pointed(3.6, 0.5, 3.6, 0, fine ? 4 : 2), panel: GREY });
  cross(p, [tx, tz], 66.8, m.altezza_m, "#8a7440", fine ? 0.6 : 0, 0.22);
}, { turned: true });
