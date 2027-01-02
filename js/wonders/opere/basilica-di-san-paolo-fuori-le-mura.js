// basilica-di-san-paolo-fuori-le-mura: il grande cortile col portico di colonne sui quattro lati, le palme, e in fondo la
// facciata alta col mosaico d'oro; il campanile a ripiani sta dietro l'abside. Le regole di WORKS (works.js).
import { TILE, box, columns, cross, drum, faces, hall, light, line, pane, pediment, plate, shade, tiled, work } from "../parts.js";
import { apse } from "../parts-chiese.js";

export default work("basilica-di-san-paolo-fuori-le-mura", {
  lunghezza_m: 218, larghezza_m: 90, lato_quadriportico_m: 70, altezza_m: 50, altezza_facciata_m: 42, finestre_facciata: 3, palme: 2,
  campanili: 1,
}, (p, fine, m) => {
  const STONE = "#e8e0d2", TRIM = "#f7f2e8", BRICK = "#cfae87", GRANITE = "#d9bfae", DARK = "#4b3d33", GOLD = "#e9b93d", LAWN = "#6e9048";
  const Z = m.lunghezza_m / 2, X0 = 7.5, C = m.lato_quadriportico_m / 2;
  const face = 41, z1 = Z - 8, court = [face + 7, z1 - 8];

  // --- il cortile: prato, viale, statua e palme -------------------------------------------------------------------------
  const flatRect = ([a, b], [c, d], y, color) => plate(p, [[a, d], [b, d], [b, c], [a, c]], y, color);
  p.land(() => {
    flatRect([X0 - C, X0 + C], court, 0.4, LAWN);
    flatRect([X0 - 3, X0 + 3], court, 0.55, "#d8cdb8");
  });
  box(p, [X0 - 1.8, X0 + 1.8], [0, 4], [73, 76.6], STONE);
  drum(p, { x: X0, z: 74.8, n: fine ? 6 : 3, r0: 1.7, r1: 0.5, y0: 4, y1: 10, color: TRIM });
  p.land(() => {
    for (let k = 0; k < m.palme; k++) {
      const x = X0 + (k ? 15 : -15), z = 64;
      drum(p, { x, z, n: fine ? 6 : 3, r0: 0.9, r1: 0.6, y0: 0, y1: 19, color: "#7d6248", top: null });
      drum(p, { x, z, n: fine ? 9 : 5, r0: 1, r1: 6.5, y0: 17, y1: 20, color: "#3f6236", top: null });
      drum(p, { x, z, n: fine ? 9 : 5, r0: 6.5, r1: 0, y0: 20, y1: 23.5, color: "#54793f", low: "#466a37" });
    }
  });

  // --- il portico sui fianchi del cortile ----------------------------------------------------------------------------
  for (const s of [-1, 1]) {
    const out = X0 + s * (C + 3), inn = X0 + s * (C - 5), zs = [face + 7, z1 - 8];
    box(p, [Math.min(out, out - s * 1.5), Math.max(out, out - s * 1.5)], [0, 11], zs, shade(STONE, 0.94), { low: shade(STONE, 0.75) });
    const f = s < 0 ? line([inn, zs[1]], [inn, zs[0]]) : line([inn, zs[0]], [inn, zs[1]]);
    columns(p, f, { n: fine ? 12 : 4, last: true, y0: 0, y1: 9.6, r: fine ? 0.65 : 0.9, sides: fine ? 5 : 3, color: TRIM });
    const xs = s < 0 ? [out, inn + 0.8] : [inn - 0.8, out];
    box(p, xs, [9.6, 12], zs, STONE, { low: shade(STONE, 0.65), top: null });
    tiled(p, [inn - s * 0.8, 12, zs[0]], [inn - s * 0.8, 12, zs[1]], [out, 14.5, zs[1]], [out, 14.5, zs[0]], 1, TILE);
  }
  // il lato d'ingresso: arcate alte fra due padiglioni col frontone
  const front = line([X0 - C + 7, Z - 2], [X0 + C - 7, Z - 2]);
  const bays = fine ? 11 : 5;
  for (let k = 0; k < bays; k++) light(p, front, (k + 0.5) * front.span / bays, front.span / bays * 0.38, 0, 11, { color: DARK, seg: fine ? 6 : 2, w: 0.12 });
  box(p, [X0 - C + 7, X0 + C - 7], [0, 17], [z1 - 2, Z - 2], STONE, { low: shade(STONE, 0.78), top: shade(TILE, 0.95) });
  box(p, [X0 - C + 7, X0 + C - 7], [16.2, 18], [z1 - 2.4, Z - 1.4], TRIM, { low: shade(STONE, 0.6) });
  if (fine) columns(p, front, { n: bays, last: true, y0: 0, y1: 11, r: 0.75, sides: 5, w: 0.7, half: true, color: TRIM });
  const inner = line([X0 + C - 7, z1 - 2], [X0 - C + 7, z1 - 2]);
  columns(p, inner, { n: fine ? 11 : 4, last: true, y0: 0, y1: 13, r: fine ? 0.8 : 1, w: 2.6, sides: fine ? 5 : 3, color: GRANITE });
  box(p, [X0 - C + 7, X0 + C - 7], [13, 16.2], [z1 - 5.4, z1 - 2], STONE, { low: shade(STONE, 0.65) });
  for (const s of [-1, 1]) {
    const xs = s < 0 ? [X0 - C - 3, X0 - C + 7] : [X0 + C - 7, X0 + C + 3];
    box(p, xs, [0, 19], [z1 - 8, Z - 0.6], STONE, { low: shade(STONE, 0.78), top: shade(TILE, 0.95) });
    const h = faces(xs, [z1 - 8, Z - 0.6]);
    for (const g of [h.s, h.n, s < 0 ? h.w : h.e]) {
      pane(p, g, g.span / 2, g.span * 0.26, 0, 13, DARK, 0.1);
      if (fine) for (const u of [0.14, 0.38, 0.62, 0.86]) columns(p, g, { u0: g.span * u, u1: g.span * u + 1, n: 1, y0: 0, y1: 13, r: 0.6, w: 0.4, color: TRIM });
    }
    pediment(p, h.s, 0, h.s.span, 19, 3.4, { color: TRIM, edge: 0.7, out: 0.4, back: 6 });
  }

  // --- il nartece e la facciata col mosaico ------------------------------------------------------------------------------
  const H = m.altezza_facciata_m;
  box(p, [X0 - 33, X0 + 33], [0, 19], [face - 2, face], shade(STONE, 0.9), { low: shade(STONE, 0.7) });
  const porch = line([X0 - 31, face + 5.4], [X0 + 31, face + 5.4]);
  columns(p, porch, { n: fine ? 11 : 5, last: true, y0: 0, y1: 16, r: fine ? 1 : 1.3, sides: fine ? 6 : 3, color: GRANITE });
  if (fine) for (let k = 0; k < 5; k++) light(p, line([X0 - 31, face], [X0 + 31, face]), 7 + k * 12, 2.2, 0, 8, { color: DARK, seg: 4, w: 0.1 });
  box(p, [X0 - 33, X0 + 33], [16, 20.5], [face, face + 7], STONE, { low: shade(STONE, 0.65) });
  const W = 17;
  box(p, [X0 - W, X0 + W], [19, 34], [face - 3, face], STONE);
  const g = line([X0 - W, face], [X0 + W, face]);
  pane(p, g, W, W - 0.8, 21, 33, GOLD, 0.12);
  for (let k = 0; k < m.finestre_facciata; k++) light(p, g, W + (k - 1) * 9.4, 1.9, 22, 26.6, { color: DARK, frame: TRIM, edge: 0.5, seg: fine ? 5 : 2, w: 0.2 });
  if (fine) for (const [u, color] of [[-14, "#8c3f45"], [-4.7, "#40694a"], [4.7, "#a0533a"], [14, "#3f5a86"]]) {
    pane(p, g, W + u, 1, 21.6, 26.6, color, 0.25);
    light(p, g, W + u, 0.7, 26.8, 27.2, { color: "#b9795c", w: 0.25 });
  }
  pane(p, g, W, W - 0.8, 28.6, 33, "#5d7f8c", 0.22);
  if (fine) { pane(p, g, W, W - 0.8, 28.6, 30, "#8a8a52", 0.28); for (let k = 0; k < 13; k++) pane(p, g, W - 11 + k * 11 / 6, 0.5, 29.4, 30.5, TRIM, 0.34); }
  box(p, [X0 - W - 0.5, X0 + W + 0.5], [33, 34.6], [face - 3, face + 0.8], TRIM, { low: shade(STONE, 0.6) });
  pediment(p, line([X0 - W, face + 0.4], [X0 + W, face + 0.4]), 0, 2 * W, 34.6, H - 34.6, { color: TRIM, field: GOLD, edge: 1.4, out: 0.6, back: 3.4 });
  if (fine) for (const [u, half, y1, color] of [[0, 1.6, 39.4, "#46618f"], [-4.4, 1.1, 37.4, "#93494a"], [4.4, 1.1, 37.4, "#93494a"]]) {
    pane(p, line([X0 - W, face + 0.4], [X0 + W, face + 0.4]), W + u, half, 35.6, y1, color, 0.1);
  }

  // --- navate, transetto, abside ------------------------------------------------------------------------------------------
  const back = -50;
  hall(p, [X0 - W, X0 + W], [back, face - 3], [0, 31, 38], { axis: "z", color: BRICK, tile: TILE, over: 0.8 });
  for (const s of [-1, 1]) {
    hall(p, s < 0 ? [X0 - 27, X0 - W] : [X0 + W, X0 + 27], [back, face - 2], [0, 19, 21.5], { axis: "z", color: shade(BRICK, 1.04), tile: shade(TILE, 0.93), over: 0.2 });
    hall(p, s < 0 ? [X0 - 35, X0 - 27] : [X0 + 27, X0 + 35], [back, face - 2], [0, 13, 15.5], { axis: "z", color: BRICK, tile: shade(TILE, 0.88), over: 0.2 });
    if (!fine) continue;
    const f = s > 0 ? line([X0 + W, face - 3], [X0 + W, back]) : line([X0 - W, back], [X0 - W, face - 3]);
    for (let k = 0; k < 11; k++) light(p, f, (k + 0.5) * f.span / 11, 1.8, 23, 28, { seg: 3, frame: TRIM, edge: 0.4 });
    const h = s > 0 ? line([X0 + 35, face - 2], [X0 + 35, back]) : line([X0 - 35, back], [X0 - 35, face - 2]);
    for (let k = 0; k < 11; k++) light(p, h, (k + 0.5) * h.span / 11, 1.5, 5, 9, { seg: 3 });
  }
  hall(p, [X0 - 37, X0 + 37], [-83, back], [0, 30, 36.5], { color: BRICK, tile: TILE, over: 0.6 });
  const t = faces([X0 - 37, X0 + 37], [-83, back]);
  for (const f of [t.w, t.e]) for (const u of [-9, 0, 9]) light(p, f, f.span / 2 + u, 2.2, 20, 25, { seg: fine ? 5 : 2, frame: fine ? TRIM : null, edge: 0.5 });
  box(p, [-m.larghezza_m / 2, X0 - 37], [0, 12], [-86, -50], shade(BRICK, 0.96), { low: shade(BRICK, 0.72), top: shade(TILE, 0.9) });
  box(p, [X0 - 37, X0 + 30], [0, 13], [-96, -83], shade(BRICK, 0.96), { low: shade(BRICK, 0.72), top: shade(TILE, 0.9) });
  p.within(([a, b, c]) => [X0 - a, b, -89.5 - c], () => apse(p, { w: 22, d: 13, h: 27, color: BRICK, trim: TRIM, fine }));

  // --- il campanile: tre ripiani quadrati, uno a otto lati, la cella tonda a colonne e la cupoletta -------------------------
  const tz = -Z + 6.5, R = 6.5;
  box(p, [X0 - R, X0 + R], [0, 24], [tz - R, tz + R], STONE, { low: shade(STONE, 0.76) });
  box(p, [X0 - 5, X0 + 5], [24, 33], [tz - 5, tz + 5], STONE);
  for (const [y, r] of fine ? [[15, R], [24, R], [33, 5]] : [[24, R]]) box(p, [X0 - r - 0.5, X0 + r + 0.5], [y - 0.8, y + 0.4], [tz - r - 0.5, tz + r + 0.5], TRIM, { low: shade(STONE, 0.65) });
  for (const [r, lo, hi] of [[R, 17, 20.5], [5, 26, 29.5]]) for (const f of faces([X0 - r, X0 + r], [tz - r, tz + r])) {
    if (fine || lo > 20) light(p, f, f.span / 2, 1.5, lo, hi, { color: DARK, frame: fine ? TRIM : null, edge: 0.5, seg: fine ? 5 : 2 });
  }
  const n = fine ? 8 : 6;
  drum(p, { x: X0, z: tz, n, r0: 4.4, y0: 33.4, y1: 39.6, color: STONE });
  if (fine) drum(p, { x: X0, z: tz, n, r0: 5, y0: 39, y1: 40, color: TRIM });
  drum(p, { x: X0, z: tz, n, r0: 2.4, y0: 40, y1: 44.6, color: DARK, top: null });
  for (let k = 0; k < (fine ? 10 : 0); k++) {
    const a = k / (fine ? 10 : 5) * Math.PI * 2;
    drum(p, { x: X0 + 3.4 * Math.sin(a), z: tz + 3.4 * Math.cos(a), n: 3, r0: 0.55, y0: 40, y1: 44.6, color: TRIM, top: null });
  }
  drum(p, { x: X0, z: tz, n, r0: 4.2, y0: 44.4, y1: 45.4, color: TRIM });
  drum(p, { x: X0, z: tz, n, r0: 3.7, r1: 2.4, y0: 45.4, y1: 47.2, color: "#b9bcbc", top: null });
  drum(p, { x: X0, z: tz, n, r0: 2.4, r1: 0, y0: 47.2, y1: 48.6, color: "#a9adae" });
  cross(p, [X0, tz], 48, m.altezza_m, "#8a7440", fine ? 0.8 : 0, 0.18);
}, { turned: true });
