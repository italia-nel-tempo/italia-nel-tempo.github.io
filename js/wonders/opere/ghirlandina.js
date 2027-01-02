// ghirlandina: la torre quadrata di marmo a sei piani, le cornici ad archetti, le trifore in alto, sopra il tamburo ottagonale e la
// lunga guglia a piramide con la lanterna. Le regole di WORKS (works.js). Sta com'è nel mondo (+x est, +z sud), coi lati paralleli
// al duomo: si disegna dritta e si gira di 240 gradi. I pezzi comuni sono in parts.js.
import { band, box, cross, drum, faces, moved, pane, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("ghirlandina", {
  lato_m: 10.6, altezza_m: 89.03, fusto_m: 47.5, guglia_m: 58, piani: 6,
}, (p, fine, m) => {
  const STONE = "#e4d7ca", PINK = "#d8bba9", LIGHT = "#f2ebe0", BAND = "#b9ada2", IN = "#8d5c4a", DARK = "#3f302a";
  p.within(moved(0, 0, 0, 4 * Math.PI / 3), () => {
    const half = m.lato_m / 2, S = half - 0.2, levels = [0, 12, 20, 27.5, 34, 40.5, m.fusto_m];
    const openings = [0, 1, 1, 2, 3, 3];                      // archi per faccia, piano per piano

    box(p, [-S, S], [0, m.fusto_m], [-S, S], STONE, { low: shade(BAND, 0.95), top: null });
    for (const f of faces([-S, S], [-S, S])) {
      const w = f.span, u = w / 2;
      if (fine) for (const y of [2, 5, 8.2]) pane(p, f, u, u, y, y + 1, BAND, 0.02);
      for (const x of [0.5, w - 0.5]) pane(p, f, x, 0.5, 0, m.fusto_m, shade(STONE, 1.05), 0.05);
      for (let i = 1; i < levels.length; i++) {
        const y0 = levels[i - 1], y1 = levels[i], n = openings[i - 1], top = Math.min(y0 + 4.9, y1 - 1.7);
        if (fine) for (let k = 0; k < 8; k++) arched(p, f, (k + 0.5) * w / 8, w / 24, y1 - 1.3, y1 - 0.9, { seg: 3, color: BAND, w: 0.07 });
        for (let k = 0; k < n; k++) {
          const x = u + (k - (n - 1) / 2) * 2.1;
          if (fine) arched(p, f, x, 0.95, y0 + 1.1, top - 0.95, { color: i > 4 ? PINK : LIGHT, w: 0.07 });
          arched(p, f, x, fine ? 0.65 : 0.85, y0 + 1.1, top - (fine ? 0.95 : 0.8), { seg: fine ? 4 : 2, color: i > 4 ? IN : DARK, w: 0.11 });
        }
      }
    }
    for (const y of levels.slice(1)) for (const f of faces([-S, S], [-S, S])) {
      if (fine) band(p, f, { u0: -0.2, u1: f.span + 0.2, y0: y - 0.5, y1: y, out: 0.2, color: LIGHT });
      else pane(p, f, f.span / 2, f.span / 2, y - 0.6, y, LIGHT, 0.2);
    }
    box(p, [-half, half], [m.fusto_m - 0.05, m.fusto_m + 0.35], [-half, half], LIGHT);

    // tamburo ottagonale con le bifore, gli archetti e le ghirlande
    const R = 5.05, top = m.guglia_m;
    for (const f of sides(8, R)) {
      const u = f.span / 2;
      wall(p, f, { y0: m.fusto_m, y1: top, color: STONE, low: STONE });
      arched(p, f, u, fine ? 1.35 : 1.1, 49.2, 51.6, { seg: fine ? 5 : 2, color: fine ? PINK : IN, w: 0.06 });
      if (fine) {
        for (const s of [-1, 1]) arched(p, f, u + s * 0.6, 0.48, 49.2, 51.4, { color: IN, w: 0.1 });
        for (const s of [-1, 0, 1]) arched(p, f, u + s * 1.05, 0.34, 54.6, 55.9, { seg: 3, color: IN, w: 0.08 });
        pane(p, f, u, u, 57.9, 58.9, LIGHT, 0.15);
      } else pane(p, f, u, 1.4, 54.6, 56.2, IN, 0.08);
      band(p, f, { y0: 53.2, y1: 53.8, out: 0.15, color: LIGHT });
      band(p, f, { y0: 57.4, y1: 57.9, out: 0.25, color: LIGHT });
    }
    // pinnacoli ai quattro angoli della torre quadrata
    for (const x of [-1, 1]) for (const z of [-1, 1]) drum(p, { x: x * 4.3, z: z * 4.3, n: 4, r0: 0.55, r1: 0, y0: m.fusto_m + 0.3, y1: 52.5, color: LIGHT });
    // guglia, lanterna, punta, palla e croce
    drum(p, { n: 8, r0: 4.5, r1: 1.6, y0: top, y1: 76, color: LIGHT, low: shade(STONE, 0.9), top: null });
    drum(p, { n: 8, r0: 2.2, y0: 75.6, y1: 76.4, color: STONE });
    drum(p, { n: 8, r0: 1.55, y0: 76.4, y1: 79.2, color: STONE, top: null });
    if (fine) for (const f of sides(8, 1.55)) arched(p, f, f.span / 2, 0.36, 76.9, 78.2, { seg: 3, color: IN, w: 0.06 });
    drum(p, { n: 8, r0: 2, y0: 79.2, y1: 79.9, color: LIGHT });
    drum(p, { n: 8, r0: 1.35, r1: 0.3, y0: 79.9, y1: 86.6, color: STONE, top: null });
    drum(p, { n: fine ? 8 : 4, r0: 0.3, r1: 0.6, y0: 86.6, y1: 87.1, color: "#a8935c", top: null });
    drum(p, { n: fine ? 8 : 4, r0: 0.6, r1: 0, y0: 87.1, y1: 87.8, color: "#a8935c" });
    cross(p, [0, 0], 87.6, m.altezza_m, "#5d5448", fine ? 0.5 : 0, 0.12);
  });
}, { turned: false, giro: 120 });
