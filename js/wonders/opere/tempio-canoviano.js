// tempio-canoviano: il pronao dorico a due file di otto colonne come un Partenone, la rotonda con la cupola a gradoni come il
// Pantheon, l'abside dietro, la grande scalinata e il sagrato davanti. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { TAU, band, box, column, cross, drum, faces, light, line, pediment, plate, ringAt, shade, wall, work } from "../parts.js";

export default work("tempio-canoviano", {
  larghezza_m: 36.7, lunghezza_m: 46.4, pronao_m: 28, altezza_m: 34, colonne_fronte: 8, file_colonne: 2, ingombro_x_m: 46, ingombro_z_m: 60,
}, (p, fine, m) => {
  const STONE = "#e6ddc7", PALE = "#efe8d6", SHADE = "#c3b89f", STEP = "#c9c2b1", LEAD = "#a5a49b", DARK = "#4a3a2c", GLASS = "#b9cbc8";
  const R = m.larghezza_m / 2, ZC = -9.5, BASE = 4, FRONT = 16.4, P = m.pronao_m / 2, WALL = 20;
  const end = m.ingombro_z_m / 2, X = m.ingombro_x_m / 2, FOOT = 24.5;

  // --- il sagrato di ciottoli scuri con le righe bianche, la scalinata e il basamento
  plate(p, [[-X, end], [X, end], [X, FOOT - 0.2], [-X, FOOT - 0.2]], 0.1, "#8d877b");
  for (let k = 0; k < (fine ? 6 : 2); k++) {
    const w = 2 * X / (fine ? 6 : 2), a = -X + k * w;
    for (const [x0, x1] of [[a, a + w / 2], [a + w, a + w / 2]]) p.quad([x0 - 0.35, 0.15, FOOT], [x0 + 0.35, 0.15, FOOT], [x1 + 0.35, 0.15, end], [x1 - 0.35, 0.15, end], PALE);
  }
  const steps = fine ? 8 : 3;
  for (let k = 0; k < steps; k++) {
    const t = k / steps, half = X - (X - P - 2.5) * t, far = FOOT - (FOOT - FRONT - 0.4) * t;
    box(p, [-half, half], [BASE * t, BASE * (k + 1) / steps], [FRONT + 0.3, far], STEP, { low: shade(STEP, 0.72), top: PALE });
  }
  box(p, [-P - 1, P + 1], [0, BASE], [0, FRONT + 0.3], STEP, { top: PALE });

  // --- il pronao: due file di colonne doriche, la trabeazione e il frontone
  const H = 10.6, TOP = BASE + H, rows = [FRONT - 1.4, FRONT - 5.8];
  for (const z of rows) for (let k = 0; k < m.colonne_fronte; k++) {
    const x = (P - 1.2) * (2 * k / (m.colonne_fronte - 1) - 1);
    column(p, x, z, { y0: BASE, y1: TOP, r0: 1.05, r1: 0.82, n: fine ? 8 : 4, flute: fine ? 0.82 : 0.9, cap: fine ? [1.2, 0.45, 0.35] : null, color: PALE });
  }
  box(p, [-P, P], [TOP, TOP + 2.4], [ZC + R - 3, FRONT - 0.2], STONE, { low: STONE });
  const front = line([-P - 0.2, FRONT - 0.2], [P + 0.2, FRONT - 0.2]);
  band(p, front, { y0: TOP + 2.4, y1: TOP + 2.9, out: 0.5, color: PALE });
  if (fine) {
    band(p, front, { y0: TOP + 0.9, y1: TOP + 1.1, out: 0.15, color: PALE });
    for (let k = 0; k < 15; k++) {
      const u = 0.7 + (front.span - 1.4) * k / 14;
      p.quad(front(u - 0.35, TOP + 1.15, 0.05), front(u + 0.35, TOP + 1.15, 0.05), front(u + 0.35, TOP + 2.35, 0.05), front(u - 0.35, TOP + 2.35, 0.05), SHADE);
    }
  }
  const eave = TOP + 2.9, ridge = eave + 4.3;
  pediment(p, front, 0, front.span, eave, ridge - eave, { color: PALE, edge: 0.7, out: 0.4, field: STONE });
  for (const s of [-1, 1]) p.quad([s * (P + 0.5), eave, FRONT], [s * (P + 0.5), eave, ZC + R - 4], [0, ridge, ZC + R - 4], [0, ridge, FRONT], "#b3ac9b");
  // il portale in fondo al pronao
  const back = line([-6, ZC + R + 0.15], [6, ZC + R + 0.15]);
  light(p, back, 6, 2.2, BASE, BASE + 6.5, { rise: 0.1, seg: 2, color: DARK, frame: PALE, w: 0.1 });

  // --- la rotonda, l'abside e la cupola a gradoni
  const n = fine ? 32 : 14;
  drum(p, { z: ZC, n, r0: R, y0: 0, y1: WALL, color: STONE, low: SHADE, top: PALE });
  const rim = ringAt(0, ZC, R);
  band(p, rim, { n, y0: WALL - 1, y1: WALL, out: 0.4, color: PALE });
  if (fine) {
    band(p, rim, { n, y0: TOP + 1.8, y1: TOP + 2.4, out: 0.25, color: PALE });
    band(p, rim, { n, y0: BASE - 0.4, y1: BASE, out: 0.3, color: STEP });
  }
  const apse = ZC - R + 4;
  drum(p, { z: apse, n: fine ? 16 : 10, r0: apse + end, y0: 0, y1: 14, color: STONE, top: null });
  drum(p, { z: apse, n: fine ? 16 : 10, r0: apse + end, r1: 0, y0: 14, y1: 17.5, color: LEAD, top: null });
  let y = WALL;
  for (const [r, h] of [[17.6, 1.3], [16.2, 1.3], [14.9, 1.2]]) {
    drum(p, { z: ZC, n, r0: r, y0: y, y1: y + h, color: PALE, low: SHADE, top: STEP });
    y += h;
  }
  const rings = fine ? 7 : 3, foot = 14, peak = 30.8, tip = 2.6;
  const curve = t => { const a = t * Math.acos(tip / foot); return [foot * Math.cos(a), y + (peak - y) * Math.sin(a) / Math.sin(Math.acos(tip / foot))]; };
  for (let k = 0; k < rings; k++) {
    const [r0, y0] = curve(k / rings), [r1, y1] = curve((k + 1) / rings);
    drum(p, { z: ZC, n, r0, r1, y0, y1, color: shade(LEAD, k % 2 ? 1.08 : 0.94), low: shade(LEAD, k % 2 ? 1 : 0.86), top: null });
  }
  drum(p, { z: ZC, n: 12, r0: tip + 0.3, y0: peak - 0.2, y1: peak + 0.5, color: PALE });
  drum(p, { z: ZC, n: 8, r0: tip, r1: 0, y0: peak + 0.5, y1: m.altezza_m, color: GLASS, top: null });
}, { turned: true });
