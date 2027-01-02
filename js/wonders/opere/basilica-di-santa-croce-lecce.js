// basilica-di-santa-croce-lecce: la facciata barocca di pietra dorata, col grande rosone, la balconata retta dalle figure, le sei
// colonne e il fastigio a volute. Le regole di WORKS (works.js). Fronte verso +z (la facciata). I pezzi comuni sono in parts.js.
import { box, columns, disc, drum, line, pane, plate, pointed, dome, prism, rail, rgb, roof, slab, shade, work, light, rose, TAU } from "../parts.js";

export default work("basilica-di-santa-croce-lecce", {
  larghezza_m: 24, profondita_m: 62, altezza_m: 33, rosone_diametro_m: 6, colonne: 6,
}, (p, fine, m) => {
  const GOLD = "#f0dcab", PALE = "#fdf0cc", DEEP = "#c49f5c", WALL = "#d6bd88", TILE = "#a98067", DARK = "#4a3824", GLASS = "#56677c", WOOD = "#5b3d27";
  const X = m.larghezza_m / 2, F = m.profondita_m / 2 - 1.4, top = m.altezza_m, R = m.rosone_diametro_m / 2 - 0.4;
  const f = line([-X, F], [X, F]), n = fine ? 16 : 6;

  // il corpo della chiesa dietro la facciata, col transetto, la cupola bassa e l'abside
  box(p, [-X + 1.5, X - 1.5], [0, 16], [-27, F - 1.4], WALL, { top: null });
  roof(p, [-X + 1.5, X - 1.5], [-27, F - 1.4], [16, 20], { axis: "z", color: TILE, wall: WALL });
  box(p, [-X, X], [0, 16], [-19, -6], WALL, { top: null });
  roof(p, [-X, X], [-19, -6], [16, 20], { axis: "x", color: TILE, wall: WALL });
  drum(p, { x: 0, z: -12.5, n: 8, r0: 5.4, y0: 16, y1: 22.5, color: WALL, top: PALE });
  dome(p, { x: 0, z: -12.5, y: 22.5, n: 8, profile: pointed(5, 0.8, 5, 0.1, fine ? 5 : 2), panel: shade(TILE, 1.05), rib: fine ? PALE : null, width: 0.5, out: 0.2, flat: true });
  drum(p, { x: 0, z: -12.5, n: 6, r0: 1, y0: 27.2, y1: 29.2, color: PALE, top: null });
  drum(p, { x: 0, z: -12.5, n: 6, r0: 1.1, r1: 0, y0: 29.2, y1: 30.4, color: DEEP });
  drum(p, { x: 0, z: -27, n: fine ? 12 : 6, r0: 4, y0: 0, y1: 13, color: WALL, top: TILE });
  if (fine) for (const x of [-X + 1.5, X - 1.5]) for (const z of [-23, -2, 6, 14, 22]) {
    const side = x < 0 ? line([x, z - 2], [x, z + 2]) : line([x, z + 2], [x, z - 2]);
    light(p, side, 2, 0.8, 8.5, 12, { color: DARK, frame: PALE });
  }

  // la sagoma della facciata: basso largo, secondo ordine stretto, fastigio con le due volute spezzate
  const half = [[12, 0], [12, 14], [9.6, 14], [9.6, 17], [8.4, 18.5], [8.4, 24.5], [9, 24.5], [8.8, 27.5], [7.4, 29.2], [5.4, 28.4], [4.4, 25.8],
    [3.7, 25.8], [3.7, 30], [2.6, 30.4], [1.6, 31.8], [0, 33]];
  const k = X / 12, outline = [...half.map(([x, y]) => [-x * k, y]), ...half.slice(0, -1).reverse().map(([x, y]) => [x * k, y])];
  slab(p, { outline, z: [F - 1.4, F], color: GOLD, reveal: shade(GOLD, 0.78) });

  // primo ordine: sei colonne, tre portali, due occhi sopra le porte laterali
  const COLS = [0.9, 2.9, 7.4, 16.6, 21.1, 23.1];
  for (const u of COLS) {
    columns(p, f, { u0: u, u1: u + 1, n: 1, y0: 0.6, y1: 9.8, r: 0.62, w: 0.25, sides: fine ? 8 : 4, color: PALE });
    pane(p, f, u, 0.85, 9.8, 10.6, PALE, 0.95);
    if (fine) pane(p, f, u, 0.85, 0, 1, DEEP, 0.95);
  }
  light(p, f, 12, 2, 0, 7, { rise: 0.01, color: WOOD, frame: DEEP, edge: 0.6, w: 0.12 });
  for (const u of [5.1, 18.9]) {
    light(p, f, u, 1.1, 0, 5, { rise: 0.01, color: WOOD, frame: DEEP, w: 0.12 });
    disc(p, f, u, 7.8, 1.5, PALE, 0.14, n);
    disc(p, f, u, 7.8, 1, DARK, 0.22, n);
  }
  if (fine) {
    columns(p, f, { u0: 9, u1: 10, n: 1, y0: 0, y1: 7.4, r: 0.3, w: 0.4, sides: 6, color: PALE });
    columns(p, f, { u0: 15, u1: 16, n: 1, y0: 0, y1: 7.4, r: 0.3, w: 0.4, sides: 6, color: PALE });
    pane(p, f, 12, 3.6, 7.4, 8.2, PALE, 0.6);
    disc(p, f, 12, 9.3, 0.9, PALE, 0.5, 8, 1.2);
  }
  box(p, [-X, X], [10.6, 11.8], [F, F + 0.7], PALE, { low: DEEP });

  // le figure che reggono la balconata, la lastra e la balaustra
  pane(p, f, 12, X, 11.8, 13.6, shade(GOLD, 0.62), 0.05);
  for (let i = 0; i < (fine ? 13 : 7); i++) {
    const x = -X + 0.8 + i * (2 * X - 1.6) / (fine ? 12 : 6);
    box(p, [x - 0.35, x + 0.35], [11.8, 13.6], [F, F + 0.9], PALE, { low: DEEP, top: null });
    if (fine) box(p, [x - 0.55, x + 0.55], [12.5, 13], [F, F + 0.7], PALE, { low: DEEP, top: null });
  }
  box(p, [-X, X], [13.6, 14.1], [F, F + 1.3], PALE, { low: shade(PALE, 0.9) });
  const front = line([-X, F + 1.3], [X, F + 1.3]);
  if (fine) rail(p, front, { y: 14.1, h: 1.2, n: 13, color: PALE, dark: shade(DEEP, 0.75) });
  else pane(p, front, X, X, 14.1, 15.3, PALE, 0);

  // secondo ordine: il rosone, le colonne che lo chiudono, le nicchie con le statue, le due figure agli estremi
  disc(p, f, 12, 19.4, R + 0.4, PALE, 0.12, fine ? 24 : 10);
  disc(p, f, 12, 19.4, R, DEEP, 0.22, fine ? 24 : 10);
  if (fine) {
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; disc(p, f, 12 + (R - 0.5) * Math.cos(a), 19.4 + (R - 0.5) * Math.sin(a), 0.36, PALE, 0.3, 5); }
    rose(p, f, 12, 19.4, R * 0.68, { n: 12, stone: PALE, dark: GLASS, w: 0.34, seg: 20 });
  } else disc(p, f, 12, 19.4, R * 0.62, GLASS, 0.34, 10);
  for (const u of [7.4, 16.6]) columns(p, f, { u0: u, u1: u + 1, n: 1, y0: 15.3, y1: 23, r: 0.45, w: 0.2, sides: fine ? 8 : 4, color: PALE });
  for (const u of [5.5, 18.5]) {
    light(p, f, u, 0.9, 16, 20, { color: DARK, frame: PALE, w: 0.12 });
    box(p, [u - X - 0.35, u - X + 0.35], [16, 19.3], [F, F + 0.5], PALE, { low: DEEP });
  }
  for (const u of [1.6, 22.4]) {
    box(p, [u - X - 0.5, u - X + 0.5], [14.1, 17], [F - 0.9, F + 0.1], PALE, { low: DEEP });
    drum(p, { x: u - X, z: F - 0.4, n: fine ? 6 : 4, r0: 0.4, r1: 0, y0: 17, y1: 18, color: PALE });
  }
  box(p, [-8.9 * k, 8.9 * k], [23, 24.5], [F - 0.4, F + 0.8], PALE, { low: DEEP });

  // il fastigio: medaglione al centro, volute ai lati, cimasa
  disc(p, f, 12, 27.4, 2.6, PALE, 0.14, fine ? 20 : 8, 1.1);
  disc(p, f, 12, 27.4, 1.9, DEEP, 0.24, fine ? 16 : 8, 1.1);
  disc(p, f, 12, 27.4, 0.8, PALE, 0.34, fine ? 10 : 6);
  for (const s of [-1, 1]) {
    disc(p, f, 12 + s * 7.1 * k, 27.5, 1.25, PALE, 0.14, fine ? 14 : 6);
    disc(p, f, 12 + s * 7.1 * k, 27.5, 0.55, DEEP, 0.24, fine ? 10 : 6);
    if (fine) disc(p, f, 12 + s * 6 * k, 25.6, 0.8, PALE, 0.14, 10);
  }
  box(p, [-4 * k, 4 * k], [29.9, 30.4], [F - 1.4, F + 0.5], PALE, { low: DEEP });
  disc(p, f, 12, 31.4, 0.6, DEEP, 0.14, fine ? 10 : 6);

  // i gradini
  plate(p, [[-X, F + 1.4], [X, F + 1.4], [X, F], [-X, F]], 0.35, shade(DEEP, 1.05));
  prism(p, [[-X, F + 1.4], [X, F + 1.4], [X, F], [-X, F]], 0, 0.35, { color: DEEP, top: null });
}, { turned: true });
