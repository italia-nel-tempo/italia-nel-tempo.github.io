// abbazia-di-san-galgano: la grande chiesa senza tetto, col cielo nelle finestre e il prato dentro, e l'abside piatta con le
// sei monofore e i due occhi. Com'è oggi. Fronte verso +z.
import { GRASS, TAU, archway, box, light, line, mix, moved, pane, plate, shade, slab, wall, work } from "../parts.js";

const STONE = "#c0b094", BRICK = "#b87a5a", PALE = "#d2c4a8", DARK = "#4a3a2e", TILE = "#a56c50";

export default work("abbazia-di-san-galgano", {
  lunghezza_m: 73.4, transetto_m: 35.5, altezza_m: 20.1, navate: 3, finestre_abside: 6,
}, (p, fine, m) => {
  const L = m.lunghezza_m / 2, T = m.transetto_m / 2, H = m.altezza_m;
  const N = 6.3, A = m.navate > 1 ? 12.2 : N, TZ0 = -30.4, TZ1 = -14.5, AW = 8.9;
  const stone = y => (y > 14 ? mix(STONE, BRICK, 0.4) : y > 7 ? shade(STONE, 0.98) : shade(STONE, 0.88));
  const brick = y => (y > 3 ? BRICK : shade(STONE, 0.9));
  const circle = (x, y, r, n = fine ? 12 : 4) => Array.from({ length: n }, (_, k) => [x + r * Math.cos(k / n * TAU), y + r * Math.sin(k / n * TAU)]);
  const lancet = (u, half, base, spring) => (fine ? archway(u - half, u + half, { base, spring, rise: half * 1.5, seg: 6, pointed: true })
    : [[u - half, base], [u, spring + half], [u + half, base]]);
  // muro che corre lungo z, in x: nelle coordinate del muro a = −z
  const along = (x, outline, holes, color, thick = 1.1) => p.within(moved(x, 0, 0, Math.PI / 2), () => slab(p, { outline, holes, z: [-thick / 2, thick / 2], color, reveal: PALE }));

  // il prato, dentro e attorno
  p.land(() => plate(p, [[-T - 1.5, L + 2], [T + 1.5, L + 2], [T + 1.5, -L - 2], [-T - 1.5, -L - 2]], 0.08, GRASS));

  // --- vaso centrale: grandi archi in basso, finestre in alto, il coronamento sbrecciato ---
  const z0 = TZ1, z1 = L - 0.6, bays = 8, step = (z1 - z0) / bays;
  for (const s of [-1, 1]) {
    const top = [[z1, H - 1.4], [z1 - 9, H - 0.6], [z1 - 12, H - 1.5], [z1 - 24, H - 0.9], [z0 + 18, H - 1.4], [z0 + 9, H - 0.5], [z0, H - 0.5]];
    const outline = [[-z1, 0], [-z0, 0], ...[...top].reverse().map(([z, y]) => [-z, y])];
    const holes = [];
    for (let k = 0; k < bays; k += fine ? 1 : 4) {
      const a = -(z0 + (k + (fine ? 0.5 : 2)) * step), wide = fine ? 1 : 2;
      if (fine) holes.push(lancet(a, 2.3, 0.15, 5.6));
      holes.push(lancet(a, 1.15 * wide, 11.2, 15.4));
    }
    along(s * N, outline, holes, stone);
    if (fine) for (let k = 0; k <= bays; k++) {
      const z = Math.min(z1 - 0.4, z0 + k * step);
      box(p, [s * N + s * 0.5, s * N + s * 0.95].sort((a, b) => a - b), [8, H - 1.6], [z - 0.35, z + 0.35], PALE);
    }
    // --- navata laterale: muro basso con le monofore e i contrafforti ---
    if (m.navate < 3) continue;
    const low = [[-z1, 0], [-z0, 0], [-z0, AW], [-z1, AW]], lights = [];
    if (fine) for (let k = 0; k < bays; k++) lights.push(archway(-(z0 + (k + 0.5) * step) - 0.55, -(z0 + (k + 0.5) * step) + 0.55, { base: 2.6, spring: 6.2, rise: 0.55, seg: fine ? 4 : 2 }));
    along(s * A, low, lights, y => (y > 7.6 ? BRICK : STONE), 1);
    if (fine) for (let k = 1; k < bays; k++) {
      const z = z0 + k * step;
      box(p, [s * A + s * 0.5, s * A + s * 1.3].sort((a, b) => a - b), [0, 6.6], [z - 0.5, z + 0.5], shade(STONE, 0.94), { top: TILE });
    }
  }
  // --- facciata: tre portali, due finestre acute, il timpano di mattoni ---
  const doors = [[0, 1.7, 5.2], [-9.2, 1.1, 3.6], [9.2, 1.1, 3.6]];
  const west = [L - 1.2, L];
  slab(p, { outline: [[-N - 0.55, 0], [N + 0.55, 0], [N + 0.55, H - 2], [0, H], [-N - 0.55, H - 2]], z: west, color: brick, reveal: PALE,
    holes: [-2.9, 2.9].map(x => lancet(x, 1, 9.5, 13.8)) });
  if (m.navate > 2) for (const s of [-1, 1]) slab(p, { outline: [[s * (N + 0.55), 0], [s * (A + 0.5), 0], [s * (A + 0.5), AW - 0.2], [s * (N + 0.55), AW + 3]], z: west, color: brick, reveal: PALE });
  const front = line([-A, L], [A, L]);
  for (const [x, half, spring] of doors) light(p, front, x + A, half, 0, spring, { color: DARK, frame: fine ? PALE : null, edge: 0.6, seg: fine ? 6 : 1, w: 0.05 });
  if (fine) for (const x of [-6.2, -2.6, 2.6, 6.2]) box(p, [x - 0.3, x + 0.3], [0, 8], [L - 0.05, L + 0.35], PALE);

  // --- transetto: pareti col timpano e l'occhio, senza tetto ---
  const mid = (TZ0 + TZ1) / 2, half = (TZ1 - TZ0) / 2;
  for (const s of [-1, 1]) {
    const outline = [[-TZ1, 0], [-TZ0, 0], [-TZ0, H - 2.6], [-mid, H], [-TZ1, H - 2.6]];
    along(s * (T - 0.6), outline, [circle(-mid, 14.6, 1.7), ...(fine ? [lancet(-mid - 3.4, 0.8, 5, 8.5), lancet(-mid + 3.4, 0.8, 5, 8.5)] : [])], stone, 1.2);
    // testate verso la navata e verso le cappelle
    for (const [z, tall] of [[TZ1, H - 2.6], [TZ0, H - 2]]) {
      slab(p, { outline: [[s * N, 0], [s * (T - 0.6), 0], [s * (T - 0.6), tall], [s * N, H - 0.6]], z: [z - 0.5, z + 0.5], color: stone, reveal: PALE,
        holes: fine ? [lancet(s * (N + T) / 2, 1.5, z === TZ1 ? 9.5 : 11, 13.8)] : [] });
    }
    // le cappelle coperte ai lati dell'abside
    const x0 = s > 0 ? N : -T, x1 = s > 0 ? T : -N;
    box(p, [x0, x1], [0, 10], [TZ0 - 5.6, TZ0 - 0.5], STONE, { top: TILE });
    if (fine) for (const x of [(3 * x0 + x1) / 4, (x0 + 3 * x1) / 4]) light(p, line([x1, TZ0 - 5.6], [x0, TZ0 - 5.6]), x1 - x, 0.6, 3, 6.4, { color: DARK, keen: true, frame: PALE, edge: 0.3 });
  }
  // --- abside piatta: due ordini di tre monofore, l'occhio grande, quello piccolo, il timpano ---
  const holes = [];
  for (const x of [-3.2, 0, 3.2]) for (const [base, spring] of [[2.2, 5.6], [8.4, 11]].slice(0, m.finestre_abside / 3)) holes.push(lancet(x, fine ? 0.75 : 0.9, base, spring));
  holes.push(circle(0, 15.2, 2), circle(0, 18.4, 0.65));
  slab(p, { outline: [[-N - 0.55, 0], [N + 0.55, 0], [N + 0.55, 17.4], [0, H], [-N - 0.55, 17.4]], z: [-L, -L + 1.2], color: brick, reveal: PALE, holes });
  for (const s of [-1, 1]) {
    // i contrafforti dell'abside e i muri che la legano al transetto
    box(p, [s * N - 0.8, s * N + 0.8], [0, 16.5], [-L, -L + 2], STONE, { top: PALE });
    along(s * N, [[-TZ0, 0], [L - 1.2, 0], [L - 1.2, 17.4], [-TZ0, H - 1]], [], stone);
  }
}, { turned: true });
