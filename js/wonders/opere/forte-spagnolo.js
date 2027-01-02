// forte-spagnolo: all'Aquila, il quadrato di pietra chiara con quattro bastioni a punta di lancia dalle spalle tonde, il
// fossato asciutto, il ponte ad archi col portale bianco e le ali coi tetti rossi attorno al cortile alberato. Le regole
// di WORKS (works.js). Fronte verso +z (il ponte). I pezzi comuni sono in parts.js.
import { box, drum, plate, roof, tree, shade, work } from "../parts.js";

// il giro del castello dal contorno sulla mappa, in senso orario dal bastione di destra sul retro
const BACK_R = [[45.3, -34.9], [51.9, -33.1], [58.2, -34.8], [63.5, -67.3], [29.6, -60.1], [31, -49]];
const BACK_L = [[-31.5, -47.3], [-31.5, -59], [-68.8, -65], [-57.9, -29.4], [-52, -28], [-47.7, -28.2]];
const FRONT_L = [[-45.6, 25.9], [-52, 24.3], [-57, 25], [-67.4, 61.4], [-31.3, 55.5], [-30, 43.1]];
const FRONT_R = [[32.2, 43.1], [31, 55], [64.8, 61.5], [58.6, 29.2], [51, 28], [45.5, 29.7]];
const WALLS = [...BACK_R, ...BACK_L, ...FRONT_L, ...FRONT_R];
// il muro esterno del fossato
const DITCH = [[1.2, 74.4], [-65.7, 84.6], [-79.2, 81.7], [-87, 72.9], [-88.7, 59.8], [-71.8, 1.2], [-90, -63.9], [-85.1, -77.3],
  [-76.6, -84], [-65.3, -85.8], [-2.3, -76.4], [65.6, -87.8], [79.1, -82.5], [85.5, -73.9], [87.1, -61.6], [76.9, 0.9],
  [89.7, 60.6], [87.1, 75.8], [79, 84.3], [67.7, 87.8]];

