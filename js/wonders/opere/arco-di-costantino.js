// Arco di Costantino: tre fornici, quattro colonne gialle staccate per facciata con sopra i Daci, i tondi a coppie e l'attico
// con l'iscrizione.
import { arc, box, column, disc, drum, ghiera, line, pane, shade, slab, work } from "../parts.js";

const MARBLE = "#dbc7a2", TRIM = "#ecdfc2", YELLOW = "#d6a864", DACIAN = "#b7a9a6", SUNK = "#a58d6c", DARK = "#5a4a38";

export default work("arco-di-costantino", {
  larghezza_m: 25.7, profondita_m: 7.4, altezza_m: 21, fornici: 3, fornice_centrale_largo_m: 6.5, fornice_centrale_alto_m: 11.45,
  colonne: 8, daci: 8, tondi: 8,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, X = W - 0.65, Z = D - 1.05;
  const POSTS = [-11, -4.8, 4.8, 11], half = m.fornice_centrale_largo_m / 2, seg = fine ? 10 : 3;
  const openings = [[-7.9, 1.68, 6.3], [0, half, m.fornice_centrale_alto_m - half], [7.9, 1.68, 6.3]];
  const ENT = 13.5, ATTIC = 16.3;
  // piloni e archi: una lastra col profilo dei tre fornici aperti fino a terra
  const outline = [[-X, 0]];
  for (const [x, r, spring] of openings) outline.push([x - r, 0], ...arc(x - r, x + r, spring, r, seg), [x + r, 0]);
  outline.push([X, 0], [X, ENT], [-X, ENT]);
  slab(p, { outline, z: [-Z, Z], color: y => shade(MARBLE, 0.76 + 0.24 * Math.min(1, y / 6)), reveal: shade(MARBLE, 0.6),
    cut: (a, b) => a[1] > 0 || b[1] > 0 });
  // fascia della trabeazione, attico e cornici
  const ledge = (x, z, y0, y1, c = TRIM) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.68) });
  ledge(X, Z, ENT, ENT + 1.9, shade(MARBLE, 1.02));
  ledge(W, Z + 0.45, ENT + 1.9, ATTIC);
  ledge(X, Z - 0.1, ATTIC, H - 0.7, MARBLE);
  ledge(W, Z + 0.4, H - 0.7, H);
  const fronts = [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])];
  fronts.forEach((f, side) => {
    const s = side ? -1 : 1, u = x => X + x;
    for (const x of POSTS) {
      const z = s * (D - 0.62), at = (y0, y1, hw, hd, c) => box(p, [x - hw, x + hw], [y0, y1], [z - hd, z + hd], c, { low: shade(c, 0.75) });
      at(0, 4.3, 0.85, 0.62, shade(MARBLE, 0.97));
      if (fine) {
        at(4.3, 4.85, 0.7, 0.6, TRIM);
        column(p, x, z, { y0: 4.85, y1: ENT, r0: 0.55, r1: 0.47, n: 8, flute: 0.86, cap: [0.66, 0.75, 0.3], color: YELLOW });
        pane(p, f, u(x), 0.6, 4.9, ENT, shade(MARBLE, 0.82), 0.1);
      } else at(4.3, ENT, 0.5, 0.5, YELLOW);
      // la trabeazione risalta sopra ogni colonna e porta il basamento del Dace
      box(p, [x - 0.8, x + 0.8], [ENT, ENT + 1.9], [s * Z - (s < 0 ? D - Z - 0.25 : 0), s * Z + (s > 0 ? D - Z - 0.25 : 0)], MARBLE);
      box(p, [x - 0.95, x + 0.95], [ENT + 1.9, ATTIC], s > 0 ? [Z, D] : [-D, -Z], TRIM, { low: shade(TRIM, 0.65) });
      const sz = s * (Z + 0.38);
      box(p, [x - 0.75, x + 0.75], [ATTIC, ATTIC + 1], [sz - 0.45, sz + 0.45], shade(MARBLE, 0.9));
      // il Dace: veste lunga, spalle, testa
      drum(p, { x, z: sz, n: fine ? 7 : 4, r0: 0.62, r1: 0.5, y0: ATTIC + 1, y1: ATTIC + 2.9, color: DACIAN, low: shade(DACIAN, 0.7) });
      if (!fine) continue;
      drum(p, { x, z: sz, n: 7, r0: 0.66, r1: 0.26, y0: ATTIC + 2.9, y1: ATTIC + 3.4, color: shade(DACIAN, 1.05), top: null });
      drum(p, { x, z: sz, n: 6, r0: 0.3, r1: 0.26, y0: ATTIC + 3.3, y1: ATTIC + 3.95, color: "#e0d6c6" });
    }
    // archivolti
    for (const [x, r, spring] of openings) ghiera(p, f, u(x), r, spring, { edge: x ? 0.35 : 0.5, seg, color: TRIM, w: 0.12 });
    // iscrizione al centro dell'attico
    pane(p, f, u(0), 4.1, 16.65, 19.95, TRIM, 0.02);
    for (let k = 0; k < (fine ? 7 : 3); k++) {
      const y = fine ? 19.45 - k * 0.4 : 19 - k * 0.9, long = 3.75 - (k % 3) * 0.2;
      if (!fine) { pane(p, f, u(0), long, y, y + 0.35, DARK, 0.08); continue; }
      for (let c = -long, i = k; c < long - 0.25; c += 0.36, i++) if (i % 6) pane(p, f, u(c + 0.13), 0.11, y, y + 0.22, DARK, 0.08);
    }
    if (!fine) {
      for (const x of [-7.9, 7.9]) for (const d of [-1.4, 1.4]) disc(p, f, u(x + d), 10.9, 1.2, SUNK, 0.1, 6);
      return;
    }
    for (const x of [-7.9, 7.9]) {
      // i due tondi nel loro campo, sopra il fregio di Costantino
      pane(p, f, u(x), 2.55, 9.65, 12.3, shade(MARBLE, 0.84), 0.04);
      for (const d of [-1.3, 1.3]) {
        disc(p, f, u(x + d), 10.95, 1.2, TRIM, 0.1, 12);
        disc(p, f, u(x + d), 10.95, 0.95, SUNK, 0.16, 12);
        for (const [a, h] of [[-0.45, 0.85], [0, 1.15], [0.45, 0.8]]) pane(p, f, u(x + d + a), 0.14, 10.35, 10.35 + h, TRIM, 0.2);
      }
      pane(p, f, u(x), 2.55, 8.55, 9.45, SUNK, 0.08);
      for (let k = 0; k < 11; k++) pane(p, f, u(x - 2.25 + k * 0.45), 0.11, 8.65, 9.2 + (k % 3) * 0.08, TRIM, 0.12);
      // i rilievi di Marco Aurelio ai lati dell'iscrizione
      for (const d of [-1.35, 1.35]) {
        pane(p, f, u(x + d), 1.15, 16.8, 19.8, TRIM, 0.05);
        pane(p, f, u(x + d), 0.95, 17, 19.6, SUNK, 0.1);
        for (let k = 0; k < 4; k++) pane(p, f, u(x + d - 0.63 + k * 0.42), 0.14, 17.05, 18.5 + ((k * 7) % 3) * 0.3, MARBLE, 0.15);
      }
    }
    // vittorie nei pennacchi del fornice maggiore
    for (const d of [-1, 1]) p.tri(f(u(d * 3.9), 9.2, 0.1), f(u(d * 3.7), 12.4, 0.1), f(u(d * 1.2), 12.2, 0.1), shade(MARBLE, 0.86));
  });
  // testate: un tondo e un rilievo per lato
  if (fine) for (const f of [line([X, Z], [X, -Z]), line([-X, -Z], [-X, Z])]) {
    disc(p, f, Z, 10.95, 1.2, TRIM, 0.08, 12);
    disc(p, f, Z, 10.95, 0.95, SUNK, 0.14, 12);
    pane(p, f, Z, Z * 0.8, 8.55, 9.45, SUNK, 0.08);
    pane(p, f, Z, Z * 0.75, 16.9, 19.7, SUNK, 0.08);
  }
}, { turned: true });
