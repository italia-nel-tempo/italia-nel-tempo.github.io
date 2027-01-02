// su-nuraxi: la rovina di basalto, col mastio mozzo al centro del bastione a quattro torri, le sette torri basse
// dell'antemurale e il labirinto di muretti tondi del villaggio. Il nord è −z, come nel mondo.
import { moved, TAU, plate, shade, work } from "../parts.js";

const BASALT = "#877d6f", TOP = "#b3a78f", WALL = "#8a8070", WALLTOP = "#c0b298", EARTH = "#c4ae82", DARK = "#3d362e";

// I muretti del villaggio [x, z, x, z, …] in metri dal centro del bastione, dalle vie di OpenStreetMap (ODbL) semplificate.
const WALLS = [
  [16, 21, 25.1, 9.2],
  [8, -25.6, 18.6, -16.4],
  [-10.2, -20.6, 4.1, -26.8],
  [37.1, -11.4, 37.8, -12.8, 41.4, -14, 42.3, -15.3, 42.2, -18.4, 39.9, -20.6, 38.3, -20.9, 35.5, -19.6, 34.3, -16.7, 34.7, -15.1, 36.4, -13.3],
  [56.8, -30.7, 60.6, -34.4, 64.6, -33.1, 64.5, -29.9, 58.9, -25.4, 54.6, -27.3, 56.8, -30.7, 56.8, -30.7],
  [54.1, 18.6, 56.2, 16.3, 58.7, 16.4, 59.9, 18.8, 59.8, 20.7, 57.5, 23.1],
  [52.3, 41.3, 51.1, 39.2, 54.6, 35.7, 61.4, 35.7, 64.4, 37.1, 63.9, 41.2, 58.5, 43.3],
  [32.2, 5, 34.7, 4.4, 40.3, 5.9, 41.3, 13.8, 40.5, 16.1, 32.7, 17, 29.5, 14.9],
  [69.8, 30.2, 67.9, 29.7, 66.7, 28.2, 66.7, 26.3, 67.8, 24.8, 69.6, 24.4, 71.3, 25.1, 72.3, 26.6, 72.1, 28.5, 70.8, 29.9, 69.8, 30.2],
  [57.2, -1.5, 55.2, -2, 54, -3.5, 54.1, -5.4, 55.2, -6.9, 57, -7.4, 58.7, -6.7, 59.7, -5.1, 59.5, -3.3, 58.1, -1.8, 57.2, -1.5],
  [48.7, 17.3, 46.8, 16.8, 45.5, 15.3, 45.6, 13.4, 46.7, 11.9, 48.5, 11.4, 50.2, 12.1, 51.2, 13.7, 51, 15.5, 49.6, 17, 48.7, 17.3],
  [51.5, 32.3, 54, 29.9],
  [60.9, 26.5, 60.6, 28.2, 61.2, 29.1],
  [51.9, 21.2, 54.3, 20.7],
  [46.5, 27.7, 45.2, 31.7],
  [62.4, 20.5, 60.9, 24.7],
  [56, 28.6, 59.2, 25],
  [46.5, 25.5, 48, 23.4, 46.5, 21.1],
  [47.7, 33.5, 49.7, 29.7, 49.4, 28.2, 47.8, 26.8],
  [55.1, 22.2, 55.5, 25, 53.7, 26.3],
  [42.2, 24.2, 44.4, 28.2, 43.7, 29.2],
  [55.1, 38.8, 55.7, 36.8, 57.2, 37.1, 58, 38.8, 56.5, 41.4],
  [14.3, -30.7, 13.4, -31.7, 10.5, -30.2],
  [11.8, -27.4, 14.2, -26.6, 15.1, -27, 15.8, -29.2, 14.7, -30.2],
  [16, -22.3, 13.7, -22.2, 13.1, -23, 14.3, -25.2, 16.5, -25, 17.5, -23.9, 17, -22.9],
  [18.2, -20.8, 20.6, -18.3, 22.8, -17.5, 24.5, -18.6, 24.5, -20.8, 23.6, -21.9],
  [23.7, -23.9, 19.8, -19.8],
  [21.2, -25.1, 25.5, -23, 25.1, -22.1],
  [18.4, -24.7, 20.6, -25.3],
  [23.7, -26.9, 23.5, -28.8, 22, -29.9, 20.1, -29.4, 19.4, -27.7],
  [19.4, -27.7, 23.4, -25.9],
  [26.2, -27.4, 26, -24.2, 29.8, -23.6, 31, -25],
  [31.1, -26.1, 31.3, -28.1, 30.6, -28.9, 28.4, -29.2, 26.7, -28.4],
  [21.9, 4.7, 22.3, 6.4, 24.8, 5.9, 24.7, 3.5],
  [14.7, 13.5, 16.2, 11.3, 18.5, 10.3, 20.3, 9.8, 23.6, 11.2],
  [20.5, 5.7, 22.7, 8.2, 22, 9.1, 17.5, 9.2, 14.4, 11.3],
  [18.3, 4.2, 19.7, 4.7],
  [24.5, -0.5, 24.6, 2.6, 20.6, 3.7],
  [20, 0.2, 26.1, -0.7],
  [35.9, 10.1, 37.5, 10, 37.5, 11.2],
  [30.9, 12.5, 30.2, 10.3],
  [31, 12.3, 33.8, 10.5],
  [32.1, 13.3, 33.3, 12.2, 34.9, 12.8, 35, 15.8],
  [30.8, 14.6, 31.5, 13.6],
  [35.3, 13.1, 38.5, 12.8, 38.1, 15.2, 32.8, 15.7, 30.3, 14.3],
  [37.6, 11.8, 41.4, 11.4],
  [36.8, 8.6, 40.7, 7.3],
  [34.9, 9.1, 35.9, 8.9, 37.1, 4.7],
  [33.7, 4.6, 32.5, 8.7, 34, 9.2],
  [29.5, 21.5, 30.9, 20.5],
  [21.1, 18.5, 23, 20],
  [21.4, 23, 22.6, 21.4],
  [19.4, 21.8, 23.1, 24.9],
  [21.3, 29.1, 24, 23.8],
  [25.7, 22.3, 27.1, 22.6, 27.2, 24.9, 24.4, 26.4],
  [23.3, 19.1, 22.8, 20.8, 24.9, 22, 24.3, 23.4],
  [26.5, 12.8, 24.9, 11.7, 26.1, 10.2],
  [23.3, 14.3, 25.9, 16.1, 27.5, 14.4, 26.9, 13.1],
  [28.3, 16.4, 27.7, 17.8, 23.9, 18.3, 22.5, 17],
  [30.1, 23.2, 33.9, 26.3, 35.9, 23, 34.8, 22.4],
  [33.2, 20, 34.2, 20.6, 34.2, 21.5, 31.5, 24.2],
  [29.5, 21.5, 29.1, 19.7, 29.9, 18.5, 32.6, 19.7],
  [29, 15.8, 28.1, 20.4, 29.1, 22.9],
  [64.5, 39.2, 68.2, 42.6],
  [68.8, 30.1, 76.7, 36.8],
  [67.1, 37.3, 70.3, 37.7, 72.6, 36.4, 69.5, 33.7],
  [64.7, 34.8, 67.2, 32],
  [53, 33.6, 54.5, 34.3, 59.9, 33.7, 63.6, 34.6],
  [-4.4, -23.9, -5.5, -28.7, -5.2, -30.7],
  [-8.2, -29.8, -10.4, -29.7, -9, -22.4],
  [-5.6, -31.5, -9.1, -31.3],
  [-3.9, -33.9, 5.2, -38.7, 6.3, -38.4, 7.1, -36.8, 5, -36, 4.2, -33.5],
  [8.6, -4.5, 9.7, -4.7, 9.1, -8.2, 9.8, -8.6, 12.1, -5, 11.1, -4.9],
  [10.5, -9, 14.1, -9.4, 15.8, -7.8, 15.2, -5.9, 13.1, -5.5, 10.5, -9],
  [4.6, -22.2, 4.9, -24.9],
  [11, -16.7, 14.3, -18],
  [8.8, -20.2, 10.9, -22.3],
  [1, -21.8, 4.6, -22.2, 8.4, -20.6, 11, -16.7, 10.8, -12.1],
  [7.3, -25, 6.4, -21.8],
  [39.5, -31.3, 42.2, -33.3, 42.1, -35.6],
  [36.3, -32.1, 38.9, -31.3],
  [36.1, -32.9, 36.3, -35, 39.7, -36.4, 39.2, -39.1, 37.5, -40.5],
  [36.3, -40.6, 35, -39.2, 35.1, -36.1],
  [22.9, -8.8, 27.7, -7.8, 27.9, -8.8],
  [24.7, -13.1, 28.4, -12.3, 28, -9.5],
  [31.4, -19.2, 31.6, -20.9, 28.1, -22.7, 26.7, -22.4, 25.7, -18, 23.1, -15.6],
  [34.7, -26.5, 34.7, -25, 33.1, -24.6, 31.7, -22.6, 32.9, -21.5],
  [33.5, -20.8, 34.8, -20.6, 37.1, -21.9, 38.2, -23.5, 38.1, -25.1, 36.1, -26.4],
  [27.9, -15.8, 32.5, -18.4],
  [28.7, -7.9, 30.7, -7.4, 31.3, -11.2, 33.8, -14.1],
  [41.7, -2.4, 42.8, -5, 48.9, -5.7, 48.9, -4.1],
  [37.8, -5.1, 38.6, -4.9, 40.1, -10.1, 42, -10.9],
  [42.4, -12.5, 39.5, -2.6],
  [43.6, -11, 46.1, -10.6, 47.3, -13.7],
  [47.6, -15.7, 47.9, -17.7, 44.8, -18.1, 43, -8.9, 43.6, -6.7, 46.1, -7],
  [56, 4.9, 57, 3.2],
  [50.6, 8.9, 51.8, 6.2, 55, 6.7, 55.8, 5.5],
  [48.2, 6.3, 50.8, 7.6],
  [49.4, 3.2, 49.2, 4.8, 47.5, 7],
  [43.9, 2.2, 47.3, 1, 51.2, 1.6, 54.4, 0.9],
  [72.4, 27.6, 73.5, 25.8, 75.9, 25.5, 77.2, 25.9, 79.3, 28.5],
];
// il perimetro del bastione (OpenStreetMap, relazione 4599372) e il cortile
const BASTION = [-9.7, -5.9, -2.3, -12.1, -3.3, -14.2, -2.9, -16.7, -1.8, -18.6, 2.1, -20.4, 6.4, -19.5, 9, -17.1, 9.6, -14.8, 9.4, -11.7, 7.1, -8.8, 9.2, -2.6,
  11.9, -3.5, 14.6, -3.5, 16.2, -2.8, 17.5, -1.4, 18.6, 0.9, 18.3, 4.2, 17.3, 6.4, 13.6, 9.5, 11.5, 9.9, 7.8, 8.9, 5.5, 11.2, 4.8, 15.3, 3.4, 18.4, 0.9, 19.5,
  -2.2, 19.6, -7, 17, -8.2, 14.9, -8, 13.1, -6.1, 10.5, -9.8, 4.2, -13.7, 4, -16.1, 2.8, -17, 1.5, -17.2, -1.7, -15.8, -5.4, -14.5, -6.3, -11, -6.5];
