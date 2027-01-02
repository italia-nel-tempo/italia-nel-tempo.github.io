// pompei-citta-antica: la città scoperchiata, isolati di muri senza tetto divisi dalle strade, con la lunga piazza del Foro, il
// tempio di Giove dalle colonne spezzate sul suo alto podio e i due teatri. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, drum, jitter, line, moved, pane, plate, shade, slab, bow, work } from "../parts.js";
import { cavea } from "../parts-antico.js";

export default work("pompei-citta-antica", {
  larghezza_m: 270, lunghezza_m: 210, foro_larghezza_m: 38, foro_lunghezza_m: 143, altezza_m: 24,
  podio_lunghezza_m: 46, podio_larghezza_m: 21, colonne_fronte: 6, teatro_m: 58, teatri: 2,
}, (p, fine, m) => {
  const STREET = "#736c64", SOIL = "#b9a27c", BRICK = "#a96a4c", TUFF = "#a58f72", PLASTER = "#c3a77f", TOP = "#e0d0ac";
  const GRASS = "#7f9a55", PAVE = "#c9bda4", MARBLE = "#efe9da", COLUMN = "#c2a47a", RED = "#9e4a35", OCHRE = "#c79650";
  const W = m.larghezza_m / 2, D = m.lunghezza_m / 2;

  // --- il suolo: il basalto delle strade, col contorno arrotondato della città scavata ---
  p.land(() => plate(p, [[-W, -62], [-108, -D], [92, -D], [W, -58], [W, 56], [100, D], [-102, D], [-W, 66]], 0.1, STREET));

  // --- il Foro: la piazza lunga da nord a sud ---
  const FX = -69, half = m.foro_larghezza_m / 2, north = -68, south = north + m.foro_lunghezza_m;
  const flat = (x0, x1, z0, z1, y, color) => p.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], color);
  flat(FX - half, FX + half, north, south, 0.3, PAVE);
  flat(FX - half + 6, FX + half - 6, -14, south - 8, 0.4, GRASS);

  // colonna spezzata (o intera col capitello) alta h dal piano y
  const stump = (x, z, y, h, r, color, capital = false) => {
    drum(p, { x, z, n: fine ? 8 : 4, r0: r, r1: r * 0.86, y0: y, y1: y + h, color, low: shade(color, 0.72), top: shade(color, 1.18) });
    if (capital) box(p, [x - r * 1.25, x + r * 1.25], [y + h - 0.7, y + h], [z - r * 1.25, z + r * 1.25], shade(color, 1.08), { low: shade(color, 0.8) });
  };

  // --- il tempio di Giove: alto podio, gradinata, sei colonne in fronte, i fianchi del pronao, la cella diroccata ---
  const px = m.podio_larghezza_m / 2, pz0 = north, pz1 = north + m.podio_lunghezza_m, floor = 3.6, stair = pz1 - 7;
  box(p, [FX - px, FX + px], [0, floor], [pz0, stair], TUFF, { low: shade(TUFF, 0.66), top: PAVE });
  for (let k = 0; k < (fine ? 6 : 1); k++) {
    const n = fine ? 6 : 1, z = stair + (pz1 - stair) * (k + 1) / n;
    box(p, [FX - px * 0.72, FX + px * 0.72], [0, floor * (n - k) / n - (fine ? 0 : floor / 2)], [stair + (pz1 - stair) * k / n, z], shade(TUFF, 1.08), { low: shade(TUFF, 0.8), top: PAVE });
  }
  const front = stair - 2, step = (2 * px - 3) / (m.colonne_fronte - 1);
  const tall = [13, 9.4, 5.2, 7.6, 11.6, m.altezza_m - floor];
  for (let k = 0; k < m.colonne_fronte; k++) stump(FX - px + 1.5 + k * step, front, floor, tall[k], 1.6, COLUMN, k === m.colonne_fronte - 1);
  if (fine) for (const [s, list] of [[-1, [10, 6.5, 4.3]], [1, [8.6, 5, 7]]]) list.forEach((h, k) => stump(FX + s * (px - 1.5), front - (k + 1) * 4, floor, h, 1.45, COLUMN));
  const ruin = (x0, x1, z0, z1, y0, h, color) => box(p, [x0, x1], [y0, y0 + h], [z0, z1], color, { low: shade(color, 0.7), top: TOP });
  for (const [x0, x1, z0, z1, h] of [[-7, -5.6, -20, 0, 6], [5.6, 7, -20, 0, 4.5], [-5.6, 5.6, -20, -18.6, 7.5]]) ruin(FX + x0, FX + x1, stair - 16 + z0, stair - 16 + z1, floor, h, TUFF);
  // i due archi di mattoni ai lati del tempio
  for (const x of [FX - 15, FX + 15]) {
    if (!fine) { box(p, [x - 3.8, x + 3.8], [0, 13], [front - 1.2, front + 1.2], BRICK); continue; }
    const hole = [[x - 2.2, 0.2], ...bow(x, 2.2, 8.4, 2.2, 6), [x + 2.2, 0.2]];
    slab(p, { outline: [[x - 3.8, 0], [x + 3.8, 0], [x + 3.8, 13], [x - 3.8, 13]], holes: [hole], z: [front - 1.2, front + 1.2], color: BRICK });
    flat(x - 3.8, x + 3.8, front - 1.2, front + 1.2, 13, TOP);
  }

  // --- il portico del Foro: colonne spezzate sui due lati e il tratto a due piani rimasto in piedi ---
  if (fine) for (const s of [-1, 1]) for (let k = 0; k < 13; k++) {
    const z = -12 + k * 6.6;
    if (s < 0 && k > 6 && k < 11) continue;
    stump(FX + s * (half - 3), z, 0.3, 2.5 + 6 * jitter(k * 7 + s + 3), 1.1, MARBLE);
  }
  const x = FX - half + 3;
  for (let k = 0; fine && k < 4; k++) {
    stump(x, 30 + k * 6.6, 0.3, 8, 1.2, MARBLE);
    stump(x, 30 + k * 6.6, 9.8, 6, 0.9, MARBLE, true);
  }
  box(p, [x - 1.3, x + 1.3], [fine ? 8.3 : 0.3, 9.8], [28.6, 51.2], MARBLE, { low: shade(MARBLE, 0.7) });
  // il muro alto che chiude il Foro a ovest
  ruin(FX - half - 1.6, FX - half, -30, 58, 0, 6, TUFF);

  // --- gli isolati: stanze senza tetto fra muri rotti, [x0, x1, z0, z1] ---
  const blocks = [
    [-133, -94, -60, -30], [-133, -94, -23, 14], [-126, -94, 21, 60], [-106, -94, 74, 100],
    [-104, -94, -90, -67], [-87, -51, -101, -75], [-43, -6, -101, -74], [1, 40, -101, -74], [47, 88, -101, -74], [95, 108, -86, -66],
    [-43, -6, -67, -37], [1, 40, -67, -37], [47, 88, -67, -37], [95, 130, -58, -37],
    [-43, -6, -30, -3], [1, 40, -30, -3], [47, 88, -30, -3], [95, 132, -30, -3],
    [-42, -6, 8, 36], [1, 48, 8, 32], [55, 96, 8, 40], [103, 132, 8, 38],
    [-42, -4, 43, 70], [-42, -4, 77, 101], [105, 122, 45, 72], [60, 94, 91, 103],
  ];
  blocks.forEach(([x0, x1, z0, z1], b) => {
    const v = k => jitter(b * 17 + k * 5 + 1), main = [BRICK, TUFF, PLASTER][b % 3];
    flat(x0, x1, z0, z1, 0.25, SOIL);
    if (!fine) {
      for (const [a, c] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) {
        p.quad([a[0], 0, a[1]], [c[0], 0, c[1]], [c[0], 3.6, c[1]], [a[0], 3.6, a[1]], main);
      }
      return;
    }
    const t = 1.3, high = k => 2.2 + 3.6 * v(k), tone = k => (v(k + 40) < 0.65 ? main : [BRICK, TUFF, PLASTER][(b + 1) % 3]);
    // il perimetro, a tratti di altezze diverse
    const nx = Math.max(1, Math.round((x1 - x0) / 14)), nz = Math.max(1, Math.round((z1 - z0) / 13)), cw = (x1 - x0) / nx, cd = (z1 - z0) / nz;
    for (let i = 0; i < nx; i++) for (const [j, z] of [[0, z0], [1, z1 - t]]) ruin(x0 + i * cw, x0 + (i + 1) * cw, z, z + t, 0, high(i * 2 + j), tone(i + j));
    for (let i = 0; i < nz; i++) for (const [j, x] of [[0, x0], [1, x1 - t]]) ruin(x, x + t, z0 + i * cd + (i ? 0 : t), z0 + (i + 1) * cd - (i === nz - 1 ? t : 0), 0, high(20 + i * 2 + j), tone(i + j + 3));
    // le stanze: tramezzi fuori squadra l'uno dall'altro, qualcuno crollato
    const across = (i, j) => x0 + i * cw + (i > 0 && i < nx ? (v(i * 9 + j * 13) - 0.5) * cw * 0.55 : 0);
    for (let j = 0; j < nz; j++) for (let i = 1; i < nx; i++) {
      const x = across(i, j);
      if (v(i + j * 11 + 60) > 0.14) ruin(x - 0.55, x + 0.55, z0 + j * cd + (j ? 0 : t), z0 + (j + 1) * cd - (j === nz - 1 ? t : 0), 0, high(i + j + 30) * 0.72, tone(i + 7));
    }
    for (let j = 1; j < nz; j++) for (let i = 0; i < nx; i++) {
      const z = z0 + j * cd + (v(i * 17 + j * 3) - 0.5) * cd * 0.3;
      if (v(i + j * 7 + 90) > 0.28) ruin(x0 + i * cw + (i ? 0 : t), x0 + (i + 1) * cw - (i === nx - 1 ? t : 0), z - 0.55, z + 0.55, 0, high(j + i + 50) * 0.62, tone(j + 9));
    }
    // qualche pavimento dipinto o a prato
    const room = (b * 3) % (nx * nz), ri = room % nx, rj = Math.floor(room / nx);
    if (b % 2 === 0) flat(x0 + ri * cw + t, x0 + (ri + 1) * cw - t, z0 + rj * cd + t, z0 + (rj + 1) * cd - t, 0.35, b % 6 === 0 ? RED : b % 6 === 2 ? OCHRE : GRASS);
    if (b % 7 === 2) for (let k = 0; k < 4; k++) stump(x1 - cw * 0.7 + (k % 2) * cw * 0.35, z1 - cd * 0.75 + (k >> 1) * cd * 0.4, 0.25, 3.5 + 2 * v(k + 80), 0.6, MARBLE);
  });

  // --- il Teatro Grande e il Teatro Piccolo, aperti verso sud ---
  [[35, 70, m.teatro_m, 50, 12], [83, 68, 36, 34, 9]].slice(0, m.teatri).forEach(([cx, cz, w, d, h]) => {
    p.within(moved(cx, 0, cz), () => cavea(p, { w, d, h, half: true, rows: 5, arches: 12, color: TUFF, stone: "#c9b894", sand: "#8d8378", fine }));
  });
});
