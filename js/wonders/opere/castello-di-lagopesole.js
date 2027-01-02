// castello-di-lagopesole: sul colle, il blocco rettangolare compatto di pietra bruna con le sei torri quadre a filo delle
// mura, i due cortili e il mastio che sporge. Le regole di WORKS (works.js). Fronte verso +z (le due torri del portale).
// I pezzi comuni sono in parts.js.
import { box, crag, faces, jitter, line, mix, pane, roof, shade, slab, tree, work, TAU } from "../parts.js";
import { arched } from "../parts-chiese.js";

// contorno e cortili sulla mappa, raddrizzati: x lungo il lato maggiore, z verso il fronte
const OUT = [[-17.3,-27.4],[-17.4,-29.1],[-3.6,-29.3],[-3.5,-27.6],[37.7,-28.3],[37.7,-30],[48,-30.1],[48.2,-19.5],[45.2,-19.5],[45.2,17.7],[47.9,17.7],[47.7,30.1],[36.9,30.1],[36.9,26.9],[-3.5,27],[-3.8,29.5],[-16,29.4],[-16,26.7],[-37.1,26.1],[-37.2,28.7],[-48.2,28.4],[-47.7,14.2],[-45.9,14.2],[-45.3,-18.8],[-47.9,-18.8],[-47.7,-28.7],[-37.8,-29],[-37.6,-27.3]];
const YARD = [[-43.6,-23.7],[-27.5,-23.7],[-27.5,-20.5],[-23.5,-20.5],[-23.5,-14.3],[33.1,-14.8],[32.9,13.5],[-43.6,13.9]];
const TOWERS = [[-47.9,-37.6,-29,-19],[-17.4,-3.5,-29.4,-19.8],[37.7,48.2,-30.1,-19.5],[36.9,47.9,17.7,30.1],[-16,-3.8,19.5,29.5],[-48.2,-37,17,28.7]];

export default work("castello-di-lagopesole", {
  castello_lunghezza_m: 96.3, castello_larghezza_m: 60.2, larghezza_m: 108, profondita_m: 72, altezza_m: 30, torri: 6, cortili: 2,
}, (p, fine, m) => {
  const STONE = "#ab8d64", LOW = "#8f7452", TOP = "#c2a87f", YARDC = "#8d7c62", DARK = "#33281d", TILE = "#a2684b", GRASS = "#78813f", DRY = "#9a8445";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = 6, H = G + 19;

  p.land(() => {
    const n = fine ? 28 : 12;
    const ring = (rx, rz) => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k % n) / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** 0.45;
      return [rx * swell(Math.sin(a)), rz * swell(Math.cos(a))];
    });
    const top = crag(p, {
      rows: [{ y: 0, pts: ring(X, Z) }, { y: 3.2, pts: ring(X - 2.5, Z - 2) }, { y: G, pts: ring(X - 4, Z - 3.5) }],
      color: (y, k) => mix(jitter(k) < 0.4 ? DRY : GRASS, "#6c6f3a", jitter(k * 7) * 0.7),
    }).at(-1);
    for (let k = 0; k < n; k++) p.tri([0, G, 0], top[k], top[k + 1], mix(GRASS, DRY, 0.4));
    for (let k = 0; k < (fine ? 34 : 12); k++) {
      const a = (k + jitter(k)) / (fine ? 34 : 12) * TAU, x = (X - 4.5) * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.5, z = (Z - 3.5) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.5;
      tree(p, [x, 2.2, z], 4 + jitter(k * 3) * 3, 2.2, k % 3 ? "#5f7038" : "#a0762f", fine ? 6 : 3);
    }
  });

  // muri a filo del contorno e attorno al cortile, col piano di copertura
  const ring = (pts, y0, y1, color, low) => pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    p.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [low, low, color, color]);
  });
  ring(OUT, G, H, STONE, LOW);
  ring(YARD, G, H, shade(STONE, 0.85), shade(LOW, 0.75));
  p.within(([x, y, z]) => [x, z, y], () => slab(p, { outline: OUT, holes: [YARD], z: [H - 0.1, H], color: TOP, cut: () => false }));
  p.within(([x, y, z]) => [x, z, y], () => slab(p, { outline: YARD, z: [G + 0.1, G + 0.2], color: YARDC, cut: () => false }));

  // le sei torri, appena più alte delle mura
  for (const [x0, x1, z0, z1] of TOWERS) {
    box(p, [x0 - 0.15, x1 + 0.15], [G, H + 1.4], [z0 - 0.15, z1 + 0.15], shade(STONE, 1.06), { low: LOW, top: TOP });
    if (fine) for (const f of faces([x0 - 0.15, x1 + 0.15], [z0 - 0.15, z1 + 0.15])) pane(p, f, f.span / 2, 0.45, H - 6, H - 4.2, DARK);
  }

  // il corpo fra i due cortili, col tetto, e il mastio quadrato nel cortile minore
  box(p, [-16, -5], [G, H - 1], [-14.5, 14], shade(STONE, 1.02), { top: null });
  roof(p, [-16.4, -4.6], [-14.9, 14.4], [H - 1, H + 2.6], { axis: "z", color: TILE, wall: STONE });
  box(p, [-33, -21], [G, G + 24], [-9, 3], shade(STONE, 1.08), { low: LOW, top: TOP });
  if (fine) for (const f of faces([-33, -21], [-9, 3])) {
    pane(p, f, f.span / 2, f.span / 2, G + 22.6, G + 23, shade(TOP, 1.08), 0.15);
    pane(p, f, f.span / 2, 0.6, G + 20.4, G + 22, DARK);
  }

  // finestre rade, le bifore del fronte e il portale fra le due torri
  const front = line([-37, 26.6], [-16, 26.8]), right = line([-3.6, 27.2], [36.9, 27.1]);
  for (const [f, list] of [[front, [7, 14]], [right, [8, 20, 32]]]) for (const u of list) {
    arched(p, f, u, 1, H - 7.5, H - 5.2, { seg: fine ? 4 : 2, color: DARK, w: 0.15, ...(fine && { frame: "#b9907a", edge: 0.45 }) });
    if (fine) pane(p, f, u + 3, 0.35, G + 6, G + 7.4, DARK);
  }
  const door = line([-16, 29.65], [-3.8, 29.75]);
  arched(p, door, 6.1, 2.4, G, G + 14, { seg: fine ? 6 : 2, color: "#5a4630", w: 0.12 });
  arched(p, door, 6.1, 1.6, G, G + 5, { seg: fine ? 5 : 2, color: DARK, w: 0.3 });
  if (fine) for (const f of [line([45.4, 17.7], [45.4, -19.5]), line([37.7, -28.5], [-3.5, -27.8]), line([-46.1, -18.8], [-46.1, 14.2])]) {
    for (const k of [0.25, 0.55, 0.8]) pane(p, f, f.span * k, 0.4, H - 8, H - 6.4, DARK, 0.1);
  }
}, { turned: true });
