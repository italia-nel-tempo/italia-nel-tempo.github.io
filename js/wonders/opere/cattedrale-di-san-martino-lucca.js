// cattedrale-di-san-martino-lucca: la facciata asimmetrica col portico a tre arcate (la destra più stretta) e i tre ordini
// di loggette, col campanile merlato accostato, bruno in basso e bianco in cima. Fronte verso +z, il campanile a destra.
import { TAU, band, box, columns, drum, ghiera, hall, light, line, merlons, openwork, pane, shade, wall, work } from "../parts.js";

const WHITE = "#e3ddd0", PALE = "#f3eee2", DARK = "#58504a", PINK = "#c79585", BROWN = "#b39068", TILE = "#a8664e", DOOR = "#3d2c20", WINDOW = "#3a342f";

export default work("cattedrale-di-san-martino-lucca", {
  lunghezza_m: 100.3, transetto_m: 47.4, altezza_m: 69, facciata_m: 24.6, arcate_portico: 3, ordini_loggette: 3, ordini_campanile: 5,
}, (p, fine, m) => {
  const L = m.lunghezza_m / 2, T = m.transetto_m / 2 - 0.4;
  const ZF = 45.9, ZP = 36.4, X0 = -14.9, X1 = X0 + m.facciata_m, XE = 16.8, AX = -0.5, TZ0 = -41.4, TZ1 = -16.1;

  // --- corpo: navate laterali basse, vaso centrale alto, coppi ---
  const side = (x, z0, z1, out) => (out > 0 ? line([x, z1], [x, z0]) : line([x, z0], [x, z1]));
  for (const [x, out] of [[X0, -1], [XE, 1]]) {
    const z1 = x === XE ? 35.6 : ZP, f = side(x, TZ1, z1, out);
    wall(p, f, { y0: 0, y1: 17, color: WHITE });
    const inner = AX + out * 6.8;
    p.quad([x, 17, TZ1], [x, 17, z1], [inner, 21, z1], [inner, 21, TZ1], [shade(TILE, 0.82), shade(TILE, 0.82), TILE, TILE]);
    if (!fine) continue;
    band(p, f, { y0: 16.2, y1: 17, out: 0.5, color: PALE });
    for (let k = 0; k < 7; k++) {
      const u = (k + 0.5) * f.span / 7;
      light(p, f, u, 1.5, 3, 10, { frame: "#b9b1a2", edge: 0.4, color: WINDOW, seg: 4 });
      pane(p, f, k * f.span / 7 + 0.5, 0.5, 0, 17.4, PALE, 0.35);
    }
    for (const y of [2.5, 5]) pane(p, f, f.span / 2, f.span / 2, y, y + 0.35, "#a7a49c", 0.05);
    const up = side(inner, TZ1, z1, out);
    for (let k = 0; k < 7; k++) light(p, up, (k + 0.5) * up.span / 7, 0.9, 24.4, 24.4, { color: WINDOW, seg: 6, rise: 0.9 });
  }
  hall(p, [AX - 6.8, AX + 6.8], [TZ0, ZP], [17, 28, 31.5], { axis: "z", color: WHITE, low: shade(WHITE, 0.9), tile: TILE, over: 0.5 });
  // transetto, della stessa altezza del vaso centrale
  hall(p, [-T, T], [TZ0 + 6, TZ1], [0, 28, 31.5], { axis: "x", color: WHITE, low: shade(WHITE, 0.82), tile: TILE, over: 0 });
  if (fine) for (const s of [-1, 1]) {
    const end = s > 0 ? line([T, TZ1], [T, TZ0 + 6]) : line([-T, TZ0 + 6], [-T, TZ1]);
    for (const u of [0.28, 0.72]) { light(p, end, end.span * u, 1.5, 5, 13, { frame: "#b9b1a2", edge: 0.4, color: WINDOW }); light(p, end, end.span * u, 1.3, 22, 22, { color: WINDOW, seg: 8, rise: 1.3 }); }
    band(p, end, { y0: 27.2, y1: 28, out: 0.5, color: PALE });
  }
  // abside semicircolare col tetto a cono
  const n = fine ? 10 : 4, R = 6.8, ZA = TZ0 + 6, deep = L + ZA;
  const apse = k => { const a = -Math.PI / 2 + Math.PI * k / n; return [AX + R * Math.sin(a), ZA - deep * Math.cos(a)]; };
  for (let k = 0; k < n; k++) {
    const a = apse(k), b = apse(k + 1), f = line(b, a);
    wall(p, f, { y0: 0, y1: 19, color: WHITE });
    p.tri([a[0], 19, a[1]], [b[0], 19, b[1]], [AX, 24, ZA], [shade(TILE, 0.82), shade(TILE, 0.82), TILE]);
    if (fine && k % 2) light(p, f, f.span / 2, 0.6, 8, 14, { color: WINDOW });
  }

  // --- portico: tre arcate, la destra più stretta, e dietro i portali ---
  const front = line([X0, ZF], [X1, ZF]), U = AX - X0;
  const back = line([X0, ZP], [X1, ZP]);
  wall(p, back, { y0: 0, y1: 16.5, color: "#b9afa0", low: "#9a9083" });
  for (const [x, half] of [[-8.8, 2.4], [AX, 2.6], [7, 1.7]]) {
    light(p, back, x - X0, half, 0, 6.5, { color: DOOR, frame: PINK, edge: 0.7, seg: fine ? 5 : 2 });
  }
  const bays = [[0, 11.4, 0.74], [11.4, 19.1, 0.82], [19.1, m.facciata_m, 0.68]].slice(0, m.arcate_portico);
  for (const [u0, u1, open] of bays) {
    const half = (u1 - u0) * open / 2, spring = 14.6 - half;
    openwork(p, front, { u0, u1, n: 1, y0: 0, y1: 16.5, open, spring, rise: half, seg: fine ? 10 : 4, thick: 1.6, color: WHITE, back: 0.72 });
    if (fine) ghiera(p, front, (u0 + u1) / 2, half, spring, { edge: 0.6, color: PALE, w: 0.15, seg: 10 });
  }
  if (fine) {
    for (const [u0, u1] of bays) for (const y of [1.5, 4, 6.5]) for (const u of [u0 + 0.6, u1 - 0.6]) pane(p, front, u, 0.55, y, y + 0.4, "#6c6a66", 0.1);
    band(p, front, { y0: 16, y1: 16.9, out: 0.6, color: PALE });
  }
  box(p, [X0, X1], [16.2, 16.6], [ZP, ZF - 1.5], shade(WHITE, 0.8));

  // --- tre ordini di loggette: fondo in ombra, colonnine e archetti ---
  const loggia = (u0, u1, y0, y1, count) => {
    const f = line([X0 + u0, ZF - 0.9], [X0 + u1, ZF - 0.9]), step = f.span / count;
    wall(p, f, { y0, y1, color: DARK, low: DARK });
    box(p, [X0 + u0, X0 + u1], [y0, y1 - 0.01], [ZF - 2.6, ZF - 0.95], shade(WHITE, 0.86));
    const g = line([X0 + u0, ZF], [X0 + u1, ZF]);
    if (!fine) {
      for (let k = 0; k <= 4; k++) pane(p, g, Math.max(0.3, Math.min(g.span - 0.3, k * g.span / 4)), 0.3, y0, y1 - 1.2, PALE, 0);
      wall(p, g, { y0: y1 - 1.6, y1, color: WHITE, low: WHITE });
      return;
    }
    columns(p, g, { n: count, last: true, y0, y1: y1 - 2.1, r: 0.27, w: -0.3, sides: 4, color: PALE });
    openwork(p, g, { n: count, y0: y1 - 2.1, y1, open: 0.8, spring: y1 - 2.1, rise: step * 0.4, seg: 4, thick: 0.6, color: WHITE, top: null });
    band(p, g, { y0: y1 - 0.5, y1: y1 + 0.2, out: 0.35, color: PALE });
    for (let k = 1; k < count; k += 3) light(p, f, k * step + step / 2, 0.45, y0 + 1.4, y1 - 2.6, { color: "#171310", w: 0.1, seg: 2 });
  };
  loggia(0, m.facciata_m, 16.6, 23.4, 14);
  loggia(0, m.facciata_m, 23.6, 29.6, 14);
  loggia(U - 6.3, U + 6.3, 29.8, 35.2, 7);
  // spioventi ai lati dell'ultimo ordine e timpano in cima
  for (const [a, b] of [[0, U - 6.3], [U + 6.3, m.facciata_m]]) {
    const high = a < U - 6 ? b : a, low = a < U - 6 ? a : b;
    p.tri(front(low, 29.6, -0.9), front(high, 29.6, -0.9), front(high, 33.5, -0.9), WHITE);
  }
  const [lx, rx] = [AX - 6.6, AX + 6.6];
  p.tri([lx, 35.4, ZF - 0.4], [rx, 35.4, ZF - 0.4], [AX, 37.6, ZF - 0.4], WHITE);
  for (const x of [lx, rx]) p.quad([x, 35.4, ZF - 0.4], [AX, 37.6, ZF - 0.4], [AX, 37.6, ZF - 9], [x, 35.4, ZF - 9], TILE);
  box(p, [AX - 0.15, AX + 0.15], [37.4, 39.4], [ZF - 0.55, ZF - 0.25], DARK);

  // --- campanile: bruno in basso, bianco in cima, cinque ordini di finestre e i merli ---
  const CX0 = X1, CX1 = X1 + 10.7, CZ0 = 39.4, CZ1 = L, MID = 46, SHAFT = 65;
  const tower = [line([CX0, CZ1], [CX1, CZ1]), line([CX1, CZ1], [CX1, CZ0]), line([CX1, CZ0], [CX0, CZ0]), line([CX0, CZ0], [CX0, CZ1])];
  const sills = [28.5, 35.5, 42.5, 50, 57.5].slice(0, m.ordini_campanile);
  for (const f of tower) {
    wall(p, f, { y0: 0, y1: MID, color: BROWN });
    wall(p, f, { y0: MID, y1: SHAFT, color: WHITE, low: shade(WHITE, 0.94) });
    sills.forEach((y, k) => {
      const count = Math.min(k + 1, 4), one = fine ? Math.min(1.9, 6.4 / count) : 1.6;
      if (!fine) return pane(p, f, f.span / 2, 0.8 + k * 0.45, y, y + 4, WINDOW, 0.1);
      for (let i = 0; i < count; i++) light(p, f, f.span / 2 + (i - (count - 1) / 2) * one, one * 0.38, y, y + 2.9, { frame: PALE, edge: 0.28, color: WINDOW, seg: 3 });
      band(p, f, { y0: y + 4.9, y1: y + 5.5, out: 0.25, color: PALE });
    });
    merlons(p, f, { n: 5, y: SHAFT, h: m.altezza_m - SHAFT, deep: 0.8, color: WHITE, plain: !fine });
  }
  drum(p, { x: (CX0 + CX1) / 2, z: (CZ0 + CZ1) / 2, n: 4, r0: 7, r1: 0, y0: SHAFT, y1: SHAFT + 2, turn: 0, color: TILE });
}, { turned: true });
