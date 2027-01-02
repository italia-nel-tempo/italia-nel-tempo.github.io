// Ara Pacis: il recinto di marmo scolpito, senza tetto, sul basso podio con la rampa davanti, e dentro l'altare sui suoi gradini.
import { box, disc, faces, jitter, line, pane, shade, work } from "../parts.js";

const MARBLE = "#ded6c4", TRIM = "#efe8d8", SUNK = "#a99b81", PODIUM = "#c3bcae", FLOOR = "#b5ac99";

export default work("ara-pacis", {
  larghezza_m: 10.62, recinto_profondo_m: 11.65, profondita_m: 14.3, altezza_m: 6, porta_larga_m: 3.6, gradini: 9,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, H = m.altezza_m, BACK = -m.profondita_m / 2, FRONT = BACK + m.recinto_profondo_m, MID = (BACK + FRONT) / 2;
  const X = W - 0.18, Z = m.recinto_profondo_m / 2 - 0.18, T = 0.55, door = m.porta_larga_m / 2, PODIUM_Y = 1.5, DOOR_Y = 4.9, CROWN = H - 0.75;
  const walls = (y0, y1, color, out, low) => {
    const x = X + out, z = Z + out, gap = door;
    for (const s of [-1, 1]) {
      box(p, [s > 0 ? x - T : -x, s > 0 ? x : -x + T], [y0, y1], [MID - z, MID + z], color, { low });
      for (const q of [-1, 1]) box(p, [q > 0 ? gap : -x + T, q > 0 ? x - T : -gap], [y0, y1], [MID + s * z - (s > 0 ? T : 0), MID + s * z + (s < 0 ? T : 0)], color, { low });
    }
  };
  box(p, [-X, X], [0, PODIUM_Y], [MID - Z, MID + Z], PODIUM, { low: shade(PODIUM, 0.74), top: FLOOR });
  walls(PODIUM_Y, PODIUM_Y + 0.3, TRIM, 0.08, shade(TRIM, 0.72));
  walls(PODIUM_Y + 0.3, CROWN, MARBLE, 0, shade(MARBLE, 0.86));
  // gli architravi sopra le due porte e la cornice tutt'attorno
  for (const s of [-1, 1]) {
    const z = MID + s * Z;
    box(p, [-door, door], [DOOR_Y, CROWN], [s > 0 ? z - T : z, s > 0 ? z : z + T], MARBLE, { low: shade(MARBLE, 0.7) });
  }
  for (const [x, z] of [[[-W, W], [FRONT - T - 0.18, FRONT]], [[-W, W], [BACK, BACK + T + 0.18]], [[-W, -W + T + 0.18], [BACK + T + 0.18, FRONT - T - 0.18]],
    [[W - T - 0.18, W], [BACK + T + 0.18, FRONT - T - 0.18]]]) box(p, x, [CROWN + 0.35, H], z, TRIM, { low: shade(TRIM, 0.68) });
  walls(CROWN, CROWN + 0.35, MARBLE, 0.02, shade(MARBLE, 0.9));
  // la rampa di gradini davanti alla porta, fra due sponde
  const run = m.profondita_m - m.recinto_profondo_m, n = fine ? m.gradini : 3;
  for (let k = 0; k < n; k++) {
    const y = PODIUM_Y * (n - k) / n;
    box(p, [-door - 0.25, door + 0.25], [0, y], [FRONT - 0.18 + (run + 0.18) * k / n, FRONT - 0.18 + (run + 0.18) * (k + 1) / n], shade(PODIUM, 1.04),
      { low: shade(PODIUM, 0.66), top: shade(TRIM, k % 2 ? 0.96 : 1.04) });
  }
  for (const s of [-1, 1]) {
    const x0 = s * (door + 0.25), x1 = s * (door + 0.65), z0 = FRONT - 0.18, z1 = BACK + m.profondita_m, top = shade(TRIM, 0.95);
    p.quad([x0, PODIUM_Y + 0.12, z0], [x1, PODIUM_Y + 0.12, z0], [x1, 0.25, z1], [x0, 0.25, z1], top);
    for (const x of [x0, x1]) p.quad([x, 0, z0], [x, 0, z1], [x, 0.25, z1], [x, PODIUM_Y + 0.12, z0], shade(PODIUM, 0.9));
    p.quad([x0, 0, z1], [x1, 0, z1], [x1, 0.25, z1], [x0, 0.25, z1], PODIUM);
  }
  // l'altare: tre gradini, il blocco, la mensa fra le due sponde coi riccioli
  const altar = (x, y0, y1, z, color) => box(p, [-x, x], [y0, y1], [MID - z, MID + z], color, { low: shade(color, 0.75) });
  for (let k = 0; k < (fine ? 3 : 1); k++) altar(3.5 - k * 0.35, PODIUM_Y + k * 0.28, PODIUM_Y + (fine ? k + 1 : 3) * 0.28, 3.9 - k * 0.35, shade(PODIUM, 1 + k * 0.04));
  altar(2.3, PODIUM_Y + 0.84, 3.6, 2.3, MARBLE);
  altar(1.5, 3.6, 4.2, 1.2, TRIM);
  for (const s of [-1, 1]) {
    box(p, [s * 1.9 - 0.4, s * 1.9 + 0.4], [3.6, 4.75], [MID - 1.9, MID + 1.9], MARBLE, { low: shade(MARBLE, 0.8) });
    box(p, [s * 1.9 - 0.55, s * 1.9 + 0.55], [4.75, 5.1], [MID - 2.05, MID + 2.05], TRIM, { low: shade(TRIM, 0.7) });
    if (fine) for (const q of [-1, 1]) {
      const g = line([s * 1.9 - 0.6, MID + q * 2.07], [s * 1.9 + 0.6, MID + q * 2.07]);
      disc(p, g, 0.6, 5.05, 0.42, TRIM, 0, 10); disc(p, g, 0.6, 5.05, 0.17, SUNK, q * 0.03, 8);
    }
  }
  // i rilievi sulle quattro facce: girali in basso, la fascia a meandro, le figure in alto, le paraste agli angoli e alle porte
  const f = faces([-X, X], [MID - Z, MID + Z]);
  const sculpt = (g, a, b, seed, procession) => {
    const mid = (a + b) / 2, half = (b - a) / 2;
    pane(p, g, mid, half, 2.05, 3.45, SUNK, 0.03);
    pane(p, g, mid, half, 3.75, 5.1, shade(SUNK, 1.06), 0.03);
    pane(p, g, mid, half, 3.47, 3.73, TRIM, 0.04);
    if (!fine) {
      for (let u = a + 0.5; u < b - 0.3; u += 1.5) { pane(p, g, u, 0.4, 2.3, 3.2, TRIM, 0.06); pane(p, g, u, 0.25, 3.8, 4.9, TRIM, 0.06); }
      return;
    }
    for (let u = a + 0.15, k = 0; u < b - 0.1; u += 0.32, k++) pane(p, g, u, 0.09, k % 2 ? 3.52 : 3.6, k % 2 ? 3.6 : 3.68, shade(SUNK, 0.8), 0.07);
    const count = Math.max(1, Math.round((b - a) / 1.25));
    for (let i = 0; i < count; i++) {
      const u = a + (i + 0.5) * (b - a) / count, r = Math.min(0.55, (b - a) / count * 0.46);
      // un girale: due cerchi concentrici e un ricciolo sopra
      for (const [dx, y, q] of [[0, 2.55, 1], [r * 0.55, 3.15, 0.55]]) {
        disc(p, g, u + dx, y, r * q, TRIM, 0.05, 9); disc(p, g, u + dx, y, r * q * 0.6, SUNK, 0.07, 8); disc(p, g, u + dx, y, r * q * 0.28, TRIM, 0.09, 6);
      }
    }
    const people = Math.max(2, Math.round((b - a) / (procession ? 0.46 : 0.6)));
    for (let i = 0; i < people; i++) {
      const u = a + (i + 0.5) * (b - a) / people, tall = 4.62 + jitter(seed * 13 + i * 7) * 0.22, wide = (b - a) / people * 0.36;
      pane(p, g, u, wide, 3.8, tall, i % 2 ? TRIM : MARBLE, 0.06 + (i % 2) * 0.02);
      disc(p, g, u, tall + 0.15, 0.15, TRIM, 0.09, 6);
    }
  };
  const post = (g, u) => {
    pane(p, g, u, 0.28, PODIUM_Y + 0.3, CROWN, TRIM, 0.09);
    pane(p, g, u, 0.36, CROWN - 0.28, CROWN, TRIM, 0.11);
    if (fine) for (let y = 2.2; y < 4.9; y += 0.42) disc(p, g, u, y, 0.13, SUNK, 0.11, 6);
  };
  for (const [g, side] of [[f.s, 1], [f.n, 2]]) {
    const c = g.span / 2;
    for (const [a, b] of [[0.55, c - door - 0.6], [c + door + 0.6, g.span - 0.55]]) sculpt(g, a, b, side * 7 + a, false);
    for (const u of [0.28, c - door - 0.32, c + door + 0.32, g.span - 0.28]) post(g, u);
    // la mostra della porta
    for (const s of [-1, 1]) pane(p, g, c + s * (door + 0.08), 0.08, PODIUM_Y, DOOR_Y + 0.16, TRIM, 0.12);
    pane(p, g, c, door + 0.16, DOOR_Y, DOOR_Y + 0.16, TRIM, 0.12);
  }
  for (const [g, side] of [[f.e, 3], [f.w, 4]]) {
    sculpt(g, 0.55, g.span - 0.55, side, true);
    for (const u of [0.28, g.span - 0.28]) post(g, u);
  }
}, { turned: true });
