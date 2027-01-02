// duomo-di-pisa: la facciata di marmo chiaro con quattro ordini di loggette sopra le arcate, i fianchi a fasce con le
// arcate cieche e la cupola ellittica con la loggetta gotica. Facciata a ovest (−x), come nel mondo.
import { TAU, band, box, drum, line, pane, shade, wall, work } from "../parts.js";

const MARBLE = "#e4dfd2", PALE = "#f7f2e8", STRIPE = "#9d9e9b", FRAME = "#b4ada0", SHADE = "#716b64", LEAD = "#b9bcbd", DOME = "#c3c5c6",
  WINDOW = "#4b4a4e", BRONZE = "#4d6253", MOSAIC = "#c29a4c", GOLD = "#dcac3c", INLAY = "#8d7f72";

export default work("duomo-di-pisa", {
  lunghezza_m: 99.4, larghezza_m: 71.4, facciata_m: 35.8, altezza_m: 48, ordini_loggette: 4, arcate_facciata: 7,
}, (p, fine, m) => {
  const L = m.lunghezza_m / 2, T = m.larghezza_m / 2, W = m.facciata_m / 2 - 0.5;
  const XF = 0.8 - L;                      // filo del muro di facciata; loggette e cornici sporgono fino a −L
  const XT0 = 3.2, XT1 = 28, XC = 39, XA = 43.7;   // transetto, fine del coro, imbocco dell'abside
  const EAVE = 18.5, LEAN = 22.3, CLER = 28.2, RIDGE = 33.2, NZ = 8.4;
  const sides = a => (fine ? a : Math.max(1, Math.round(a / 4)));

  const quad = (f, u0, u1, y0, y1, color, w) => p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), color);
  // vano ad arco a tutto sesto dipinto
  const arch = (f, u, half, y0, spring, color, w, seg = 3) => {
    const pts = [[u - half, y0]];
    for (let i = 0; i <= seg; i++) pts.push([u - half * Math.cos(Math.PI * i / seg), spring + half * Math.sin(Math.PI * i / seg)]);
    pts.push([u + half, y0]);
    for (let i = 1; i + 1 < pts.length; i++) p.tri(f(...pts[0], w), f(...pts[i], w), f(...pts[i + 1], w), color);
  };
  const lozenge = (f, u, y, r, w) => {
    p.quad(f(u - r, y, w), f(u, y - r, w), f(u + r, y, w), f(u, y + r, w), INLAY);
    p.quad(f(u - r / 2, y, w + 0.04), f(u, y - r / 2, w + 0.04), f(u + r / 2, y, w + 0.04), f(u, y + r / 2, w + 0.04), PALE);
  };
  // loggetta: fondo in ombra ad archetti e colonnine staccate; top(u) = quota sotto la cornice
  const gallery = (f, u0, u1, n, y0, top, w, color = PALE) => {
    const step = (u1 - u0) / n;
    for (let k = 0; k < n; k++) {
      const u = u0 + (k + 0.5) * step, half = step * 0.37, y1 = Math.min(top(u - half), top(u + half));
      if (y1 - y0 < 1) continue;
      arch(f, u, half, y0 + 0.25, Math.max(y0 + 0.5, y1 - half - 0.35), SHADE, w + 0.05);
    }
    for (let k = 0; k <= n; k++) {
      const u = u0 + k * step, y1 = top(u) - 0.55;
      if (y1 - y0 < 0.8) continue;
      quad(f, u - 0.17, u + 0.17, y0, y1, color, w + 0.55);
      if (fine) quad(f, u - 0.3, u + 0.3, y1, y1 + 0.3, color, w + 0.55);
    }
  };
  // primo ordine di ogni fianco: fasce scure, lesene, arcate cieche, losanghe e finestre
  const blind = (f, n, { u0 = 0, u1 = f.span, door = -1, w = 0 } = {}) => {
    const step = (u1 - u0) / n;
    if (fine) {
      for (const y of [2.3, 4.6, 6.9]) quad(f, u0, u1, y, y + 0.3, STRIPE, w + 0.04);
      for (let k = 0; k < n; k++) {
        const u = u0 + (k + 0.5) * step, half = step * 0.43;
        arch(f, u, half, 8.2, 8.6, FRAME, w + 0.08);
        arch(f, u, half - 0.3, 7.9, 8.6, MARBLE, w + 0.12);
        if (k === door) { quad(f, u - 1.1, u + 1.1, 0, 4.6, BRONZE, w + 0.2); arch(f, u, 1.2, 4.9, 4.9, MOSAIC, w + 0.2); }
        else if (k % 2) quad(f, u - 0.45, u + 0.45, 5.4, 8.1, WINDOW, w + 0.16);
        lozenge(f, u, 9, Math.min(0.9, half * 0.45), w + 0.18);
      }
      for (let k = 0; k <= n; k++) {
        const u = Math.max(u0 + 0.25, Math.min(u1 - 0.25, u0 + k * step));
        quad(f, u - 0.25, u + 0.25, 0, 8.6, PALE, w + 0.25);
      }
    } else for (let k = 0; k < n; k += 2) arch(f, u0 + (k + 0.5) * step, step * 0.3, 1, 8.6, FRAME, w + 0.1, 2);
  };
  // secondo ordine: lesene sotto l'architrave e finestrelle
  const attic = (f, n, { u0 = 0, u1 = f.span, w = 0 } = {}) => {
    const step = (u1 - u0) / n;
    if (!fine) return quad(f, u0, u1, 13.5, 15.5, FRAME, w + 0.05);
    quad(f, u0, u1, 14.4, 14.7, STRIPE, w + 0.04);
    for (let k = 0; k <= n; k++) {
      const u = Math.max(u0 + 0.2, Math.min(u1 - 0.2, u0 + k * step));
      quad(f, u - 0.2, u + 0.2, 12.4, EAVE - 0.6, PALE, w + 0.2);
      if (k < n && k % 2 === 0) quad(f, u + step / 2 - 0.35, u + step / 2 + 0.35, 13.8, 16.8, WINDOW, w + 0.1);
    }
  };
  const cornice = (f, y, out = 0.45, u0 = 0, u1 = f.span) => band(p, f, { u0, u1, y0: y - 0.55, y1: y, out, color: PALE });
  const flank = (f, n, opts) => {
    wall(p, f, { y0: 0, y1: EAVE, color: MARBLE, low: shade(MARBLE, 0.78) });
    blind(f, n, opts);
    attic(f, n, opts);
    if (fine) { cornice(f, 11.8); cornice(f, EAVE, 0.55); }
  };
  // falda fra due linee parallele
  const slope = (a, b, c, d, color = LEAD) => p.quad(a, b, c, d, [shade(color, 0.86), shade(color, 0.86), color, color]);
  // cleristorio: parete con archetti ciechi e finestre
  const upper = (f, y0, y1, n) => {
    wall(p, f, { y0, y1, color: MARBLE, low: shade(MARBLE, 0.9) });
    if (!fine) return;
    cornice(f, y1, 0.4);
    const step = f.span / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      arch(f, u, step * 0.4, y1 - 3.4, y1 - 2.3, FRAME, 0.05);
      arch(f, u, step * 0.4 - 0.22, y1 - 3.6, y1 - 2.3, MARBLE, 0.09);
      if (k % 2) arch(f, u, 0.4, y0 + 1, y1 - 2.4, WINDOW, 0.14, 2); else lozenge(f, u, y1 - 2.6, 0.55, 0.14);
    }
  };

  // --- corpo longitudinale e coro: cinque navate, tetti a una falda e a capanna ---
  const Z = W - 0.1, DX = 14.7, DZ = -0.4;   // DX, DZ = il centro della cupola
  for (const [x0, x1, n] of [[XF + 0.4, XT0, 14], [XT1, XC, 3]]) {
    for (const s of [-1, 1]) {
      const f = s > 0 ? line([x0, Z], [x1, Z]) : line([x1, -Z], [x0, -Z]);
      flank(f, n, { door: n > 3 ? -1 : 1 });
      slope([x0, EAVE, s * (Z + 0.5)], [x1, EAVE, s * (Z + 0.5)], [x1, LEAN, s * NZ], [x0, LEAN, s * NZ]);
      // il vaso centrale arriva fin dentro il tiburio
      const [a, b] = n > 3 ? [x0, DX] : [DX, x1];
      upper(s > 0 ? line([a, NZ], [b, NZ]) : line([b, -NZ], [a, -NZ]), LEAN, CLER, n > 3 ? n + 3 : n + 2);
      slope([a, CLER, s * (NZ + 0.4)], [b, CLER, s * (NZ + 0.4)], [b, RIDGE, 0], [a, RIDGE, 0]);
    }
  }
  // testata del coro verso levante: mezze falde delle navatelle e timpano
  const east = line([XC, Z], [XC, -Z]);
  wall(p, east, { y0: 0, y1: EAVE, color: MARBLE, low: shade(MARBLE, 0.78) });
  if (fine) for (const [a, b] of [[0, Z - NZ], [Z + NZ, 2 * Z]]) { blind(east, 2, { u0: a, u1: b }); attic(east, 3, { u0: a, u1: b }); cornice(east, EAVE, 0.45, a, b); }
  for (const s of [-1, 1]) p.quad([XC, EAVE, s * Z], [XC, EAVE, s * NZ], [XC, LEAN, s * NZ], [XC, EAVE + 0.01, s * Z], MARBLE);
  p.quad([XC, EAVE, NZ], [XC, EAVE, -NZ], [XC, CLER, -NZ], [XC, CLER, NZ], MARBLE);
  p.tri([XC, CLER, NZ], [XC, CLER, -NZ], [XC, RIDGE, 0], MARBLE);
  if (fine) for (let k = 0; k < 5; k++) {
    const f = line([XC, NZ], [XC, -NZ]), u = (k + 0.5) * f.span / 5;
    arch(f, u, 1.35, CLER - 3.4, CLER - 2, FRAME, 0.05); arch(f, u, 1.1, CLER - 3.6, CLER - 2, MARBLE, 0.09);
    if (k % 2 === 0) arch(f, u, 0.45, 26, CLER - 2, WINDOW, 0.14, 2);
  }

  // --- transetto: tre navate, testate a timpano e absidiole a nord e a sud ---
  const ZT = 32.3, XM0 = 9.2, XM1 = 20.8, TEAVE = 25.5, TRIDGE = 28.5, CX = (XM0 + XM1) / 2;
  for (const s of [-1, 1]) {
    // pareti di ponente e di levante del braccio
    const west = s > 0 ? line([XT0, Z], [XT0, ZT]) : line([XT0, -ZT], [XT0, -Z]), back = s > 0 ? line([XT1, ZT], [XT1, Z]) : line([XT1, -Z], [XT1, -ZT]);
    flank(west, 4, { door: -1 });
    flank(back, 4, { door: 1 });
    // testata
    const end = s > 0 ? line([XT0, ZT], [XT1, ZT]) : line([XT1, -ZT], [XT0, -ZT]);
    flank(end, 6);
    for (const [x, xm] of [[XT0, XM0], [XT1, XM1]]) {
      slope([x, EAVE, 0 + s * 7], [x, EAVE, s * ZT], [xm, LEAN, s * ZT], [xm, LEAN, s * 7]);
      p.tri([x, EAVE, s * ZT], [xm, EAVE, s * ZT], [xm, LEAN, s * ZT], MARBLE);
    }
    upper(s > 0 ? line([XM0, 7], [XM0, ZT]) : line([XM0, -ZT], [XM0, -7]), EAVE, TEAVE, 7);
    upper(s > 0 ? line([XM1, ZT], [XM1, 7]) : line([XM1, -7], [XM1, -ZT]), EAVE, TEAVE, 7);
    upper(s > 0 ? line([XM0, ZT], [XM1, ZT]) : line([XM1, -ZT], [XM0, -ZT]), EAVE, TEAVE, 3);
    slope([XM0 - 0.4, TEAVE, s * 7], [XM0 - 0.4, TEAVE, s * ZT], [CX, TRIDGE, s * ZT], [CX, TRIDGE, s * 7]);
    slope([XM1 + 0.4, TEAVE, s * 7], [XM1 + 0.4, TEAVE, s * ZT], [CX, TRIDGE, s * ZT], [CX, TRIDGE, s * 7]);
    p.tri([XM0, TEAVE, s * ZT], [XM1, TEAVE, s * ZT], [CX, TRIDGE, s * ZT], MARBLE);
    // absidiola della testata
    const n = sides(9), at = k => { const a = -Math.PI / 2 + Math.PI * k / n; return [CX + 6.3 * Math.sin(a) * s, s * (ZT + (T - ZT) * Math.cos(a))]; };
    for (let k = 0; k < n; k++) {
      const [a, b] = [at(k), at(k + 1)], f = line(a, b);
      wall(p, f, { y0: 0, y1: EAVE, color: MARBLE, low: shade(MARBLE, 0.78) });
      p.tri([a[0], EAVE, a[1]], [b[0], EAVE, b[1]], [CX, LEAN, s * ZT], [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD]);
      if (!fine) continue;
      arch(f, f.span / 2, f.span * 0.4, 0.5, 8.6, FRAME, 0.05); arch(f, f.span / 2, f.span * 0.4 - 0.2, 0.3, 8.6, MARBLE, 0.09);
      if (k % 2) arch(f, f.span / 2, 0.4, 4, 7, WINDOW, 0.12, 2);
      quad(f, f.span * 0.3, f.span * 0.7, 13.5, 16.5, k % 2 ? WINDOW : FRAME, 0.1);
      cornice(f, 11.8, 0.25); cornice(f, EAVE, 0.3);
    }
  }

  // --- abside maggiore: arcate cieche, due ordini di loggette e il tetto a cono ---
  const na = sides(11), R = 8.4, RX = L - XA - 0.6;
  const round = k => { const a = Math.PI * k / na; return [XA + RX * Math.sin(a), R * Math.cos(a)]; };
  for (const s of [-1, 1]) wall(p, s > 0 ? line([XC, R], [XA, R]) : line([XA, -R], [XC, -R]), { y0: 0, y1: 23.5, color: MARBLE });
  for (let k = 0; k < na; k++) {
    const [a, b] = [round(k), round(k + 1)], f = line(a, b);
    wall(p, f, { y0: 0, y1: 23.5, color: MARBLE, low: shade(MARBLE, 0.8) });
    p.tri([a[0], 23.5, a[1]], [b[0], 23.5, b[1]], [XC, 28, 0], [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD]);
    if (!fine) { quad(f, 0, f.span, 13, 17, SHADE, 0.08); continue; }
    arch(f, f.span / 2, f.span * 0.4, 0.3, 9, FRAME, 0.05); arch(f, f.span / 2, f.span * 0.4 - 0.2, 0.2, 9, MARBLE, 0.09);
    quad(f, 0, 0.4, 0, 9, PALE, 0.25);
    gallery(f, 0, f.span, 2, 12, () => 17.8, 0);
    gallery(f, 0, f.span, 2, 18.4, () => 22.9, 0);
    for (const y of [11.8, 18.3, 23.5]) cornice(f, y, 0.55);
  }
  for (const s of [-1, 1]) p.tri([XC, 23.5, s * R], [XA, 23.5, s * R], [XC, 28, 0], LEAD);

  // --- facciata: sette arcate, tre portali, quattro ordini di loggette ---
  const front = line([XF, -W], [XF, W]), c = W, IN = 7.6;    // u = c è la mezzeria
  const profile = [[-W, 17.4], [-IN, 22.6], [-IN, 28.7], [0, 34.4], [IN, 28.7], [IN, 22.6], [W, 17.4]];
  for (let i = 0; i + 1 < profile.length; i++) {
    const [[a, ya], [b, yb]] = [profile[i], profile[i + 1]];
    if (a === b) {                                         // le spalle del corpo alto
      p.quad(front(c + a, ya), front(c + a, yb), front(c + a, yb, -1.6), front(c + a, ya, -1.6), shade(MARBLE, 0.9));
      continue;
    }
    for (const w of [0, -1.6]) p.quad(front(c + a, 0, w), front(c + b, 0, w), front(c + b, yb, w), front(c + a, ya, w), [shade(MARBLE, 0.82), shade(MARBLE, 0.82), MARBLE, MARBLE]);
    p.quad(front(c + a, ya, 0.8), front(c + b, yb, 0.8), front(c + b, yb, -1.6), front(c + a, ya, -1.6), LEAD);
    p.quad(front(c + a, ya - 0.6, 0.8), front(c + b, yb - 0.6, 0.8), front(c + b, yb, 0.8), front(c + a, ya, 0.8), PALE);
  }
  for (const s of [-1, 1]) p.quad(front(c + s * W, 0), front(c + s * W, 17.4), front(c + s * W, 17.4, -1.6), front(c + s * W, 0, -1.6), MARBLE);
  cornice(front, 11.8, 0.8);
  cornice(front, 17.4, 0.8);
  cornice(front, 22.8, 0.8, c - IN - 0.3, c + IN + 0.3);
  cornice(front, 28.9, 0.8, c - IN - 0.3, c + IN + 0.3);
  const slant = u => 17 + Math.min(1, (W - Math.abs(u - c)) / (W - IN)) * 5.3;
  if (fine) {
    gallery(front, 0.5, 2 * W - 0.5, 19, 11.8, () => 16.85, 0);
    gallery(front, 1.2, 2 * W - 1.2, 17, 17.4, slant, 0);
    gallery(front, c - IN + 0.3, c + IN - 0.3, 9, 22.8, () => 28.35, 0);
    gallery(front, c - IN + 0.6, c + IN - 0.6, 7, 28.9, u => 28.7 + (1 - Math.abs(u - c) / IN) * 5.6, 0);
    for (const y of [2.3, 4.6, 6.9]) quad(front, 0, 2 * W, y, y + 0.3, STRIPE, 0.04);
  } else {
    // nella forma semplice ogni loggetta è una fascia d'ombra
    for (const [half, y0, y1] of [[W - 0.6, 12.2, 16.2], [10, 18, 21.2], [IN - 0.6, 23.4, 27.6]]) quad(front, c - half, c + half, y0, y1, SHADE, 0.1);
    p.tri(front(c - 5, 29.4, 0.1), front(c + 5, 29.4, 0.1), front(c, 33, 0.1), SHADE);
  }
  const bays = [-13.9, -9.3, -4.7, 0, 4.7, 9.3, 13.9].slice(0, m.arcate_facciata);
  for (const z of bays) {
    const u = c + z, mid = !z, door = mid || Math.abs(z) === 9.3, half = mid ? 2.25 : 2.05;
    if (!fine) {
      if (door) quad(front, u - (mid ? 1.7 : 1.3), u + (mid ? 1.7 : 1.3), 0, mid ? 6.8 : 5.2, BRONZE, 0.15);
      else arch(front, u, half - 0.5, 1, 8.4, FRAME, 0.1, 2);
      continue;
    }
    arch(front, u, half, 8.3, mid ? 8.6 : 8.5, FRAME, 0.08, 5);
    arch(front, u, half - 0.35, 8, mid ? 8.6 : 8.5, MARBLE, 0.12, 5);
    for (const s of [-1, 1]) quad(front, u + s * half - 0.22, u + s * half + 0.22, 0, 8.6, PALE, 0.4);
    if (door) {
      const h = mid ? 6.8 : 5.2, w = mid ? 1.7 : 1.3;
      quad(front, u - w - 0.3, u + w + 0.3, 0, h + 0.4, PALE, 0.16);
      quad(front, u - w, u + w, 0, h, BRONZE, 0.22);
      arch(front, u, w, h + 0.8, h + 0.8, MOSAIC, 0.22, 5);
    } else lozenge(front, u, 8.7, 0.95, 0.18);
  }
  // le statue: la Madonna sul colmo, gli angeli agli spigoli
  const statue = (z, y, h, color) => drum(p, { x: XF - 0.2, z, n: fine ? 5 : 3, r0: h * 0.16, r1: 0, y0: y, y1: y + h, color, low: color });
  statue(0, 34.3, 3, GOLD);
  for (const z of [-IN, IN]) statue(z, 28.8, 2.2, PALE);
  for (const z of [-W + 0.4, W - 0.4]) statue(z, 17.3, 2, PALE);

  // --- tiburio, loggetta gotica, cupola ellittica, lanterna ---
  const oval = (rx, rz, k, n) => { const a = TAU * (k + 0.5) / n; return [DX + rx * Math.sin(a), DZ + rz * Math.cos(a)]; };
  const n = fine ? 16 : 8;
  for (let k = 0; k < n; k++) {
    const f = line(oval(9.2, 7, k, n), oval(9.2, 7, k + 1, n));
    wall(p, f, { y0: 25, y1: 35, color: MARBLE, low: shade(MARBLE, 0.82) });
    if (fine) { arch(f, f.span / 2, f.span * 0.36, 29, 32, FRAME, 0.05); arch(f, f.span / 2, f.span * 0.18, 29.5, 32, WINDOW, 0.1, 2); cornice(f, 35, 0.35); }
    const [a, b] = [oval(9.2, 7, k, n), oval(9.2, 7, k + 1, n)], [d, e] = [oval(8.2, 6, k, n), oval(8.2, 6, k + 1, n)];
    p.quad([a[0], 35, a[1]], [b[0], 35, b[1]], [e[0], 35.3, e[1]], [d[0], 35.3, d[1]], LEAD);
  }
  // la corona di cuspidi e pinnacoli ai piedi della cupola
  const teeth = fine ? 24 : 8;
  for (let k = 0; k < teeth; k++) {
    const [a, b] = [oval(8.8, 6.6, k, teeth), oval(8.8, 6.6, k + 1, teeth)], f = line(a, b);
    p.tri(f(0.15, 35), f(f.span - 0.15, 35), f(f.span / 2, 38), PALE);
    if (!fine) continue;
    p.tri(f(f.span * 0.3, 35.2, 0.06), f(f.span * 0.7, 35.2, 0.06), f(f.span / 2, 36.7, 0.06), SHADE);
    drum(p, { x: a[0], z: a[1], n: 3, r0: 0.28, r1: 0, y0: 35, y1: 38.6, color: PALE, low: MARBLE });
  }
  const shell = [[8.3, 6.1, 35.3], [8.15, 6, 37.6], [7.4, 5.45, 39.8], [6, 4.4, 41.7], [4, 2.95, 43], [1.4, 1.1, 43.8]];
  const rows = fine ? shell : [shell[0], shell[2], shell[4], shell[5]];
  for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) {
    const [q, t] = [rows[i], rows[i + 1]];
    const [a, b] = [oval(q[0], q[1], k, n), oval(q[0], q[1], k + 1, n)], [d, e] = [oval(t[0], t[1], k, n), oval(t[0], t[1], k + 1, n)];
    p.quad([a[0], q[2], a[1]], [b[0], q[2], b[1]], [e[0], t[2], e[1]], [d[0], t[2], d[1]], k % 2 ? DOME : shade(DOME, 0.92));
  }
  drum(p, { x: DX, z: DZ, n: fine ? 8 : 4, r0: 1.1, y0: 43.6, y1: 44.6, color: PALE });
  drum(p, { x: DX, z: DZ, n: fine ? 8 : 4, r0: 0.8, r1: 1.4, y0: 44.6, y1: 45.4, color: DOME, top: null });
  drum(p, { x: DX, z: DZ, n: fine ? 8 : 4, r0: 1.4, r1: 0, y0: 45.4, y1: 46.6, color: DOME });
  box(p, [DX - 0.15, DX + 0.15], [46.4, m.altezza_m], [DZ - 0.15, DZ + 0.15], "#6e6455");
  if (fine) box(p, [DX - 0.15, DX + 0.15], [47, 47.3], [DZ - 0.65, DZ + 0.65], "#6e6455");
});
