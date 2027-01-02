// Santuario di San Michele a Monte Sant'Angelo: l'alto campanile ottagonale, la facciata a timpano coi due grandi archi e l'atrio chiuso dalla cancellata.
import { band, box, cross, disc, drum, faces, line, openwork, plate, roof, shade, sides, wall, work } from "../parts.js";
import { DOOR, arched, mass, rake } from "../parts-chiese.js";

const STONE = "#e3dccb", TRIM = "#f3eee0", BASE = "#b6ac97", PAVE = "#d2c9b4", TILE = "#b8956f", DARK = "#463c31", IRON = "#3d3a37", PLASTER = "#e9e4d8";

export default work("santuario-di-san-michele-arcangelo", { larghezza_m: 34, profondita_m: 36, altezza_m: 27, facciata_larghezza_m: 14, facciata_m: 15, portali: 2, piani_campanile: 3 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const seg = fine ? 7 : 2, F = m.facciata_larghezza_m / 2, h = m.facciata_m, eave = h - 3.4;
  const fx = -W + F + 2.5, z = 0;                           // asse e filo della facciata
  // il selciato dell'atrio
  box(p, [-W, W], [0, 0.4], [-D, D], PAVE, { low: BASE, top: PAVE });
  // il portico: due archi acuti, i portali in fondo, il timpano
  const porch = line([fx - F, z], [fx + F, z]);
  openwork(p, porch, { n: m.portali, y0: 0.4, y1: eave, open: 0.72, spring: 6, rise: 3.6, keen: true, seg, thick: 2.4, color: STONE, top: STONE });
  const back = line([fx - F, z - 2.4], [fx + F, z - 2.4]);
  wall(p, back, { y0: 0.4, y1: eave, color: shade(STONE, 0.86) });
  for (let k = 0; k < m.portali; k++) {
    const u = (k + 0.5) * 2 * F / m.portali;
    arched(p, back, u, 2, 0.4, 3.8, { seg, keen: true, rise: 2.6, color: shade(TRIM, 0.95), w: 0.1 });
    arched(p, back, u, 1.3, 0.4, 3.6, { seg: 2, color: DOOR, w: 0.2 });
  }
  mass(p, [[fx - F, eave], [fx + F, eave], [fx, h - 0.1]], [z - 2.4, z], STONE);
  for (const [a, b] of [[[fx - F - 0.3, eave], [fx, h]], [[fx, h], [fx + F + 0.3, eave]]]) rake(p, a, b, 0.6, [z, z + 0.45], TRIM, fine);
  band(p, porch, { y0: eave - 0.4, y1: eave + 0.1, out: 0.3, color: TRIM });
  for (const u of [0.45, F, 2 * F - 0.45]) box(p, [fx - F + u - 0.45, fx - F + u + 0.45], [0.4, u === F ? 6.2 : eave], [z - 0.1, z + 0.35], TRIM, { low: BASE });
  // la nicchia con l'Arcangelo e i due tondi
  arched(p, porch, F, 0.9, eave + 0.4, eave + 1.6, { seg: fine ? 5 : 2, color: TRIM, w: 0.1 });
  arched(p, porch, F, 0.55, eave + 0.5, eave + 1.5, { seg: fine ? 4 : 2, color: DARK, w: 0.2 });
  box(p, [fx - 0.22, fx + 0.22], [eave + 0.5, eave + 1.7], [z + 0.25, z + 0.5], TRIM);
  for (const s of [-1, 1]) disc(p, porch, F + s * F * 0.5, eave + 0.8, 0.55, DARK, 0.15, fine ? 10 : 5);
  cross(p, [fx, z - 0.2], h - 0.2, h + 1.2, IRON, 0.45, 0.1);
  // il corpo dietro, coi tetti bassi e il piccolo campanile a vela
  box(p, [fx - F, fx + F], [0.4, eave], [-D + 4, z - 2.4], STONE, { top: null });
  roof(p, [fx - F, fx + F], [-D + 4, z - 2.4], [eave, h - 1], { axis: "z", color: TILE, wall: STONE });
  box(p, [fx + F, W - 2], [0.4, 9], [-D, -6], PLASTER, { low: BASE, top: shade(TILE, 1.05) });
  box(p, [fx - F - 2.5, fx - F], [0.4, 8], [-D, -3], PLASTER, { low: BASE, top: TILE });
  const vela = line([fx + F + 0.5, -9], [fx + F + 4.5, -9]);
  openwork(p, vela, { n: 1, y0: 9, y1: 13, open: 0.5, spring: 11, rise: 1, seg: fine ? 4 : 2, thick: 0.6, color: STONE });
  if (fine) for (const u of [fx + F + 3, fx + F + 7, fx + F + 10]) arched(p, line([fx + F, -6], [W - 2, -6]), u - fx - F, 0.7, 4, 6, { color: DARK });
  // la cancellata: pilastri di pietra e ferro scuro
  const fence = (a, b, n) => {
    const f = line(a, b);
    for (let k = 0; k <= n; k++) {
      const [x, , zz] = f(k * f.span / n, 0);
      box(p, [x - 0.45, x + 0.45], [0.4, 4.4], [zz - 0.45, zz + 0.45], TRIM, { low: BASE });
    }
    wall(p, f, { y0: 0.4, y1: 1.6, color: STONE });
    for (let u = 0.6; u < f.span; u += fine ? 0.8 : f.span) wall(p, f, { u0: u, u1: Math.min(f.span, u + (fine ? 0.14 : 0.1)), y0: 1.6, y1: 3.8, color: IRON });
    wall(p, f, { y0: 3.2, y1: 3.45, color: IRON });
  };
  fence([fx - F - 1.5, 13], [fx - F - 1.5, 0.5], 4);
  fence([fx - F - 1.5, 13], [fx - 3, 13], 2);
  fence([fx + 3, 13], [fx + F, 13], 1);
  // il campanile ottagonale: zoccolo, tre piani con le cornici, le aperture
  const tx = W - 5, tz = D - 12, R = 4.4;
  const tiers = [[0.4, 10.4, R], [10.4, 19.2, R * 0.93], [19.2, H - 0.6, R * 0.86]].slice(0, m.piani_campanile);
  drum(p, { x: tx, z: tz, n: 8, r0: R * 1.06, y0: 0.4, y1: 3, color: BASE });
  tiers.forEach(([y0, y1, r], k) => {
    drum(p, { x: tx, z: tz, n: 8, r0: r, y0, y1, color: STONE, low: shade(STONE, 0.86) });
    drum(p, { x: tx, z: tz, n: 8, r0: r + 0.45, y0: y1 - 0.6, y1: y1 + (k === tiers.length - 1 ? 0.6 : 0), color: TRIM, low: BASE });
    sides(8, r).forEach((f, i) => {
      if (i % 2 || (!fine && k === 0)) return;
      const g = (u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + tx, b, c + tz]; };
      const o = k === 2 ? [0.9, y0 + 1.6, y0 + 4.6] : k === 1 ? [0.75, y0 + 1.5, y0 + 3.4] : [0.55, y0 + 5, y0 + 6.5];
      arched(p, g, f.span / 2, o[0], o[1], o[2], { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
      if (fine && k) arched(p, g, f.span / 2, 0.12, o[1], o[2] + 0.3, { seg: 2, color: TRIM, w: 0.25 });
      if (k === 0 && i === 0) arched(p, g, f.span / 2, 0.75, 0.4, 2.6, { seg: 3, color: DOOR, w: 0.4 });
    });
  });
}, { turned: true });
