// tempio-di-minerva-assisi: sei colonne corinzie chiare su alti plinti, il timpano liscio e, accanto, la torre del Popolo
// merlata con l'orologio. Le regole di WORKS (works.js). Il fronte sulla piazza guarda +z.
import { TILE, box, disc, drum, faces, line, pane, shade, wall, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export default work("tempio-di-minerva-assisi", {
  lunghezza_m: 29.6, larghezza_m: 22.7, altezza_m: 16.5, torre_m: 40, colonne: 6,
}, (p, fine, m) => {
  const MARBLE = "#e9e0cd", STONE = "#cdbb9a", WARM = "#c9a673", TRIM = "#f2ebdc", DARK = "#3f3026";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, x0 = X - 14.2, mid = x0 + 7.1, H = m.altezza_m;

  // cella: la chiesa dietro il pronao, col tetto
  box(p, [x0, X], [0, 12.4], [-Z, Z - 4], STONE, { low: shade(STONE, 0.75), top: null });
  const back = line([x0, Z - 4], [X, Z - 4]);
  wall(p, back, { y0: 0, y1: 11.4, w: 0.05, color: WARM });
  arched(p, back, 7.1, 2.1, 0, 5.2, { seg: fine ? 6 : 2, color: shade(WARM, 0.7), w: 0.12 });
  arched(p, back, 7.1, 1.2, 0, 3.8, { seg: fine ? 6 : 2, color: DARK, w: 0.2 });
  for (const s of [-1, 1]) p.quad([mid + s * 7.1, 12.4, -Z], [mid + s * 7.1, 12.4, Z - 4], [mid, H - 0.3, Z - 4], [mid, H - 0.3, -Z],
    s > 0 ? TILE : shade(TILE, 0.88));
  for (const z of [-Z, Z - 4]) p.tri([x0, 12.4, z], [X, 12.4, z], [mid, H - 0.3, z], STONE);
  if (fine) for (const [x, dir] of [[X, 1], [x0, -1]]) {
    const f = dir > 0 ? line([x, Z - 4], [x, -Z]) : line([x, -Z], [x, Z - 4]);
    for (let k = 0; k < 4; k++) arched(p, f, (k + 0.5) * f.span / 4, 0.7, 6.5, 8.6, { seg: 3, color: DARK });
  }

  // podio basso, plinti e colonne corinzie, ingrossate
  box(p, [x0, X], [0, 0.4], [Z - 4, Z - 1], shade(STONE, 0.9));
  const step = (14.2 - 1.6) / (m.colonne - 1), n = fine ? 10 : 4;
  for (let k = 0; k < m.colonne; k++) {
    const x = x0 + 0.8 + k * step, z = Z - 0.8;
    box(p, [x - 0.72, x + 0.72], [0, 2], [Z - 1.55, Z], MARBLE, { low: shade(MARBLE, 0.75), top: TRIM });
    drum(p, { x, z, n, r0: 0.58, r1: 0.5, y0: 2, y1: 10.6, color: MARBLE, low: shade(MARBLE, 0.82), top: null });
    drum(p, { x, z, n: fine ? 6 : 4, r0: 0.5, r1: 0.8, y0: 10.6, y1: 11.6, color: TRIM, low: shade(TRIM, 0.7), top: null });
  }
  // trabeazione e timpano liscio
  box(p, [x0, X], [11.6, 13], [Z - 4, Z], MARBLE, { low: shade(MARBLE, 0.6), top: TRIM });
  if (fine) box(p, [x0, X], [12.75, 13.05], [Z - 0.3, Z], TRIM);
  mass(p, [[x0, 13], [X, 13], [mid, H - 0.25]], [Z - 0.9, Z - 0.35], shade(MARBLE, 0.93), { fade: 1 });
  rake(p, [x0, 13.25], [mid, H], 0.55, [Z - 0.9, Z], TRIM, fine);
  rake(p, [mid, H], [X, 13.25], 0.55, [Z - 0.9, Z], TRIM, fine);

  // la torre del Popolo: fusto, cornici, due ordini di bifore, merli
  const tx = [-X, x0], tz = [Z - 9.5, Z - 1], T = m.torre_m, cx = -X + 4.25, cz = Z - 5.25;
  box(p, tx, [0, T - 2], tz, STONE, { low: shade(STONE, 0.72), top: shade(STONE, 0.8) });
  for (const y of [23.5, 30.5, T - 1.8]) box(p, [cx - 4.25, cx + 4.25], [y - 0.5, y], [tz[0] - 0.25, tz[1] + 0.25], TRIM, { low: shade(TRIM, 0.65) });
  const sideFaces = faces(tx, tz);
  for (const f of sideFaces) {
    for (const y of [25, 32]) for (const s of [-1, 1]) arched(p, f, f.span / 2 + s * 1.5, 0.95, y, y + 3, { seg: fine ? 4 : 2, color: DARK, w: 0.1 });
    if (fine) arched(p, f, f.span / 2, 0.6, 18.5, 20.5, { seg: 3, color: DARK });
    // merli
    for (let k = 0; k < (fine ? 4 : 3); k++) {
      const count = fine ? 4 : 3, w = f.span / (2 * count - 1), u = 2 * k * w;
      p.quad(f(u, T - 1.8, 0), f(u + w, T - 1.8, 0), f(u + w, T, 0), f(u, T, 0), TRIM);
    }
  }
  const front = sideFaces[0];
  disc(p, front, 4.25, 15, 1.5, TRIM, 0.1, fine ? 14 : 6);
  disc(p, front, 4.25, 15, 1.15, DARK, 0.18, fine ? 14 : 6);
  if (fine) {
    pane(p, front, 4.25, 0.1, 15, 16, TRIM, 0.24);
    arched(p, front, 4.25, 0.9, 0, 2.8, { color: DARK });
    arched(p, front, 4.25, 0.45, 8, 10, { seg: 3, color: DARK });
  }
}, { turned: true });
