// castello-di-verres: il cubo massiccio di pietra grigia in cima alla rupe, la corona continua di caditoie sotto il tetto
// basso e la cinta bassa attorno.
import { box, crag, faces, jitter, line, mix, pane, plate, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";
import { crenels } from "../parts-castelli.js";

const STONE = "#9a948a", BRICK = "#b39a7e", SLATE = "#6e6c69", DARK = "#33291f", TRIM = "#c4bcac", ROCK = "#8a7c69", GREEN = "#5f7d46";

export default work("castello-di-verres", {
  lato_m: 30, cubo_alto_m: 30, altezza_m: 52, rupe_m: 18, cinta_larga_m: 63, cinta_profonda_m: 54, caditoie: 148,
}, (p, fine, m) => {
  const R = m.rupe_m, A = m.lato_m / 2, OUT = 0.9;
  // [x, z] rispetto al centro del cubo: la cinta, in giro antiorario visto dall'alto
  const ring = [[-31.5, -12], [-28, 2], [-26, 20], [-10, 25], [10, 22], [27, 19], [31.5, 2], [28, -18], [10, -29], [-10, -27], [-24, -22]];
  const cx = -8, cz = -4;

  // la rupe, a pareti spezzate, con la macchia al piede
  p.land(() => {
    // le righe di mezzo sono spezzate; l'ultimo punto ripete il primo, così la rupe si chiude senza fessure
    const rows = [[1.5, 0], [1.36, R * 0.38], [1.17, R * 0.74], [1.01, R]].map(([k, y], j) => {
      const rough = j === 1 || j === 2 ? 4 : 0;
      const pts = ring.map(([x, z], i) => [cx * (1 - k) + x * k + (jitter(j * 57 + i * 13) - 0.5) * rough, cz * (1 - k) + z * k + (jitter(j * 31 + i * 7) - 0.5) * rough]);
      return { y, pts: [...pts, pts[0]] };
    });
    crag(p, { rows, seed: 3, color: (y, s) => (jitter(s * 3.1) < 0.48 - y / R * 0.36
      ? shade(GREEN, 0.82 + jitter(s) * 0.4) : shade(ROCK, 0.8 + jitter(s + 5) * 0.42)) });
    plate(p, rows.at(-1).pts.slice(0, -1), R, shade(ROCK, 0.96));
  });

  // la cinta bassa, coi merli
  ring.forEach((a, k) => {
    const f = line(a, ring[(k + 1) % ring.length]), y = R + 4;
    p.quad(f(0, R), f(f.span, R), f(f.span, y), f(0, y), [shade(STONE, 0.72), shade(STONE, 0.72), shade(STONE, 0.94), shade(STONE, 0.94)]);
    p.quad(f(f.span, R, -1), f(0, R, -1), f(0, y, -1), f(f.span, y, -1), shade(STONE, 0.7));
    p.quad(f(0, y), f(f.span, y), f(f.span, y, -1), f(0, y, -1), shade(STONE, 1.08));
    if (fine) crenels("guelfi", p, f, { n: Math.max(2, Math.round(f.span / 3)), y, h: 1.2, color: STONE, deep: 0.8 });
  });
  // la porta col suo corpo di guardia, davanti a sinistra
  box(p, [-24, -17], [R, R + 9], [12, 19], STONE, { low: shade(STONE, 0.75), top: shade(SLATE, 0.9) });
  arched(p, line([-24, 19], [-17, 19]), 3.5, 1.5, R, R + 3, { seg: fine ? 6 : 2, color: DARK, w: 0.1 });

  // il cubo
  const neck = R + m.cubo_alto_m - 4.6, lip = neck + 1.6, eave = R + m.cubo_alto_m, per = m.caditoie / 4;
  const walls = faces([-A, A], [-A, A]), big = faces([-A - OUT, A + OUT], [-A - OUT, A + OUT]);
  walls.forEach((f, side) => {
    p.quad(f(0, R), f(f.span, R), f(f.span, neck), f(0, neck), [shade(STONE, 0.74), shade(STONE, 0.74), STONE, STONE]);
    // lo sporto: i beccatelli, uno ogni caditoia, e il buio fra l'uno e l'altro
    const g = big[side], step = f.span / per;
    p.quad(f(0, neck), f(f.span, neck), g(g.span, lip), g(0, lip), shade(DARK, 1.3));
    if (fine) for (let k = 0; k < per; k++) {
      const u = (k + 0.5) * step, v = OUT + u * (g.span - 2 * OUT) / f.span;
      p.quad(f(u - step * 0.27, neck, 0.06), f(u + step * 0.27, neck, 0.06), g(v + step * 0.27, lip, 0.06), g(v - step * 0.27, lip, 0.06), shade(TRIM, 0.92));
    }
    if (!fine) for (let k = 0; k < 9; k++) {
      const u = (k + 0.5) * f.span / 9, v = OUT + u * (g.span - 2 * OUT) / f.span;
      p.quad(f(u - 0.9, neck, 0.06), f(u + 0.9, neck, 0.06), g(v + 0.9, lip, 0.06), g(v - 0.9, lip, 0.06), shade(TRIM, 0.92));
    }
    p.quad(g(0, lip), g(g.span, lip), g(g.span, eave), g(0, eave), [shade(BRICK, 0.9), shade(BRICK, 0.9), BRICK, BRICK]);
    for (let k = 0; k < (fine ? 11 : 5); k++) arched(p, g, (k + 0.5) * g.span / (fine ? 11 : 5), 0.55, lip + 0.9, lip + 1.8, { seg: fine ? 3 : 1, color: DARK });
    // pietre d'angolo, feritoie e le bifore gotiche
    if (fine) for (let k = 0; k < 18; k++) for (const u of [0.9 + (k % 2) * 0.35, f.span - 0.9 - (k % 2) * 0.35]) {
      pane(p, f, u, 0.8, R + k * 1.4 + 0.15, R + k * 1.4 + 1.25, shade(TRIM, 0.86), 0.05);
    }
    for (const u of [0.22, 0.5, 0.78]) {
      const x = f.span * u;
      arched(p, f, x, 1.25, R + 15.5, R + 17.8, { keen: true, rise: 1.6, seg: fine ? 6 : 2, color: TRIM, w: 0.08 });
      arched(p, f, x, 0.85, R + 15.9, R + 17.7, { keen: true, rise: 1.1, seg: fine ? 6 : 2, color: DARK, w: 0.16 });
      if (!fine) continue;
      pane(p, f, x, 0.1, R + 15.9, R + 17.8, TRIM, 0.22);
      for (const y of [R + 7, R + 22]) pane(p, f, x, 0.55, y, y + 1.4, DARK, 0.08);
    }
  });
  // il tetto basso di lose attorno al cortile, coi comignoli
  const E = A + OUT + 0.5, I = 5, top = eave + 3, dim = shade(SLATE, 0.86);
  const corner = (r, y) => [[-r, y, r], [r, y, r], [r, y, -r], [-r, y, -r]];
  const low = corner(E, eave), high = corner(I, top), yard = corner(I, eave - 6);
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4, tone = mix(dim, SLATE, k % 2);
    p.quad(low[k], low[j], high[j], high[k], tone);
    p.quad(high[k], high[j], yard[j], yard[k], shade(DARK, 1.5));
  }
  plate(p, yard.map(([x, , z]) => [x, z]), eave - 6, DARK);
  for (const [x, z] of [[-9, 8], [-3, 10], [8, 9], [10, -2], [8, -9], [-6, -10], [-11, -1]].slice(0, fine ? 7 : 3)) {
    box(p, [x - 0.55, x + 0.55], [eave + 0.8, m.altezza_m - 0.3], [z - 0.55, z + 0.55], TRIM, { low: shade(TRIM, 0.7) });
    box(p, [x - 0.75, x + 0.75], [m.altezza_m - 0.3, m.altezza_m], [z - 0.75, z + 0.75], SLATE);
  }
}, { turned: true, soil: "#6d6353" });
