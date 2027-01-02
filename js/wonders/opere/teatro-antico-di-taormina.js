// teatro-antico-di-taormina: la cavea a semicerchio col muro di mattoni in cima e, di fronte, l'alta scena romana rossa col varco nel mezzo e le colonne, sul colle. La scena sta a destra, la cavea si apre verso di lei.
import { box, drum, jitter, line, moved, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const BRICK = "#b26a48", BRICK2 = "#c98b63", SEAT = "#c3b49a", RISER = "#95866f", DARK = "#39281f", COLUMN = "#e0d8ca", SAND = "#c9a97c", ROCK = "#a8916f", GREEN = "#6f7f43";

export default work("teatro-antico-di-taormina", { larghezza_m: 96, profondita_m: 110, altezza_m: 20, diametro_m: 109, orchestra_m: 35, scena_m: 20, colonne: 6 }, (p, fine, m) => {
  const R = m.diametro_m / 2, r0 = m.orchestra_m / 2, H = m.scena_m, G = 2;
  const open = 100 * Math.PI / 180, seg = fine ? 32 : 12, rows = fine ? 13 : 5, inner = r0 + 2.5, tread = (R - 5 - inner) / rows, rise = 11 / rows;
  // negli assi del teatro la scena sta verso +z; poi tutto gira e si centra
  const at = (r, t, y) => [r * Math.sin(t), y, -r * Math.cos(t)];
  const turn = 2 * Math.PI / 3, shift = [8.3, 0, -1.7];
  p.within(([x, y, z]) => moved(shift[0], 0, shift[2], turn)([x, y, z]), () => {
    const ring = (ra, rb, ta, tb, y0, y1, color) => p.quad(at(ra, ta, y0), at(ra, tb, y0), at(rb, tb, y1), at(rb, ta, y1), color);
    // il colle sotto la cavea
    p.land(() => {
      const n = fine ? 24 : 10, out = R + 2;
      for (let k = 0; k < n; k++) {
        const ta = -open + 2 * open * k / n, tb = -open + 2 * open * (k + 1) / n;
        const y = t => 9 + 4 * Math.cos(t) + (fine ? jitter(Math.round(t * 20)) * 1.5 : 0.7);
        p.quad(at(out, ta, 0), at(out, tb, 0), at(R, tb, y(tb)), at(R, ta, y(ta)), shade(ROCK, 0.94 + jitter(k) * 0.12));
        p.tri(at(0, 0, 0.1), at(out, ta, 0.1), at(out, tb, 0.1), ROCK);
      }
      for (let k = 0; k < (fine ? 22 : 8); k++) {
        const t = -1.6 + 3.2 * (k + 0.5) / (fine ? 22 : 8), [x, , z] = at(R - 0.5, t, 0);
        if (Math.abs(t) > 0.5) tree(p, [x, 6, z], 7 + jitter(k) * 3, 2.4, "#45602f", fine ? 6 : 4);
      }
    });
    // la cavea coi suoi gradoni e le scalette
    for (let i = 0; i < rows; i++) {
      const ra = inner + i * tread, rb = ra + tread, y = G + (i + 1) * rise;
      for (let k = 0; k < seg; k++) {
        const ta = -open + 2 * open * k / seg, tb = -open + 2 * open * (k + 1) / seg, stair = fine && k % 4 === 0;
        ring(ra, ra, ta, tb, y - rise, y, stair ? shade(RISER, 0.7) : RISER);
        ring(ra, rb, ta, tb, y, y, stair ? shade(SEAT, 0.8) : shade(SEAT, 0.94 + jitter(i * 37 + k) * 0.12));
      }
      for (const t of [-open, open]) p.quad(at(ra, t, 0), at(rb, t, 0), at(rb, t, y), at(ra, t, y), BRICK);
    }
    // il muro di mattoni in cima, rotto, con le nicchie
    const walls = fine ? 20 : 10;
    for (let k = 0; k < walls; k++) {
      const ta = -open + 2 * open * k / walls, tb = -open + 2 * open * (k + 1) / walls, h = G + 11 + [6, 5.5, 4, 2.4, 5, 6.5, 3, 5][k % 8];
      const f = line(at(R - 5, ta, 0).filter((v, i) => i !== 1), at(R - 5, tb, 0).filter((v, i) => i !== 1));
      p.quad(f(0, G + 11), f(f.span, G + 11), f(f.span, h), f(0, h), k % 2 ? BRICK : BRICK2);
      ring(R - 5, R - 3.6, ta, tb, h, h, shade(BRICK, 0.85));
      p.quad(at(R - 3.6, ta, G + 11), at(R - 3.6, tb, G + 11), at(R - 3.6, tb, h), at(R - 3.6, ta, h), shade(BRICK, 0.9));
      ring(R - 5, R, ta, tb, G + 11, G + 11, SAND);
      if (fine && h > G + 14) arched(p, line(at(R - 5, tb, 0).filter((v, i) => i !== 1), at(R - 5, ta, 0).filter((v, i) => i !== 1)), f.span / 2, 1.2, G + 11.3, G + 13, { seg: 2, color: DARK, w: -0.12 });
    }
    // l'orchestra
    for (let k = 0; k < seg; k++) {
      const ta = -Math.PI + k * 2 * Math.PI / seg, tb = ta + 2 * Math.PI / seg;
      p.tri(at(0, 0, G), at(inner, ta, G), at(inner, tb, G), SAND);
    }
    // la scena: due ali di mattoni col varco in mezzo, archi e nicchie, e le torri ai lati
    const zs = [r0 + 5, r0 + 10];
    for (const s of [-1, 1]) {
      const xs = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
      for (const [a, b, h] of [[6, 11, H], [11, 17, H * 0.86], [17, 24, H * 0.93]]) {
        box(p, xs(a, b), [0, h], zs, BRICK, { low: shade(BRICK, 0.75), top: BRICK2 });
        const [x0, x1] = xs(a, b), inside = line([x1, zs[0]], [x0, zs[0]]), outside = line([x0, zs[1]], [x1, zs[1]]);
        for (const f of [inside, outside]) {
          arched(p, f, f.span / 2, 1.7, G, G + 5, { seg: fine ? 5 : 2, color: DARK, w: 0.1 });
          if (fine) arched(p, f, f.span / 2, 1.1, G + 9, G + 12, { seg: 3, color: shade(BRICK, 0.55), w: 0.1 });
        }
      }
      box(p, xs(24, 32), [0, H * 0.7], [r0 - 1, zs[1]], BRICK2, { low: shade(BRICK, 0.8), top: BRICK });
    }
    // le colonne di marmo davanti alla scena, ingrossate
    const cols = [-15.5, -11.5, -7.5, 7.5, 11.5, 15.5];
    for (let k = 0; k < m.colonne; k++) {
      drum(p, { x: cols[k], z: zs[0] - 2.4, n: fine ? 7 : 4, r0: 0.8, r1: 0.65, y0: G, y1: G + 9, color: COLUMN, top: null });
      box(p, [cols[k] - 1, cols[k] + 1], [G + 9, G + 10], [zs[0] - 3.4, zs[0] - 1.4], COLUMN);
    }
    box(p, [-24, 24], [0, G + 0.3], [zs[0] - 4, zs[0]], SAND);
  });
}, { turned: true });
