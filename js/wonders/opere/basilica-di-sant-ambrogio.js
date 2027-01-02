// basilica-di-sant-ambrogio: il quadriportico di mattoni davanti alla facciata a capanna con le due logge ad archi, i due
// campanili di altezza diversa e il tiburio ottagonale. Le regole di WORKS (works.js).
import { TILE, arcade, box, cross, drum, faces, hall, hood, line, moved, pane, ring, shade, sides, wall, work } from "../parts.js";
import { arched, rake } from "../parts-chiese.js";

export default work("basilica-di-sant-ambrogio", {
  lunghezza_m: 123, larghezza_m: 44, altezza_m: 45, altezza_monaci_m: 33, altezza_tiburio_m: 30, altezza_facciata_m: 24, campanili: 2, logge: 2,
}, (p, fine, m) => {
  const BRICK = "#a8604a", BRICK2 = "#b56d52", STONE = "#d8cbb4", DARK = "#33241e", LEAD = "#8fae9e", ROOF = TILE, PAVE = "#b9ac97";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, A = 1, W = 14, F = Z - 46, H = m.altezza_facciata_m, seg = fine ? 6 : 2;

  // --- il quadriportico: muri di fuori, tre lati ad arcate sul cortile e il tetto a una falda verso dentro -------------------
  const out = [A - W, A + W], inn = [A - W + 6, A + W - 6], zi = [F + 5, Z - 5.5];
  p.quad([out[0], 0.15, zi[1]], [out[1], 0.15, zi[1]], [out[1], 0.15, F], [out[0], 0.15, F], PAVE);
  const wing = (a, b, c, d) => {
    // a → b il muro di fuori, c → d le arcate sul cortile
    const o = line(a, b), i = line(c, d), n = Math.max(2, Math.round(i.span / (fine ? 5 : 9)));
    wall(p, o, { y0: 0, y1: 10, color: BRICK, low: shade(BRICK, 0.74) });
    arcade(p, i, { n, y0: 0, y1: 9, spring: 5, rise: 2.8, open: 0.76, seg: fine ? 4 : 2, color: BRICK2, dark: DARK });
    p.quad(o(0, 10), o(o.span, 10), i(i.span, 9), i(0, 9), ROOF);
    if (!fine) return;
    for (let k = 0; k <= n; k++) pane(p, i, k * i.span / n, 0.42, 0, 5.2, STONE, 0.14);
    for (const k of Array.from({ length: Math.round(o.span / 3) }, (_, j) => j)) arched(p, o, (k + 0.5) * o.span / Math.round(o.span / 3), 0.6, 8, 8.5, { seg: 3, color: shade(BRICK, 0.7) });
  };
  wing([out[0], F], [out[0], Z], [inn[0], zi[0]], [inn[0], zi[1]]);
  wing([out[1], Z], [out[1], F], [inn[1], zi[1]], [inn[1], zi[0]]);
  wing([out[0], Z], [out[1], Z], [inn[0], zi[1]], [inn[1], zi[1]]);
  // il fronte verso la piazza: cinque arcate cieche
  const street = line([out[0], Z], [out[1], Z]);
  for (let k = 0; k < 5; k++) {
    arched(p, street, (k + 0.5) * street.span / 5, 2.3, 0, 5.2, { seg, color: STONE, w: 0.1 });
    arched(p, street, (k + 0.5) * street.span / 5, 1.8, 0, 5.2, { seg, color: k === 2 ? DARK : shade(BRICK, 0.62), w: 0.2 });
  }

  // --- la facciata a capanna con le due logge ------------------------------------------------------------------------
  const eave = 17, g = line([out[0], F], [out[1], F]), mid = W;
  box(p, out, [0, eave], [F - 2, F], BRICK, { low: shade(BRICK, 0.76), top: null });
  p.tri(g(0, eave), g(2 * W, eave), g(mid, H), BRICK);
  p.tri(g(0, eave, -2), g(2 * W, eave, -2), g(mid, H, -2), shade(BRICK, 0.8));
  for (const s of [-1, 1]) {
    rake(p, s < 0 ? [out[0], eave] : [A, H], s < 0 ? [A, H] : [out[1], eave], 0.7, [F - 2, F + 0.4], STONE, false);
    p.quad([A + s * W, eave, F - 2], [A + s * W, eave, F + 0.4], [A, H, F + 0.4], [A, H, F - 2], ROOF);
  }
  pane(p, g, mid, W, 9.2, 10.2, STONE, 0.18);
  for (const [k, half, top] of [[-1, 3.1, 6.6], [0, 3.1, 7.2], [1, 3.1, 6.6]]) {
    arched(p, g, mid + k * 8, half + 0.5, 0, top - half, { seg, color: STONE, w: 0.1 });
    arched(p, g, mid + k * 8, half, 0, top - half, { seg, color: DARK, w: 0.2 });
  }
  for (const [k, half, spring] of [[-1, 2.9, 13.4], [0, 3.3, 17], [1, 2.9, 13.4]]) {
    arched(p, g, mid + k * 7.4, half + 0.6, 10.2, spring, { seg, color: STONE, w: 0.1 });
    arched(p, g, mid + k * 7.4, half, 10.2, spring, { seg, color: DARK, w: 0.2 });
    if (fine && !k) arched(p, g, mid, 2.1, 10.2, 14.4, { seg: 6, color: "#3f5675", w: 0.28 });
  }
  cross(p, [A, F], H - 0.3, H + 2, "#8a7a55", 0.9, 0.3);

  // --- le navate, il tiburio e le absidi ------------------------------------------------------------------------------
  const B = -Z + 12;
  box(p, out, [0, 13], [B, F - 2], BRICK2, { low: shade(BRICK2, 0.72), top: null });
  for (const s of [-1, 1]) p.quad([A + s * (W + 0.4), 12.8, B], [A + s * (W + 0.4), 12.8, F - 2], [A + s * 7, 17, F - 2], [A + s * 7, 17, B], ROOF);
  hall(p, [A - 7, A + 7], [B, F - 2], [0, 18, H - 1.5], { axis: "z", color: BRICK, tile: ROOF, over: 0.4 });
  const east = -Z + 38.5, T = m.altezza_tiburio_m;
  box(p, [A - 10, A + 10], [13, 21], [east - 10, east + 10], BRICK, { top: ROOF });
  p.within(moved(A, 0, east), () => {
    drum(p, { n: 8, r0: 9.4, y0: 19, y1: T - 4.5, color: BRICK2, low: shade(BRICK2, 0.8), top: null });
    drum(p, { n: 8, r0: 10, r1: 0, y0: T - 4.5, y1: T, color: LEAD, low: shade(LEAD, 0.8) });
    for (const f of sides(8, 9.4)) for (const [y0, y1] of [[20.2, 21.6], [22.8, 24.2]]) {
      for (const u of fine ? [0.2, 0.5, 0.8] : [0.5]) arched(p, f, f.span * u, fine ? 0.78 : 2.4, y0, y1, { seg: fine ? 3 : 2, color: DARK });
    }
    if (fine) for (const y of [19.7, 22.2, T - 5]) drum(p, { n: 8, r0: 9.65, y0: y, y1: y + 0.4, color: STONE, top: null });
    drum(p, { n: 4, r0: 0.6, y0: T - 1, y1: T + 1, color: STONE });
  });
  // l'abside maggiore col tetto di rame e le due minori
  for (const [x, r, h] of [[A, 8, 13.5], [A - 10.5, 3.4, 9], [A + 10.5, 3.4, 9]]) {
    const z = -Z + r + (x === A ? 0 : 7), f = ring(r);
    p.within(moved(x, 0, z), () => {
      const n = fine ? 10 : 4;
      wall(p, Object.assign((u, y, w) => f(0.25 + u, y, w), { span: 0.5 }), { n, y0: 0, y1: h, color: BRICK2, low: shade(BRICK2, 0.72) });
      hood(p, f, { u0: 0.25, u1: 0.75, n, r, out: 0.4, y: h, tip: h + r * 0.55, color: x === A ? LEAD : ROOF });
      if (fine) for (let k = 0; k < 5; k++) arched(p, f, 0.3 + k * 0.1, 0.022 * 8 / r, h * 0.45, h * 0.72, { rise: 0.9, seg: 3, color: DARK, w: 0.2 });
    });
    const back = B - z;
    if (back > 0) box(p, [x - r, x + r], [0, h], [z, z + back], BRICK2, { top: ROOF });
  }

  // --- i due campanili -------------------------------------------------------------------------------------------------
  const R = 4.4;
  [[-1, m.altezza_m, 3], [1, m.altezza_monaci_m, 2]].slice(0, m.campanili).forEach(([s, h, arches]) => {
    const x = s * (X - R), z = F - (s < 0 ? 8 : 6), xs = [x - R, x + R], zs = [z - R, z + R], top = h - 1.8;
    box(p, xs, [0, top], zs, BRICK, { low: shade(BRICK, 0.72), top: null });
    drum(p, { x, z, n: 4, r0: R * Math.SQRT2, r1: 0, y0: top, y1: h, color: ROOF });
    for (const f of faces(xs, zs)) {
      pane(p, f, f.span / 2, R, top - 1, top, STONE, 0.14);
      for (let k = 0; k < arches; k++) arched(p, f, (k + 0.5 + 0.15) * f.span / (arches + 0.3), 0.85, top - 6, top - 3.4, { seg: fine ? 4 : 2, color: DARK, w: 0.1 });
      if (!fine) continue;
      for (const u of [0.08, 0.5, 0.92]) pane(p, f, f.span * u, 0.32, 0, top - 8, shade(BRICK, 1.18), 0.1);
      for (let y = 9; y < top - 7; y += 7) pane(p, f, f.span / 2, R, y, y + 0.45, STONE, 0.14);
    }
  });
}, { turned: true });