const COURT = [-5.5, 1, -3.9, 4.7, -2.2, 7.4, -0.5, 7.3, 1.2, 7, 2.8, 4.9, 2, 2, 0.6, 1.1, -1.8, 1, -3.5, -0.3, -5.1, 0.1];
// le torri del bastione (nord, ovest, est, sud), le sette dell'antemurale [x, z, raggio] e i tratti di cortina
const TOWERS = [[2, -14.2], [-12, -1.4], [11.3, 2.4], [-1.6, 13.6]];
const OUTWORKS = [[-13.7, -19, 3.8], [6.9, -29.2, 3.7], [20.3, -12.7, 4.1], [28, 7.1, 3.7], [16.4, 25.1, 4.1], [7.9, 22, 3.5], [-11.5, 23.3, 3.3]];
const RAMPARTS = [[-10.2, -20.6, 4.1, -26.8], [8, -25.6, 18.6, -16.4], [25.1, 9.2, 16, 21],
  [-16.9, -16.3, -19.2, -14.3, -22.5, -1.8, -22.9, 1.4, -21.8, 5.7, -10, 21.9], [-8.6, 23.1, 4.4, 23.3]];
// le capanne a ponente, dalla pianta della Fondazione Barumini
const HUTS = [[-26.5, -18.7], [-20.9, -17.1], [-12.2, -14.1], [-11.5, -9.6], [-10.7, -23.7], [-8, -19.5], [-23.2, -12.7], [-23.8, -8], [-28.9, -7.5], [-25.1, 0.1],
  [-21, 0.3], [-20.3, 3.3], [-18.3, 6.9], [-15.3, 10.8], [-12.4, 14.5], [-9.9, 18.2], [-13.5, 8], [-5.5, -22.5], [-22.9, -20], [-27.5, 4.5], [-23, 10.5]];

