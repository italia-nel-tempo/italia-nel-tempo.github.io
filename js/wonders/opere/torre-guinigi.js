// torre-guinigi: l'alta torre di mattoni coi sette lecci in cima, le mensole ad archetti sotto il parapetto e le finestrelle ad
// arco. Fronte verso +z.
import { ball, box, corbels, drum, faces, light, pane, shade, wall, work } from "../parts.js";

const BRICK = "#c07a5e", DEEP = "#95543f", STONE = "#a39a8c", DARK = "#33271f", LEAVES = "#6a8a48", TRUNK = "#5d4632";

export default work("torre-guinigi", {
  larghezza_m: 7.2, profondita_m: 6.4, torre_m: 44.25, altezza_m: 49, lecci: 7,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, TOP = m.torre_m, BODY = TOP - 2.8, out = 0.22;
  const f = faces([-X + out, X - out], [-Z + out, Z - out]);
  f.forEach((g, k) => {
    wall(p, g, { y0: 0, y1: BODY, color: BRICK, low: shade(BRICK, 0.72) });
    // mensole ad archetti e parapetto sporgente
    corbels(p, g, { n: fine ? 7 : 3, y0: BODY, y1: TOP - 1.4, out, color: BRICK, dark: DARK });
    wall(p, g, { u0: -out, u1: g.span + out, y0: TOP - 1.4, y1: TOP, w: out, color: BRICK, low: DEEP });
    for (const y of [23.2, 27.8]) pane(p, g, g.span / 2, g.span / 2, y, y + 0.35, fine ? DEEP : shade(DEEP, 0.9), 0.04);
    // le finestre, a piani: [quota del davanzale, ascisse sul fronte grande in frazioni, altezza]
    const rows = [[20, [0.28], 1.4], [24, [0.52], 2], [30.6, [0.3, 0.7], 1.3], [36.4, [0.25, 0.5, 0.75], 1.6], [39.6, [0.25, 0.5, 0.75], 2]];
    for (const [y, at, tall] of rows) for (const u of k % 2 ? at.slice(0, 2) : at) {
      if (!fine) { pane(p, g, g.span * u, 0.42, y, y + tall, DARK, 0.08); continue; }
      light(p, g, g.span * u, 0.42, y, y + tall - 0.42, { color: DARK, frame: DEEP, edge: 0.25, seg: 4 });
    }
    if (!fine) return;
    // le pietre che sporgono
    for (const [y, n] of [[17.5, 5], [22.2, 5], [29.4, 4], [34, 4], [38.9, 4]]) for (let i = 0; i < n; i++) pane(p, g, g.span * (i + 0.5) / n, 0.17, y, y + 0.35, STONE, 0.12);
  });
  // il piano del giardino, il cassone di terra e la ringhiera
  box(p, [-X + 0.1, X - 0.1], [TOP - 0.15, TOP - 0.1], [-Z + 0.1, Z - 0.1], "#7a6652");
  if (fine) for (const g of faces([-X + 0.1, X - 0.1], [-Z + 0.1, Z - 0.1])) {
    pane(p, g, g.span / 2, g.span / 2, TOP + 0.95, TOP + 1.05, DARK, 0);
    for (let i = 0; i <= 6; i++) pane(p, g, 0.04 + (g.span - 0.08) * i / 6, 0.04, TOP, TOP + 1, DARK, 0);
  }
  // i lecci: sei in giro e il più alto in mezzo
  const oaks = [[0, 0, 1.75], [-1.9, 1.5, 1.45], [1.9, 1.5, 1.5], [-2, -1.4, 1.5], [2, -1.4, 1.45], [0, 1.8, 1.35], [0, -1.8, 1.4]].slice(0, m.lecci);
  oaks.forEach(([x, z, r], k) => {
    const y = k ? m.altezza_m - r - 0.75 - (k % 3) * 0.25 : m.altezza_m - r;
    drum(p, { x, z, n: 3, r0: 0.2, y0: TOP - 0.15, y1: y, color: TRUNK, top: null });
    ball(p, [x, y, z], r, shade(LEAVES, 0.85 + (k % 4) * 0.12), fine ? 7 : 5);
  });
}, { turned: true });
