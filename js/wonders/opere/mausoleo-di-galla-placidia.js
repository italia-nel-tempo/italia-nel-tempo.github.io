// mausoleo-di-galla-placidia: la piccola croce di mattoni con gli archi ciechi, i quattro tetti a capanna e al centro la torretta
// quadrata col tetto a quattro falde. Le regole di WORKS (works.js). Sta com'è nel mondo: +x est, +z sud. I pezzi comuni sono in parts.js.
import { box, drum, line, pane, roof, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("mausoleo-di-galla-placidia", {
  larghezza_m: 12.9, profondita_m: 14.9, altezza_m: 10.7, torre_m: 5.6, bracci: 4,
}, (p, fine, m) => {
  const BRICK = "#b87c62", TILE = "#a8644b", JOINT = "#cf9a7b", BLIND = "#9c664f", DARK = "#33241e", STONE = "#d8cdb8";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, C = 1.05, W = 3.2, E = 4.2, A = 6, T = m.torre_m / 2;

  // un fronte: archi ciechi di mattoni, la feritoia e il portale
  const dress = (a, b, n, { slit = null, door = false } = {}) => {
    const f = line(a, b), step = f.span / n;
    pane(p, f, f.span / 2, f.span / 2, E - 0.35, E, shade(BRICK, 0.7), 0.06);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step, half = step * 0.4;
      if (fine) {
        arched(p, f, u, half, 0, 3.5 - half, { color: JOINT, w: 0.03 });
        arched(p, f, u, half - 0.22, 0, 3.5 - half, { color: BLIND, w: 0.06 });
      } else arched(p, f, u, half - 0.15, 0, 3.5 - half, { seg: 2, color: BLIND, w: 0.05 });
      if (slit?.includes(k) && fine) {
        pane(p, f, u, half - 0.25, 2.2, 2.42, STONE, 0.09);
        pane(p, f, u, 0.14, 0.9, 2.2, DARK, 0.1);
      }
    }
    if (!door) return;
    const u = f.span / 2;
    pane(p, f, u, 0.95, 0, 2.5, STONE, 0.12);
    pane(p, f, u, 0.65, 0, 2.15, DARK, 0.16);
  };
  // i quattro bracci: [x0, x1], [z0, z1], asse del colmo
  for (const [xs, zs, axis] of [[[-W, W], [-Z, C], "z"], [[-W, W], [C, Z], "z"], [[-X, 0], [C - W, C + W], "x"], [[0, X], [C - W, C + W], "x"]]) {
    box(p, xs, [0, E], zs, BRICK, { top: null });
    const along = axis === "x";
    roof(p, along ? xs : [-W - 0.15, W + 0.15], along ? [C - W - 0.15, C + W + 0.15] : zs, [E, A], { axis, color: TILE, wall: BRICK });
  }
  dress([-W, Z], [W, Z], 3, { slit: [1] });                         // sud
  dress([W, -Z], [-W, -Z], 3, { door: true });                      // nord, l'ingresso
  dress([-X, C - W], [-X, C + W], 3, { slit: [1] });                // ovest
  dress([X, C + W], [X, C - W], 3, { slit: [1] });                  // est
  for (const s of [-1, 1]) {
    // fianchi dei bracci
    const flank = (a, b, n, o) => (s < 0 ? dress(a, b, n, o) : dress([-b[0], b[1]], [-a[0], a[1]], n, o));
    flank([-W, -Z], [-W, C - W], 2, { slit: [1] });
    flank([-W, C + W], [-W, Z], 2, { slit: [0] });
    flank([-X, C + W], [-W, C + W], 1);
    flank([-W, C - W], [-X, C - W], 1);
  }

  // torretta quadrata, cornice di mattoni, quattro falde e la pigna
  const top = 8.9;
  box(p, [-T, T], [E, top], [C - T, C + T], BRICK, { top: null });
  box(p, [-T - 0.18, T + 0.18], [top - 0.35, top], [C - T - 0.18, C + T + 0.18], shade(BRICK, 0.88), { top: null });
  if (fine) for (const [a, b] of [[[-T, C + T], [T, C + T]], [[T, C + T], [T, C - T]], [[T, C - T], [-T, C - T]], [[-T, C - T], [-T, C + T]]]) {
    const f = line(a, b);
    pane(p, f, f.span / 2, 0.45, 6.4, 7.7, STONE, 0.04);
    pane(p, f, f.span / 2, 0.3, 6.4, 7.55, DARK, 0.08);
  }
  drum(p, { z: C, n: 4, r0: (T + 0.35) * Math.SQRT2, r1: 0, y0: top, y1: 10.2, color: TILE });
  drum(p, { z: C, n: fine ? 6 : 3, r0: 0.25, r1: 0.18, y0: 10.05, y1: 10.4, color: STONE, top: null });
  drum(p, { z: C, n: fine ? 6 : 3, r0: 0.28, r1: 0, y0: 10.4, y1: m.altezza_m, color: STONE });
}, { turned: false, giro: 320 });
