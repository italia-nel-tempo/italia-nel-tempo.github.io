// Cattedrale di Trani: chiesa alta e chiarissima sul mare, tre absidi slanciate sul transetto, il campanile a destra con l'arco aperto al piede e la scala a due rampe.
import { arcade, box, disc, faces, line, openwork, plate, roof, rose, shade, sides, wall, work, drum, cross } from "../parts.js";
import { DOOR, arched, mass, rake } from "../parts-chiese.js";

const STONE = "#e7dfcb", TRIM = "#f4eedf", BASE = "#c9bda4", TILE = "#a99a7c", DARK = "#4e4438";

export default work("cattedrale-di-trani", { larghezza_m: 32, profondita_m: 66, altezza_m: 59, absidi: 3, piani_campanile: 5 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const seg = fine ? 6 : 2, base = 5;
  const cx = -3, Z = D - 3;                                 // asse della chiesa e filo della facciata
  const zt = -D + 14, za = -D + 4;                          // il transetto, da zt al filo absidale za
  // il corpo: facciata a salienti sopra il piano rialzato
  const top = [[11, 20], [6, 23], [6, 29], [0, 33]];
  const prof = [[-11, 0], [11, 0], ...top, ...top.slice(0, -1).map(([x, y]) => [-x, y]).reverse()].map(([x, y]) => [x + cx, y]);
  mass(p, prof, [zt, Z], STONE, { fade: 8 });
  for (const s of [-1, 1]) {
    p.quad([cx + s * 11.2, 20.05, zt], [cx + s * 11.2, 20.05, Z], [cx + s * 6, 23.15, Z], [cx + s * 6, 23.15, zt], TILE);
    p.quad([cx + s * 6.3, 29, zt], [cx + s * 6.3, 29, Z], [cx, 33, Z], [cx, 33, zt], s > 0 ? TILE : shade(TILE, 0.9));
  }
  const crown = [...top.slice(0, -1).map(([x, y]) => [cx - x, y]), [cx, 33], ...top.slice(0, -1).reverse().map(([x, y]) => [cx + x, y])];
  for (let k = 0; k + 1 < crown.length; k++) if (crown[k + 1][0] - crown[k][0] > 0.1) rake(p, crown[k], crown[k + 1], 0.7, [Z, Z + 0.4], TRIM, fine);
  const front = line([cx - 11, Z], [cx + 11, Z]);
  rose(p, front, 11, 23.5, 2.7, { stone: BASE, n: fine ? 12 : 4, seg: fine ? 14 : 6, dark: DARK });
  for (const u of [3.4, 11, 18.6]) arched(p, front, u, u === 11 ? 1.5 : 1.1, 15.2, 17.4, { seg, color: DARK, w: 0.15 });
  arched(p, front, 11, 0.6, 27.5, 29, { seg: 2, color: DARK, w: 0.15 });
  for (let k = 0; k < (fine ? 9 : 3); k++) {
    const u = 1.4 + k * (fine ? 2.4 : 9.6);
    if (Math.abs(u - 11) > 2) arched(p, front, u, fine ? 0.95 : 1.6, base, base + 2.6, { seg: fine ? 4 : 2, color: BASE, w: 0.1 });
  }
  arched(p, front, 11, 2.5, base, 9.8, { seg, color: TRIM, w: 0.1 });
  arched(p, front, 11, 1.8, base, 9.4, { seg, color: "#47604f", w: 0.2 });
  // i fianchi: arcate cieche profonde e finestrelle
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([cx + 11, Z - 1], [cx + 11, zt]) : line([cx - 11, zt], [cx - 11, Z - 1]);
    for (let k = 0; k < 6; k++) {
      arched(p, f, (k + 0.5) * f.span / 6, f.span / 6 * 0.4, base, 10.5, { seg: fine ? 5 : 2, color: shade(STONE, 0.7), w: 0.1 });
      if (fine) for (const d of [-0.7, 0, 0.7]) arched(p, f, (k + 0.5) * f.span / 6 + d * 1.2, 0.4, 14.5, 16, { seg: 2, color: DARK, w: 0.1 });
    }
    wall(p, f, { y0: 19.2, y1: 20, w: 0.2, color: TRIM });
  }
  // il transetto, più alto della navata e più largo
  const x0 = cx - 13, x1 = cx + 13;
  box(p, [x0, x1], [0, 31], [za, zt], STONE, { low: shade(STONE, 0.78), top: null });
  roof(p, [x0, x1], [za, zt], [31, 36], { axis: "x", color: TILE, wall: STONE });
  const t = faces([x0, x1], [za, zt]);
  for (const g of [t.e, t.w]) {
    rose(p, g, g.span / 2, 27, 2.2, { stone: BASE, n: fine ? 12 : 4, seg: fine ? 12 : 6, dark: DARK });
    for (const d of [-1.8, 1.8]) arched(p, g, g.span / 2 + d, 0.9, 17, 21, { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
  }
  for (const g of t) wall(p, g, { y0: 30, y1: 31, w: 0.35, color: TRIM });
  for (const u of [4, t.n.span - 4]) arched(p, t.n, u, 0.7, 22, 25, { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
  // le absidi, verso il mare
  const apses = [[0, 4, 27], [-9.5, 2.3, 21], [9.5, 2.3, 21]].slice(0, m.absidi);
  for (const [dx, r, h] of apses) {
    const n = fine ? 10 : 5, at = (k, rr, y) => [cx + dx - rr * Math.sin(k / n * Math.PI - Math.PI / 2), y, za - rr * Math.cos(k / n * Math.PI - Math.PI / 2)];
    for (let k = 0; k < n; k++) {
      p.quad(at(k, r, 0), at(k + 1, r, 0), at(k + 1, r, h), at(k, r, h), [shade(STONE, 0.78), shade(STONE, 0.78), STONE, STONE]);
      p.tri(at(k, r + 0.3, h), at(k + 1, r + 0.3, h), [cx + dx, h + r * 0.5, za], TILE);
    }
    const f = line([cx + dx + 0.6, za - r], [cx + dx - 0.6, za - r]);
    arched(p, f, 0.6, dx ? 0.45 : 0.9, h * 0.5, h * 0.68, { seg: fine ? 4 : 2, color: DARK, w: 0.15 });
  }
  // il piano rialzato e la scala a due rampe con l'arco sotto il ripiano
  const porch = line([cx - 11, Z + 3], [cx + 11, Z + 3]);
  openwork(p, porch, { u0: 7, u1: 15, n: 1, y0: 0, y1: base, open: 0.72, spring: 1.2, rise: 2.8, seg, thick: 0.8, color: TRIM, top: null });
  box(p, [cx - 4, cx + 4], [base - 0.4, base], [Z, Z + 3], TRIM, { low: BASE });
  box(p, [cx - 4, cx + 4], [0, base - 0.4], [Z, Z + 0.2], DARK);
  for (const s of [-1, 1]) {
    mass(p, (s > 0 ? [[4, 0], [12, 0], [4, base]] : [[-12, 0], [-4, 0], [-4, base]]).map(([x, y]) => [x + cx, y]), [Z, Z + 3], TRIM, { fade: 3 });
    p.quad([cx + s * 12, 0.05, Z], [cx + s * 12, 0.05, Z + 3], [cx + s * 4, base + 0.05, Z + 3], [cx + s * 4, base + 0.05, Z], BASE);
    if (fine) arched(p, porch, 11 + s * 6, 0.8, 0, 1.2, { seg: 4, color: DARK, w: 0.1 });
  }
  // il campanile, a destra: il piede è un arco passante
  const tx = W - 5.1, tz = Z - 5, r = 4.6, shaft = 49;
  const tf = [line([tx - r, tz + r], [tx + r, tz + r]), line([tx + r, tz - r], [tx - r, tz - r])];
  for (const f of tf) openwork(p, f, { n: 1, y0: 0, y1: 13, open: 0.6, spring: 6.5, rise: 4.6, keen: true, seg, thick: 0.6, color: STONE, top: null });
  const flanks = [line([tx + r, tz + r], [tx + r, tz - r]), line([tx - r, tz - r], [tx - r, tz + r])];
  for (const f of flanks) wall(p, f, { y0: 0, y1: 13, color: STONE });
  box(p, [tx - r, tx + r], [13, shaft], [tz - r, tz + r], STONE, { low: STONE, top: TILE });
  const storeys = (shaft - 13) / m.piani_campanile, lights = [2, 2, 3, 4, 6];
  for (const f of [tf[0], tf[1], ...flanks]) for (let k = 0; k < m.piani_campanile; k++) {
    const y = 13 + k * storeys, n = fine ? lights[k] : 1, step = fine ? 0.95 : 0, half = fine ? 0.34 : 0.3 * lights[k];
    for (let i = 0; i < n; i++) arched(p, f, r + (i - (n - 1) / 2) * step, half, y + 2.2, y + 4.2 + k * 0.2, { seg: fine ? 3 : 2, color: DARK, w: 0.15 });
    wall(p, f, { y0: y - 0.3, y1: y + 0.25, w: 0.25, color: TRIM });
  }
  box(p, [tx - r - 0.5, tx + r + 0.5], [shaft - 0.7, shaft], [tz - r - 0.5, tz + r + 0.5], TRIM, { low: BASE });
  drum(p, { x: tx, z: tz, n: 8, r0: 3, y0: shaft, y1: shaft + 3.5, color: STONE, top: null });
  for (const f of sides(fine ? 8 : 4, 2.75)) {
    const g = (u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + tx, b, c + tz]; };
    arched(p, g, f.span / 2, 0.45, shaft + 0.8, shaft + 2.2, { seg: 2, color: DARK, w: 0.2 });
  }
  drum(p, { x: tx, z: tz, n: 8, r0: 3.3, r1: 0, y0: shaft + 3.5, y1: H - 1.5, color: BASE });
  cross(p, [tx, tz], H - 2, H, "#6a5d48", 0.5, 0.14);
}, { turned: true });
