// Porta Maggiore: due grandi fornici fra tre edicole col timpano e, sopra, l'attico altissimo a tre fasce con le iscrizioni.
import { arc, box, column, ghiera, jitter, line, pane, pediment, shade, slab, work } from "../parts.js";

const STONE = "#c8bda6", TRIM = "#ded4bd", DARK = "#6d604c", DEEP = "#87785f";

export default work("porta-maggiore", {
  larghezza_m: 32.1, profondita_m: 5.7, altezza_m: 24, fornice_largo_m: 6, fornici: 2, edicole: 3,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, X = W - 0.35, Z = D - 0.75, half = m.fornice_largo_m / 2;
  const ATTIC = 14.4, spring = 9.6, seg = fine ? 12 : 5, CENTRES = [-7.15, 7.15];
  // il corpo: i due fornici aperti fino a terra, le finestre delle edicole e la porticina al centro passanti
  const opening = (x, h, s, sill = 0, n = seg) => [[x - h, sill], ...arc(x - h, x + h, s, h, n), [x + h, sill]];
  const outline = [[-X, 0]];
  for (const x of CENTRES) outline.push(...opening(x, half, spring));
  outline.push([X, 0], [X, ATTIC], [-X, ATTIC]);
  const windows = [[-13.85, 1.05, 7.3, 2.9], [0, 1.1, 7.3, 4.2], [13.85, 1.05, 7.3, 2.9], [0, 0.95, 2.2, 0.05]];
  slab(p, { outline, holes: windows.map(([x, h, s, sill]) => opening(x, h, s, sill, fine ? 7 : 3)), z: [-Z, Z], color: y => shade(STONE, 0.75 + 0.25 * Math.min(1, y / 7)),
    reveal: DEEP, cut: (a, b) => Math.abs(a[0]) < X || Math.abs(b[0]) < X });
  // le due testate, in travertino come le facciate
  for (const x of [-X, X]) p.quad([x, 0, Z], [x, 0, -Z], [x, ATTIC, -Z], [x, ATTIC, Z], [shade(STONE, 0.75), shade(STONE, 0.75), STONE, STONE]);
  // l'attico in tre fasce con le cornici
  const ledge = (x, z, y0, y1, c = TRIM) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.62) });
  ledge(W, Z + 0.4, ATTIC, ATTIC + 0.45);
  ledge(X, Z, ATTIC + 0.45, 17.4, STONE);
  ledge(W, Z + 0.35, 17.4, 17.9);
  ledge(X, Z, 17.9, 19.8, shade(STONE, 1.03));
  ledge(W, Z + 0.35, 19.8, 20.3);
  ledge(X, Z, 20.3, H - 0.6, STONE);
  ledge(W, D - 0.2, H - 0.6, H);
  [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])].forEach((f, side) => {
    const s = side ? -1 : 1, u = x => X + x;
    for (const [top, rows] of [[22.6, 3], [19.3, 2], [16.6, 3]]) for (let k = 0; k < (fine ? rows : 1); k++) {
      const y = top - k * 0.55;
      if (!fine) { pane(p, f, u(0), 13.5, y - 0.9, y - 0.4, shade(DARK, 1.35), 0.04); continue; }
      for (let c = -14.3, i = k * 2 + rows; c < 14.3; c += 0.75, i++) if (i % 9) pane(p, f, u(c), 0.2, y, y + 0.34, shade(DARK, 1.15), 0.04);
    }
    for (const x of CENTRES) ghiera(p, f, u(x), half, spring, { edge: 0.85, seg, color: shade(TRIM, 0.93), w: 0.06 });
    if (fine) {
      // conci radiali degli archi e bugne sporgenti dei piloni
      for (const x of CENTRES) for (let k = 1; k < 11; k++) {
        const a = Math.PI * k / 11, at = (r, d) => f(u(x) - r * Math.cos(a) + d * Math.sin(a), spring + r * Math.sin(a) + d * Math.cos(a), 0.1);
        p.quad(at(half, -0.05), at(half + 0.85, -0.05), at(half + 0.85, 0.05), at(half, 0.05), DARK);
      }
      for (const [a, b] of [[-X, -10.2], [-4.1, 4.1], [10.2, X]]) for (let j = 0; j < 12; j++) {
        const y = 0.2 + j * 0.9;
        for (let x = a + (j % 2) * 0.8; x + 1.5 <= b; x += 1.65) {
          if (windows.some(([c, h, sp]) => x + 1.5 > c - h - 0.3 && x < c + h + 0.3 && y < sp + h + 0.3)) continue;
          pane(p, f, u(x + 0.75), 0.72, y, y + 0.78, shade(STONE, 0.8 + jitter(j * 17 + Math.round(x * 3)) * 0.3), 0.04);
        }
      }
    }
    // le tre edicole: zoccolo, due colonne rustiche, architrave e timpano
    for (const [x, wide, post] of [[-13.85, 2.2, 1.65], [0, 4, 2.95], [13.85, 2.2, 1.65]]) {
      const z = s * (D - 0.48), out = s > 0 ? [Z, D] : [-D, -Z];
      for (const d of [-post, post]) {
        if (fine) box(p, [x + d - 0.55, x + d + 0.55], [0, 2.9], out, shade(STONE, 0.9), { low: shade(STONE, 0.7) });
        if (fine) {
          column(p, x + d, z, { y0: 2.9, y1: 10.5, r0: 0.44, r1: 0.4, n: 8, flute: 1, cap: [0.52, 0.5, 0.2], color: TRIM });
          for (let y = 3.6; y < 9.4; y += 1.3) box(p, [x + d - 0.47, x + d + 0.47], [y, y + 0.55], [z - 0.47, z + 0.47], shade(STONE, 0.93));
        } else box(p, [x + d - 0.5, x + d + 0.5], [0, 10.5], out, TRIM, { low: shade(TRIM, 0.75) });
      }
      const w2 = wide;
      box(p, [x - w2 + 0.15, x + w2 - 0.15], [10.5, 12.1], out, STONE, { low: shade(STONE, 0.65) });
      box(p, [x - w2, x + w2], [12.1, 12.55], out, TRIM, { low: shade(TRIM, 0.65) });
      const g = s > 0 ? line([x - w2, Z], [x + w2, Z]) : line([x + w2, -Z], [x - w2, -Z]);
      pediment(p, g, 0, 2 * w2, 12.55, 1.85, { color: TRIM, edge: 0.45, out: D - Z, field: shade(STONE, 0.82) });
    }
    if (!fine) return;
    for (const [x, h, sp] of windows.slice(0, 3)) ghiera(p, f, u(x), h, sp, { edge: 0.4, seg: 7, color: TRIM, w: 0.12 });
    ghiera(p, f, u(0), 0.95, 2.2, { edge: 0.6, seg: 7, color: TRIM, w: 0.16 });
  });
}, { turned: true });