export default work("forte-spagnolo", {
  larghezza_m: 192, profondita_m: 188, altezza_m: 28, ponte_m: 31, bastioni: 4,
}, (p, fine, m) => {
  const STONE = "#d6cab0", SCARP = "#b9ae96", PALE = "#ebe6d8", PADS = "#b4aea0", STUCCO = "#e6d6b4", TILE = "#b9644a";
  const WHITE = "#f4efe2", DARK = "#5a4c3c", GRASS = "#b5a66b", GROUND = "#8a8458", BANK = "#a99f8a", PAVE = "#c9bfa8";
  const [GY, CORD, TOP] = [8, 9.5, 21];
  const scaled = (pts, kx, kz) => pts.map(([x, z]) => [x * kx, z * kz]);
  const side = (a, b, y0, y1, color, low = shade(color, 0.86)) =>
    p.quad([a[0][0], y0, a[0][1]], [a[1][0], y0, a[1][1]], [b[1][0], y1, b[1][1]], [b[0][0], y1, b[0][1]], [low, low, color, color]);
  const skirt = (lo, hi, y0, y1, color, low) => lo.forEach((q, i) => {
    const j = (i + 1) % lo.length;
    side([q, lo[j]], [hi[i], hi[j]], y0, y1, color, low);
  });

  // il fondo del fossato e, attorno, il terreno con la sua scarpa
  plate(p, DITCH, 0, GRASS);
  const OUT = scaled(DITCH, m.larghezza_m / 2 / 90, m.profondita_m / 2 / 87.8);
  p.land(() => {
    skirt(DITCH, DITCH, 0, GY, BANK, shade(BANK, 0.7));
    skirt(OUT, OUT, 0, GY, GROUND, shade(GROUND, 0.7));
    DITCH.forEach((q, i) => {
      const j = (i + 1) % DITCH.length;
      p.quad([q[0], GY, q[1]], [OUT[i][0], GY, OUT[i][1]], [OUT[j][0], GY, OUT[j][1]], [DITCH[j][0], GY, DITCH[j][1]], GROUND);
    });
    // i pini sul ciglio, fuori dal fossato
    const count = fine ? 46 : 22;
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5) / count * DITCH.length, i = Math.floor(t), j = (i + 1) % DITCH.length, f = t - i;
      const at = n => 0.4 * (DITCH[i][n] * (1 - f) + DITCH[j][n] * f) + 0.6 * (OUT[i][n] * (1 - f) + OUT[j][n] * f);
      const x = at(0), z = at(1);
      if (Math.abs(x) < 10 && z > 0) continue;               // il viale davanti al ponte
      tree(p, [x, GY, z], 8 + (k % 3), 2.5, k % 2 ? "#4d6a42" : "#5d7a48", fine ? 6 : 3);
    }
  });

  // la scarpa inclinata, il cordone e il muro a piombo
  const FOOT = scaled(WALLS, 1.035, 1.035);
  skirt(FOOT, WALLS, 0, CORD, SCARP, shade(SCARP, 0.78));
  const BEAD = scaled(WALLS, 1.014, 1.014);
  if (fine) skirt(BEAD, BEAD, CORD - 0.2, CORD + 0.7, PALE);
  if (fine) skirt(WALLS, BEAD, CORD + 0.7, CORD + 0.7, PALE);
  skirt(WALLS, WALLS, CORD, TOP + 1, STONE);

  // le terrazze chiare dei bastioni, le spalle tonde e i blocchi del parapetto
  for (const b of [BACK_R, BACK_L, FRONT_L, FRONT_R]) plate(p, b, TOP, PALE);
  for (const [x, z] of [[31.5, -57], [56.5, -36], [-32.5, -56], [-55.5, -31], [-55, 27], [-32.5, 53], [32.5, 53], [56, 31]]) {
    drum(p, { x, z, n: fine ? 10 : 5, r0: 4.2, r1: 3.6, y0: 0, y1: CORD, color: SCARP, top: null });
    drum(p, { x, z, n: fine ? 10 : 5, r0: 3.5, y0: CORD, y1: TOP + 1, color: STONE, top: PALE });
  }
  if (fine) for (const b of [BACK_R, BACK_L, FRONT_L, FRONT_R]) {
    // le due facce che si incontrano in punta
    const tip = b.reduce((best, q) => (Math.hypot(...q) > Math.hypot(...best) ? q : best)), n = b.indexOf(tip);
    for (const other of [b[n - 1], b[n + 1]]) for (let k = 0; k < 4; k++) {
      const t = (k + 0.6) / 4.4, x = (tip[0] + (other[0] - tip[0]) * t) * 0.97, z = (tip[1] + (other[1] - tip[1]) * t) * 0.97;
      drum(p, { x, z, n: 4, r0: 3, r1: 2, y0: TOP, y1: TOP + 2, turn: Math.atan2(other[0] - tip[0], other[1] - tip[1]), color: PADS });
    }
  }

  // il cortile e le quattro ali: l'ala dell'ingresso è la più alta
  box(p, [-30, 30], [0, GY + 1], [-33, 27], STONE, { top: PAVE });
  const WINGS = [
    { x: [-40, 40], z: [27, 42.6], eaves: 25, ridge: m.altezza_m, axis: "x" },
    { x: [-40, 40], z: [-46.6, -33], eaves: 23, ridge: 25.5, axis: "x" },
    { x: [-44.6, -30], z: [-33, 27], eaves: 23, ridge: 26, axis: "z" },
    { x: [30, 44.6], z: [-33, 27], eaves: 23, ridge: 25.5, axis: "z" },
  ];
  for (const w of WINGS) {
    box(p, w.x, [GY, w.eaves], w.z, STUCCO, { top: null });
    roof(p, w.x, w.z, [w.eaves, w.ridge], { axis: w.axis, hip: 5, color: TILE, wall: TILE });
  }

  // il portale bianco con le finestre ai lati, sul muro davanti
  const Z = 43.3;
  const flat = (x0, x1, y0, y1, z, color) => p.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], color);
  box(p, [-31, 32.5], [TOP + 1, 25.4], [41.4, 43.1], STONE, { top: PALE });
  flat(-5, 3, CORD, 20, Z, WHITE);
  flat(-3, 1, 20, 23, Z, WHITE);
  flat(-2.6, 0.6, CORD, 14.5, Z + 0.06, DARK);
  if (fine) {
    for (const x of [-4.4, 2.4]) box(p, [x - 0.45, x + 0.45], [CORD, 18.2], [Z, Z + 0.5], PALE);
    box(p, [-5.6, 3.6], [18.2, 19.2], [Z, Z + 0.7], WHITE);
    flat(-1.9, -0.1, 20.4, 22.4, Z + 0.06, PADS);
  }

  // finestre del muro d'ingresso e del cortile
  const pitch = fine ? 6.5 : 22;
  for (let x = -27; x <= 28; x += pitch) {
    if (Math.abs(x + 1) < 8) continue;
    flat(x - 0.7, x + 0.7, 15, 18, Z, DARK);
    flat(x - 0.7, x + 0.7, 22.2, 24.2, Z, DARK);
  }
  if (fine) {
    for (let x = -25; x <= 25; x += 6.25) {
      for (const [y0, y1] of [[GY + 1, 14], [15.5, 20]]) {
        p.quad([x - 2, y0, -32.9], [x + 2, y0, -32.9], [x + 2, y1, -32.9], [x - 2, y1, -32.9], DARK);
        p.tri([x - 2, y1, -32.9], [x + 2, y1, -32.9], [x, y1 + 1.4, -32.9], DARK);
      }
    }
    for (let z = -27; z <= 21; z += 6) for (const x of [-29.9, 29.9]) {
      p.quad([x, 14, z - 0.8], [x, 14, z + 0.8], [x, 17, z + 0.8], [x, 17, z - 0.8], DARK);
    }
  }

  // i pini del cortile
  for (const [x, z, h] of [[-12, -8, 17], [4, -14, 15], [13, 6, 16], [-5, 9, 14]]) {
    tree(p, [x, GY + 1, z], h, 5, "#4f7440", fine ? 7 : 3);
  }

  // il ponte di pietra ad archi, dal ciglio del fossato al portale
  const [z0, z1, HALF, CX] = [43.5, 43.5 + m.ponte_m, 3.2, -1];
  box(p, [CX - HALF, CX + HALF], [CORD - 1.2, CORD], [z0, z1], STONE, { top: PAVE });
  const span = m.ponte_m / 4, seg = fine ? 8 : 3;
  for (let k = 0; k <= 4; k++) {
    const z = Math.min(z1 - 0.8, Math.max(z0 + 0.8, z0 + k * span));
    box(p, [CX - HALF, CX + HALF], [0, CORD - 1.2], [z - 0.8, z + 0.8], SCARP, { top: null });
  }
  for (let k = 0; k < 4; k++) {
    const mid = z0 + (k + 0.5) * span, half = span / 2 - 0.8;
    for (const x of [CX - HALF, CX + HALF]) for (let i = 0; i < seg; i++) {
      const at = n => [mid - half * Math.cos(Math.PI * n / seg), 3.4 + (CORD - 4.9) * Math.sin(Math.PI * n / seg)];
      const [a, ya] = at(i), [b, yb] = at(i + 1);
      p.quad([x, ya, a], [x, yb, b], [x, CORD - 1.2, b], [x, CORD - 1.2, a], STONE);
    }
  }
  if (fine) for (const x of [CX - HALF, CX + HALF - 0.4]) box(p, [x, x + 0.4], [CORD, CORD + 1.1], [z0 + 0.5, z1], PALE);
}, { turned: true });
