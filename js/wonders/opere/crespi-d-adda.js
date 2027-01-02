// crespi-d-adda: il villaggio operaio in una parte raccolta: la fabbrica coi capannoni a timpani orlati di rosso e le due alte
// ciminiere, il castello padronale di mattoni con la torre merlata, la chiesa con la cupola verde e le file di casette uguali
// coi giardini. Si guarda da sud, verso +z. I pezzi comuni sono in parts.js.
import { TAU, box, dome, drum, faces, jitter, line, merlons, pane, plate, pointed, roof, shade, sides, slab, tree, wall, work } from "../parts.js";

export default work("crespi-d-adda", {
  larghezza_m: 240, profondita_m: 200, altezza_m: 65, ciminiere: 2, case: 15, torre_castello_m: 40,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const PLASTER = "#d5cdb2", TRIM = "#9a4536", WHITE = "#eeeadc", TILE = "#b0644a", BRICK = "#a8513c", STONE = "#d8c8a6",
    CREAM = "#e8d8ae", COPPER = "#6fae98", STACK = "#9c5a45", DARK = "#3b332c", GRASS = "#6f9147", ROAD = "#8c8a85", HEDGE = "#47692f";
  const flatQuad = (x0, x1, z0, z1, y, c) => p.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], c);

  // il suolo: prato, la strada maestra da sud a nord e le traverse
  p.land(() => {
    flatQuad(-W, W, -D, D, 0.1, GRASS);
    flatQuad(-22, -10, -D, D, 0.25, ROAD);
    flatQuad(-10, W, -20, -13, 0.25, ROAD);
  });

  // --- la fabbrica: capannoni affiancati col timpano sulla strada, orlato di cotto ------------------------------------
  const bays = 7, z0 = -30, step = 18;
  for (let k = 0; k < bays; k++) {
    const a = z0 + k * step, b = a + step, mid = (a + b) / 2, x0 = -W + 6, x1 = -28;
    const f = line([x1, b], [x1, a]);
    wall(p, f, { y0: 0, y1: 9, color: PLASTER });
    p.tri(f(0, 9), f(step, 9), f(step / 2, 15), PLASTER);
    for (const [u, y] of [[0, 9], [step, 9]]) p.quad(f(u, y, 0.4), f(step / 2, 15, 0.4), f(step / 2, 16.4, 0.4), f(u, y + 1.4, 0.4), TRIM);
    if (fine) pane(p, f, 0.5, 0.5, 0, 9.5, TRIM, 0.2);
    for (const u of fine ? [4.5, 9, 13.5] : []) {
      pane(p, f, u, 1.5, 1, 5.4, TRIM, 0.15);
      pane(p, f, u, 0.9, 1.4, 5, DARK, 0.25);
      p.tri(f(u - 1.5, 5.4, 0.15), f(u + 1.5, 5.4, 0.15), f(u, 7.4, 0.15), TRIM);
    }
    if (fine) drum(p, { x: x1 + 0.3, z: mid, n: 8, r0: 0.2, y0: 11, y1: 11.1, color: TRIM });
    if (fine) for (let i = 0; i < 8; i++) {
      const at = (j, r) => f(step / 2 + r * Math.cos(j / 8 * TAU), 11.2 + r * Math.sin(j / 8 * TAU), 0.3);
      p.tri(f(step / 2, 11.2, 0.3), at(i, 1.9), at(i + 1, 1.9), i % 2 ? TRIM : shade(TRIM, 0.8));
    }
    // le due falde che vanno verso il fiume, e il lucernario
    for (const [za, zb] of [[a, mid], [b, mid]]) p.quad([x0, 9, za], [x1, 9, za], [x1, 15, zb], [x0, 15, zb], k % 2 ? TILE : shade(TILE, 1.08));
    p.tri([x0, 9, a], [x0, 9, b], [x0, 15, mid], shade(PLASTER, 0.9));
    if (fine) pane(p, line([x1 - 20, mid + 3.2], [x1 - 60, mid + 3.2]), 20, 20, 12.6, 14.4, "#6d7478", 0);
  }
  wall(p, line([-28, -30], [-W + 6, -30]), { y0: 0, y1: 9, color: PLASTER });
  wall(p, line([-W + 6, z0 + bays * step], [-28, z0 + bays * step]), { y0: 0, y1: 9, color: PLASTER });
  // la palazzina bianca degli uffici, col corpo di mezzo più alto
  const block = (x0, x1, za, zb, h) => {
    box(p, [x0, x1], [0, h], [za, zb], WHITE, { top: null });
    for (const f of faces([x0, x1], [za, zb])) {
      pane(p, f, f.span / 2, f.span / 2, h - 1.4, h, TRIM, 0.15);
      const n = Math.max(2, Math.round(f.span / (fine ? 5 : 14)));
      for (let i = 0; fine && i < n; i++) for (let y = 2; y + 3 < h - 1; y += 5) pane(p, f, (i + 0.5) * f.span / n, 1, y, y + 3, DARK, 0.1);
    }
    roof(p, [x0, x1], [za, zb], [h, h + 3], { axis: x1 - x0 > zb - za ? "x" : "z", hip: 4, color: TILE });
  };
  block(-66, -30, -50, -33, 13);
  block(-54, -40, -52, -31, 19);

  // le due ciminiere di mattoni
  for (const [x, z, h] of [[-92, -40, H], [-70, 46, H - 5]]) {
    drum(p, { x, z, n: fine ? 10 : 5, r0: 3.4, r1: 1.9, y0: 0, y1: h - 2.5, color: STACK, top: null });
    drum(p, { x, z, n: fine ? 10 : 5, r0: 2.5, y0: h - 2.5, y1: h, color: shade(STACK, 0.75), top: DARK });
  }

  // --- il castello padronale ------------------------------------------------------------------------------------------
  const keep = (x0, x1, za, zb, y0, y1, color) => {
    box(p, [x0, x1], [y0, y1], [za, zb], color, { top: "#8d5a48" });
    for (const f of faces([x0, x1], [za, zb])) {
      merlons(p, f, { n: fine ? Math.max(2, Math.round(f.span / 3.4)) : 1, y: y1, h: 2, color, plain: true });
      if (fine) pane(p, f, f.span / 2, f.span / 2, y1 - 1, y1, STONE, 0.15);
      const n = Math.max(1, Math.round(f.span / (fine ? 5 : 12)));
      for (let i = 0; fine && i < n; i++) for (let y = y0 + 2.5; y + 3.5 < y1 - 1; y += 6) {
        pane(p, f, (i + 0.5) * f.span / n, 1.25, y - 0.3, y + 3.3, STONE, 0.1);
        pane(p, f, (i + 0.5) * f.span / n, 0.8, y, y + 3, DARK, 0.2);
      }
    }
  };
  const T = m.torre_castello_m;
  keep(-100, -62, -92, -66, 0, 17, BRICK);
  roof(p, [-95, -67], [-88, -70], [17, 23], { hip: 9, color: TILE });
  keep(-69, -57, -72, -60, 0, 28, shade(BRICK, 1.08));
  keep(-66.5, -59.5, -69.5, -62.5, 28, T - 2 - 5, shade(BRICK, 1.08));
  keep(-65, -61, -68, -64, T - 7, T - 2, BRICK);
  keep(-103, -95, -95, -87, 0, 22, BRICK);

  // --- la chiesa, con la loggia ottagonale, la cupola di rame e la lanterna --------------------------------------------
  const [cx, cz] = [14, -66];
  box(p, [cx - 13, cx + 13], [0, 17], [cz - 13, cz + 13], CREAM, { low: shade(CREAM, 0.76), top: shade(STONE, 0.86) });
  for (const f of faces([cx - 13, cx + 13], [cz - 13, cz + 13]).slice(0, fine ? 4 : 2)) {
    for (const u of fine ? [0.8, 7.5, 18.5, 25.2] : []) pane(p, f, u, 0.7, 0, 15.5, shade(TRIM, 1.35), 0.12);
    pane(p, f, 13, 13, 15.5, 17, STONE, 0.2);
    pane(p, f, 13, 1.7, 0, 5.5, DARK, 0.15);
    if (fine) drum(p, { x: f(13, 11, 0.1)[0], z: f(13, 11, 0.1)[2], n: 8, r0: 0.3, y0: 11, y1: 11.1, color: DARK });
    pane(p, f, 13, 1.5, 9.5, 12.5, DARK, 0.15);
  }
  for (const [u, v] of fine ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : []) drum(p, { x: cx + u * 11.5, z: cz + v * 11.5, n: 4, r0: 1.4, r1: 0, y0: 17, y1: 23, color: STONE });
  drum(p, { x: cx, z: cz, n: 8, r0: 11, y0: 17, y1: 25, color: CREAM, top: STONE });
  for (const g of sides(8, 11)) {
    const f = (u, y, w = 0) => { const [a, b, c] = g(u, y, w); return [a + cx, b, c + cz]; };
    for (const s of fine ? [0.3, 0.7] : []) {
      pane(p, f, g.span * s, g.span * (fine ? 0.13 : 0.26), 19, 23, DARK, 0.1);
    }
  }
  dome(p, { x: cx, z: cz, y: 25, n: 8, profile: pointed(10, 2.4, 9, 0.25, fine ? 5 : 3), panel: COPPER, rib: fine ? STONE : null, width: 0.7, out: 0.4 });
  drum(p, { x: cx, z: cz, n: fine ? 8 : 5, r0: 2.4, y0: 34, y1: 39, color: STONE });
  drum(p, { x: cx, z: cz, n: fine ? 8 : 5, r0: 2.8, r1: 0, y0: 39, y1: 44, color: shade(COPPER, 0.85) });

  // --- le casette uguali coi giardini ----------------------------------------------------------------------------------
  const colors = ["#dfb96f", "#d9a868", "#e2c382"];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) {
    const x = 16 + i * 40, z = 2 + j * 22, c = colors[(i + j) % 3], h = 7.5;
    box(p, [x - 7, x + 7], [0, h], [z - 6, z + 6], c, { low: shade(c, 0.75), top: null });
    roof(p, [x - 8, x + 8], [z - 7, z + 7], [h, h + 4.5], { axis: "x", hip: 6, color: j % 2 ? TILE : shade(TILE, 1.1) });
    const f = faces([x - 7, x + 7], [z - 6, z + 6]);
    for (const g of fine ? f : []) for (const s of [0.22, 0.5, 0.78]) {
      pane(p, g, g.span * s, 0.9, 1.2, 3, DARK, 0.1);
      pane(p, g, g.span * s, 0.9, 4.6, 6.4, DARK, 0.1);
    }
    if (fine) p.land(() => {
      flatQuad(x - 15, x - 9, z - 7, z + 7, 0.3, "#86a352");
      for (const [za, zb] of [[z - 8.6, z - 7.8], [z + 7.8, z + 8.6]]) box(p, [x - 16, x + 12], [0, 1.4], [za, zb], HEDGE);
    });
  }
  // gli alberi del viale e attorno al castello
  p.land(() => {
    for (let k = 0; k < (fine ? 16 : 5); k++) {
      const z = -D + 8 + k * (fine ? 12 : 38);
      tree(p, [-5, 0, Math.min(z, D - 5)], 9, 3.2, shade(HEDGE, 0.9 + 0.3 * jitter(k)), fine ? 6 : 4);
    }
    for (let k = 0; k < (fine ? 14 : 4); k++) {
      const x = -W + 10 + 12 * (k % 7), z = -D + 5 + (k < 7 ? 0 : 55);
      tree(p, [x, 0, z], 11 + 4 * jitter(k + 3), 4.5, shade(HEDGE, 0.85 + 0.35 * jitter(k)), fine ? 6 : 4);
    }
  });
}, { turned: true });
