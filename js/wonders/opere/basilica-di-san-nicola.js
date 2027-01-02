// Basilica di San Nicola a Bari: pietra chiarissima, facciata a salienti fra due torri mozze diverse, arcate profonde sui fianchi e il transetto alto.
import { band, box, disc, faces, line, openwork, plate, roof, shade, wall, work } from "../parts.js";
import { DOOR, arched, mass, rake } from "../parts-chiese.js";

const STONE = "#e4ddcd", TRIM = "#f2ecdf", BASE = "#b9ae98", TILE = "#b7956d", DARK = "#55483a", SHADE = "#8d8271";

export default work("basilica-di-san-nicola", { larghezza_m: 44, profondita_m: 64, altezza_m: 29, torre_nord_m: 18, torre_sud_m: 23, arcate_fianco: 5 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const zf = D - 3, A = 15.5, C = 6.2, zt = -D + 12;        // filo della facciata, mezza larghezza delle navatelle e della navata, filo del transetto
  const seg = fine ? 6 : 2;
  // le due torri mozze, sporgenti in avanti
  for (const [x0, x1, z0, top] of [[-W, -11, D - 10, m.torre_nord_m], [11, W, D - 8, m.torre_sud_m]]) {
    box(p, [x0, x1], [0, top], [z0, D], STONE, { low: shade(STONE, 0.76), top: shade(TILE, 0.95) });
    const f = faces([x0, x1], [z0, D]), outer = x0 < 0 ? f.w : f.e;
    for (const g of [f.s, outer]) {
      const mid = g.span / 2;
      wall(p, g, { y0: top - 0.7, y1: top, w: 0.15, color: TRIM });
      wall(p, g, { y0: 8.6, y1: 9.1, w: 0.12, color: BASE });
      if (top === m.torre_sud_m) arched(p, g, mid, 1.5, 17, 19.5, { seg, color: DARK, w: 0.15 });
      else if (fine) for (let k = 0; k < 5; k++) arched(p, g, (k + 0.5) * g.span / 5, g.span * 0.07, top - 5.5, top - 2.2, { seg: 3, color: shade(STONE, 0.86) });
      arched(p, g, mid, 0.5, 11, 12.6, { seg: 2, color: DARK, w: 0.16 });
    }
    arched(p, f.s, f.s.span / 2, 2.1, 0, 5, { seg, color: DARK, w: 0.18 });
  }
  // il corpo centrale con la facciata a salienti
  const top = [[11, 17], [C, 20], [C, 23], [0, H]];
  mass(p, [[-11, 0], [11, 0], ...top, ...top.slice(0, -1).map(([x, y]) => [-x, y]).reverse()], [zt, zf], STONE, { fade: 9 });
  const front = line([-11, zf], [11, zf]), crown = [...top.slice(0, -1).map(([x, y]) => [-x, y]), top[3], ...top.slice(0, -1).reverse()];
  for (let k = 0; k + 1 < crown.length; k++) if (crown[k + 1][0] - crown[k][0] > 0.1) rake(p, crown[k], crown[k + 1], 0.8, [zf, zf + 0.5], TRIM, fine);
  for (const s of [-1, 1]) {
    // le due lesene che dividono la facciata in tre e le falde delle navate
    box(p, [s * C - 0.35, s * C + 0.35], [0, 20], [zf - 0.1, zf + 0.4], TRIM, { low: BASE });
    p.quad([s * 11.2, 17.05, zt], [s * 11.2, 17.05, zf], [s * C, 20.05, zf], [s * C, 20.05, zt], TILE);
    p.quad([s * (C + 0.4), 23, zt], [s * (C + 0.4), 23, zf], [0, H - 0.05, zf], [0, H - 0.05, zt], s > 0 ? TILE : shade(TILE, 0.9));
  }
  // finestre: l'occhio, le bifore e le monofore; i tre portali
  disc(p, front, 11, 24.6, 0.95, TRIM, 0.12, fine ? 12 : 6);
  disc(p, front, 11, 24.6, 0.65, DARK, 0.2, fine ? 10 : 5);
  const light2 = (u, y, r = 0.38) => { for (const d of [-0.45, 0.45]) arched(p, front, u + d, r, y, y + 1.8, { seg: fine ? 3 : 2, color: DARK, w: 0.15 }); };
  light2(11, 19.5);
  for (const u of [8.5, 11, 13.5]) light2(u, 15.5);
  for (const u of [3, 19]) light2(u, 14.5);
  for (const u of [2.5, 8, 14, 19.5]) arched(p, front, u, 0.55, 9.5, 11.6, { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
  for (const [u, r, h] of [[3.2, 1.1, 3.6], [11, 1.7, 5.4], [18.8, 1.1, 3.6]]) {
    if (fine) for (const d of [-1, 1]) arched(p, front, u + d * r * 1.3, r * 1.2, 4, 6.4, { seg: 6, color: shade(STONE, 0.9), w: 0.05 });
    arched(p, front, u, r * 1.45, 0, h + 0.4, { seg, color: TRIM, w: 0.1 });
    arched(p, front, u, r, 0, h, { seg, color: DOOR, w: 0.2 });
  }
  // il baldacchino del portale maggiore: timpano su due colonne
  p.tri(front(8.2, 7.4, 0.9), front(13.8, 7.4, 0.9), front(11, 10.4, 0.9), TRIM);
  p.tri(front(9.5, 7.6, 1), front(12.5, 7.6, 1), front(11, 9.2, 1), shade(STONE, 0.75));
  for (const u of [8.4, 13.6]) box(p, [u - 11.35, u - 10.65], [0, 7.5], [zf, zf + 1], TRIM, { low: BASE });
  // i fianchi: arcate profonde, loggetta e muro delle navatelle
  const n = m.arcate_fianco, z0 = zt, z1 = D - 9;
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([A, z1], [A, z0]) : line([-A, z0], [-A, z1]);
    openwork(p, f, { n, y0: 0, y1: 11.5, open: 0.74, spring: 6.4, rise: f.span / n * 0.37, seg, thick: 1.6, color: STONE, top: STONE });
    const back = s > 0 ? line([A - 1.6, z1], [A - 1.6, z0]) : line([-A + 1.6, z0], [-A + 1.6, z1]);
    wall(p, back, { y0: 0, y1: 11.5, color: SHADE });
    wall(p, f, { y0: 11.5, y1: 17, color: STONE, low: STONE });
    band(p, f, { y0: 11.5, y1: 12.1, out: 0.4, color: TRIM });
    for (let k = 0; k < (fine ? n * 4 : n); k++) arched(p, f, (k + 0.5) * f.span / (fine ? n * 4 : n), fine ? 0.5 : 1.4, 12.6, 14.4, { seg: 2, color: DARK, w: 0.1 });
    band(p, f, { y0: 16.4, y1: 17, out: 0.4, color: TRIM });
    plate(p, [[s * A, z1], [s * 11, z1], [s * 11, z0], [s * A, z0]], 17, shade(TILE, 0.92));
    wall(p, line([s * A, z1], [s * 11, z1]), { y0: 0, y1: 17, color: STONE });
  }
  // il transetto alto, col muro di fondo piatto
  const T = 17;
  box(p, [-T, T], [0, 23], [-D, zt], STONE, { low: shade(STONE, 0.76), top: null });
  roof(p, [-T, T], [-D, zt], [23, 27.5], { axis: "x", color: TILE, wall: STONE });
  const ends = faces([-T, T], [-D, zt]);
  for (const g of [ends.e, ends.w]) {
    for (const u of [0.28, 0.72]) arched(p, g, g.span * u, 1.9, 2, 9, { seg, color: shade(STONE, 0.72), w: 0.1 });
    for (const u of [0.33, 0.67]) arched(p, g, g.span * u, 0.7, 14, 17.5, { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
    disc(p, g, g.span / 2, 24.3, 0.7, DARK, 0.15, fine ? 8 : 5);
    wall(p, g, { y0: 22.4, y1: 23, w: 0.15, color: TRIM });
  }
  arched(p, ends.n, T, 1.8, 11, 16, { seg, color: DARK, w: 0.15 });
  if (fine) {
    for (let k = 0; k < 6; k++) arched(p, ends.n, 4 + k * 5.2, 2, 1, 8, { seg: 5, color: shade(STONE, 0.84) });
    for (const g of [ends.n, ends.s]) wall(p, g, { y0: 22.4, y1: 23, w: 0.15, color: TRIM });
  }
}, { turned: true });
