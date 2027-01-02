// gran-teatro-la-fenice: la facciata neoclassica chiara col portico a quattro colonne sulla scalinata, la fenice dorata e dietro
// l'alta torre scenica. Le regole di WORKS (works.js).
import { box, columns, disc, faces, hall, light, line, pane, pediment, shade, work } from "../parts.js";

export default work("gran-teatro-la-fenice", {
  lunghezza_m: 79.2, larghezza_m: 41.3, altezza_m: 35.6, altezza_facciata_m: 22.75, colonne: 4,
}, (p, fine, m) => {
  const WHITE = "#e9e4d6", SHADOW = "#c2bcae", PLASTER = "#d8b48e", TOWER = "#cfa96e", ROOF = "#ab6d52", GLASS = "#4d5259", DARK = "#3a3029", GOLD = "#dba63c";
  const Z = m.lunghezza_m / 2, W = 20.65, H = m.altezza_facciata_m, F = Z - 2.6, cx = 7.55, half = 10.6, seg = fine ? 4 : 2;
  const roofAt = { tile: ROOF, over: 0 };

  // --- la sala, le sale davanti e i corpi di fianco -----------------------------------------------------------------------------
  hall(p, [cx - half, 18.1], [9, F - 1], [0, H - 0.5, H + 1.6], { ...roofAt, axis: "z", color: PLASTER, hip: 3 });
  hall(p, [-19.4, 9.3], [-17, 9], [0, 21, 26], { ...roofAt, axis: "x", color: PLASTER });
  hall(p, [-20.7, 10.6], [-18.4, 15.2], [0, 17, 20], { ...roofAt, axis: "z", color: PLASTER, hip: 6 });
  hall(p, [8.4, W], [-18.7, 9], [0, 20.5, 22.75], { ...roofAt, axis: "z", color: PLASTER, hip: 4 });

  // --- la torre scenica e il retro ---------------------------------------------------------------------------------------------
  hall(p, [-20.7, 8.4], [-36, -16], [0, 28, m.altezza_m], { ...roofAt, axis: "z", color: TOWER });
  hall(p, [-20.6, 6.7], [-Z, -36], [0, 28, 31.4], { ...roofAt, axis: "x", color: TOWER });
  for (const g of [line([-20.7, -36], [-20.7, -16]), line([8.4, -16], [8.4, -36])]) {
    if (fine) for (let k = 0; k < 5; k++) light(p, g, (k + 0.5) * g.span / 5, 0.8, 23, 25.5, { color: GLASS, seg });
    pane(p, g, g.span / 2, g.span / 2, 27, 28, shade(TOWER, 1.15), 0.15);
  }
  for (const [g, n] of [[line([W, 9], [W, -18.7]), 7], [line([18.1, F - 1], [18.1, 9]), 7], [line([cx - half, 9], [cx - half, F - 1]), 7]]) {
    if (fine) for (let k = 0; k < n; k++) for (const y of [3, 9, 15]) pane(p, g, (k + 0.5) * g.span / n, 0.7, y, y + 2.6, GLASS, 0.1);
  }

  // sul retro la base di pietra chiara e il finestrone a mezzaluna
  const back = line([6.7, -Z], [-20.6, -Z]);
  pane(p, back, back.span / 2, back.span / 2, 0, 7, SHADOW, 0.12);
  light(p, back, back.span / 2, 4.5, 20, 20.2, { rise: 4, color: GLASS, frame: WHITE, edge: 0.5, seg });
  if (fine) for (let k = 0; k < 5; k++) light(p, back, (k + 0.5) * back.span / 5, 1.5, 0, 4, { color: DARK, w: 0.25, seg });

  // --- la scalinata -------------------------------------------------------------------------------------------------------------
  for (let k = 0, n = fine ? 5 : 2; k < n; k++) box(p, [cx - 9, cx + 9], [k * 2 / n, (k + 1) * 2 / n], [F - 0.5, Z - k * 2.2 / n], "#cfc8b8", { top: "#e4ded0" });

  // --- la facciata ---------------------------------------------------------------------------------------------------------------
  box(p, [cx - half, cx + half], [0, H - 0.8], [F - 1.2, F], WHITE, { low: SHADOW, top: null });
  box(p, [cx - half - 0.7, cx + half + 0.7], [H - 1.4, H], [F - 1.4, F + 0.7], "#f6f2e6", { low: SHADOW });
  const f = line([cx - half, F], [cx + half, F]), u = half;
  // il portico: quattro colonne, l'architrave col balcone, il vano scuro dietro
  pane(p, f, u, 6.6, 2, 9.6, shade(DARK, 1.5), 0.08);
  for (const d of [-4.6, 0, 4.6]) light(p, f, u + d, d ? 1 : 1.4, 2, d ? 6 : 7.2, { color: DARK, seg });
  for (const d of [-6.6, -2.3, 2.3, 6.6].slice(0, m.colonne)) {
    columns(p, f, { u0: u + d, u1: u + d + 1, n: 1, y0: 2, y1: 10, r: 0.65, w: 1.5, sides: fine ? 8 : 4, color: "#f8f5ec" });
  }
  box(p, [cx - 7.8, cx + 7.8], [10, 11.4], [F - 0.2, F + 2.4], "#f6f2e6", { low: SHADOW });
  if (fine) {
    const g = line([cx - 7.8, F + 2.3], [cx + 7.8, F + 2.3]);
    for (let k = 0; k < 16; k++) pane(p, g, (k + 0.5) * g.span / 16, 0.18, 11.4, 12.4, SHADOW, 0);
    box(p, [cx - 7.8, cx + 7.8], [12.4, 12.7], [F + 2, F + 2.4], "#f6f2e6");
  }
  // il piano nobile: tre finestre, due nicchie con le statue e le edicole ai lati
  for (const d of [-7.6, 0, 7.6]) {
    pane(p, f, u + d, 1.2, 11.8, 15.4, GLASS, 0.15);
    pediment(p, f, u + d - 1.8, u + d + 1.8, 15.8, 1.2, { color: "#f8f5ec", edge: 0.35, out: 0.4, field: SHADOW });
  }
  for (const s of [-1, 1]) {
    light(p, f, u + s * 3.6, 0.9, 13, 16, { color: "#8f897c", seg });
    if (fine) { pane(p, f, u + s * 3.6, 0.35, 13, 15.6, "#f8f5ec", 0.25); pane(p, f, u + s * 7.6, 0.9, 18.4, 20, GLASS, 0.15); pane(p, f, u + s * 3.6, 1, 18, 20.2, SHADOW, 0.15); }
  }
  pane(p, f, u, 2.2, 18, 20.4, "#d6d0c0", 0.15);
  // la fenice dorata sopra l'ingresso, ingrandita
  disc(p, f, u, 9, 1.1, GOLD, 2.3, fine ? 10 : 6);
  for (const s of [-1, 1]) p.tri(f(u, 9, 2.35), f(u + s * 2.8, 10.6, 2.35), f(u + s * 0.5, 8.2, 2.35), GOLD);
}, { turned: true });
