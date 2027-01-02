// Arco di Tito: un solo fornice profondo, quattro semicolonne per facciata e l'attico alto con la grande iscrizione, tutto in marmo chiaro.
import { arc, box, column, ghiera, line, pane, shade, slab, work } from "../parts.js";

const MARBLE = "#d9c8a8", TRIM = "#eadcbe", SUNK = "#b49d79", DARK = "#5f4e39", VAULT = "#8d7657";

export default work("arco-di-tito", {
  larghezza_m: 13.5, profondita_m: 4.75, altezza_m: 15.4, fornice_largo_m: 5.36, fornice_alto_m: 8.3, fornici: 1, colonne: 8,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, X = W - 0.35, Z = D - 0.4;
  const half = m.fornice_largo_m / 2, spring = m.fornice_alto_m - half, seg = fine ? 14 : 6;
  const BASE = 3.3, ENT = 9.7, ATTIC = 11.5;
  const outline = [[-X, 0], [-half, 0], ...arc(-half, half, spring, half, seg), [half, 0], [X, 0], [X, ENT], [-X, ENT]];
  slab(p, { outline, z: [-Z, Z], color: y => shade(MARBLE, 0.78 + 0.22 * Math.min(1, y / 5)), reveal: VAULT, cut: (a, b) => Math.abs(a[0]) <= half && Math.abs(b[0]) <= half });
  // le due testate, in marmo come le facciate
  for (const x of [-X, X]) p.quad([x, 0, Z], [x, 0, -Z], [x, ENT, -Z], [x, ENT, Z], [shade(MARBLE, 0.78), shade(MARBLE, 0.78), MARBLE, MARBLE]);
  const ledge = (x, z, y0, y1, c = TRIM) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.66) });
  ledge(X, Z + 0.05, ENT, ENT + 1.15, MARBLE);
  ledge(W, D, ENT + 1.15, ATTIC);
  ledge(X - 0.05, Z, ATTIC, H - 0.5, MARBLE);
  ledge(W - 0.2, D - 0.1, H - 0.5, H);
  // i due plinti ai lati del fornice, sporgenti fino al filo delle colonne
  for (const s of [-1, 1]) {
    const x = [Math.min(s * half, s * W), Math.max(s * half, s * W)];
    box(p, x, [0, 0.9], [-D, D], shade(MARBLE, 0.74));
    if (fine) box(p, x, [BASE - 0.35, BASE], [-D, D], TRIM, { low: shade(TRIM, 0.65) });
  }
  [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])].forEach((f, side) => {
    const s = side ? -1 : 1, u = x => X + x;
    for (const x of [-6.05, -3.4, 3.4, 6.05]) {
      const z = s * (D - 0.5), corner = Math.abs(x) > 4;
      box(p, [x - 0.52, x + 0.52], [0.9, BASE], [z - 0.4, z + 0.4], shade(MARBLE, 0.95), { low: shade(MARBLE, 0.78) });
      if (fine) column(p, x, z, { y0: BASE, y1: ENT, r0: 0.4, r1: 0.35, n: 8, flute: corner ? 0.96 : 0.82, cap: [0.5, 0.5, 0.2], color: TRIM });
      else box(p, [x - 0.36, x + 0.36], [BASE, ENT], [z - 0.36, z + 0.36], TRIM, { low: shade(TRIM, 0.8) });
    }
    ghiera(p, f, u(0), half, spring, { edge: 0.5, seg, color: TRIM, w: 0.1 });
    // l'iscrizione nel riquadro dell'attico
    pane(p, f, u(0), 3.55, 12.05, 14.6, TRIM, 0.06);
    const rows = fine ? 4 : 2;
    for (let k = 0; k < rows; k++) {
      const long = fine ? (k ? 3.15 : 1.7) : 2.9, y = fine ? 13.95 - k * 0.52 : 13.6 - k * 0.9;
      if (!fine) { pane(p, f, u(0), long, y, y + 0.42, DARK, 0.12); continue; }
      for (let c = -long, i = k * 3; c < long - 0.2; c += 0.42, i++) if (i % 7) pane(p, f, u(c + 0.15), 0.14, y, y + (k ? 0.34 : 0.44), DARK, 0.12);
    }
    // il piccolo fregio a figure, la chiave e le Vittorie nei pennacchi
    pane(p, f, u(0), 3.4, ENT + 0.45, ENT + 0.95, SUNK, 0.1);
    if (!fine) return;
    for (let k = 0; k < 16; k++) pane(p, f, u(-3.2 + k * 0.42), 0.09, ENT + 0.5, ENT + 0.82 + (k % 3) * 0.04, TRIM, 0.14);
    for (const d of [-1, 1]) {
      // la Vittoria in volo: corpo inclinato e due ali
      const wing = (a, b, c, color, w) => p.tri(f(u(d * a[0]), a[1], w), f(u(d * b[0]), b[1], w), f(u(d * c[0]), c[1], w), color);
      wing([2.95, 9.35], [1.1, 9.2], [2.5, 8.1], SUNK, 0.12);
      wing([2.6, 9.3], [1.6, 8.6], [2.95, 7.3], TRIM, 0.16);
      wing([2.2, 8.9], [1.15, 8.75], [2.85, 6.9], SUNK, 0.2);
      // i riquadri fra le colonne, uno per pilone
      pane(p, f, u(d * 4.7), 0.65, 3.9, 6, SUNK, 0.05);
      pane(p, f, u(d * 4.7), 0.45, 4.1, 5.8, shade(MARBLE, 0.95), 0.09);
      pane(p, f, u(d * 4.7), 0.85, 6.5, 6.8, TRIM, 0.08);
    }
    box(p, [-0.38, 0.38], [m.fornice_alto_m - 0.1, ENT], s > 0 ? [Z, Z + 0.35] : [-Z - 0.35, -Z], TRIM, { low: shade(TRIM, 0.7) });
  });
}, { turned: true });
