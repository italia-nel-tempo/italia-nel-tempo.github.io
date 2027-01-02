// Piramide Cestia: una piramide aguzza di lastre di marmo bianco ingrigito, con l'iscrizione in alto e due colonne agli angoli.
import { box, column, jitter, shade, work } from "../parts.js";

const MARBLE = "#e4dcc8", INK = "#857c6a", DOOR = "#3a3228";

export default work("piramide-cestia", { lato_x_m: 29.5, lato_z_m: 29.5, altezza_m: 36.4, colonne: 2 }, (p, fine, m) => {
  const X = m.lato_x_m / 2, Z = m.lato_z_m / 2, H = m.altezza_m;
  // punto della faccia k (0 sud, poi est, nord, ovest): u da −1 a 1 lungo il filo, t da 0 al vertice; out = quanto sta davanti
  const at = (k, u, t, out = 0) => {
    const [half, deep] = k % 2 ? [Z, X] : [X, Z], a = u * half * (1 - t), d = deep * (1 - t) + out, y = t * H;
    return [[a, y, d], [d, y, -a], [-a, y, -d], [-d, y, a]][k];
  };
  const courses = fine ? 26 : 4;
  for (let k = 0; k < 4; k++) for (let j = 0; j < courses; j++) {
    const [t0, t1] = [j / courses, (j + 1) / courses], blocks = fine ? Math.max(1, Math.round(10 * (1 - t0))) : 1;
    // giunti sfalsati fra un corso e il successivo
    const cut = i => (i <= 0 ? -1 : i >= blocks ? 1 : -1 + 2 * (i + (j % 2 ? 0.25 : -0.25)) / blocks);
    for (let i = 0; i < blocks; i++) {
      const tone = fine ? 0.9 + jitter(k * 101 + j * 13 + i * 7) * 0.17 : 0.95 + (j % 2) * 0.04;
      const c = shade(MARBLE, tone * (fine ? 0.8 + 0.2 * Math.min(1, t0 * 3.5) : 1));
      if (j + 1 < courses) p.quad(at(k, cut(i), t0), at(k, cut(i + 1), t0), at(k, cut(i + 1), t1), at(k, cut(i), t1), c);
      else p.tri(at(k, -1, t0), at(k, 1, t0), at(k, 0, 1), c);
    }
  }
  // le iscrizioni: in alto sulle due facce principali, una seconda più in basso su una sola
  const write = (k, t, wide, tall) => {
    const edge = (u, s) => at(k, u * wide / (1 - s), s, 0.08);
    if (!fine) { p.quad(edge(-1, t), edge(1, t), edge(1, t + tall), edge(-1, t + tall), shade(INK, 1.25)); return; }
    for (let c = -1, i = k; c < 0.97; c += 0.09, i++) if (i % 6) p.quad(edge(c, t), edge(c + 0.06, t), edge(c + 0.06, t + tall), edge(c, t + tall), INK);
  };
  for (const k of [0, 2]) { write(k, 0.6, 0.29, 0.042); if (fine) write(k, 0.545, 0.23, 0.035); }
  write(2, 0.3, 0.44, 0.036);
  // la porticina al piede
  p.quad(at(0, -0.06, 0, 0.06), at(0, 0.03, 0, 0.06), at(0, 0.032, 0.055, 0.06), at(0, -0.064, 0.055, 0.06), DOOR);
  for (const s of [-1, 1]) {
    const x = s * (X - 0.9), z = Z - 0.9, stone = "#e6dfcd";
    box(p, [x - 0.9, x + 0.9], [0, 1.8], [z - 0.9, z + 0.9], shade(stone, 0.92), { low: shade(stone, 0.7) });
    column(p, x, z, { y0: 1.8, y1: 11, r0: 0.75, r1: 0.64, n: fine ? 10 : 4, flute: fine ? 0.84 : 1, cap: fine ? [0.9, 0.5, 0.35] : null, color: stone });
  }
}, { turned: true });
