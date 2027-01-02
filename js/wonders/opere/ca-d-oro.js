// ca-d-oro: la facciata asimmetrica di marmo chiaro, a sinistra tre logge sovrapposte di archi e trafori gotici, a destra il muro
// con poche finestre, e in cima la merlatura sottile a punte; un filo d'acqua davanti. Facciata a sud. I pezzi comuni sono in parts.js.
import { arcade, band, bow, disc, faces, light, line, pane, plate, roof, shade, wall, WATER, work } from "../parts.js";

export default work("ca-d-oro", {
  larghezza_m: 22.6, profondita_m: 24, altezza_m: 20.5, arcate_portico: 5,
}, (p, fine, m) => {
  const MARBLE = "#fdeee0", ROSE = "#eac6b2", WHITE = "#fffaf0", SIDE = "#c98f72", SHADOW = "#54392f", GLASS = "#4a3a37", GOLD = "#d6ab4e", TILE = "#a9634b";
  const X = m.larghezza_m / 2 - 0.45, water = 5, zFull = m.profondita_m / 2 - water / 2, zF = zFull - 0.73, zB = zFull - m.profondita_m, H = m.altezza_m, top = 17.6;
  const all = faces([-X, X], [zB, zF]), f = all.s;
  const loggia = 13.7, mid = loggia / 2;          // larghezza della parte a logge e il suo asse

  [all.e, all.n, all.w].forEach(g => {
    wall(p, g, { y0: 0, y1: top, color: SIDE, low: shade(SIDE, 0.7) });
    const k = Math.round(g.span / 5);
    for (let i = 0; i < k; i++) for (const y of [2.4, 8, 13]) light(p, g, (i + 0.5) * g.span / k, 0.7, y, y + 2.4, { keen: true, rise: 1.2, color: GLASS, frame: fine ? WHITE : null, edge: 0.25, seg: 2 });
  });
  roof(p, [-X, X], [zB, zF - 0.6], [top - 0.1, top + 2], { axis: "z", hip: 6, color: TILE });

  // il muro di destra, a fasce appena rosate
  const right = line([-X + loggia, zF], [X, zF]);
  wall(p, right, { y0: 0, y1: top, color: MARBLE, low: shade(MARBLE, 0.72) });
  for (const y of [6.4, 11.7]) band(p, f, { y0: y, y1: y + 0.45, out: 0.3, color: WHITE });
  if (fine) for (const y of [4.6, 9.8, 15]) pane(p, right, right.span / 2, right.span / 2 - 0.3, y, y + 0.5, ROSE, 0.04);
  for (const [sill, spring] of [[2, 3.6], [7.6, 9.4], [12.8, 14.4]]) {
    const u = right.span - 1.9;
    light(p, right, u, 0.75, sill, spring, { keen: true, rise: 1.5, color: GLASS, frame: WHITE, edge: 0.35, seg: fine ? 4 : 2, w: 0.14 });
    pane(p, right, 2.9, 0.55, sill + 0.5, sill + 1.8, WHITE, 0.12); pane(p, right, 2.9, 0.35, sill + 0.7, sill + 1.6, GLASS, 0.18);
    if (sill > 3 && fine) band(p, right, { u0: u - 1.2, u1: u + 1.2, y0: sill - 0.2, y1: sill + 0.8, out: 0.6, color: WHITE });
  }

  // a sinistra: il portico sull'acqua, cinque archi veri, il centrale più largo
  const porch = line([-X, zF], [-X + loggia, zF]);
  wall(p, porch, { y0: 6, y1: 6.4, color: MARBLE, low: MARBLE });
  if (fine) arcade(p, porch, { u0: 0.5, u1: loggia - 0.5, n: m.arcate_portico, y0: 0, y1: 6, open: 0.78, spring: 3.6, rise: 1.7, seg: 5, depth: 2.6, color: MARBLE, dark: SHADOW });
  else { wall(p, porch, { y0: 0, y1: 6, color: MARBLE }); for (let k = 0; k < m.arcate_portico; k++) light(p, porch, 0.5 + (k + 0.5) * 13 / m.arcate_portico, 1, 0, 3.6, { rise: 1.7, color: SHADOW, seg: 2 }); }
  for (const u of [0.25, loggia - 0.25]) pane(p, porch, u, 0.25, 0, 6, MARBLE, 0.02);

  // le due logge traforate: fondo in ombra, colonnine, archi acuti, e sopra il ricamo di tondi
  const gallery = (floor, spring, head) => {
    wall(p, porch, { y0: floor, y1: head, w: -1.4, color: SHADOW, low: SHADOW });
    for (const u of [0.9, loggia - 0.9]) pane(p, porch, u, 0.9, floor, head, MARBLE, 0);
    const u0 = 3, u1 = loggia - 3, n = 6, d = (u1 - u0) / n;
    // il traforo: la fascia bianca sopra gli archi, coi fori scuri
    const lace = spring + 1.1;
    p.quad(porch(u0 - 0.2, lace), porch(u1 + 0.2, lace), porch(u1 + 0.2, head), porch(u0 - 0.2, head), WHITE);
    for (let k = 0; k < n; k++) {
      const a = u0 + k * d, arch = bow(a + d / 2, d * 0.42, spring, 1.1, fine ? 4 : 2, true);
      for (let i = 0; i + 1 < arch.length; i++) p.quad(porch(...arch[i]), porch(...arch[i + 1]), porch(arch[i + 1][0], lace), porch(arch[i][0], lace), WHITE);
    }
    for (let k = 0; k <= n; k++) {
      const u = u0 + k * d;
      pane(p, porch, u, 0.16, floor, lace, WHITE, 0.08);
      if (fine) disc(p, porch, u, (lace + head) / 2, 0.52, SHADOW, 0.1, 8);
      if (fine && k < n) disc(p, porch, u + d / 2, head - 0.45, 0.28, SHADOW, 0.1, 4);
    }
    // le due finestre singole ai lati
    for (const u of [1.8, loggia - 1.8]) {
      light(p, porch, u, 0.7, floor + 0.2, spring, { keen: true, rise: 1.5, color: GLASS, frame: WHITE, edge: 0.4, lift: 0.8, seg: fine ? 4 : 2, w: 0.12 });
      if (fine) disc(p, porch, u, head - 0.2, 0.38, WHITE, 0.18, 6);
    }
    band(p, porch, { y0: floor - 0.35, y1: floor + 0.1, out: 0.7, color: WHITE });
    pane(p, porch, mid, mid - 0.2, floor + 0.75, floor + 1.05, WHITE, 0.72);
    if (fine) for (let u = 0.5; u < loggia - 0.2; u += 0.55) pane(p, porch, u, 0.11, floor + 0.1, floor + 0.8, WHITE, 0.7);
  };
  gallery(6.75, 9.3, 11.7);
  gallery(12.15, 14.6, top - 0.6);

  // i cordoni agli spigoli, il cornicione dorato e la merlatura sottile: punte fitte, tre più alte
  for (const u of [0.18, f.span - 0.18, loggia]) pane(p, f, u, 0.18, 0, top - 0.6, WHITE, 0.16);
  band(p, f, { y0: top - 0.6, y1: top, out: 0.45, color: WHITE });
  band(p, f, { y0: top, y1: top + 0.25, out: 0.4, color: GOLD });
  const n = fine ? 17 : 6, d = f.span / n;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * d, tall = k === 0 || k === n - 1 || k === (n - 1) / 2, y = top + 0.25, h = tall ? H - y : (H - y) * 0.72;
    pane(p, f, u, d * 0.13, y, y + h * 0.6, WHITE, 0.2);
    p.tri(f(u - d * 0.34, y + h * 0.42, 0.22), f(u + d * 0.34, y + h * 0.42, 0.22), f(u, y + h, 0.22), WHITE);
    p.tri(f(u - d * 0.34, y + h * 0.68, 0.22), f(u + d * 0.34, y + h * 0.68, 0.22), f(u, y + h * 0.3, 0.22), WHITE);
    if (fine) disc(p, f, u + d / 2, y + 0.5, 0.3, WHITE, 0.18, 6);
  }

  p.land(() => plate(p, [[-m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zFull + water], [m.larghezza_m / 2, zF], [-m.larghezza_m / 2, zF]], 0.25, WATER));
}, { turned: true });
