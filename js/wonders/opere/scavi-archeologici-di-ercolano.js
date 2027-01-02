// Scavi di Ercolano: una conca ribassata fra pareti di scavo, le case senza tetto e a due piani sulle strade diritte e i fornici verso l'antica spiaggia.
import { TILE, arcade, box, frame, jitter, line, pane, plate, roof, shade, slope, wall, work } from "../parts.js";

const TUFF = "#b39d7c", PLASTER = "#cbb58d", RED = "#a9604a", EARTH = "#8d7a5e", STREET = "#6f6961", SAND = "#b7ab94", DARK = "#3f3228", GRASS = "#71874a";

// case: [x0, x1, z0, z1, altezza, tetto] nelle posizioni della mappa, girate col mare davanti
const HOUSES = [
  [-50, -38, -70, -48, 7, 0], [-50, -24, -47, -37, 8, 1], [-50, -20, -35, -28, 6, 0], [-29, -8, -70, -50, 9, 1], [-29, -8, -48, -28, 5, 0], [-50, -30, -26, -11, 5, 0],
  [-28, -8, -26, -11, 7, 1], [-50, -28, -9, 6, 4, 0], [-26, -8, -9, 6, 6, 0],
  [-2, 8, -70, -53, 8, 1], [-2, 8, -51, -33, 6, 0], [10, 24, -70, -34, 9, 1], [27, 38, -70, -49, 5, 0], [27, 38, -46, -35, 7, 1], [-2, 16, -32, -23, 7, 1],
  [-2, 16, -21, -13, 5, 0], [-2, 16, -10, 0, 8, 1], [-2, 15, 2, 10, 5, 0], [19, 38, -32, -24, 6, 0], [19, 38, -22, -15, 4, 0], [19, 38, -12, 9, 5, 0],
  [46, 60, -70, -50, 5, 0], [46, 60, -46, -30, 6, 1], [46, 60, -27, -6, 5, 0], [46, 62, -3, 8, 4, 0],
  [-50, -30, 19, 33, 7, 1], [-27, -8, 19, 33, 10, 1], [-50, -30, 35, 55, 6, 0], [-28, -8, 35, 43, 8, 1], [-28, -8, 45, 55, 5, 0],
  [-2, 14, 19, 35, 6, 0], [18, 38, 18, 40, 5, 0], [-2, 22, 37, 52, 7, 1], [26, 40, 42, 52, 4, 0], [-2, 18, 55, 95, 5, 0], [21, 40, 55, 95, 8, 1],
  [46, 62, 14, 34, 5, 0], [46, 62, 38, 70, 9, 1], [46, 62, 73, 95, 6, 0],
];

