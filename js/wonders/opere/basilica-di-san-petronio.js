// basilica-di-san-petronio: la facciata a gradoni rimasta a metà, marmo bianco e rosa in basso e mattoni scuri sopra, il corpo
// lunghissimo coi finestroni delle cappelle e il campanile dietro. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni
// sono in parts.js.
import { box, drum, line, pane, shade, wall, work } from "../parts.js";
import { arched, mass } from "../parts-chiese.js";

export default work("basilica-di-san-petronio", {
  lunghezza_m: 134.1, larghezza_m: 65.8, facciata_m: 51, altezza_m: 65, finestroni_lato: 11,
}, (p, fine, m) => {
  const BRICK = "#a8735a", FLANK = "#b27b58", PLASTER = "#d2a273", MARBLE = "#f7f2e8", PINK = "#dfa08a", TILE = "#a9624a", DARK = "#33261f", GLASS = "#4a4750";
  const H = m.facciata_m, Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, zF = Z - 0.9, zB = -Z + 13, n = m.finestroni_lato;
  const C = 31.5, A = 21, N = 11.6, MARB = 17.5;       // mezze larghezze di cappelle, navatelle, navata e quota del marmo

  // corpo: cappelle, navatelle e navata, ognuna più alta, coi tetti
  const level = (half, y0, y1, color) => {
    for (const s of [-1, 1]) {
      const f = s < 0 ? line([-half, zB], [-half, zF - 1]) : line([half, zF - 1], [half, zB]);
      wall(p, f, { y0, y1, color });
    }
    p.quad([-half, y0, zB], [half, y0, zB], [half, y1, zB], [-half, y1, zB], color);
  };
  const slope = (x0, y0, x1, y1, color) => {
    for (const s of [-1, 1]) p.quad([s * x0, y0, zF - 1], [s * x0, y0, zB], [s * x1, y1, zB], [s * x1, y1, zF - 1], color);
  };
  level(C, 0, 21, FLANK);
  slope(C, 21, A, 24, TILE);
  level(A, 21, 30, FLANK);
  slope(A, 30, N, 33.5, TILE);
  level(N, 30, 45, PLASTER);
  slope(N + 0.6, 45, 0, H - 1, shade(TILE, 1.05));
  p.tri([-N, 45, zB], [N, 45, zB], [0, H - 1, zB], PLASTER);
  for (const [x0, x1, y0, y1] of [[A, C, 21, 24], [N, A, 30, 33.5]]) {
    for (const s of [-1, 1]) p.quad([s * x0, y0, zB], [s * x1, y0, zB], [s * x1, y0, zB], [s * x0, y1, zB], BRICK);
  }

  // fianchi: contrafforti fra un finestrone e l'altro, e in alto le lesene della navata
  const step = (zF - 1 - zB) / n;
  for (const s of [-1, 1]) {
    const f = s < 0 ? line([-C, zB], [-C, zF - 1]) : line([C, zF - 1], [C, zB]);
    for (let k = 0; k <= n; k++) {
      const z = zB + k * step, w = fine ? 1.5 : 1.8;
      box(p, s < 0 ? [-X, -C] : [C, X], [0, 20], [Math.max(zB, z - w / 2), Math.min(zF - 1, z + w / 2)], shade(FLANK, 1.05), { top: MARBLE });
      if (fine) box(p, s < 0 ? [-N - 1, -N] : [N, N + 1], [33, 45.6], [Math.max(zB, z - 0.6), Math.min(zF - 1, z + 0.6)], shade(PLASTER, 0.82));
    }
    if (fine) for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      arched(p, f, u, step * 0.31, 6, 15, { keen: true, color: MARBLE, w: 0.08 });
      arched(p, f, u, step * 0.22, 7, 15, { keen: true, color: GLASS, w: 0.16 });
      pane(p, f, u, step * 0.5, 0, 4, MARBLE, 0.24);
      pane(p, f, u, step * 0.5, 1.2, 2.4, PINK, 0.3);
    } else for (let k = 0; k < n; k++) {
      pane(p, f, (k + 0.5) * step, step * 0.25, 7, 17, GLASS, 0.1);
      pane(p, f, (k + 0.5) * step, step * 0.5, 0, 4, MARBLE, 0.2);
    }
  }

  // abside poligonale in fondo
  const apse = [[-N, zB], [-9, zB - 8], [-4, -Z], [4, -Z], [9, zB - 8], [N, zB]];
  for (let k = 0; k + 1 < apse.length; k++) {
    const f = line(apse[k + 1], apse[k]);
    wall(p, f, { y0: 0, y1: 36, color: FLANK });
    if (fine) arched(p, f, f.span / 2, 1.2, 14, 28, { color: GLASS });
  }
  for (let k = 0; k + 1 < apse.length; k++) p.tri([apse[k][0], 36, apse[k][1]], [apse[k + 1][0], 36, apse[k + 1][1]], [0, 42, zB], TILE);

  // facciata: lo schermo a gradoni, marmo in basso e mattoni sopra
  const half = 30;
  mass(p, [[-half, MARB], [half, MARB], [half, 22.5], [A, 25], [A, 34], [N, 37.5], [N, 46.5], [0, H], [-N, 46.5], [-N, 37.5], [-A, 34], [-A, 25], [-half, 22.5]],
    [zF - 2, zF], BRICK, { fade: 1 });
  box(p, [-half, half], [0, MARB], [zF - 2, zF], MARBLE, { low: shade(PINK, 0.95), top: shade(MARBLE, 0.9) });
  const front = line([-half, zF], [half, zF]);
  pane(p, front, half, half, 0, 1.8, PINK, 0.08);
  pane(p, front, half, half, MARB - 1.1, MARB - 0.3, PINK, 0.08);
  // pilastri che dividono le parti della facciata
  for (const x of [-half + 0.6, -A, -N, N, A, half - 0.6]) {
    const top = Math.abs(x) < 12 ? 46 : Math.abs(x) < 22 ? 33.5 : 22;
    pane(p, front, half + x, 0.9, MARB, top, shade(BRICK, 0.78), 0.1);
    pane(p, front, half + x, 0.9, 0, MARB, shade(MARBLE, 1.05), 0.12);
    if (fine) for (const y of [4, 10]) pane(p, front, half + x, 0.5, y, y + 3.6, PINK, 0.2);
  }
  // finestrone centrale, i due archi ciechi e i tre portali
  arched(p, front, half, 3, 27, 39.5, { keen: true, color: shade(BRICK, 1.35), w: 0.12 });
  arched(p, front, half, 2.2, 28, 39, { keen: true, color: GLASS, w: 0.2 });
  if (fine) for (const s of [-1, 1]) arched(p, front, half + s * (A + N) / 2, 3.8, MARB, 21, { color: shade(BRICK, 0.72), w: 0.14 });
  for (const [x, w, y] of [[0, 3.4, 10], [-16.3, 2.4, 7.2], [16.3, 2.4, 7.2]]) {
    const u = half + x;
    p.tri(front(u - w * 1.7, y + w * 1.2, 0.16), front(u + w * 1.7, y + w * 1.2, 0.16), front(u, y + w * 3.1, 0.16), shade(MARBLE, 0.93));
    arched(p, front, u, w * 1.45, 0, y, { seg: fine ? 6 : 3, color: shade(MARBLE, 1.06), w: 0.22 });
    arched(p, front, u, w, 0, y - 0.6, { seg: fine ? 5 : 2, color: DARK, w: 0.32 });
  }
  if (fine) for (const s of [-1, 1]) for (const x of [6.4, 9, 23.5, 26.5]) {
    pane(p, front, half + s * x, 0.8, 4, 8.5, PINK, 0.14);
    pane(p, front, half + s * x, 0.8, 10, 15, PINK, 0.14);
  }

  // campanile, dietro sul fianco destro di chi guarda la facciata
  const cx = 17, cz = zB + 7, r = 5.4;
  box(p, [cx - r, cx + r], [0, 58], [cz - r, cz + r], "#9a624a", { top: shade(PLASTER, 0.9) });
  box(p, [cx - r - 0.7, cx + r + 0.7], [58, 59.6], [cz - r - 0.7, cz + r + 0.7], PLASTER);
  drum(p, { x: cx, z: cz, n: 4, r0: (r + 0.4) * Math.SQRT2, r1: 0, y0: 59.6, y1: m.altezza_m, color: TILE });
  for (const f of [line([cx - r, cz + r], [cx + r, cz + r]), line([cx + r, cz + r], [cx + r, cz - r]), line([cx + r, cz - r], [cx - r, cz - r]),
    line([cx - r, cz - r], [cx - r, cz + r])]) {
    for (const s of fine ? [-1, 1] : [0]) arched(p, f, r + s * 1.9, s ? 1.3 : 2.8, 47, 53.5, { seg: fine ? 4 : 2, color: DARK });
  }
}, { turned: true });
