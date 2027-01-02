// palazzo-ducale-mantova: il fronte di mattoni su piazza Sordello col portico ad archi acuti e i merli a coda di rondine, i
// cortili coi giardini e il castello di San Giorgio con le quattro torri e il fossato. Fronte verso +z. Regole di WORKS.
import { GRASS, TILE, WATER, arcade, bow, box, cross, drum, faces, light, line, pane, plate, roof, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("palazzo-ducale-mantova", {
  lunghezza_m: 140, larghezza_m: 116, altezza_m: 44, fronte_m: 116, capitano_m: 68, castello_m: 58, altezza_castello_m: 28, torri_castello: 4,
}, (p, fine, m) => {
  const BRICK = "#b4785a", BRICK2 = "#a96e52", CASTLE = "#c08c62", CREAM = "#e3d5b8", PALE = "#efe6d2", ROOF = TILE, DARK = "#41332a",
    STONE = "#d9cdb6", DECK = "#a98d70";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2;

  // merli a coda di rondine lungo un fronte
  const swallow = (f, y, color, d = 3.2) => {
    const n = Math.round(f.span / (fine ? d : d * 2.4)), step = f.span / n, w = step * 0.32;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      if (!fine) { p.quad(f(u - w, y), f(u + w, y), f(u + w, y + 2.4), f(u - w, y + 2.4), color); continue; }
      p.quad(f(u - w, y), f(u + w, y), f(u + w, y + 1.4), f(u - w, y + 1.4), color);
      for (const s of [-1, 1]) p.tri(f(u + s * w, y + 1.4), f(u, y + 1.4), f(u + s * w, y + 2.5), color);
    }
  };

  // --- il fronte su piazza Sordello: il Palazzo del Capitano merlato e, accanto, la Magna Domus ----------------------
  const front = (x0, x1, h, merli, color) => {
    const f = line([x0, Z], [x1, Z]), D = 16, n = Math.max(3, Math.round(f.span / (fine ? 7.4 : 14)));
    if (fine) {
      arcade(p, f, { n, y0: 0, y1: 9, spring: 4.4, rise: 3.4, open: 0.82, depth: 4.5, seg: 4, color, dark: DARK });
      // la ghiera a conci chiari e scuri degli archi acuti e le colonne di marmo
      for (let k = 0; k < n; k++) {
        const uc = (k + 0.5) * f.span / n, half = f.span / n * 0.41, pts = bow(uc, half, 4.4, 3.4, 8), out = bow(uc, half + 0.7, 4.4, 4.1, 8);
        for (let i = 0; i < 8; i++) p.quad(f(...pts[i], 0.12), f(...pts[i + 1], 0.12), f(...out[i + 1], 0.12), f(...out[i], 0.12), i % 2 ? BRICK2 : PALE);
        pane(p, f, k * f.span / n, 0.45, 0, 4.4, PALE, 0.2);
      }
    } else {
      wall(p, f, { y0: 0, y1: 9, color });
      for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, f.span / n * 0.38, 0, 4.4, { rise: 3.4, seg: 2, color: DARK, w: 0.15 });
    }
    wall(p, f, { y0: 9, y1: h, color, low: shade(color, 0.94) });
    const bays = Math.round(f.span / (fine ? 10 : 17));
    for (let k = 0; k < bays; k++) {
      const u = (k + 0.5) * f.span / bays;
      light(p, f, u, fine ? 1.4 : 1.8, h - 7.6, h - 4.8, { keen: true, rise: 2, seg: fine ? 4 : 2, color: DARK, frame: STONE, edge: 0.45 });
      if (fine) for (const s of [-2.6, 2.6]) arched(p, f, u + s, 0.6, 10.5, 12, { color: DARK, seg: 3 });
    }
    // il resto del corpo dietro il fronte
    for (const g of [line([x1, Z], [x1, Z - D]), line([x1, Z - D], [x0, Z - D]), line([x0, Z - D], [x0, Z])]) wall(p, g, { y0: 0, y1: h, color: shade(color, 0.92) });
    if (merli) {
      plate(p, [[x0, Z - 0.5], [x1, Z - 0.5], [x1, Z - D], [x0, Z - D]], h - 0.6, ROOF);
      swallow(f, h, color, 3.4);
      if (fine) for (const g of [line([x1, Z], [x1, Z - D]), line([x0, Z - D], [x0, Z])]) swallow(g, h, color, 3.4);
    } else roof(p, [x0, x1], [Z - D, Z], [h, h + 4.5], { axis: "x", color: ROOF, wall: color });
  };
  const xc = -X + m.capitano_m;
  front(-X, xc, 21, true, BRICK);
  front(xc, X, 18, false, BRICK2);

  // --- le ali e i cortili coi giardini ------------------------------------------------------------------------------
  const wing = (x0, x1, z0, z1, h, color = CREAM) => {
    box(p, [x0, x1], [0, h], [z0, z1], color, { low: shade(color, 0.74), top: null });
    const along = x1 - x0 > z1 - z0;
    roof(p, [x0, x1], [z0, z1], [h, h + 3.5], { axis: along ? "x" : "z", color: ROOF, wall: color });
    if (!fine) return;
    for (const f of faces([x0, x1], [z0, z1])) {
      const n = Math.round(f.span / 7);
      for (let k = 0; k < n && f.span > 15; k++) {
        arched(p, f, (k + 0.5) * f.span / n, 1.7, 0, 3.6, { seg: 3, color: shade(DARK, 1.5) });
        pane(p, f, (k + 0.5) * f.span / n, 0.8, h - 5, h - 2.6, DARK, 0.1);
      }
    }
  };
  wing(-X, -X + 13, -6, Z - 16, 16);
  wing(-14, -2, -6, Z - 16, 15, PALE);
  wing(X - 13, X, -Z + 44, Z - 16, 15);
  wing(-X, -2, -18, -6, 17, BRICK2);
  wing(-2, X - 13, 6, 18, 13, PALE);
  p.land(() => {
    for (const [x0, x1, z0, z1] of [[-X + 13, -14, -6, Z - 16], [-2, X - 13, 18, Z - 16]]) plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], 0.3, GRASS);
  });

  // la torre di Santa Barbara, col cupolino, che spunta dai tetti
  {
    const x = -34, z = -12, r = 4.2;
    box(p, [x - r, x + r], [0, 32], [z - r, z + r], BRICK, { low: shade(BRICK, 0.74), top: STONE });
    if (fine) for (const f of faces([x - r, x + r], [z - r, z + r])) arched(p, f, r, 1.5, 24, 28, { seg: 4, color: DARK, w: 0.12 });
    drum(p, { x, z, n: 8, r0: 3.6, y0: 32, y1: 38, color: STONE, top: null });
    if (fine) for (let k = 0; k < 8; k += 2) drum(p, { x: x + 3.4 * Math.sin(k * Math.PI / 4), z: z + 3.4 * Math.cos(k * Math.PI / 4), n: 4, r0: 0.9, y0: 32.5, y1: 36.5, color: DARK, top: null });
    drum(p, { x, z, n: 8, r0: 3.8, r1: 1.2, y0: 38, y1: 41.5, color: "#9a9e9c" });
    cross(p, [x, z], 41, m.altezza_m, "#8a7a55", 0.9, 0.3);
  }

  // --- il castello di San Giorgio: il quadrato attorno al cortile, le quattro torri a scarpa e il fossato ------------
  const S = m.castello_m, cx = X - S / 2 - 5, cz = -Z + S / 2 + 5, R = S / 2, T = 14, H = 19, top = m.altezza_castello_m;
  p.land(() => {
    const o = R + 5;
    plate(p, [[cx - o, cz + o], [cx + o, cz + o], [cx + o, cz - o], [cx - o, cz - o]], 0.15, WATER);
  });
  // la corte dentro le quattro ali
  const ring = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const inner = R - 17, outer = R - 3;
  for (let i = 0; i < 4; i++) {
    const [ax, az] = ring[i], [bx, bz] = ring[(i + 1) % 4];
    const f = line([cx + ax * outer, cz + az * outer], [cx + bx * outer, cz + bz * outer]);
    const g = line([cx + bx * inner, cz + bz * inner], [cx + ax * inner, cz + az * inner]);
    wall(p, f, { y0: 0, y1: H, color: CASTLE, low: shade(CASTLE, 0.7) });
    wall(p, g, { y0: 0, y1: H, color: shade(CASTLE, 0.9) });
    // lo sporto sui beccatelli, col camminamento e il tetto
    wall(p, f, { y0: H - 2.5, y1: H + 1.5, w: 0.8, color: CASTLE, low: CASTLE });
    p.quad(f(0, H + 1.5, 0.8), f(f.span, H + 1.5, 0.8), g(0, H + 1.5), g(g.span, H + 1.5), ROOF);
    if (!fine) continue;
    for (let k = 1; k < 12; k++) pane(p, f, k * f.span / 12, 0.8, H - 2.5, H - 1.2, DARK, 0.9);
    for (let k = 0; k < 4; k++) pane(p, f, (k + 0.5) * f.span / 4, 0.9, 12, 15.5, DARK, 0.1);
    // la scarpa al piede
    p.quad(f(0, 0, 2.2), f(f.span, 0, 2.2), f(f.span, 6, 0.05), f(0, 6, 0.05), shade(CASTLE, 0.86));
  }
  for (const [sx, sz] of ring.slice(0, m.torri_castello)) {
    const x = cx + sx * (R - T / 2), z = cz + sz * (R - T / 2), r = T / 2 - 1;
    const xs = [x - r, x + r], zs = [z - r, z + r], wide = [x - r - 1, x + r + 1], deep = [z - r - 1, z + r + 1];
    box(p, xs, [0, top - 6], zs, CASTLE, { low: shade(CASTLE, 0.68), top: null });
    box(p, wide, [top - 6, top - 2.4], deep, CASTLE, { low: shade(CASTLE, 0.82), top: DECK });
    for (const f of faces(wide, deep)) {
      const n = fine ? 4 : 2;
      for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, f.span / n * 0.3, top - 2.4, top, CASTLE, 0);
      if (fine) for (let k = 0; k < 5; k++) pane(p, f, (k + 0.5) * f.span / 5, f.span / 16, top - 6, top - 4.8, DARK, 0.1);
    }
    if (fine) for (const f of faces(xs, zs)) {
      pane(p, f, f.span / 2, 0.9, 14, 17.5, DARK, 0.1);
      p.quad(f(-1.6, 0, 1.6), f(f.span + 1.6, 0, 1.6), f(f.span, 6, 0.05), f(0, 6, 0.05), shade(CASTLE, 0.86));
    }
  }
  // il ponte sul fossato, verso il palazzo
  box(p, [cx - 2.5, cx + 2.5], [0, 2], [cz + R - 3, cz + R + 6], DECK, { low: shade(DECK, 0.7) });
}, { turned: true });
