// stazione-di-firenze-santa-maria-novella: il volume basso e disteso di pietraforte, senza cornici, tagliato dalla «cascata di
// vetro» a sette fasce che scende dal tetto sulla fronte, con la lunga pensilina a sinistra e il corpo tondo in fondo. Delle
// ali e delle pensiline dei binari si vede solo l'inizio. La facciata sulla piazza guarda +z. I pezzi comuni sono in parts.js.
import { box, line, pane, plate, prism, shade, wall, work } from "../parts.js";

export default work("stazione-di-firenze-santa-maria-novella", {
  larghezza_m: 174, profondita_m: 110, altezza_m: 14, fasce: 7,
}, (p, fine, m) => {
  const STONE = "#b4945f", CAP = "#c9ad77", ROOF = "#8d8878", GLASS = "#b3cbd3", RIB = "#55605f", DARK = "#33302a",
    CANOPY = "#d8d3c2", COPPER = "#7d9a8c";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  const body = (x0, x1, z0, z1, h, color = STONE) => {
    box(p, [x0, x1], [0, h - 0.4], [z0, z1], color, { low: shade(color, 0.72), top: ROOF });
    box(p, [x0, x1], [h - 0.4, h], [z0, z1], CAP, { low: CAP, top: ROOF });
  };
  // le righe orizzontali della pietra
  const courses = (a, b, h) => {
    const f = line(a, b);
    if (fine) for (let y = 1.2; y < h - 0.6; y += 1.15) pane(p, f, f.span / 2, f.span / 2, y, y + 0.1, shade(STONE, 0.74), 0.03);
  };
  const Z = D - 20;                           // filo dei corpi dietro la sporgenza d'ingresso

  // --- il corpo della vetrata: la torre a sinistra, il muro alto a destra, l'ala bassa degli uffici ------------------------
  body(-17, -3, -7, Z, H); courses([-17, Z], [-3, Z], H);
  body(13, 39, -7, Z, H - 0.8); courses([13, Z], [39, Z], H - 0.8);
  body(39, 72, -7, Z - 9, 9); courses([39, Z - 9], [72, Z - 9], 9);
  // l'orologio sulla torre
  const tower = line([-17, Z], [-3, Z]);
  pane(p, tower, 11, 0.9, 10.4, 12.4, "#efe8d5", 0.15);
  pane(p, tower, 11, 0.15, 11.2, 12.2, DARK, 0.2);

  // --- la cascata di vetro: sette fasce che corrono sul tetto, scendono sulla fronte e continuano sulla sporgenza ----------
  const x0 = -3, x1 = 13, wide = (x1 - x0) / m.fasce, top = H - 0.3;
  box(p, [x0, x1], [0, top - 0.7], [-7, Z - 0.6], RIB, { low: DARK });
  const front = line([x0, Z], [x1, Z]);
  for (let k = 0; k < m.fasce; k++) {
    const a = x0 + k * wide + 0.3, b = x0 + (k + 1) * wide - 0.3, u = (k + 0.5) * wide;
    p.quad([a, top, -7], [b, top, -7], [b, top, Z], [a, top, Z], GLASS);
    pane(p, front, u, wide / 2 - 0.3, 6.6, top, GLASS, 0);
    if (fine) for (const s of [-1, 1]) {
      const x = u + x0 + s * (wide / 2 - 0.3);
      p.quad([x, top - 0.7, -7], [x, top - 0.7, Z - 0.6], [x, top, Z], [x, top, -7], shade(GLASS, 0.6));
    }
  }
  if (fine) for (const y of [9, 11.4]) pane(p, front, front.span / 2, front.span / 2, y, y + 0.12, RIB, 0.05);
  // la sporgenza d'ingresso, bassa, con la striscia di vetrate
  body(-8, 27, Z, D - 10, 6.2);
  const porch = line([-8, D - 10], [27, D - 10]);
  pane(p, porch, 23.5, 9.5, 2.4, 5.4, GLASS, 0.1);
  if (fine) for (let u = 14; u <= 33; u += 19 / 7) pane(p, porch, u, 0.2, 2.4, 5.4, RIB, 0.15);
  pane(p, porch, 7, 5, 0, 3.6, DARK, 0.1);
  box(p, [-10, 8], [3.8, 4.5], [D - 10, D], CANOPY, { low: shade(CANOPY, 0.6) });

  // --- a sinistra l'ala bassa con la lunga pensilina e, dietro, il gradino più alto ---------------------------------------
  body(-48, -17, -7, Z - 12, 7); courses([-48, Z - 12], [-17, Z - 12], 7);
  body(-46, -17, -7, Z - 20, 9);
  box(p, [-46, -10], [3.8, 4.4], [Z - 12, Z - 5], CANOPY, { low: shade(CANOPY, 0.6) });
  const wing = line([-48, Z - 12], [-17, Z - 12]);
  for (let u = 2.5; u < wing.span - 1; u += fine ? 3.4 : 10) pane(p, wing, u, 0.95, 0, 3.2, DARK, 0.1);

  // --- il corpo a fondo tondo, verso via Alamanni ---------------------------------------------------------------------------
  const curve = [[-48, Z - 20], [-56, Z - 21], [-66, Z - 27], [-74, Z - 35], [-80, -12], [-W, -20]];
  const end = [...curve, [-W, -30], [-73, -30], [-73, -24], [-48, -24]];
  prism(p, end, 0, 8.6, { color: STONE, low: shade(STONE, 0.72), top: ROOF });
  prism(p, [[-48, Z - 26], [-58, Z - 27], [-68, -6], [-72, -18], [-48, -18]], 8.6, 10.4, { color: CAP, low: CAP, top: ROOF });
  for (let k = 0; k + 1 < curve.length; k++) {
    const f = line(curve[k + 1], curve[k]);
    for (const y of [2, 5.6]) pane(p, f, f.span / 2, f.span / 2 - 0.5, y, y + 1.4, DARK, 0.08);
  }

  // --- le ali lungo i binari (solo l'inizio), la galleria di testa e le pensiline -------------------------------------------
  const Zb = -D;
  for (const [a, b, h] of [[71, W, 11], [-W, -73, 8], [-45, -32, 8]]) {
    const z1 = a > 0 ? Z - 9 : -24;
    body(a, b, Zb, z1, h);
    if (!fine) continue;
    for (const f of [line([b, z1], [b, Zb]), line([a, Zb], [a, z1])]) for (let u = 3; u < f.span - 2; u += 5) for (const y of [2.4, 6]) {
      if (y + 1.6 < h) pane(p, f, u, 1.1, y, y + 1.6, DARK, 0.06);
    }
  }
  // la galleria di testa, col tetto «inginocchiato» e il lucernario
  box(p, [-32, 71], [0, 7], [-29, -7], STONE, { top: CANOPY });
  box(p, [-32, 71], [7, 8], [-20, -10], GLASS, { low: RIB, top: shade(GLASS, 0.85) });
  for (let k = 0; k < 7; k++) {
    const x = -28 + k * 14;
    box(p, [x, x + 5], [4, 4.6], [Zb, -29], COPPER, { low: DARK, top: shade(COPPER, 1.1) });
    if (fine) for (let z = Zb + 2; z < -31; z += 8) box(p, [x + 2.2, x + 2.8], [0, 4], [z, z + 0.6], RIB);
  }
  // le finestre del fianco destro verso la piazza
  const right = line([39, Z - 9], [72, Z - 9]);
  if (fine) for (let u = 3; u < right.span - 2; u += 4) pane(p, right, u, 1.1, 2, 4.4, DARK, 0.08);
  p.land(() => plate(p, [[-48, D], [39, D], [39, Z - 20], [-48, Z - 20]], 0.05, "#a59d8c"));
}, { turned: true });
