// castel-beseno: la lunga fortezza ellittica sul colle, i bastioni tondi, il campo dei tornei vuoto a un capo e i palazzi dall'altro.
import { faces, flat, jitter, line, merlons, meadow, pane, plate, prism, ringAt, round, roof, shade, drum, woodland, work } from "../parts.js";

// Il campo dei tornei sta a destra (il fronte è la vista da sud-est), i palazzi a sinistra. Colle ridotto e muri un poco più alti del vero.
export default work("castel-beseno", {
  lunghezza_m: 250, larghezza_m: 50, bastioni_tondi: 3, altezza_m: 46, ingombro_x_m: 280, ingombro_z_m: 90,
}, (p, fine, m) => {
  const WALL = "#cdc4ad", DARK = "#5c5144", TILE = "#a4705a", ROCK = "#a39a86", DECK = "#b9ac90", X = m.lunghezza_m / 2, Z = m.larghezza_m / 2;
  const HILL = 20, [RX, RZ] = [m.ingombro_x_m / 2, m.ingombro_z_m / 2];

  // il colle: roccia chiara in alto, bosco al piede
  p.land(() => {
    const n = 12, foot = round(RX, RZ, n), mid = round(RX * 0.95, RZ * 0.86, n).map(([x, z], k) => [x * (1 - jitter(k) * 0.08), z * (1 - jitter(k + 9) * 0.14)]), top = round(X + 3, Z + 5, n, 0.8);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, quad = (a, ya, b, yb, c) => p.quad([a[k][0], ya, a[k][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[k][0], yb, b[k][1]], c);
      quad(foot, 0, mid, HILL * 0.6, shade(woodland(foot[k][0], 0, foot[k][1]), 0.85 + jitter(k * 3) * 0.3));
      quad(mid, HILL * 0.6, top, HILL, shade(ROCK, 0.8 + jitter(k * 5) * 0.3));
    }
    plate(p, top, HILL, "#93926a");
    // il campo dei tornei, vuoto
    plate(p, [[44, 15], [70, 20], [104, 14], [112, 0], [104, -14], [70, -20], [44, -18]], HILL + 0.3, meadow(70, 0, 0));
  });

  // un tratto di cinta: le due facce, il cammino e i merli verso fuori
  const curtain = (a, b, h, thick = 2.4) => {
    const out = line(a, b), d = [(b[0] - a[0]) / out.span, (b[1] - a[1]) / out.span], back = line([b[0] + d[1] * thick, b[1] - d[0] * thick], [a[0] + d[1] * thick, a[1] - d[0] * thick]);
    for (const f of [out, back]) p.quad(f(0, HILL), f(f.span, HILL), f(f.span, HILL + h), f(0, HILL + h), [shade(WALL, 0.72), shade(WALL, 0.72), WALL, WALL]);
    p.quad(out(0, HILL + h), out(out.span, HILL + h), out(out.span, HILL + h, -thick), out(0, HILL + h, -thick), DECK);
    if (fine) merlons(p, out, { n: Math.max(1, Math.round(out.span / 7)), y: HILL + h, h: 2, deep: 0.9, color: WALL, plain: true });
  };
  const ringPts = [[-118, 8], [-95, 19], [-62, 20], [-36, 23], [-12, 22], [35, 18], [70, Z - 2], [105, 16], [122, 6], [122, -7], [106, -17], [70, -Z], [20, -20], [-40, -Z], [-90, -18], [-118, -8]];
  ringPts.forEach((a, k) => curtain(a, ringPts[(k + 1) % ringPts.length], k >= 5 && k <= 10 ? 7 : 10));
  curtain([41, 19], [41, -19], 11);                                   // il muro fra il campo e i palazzi

  // i bastioni tondi: tamburo a scarpa, ripiano, merli
  for (const [x, z, r, h] of [[-X + 12, 3, 12, 14], [-24, Z - 11, 11, 15], [X - 11, 0, 11, 11]]) {
    drum(p, { x, z, n: fine ? 20 : 8, r0: r, r1: r * 0.93, y0: HILL, y1: HILL + h, color: WALL, low: shade(WALL, 0.7), top: "#b4a585" });
    if (fine) {
      drum(p, { x, z, n: 20, r0: r * 0.98, y0: HILL + h * 0.62, y1: HILL + h * 0.68, color: shade(WALL, 1.08), top: null });
      merlons(p, ringAt(x, z, r * 0.93), { n: 12, y: HILL + h, h: 2.2, deep: 1, color: WALL, plain: true });
      const f = ringAt(x, z, r * 0.975);
      for (const u of [-0.09, 0.09]) p.quad(f(u - 0.018, HILL + h * 0.72), f(u + 0.018, HILL + h * 0.72), f(u + 0.018, HILL + h * 0.86), f(u - 0.018, HILL + h * 0.86), DARK);
    }
  }

  // i palazzi: alcuni col tetto di coppi, altri scoperchiati coi muri merlati
  const house = (xs, zs, h, roofed, cols) => {
    const y = HILL + h;
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], HILL, y, { color: WALL, low: shade(WALL, 0.74), top: null });
    if (roofed) roof(p, [xs[0] - 1, xs[1] + 1], [zs[0] - 1, zs[1] + 1], [y, y + 5], { hip: 3, color: TILE, wall: WALL });
    else {
      flat(p, xs, zs, y - 3, DARK, 0.6);
      if (fine) for (const f of faces(xs, zs)) merlons(p, f, { n: Math.round(f.span / 5), y, h: 1.8, deep: 0.8, color: WALL, plain: true });
    }
    if (fine) for (const f of [line([xs[0], zs[1]], [xs[1], zs[1]]), line([xs[1], zs[0]], [xs[0], zs[0]])])
      for (let k = 0; k < cols; k++) for (const lo of h > 14 ? [6, 11] : [7]) pane(p, f, f.span * (k + 0.5) / cols, 0.9, HILL + lo, HILL + lo + 2.4, DARK);
  };
  house([-100, -74], [-13, 8], 15, true, 5);
  house([-70, -48], [-18, 2], 18, false, 4);
  house([-46, -16], [-18, -1], 14, true, 6);
  house([-6, 24], [-18, -5], 12, false, 5);
  // la torre più alta, coi merli e la punta
  const tx = [-64, -54], tz = [-8, 2], deck = m.altezza_m - 4;
  prism(p, [[tx[0], tz[1]], [tx[1], tz[1]], [tx[1], tz[0]], [tx[0], tz[0]]], HILL, deck, { color: shade(WALL, 1.04), low: shade(WALL, 0.75) });
  for (const f of faces(tx, tz)) {
    merlons(p, f, { n: 2, y: deck, h: 2, deep: 0.8, color: WALL, plain: !fine });
    if (fine) pane(p, f, f.span / 2, 1.1, deck - 5, deck - 1.8, DARK);
  }
  drum(p, { x: -59, z: -3, n: 4, r0: 5, r1: 0, y0: deck, y1: m.altezza_m, color: TILE, top: null });
}, { turned: true, soil: "#8d8a6c" });
