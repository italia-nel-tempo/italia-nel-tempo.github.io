// tempio-di-santa-maria-della-consolazione: a Todi, la croce greca chiara con quattro absidi a semicupola, la terrazza con le
// aquile e l'alta cupola scura su tamburo. Le regole di WORKS (works.js). L'abside tonda (nord) guarda -z, il portale +z.
import { TAU, band, box, cross, dome, drum, faces, line, moved, pane, pointed, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("tempio-di-santa-maria-della-consolazione", {
  larghezza_m: 38.9, lunghezza_m: 38.4, altezza_m: 50, terrazza_m: 32, absidi: 4, aquile: 4,
}, (p, fine, m) => {
  const STONE = "#ddd2bd", TRIM = "#efe7d6", LEAD = "#5b6672", DARK = "#4a3d33", EAGLE = "#4d4338";
  const T = m.terrazza_m, EAVE = 23, HALF = 11, R = 10, W = m.larghezza_m / 2 - HALF, D = m.lunghezza_m / 2 - HALF;

  // il blocco quadrato e la terrazza
  box(p, [-HALF, HALF], [0, T - 1], [-HALF, HALF], STONE, { low: shade(STONE, 0.75), top: null });
  box(p, [-HALF - 0.7, HALF + 0.7], [T - 1, T], [-HALF - 0.7, HALF + 0.7], TRIM, { low: shade(TRIM, 0.7) });
  if (fine) for (const f of faces([-HALF, HALF], [-HALF, HALF])) {
    band(p, f, { y0: EAVE + 0.4, y1: EAVE + 1.1, out: 0.5, color: TRIM });
    for (const u of [4, 18]) arched(p, f, u, 0.8, 26, 28, { seg: 3, color: DARK });
    for (let k = 0; k <= 12; k++) { const u = 0.3 + k * (f.span - 0.6) / 12; pane(p, f, u, 0.22, T, T + 1, TRIM, 0.35); }
    band(p, f, { u0: -0.4, u1: f.span + 0.4, y0: T + 1, y1: T + 1.35, w: 0.1, out: 0.35, color: TRIM });
  }

  // le absidi: pareti a due ordini e semicupola
  for (let k = 0; k < m.absidi; k++) {
    const round = k === 2, ry = k * TAU / 4, deep = ((k % 2 ? W : D) - 0.55) / (round ? 1 : Math.cos(TAU / 20));
    const n = round ? (fine ? 10 : 4) : 5;
    p.within(moved(0, 0, 0, ry), () => {
      const at = j => { const a = -Math.PI / 2 + j * Math.PI / n; return [R * Math.sin(a), HALF + deep * Math.cos(a)]; };
      for (let j = 0; j < n; j++) {
        const f = line(at(j), at(j + 1)), mid = f.span / 2;
        wall(p, f, { y0: 0, y1: EAVE, color: STONE, low: shade(STONE, 0.76) });
        band(p, f, { y0: EAVE - 1.1, y1: EAVE, out: 0.55, color: TRIM });
        if (!fine) { arched(p, f, mid, Math.min(0.9, mid * 0.4), 14, 18, { seg: 2, color: DARK }); continue; }
        band(p, f, { y0: 10.6, y1: 11.6, out: 0.4, color: TRIM });
        if (!round || j % 2) {
          for (const y of [5, 14.5]) {
            const r = Math.min(0.8, mid * 0.35);
            pane(p, f, mid, r + 0.3, y - 0.3, y + 3.3, TRIM, 0.08);
            pane(p, f, mid, r, y, y + 3, DARK, 0.14);
            p.tri(f(mid - r - 0.5, y + 3.5, 0.15), f(mid + r + 0.5, y + 3.5, 0.15), f(mid, y + 4.6, 0.15), TRIM);
          }
        }
        for (const u of [0.3, f.span - 0.3]) pane(p, f, u, 0.28, 0, EAVE - 1.1, TRIM, 0.1);
      }
      if (k === 0) {
        const f = line(at((n - 1) / 2), at((n + 1) / 2));
        if (f.span) { pane(p, f, f.span / 2, 1.6, 0, 5.2, TRIM, 0.2); pane(p, f, f.span / 2, 1.1, 0, 4.4, DARK, 0.26); }
      }
      // piano fra l'abside e il tamburo della semicupola
      for (let j = 0; j < n; j++) p.tri([at(j)[0], EAVE, at(j)[1]], [at(j + 1)[0], EAVE, at(j + 1)[1]], [0, EAVE, HALF], shade(STONE, 0.85));
      p.within(([x, y, z]) => [x, y, HALF + (z - HALF) * 0.86 * deep / R], () => {
        const r = R * 0.86, v = fine ? 10 : 6, half = fine ? [8, 9, 0, 1, 2] : [5, 0, 1];
        drum(p, { z: HALF, n: v, r0: r * 1.03, y0: EAVE, y1: EAVE + 1.4, color: TRIM, top: null });
        dome(p, { z: HALF, y: EAVE + 1.4, n: v, faces: half, profile: pointed(r, 0, 6, 0, fine ? 5 : 2), panel: LEAD,
          rib: fine ? "#77828c" : null, width: 0.35, out: 0.2, flat: true });
      });
    });
  }

  // le aquile agli angoli della terrazza
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = a * 10.2, z = b * 10.2;
    box(p, [x - 0.7, x + 0.7], [T, T + 1.2], [z - 0.7, z + 0.7], TRIM);
    drum(p, { x, z, n: 4, r0: 0.75, r1: 0.3, y0: T + 1.2, y1: T + 3, color: EAGLE });
    for (const s of [-1, 1]) p.tri([x, T + 1.5, z], [x + s * 1.5 * b, T + 3.4, z - s * 1.5 * a], [x, T + 2.6, z], EAGLE);
  }

  // tamburo, cupola, lanterna e croce
  const n = fine ? 16 : 8, r = 8.6;
  drum(p, { n, r0: r * 1.07, y0: T, y1: T + 1, color: TRIM });
  drum(p, { n, r0: r, y0: T + 1, y1: 39, color: STONE, top: null });
  drum(p, { n, r0: r * 1.07, y0: 39, y1: 40, color: TRIM });
  sides(n, r).forEach((f, k) => {
    if (fine) for (const u of [0.25, f.span - 0.25]) pane(p, f, u, 0.22, T + 1, 39, TRIM, 0.08);
    if (k % 2 === 0) arched(p, f, f.span / 2, f.span * 0.2, T + 2.4, T + 4.8, { seg: fine ? 4 : 2, color: DARK });
    else if (fine) arched(p, f, f.span / 2, f.span * 0.2, T + 2.4, T + 4.8, { seg: 3, color: shade(STONE, 0.72) });
  });
  dome(p, { y: 40, n, profile: pointed(r * 0.95, 1.6, 5.4, 0.05, fine ? 6 : 3), panel: LEAD, rib: fine ? "#77828c" : null, width: 0.4, out: 0.25, flat: true });
  drum(p, { n: 8, r0: 1.7, y0: 45.2, y1: 47.5, color: TRIM, top: null });
  if (fine) for (const f of sides(8, 1.7)) arched(p, f, f.span / 2, 0.3, 45.6, 46.7, { seg: 2, color: DARK });
  drum(p, { n: 8, r0: 2, r1: 0, y0: 47.5, y1: 48.8, color: LEAD });
  cross(p, [0, 0], 48.5, m.altezza_m, "#6e6a60", fine ? 0.6 : 0, 0.15);
}, { turned: true });
