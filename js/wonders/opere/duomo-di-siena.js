// duomo-di-siena: le fasce bianche e nere dappertutto, la facciata a tre portali con le tre cuspidi a mosaico e il grande
// occhio, la cupola scura con la lanterna e il campanile a righe. Fronte verso +z, il campanile a destra.
import { TAU, band, box, dome, drum, ghiera, light, line, pane, rose, shade, wall, work } from "../parts.js";

const WHITE = "#e6ded0", BLACK = "#3b3f41", PINK = "#d8a794", PALE = "#f4eee1", GOLD = "#d9a93c", BRONZE = "#4d6253", WOOD = "#80512f",
  LEAD = "#6b7080", ROOF = "#a7a6a0", OCHRE = "#d4ac76", WINDOW = "#37343a", GLASS = "#7fa8bd";

export default work("duomo-di-siena", {
  lunghezza_m: 91, larghezza_m: 54.48, altezza_m: 77, cupola_m: 48, facciata_m: 28, facciata_alta_m: 42, portali: 3, ordini_finestre: 6,
}, (p, fine, m) => {
  const L = m.lunghezza_m / 2, T = m.larghezza_m / 2, W = m.facciata_m / 2, H = m.facciata_alta_m / 42;
  const N = 6.75, EAVE = 21, LEAN = 24.5, CLER = 31, RIDGE = 35.6, TZ0 = -22.4, TZ1 = 6.6, TE = 26, CZ = -3;

  // muro bianco a fasce nere: le fasce sono strisce appena davanti al muro
  const striped = (f, y0, y1, { u0 = 0, u1 = f.span, step = 2.6, w = 0 } = {}) => {
    wall(p, f, { u0, u1, y0, y1, w, color: WHITE, low: shade(WHITE, 0.84) });
    const s = fine ? step : step * 2.6;
    for (let y = y0 + s * 0.55; y + s * 0.4 < y1; y += s) pane(p, f, (u0 + u1) / 2, (u1 - u0) / 2, y, y + s * 0.4, BLACK, w + 0.06);
  };
  const windows = (f, n, sill, spring, half, { u0 = 0, u1 = f.span } = {}) => {
    if (!fine) return;
    for (let k = 0; k < n; k++) light(p, f, u0 + (k + 0.5) * (u1 - u0) / n, half, sill, spring, { keen: true, rise: half * 1.4, frame: PALE, edge: 0.45, seg: 4 });
  };
  const roofs = (a, b, c, d) => p.quad(a, b, c, d, [shade(ROOF, 0.82), shade(ROOF, 0.82), ROOF, ROOF]);

  // --- navate: le due laterali più basse, il vaso centrale col tetto a capanna ---
  const ZF = L - 1.6, ZB = -L;
  for (const s of [-1, 1]) {
    const side = s > 0 ? line([W, ZF], [W, ZB]) : line([-W, ZB], [-W, ZF]);
    striped(side, 0, EAVE);
    windows(side, 7, 6, 14, 1.25);
    if (fine) {
      band(p, side, { y0: EAVE - 0.8, y1: EAVE, out: 0.5, color: PALE });
      for (let k = 1; k < 7; k++) { const u = side.span * k / 7; pane(p, side, u, 0.55, 0, EAVE + 0.4, PALE, 0.3); }
    }
    roofs([s * W, EAVE, ZF], [s * W, EAVE, ZB], [s * N, LEAN, ZB], [s * N, LEAN, ZF]);
    const high = s > 0 ? line([N, ZF], [N, ZB]) : line([-N, ZB], [-N, ZF]);
    striped(high, LEAN - 0.5, CLER);
    windows(high, 9, 26, 28.4, 0.8);
    roofs([s * (N + 0.5), CLER, ZF], [s * (N + 0.5), CLER, ZB], [0, RIDGE, ZB], [0, RIDGE, ZF]);
    // contrafforti rampanti sopra le navate, dalla parte del coro
    if (fine) for (const z of [-27, -33, -39]) p.quad([s * W, EAVE, z], [s * N, 29, z], [s * N, 27.5, z], [s * W, EAVE - 1.2, z], shade(OCHRE, 0.8));
  }

  // --- fondo: il prospetto del battistero, con tre portali, e il timpano a intonaco col rosone ---
  const back = line([W, ZB], [-W, ZB]);
  striped(back, 0, CLER - 3);
  wall(p, back, { u0: W - N - 1, u1: W + N + 1, y0: CLER - 3, y1: CLER + 1, color: OCHRE });
  p.tri([N + 1, CLER + 1, ZB], [-N - 1, CLER + 1, ZB], [0, RIDGE, ZB], OCHRE);
  for (const s of [-1, 1]) p.tri([s * W, CLER - 3, ZB], [s * (N + 1), CLER - 3, ZB], [s * (N + 1), CLER + 1, ZB], WHITE);
  light(p, back, W, 2.6, 31.4, 31.4, { rise: 2.6, seg: fine ? 8 : 3, color: WINDOW, w: 0.15 });
  p.quad(back(W - 2.6, 31.4, 0.15), back(W, 28.8, 0.15), back(W + 2.6, 31.4, 0.15), back(W, 31.4, 0.15), WINDOW);
  if (fine) {
    for (const u of [W - 7.5, W, W + 7.5]) light(p, back, u, 1.7, 0, 5.5, { frame: PALE, edge: 0.8, color: WINDOW, w: 0.12 });
    windows(back, 3, 15, 21, 1.1, { u0: W - 10, u1: W + 10 });
    band(p, back, { y0: 12, y1: 13, out: 0.6, color: PALE });
  }

  // --- transetto ---
  for (const s of [-1, 1]) {
    const end = s > 0 ? line([T, TZ1], [T, TZ0]) : line([-T, TZ0], [-T, TZ1]);
    striped(end, 0, TE);
    const front = s > 0 ? line([W, TZ1], [T, TZ1]) : line([-T, TZ1], [-W, TZ1]);
    const rear = s > 0 ? line([T, TZ0], [W, TZ0]) : line([-W, TZ0], [-T, TZ0]);
    for (const f of [front, rear]) { striped(f, 0, TE); windows(f, 2, 9, 17, 1.2); }
    windows(end, 3, 9, 18, 1.4);
    const mid = (TZ0 + TZ1) / 2;
    for (const z of [TZ0 - 0.4, TZ1 + 0.4]) roofs([s * N, TE, z], [s * (T + 0.4), TE, z], [s * (T + 0.4), 30, mid], [s * N, 30, mid]);
    p.tri([s * T, TE, TZ0], [s * T, TE, TZ1], [s * T, 30, mid], WHITE);
    if (fine) { light(p, end, end.span / 2, 2.2, 0, 6, { frame: PALE, edge: 0.9, color: WOOD }); band(p, end, { y0: TE - 0.8, y1: TE, out: 0.5, color: PALE }); }
  }

  // --- cupola: tamburo a dodici lati a fasce, loggetta, calotta di piombo e lanterna dorata in cima ---
  const R = 11.2, TOP = m.cupola_m;
  const drumSide = k => { const at = j => { const a = (j - 0.5) * TAU / 12; return [R * Math.sin(a), CZ + R * Math.cos(a)]; }; return line(at(k), at(k + 1)); };
  for (let k = 0; k < 12; k++) {
    const f = drumSide(k);
    striped(f, 26, 35, { step: 2.4 });
    wall(p, f, { y0: 35, y1: 38.4, color: PALE });
    if (fine) {
      for (const v of [0.27, 0.73]) light(p, f, f.span * v, 0.8, 35.3, 36.8, { color: WINDOW, w: 0.1, seg: 3 });
      band(p, f, { y0: 38, y1: 38.8, out: 0.45, color: PALE });
      light(p, f, f.span / 2, 0.7, 29, 31.5, { frame: PALE, edge: 0.4, seg: 3 });
    }
  }
  dome(p, { z: CZ, y: 38.6, n: 12, profile: fine ? [[11, 0], [10.5, 2], [8.8, 4], [6, 5.4], [2.2, 6]] : [[11, 0], [8.8, 4], [2.2, 6]], panel: LEAD,
    rib: fine ? "#8a8f9c" : null, width: 0.5, out: 0.25, flat: true });
  drum(p, { z: CZ, n: fine ? 8 : 4, r0: 2, y0: 44.4, y1: 45.4, color: PALE });
  drum(p, { z: CZ, n: fine ? 8 : 4, r0: 1.4, y0: 45.4, y1: 46.4, color: shade(WINDOW, 1.4), top: null });
  drum(p, { z: CZ, n: fine ? 8 : 4, r0: 1.8, r1: 0, y0: 46.4, y1: TOP, color: GOLD });

  // --- campanile: sei ordini di finestre, da una a sei luci, e la cuspide coi quattro pinnacoli ---
  const CX = W + 1.2, CZ1 = 8.4, C = 3.7, SHAFT = 66;
  const sides = [line([CX - C, CZ1 + C], [CX + C, CZ1 + C]), line([CX + C, CZ1 + C], [CX + C, CZ1 - C]), line([CX + C, CZ1 - C], [CX - C, CZ1 - C]),
    line([CX - C, CZ1 - C], [CX - C, CZ1 + C])];
  for (const f of sides) {
    striped(f, 0, SHAFT, { step: 3 });
    for (let k = 0; k < m.ordini_finestre; k++) {
      const y = 22 + k * 7.2;
      if (!fine) { pane(p, f, C, 0.6 + k * 0.4, y + 0.6, y + 3.4, WINDOW, 0.14); continue; }
      const n = k + 1, wide = Math.min(1.5 + k * 0.9, 6), one = wide / n;
      for (let i = 0; i < n; i++) light(p, f, C - wide / 2 + (i + 0.5) * one, one * 0.34, y, y + 2.8, { color: WINDOW, w: 0.14, seg: 2 });
      band(p, f, { y0: y - 0.9, y1: y - 0.4, out: 0.3, color: PALE });
    }
    if (fine) { band(p, f, { y0: SHAFT - 0.8, y1: SHAFT, out: 0.6, color: PALE }); p.tri(f(1.4, SHAFT, 0.1), f(2 * C - 1.4, SHAFT, 0.1), f(C, SHAFT + 3.4, 0.1), PALE); }
  }
  drum(p, { x: CX, z: CZ1, n: 8, r0: C, r1: 0.15, y0: SHAFT, y1: m.altezza_m - 1.2, color: "#5d5a5e" });
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    const x = CX + dx * (C - 0.7), z = CZ1 + dz * (C - 0.7);
    drum(p, { x, z, n: 4, r0: 0.9, y0: SHAFT, y1: SHAFT + 2.6, color: WHITE });
    drum(p, { x, z, n: 4, r0: 0.9, r1: 0, y0: SHAFT + 2.6, y1: SHAFT + 6, color: "#5d5a5e" });
  }
  box(p, [CX - 0.2, CX + 0.2], [m.altezza_m - 2, m.altezza_m], [CZ1 - 0.2, CZ1 + 0.2], GOLD);

  // --- facciata: tre portali fra le cuspidi, la loggia, l'occhio nel quadrato e le tre cuspidi a mosaico ---
  const front = line([-W, ZF + 0.6], [W, ZF + 0.6]), U = W, y = v => v * H;
  const slab = (u0, u1, y0, y1, color, w = 0) => p.quad(front(u0, y0, w), front(u1, y0, w), front(u1, y1, w), front(u0, y1, w), color);
  // corpo: fino alla loggia a tutta larghezza, poi il quadrato dell'occhio, più alto
  for (const w of [0, -2.2]) {
    slab(0, 2 * W, 0, y(21), w ? WHITE : PALE, w);
    slab(U - 5.6, U + 5.6, y(21), y(29), PALE, w);
    p.tri(front(U - 5.6, y(29), w), front(U + 5.6, y(29), w), front(U, y(38.4), w), PALE);
    for (const s of [-1, 1]) p.tri(front(U + s * 5.6, y(21), w), front(U + s * 12, y(21), w), front(U + s * 8.8, y(26), w), PALE);
  }
  for (const s of [-1, 1]) {
    p.quad(front(U + s * W, 0), front(U + s * W, y(21)), front(U + s * W, y(21), -2.2), front(U + s * W, 0, -2.2), WHITE);
    p.quad(front(U + s * 5.6, y(21)), front(U + s * 5.6, y(29)), front(U + s * 5.6, y(29), -2.2), front(U + s * 5.6, y(21), -2.2), WHITE);
    p.quad(front(U + s * 5.6, y(29)), front(U, y(38.4)), front(U, y(38.4), -2.2), front(U + s * 5.6, y(29), -2.2), ROOF);
  }
  // mosaici d'oro nelle tre cuspidi
  p.tri(front(U - 4.2, y(29.8), 0.2), front(U + 4.2, y(29.8), 0.2), front(U, y(36.8), 0.2), GOLD);
  for (const s of [-1, 1]) p.tri(front(U + s * 6.6, y(21.7), 0.2), front(U + s * 11, y(21.7), 0.2), front(U + s * 8.8, y(25), 0.2), GOLD);
  // l'occhio
  if (fine) rose(p, front, U, y(23.6), 3.9, { n: 8, stone: PINK, dark: GLASS, seg: 16, w: 0.2 });
  else slab(U - 3, U + 3, y(20.8), y(26.4), GLASS, 0.2);
  // loggia ad archetti ai lati dell'occhio
  for (const s of [-1, 1]) for (let k = 0; k < (fine ? 5 : 1); k++) {
    const step = fine ? 1.24 : 6.2, u = U + s * (5.8 + (k + 0.5) * step);
    light(p, front, u, step * 0.36, y(17.8), y(19.8), { keen: true, color: WINDOW, w: 0.15, seg: fine ? 2 : 1 });
  }
  // portali: strombo rosa, porta e cuspide sopra
  [-8.2, 0, 8.2].slice(0, m.portali).forEach(z => {
    const u = U + z, half = z ? 2.9 : 3.4, spring = y(8);
    light(p, front, u, half, 0, spring, { color: PINK, w: 0.25, seg: fine ? 6 : 2 });
    if (fine) { ghiera(p, front, u, half, spring, { edge: 0.5, color: PALE, foot: 0, w: 0.35 }); ghiera(p, front, u, half - 0.9, spring, { edge: 0.35, color: WHITE, w: 0.4 }); }
    slab(u - half * 0.52, u + half * 0.52, 0, y(6), z ? WOOD : BRONZE, 0.5);
    p.tri(front(u - half - 0.5, y(11.6), 0.5), front(u + half + 0.5, y(11.6), 0.5), front(u, y(17), 0.5), WHITE);
    if (fine) p.tri(front(u - half * 0.55, y(12.4), 0.6), front(u + half * 0.55, y(12.4), 0.6), front(u, y(15.4), 0.6), PINK);
  });
  if (fine) { band(p, front, { y0: y(17), y1: y(17.7), out: 0.5, color: PINK }); band(p, front, { u0: U - 5.6, u1: U + 5.6, y0: y(28.2), y1: y(29.2), out: 0.6, color: PINK }); }
  // le torrette: due agli spigoli e due ai lati dell'occhio, con le guglie
  const spire = (u, half, top, tip) => {
    const [x, , z] = front(u, 0, -0.6);
    box(p, [x - half, x + half], [0, y(top)], [z - half, z + half + 0.4], WHITE, { low: shade(WHITE, 0.82) });
    const f = line([x - half, z + half + 0.4], [x + half, z + half + 0.4]);
    for (let v = 1.2; v < 9; v += fine ? 2.2 : 4.4) pane(p, f, half, half, y(v), y(v) + (fine ? 0.8 : 1.6), BLACK, 0.06);
    if (fine) for (let v = 13; v < top - 3; v += 6) light(p, f, half, half * 0.4, y(v), y(v + 2.8), { keen: true, color: "#7a6a64", w: 0.1, seg: 2 });
    drum(p, { x, z: z + 0.2, n: fine ? 6 : 4, r0: half * 1.15, r1: 0, y0: y(top), y1: y(tip), color: PALE });
    if (fine) for (const a of [-1, 1]) for (const b of [-1, 1]) drum(p, { x: x + a * half * 0.85, z: z + 0.2 + b * half * 0.85, n: 4, r0: 0.4, r1: 0, y0: y(top - 1), y1: y(top + 2.6), color: PALE });
  };
  for (const s of [-1, 1]) {
    spire(U + s * 12.6, 1.4, 27, 31.5);
    spire(U + s * 6.2, 0.9, 33, 38);
  }
  // l'angelo sulla cuspide di mezzo
  const [ax, , az] = front(U, 0, -1);
  drum(p, { x: ax, z: az, n: fine ? 5 : 3, r0: 0.9, r1: 0, y0: y(38.2), y1: y(42), color: GOLD });
  // i gradini davanti
  box(p, [-W - 0.6, W + 0.6], [0, 0.9], [ZF + 0.6, L], "#9c958b");
}, { turned: true });
