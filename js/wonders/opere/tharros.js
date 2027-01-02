// tharros: le due colonne bianche in piedi fra le rovine basse, la strada di basalto scuro, il mare dietro e la torre spagnola sul colle. Fronte verso +z (ovest), mare a est.
import { box, column, drum, jitter, plate, round, shade, slope, smooth, WATER, work } from "../parts.js";

const SAND = "#b9a67c", GREEN = "#7d9050", RUIN = "#cdbb96", BRICK = "#a8694d", BASALT = "#55524f", WHITE = "#eee7d6", TOWER = "#b39e7c";

export default work("tharros", { larghezza_m: 52, profondita_m: 40, altezza_m: 17, colonne: 2, colonna_m: 12 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, G = 1.2, shore = -Z + 9;
  // il mare dietro e il piano degli scavi
  p.land(() => box(p, [-X, X], [0, 0.35], [-Z, shore], WATER, { top: WATER }));
  box(p, [-X, X], [0, G], [shore, Z], SAND, { low: shade(SAND, 0.7), top: SAND });
  p.land(() => { for (const [x0, x1, z0, z1] of [[-X, -18, 4, Z], [10, X, 9, Z], [-16, -9, 13, Z]]) plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], G + 0.04, GREEN); });
  // il colle a sinistra con la torre di San Giovanni
  const cx = -X + 10.5, cz = -2.5, hill = 7;
  p.land(() => slope(p, { nx: fine ? 20 : 10, nz: fine ? 5 : 2, color: (x, y) => shade(y > 5.5 ? "#a09a72" : GREEN, 0.9 + 0.15 * jitter(Math.round(x))), at: (i, j) => {
    const n = fine ? 20 : 10, a = i / n * Math.PI * 2, t = j / (fine ? 5 : 2), r = 10.5 + (3.8 - 10.5) * t;
    return [cx + r * Math.sin(a), G + (hill - G) * smooth(t), cz + r * Math.cos(a) * 0.85];
  } }));
  drum(p, { x: cx, z: cz, n: fine ? 14 : 10, r0: 3.8, r1: 3.5, y0: hill - 0.2, y1: H - 1.2, color: TOWER, top: shade(TOWER, 0.9) });
  drum(p, { x: cx, z: cz, n: fine ? 14 : 10, r0: 3.8, y0: H - 1.2, y1: H - 0.5, color: shade(TOWER, 1.12), top: TOWER });
  box(p, [cx - 2, cx + 0.8], [H - 0.5, H], [cz - 1.3, cz + 1], TOWER);
  box(p, [cx - 0.6, cx + 0.6], [11.2, 12.8], [cz + 3.45, cz + 3.65], "#33281e");
  // le rovine: muretti a stanze
  const walls = (x0, x1, z0, z1, seed) => {
    const nx = fine ? Math.round((x1 - x0) / 4.4) : 2, nz = fine ? Math.round((z1 - z0) / 4.4) : 2, dx = (x1 - x0) / nx, dz = (z1 - z0) / nz;
    for (let i = 0; i <= nx; i++) for (let k = 0; k < nz; k++) {
      const s = seed + i * 13 + k * 7, x = x0 + i * dx;
      if (jitter(s) < 0.8) box(p, [x - 0.35, x + 0.35], [G, G + 0.7 + 1.5 * jitter(s + 1)], [z0 + k * dz, z0 + (k + 0.85) * dz], shade(jitter(s + 2) < 0.2 ? BRICK : RUIN, 0.85 + 0.25 * jitter(s + 3)));
    }
    for (let k = 0; k <= nz; k++) for (let i = 0; i < nx; i++) {
      const s = seed + i * 17 + k * 11 + 5, z = z0 + k * dz;
      if (jitter(s) < 0.72) box(p, [x0 + i * dx, x0 + (i + 0.85) * dx], [G, G + 0.6 + 1.3 * jitter(s + 1)], [z - 0.35, z + 0.35], shade(RUIN, 0.85 + 0.25 * jitter(s + 3)));
    }
  };
  walls(12, 25, -10, 7, 3);
  walls(-12, 10, -10, -4, 41);
  walls(-23, -12, 10, 18, 77);
  walls(2, 22, 11, 19, 129);
  // la strada lastricata di basalto, con la curva verso il colle
  for (const [a, b, c, d] of [[[-8, Z], [-3.5, Z], [-6, 7], [-10, 7]], [[-10, 7], [-6, 7], [-6, -2], [-9.5, -2]], [[-5, 10], [-5, 6.6], [13, 4], [13, 7.4]], [[13, 7.4], [13, 4], [X, 6], [X, 9.4]]]) {
    p.quad([a[0], G + 0.1, a[1]], [b[0], G + 0.1, b[1]], [c[0], G + 0.1, c[1]], [d[0], G + 0.1, d[1]], BASALT);
  }
  // le due colonne sul loro podio: la sinistra col capitello
  box(p, [-4.6, 8.4], [G, G + 0.8], [-1, 4], RUIN, { top: shade(RUIN, 0.92) });
  for (let k = 0; k < m.colonne; k++) {
    const x = k ? 5.6 : -1.6, base = G + 0.8, y1 = base + (k ? m.colonna_m - 0.4 : m.colonna_m);
    box(p, [x - 1.35, x + 1.35], [base, base + 0.5], [0.15, 2.85], WHITE);
    column(p, x, 1.5, { y0: base + 0.5, y1, r0: 1.05, r1: 0.88, n: fine ? 12 : 6, flute: fine ? 0.82 : 0.9, cap: k ? null : [1.35, 1, 0.45], color: WHITE });
    if (k) drum(p, { x, z: 1.5, n: fine ? 12 : 6, r0: 0.88, y0: y1 - 0.01, y1, color: WHITE });
  }
  // blocchi caduti
  if (fine) for (let k = 0; k < 24; k++) {
    const x = -8 + 22 * jitter(k * 3), z = -2 + 11 * jitter(k * 5), s = 0.3 + 0.4 * jitter(k * 7);
    if (x < -5 || x > 9 || z > 4.4 || z < -1.4) box(p, [x - s, x + s], [G, G + s * 1.2], [z - s * 0.7, z + s * 0.7], shade(RUIN, 0.9 + 0.2 * jitter(k)));
  }
}, { turned: true });
