// Arco di Traiano a Benevento: un solo fornice, quattro semicolonne per fronte, i pannelli a rilievo fra le colonne e l'attico con l'iscrizione.
import { arc, box, columns, ghiera, jitter, line, pane, shade, slab, work } from "../parts.js";

const MARBLE = "#ddd3bd", TRIM = "#ebe3ce", SUNK = "#a9997c", DARK = "#6b5c47";

export default work("arco-di-traiano-benevento", {
  larghezza_m: 15, profondita_m: 6.9, altezza_m: 15.6, fornici: 1, fornice_largo_m: 5.2, fornice_alto_m: 8.4, semicolonne: 8,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, X = W - 0.55, Z = D - 0.65, r = m.fornice_largo_m / 2;
  const ENT = 9.6, ATT = 11.4, spring = m.fornice_alto_m - r, seg = fine ? 10 : 3;
  slab(p, { outline: [[-X, 0], [-r, 0], ...arc(-r, r, spring, r, seg), [r, 0], [X, 0], [X, ENT], [-X, ENT]], z: [-Z, Z],
    color: y => shade(MARBLE, 0.74 + 0.26 * Math.min(1, y / 5)), reveal: shade(MARBLE, 0.66), cut: (a, b) => a[1] > 0 || b[1] > 0 });
  const ledge = (x, z, y0, y1, c = TRIM) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.66) });
  ledge(X + 0.1, Z + 0.1, ENT, ENT + 0.9, MARBLE);
  ledge(W, D, ENT + 0.9, ATT);
  ledge(X, Z, ATT, H - 0.9, MARBLE);
  ledge(W, D, H - 0.9, H - 0.35);
  ledge(X + 0.2, Z + 0.2, H - 0.35, H);
  // basamenti dei due piloni
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-W + 0.15, -r] : [r, W - 0.15];
    box(p, [a, b], [0, 2.7], [-D + 0.1, D - 0.1], shade(MARBLE, 0.94), { low: shade(MARBLE, 0.7) });
    box(p, [a - 0.1, b + 0.1], [2.7, 3.05], [-D + 0.05, D - 0.05], TRIM, { low: shade(TRIM, 0.7) });
  }
  const posts = [-X + 0.5, -r - 0.75, r + 0.75, X - 0.5];
  for (const side of [1, -1]) {
    const f = side > 0 ? line([-X, Z], [X, Z]) : line([X, -Z], [-X, -Z]), u = x => X + side * x;
    for (const x of posts) {
      columns(p, f, { u0: u(x), u1: u(x) + 1, n: 1, y0: 3.05, y1: ENT - 0.4, r: 0.42, sides: fine ? 8 : 4, w: 0.12, color: TRIM, half: true });
      pane(p, f, u(x), 0.55, ENT - 0.4, ENT, shade(TRIM, 0.95), 0.6);
    }
    ghiera(p, f, X, r, spring, { edge: 0.45, seg, color: TRIM, w: 0.15 });
    // i rilievi: due pannelli alti con un fregio in mezzo, fra le semicolonne
    for (const s of [-1, 1]) {
      const c = u(s * (posts[3] + posts[2]) / 2), half = (posts[3] - posts[2]) / 2 - 0.42;
      for (const [y0, y1] of [[3.5, 5.7], [6, 6.7], [6.95, 8.9]]) {
        pane(p, f, c, half, y0, y1, SUNK, 0.1);
        if (fine) for (let k = 0; k < 4; k++) pane(p, f, c - half + (k + 0.5) * half / 2, half * 0.16, y0 + 0.08, y1 - 0.12 - jitter(k + y0) * (y1 - y0) * 0.25, MARBLE, 0.18);
      }
      // pannelli dell'attico
      const a = u(s * 4.9);
      pane(p, f, a, 1.35, ATT + 0.35, H - 1.15, SUNK, 0.08);
      if (fine) for (let k = 0; k < 4; k++) pane(p, f, a - 1 + k * 0.66, 0.24, ATT + 0.45, H - 1.5 - jitter(k * 5 + s) * 0.4, TRIM, 0.16);
      // vittorie nei pennacchi
      p.tri(f(u(s * (r + 0.1)), 7, 0.1), f(u(s * (r + 0.1)), 9.2, 0.1), f(u(s * 0.6), 9.1, 0.1), SUNK);
    }
    // iscrizione
    pane(p, f, X, 3.35, ATT + 0.3, H - 1.15, TRIM, 0.08);
    for (let k = 0; k < (fine ? 5 : 2); k++) {
      const y = ATT + (fine ? 2.2 - k * 0.38 : 1.9 - k * 0.9);
      if (!fine) { pane(p, f, X, 3, y, y + 0.3, DARK, 0.16); continue; }
      for (let c = -3, i = k; c < 2.9; c += 0.34, i++) if (i % 6) pane(p, f, X + c + 0.12, 0.1, y, y + 0.22, DARK, 0.16);
    }
    if (fine) for (let k = 0; k < 26; k++) pane(p, f, 0.5 + k * (f.span - 1) / 25, 0.13, ENT + 0.2, ENT + 0.55 + jitter(k * 3) * 0.2, SUNK, 0.18);
  }
}, { turned: true });
