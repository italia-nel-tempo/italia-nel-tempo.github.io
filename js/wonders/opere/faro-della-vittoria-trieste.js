// faro-della-vittoria-trieste: la grande colonna scanalata di pietra bianca sul basamento tondo, il ballatoio su mensole, la
// lanterna di bronzo verde e in cima la Vittoria alata; davanti il marinaio di pietra. Fronte verso +z. I pezzi comuni sono in
// parts.js.
import { TAU, ball, box, column, drum, pane, ringAt, shade, work } from "../parts.js";

const STONE = "#ece8dd", SHADOW = "#a9a295", BRONZE = "#5f8f78", GLASS = "#3f6f68", DARK = "#33302a";

export default work("faro-della-vittoria-trieste", {
  diametro_m: 16.7, altezza_m: 67.85, vittoria_m: 7.2, marinaio_m: 8.6, scanalature: 16,
}, (p, fine, m) => {
  const R = m.diametro_m / 2, TOP = m.altezza_m, n = fine ? 24 : 12;
  const tier = (r0, r1, y0, y1, color = STONE, top = color) => drum(p, { n, r0, r1, y0, y1, color, low: shade(color, 0.8), top });
  // il basamento tondo a scarpa, la cornice sulle mensole e il parapetto
  tier(R, R - 0.9, 0, 3);
  tier(R - 1.1, R - 1.5, 3, 11.6);
  tier(R - 1.4, R - 0.5, 11.6, 12.6, SHADOW);
  if (fine) tier(R - 0.5, R - 0.5, 12.6, 13.2);
  tier(R - 0.9, R - 1, 13.2, 14.8);
  tier(5.6, 5, 14.8, 16.6);
  if (fine) {
    for (let k = 0; k < 24; k++) {
      const f = ringAt(0, 0, R - 0.75), u = (k + 0.5) / 24;
      pane(p, f, u, 0.006, 11.7, 12.6, STONE, 0.25);
    }
    for (const [u, y] of [[0.12, 7], [0.88, 7], [0.25, 5], [0.75, 5], [0.5, 8]]) pane(p, ringAt(0, 0, R - 1.3), u, 0.008, y, y + 2, DARK, 0.15);
  }
  // la colonna scanalata
  column(p, 0, 0, { y0: 16.6, y1: 47, r0: 4.5, r1: 3.6, n: fine ? m.scanalature * 2 : 10, flute: 0.8, color: STONE });
  if (fine) for (const y of [25, 36]) pane(p, ringAt(0, 0, 4.45 - (y - 16.6) * 0.03), 0, 0.007, y, y + 1.4, DARK, 0.06);
  // il capitello su mensole e il ballatoio
  if (fine) tier(3.9, 3.9, 46.6, 47.6);
  tier(3.7, 5.4, 47.6, 50.4, SHADOW);
  if (fine) for (let k = 0; k < 16; k++) {
    const a = k / 16 * TAU, at = (r, y, s) => [r * Math.sin(a + s), y, r * Math.cos(a + s)];
    p.quad(at(3.9, 47.8, -0.07), at(3.9, 47.8, 0.07), at(5.55, 50.4, 0.07), at(5.55, 50.4, -0.07), STONE);
  }
  tier(5.6, 5.6, 50.4, 51.2);
  tier(5.2, 5.2, 51.2, 52.8, STONE, SHADOW);
  // la lanterna di vetro e bronzo e la cupola verde
  tier(3.6, 3.6, 52.8, 54.2, BRONZE);
  tier(3.2, 3.2, 54.2, 57.2, GLASS);
  if (fine) for (let k = 0; k < 16; k++) pane(p, ringAt(0, 0, 3.2), k / 16, 0.006, 54.2, 57.2, BRONZE, 0.12);
  if (fine) tier(3.9, 3.9, 55.4, 55.8, BRONZE);
  tier(3.6, 3.6, 57.2, 57.8, BRONZE);
  tier(3.3, 2.5, 57.8, 59.4, BRONZE);
  tier(2.5, 0.9, 59.4, 60.65, BRONZE);
  // la Vittoria alata, ingrossata per leggerla
  const feet = TOP - m.vittoria_m, wing = shade(BRONZE, 1.1);
  drum(p, { n: fine ? 8 : 4, r0: 1.2, r1: 0.5, y0: feet, y1: feet + 4.6, color: BRONZE });
  ball(p, [0, feet + 5.2, 0], 0.65, BRONZE, 5);
  for (const s of [-1, 1]) {
    p.tri([s * 0.3, feet + 3.4, -0.4], [s * 4, TOP, -0.9], [s * 0.5, feet + 4.9, -0.4], wing);
    p.tri([s * 0.3, feet + 3.4, -0.4], [s * 3.2, feet + 4.4, -0.8], [s * 4, TOP, -0.9], wing);
  }
  p.quad([0.3, feet + 4.2, 0.2], [0.7, feet + 4.2, 0.2], [1.5, feet + 6.4, 0.6], [1.15, feet + 6.5, 0.6], BRONZE);
  // lo sperone davanti col marinaio e l'àncora
  box(p, [-3.6, 3.6], [0, 13.2], [5, R], STONE, { low: shade(STONE, 0.78) });
  box(p, [-2.6, 2.6], [13.2, 15.4], [4.4, R - 0.6], STONE);
  box(p, [-1.9, 1.9], [15.4, 24], [3.4, 5], STONE);
  const s0 = 15.4, sh = m.marinaio_m, z = 6, white = "#f7f4ec", st = (x0, x1, y0, y1, d) => box(p, [x0, x1], [s0 + sh * y0, s0 + sh * y1], [z - d, z + d], white, { low: shade(white, 0.85) });
  st(-1.15, -0.25, 0, 0.42, 0.45); st(0.25, 1.15, 0, 0.42, 0.45);
  st(-1.35, 1.35, 0.42, 0.8, 0.7);
  for (const s of [-1, 1]) st(s * 1.75 - 0.35, s * 1.75 + 0.35, 0.45, 0.78, 0.4);
  ball(p, [0, s0 + sh * 0.89, z], sh * 0.11, white, fine ? 7 : 5);
  if (fine) {
    const a = (x0, x1, y0, y1) => p.quad([x0, y0, R + 0.1], [x1, y0, R + 0.1], [x1, y1, R + 0.1], [x0, y1, R + 0.1], DARK);
    a(-0.15, 0.15, 5, 8.6); a(-1, 1, 7.8, 8.15); a(-1.3, -0.15, 5, 5.5); a(0.15, 1.3, 5, 5.5);
  }
}, { turned: true });
