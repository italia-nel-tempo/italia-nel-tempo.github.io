// basilica-di-san-lorenzo-firenze: la facciata di pietra grezza a salienti, mai rivestita, e dietro la grande cupola di
// coppi della Cappella dei Principi col campanile sottile. Le regole di WORKS (works.js).
import { TILE, box, cross, dome, drum, faces, hall, jitter, line, moved, pane, plate, pointed, shade, sides, wall, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export default work("basilica-di-san-lorenzo-firenze", {
  lunghezza_m: 126, larghezza_m: 75, facciata_m: 31.4, altezza_m: 59, altezza_campanile_m: 54, altezza_facciata_m: 28, portali: 3,
}, (p, fine, m) => {
  const ROUGH = "#c2a073", STONE = "#cdaf7f", GREY = "#a99b86", DARK = "#3c2c22", BRICK = "#ab6a4c", DOME = "#b65a3e", RIB = "#d3896a", TRIM = "#e9e0cd";
  const Z = m.lunghezza_m / 2, W = m.facciata_m / 2, X = m.larghezza_m / 2, H = m.altezza_facciata_m, cx = -0.6;

  // --- la facciata grezza ---------------------------------------------------------------------------------------------
  const right = [[W, 16.5], [12, 18.5], [12, 19.5], [7.8, 21.5], [7.8, H - 3.2], [0, H]];
  const outline = [[-W, 0], [W, 0], ...right, ...right.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
  p.within(moved(cx, 0, 0), () => {
    mass(p, outline, [Z - 4, Z - 0.3], ROUGH, { fade: 9 });
    const top = right.slice().reverse().concat();
    for (let k = 0; k + 1 < top.length; k++) {
      const [a, b] = [top[k], top[k + 1]];
      if (b[0] - a[0] < 0.1) continue;
      rake(p, a, b, 0.5, [Z - 4, Z], GREY, fine);
      rake(p, [-b[0], b[1]], [-a[0], a[1]], 0.5, [Z - 4, Z], GREY, fine);
    }
    const f = line([-W, Z - 0.3], [W, Z - 0.3]);
    // i filari sporgenti della pietra lasciata a vista
    if (fine) for (let k = 1, y = 2; y < H - 3; k++, y = 2 + k * 1.25) {
      const half = y < 16.5 ? W : y < 18.5 ? 12 + (18.5 - y) / 2 * (W - 12) : y < 19.5 ? 12 : y < 21.5 ? 7.8 + (21.5 - y) / 2 * 4.2 : 7.8;
      pane(p, f, W, half - 0.15, y, y + 0.34, shade(ROUGH, k % 2 ? 0.74 : 0.82), 0.05);
      for (let u = W - half + 2 + jitter(k) * 2; u < W + half - 2; u += 3.4 + jitter(k * u) * 2) pane(p, f, u, 0.8, y + 0.4, y + 1.2, shade(ROUGH, 0.9 + jitter(u * k) * 0.24), 0.08);
    }
    // tre portali e il finestrone murato
    for (let k = 0; k < m.portali; k++) {
      const u = W + (k - 1) * 9.4, h = k === 1 ? 8.6 : 7.4, half = k === 1 ? 1.9 : 1.6;
      pane(p, f, u, half + 0.5, 0, h + 0.5, BRICK, 0.14);
      pane(p, f, u, half, 0, h, DARK, 0.24);
    }
    arched(p, f, W, 3.6, 14.4, 20.4, { seg: fine ? 10 : 4, color: BRICK, w: 0.14 });
    arched(p, f, W, 2.8, 14.4, 20.2, { seg: fine ? 10 : 4, color: shade(ROUGH, 0.8), w: 0.24 });
    if (fine) arched(p, f, W, 0.8, H - 4.6, H - 3.4, { seg: 4, color: DARK, w: 0.14 });
  });

  // --- navata e fianchi ------------------------------------------------------------------------------------------------
  hall(p, [cx - 7.8, cx + 7.8], [7, Z - 4], [0, H - 3.4, H - 0.4], { axis: "z", color: STONE, tile: TILE, over: 0.4 });
  for (const s of [-1, 1]) {
    const xs = s < 0 ? [cx - W + 0.4, cx - 7.8] : [cx + 7.8, cx + W - 0.4], mid = cx + s * 12;
    box(p, s < 0 ? [xs[0], mid] : [mid, xs[1]], [0, 15.4], [7, Z - 4], STONE, { low: shade(STONE, 0.72), top: null });
    p.quad([cx + s * (W - 0.2), 15.4, 7], [cx + s * (W - 0.2), 15.4, Z - 4], [mid, 17.2, Z - 4], [mid, 17.2, 7], shade(TILE, 0.94));
    box(p, s < 0 ? [mid, xs[1]] : [xs[0], mid], [0, 18.6], [7, Z - 4], shade(STONE, 0.94), { top: null });
    p.quad([mid, 18.6, 7], [mid, 18.6, Z - 4], [cx + s * 7.8, 21.6, Z - 4], [cx + s * 7.8, 21.6, 7], TILE);
    const f = s > 0 ? line([xs[1], Z - 4], [xs[1], 7]) : line([xs[0], 7], [xs[0], Z - 4]);
    for (let k = 0; k < (fine ? 7 : 3); k++) {
      const n = fine ? 7 : 3, u = (k + 0.5) * f.span / n;
      arched(p, f, u, f.span / n * 0.36, 1.2, 9.4, { seg: fine ? 6 : 2, color: shade(STONE, 0.72) });
    }
    if (!fine) continue;
    wall(p, f, { y0: 14.6, y1: 15.4, w: 0.15, color: GREY });
    const c = s > 0 ? line([cx + 7.8, Z - 4], [cx + 7.8, 7]) : line([cx - 7.8, 7], [cx - 7.8, Z - 4]);
    for (let k = 0; k < 8; k++) arched(p, c, (k + 0.5) * c.span / 8, 0.75, 21.9, 23, { seg: 3, color: DARK });
  }

  // --- transetto, coro e tiburio con la loggia ------------------------------------------------------------------------
  hall(p, [-19.3, 19.3], [-7, 7], [0, 21.5, 25.5], { axis: "x", color: STONE, tile: TILE, over: 0.3 });
  hall(p, [cx - 7, cx + 7], [-21, -7], [0, 21.5, 25], { axis: "z", color: STONE, tile: TILE, over: 0.3 });
  const T = 6.8;
  box(p, [cx - T, cx + T], [21, 33], [-T, T], shade(STONE, 1.02), { top: null });
  for (const f of faces([cx - T, cx + T], [-T, T])) for (let k = 0; k < (fine ? 4 : 2); k++) {
    arched(p, f, (k + 0.5) * f.span / (fine ? 4 : 2), fine ? 1.05 : 2, 28.4, 30.6, { seg: fine ? 5 : 2, color: DARK });
  }
  drum(p, { x: cx, n: 4, r0: (T + 0.9) * Math.SQRT2, r1: 0, y0: 33, y1: 36.5, color: TILE, low: shade(TILE, 0.75) });

  // --- le due sagrestie con le cupolette ------------------------------------------------------------------------------
  for (const [s, dx, dz] of [[1, 28.4, -8.2], [-1, -28.4, -10]]) {
    const xs = s > 0 ? [19.3, X] : [-X, -19.3];
    box(p, xs, [0, 16], [-16, -2], STONE, { low: shade(STONE, 0.72), top: TILE });
    const R = 6.4;
    drum(p, { x: dx, z: dz, n: 8, r0: R + 0.3, y0: 16, y1: 20.5, color: shade(STONE, 1.06), top: null });
    dome(p, { x: dx, z: dz, y: 20.5, n: 8, profile: pointed(R, 0.9, 5.6, 0, fine ? 5 : 2), panel: s > 0 ? "#8f8a80" : DOME });
    drum(p, { x: dx, z: dz, n: fine ? 8 : 4, r0: 1.1, y0: 25.8, y1: 29, color: TRIM });
    drum(p, { x: dx, z: dz, n: fine ? 8 : 4, r0: 1.4, r1: 0, y0: 29, y1: 31, color: GREY });
    if (fine) for (const f of faces(xs, [-16, -2])) for (const u of [f.span * 0.3, f.span * 0.7]) pane(p, f, u, 0.9, 7, 10.5, DARK);
  }

  // --- la Cappella dei Principi ---------------------------------------------------------------------------------------
  const cz = -38, R = 17 / Math.cos(Math.PI / 8), r = R * 0.9, roofY = 43;
  p.within(moved(cx, 0, cz), () => {
    drum(p, { n: 8, r0: R, y0: 0, y1: 30, color: STONE, low: shade(STONE, 0.72), top: TILE });
    drum(p, { n: 8, r0: R * 1.015, y0: 28.6, y1: 30.2, color: GREY, top: null });
    drum(p, { n: 8, r0: r, y0: 30, y1: roofY, color: shade(STONE, 1.04), low: shade(STONE, 0.86), top: null });
    drum(p, { n: 8, r0: r * 1.03, y0: roofY - 1.4, y1: roofY, color: TRIM, low: GREY, top: null });
    for (const f of sides(8, r)) {
      arched(p, f, f.span / 2, 3, 31.8, 37.6, { seg: fine ? 8 : 3, color: TRIM, w: 0.12 });
      arched(p, f, f.span / 2, 2.1, 32.4, 37.4, { seg: fine ? 8 : 3, color: DARK, w: 0.24 });
    }
    for (const f of sides(8, R)) {
      if (!fine) continue;
      pane(p, f, f.span / 2, 2.4, 5, 27, shade(TRIM, 0.94), 0.08);
      for (const y of [9, 19]) pane(p, f, f.span / 2, 1.2, y, y + 4, DARK, 0.2);
    }
    const profile = pointed(r * 0.97, 3.2, 14.6, 0.16, fine ? 8 : 3);
    dome(p, { y: roofY, n: 8, profile, panel: DOME, rib: fine ? RIB : null, width: 0.9, out: 0.35, flat: true });
    drum(p, { n: 8, r0: 3.8, y0: roofY + 14.4, y1: roofY + 15.4, color: TRIM });
    drum(p, { n: 8, r0: 3, y0: roofY + 15.4, y1: m.altezza_m, color: "#c9ccc8" });
  });
  // la scarsella sul fondo
  box(p, [cx - 8, cx + 8], [0, 24], [-Z, cz - 14], STONE, { low: shade(STONE, 0.72), top: TILE });
  plate(p, [[cx - 8.4, cz - 14], [cx + 8.4, cz - 14], [cx + 8.4, -Z], [cx - 8.4, -Z]], 24, TILE);

  // --- il campanile ----------------------------------------------------------------------------------------------------
  const tx = 15.8, tz = -14, R2 = 2.5, shaft = 47;
  box(p, [tx - R2, tx + R2], [0, shaft], [tz - R2, tz + R2], STONE, { low: shade(STONE, 0.74), top: null });
  for (const y of [36, shaft - 0.9]) box(p, [tx - R2 - 0.5, tx + R2 + 0.5], [y, y + 0.9], [tz - R2 - 0.5, tz + R2 + 0.5], TRIM, { low: GREY });
  for (const f of faces([tx - R2, tx + R2], [tz - R2, tz + R2])) arched(p, f, f.span / 2, 1.3, 39, 43, { seg: fine ? 6 : 2, color: DARK, w: 0.12 });
  drum(p, { x: tx, z: tz, n: 8, r0: 2.2, y0: shaft, y1: 49.5, color: STONE, top: null });
  drum(p, { x: tx, z: tz, n: 8, r0: 2.6, r1: 0, y0: 49.5, y1: m.altezza_campanile_m - 1, color: GREY });
  cross(p, [tx, tz], m.altezza_campanile_m - 2.2, m.altezza_campanile_m, "#8a7440", fine ? 0.7 : 0, 0.22);
}, { turned: true });
