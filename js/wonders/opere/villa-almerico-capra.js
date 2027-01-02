// La Rotonda: quattro pronai uguali di sei colonne col frontone e la scalinata, la cupola bassa a gradoni col lanternino, sul
// prato.
import { box, column, drum, light, line, meadow, mix, moved, pane, pediment, plate, ring, round, shade, sweep, wall, work } from "../parts.js";

const WALL = "#e6d4a8", STONE = "#f0e8d4", GREY = "#b5ae9c", TILES = "#ad6a50", DOME = "#b4775c", DARK = "#4a3d30", STATUE = "#d9d5c8";

export default work("villa-almerico-capra", {
  corpo_m: 25, con_i_pronai_m: 34.8, con_le_scale_m: 49.2, altezza_m: 24.2, pronai: 4, colonne_per_pronao: 6,
}, (p, fine, m) => {
  const B = m.corpo_m / 2, P = m.con_i_pronai_m / 2, S = m.con_le_scale_m / 2, H = m.altezza_m, FLOOR = 3.4, COL = 10.1, ENT = 11.4, EAVE = 14, half = 7.2;
  // il prato in cima al colle
  p.land(() => plate(p, round(S + 4, S + 4, fine ? 28 : 12), 0.05, meadow(8, 0, 5)));
  const statue = (x, y, z) => {
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.42, r1: 0.3, y0: y, y1: y + 1.5, color: STATUE, top: null });
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.3, r1: 0, y0: y + 1.5, y1: y + 2.1, color: STATUE });
  };
  // corpo quadrato, zoccolo e cornici
  box(p, [-B, B], [0, EAVE], [-B, B], WALL, { low: shade(WALL, 0.72), top: null });
  const ledge = (e, y0, y1) => box(p, [-e, e], [y0, y1], [-e, e], STONE, { low: shade(STONE, 0.7), top: null });
  ledge(B + 0.25, FLOOR - 0.3, FLOOR);
  if (fine) ledge(B + 0.3, ENT - 0.4, ENT);
  ledge(B + 0.4, EAVE - 0.4, EAVE);
  // tetto a quattro falde fino al tamburo della cupola
  const E = B + 0.6, I = 5.4, R0 = 17;
  for (let k = 0; k < m.pronai; k++) p.within(moved(0, 0, 0, k * Math.PI / 2), () => {
    p.quad([-E, EAVE, E], [E, EAVE, E], [I, R0, I], [-I, R0, I], [shade(TILES, 0.85), shade(TILES, 0.85), TILES, TILES]);
    const f = line([-B, B], [B, B]);
    for (const x of [-9.8, 9.8]) {
      // finestra del piano nobile col timpano, quella quadrata dell'attico e quella del basamento
      const u = B + x;
      pane(p, f, u, 0.75, 4.3, 7.4, DARK, 0.1);
      if (!fine) continue;
      pane(p, f, u, 1.05, 7.5, 7.85, STONE, 0.12);
      p.tri(f(u - 1.2, 7.9, 0.14), f(u + 1.2, 7.9, 0.14), f(u, 8.8, 0.14), STONE);
      pane(p, f, u, 0.6, 12, 13.2, DARK, 0.1);
      pane(p, f, u, 0.5, 1, 2.2, DARK, 0.1);
    }
    // loggia: basamento, muri di fianco ad arco, porta
    box(p, [-half, half], [0, FLOOR], [B, P], shade(WALL, 0.94), { low: shade(WALL, 0.7), top: GREY });
    for (const s of [-1, 1]) {
      const x = [s * half - (s > 0 ? 0.6 : 0), s * half + (s < 0 ? 0.6 : 0)];
      box(p, x, [FLOOR, COL], [B, P - 1.7], WALL, { top: null });
      if (fine) light(p, s > 0 ? line([half, P - 1.7], [half, B]) : line([-half, B], [-half, P - 1.7]), (P - 1.7 - B) / 2, 1.3, FLOOR, 7.6, { seg: 6, color: "#6d5c44", frame: STONE, edge: 0.3 });
    }
    const front = line([-B, B], [B, B]);
    pane(p, front, B, 1.1, FLOOR, 8.4, DARK, 0.1);
    if (fine) for (const x of [-4, 4]) { pane(p, front, B + x, 0.6, 4, 7, DARK, 0.1); pane(p, front, B + x, 0.55, 8.4, 9.5, DARK, 0.1); }
    // sei colonne ioniche, trabeazione, frontone e tetto del pronao
    const z = P - 0.75, x0 = half - 0.55, many = m.colonne_per_pronao;
    for (let i = 0; i < many; i++) {
      const x = -x0 + 2 * x0 * i / (many - 1);
      if (!fine) { drum(p, { x, z, n: 3, r0: 0.55, y0: FLOOR, y1: COL, color: STONE, top: null }); continue; }
      column(p, x, z, { y0: FLOOR, y1: COL - 0.45, r0: 0.5, r1: 0.42, n: 8, flute: 0.93, color: STONE });
      box(p, [x - 0.66, x + 0.66], [COL - 0.45, COL], [z - 0.52, z + 0.52], STONE, { low: shade(STONE, 0.75) });
    }
    box(p, [-half, half], [COL, ENT], [B, P - 0.1], STONE, { low: shade(STONE, 0.72), top: null });
    const g = line([-half - 0.3, P - 0.1], [half + 0.3, P - 0.1]), rise = 3.8, G = half + 0.3, back = 7;
    pediment(p, g, 0, g.span, ENT, rise, { color: STONE, edge: 0.6, out: 0.35, field: shade(WALL, 0.98) });
    for (const s of [-1, 1]) p.quad([s * G, ENT, P], [s * G, ENT, back], [0, ENT + rise, back], [0, ENT + rise, P], [shade(TILES, 0.85), shade(TILES, 0.85), TILES, TILES]);
    statue(0, ENT + rise - 0.2, P - 0.5);
    if (fine) for (const s of [-1, 1]) statue(s * (half - 0.2), ENT + 0.3, P - 0.5);
    // scalinata fra i due muretti, con le statue in testa
    const steps = fine ? 11 : 2, run = (S - P) / steps, wide = half - 1.4;
    for (let i = 0; i < steps; i++) box(p, [-wide, wide], [0, FLOOR * (steps - i) / steps], [P + i * run, P + (i + 1) * run], shade(GREY, i % 2 ? 0.94 : 1.06),
      { low: shade(GREY, 0.72) });
    for (const s of [-1, 1]) {
      const x = s * (half - 0.7);
      box(p, [x - 0.7, x + 0.7], [0, FLOOR + 0.4], [P, P + 5.6], shade(WALL, 0.9), { low: shade(WALL, 0.66), top: STONE });
      if (fine) statue(x, FLOOR + 0.4, P + 4.9);
    }
  });
  // cupola: tamburo, gradoni, calotta e lanternino
  const n = fine ? 32 : 12, round_ = ring(0);
  const profile = fine ? [[6.3, R0 - 0.4], [6.3, 18.3], [5.8, 18.3], [5.5, 19.2], [5, 19.2], [4.6, 20], [4.1, 20], [3.4, 20.9], [2.4, 21.6], [1.2, 22]]
    : [[6.3, R0 - 0.4], [6.3, 18.3], [4.8, 20], [1.2, 22]];
  const tones = profile.slice(1).map((q, i) => i === 0 ? WALL : q[1] === profile[i][1] ? mix(DOME, STONE, 0.4) : DOME);
  sweep(p, round_, { n, profile, colors: tones });
  drum(p, { n: fine ? 8 : 6, r0: 1.2, y0: 22, y1: 23.2, color: STONE, top: null });
  drum(p, { n: fine ? 8 : 6, r0: 1.45, r1: 0, y0: 23.2, y1: H, color: DOME });
  if (fine) for (let k = 0; k < 8; k++) pane(p, line(...[k - 0.5, k + 0.5].map(v => [1.2 * Math.sin(v * Math.PI / 4), 1.2 * Math.cos(v * Math.PI / 4)])), 0.46, 0.22, 22.25, 22.95, DARK, 0.05);
}, { turned: true });
