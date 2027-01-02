// basilica-di-sant-apollinare-nuovo: la navata di mattoni col timpano e la bifora, davanti il portico di marmo bianco ad archi e a
// destra il campanile tondo con le finestre che crescono di piano in piano. Le regole di WORKS (works.js). Fronte verso +z. I pezzi
// comuni sono in parts.js.
import { box, drum, line, moved, pane, roof, shade, sides, wall, work } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("basilica-di-sant-apollinare-nuovo", {
  larghezza_m: 33.6, lunghezza_m: 64.1, altezza_m: 38, campanile_diametro_m: 6.5, archi_portico: 5,
}, (p, fine, m) => {
  const BRICK = "#b07c62", TOWER = "#a3745c", MARBLE = "#efece5", TILE = "#a96e57", DARK = "#33241e", GLASS = "#48556e";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, F = 26.4, W = 7.15, cx = -0.3, eave = 14, apex = 16.8;

  // navata centrale col timpano
  mass(p, [[cx - W, 0], [cx + W, 0], [cx + W, eave], [cx, apex], [cx - W, eave]], [-19.9, F], BRICK);
  for (const s of [-1, 1]) p.quad([cx + s * (W + 0.5), eave - 0.1, -19.9], [cx + s * (W + 0.5), eave - 0.1, F + 0.25], [cx, apex + 0.25, F + 0.25], [cx, apex + 0.25, -19.9],
    [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
  // navate laterali, più basse, a una falda
  for (const [x0, x1, z0] of [[-X, cx - W, -19.9], [cx + W, 15.2, -16.4]]) {
    const out = x0 === -X ? x0 : x1, in_ = x0 === -X ? x1 : x0;
    box(p, [x0, x1], [0, 7.6], [z0, F], shade(BRICK, 0.96), { top: null });
    p.quad([out, 7.6, z0], [out, 7.6, F], [in_, 10.4, F], [in_, 10.4, z0], TILE);
    for (const z of [z0, F]) p.tri([out, 7.6, z], [in_, 7.6, z], [in_, 10.4, z], BRICK);
    if (fine) {
      const f = out < 0 ? line([out, z0], [out, F]) : line([out, F], [out, z0]);
      for (let k = 0; k < 7; k++) arched(p, f, (k + 0.5) * f.span / 7, 0.9, 3.5, 5.6, { color: DARK });
    }
  }
  // finestre alte sui fianchi della navata
  for (const s of [-1, 1]) {
    const x = cx + s * W, f = s < 0 ? line([x, -19.9], [x, F]) : line([x, F], [x, -19.9]), n = fine ? 10 : 5;
    for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, fine ? 0.95 : 1.6, 10.9, 12.5, { seg: fine ? 4 : 2, color: DARK, w: 0.1 });
  }
  // abside poligonale
  const a = [[cx - 5.5, -19.9], [cx - 5.5, -26.5], [cx - 3, -Z], [cx + 3, -Z], [cx + 5.5, -26.5], [cx + 5.5, -19.9]];
  for (let k = 0; k + 1 < a.length; k++) {
    const f = line(a[k + 1], a[k]);
    wall(p, f, { y0: 0, y1: 11, color: BRICK });
    if (fine && k > 0 && k < 4) arched(p, f, f.span / 2, 1, 5, 8.2, { color: DARK });
    p.tri([a[k][0], 11, a[k][1]], [a[k + 1][0], 11, a[k + 1][1]], [cx, 14.5, -19.9], shade(TILE, 0.95));
  }

  // facciata: lesene d'angolo, bifora di marmo e le due finestrelle
  const front = line([cx - W, F], [cx + W, F]);
  for (const u of [0.55, 2 * W - 0.55]) pane(p, front, u, 0.55, 8, eave, shade(BRICK, 0.82), 0.14);
  pane(p, front, W, 2.35, 9.2, 12.9, MARBLE, 0.1);
  for (const s of [-1, 1]) {
    arched(p, front, W + s * 1.05, 0.82, 9.5, 11.6, { seg: fine ? 5 : 2, color: GLASS, w: 0.2 });
    if (fine) arched(p, front, W + s * 0.55, 0.28, 14, 14.7, { color: DARK });
  }

  // portico: cinque archi fra pilastri e colonne di marmo, il muro ombroso dietro e il tetto a una falda
  const P0 = -15, P1 = 12.6, zf = Z, H = 7.3;
  const porch = line([P0, zf], [P1, zf]), span = P1 - P0;
  const bays = [[0, 5.2, 1.5, 3.6], [5.2, 10, 2.1, 3.9], [10, 15, 2.2, 3.9], [15, 20, 2.1, 3.9], [20, span, 2.6, 3.9]];
  pane(p, porch, span / 2, span / 2, 0, H, MARBLE, -0.05);
  for (const [u0, u1, half, spring] of bays) {
    const u = (u0 + u1) / 2;
    arched(p, porch, u, half, 0, spring, { seg: fine ? 6 : 2, color: "#5d4236", w: 0.02 });
    if (fine) arched(p, porch, u, 0.9, 0, 2.6, { color: DARK, w: 0.06 });
  }
  if (fine) for (const u of [10, 15, 20]) drum(p, { x: P0 + u, z: zf - 0.35, n: 6, r0: 0.35, r1: 0.28, y0: 0, y1: 4, color: MARBLE, top: null });
  pane(p, porch, span / 2, span / 2, H - 0.45, H, shade(MARBLE, 0.88), 0.06);
  for (const x of [P0, P1]) wall(p, x === P0 ? line([x, F], [x, zf]) : line([x, zf], [x, F]), { y0: 0, y1: H, color: MARBLE });
  p.quad([P0, H, zf], [P1, H, zf], [P1, 8.9, F], [P0, 8.9, F], TILE);
  for (const x of [P0, P1]) p.tri([x, H, zf], [x, H, F], [x, 8.9, F], MARBLE);

  // campanile tondo: feritoie in basso, poi monofore, bifore e trifore
  const r = m.campanile_diametro_m / 2, n = fine ? 16 : 8, tx = X - r, tz = 28.6, top = m.altezza_m - 1.6;
  drum(p, { x: tx, z: tz, n, r0: r, y0: 0, y1: top, color: TOWER, low: shade(TOWER, 0.82), top: null });
  drum(p, { x: tx, z: tz, n, r0: r + 0.22, y0: top - 0.4, y1: top, color: shade(TOWER, 0.8) });
  drum(p, { x: tx, z: tz, n, r0: r + 0.05, r1: 0, y0: top, y1: m.altezza_m, color: TILE });
  const floors = [[10.5, 1], [14.8, 1], [19, 1], [23.2, 2], [27.2, 2], [31, 3], [34.2, 3]];
  for (const turn of [0, 1, 2, 3]) p.within(moved(tx, 0, tz, turn * Math.PI / 2), () => {
    const f = line([-1.4, r + 0.04], [1.4, r + 0.04]);
    floors.forEach(([y, k], i) => {
      if (!fine && i % 2) return;
      const half = k === 1 ? 0.48 : 0.36;
      for (let j = 0; j < (fine ? k : 1); j++) {
        const u = 1.4 + (j - (fine ? k - 1 : 0) / 2) * 0.82;
        arched(p, f, u, fine ? half : 0.3 + 0.2 * k, y, y + 1.4, { seg: fine ? 3 : 2, color: DARK, w: 0.05 });
        if (fine && j) pane(p, f, u - 0.41, 0.08, y, y + 1.5, MARBLE, 0.12);
      }
    });
  });
}, { turned: true });