const pairs = flat => Array.from({ length: flat.length / 2 }, (_, i) => [flat[2 * i], flat[2 * i + 1]]);
// numero fra 0 e 1, sempre lo stesso per lo stesso indice
const noise = k => { const v = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

export default work("su-nuraxi", {
  bastione_larghezza_m: 36, bastione_profondita_m: 40, villaggio_larghezza_m: 111, villaggio_profondita_m: 84, altezza_m: 14, altezza_torri_m: 8,
  torri_bastione: 4, torri_antemurale: 7,
}, (p, fine, m) => p.within(moved(-24.2, 0, -7.9), () => {
  const H = m.altezza_m, TH = m.altezza_torri_m, TERRACE = 6.2;
  let seed = 0;
  const stone = (color, spread = 0.5) => shade(color, 1 - spread / 2 + spread * noise(seed++));
  // parete di massi fra due spigoli in basso (a, b) e due in alto (c sopra a, d sopra b), a filari
  const masonry = (a, b, c, d, rows, cols, color = BASALT) => {
    const at = (u, v) => [0, 1, 2].map(i => (a[i] + (b[i] - a[i]) * u) * (1 - v) + (c[i] + (d[i] - c[i]) * u) * v);
    if (!fine) { rows = 1; cols = 1; }
    for (let j = 0; j < rows; j++) {
      const shift = j % 2 ? 0.5 / cols : 0;
      for (let k = 0; k < cols + (shift ? 1 : 0); k++) {
        const u0 = Math.max(0, k / cols - shift), u1 = Math.min(1, (k + 1) / cols - shift);
        p.quad(at(u0, j / rows), at(u1, j / rows), at(u1, (j + 1) / rows), at(u0, (j + 1) / rows), stone(color));
      }
    }
  };
  const ring = (x, z, r, n, y) => Array.from({ length: n }, (_, k) => [x + r * Math.sin(TAU * k / n), y, z + r * Math.cos(TAU * k / n)]);
  // torre mozza: tronco di cono di massi, la cima diroccata, la camera scura in mezzo
  const tower = (x, z, r0, r1, high, n, rows, ragged, hole) => {
    const bottom = ring(x, z, r0, n, 0), tops = ring(x, z, r1, n, high).map((q, k) => [q[0], high - (k % 3 ? ragged * noise(k * 7 + x) : 0), q[2]]);
    const inner = ring(x, z, hole, n, 0).map((q, k) => [q[0], tops[k][1], q[2]]);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n;
      masonry(bottom[k], bottom[j], tops[k], tops[j], rows, 1);
      p.quad(tops[k], tops[j], inner[j], inner[k], stone(TOP, 0.2));
      const low = Math.max(0, high - 3);
      if (fine) p.quad(inner[k], inner[j], [inner[j][0], low, inner[j][2]], [inner[k][0], low, inner[k][2]], DARK);
    }
    plate(p, ring(x, z, hole, n, 0).map(q => [q[0], q[2]]), Math.max(0, high - 3), DARK);
  };

  // --- bastione: il rifascio a scarpa fino al terrazzo, col cortile aperto ---
  const outline = pairs(BASTION), court = pairs(COURT), C = [-1.2, 3.2];
  const inset = ([x, z]) => { const d = Math.hypot(x - C[0], z - C[1]); return [x - (x - C[0]) / d * 1.1, z - (z - C[1]) / d * 1.1]; };
  const crest = outline.map((q, k) => { const [x, z] = inset(q); return [x, TERRACE - 0.7 * noise(k + 3), z]; });
  outline.forEach((a, k) => {
    const j = (k + 1) % outline.length, b = outline[j];
    masonry([a[0], 0, a[1]], [b[0], 0, b[1]], crest[k], crest[j], 6, Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2.2)));
  });
  // terrazzo: spicchi fra l'orlo e il cortile, visti dal centro del cortile
  const reach = (poly, a) => {
    const dx = Math.sin(a), dz = Math.cos(a);
    let best = 0;
    poly.forEach(([x0, z0], k) => {
      const [x1, z1] = poly[(k + 1) % poly.length], ex = x1 - x0, ez = z1 - z0, det = ex * dz - ez * dx;
      if (Math.abs(det) < 1e-9) return;
      const t = (ex * (z0 - C[1]) - ez * (x0 - C[0])) / det, s = (dx * (z0 - C[1]) - dz * (x0 - C[0])) / det;
      if (s >= 0 && s <= 1 && t > best) best = t;
    });
    return [C[0] + dx * best, C[1] + dz * best];
  };
  const rim = crest.map(q => [q[0], q[2]]), N = fine ? 44 : 14;
  for (let k = 0; k < N; k++) {
    const a = TAU * k / N, b = TAU * (k + 1) / N, [o0, o1, i0, i1] = [reach(rim, a), reach(rim, b), reach(court, a), reach(court, b)];
    p.quad([o0[0], TERRACE - 0.5, o0[1]], [o1[0], TERRACE - 0.5, o1[1]], [i1[0], TERRACE, i1[1]], [i0[0], TERRACE, i0[1]], stone(TOP, 0.22));
    p.quad([i0[0], 0.1, i0[1]], [i1[0], 0.1, i1[1]], [i1[0], TERRACE, i1[1]], [i0[0], TERRACE, i0[1]], [DARK, DARK, shade(BASALT, 0.8), shade(BASALT, 0.8)]);
  }
  plate(p, court, 0.1, shade(EARTH, 0.6));
  // le quattro torri, le cortine che le legano e il mastio
  TOWERS.slice(0, m.torri_bastione).forEach(([x, z]) => tower(x, z, 5.4, 4.3, TH, fine ? 16 : 8, 7, 0.9, 2.1));
  for (const [i, j] of [[0, 2], [2, 3], [3, 1], [1, 0]]) {
    const [[x0, z0], [x1, z1]] = [TOWERS[i], TOWERS[j]], d = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / d, uz = (z1 - z0) / d;
    let [nx, nz] = [uz, -ux];
    if (nx * (x0 - C[0]) + nz * (z0 - C[1]) < 0) [nx, nz] = [-nx, -nz];
    const at = (t, w, y) => [x0 + ux * t + nx * w, y, z0 + uz * t + nz * w];
    masonry(at(3, 2, TERRACE - 0.6), at(d - 3, 2, TERRACE - 0.6), at(3, 1.2, TH - 1), at(d - 3, 1.2, TH - 1), 2, 6);
    p.quad(at(3, 1.2, TH - 1), at(d - 3, 1.2, TH - 1), at(d - 3, -0.6, TH - 1), at(3, -0.6, TH - 1), stone(TOP, 0.2));
    masonry(at(3, -0.6, TERRACE - 0.3), at(d - 3, -0.6, TERRACE - 0.3), at(3, -0.6, TH - 1), at(d - 3, -0.6, TH - 1), 1, 4);
  }
  tower(-0.8, -3.6, 6.2, 4.7, H, fine ? 18 : 10, 14, 1.5, 2.2);
  // la porta alta del mastio sul cortile
  p.quad([-1.6, TERRACE + 0.4, 2.2], [0, TERRACE + 0.4, 2.2], [-0.2, TERRACE + 2.6, 1.9], [-1.4, TERRACE + 2.6, 1.9], DARK);

  // --- antemurale: sette torri ridotte a pochi filari e le cortine ---
  OUTWORKS.slice(0, m.torri_antemurale).forEach(([x, z, r], k) => tower(x, z, r, r * 0.88, 3.4 - (k % 3) * 0.4, fine ? 13 : 5, 3, 0.8, r * 0.45));
  // muro a secco lungo una spezzata: due fianchi e la cima chiara
  const run = (pts, high, thick, color, top, piece = 5.5) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [[x0, z0], [x1, z1]] = [pts[i], pts[i + 1]], d = Math.hypot(x1 - x0, z1 - z0);
      if (d < 0.05) continue;
      if (!fine && !high) {                                  // la sola traccia a terra del muro
        const nx = -(z1 - z0) / d * thick / 2, nz = (x1 - x0) / d * thick / 2;
        p.quad([x0 + nx, 0.25, z0 + nz], [x1 + nx, 0.25, z1 + nz], [x1 - nx, 0.25, z1 - nz], [x0 - nx, 0.25, z0 - nz], color);
        continue;
      }
      const n = fine ? Math.max(1, Math.round(d / piece)) : 1, nx = -(z1 - z0) / d * thick / 2, nz = (x1 - x0) / d * thick / 2;
      for (let k = 0; k < n; k++) {
        const at = (t, s, y) => [x0 + (x1 - x0) * t + nx * s, y, z0 + (z1 - z0) * t + nz * s];
        const h = high * (0.7 + 0.5 * noise(seed++)), [a, b] = [k / n, (k + 1) / n], side = stone(color);
        p.quad(at(a, 1, 0), at(b, 1, 0), at(b, 0.8, h), at(a, 0.8, h), side);
        if (fine) p.quad(at(a, -1, 0), at(b, -1, 0), at(b, -0.8, h), at(a, -0.8, h), shade(side, 0.82));
        p.quad(at(a, 0.8, h), at(b, 0.8, h), at(b, -0.8, h), at(a, -0.8, h), stone(top, 0.22));
      }
    }
  };
  for (const flat of RAMPARTS) run(pairs(flat), 2.8, 2, BASALT, TOP);

  // --- il villaggio: la terra, i muretti, le capanne tonde e le pietre cadute ---
  const ALL = [...WALLS.flatMap(pairs), ...HUTS.flatMap(([x, z]) => [[x - 2.6, z], [x + 2.6, z], [x, z - 2.6], [x, z + 2.6]])];
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const out = []; for (const q of list) { while (out.length > 1 && cross(out.at(-2), out.at(-1), q) <= 0) out.pop(); out.push(q); } return out.slice(0, -1); };
  const sorted = [...ALL].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const hull = [...half(sorted), ...half(sorted.reverse())];
  const onSite = q => hull.every((a, i) => cross(a, hull[(i + 1) % hull.length], q) > 0.5);
  p.land(() => plate(p, hull, 0.05, EARTH));

  if (fine) {
    for (const flat of WALLS) run(pairs(flat), 1.9, 1.15, WALL, WALLTOP);
    HUTS.forEach(([x, z], k) => {
      const r = 1.9 + 0.6 * noise(k + 40), door = TAU * noise(k + 80);
      run(Array.from({ length: 8 }, (_, i) => { const a = door + 0.5 + (TAU - 1) * i / 7; return [x + r * Math.sin(a), z + r * Math.cos(a)]; }), 1.7, 1, WALL, WALLTOP);
    });
    // massi sparsi fra i muri
    for (let k = 0; k < 80; k++) {
      const [x, z] = ALL[Math.floor(noise(k + 200) * ALL.length)], dx = (noise(k + 500) - 0.5) * 4, dz = (noise(k + 900) - 0.5) * 4, r = 0.4 + 0.45 * noise(k + 1300);
      if (!onSite([x + dx, z + dz])) continue;
      const q = [[r, 0], [0, r], [-r, 0], [0, -r]].map(([a, b]) => [x + dx + a, 0, z + dz + b]), tip = [x + dx, r * 1.1, z + dz], color = stone(WALL, 0.45);
      for (let i = 0; i < 4; i++) p.tri(q[i], q[(i + 1) % 4], tip, i % 2 ? color : shade(color, 1.12));
    }
  } else {
    // nella forma semplice restano i tratti di muro più lunghi, raddrizzati
    const span = w => w.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - w[i][0], q[1] - w[i][1]), 0);
    for (const w of WALLS.map(pairs).sort((a, b) => span(b) - span(a)).slice(0, 32)) run([w[0], w[w.length >> 1], w.at(-1)], 0, 1.8, WALL);
  }
}));
