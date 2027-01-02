// certosa-di-pavia: la facciata di marmo a riquadri e loggette, la chiesa di mattoni con le guglie e il tiburio a più ordini,
// e il chiostro grande con le casette dei monaci e i loro camini. Fronte verso +z, il chiostro a destra. Regole di WORKS.
import { TILE, arcade, box, cross, disc, drum, faces, line, moved, pane, plate, roof, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("certosa-di-pavia", {
  lunghezza_m: 83, larghezza_m: 122, altezza_m: 55, facciata_m: 40, altezza_facciata_m: 30, transetto_m: 60, celle: 24, contrafforti: 4,
}, (p, fine, m) => {
  const MARBLE = "#e4ddcf", PALE = "#f1ecdf", GREY = "#b9b1a4", BRICK = "#ad6049", ROOF = "#9c5b46", DARK = "#3d332c", SPIRE = "#a5503e",
    GRASS = "#6e9048", PLASTER = "#e6d3b0", LEAD = "#8f968f";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, W = m.facciata_m / 2, H = m.altezza_facciata_m;
  const AX = -X + 30.5, F = Z, CZ = -18;

  // guglia: fusto di mattoni, edicola bianca e cono di cotto
  const spire = (x, z, y0, y1, r = 1.4) => {
    drum(p, { x, z, n: 4, r0: r, y0, y1: y1 - 6, color: BRICK, top: null });
    drum(p, { x, z, n: fine ? 8 : 4, r0: r * 0.8, y0: y1 - 6, y1: y1 - 3.5, color: PALE, top: null });
    drum(p, { x, z, n: fine ? 8 : 4, r0: r * 0.95, r1: 0, y0: y1 - 3.5, y1, color: SPIRE });
  };

  // --- la chiesa: navata alta fra le cappelle, transetto, absidi e guglie ------------------------------------------
  const B = -Z + 7;
  box(p, [AX - W + 1, AX + W - 1], [0, 16], [B, F - 3], BRICK, { low: shade(BRICK, 0.72), top: ROOF });
  box(p, [AX - 9, AX + 9], [16, 25], [B, F - 3], BRICK, { top: null });
  roof(p, [AX - 9, AX + 9], [B, F - 3], [25, 29], { axis: "z", color: ROOF, wall: BRICK });
  const T = m.transetto_m / 2;
  box(p, [AX - T + 3, AX + T - 3], [0, 23], [CZ - 8, CZ + 8], BRICK, { low: shade(BRICK, 0.72), top: null });
  roof(p, [AX - T + 3, AX + T - 3], [CZ - 8, CZ + 8], [23, 28], { axis: "x", color: ROOF, wall: BRICK });
  for (const [x, z] of [[AX - T + 3, CZ], [AX + T - 3, CZ], [AX, B]]) drum(p, { x, z, n: 8, r0: z === B ? 7 : 5.2, y0: 0, y1: 18, turn: Math.PI / 8, color: BRICK, top: ROOF });
  if (fine) for (const g of [line([AX - 9, B], [AX - 9, F - 3]), line([AX + 9, F - 3], [AX + 9, B])]) {
    // la loggetta di colonnine sotto la gronda
    arcade(p, g, { n: 22, y0: 21.4, y1: 24, w: 0.15, sill: 21.6, spring: 23, rise: 0.6, open: 0.62, seg: 2, color: PALE, dark: DARK });
  }
  for (const [x, z, h] of [[AX - 9, F - 24, 36], [AX + 9, F - 24, 36], [AX - 9, F - 45, 36], [AX + 9, F - 45, 36],
    [AX - T + 1.4, CZ + 6.6, 35], [AX - T + 1.4, CZ - 6.6, 35], [AX + T - 1.4, CZ + 6.6, 35], [AX + T - 1.4, CZ - 6.6, 35]].slice(0, fine ? 8 : 4)) spire(x, z, 16, h);

  // --- il tiburio: gradoni ottagonali con le gallerie, poi la lanterna e la cupoletta ------------------------------
  let y = 23;
  for (const [r, h] of [[10, 9], [8, 6.5], [5.8, 5.5]]) {
    drum(p, { x: AX, z: CZ, n: 8, r0: r, y0: y, y1: y + h, color: BRICK, top: ROOF });
    p.within(moved(AX, 0, CZ), () => {
      for (const g of sides(8, r)) for (const u of fine ? [0.2, 0.5, 0.8] : []) arched(p, g, g.span * u, g.span * (fine ? 0.1 : 0.3), y + h * 0.4, y + h * 0.7, { seg: fine ? 3 : 2, color: DARK, w: 0.12 });
    });
    if (fine) drum(p, { x: AX, z: CZ, n: 8, r0: r + 0.45, y0: y + h - 1.1, y1: y + h, color: PALE, top: null });
    y += h;
  }
  drum(p, { x: AX, z: CZ, n: 8, r0: 3.2, y0: y, y1: y + 4.5, color: PALE, top: null });
  if (fine) p.within(moved(AX, 0, CZ), () => { for (const g of sides(8, 3.2)) arched(p, g, g.span / 2, 0.6, y + 1, y + 3, { seg: 3, color: DARK }); });
  drum(p, { x: AX, z: CZ, n: 8, r0: 3.5, r1: 0.8, y0: y + 4.5, y1: y + 8, color: LEAD });
  cross(p, [AX, CZ], y + 7.6, m.altezza_m, "#8a7a55", 0.9, 0.3);

  // --- la facciata di marmo: fasce, loggette, finestre, l'occhio, il portale e i quattro contrafforti --------------
  const f = line([AX - W, F], [AX + W, F]);
  const panel = (u0, u1, y1) => box(p, [AX - W + u0, AX - W + u1], [0, y1], [F - 3, F], MARBLE, { low: shade(MARBLE, 0.8), top: GREY });
  panel(0, 7, 21.5);
  panel(7, 2 * W - 7, H);
  panel(2 * W - 7, 2 * W, 21.5);
  const strip = (u0, u1, y0, y1, color, w = 0.1) => p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), color);
  for (const [y0, y1, c] of [[1.6, 2.6, GREY], [9.8, 11, GREY], [16.6, 17.8, GREY]]) strip(0, 2 * W, y0, y1, c);
  strip(7, 2 * W - 7, 25.2, 26, GREY);
  // le due loggette continue
  for (const [y0, u0, u1] of [[11.4, 0, 2 * W], [26.4, 7, 2 * W - 7]]) {
    if (fine) arcade(p, f, { u0, u1, n: Math.round((u1 - u0) / 1.5), y0, y1: y0 + 2.8, w: 0.2, sill: y0 + 0.2, spring: y0 + 1.8, rise: 0.55, open: 0.62, seg: 2, color: PALE, dark: DARK });
    else for (let k = 0; k < 6; k++) pane(p, f, u0 + (k + 0.5) * (u1 - u0) / 6, (u1 - u0) / 16, y0 + 0.2, y0 + 2.2, DARK, 0.15);
  }
  disc(p, f, W, 22, 3, GREY, 0.25, fine ? 16 : 8);
  disc(p, f, W, 22, 2.1, DARK, 0.35, fine ? 16 : 8);
  arched(p, f, W, 2.7, 0, 6, { seg: fine ? 6 : 2, color: PALE, w: 0.4 });
  arched(p, f, W, 1.8, 0, 5.5, { seg: fine ? 6 : 2, color: DARK, w: 0.55 });
  for (const s of [-1, 1]) {
    for (const u of fine ? [8, 15.5] : [12]) arched(p, f, W + s * u, 1.4, 4, 7.4, { seg: fine ? 4 : 2, color: DARK, w: 0.2 });
    for (const dx of fine ? [-1.1, 1.1] : [0]) arched(p, f, W + s * 9.2 + dx, fine ? 0.85 : 1.8, 18.6, 22.4, { seg: fine ? 4 : 2, color: DARK, w: 0.2 });
    if (fine) { disc(p, f, W + s * 9.2, 24.4, 1.2, GREY, 0.2, 10); disc(p, f, W + s * 16.5, 19.6, 1.2, GREY, 0.2, 10); }
    for (const [x, top] of [[AX + s * (W - 0.9), 31], [AX + s * (W - 7), 33]]) spire(x, F - 2.2, 20, top, 1.2);
  }
  [-W + 0.7, -W + 13, W - 13, W - 0.7].slice(0, m.contrafforti).forEach(u => {
    const h = Math.abs(u) > 15 ? 22 : H + 0.5;
    box(p, [AX + u - 0.8, AX + u + 0.8], [0, h], [F - 0.5, F + 0.6], PALE, { low: GREY });
  });
  cross(p, [AX, F - 1.5], H, H + 3, "#8a7a55", 1, 0.25);

  // --- il chiostro grande: il prato, il portico attorno e le casette coi camini su tre lati -------------------------
  const x0 = AX + T - 2, x1 = X, z0 = -Z, z1 = Z - 14, D = 8;
  p.land(() => plate(p, [[x0, z1 - D], [x1 - D, z1 - D], [x1 - D, z0 + D], [x0, z0 + D]], 0.2, GRASS));
  const inner = [line([x0 + 4, z1 - D - 3], [x0 + 4, z0 + D + 3]), line([x0 + 4, z0 + D + 3], [x1 - D - 3, z0 + D + 3]),
    line([x1 - D - 3, z0 + D + 3], [x1 - D - 3, z1 - D - 3]), line([x1 - D - 3, z1 - D - 3], [x0 + 4, z1 - D - 3])];
  for (const g of inner) {
    // il portico di terracotta: arcate sul prato e il tetto a una falda
    if (fine) arcade(p, g, { n: Math.round(g.span / 4), y0: 0, y1: 5.4, spring: 3, rise: 1.6, open: 0.76, seg: 3, color: "#c98562", dark: "#6a4a3a" });
    else wall(p, g, { y0: 0, y1: 5.4, color: "#c98562" });
    p.quad(g(0, 5.4, 0.4), g(g.span, 5.4, 0.4), g(g.span - 3, 7, -3), g(3, 7, -3), TILE);
  }
  // le casette: lungo il fondo, il lato esterno e il davanti, ognuna col tetto e il camino alto
  const rows = [[[x0 + 1, z0 + D / 2], [x1 - D, z0 + D / 2], 7], [[x1 - D / 2, z0], [x1 - D / 2, z1], 10], [[x1 - D, z1 - D / 2], [x0 + 1, z1 - D / 2], 7]];
  let left = m.celle;
  const house = (xs, zs, along) => {
    box(p, xs, [0, 6], zs, PLASTER, { low: shade(PLASTER, 0.78), top: null });
    roof(p, xs, zs, [6, 8.4], { axis: along ? "x" : "z", color: ROOF, wall: PLASTER });
  };
  for (const [[ax, az], [bx, bz], count] of rows) {
    const along = az === bz;
    // nella forma semplice ogni lato è un corpo solo, con un camino ogni due casette
    if (!fine) house(along ? [Math.min(ax, bx), Math.max(ax, bx)] : [ax - D / 2, ax + D / 2], along ? [az - D / 2, az + D / 2] : [az, bz], along);
    for (let k = 0; k < count && left > 0; k++, left--) {
      const t = (k + 0.5) / count, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      const half = Math.abs(along ? bx - ax : bz - az) / count / 2 - 0.45, xs = along ? [x - half, x + half] : [x - D / 2, x + D / 2], zs = along ? [z - D / 2, z + D / 2] : [z - half, z + half];
      if (!fine) {
        if (k % 2 === 0) drum(p, { x, z, n: 3, r0: 1.5, r1: 0, y0: 7, y1: 14.2, color: SPIRE });
        continue;
      }
      house(xs, zs, along);
      drum(p, { x, z, n: 4, r0: 0.75, y0: 6.5, y1: 12.5, color: BRICK, top: null });
      drum(p, { x, z, n: 4, r0: 1.2, r1: 0, y0: 12.5, y1: 14.2, color: SPIRE });
      for (const g of faces(xs, zs)) if (g.span > 2) arched(p, g, g.span / 2, 0.6, 1, 3.2, { rise: 0.01, seg: 1, color: DARK });
    }
  }
  // il muro esterno verso la chiesa
  box(p, [x0, x0 + 1], [0, 6], [z0 + D, z1 - D], BRICK, { top: ROOF });
}, { turned: true });
