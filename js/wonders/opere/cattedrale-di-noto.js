// cattedrale-di-noto: la larga scalinata a tre rampe, la facciata color miele a due ordini di colonne fra i due campanili con le cupolette, la cupola dietro. Facciata verso +z.
import { box, dome, drum, line, pointed, roof, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#dfb578", LIGHT = "#efd6a4", DARK = "#574434", STEP = "#bcae95", ROOF = "#b47a58", CAP = "#cf9a76", LEAD = "#c9b79a";

export default work("cattedrale-di-noto", { larghezza_m: 48, profondita_m: 92, altezza_m: 46, facciata_m: 40, scalinata_m: 6, campanili: 2, colonne: 8 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, W = m.facciata_m / 2, S = m.scalinata_m;
  const F = Z - 16;                                       // il filo della facciata, in cima alla scalinata
  // la scalinata: tre rampe e due ripiani
  const half = m.larghezza_m / 2, ramps = 3, steps = fine ? 5 : 1, run = 16 / ramps;
  for (let r = 0; r < ramps; r++) for (let k = 0; k < steps; k++) {
    const tread = (run - 1.2) / steps, z = Z - r * run - k * tread, y0 = (r + k / steps) * S / ramps, y1 = y0 + S / ramps / steps;
    p.quad([-half, y0, z], [half, y0, z], [half, y1, z], [-half, y1, z], shade(STEP, 0.72));
    const back = k === steps - 1 ? Z - (r + 1) * run : z - tread;
    p.quad([-half, y1, z], [half, y1, z], [half, y1, back], [-half, y1, back], STEP);
    for (const x of [-half, half]) p.quad([x, 0, z], [x, y1, z], [x, y1, back], [x, 0, back], shade(STEP, 0.8));
  }
  // la chiesa dietro: navate basse, navata alta col tetto, transetto
  box(p, [-W + 0.5, W - 0.5], [0, S + 14], [-Z, F - 3], STONE, { low: shade(STONE, 0.72), top: ROOF });
  box(p, [-9, 9], [S + 14, S + 21], [-Z, F - 3], STONE, { top: null });
  roof(p, [-9.5, 9.5], [-Z, F - 3], [S + 21, S + 25], { axis: "z", color: ROOF, wall: STONE });
  for (const s of [-1, 1]) for (let k = 0; fine && k < 7; k++) {
    const z = -Z + 5 + k * 9.6, f = line([s * (W - 0.5), z + s * 2], [s * (W - 0.5), z - s * 2]);
    arched(p, f, 2, 1.1, S + 6, S + 9, { color: DARK });
  }
  // la cupola sul tamburo
  const cz = -14;
  drum(p, { z: cz, n: fine ? 16 : 8, r0: 8, y0: S + 20, y1: S + 29, color: LIGHT, top: ROOF });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, at = d => [8.05 * Math.sin(a + d), cz + 8.05 * Math.cos(a + d)];
    arched(p, line(at(-0.14), at(0.14)), 1.1, 0.8, S + 23, S + 26, { seg: 2, color: DARK, w: 0.12 });
  }
  dome(p, { z: cz, y: S + 29, n: fine ? 16 : 8, profile: pointed(7.6, 1.5, 8, 0.15, fine ? 5 : 3), panel: LEAD });
  drum(p, { z: cz, n: 8, r0: 1.6, y0: S + 36.4, y1: S + 38.5, color: LIGHT, top: null });
  drum(p, { z: cz, n: 8, r0: 1.8, r1: 0, y0: S + 38.5, y1: m.altezza_m, color: CAP });
  // il corpo della facciata: primo ordine largo quanto la chiesa, secondo solo al centro
  box(p, [-W, W], [S, S + 12], [F - 3, F], STONE, { low: shade(STONE, 0.8), top: LIGHT });
  box(p, [-W, W], [S + 12, S + 13], [F - 3, F + 1], LIGHT);
  box(p, [-8.6, 8.6], [S + 13, S + 23.4], [F - 3, F - 0.2], STONE, { top: null });
  box(p, [-9, 9], [S + 23.4, S + 24.4], [F - 3, F + 0.7], LIGHT);
  p.tri([-7, S + 24.4, F + 0.5], [7, S + 24.4, F + 0.5], [0, S + 28.4, F + 0.5], LIGHT);
  p.tri([-7, S + 24.4, F - 1], [7, S + 24.4, F - 1], [0, S + 28.4, F - 1], STONE);
  for (const s of [-1, 1]) {
    p.quad([s * 7, S + 24.4, F + 0.5], [0, S + 28.4, F + 0.5], [0, S + 28.4, F - 1], [s * 7, S + 24.4, F - 1], LIGHT);
    // le volute che raccordano i due ordini
    const curve = [[8.6, 22], [9.4, 18], [10.8, 15], [12, 13]];
    for (let i = 0; i + 1 < curve.length; i++) {
      const [[x0, y0], [x1, y1]] = [curve[i], curve[i + 1]];
      p.quad([s * 8.6, S + y0, F - 0.4], [s * x0, S + y0, F - 0.4], [s * x1, S + y1, F - 0.4], [s * 8.6, S + y1, F - 0.4], LIGHT);
    }
  }
  // le otto colonne del primo ordine, le quattro del secondo, un poco ingrossate
  const column = (x, y0, y1, z) => {
    drum(p, { x, z, n: fine ? 6 : 4, r0: 0.6, y0, y1, color: LIGHT, low: shade(LIGHT, 0.82), top: null });
    if (fine) box(p, [x - 0.8, x + 0.8], [y1 - 0.5, y1], [z - 0.8, z + 0.8], LIGHT);
  };
  const low = [-11.8, -7.6, -6, -3.2, 3.2, 6, 7.6, 11.8];
  for (let k = 0; k < m.colonne; k++) column(low[k], S, S + 12, F + 0.65);
  if (fine) for (const x of [-6, -3.6, 3.6, 6]) column(x, S + 13, S + 23.4, F + 0.15);
  // portali, finestra grande, nicchie
  const front = line([-W, F], [W, F]);
  arched(p, front, W, 1.7, S, S + 5.4, { rise: 0.1, seg: 1, color: "#55604e" });
  for (const s of [-1, 1]) arched(p, front, W + s * 9.4, 1.2, S, S + 4, { rise: 0.1, seg: 1, color: DARK });
  arched(p, line([-8.6, F - 0.2], [8.6, F - 0.2]), 8.6, 1.4, S + 15.4, S + 18.8, { rise: 0.8, color: "#4d6073" });
  if (fine) for (const s of [-1, 1]) {
    arched(p, front, W + s * 16.6, 0.9, S + 4, S + 7, { color: shade(STONE, 0.62) });
    arched(p, front, W + s * 9.4, 0.8, S + 7, S + 9, { color: shade(STONE, 0.62) });
    // statue e vasi di coronamento, ingrossati
    for (const x of [11.4, 7.8]) drum(p, { x: s * x, z: F + 0.2, n: 5, r0: 0.8, r1: 0.2, y0: S + 13, y1: S + 16.4, color: "#eee2c2" });
    for (const x of [6.6, 8.4]) drum(p, { x: s * x, z: F - 0.6, n: 5, r0: 0.5, r1: 0.1, y0: S + 24.4, y1: S + 26.6, color: LIGHT });
  }
  // la croce
  box(p, [-0.25, 0.25], [S + 28.4, S + 32.6], [F + 0.2, F + 0.5], DARK);
  box(p, [-1.1, 1.1], [S + 31, S + 31.5], [F + 0.2, F + 0.5], DARK);
  // i due campanili
  for (let k = 0; k < m.campanili; k++) {
    const x = (k ? 1 : -1) * 15.9, z = F - 3.8, r = 3.6;
    box(p, [x - r, x + r], [S + 13, S + 22.8], [z - r, z + r], STONE, { top: null });
    box(p, [x - r - 0.4, x + r + 0.4], [S + 22.8, S + 23.6], [z - r - 0.4, z + r + 0.4], LIGHT);
    const face = line([x - r, z + r], [x + r, z + r]);
    arched(p, face, r, 1.3, S + 16, S + 19.4, { color: k ? shade(STONE, 0.7) : DARK, w: 0.12 });
    if (k) arched(p, face, r, 1, S + 16.8, S + 18, { rise: 1, color: "#f4efe2", w: 0.18 });
    if (fine) for (const s of [-1, 1]) box(p, [x + s * (r - 0.6) - 0.4, x + s * (r - 0.6) + 0.4], [S + 13, S + 22.8], [z + r, z + r + 0.4], LIGHT);
    dome(p, { x, z, y: S + 23.6, n: 8, profile: pointed(3, 0.5, 3.4, 0.1, fine ? 3 : 2), panel: CAP });
    drum(p, { x, z, n: 4, r0: 0.5, r1: 0, y0: S + 26.9, y1: S + 28.8, color: LIGHT });
  }
}, { turned: true });