export default work("scavi-archeologici-di-ercolano", { larghezza_m: 150, profondita_m: 220, altezza_m: 20, pareti_m: 15, fornici: 10, quota_citta_m: 9 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, Y = m.quota_citta_m;
  const z = v => v - 18, shore = z(100);                             // v = coordinata della mappa; shore = fronte dei fornici
  const ground = (x0, x1, a, b, color, y) => plate(p, [[x0, b], [x1, b], [x1, a], [x0, a]], y, color);
  p.land(() => ground(-W, W, shore, D, SAND, 0.3));
  ground(-W, W, -D, D, EARTH, 0);
  // il piano della città e le strade diritte
  box(p, [-W + 9, W - 9], [0, Y], [-D + 9, shore - 7], EARTH, { low: shade(EARTH, 0.7), top: "#a5957a" });
  for (const x of [-55, -5, 43]) ground(x - 2.3, x + 2.3, z(-76), shore - 7, STREET, Y + 0.15);
  for (const v of [-75, 14]) ground(-W + 9, W - 9, z(v) - 2.6, z(v) + 2.6, STREET, Y + 0.25);
  // le case
  HOUSES.forEach(([x0, x1, a, b, h, tiled], k) => {
    const color = [PLASTER, TUFF, PLASTER, shade(RED, 1.05), TUFF][k % 5], top = Y + h * 0.75;
    if (!fine) {
      if (k % 2 && k !== 25) return;
      box(p, [x0, x1], [Y, top], [z(a), z(b)], color, { low: shade(color, 0.7), top: tiled ? TILE : shade(color, 0.78) });
      return;
    }
    if (tiled) {
      box(p, [x0, x1], [Y, top], [z(a), z(b)], color, { low: shade(color, 0.72), top: null });
      roof(p, [x0 - 0.4, x1 + 0.4], [z(a) - 0.4, z(b) + 0.4], [top, top + 2], { axis: x1 - x0 > b - a ? "x" : "z", color: shade(TILE, 0.92 + jitter(k) * 0.18), wall: color });
    } else {
      frame(p, [x0, x1], [z(a), z(b)], [Y, top], 0.9, color, { inner: shade(color, 0.62) });
      box(p, [x0 + 0.9, x1 - 0.9], [Y, Y + h * 0.4], [(z(a) + z(b)) / 2, (z(a) + z(b)) / 2 + 0.7], shade(color, 0.86));
    }
    for (const f of [line([x0, z(b)], [x1, z(b)]), line([x1, z(b)], [x1, z(a)])]) {
      pane(p, f, f.span * 0.4, 1, Y + 0.2, Y + 3, DARK, 0.1);
      if (h > 5.5) pane(p, f, f.span * 0.72, 0.8, top - 2.2, top - 0.8, DARK, 0.1);
    }
  });
  // i fornici sull'antica spiaggia e la terrazza sopra
  const front = line([-W + 9, shore], [W - 9, shore]);
  arcade(p, front, { n: m.fornici, y0: 0.3, y1: Y - 0.6, open: 0.74, spring: 3.4, rise: 4, seg: fine ? 5 : 2, depth: fine ? 6 : 0, color: TUFF, low: shade(TUFF, 0.7) });
  box(p, [-W + 9, W - 9], [Y - 0.6, Y + 0.4], [shore - 7, shore + 0.5], shade(TUFF, 1.05), { low: shade(TUFF, 0.65) });
  if (fine) {
    box(p, [-24, -10], [Y + 0.4, Y + 5.4], [shore - 6, shore - 0.5], PLASTER, { top: "#9a8b74" });
    box(p, [22, 40], [Y + 0.4, Y + 4], [shore - 6.5, shore - 0.5], PLASTER, { top: "#a5957a" });
  }
  // le pareti dello scavo, a scarpata: alte in fondo, più basse verso il mare, col verde in cima
  const P = m.pareti_m, drop = v => P - (P - 9) * (v + D) / (2 * D), T = 10;
  const bank = (f, y0, y1, color) => {
    p.quad(f(0, 0, 0), f(f.span, 0, 0), f(f.span, y1, -3), f(0, y0, -3), [shade(color, 0.62), shade(color, 0.62), color, color]);
    p.quad(f(0, y0, -3), f(f.span, y1, -3), f(f.span, y1, -T), f(0, y0, -T), GRASS);
  };
  const back = line([-W, -D + T], [W, -D + T]), n = fine ? 10 : 3;
  const sides = [back, line([-W + T, D], [-W + T, -D + T]), line([W - T, -D + T], [W - T, D])];
  sides.forEach((f, side) => {
    const high = k => (side === 0 ? P : drop(side === 1 ? D - (2 * D - T) * k / n : -D + T + (2 * D - T) * k / n) - (k && k < n ? jitter(k * 7 + side) * 1.6 : 0));
    for (let k = 0; k < n; k++) {
      const g = line(...[k, k + 1].map(i => { const q = f(f.span * i / n, 0); return [q[0], q[2]]; }));
      bank(g, high(k), high(k + 1), shade(k % 2 ? EARTH : TUFF, 0.86 + jitter(k * 3 + side) * 0.16));
    }
    for (const u of [0, f.span]) {
      const y = high(u ? n : 0);
      p.quad(f(u, 0, 0), f(u, y, -3), f(u, y, -T), f(u, 0, -T), shade(EARTH, 0.8));
    }
  });
  const out = [[-W, D], [-W, -D], [W, -D], [W, D]];                   // il dorso delle pareti
  out.slice(1).forEach((b, k) => {
    const a = out[k], y = [[drop(D), P], [P, P], [P, drop(D)]][k];
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], y[1], b[1]], [a[0], y[0], a[1]], shade(EARTH, 0.72));
  });
  // le case di oggi sopra la parete di fondo
  p.land(() => {
    for (let k = 0; k < (fine ? 11 : 6); k++) {
      const w = fine ? 11 : 20, x = -W + 4 + k * (2 * W - 8 - w) / (fine ? 10 : 5), top = k === 3 ? H : H - 1 - jitter(k * 5) * 2.5;
      const color = ["#e0c58a", "#e6ddcb", "#d59a76", "#cfc2ac"][k % 4];
      box(p, [x, x + w], [P - 0.1, top], [-D + 0.5, -D + 6.5], color, { top: "#a5725c" });
      if (fine) for (const u of [3, 8]) pane(p, line([x, -D + 6.5], [x + w, -D + 6.5]), u, 1, P + 0.8, P + 2.4, DARK, 0.1);
    }
  });
  if (fine) for (let k = 0; k < 20; k++) {
    const u = 16 + k * (back.span - 32) / 19, y = 9 + jitter(k) * 2;
    pane(p, back, u, 1.6, y, y + 2.2, shade(EARTH, 0.5), -2);
  }
}, { turned: true });
