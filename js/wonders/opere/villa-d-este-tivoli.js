// villa-d-este-tivoli: il palazzo chiaro e lungo in cima alla salita, la doppia loggia al centro, e sotto il giardino a terrazze
// tra i cipressi, con la fila dei getti, la fontana dell'Organo e le tre vasche in basso. Le regole di WORKS (works.js). I pezzi
// comuni sono in parts.js.
import { box, disc, drum, faces, jitter, light, line, pane, plate, roof, shade, wall, work } from "../parts.js";

export default work("villa-d-este-tivoli", {
  facciata_m: 100, cento_fontane_m: 100, dislivello_m: 45, larghezza_m: 110, lunghezza_m: 130, altezza_m: 67, peschiere: 3,
}, (p, fine, m) => {
  const PLASTER = "#cbc5b4", TRIM = "#ece7da", TILE = "#a9735a", GLASS = "#3b3733", MOSS = "#7c825c", ROCK = "#b3a585", STONE = "#d6cdb8", LAWN = "#7c9a50",
    GRAVEL = "#c3b593", HEDGE = "#4f7236", CYPRESS = "#2f4d2c", PINE = "#44652f", WATER = "#4f93b8", SPRAY = "#eef7fa", DARK = "#4a4438";
  const W = m.larghezza_m / 2, D = m.lunghezza_m / 2, TOP = m.dislivello_m, n = fine ? 8 : 5;

  // --- le terrazze, dal palazzo verso chi guarda: [z del bordo davanti, quota] ---
  const steps = [[-33, TOP], [-18, 35], [-3, 26], [12, 16], [27, 7], [D, 1]];
  let back = -D;
  steps.forEach(([z, y], k) => {
    box(p, [-W, W], [0, y], [back, z], ROCK, { low: shade(ROCK, 0.72), top: k === 0 || k === 5 ? GRAVEL : LAWN });
    // il muro di terrazza, rivolto al giardino, coperto di verde
    if (k < 5) wall(p, line([-W, z + 0.04], [W, z + 0.04]), { y0: steps[k + 1][1], y1: y, color: MOSS, low: shade(MOSS, 0.7) });
    // il viale lungo il bordo e il parapetto di pietra
    if (k < 5) {
      p.quad([-W, y + 0.06, z - 0.4], [W, y + 0.06, z - 0.4], [W, y + 0.06, z - 5], [-W, y + 0.06, z - 5], GRAVEL);
      wall(p, line([-W, z + 0.08], [W, z + 0.08]), { y0: y - 1.2, y1: y + 0.9, color: STONE, low: shade(STONE, 0.8) });
    }
    back = z;
  });

  // --- il palazzo ---
  const F = m.facciata_m / 2, z0 = -D, z1 = -43, eave = m.altezza_m - 4;
  box(p, [-F, F], [TOP, eave], [z0, z1], PLASTER, { low: shade(PLASTER, 0.8), top: null });
  roof(p, [-F - 0.8, F + 0.8], [z0, z1 + 0.8], [eave, m.altezza_m], { color: TILE, hip: 8, wall: PLASTER });
  const front = line([-F, z1], [F, z1]), cols = 15, step = 2 * F / cols;
  wall(p, front, { y0: eave - 1, y1: eave, w: 0.4, color: TRIM, low: TRIM });
  for (const [y, h] of [[TOP + 2.2, 2.8], [TOP + 7.6, 3.4], [TOP + 13.4, 2.4]]) for (let k = 0; k < cols; k++) {
    const u = (k + 0.5) * step;
    if (Math.abs(u - F) < 7) continue;
    if (fine) pane(p, front, u, 1.35, y - 0.4, y + h + 0.4, TRIM, 0.08);
    pane(p, front, u, fine ? 0.85 : 1.1, y, y + h, GLASS, 0.16);
  }

  // finestre anche sugli altri lati
  const all = faces([-F, F], [z0, z1]);
  for (const [f, many] of [[all.n, 12], [all.e, 3], [all.w, 3]]) for (const y of [TOP + 5, TOP + 13]) for (let k = 0; fine && k < many; k++) {
    pane(p, f, (k + 0.5) * f.span / many, 0.9, y, y + 3, GLASS, 0.15);
  }

  // --- la doppia loggia al centro, a due piani sopra il viale, con le due scale ---
  for (const [y0, y1, half, out] of [[TOP, TOP + 8.4, 8, 7], [TOP + 8.4, TOP + 15, 5.5, 4]]) {
    box(p, [-half, half], [y0, y1], [z1, z1 + out], TRIM, { low: shade(TRIM, 0.82) });
    const f = line([-half, z1 + out], [half, z1 + out]);
    for (let k = 0; k < 3; k++) light(p, f, (k + 0.5) * half * 2 / 3, half * (k === 1 ? 0.25 : 0.17), y0 + 0.8, y0 + (k === 1 ? 4.2 : 3.6), { color: DARK, seg: fine ? 5 : 2 });
    box(p, [-half - 0.5, half + 0.5], [y1 - 0.4, y1 + 0.9], [z1, z1 + out + 0.5], shade(TRIM, 1.04), { low: shade(TRIM, 0.85) });
  }
  for (const s of [-1, 1]) p.quad([s * 8, TOP + 8, z1 + 0.5], [s * 8, TOP + 8, z1 + 5], [s * 22, TOP, z1 + 5], [s * 22, TOP, z1 + 0.5], STONE);
  // le logge in testa al viale: la Gran Loggia a destra, la fontana d'Europa a sinistra
  for (const x of [-W + 3.2, W - 3.2]) {
    box(p, [x - 3.2, x + 3.2], [TOP, TOP + 9], [-41, -34], TRIM, { low: shade(TRIM, 0.8) });
    light(p, line([x - 3.2, -34], [x + 3.2, -34]), 3.2, 1.8, TOP + 0.3, TOP + 5, { color: DARK, seg: fine ? 5 : 2 });
  }

  // una vasca tonda o un getto: cono chiaro
  const jet = (x, y, z, h, r) => drum(p, { x, z, n: fine ? 5 : 3, r0: r, r1: 0, y0: y, y1: y + h, color: SPRAY, low: shade(SPRAY, 0.85) });
  const pool = (x0, x1, z0_, z1_, y, rim = 0.9) => {
    box(p, [x0 - rim, x1 + rim], [y, y + 0.5], [z0_ - rim, z1_ + rim], STONE);
    p.quad([x0, y + 0.6, z1_], [x1, y + 0.6, z1_], [x1, y + 0.6, z0_], [x0, y + 0.6, z0_], WATER);
  };

  // --- le Cento Fontane: tre file di getti lungo il muro della terrazza di mezzo ---
  const C = m.cento_fontane_m / 2, wz = -18;
  pool(-C, C, wz + 0.8, wz + 3.2, 26, 0.5);
  wall(p, line([-C, wz + 0.2], [C, wz + 0.2]), { y0: 26, y1: 31, color: shade(HEDGE, 1.15), low: MOSS });
  const jets = fine ? 34 : 12;
  for (let k = 0; k < jets; k++) {
    const x = -C + (k + 0.5) * 2 * C / jets;
    jet(x, 26.5, wz + 2, 4.2, fine ? 0.9 : 1.6);
    if (fine) for (const y of [28.2, 30.4]) pane(p, line([-C, wz + 0.2], [C, wz + 0.2]), x + C + 1.4, 0.35, y - 1.2, y + 0.4, SPRAY, 0.2);
  }
  // la fontana dell'Ovato, in testa al viale
  drum(p, { x: -W + 8, z: -11, n: fine ? 12 : 6, r0: 6.5, y0: 26, y1: 27.2, color: STONE, top: WATER });
  jet(-W + 8, 27, -11, 6, 2);
  // la fontana dei Draghi al centro
  drum(p, { x: 0, z: 5, n: fine ? 14 : 6, r0: 6.5, y0: 16, y1: 17.4, color: STONE, top: WATER });
  jet(0, 17, 5, 9, 1.4);

  // --- la scala sull'asse, da una terrazza all'altra ---
  for (let k = 1; k < 5; k++) {
    const [z, y] = steps[k], below = steps[k + 1][1];
    p.quad([-3.5, y + 0.1, z - 1], [3.5, y + 0.1, z - 1], [3.5, below + 0.1, z + 8], [-3.5, below + 0.1, z + 8], STONE);
  }

  // --- la fontana dell'Organo e quella di Nettuno, a sinistra in basso ---
  const ox = -W + 10;
  box(p, [ox - 8, ox + 8], [7, 23], [14, 20], TRIM, { low: shade(TRIM, 0.78) });
  const organ = line([ox - 8, 20], [ox + 8, 20]);
  light(p, organ, 8, 3, 13, 18, { color: DARK, seg: fine ? 6 : 2 });
  if (fine) for (const u of [2.5, 13.5]) light(p, organ, u, 1.3, 14, 17.5, { color: DARK, seg: 4 });
  box(p, [ox - 9, ox + 9], [23, 24.4], [13, 21], shade(TRIM, 1.05));
  p.tri(organ(3, 24.4, -1), organ(13, 24.4, -1), organ(8, 28.5, -1), TRIM);
  pool(ox - 8, ox + 8, 28, 40, 1);
  pane(p, line([ox - 7, 27.1], [ox + 7, 27.1]), 7, 6, 1, 8, SPRAY, 0.15);
  for (let k = 0; k < 5; k++) jet(ox - 6 + k * 3, 1.5, 34, [7, 10, 15, 10, 7][k], 1.3);

  // --- le tre Peschiere in fila, con la siepe ai bordi ---
  const first = ox + 13, side = (W - 4 - first) / m.peschiere;
  for (let k = 0; k < m.peschiere; k++) {
    const x = first + k * side;
    pool(x + 1.2, x + side - 1.2, 30, 42, 1);
    if (fine) for (const s of [0.25, 0.75]) for (const z of [30.6, 41.4]) jet(x + side * s, 1.6, z, 2.2, 0.5);
  }

  // --- giardino: siepi in basso, cipressi e pini sulle terrazze ---
  p.land(() => {
    // macchie di verde sui fianchi della salita
    for (const s of [-1, 1]) {
      const f = s > 0 ? line([W, D - 40], [W, -D]) : line([-W, -D], [-W, D - 40]);
      for (let k = 0; fine && k < 26; k++) {
        const u = 4 + (f.span - 8) * jitter(k * 13 + s + 2), depth = s > 0 ? u : f.span - u, ground = depth > 90 ? 44 : depth > 60 ? 28 : 12;
        const r = 2.2 + 2.6 * jitter(k * 7 + s), y = r + jitter(k * 11 + s + 5) * Math.max(1, ground - 2 * r);
        disc(p, f, Math.max(r, Math.min(f.span - r, u)), Math.max(r * 1.2, y), r, shade(HEDGE, 0.85 + 0.4 * jitter(k * 3)), 0.04 + 0.002 * k, 7, 1.2);
      }
    }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const x = -34 + i * 22 + (i > 1 ? 2 : 0), z = 47 + j * 9;
      box(p, [x - 7.5, x + 7.5], [1, 2.8], [z, z + 6], HEDGE, { top: shade(HEDGE, 1.2) });
      if (fine) p.quad([x - 5.5, 2.85, z + 4.5], [x + 5.5, 2.85, z + 4.5], [x + 5.5, 2.85, z + 1.5], [x - 5.5, 2.85, z + 1.5], LAWN);
    }
    const cypress = (x, y, z, h, r) => {
      const c = shade(CYPRESS, 0.85 + 0.35 * jitter(x * 3 + z));
      if (fine) drum(p, { x, z, n: 6, r0: r * 0.6, r1: r, y0: y, y1: y + h * 0.35, color: c, top: null });
      drum(p, { x, z, n: fine ? 6 : 3, r0: r, r1: 0, y0: y + (fine ? h * 0.35 : 0), y1: y + h, color: shade(c, 1.15), low: c });
    };
    // cipressi e chiome ai fianchi e ai lati della scala, lasciando libero il viale e la facciata
    const spots = [[-51, 35, -27], [51, 35, -27], [40, 35, -25], [-40, 35, -25], [52, 26, -9], [43, 26, -7], [-30, 16, 4], [33, 16, 6], [48, 16, 2],
      [-9, 7, 21], [9, 7, 21], [24, 7, 18], [40, 7, 22], [52, 7, 16], [-23, 7, 22], [52, 1, 46], [-52, 1, 50], [-9, 1, 62], [13, 1, 62], [52, 1, 62]];
    spots.forEach(([x, y, z], k) => { if (fine || k % 2 === 0) cypress(x, y, z, 10 + 6 * jitter(k + 3), 2.4); });
    const crowns = [[-22, 35, -26], [20, 35, -26], [26, 26, -8], [-22, 26, -8], [19, 16, 3], [-18, 16, 2], [43, 16, 8], [-43, 16, -1], [30, 7, 22], [47, 7, 20], [-14, 35, -27], [13, 26, -8]];
    crowns.forEach(([x, y, z], k) => {
      if (!fine && k % 2) return;
      const r = 4 + 2 * jitter(k * 5), g = shade(PINE, 0.9 + 0.3 * jitter(k));
      drum(p, { x, z, n: fine ? 7 : 4, r0: r * 0.7, r1: r, y0: y, y1: y + r * 0.9, color: g, top: null });
      drum(p, { x, z, n: fine ? 7 : 4, r0: r, r1: 0, y0: y + r * 0.9, y1: y + r * 1.8, color: shade(g, 1.2), low: g });
    });
  });
}, { turned: true });
