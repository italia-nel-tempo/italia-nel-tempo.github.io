// memoriale-brion: il giardino a L chiuso dal muro di cemento inclinato con le modanature a gradini, l'arco a ponte sulle due
// tombe, la vasca col padiglione e la cappella ruotata di 45 gradi nell'acqua. Le regole di WORKS (works.js). I pezzi in parts.js.
import { TAU, WATER, box, faces, line, moved, plate, shade, tree, work } from "../parts.js";

export default work("memoriale-brion", { lunghezza_m: 64, larghezza_m: 56, altezza_m: 11, tombe: 2 }, (p, fine, m) => {
  const CONCRETE = "#b9b5aa", LIGHT = "#cfccc2", DARK = "#55504a", MOSS = "#8b8a78", GRASS = "#779a4c", POOL = shade(WATER, 0.8);
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, ARM = 20, IX = X - ARM, IZ = -Z + ARM;

  p.land(() => {
    plate(p, [[-X + 1, IZ], [X - 1, IZ], [X - 1, -Z + 1], [-X + 1, -Z + 1]], 0.2, GRASS);
    plate(p, [[IX, Z - 1], [X - 1, Z - 1], [X - 1, IZ], [IX, IZ]], 0.2, GRASS);
    if (fine) for (const [x, z] of [[-9, -11], [-6, -10.8], [30, -4]]) tree(p, [x, 0, z], 4, 1.4, "#55703c", 6);
  });

  // il muro di cinta: a scarpa verso l'interno all'esterno, basso sul lato del vecchio cimitero, in cima le tre modanature
  const wall = (a, b, h, lean) => {
    const f = line(a, b), L = f.span;
    p.quad(f(0, 0, 0), f(L, 0, 0), f(L, h, -lean), f(0, h, -lean), [shade(MOSS, 0.85), shade(MOSS, 0.85), CONCRETE, CONCRETE]);
    p.quad(f(0, h, -lean), f(L, h, -lean), f(L, h, -lean - 0.8), f(0, h, -lean - 0.8), LIGHT);
    p.quad(f(L, 0, -lean - 0.8), f(0, 0, -lean - 0.8), f(0, h, -lean - 0.8), f(L, h, -lean - 0.8), MOSS);
    if (fine) for (let k = 0; k < 3; k++) {
      const y = h - 0.35 - k * 0.4, w = -lean * y / h + 0.28 - k * 0.07;
      p.quad(f(0, y, w), f(L, y, w), f(L, y + 0.2, w), f(0, y + 0.2, w), k % 2 ? LIGHT : DARK);
    }
  };
  wall([X, -Z], [-X, -Z], 3.2, 1.7);
  wall([X, Z], [X, -Z], 3.2, 1.7);
  wall([IX, Z], [X, Z], 3.2, 1.7);
  wall([-X, -Z], [-X, IZ], 3.2, 1.7);
  wall([-X, IZ], [IX, IZ], 1.8, 0);
  wall([IX, IZ], [IX, Z], 1.8, 0);

  // --- l'arcosolio nell'angolo: il ponte basso di cemento in diagonale, le due tombe accostate sotto
  p.within(moved(22, 0, -18, -Math.PI / 4), () => {
    const n = fine ? 12 : 6, R = 8.5, D = 2.6, up = t => 4.6 * Math.sin(Math.PI * t) ** 0.75 + 0.02;
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n], x0 = -R + 2 * R * a, x1 = -R + 2 * R * b, y0 = up(a), y1 = up(b);
      const t0 = Math.max(0, y0 - 1.1), t1 = Math.max(0, y1 - 1.1);
      p.quad([x0, y0, D], [x1, y1, D], [x1, y1, -D], [x0, y0, -D], "#c4b9a2");
      for (const z of [D, -D]) p.quad([x0, t0, z], [x1, t1, z], [x1, y1, z], [x0, y0, z], "#b3aa98");
      if (fine && i > 2 && i < n - 3) p.quad([x0, t0, D + 0.05], [x1, t1, D + 0.05], [x1, t1 + 0.3, D + 0.05], [x0, t0 + 0.3, D + 0.05], i % 2 ? "#4b7f9c" : "#c99a48");
    }
    plate(p, [[-5, 4], [5, 4], [5, -3], [-5, -3]], 0.3, DARK);
    for (const s of [-1, 1]) {
      // ogni tomba pende verso l'altra
      const a = s * 1.5, c = s * 3.2;
      box(p, [Math.min(a, c), Math.max(a, c)], [0.3, 1.2], [-1.4, 2.6], "#e9e4d8", { top: null });
      p.quad([a, 1.2, 2.6], [c, 1.9, 2.6], [c, 1.9, -1.4], [a, 1.2, -1.4], "#e9e4d8");
      p.quad([a, 1.2, 2.6], [c, 1.2, 2.6], [c, 1.9, 2.6], [a, 1.2, 2.6], "#d8d2c4");
    }
  });

  // --- l'edicola dei parenti: un tetto a tenda inclinato, largo in alto
  p.within(moved(3, 0, -21.5), () => {
    const low = [[-5, 1.6, 2], [5, 1.6, 2], [5, 1.6, -2], [-5, 1.6, -2]], high = [[-6.5, 3.4, 3.2], [6.5, 3.4, 3.2], [6.5, 3.4, -3.2], [-6.5, 3.4, -3.2]];
    const ridge = [[-5, 4.6, 0], [5, 4.6, 0]];
    for (let k = 0; k < 4; k++) p.quad(low[k], low[(k + 1) % 4], high[(k + 1) % 4], high[k], CONCRETE);
    p.quad(high[0], high[1], ridge[1], ridge[0], "#a39584");
    p.quad(high[3], high[2], ridge[1], ridge[0], "#a39584");
    p.tri(high[0], high[3], ridge[0], LIGHT);
    p.tri(high[1], high[2], ridge[1], LIGHT);
    for (const x of [-4, 4]) box(p, [x - 0.5, x + 0.5], [0, 1.6], [-1.8, 1.8], MOSS, { top: null });
  });

  // --- l'ingresso dal cimitero: la torretta di cemento coi due cerchi intrecciati, uno rosso e uno azzurro
  p.within(moved(13, 0, IZ), () => {
    for (const x of [-3, 3]) box(p, [x - 0.9, x + 0.9], [0, 7], [-2, 2], CONCRETE, { top: LIGHT });
    box(p, [-2.1, 2.1], [5, 6.2], [-2, 2], CONCRETE, { top: LIGHT });
    box(p, [-2.1, 2.1], [0, 5], [-1.6, -1.2], "#ded9cc", { top: null });
    const n = fine ? 14 : 8;
    for (const [cx, color] of [[-0.85, "#b4533f"], [0.85, "#3f7fae"]]) {
      const at = (k, r) => [cx + r * Math.cos(k / n * TAU), 2.6 + r * Math.sin(k / n * TAU), -1.1 + (cx > 0 ? 0.04 : 0)];
      for (let k = 0; k < n; k++) {
        p.quad(at(k, 1.55), at(k + 1, 1.55), at(k + 1, 1.15), at(k, 1.15), color);
        p.tri([cx, 2.6, -1.16], at(k, 1.15), at(k + 1, 1.15), "#46524a");
        const rear = ([x, y]) => [x, y, -1.65];
        p.quad(rear(at(k, 1.55)), rear(at(k + 1, 1.55)), rear(at(k + 1, 1.15)), rear(at(k, 1.15)), color);
      }
    }
  });

  // --- la vasca a sud col padiglione sollevato su quattro sostegni sottili
  plate(p, [[IX + 1.5, Z - 2], [X - 2.5, Z - 2], [X - 2.5, 8], [IX + 1.5, 8]], 0.4, POOL);
  for (const x of [19.4, 24.6]) for (const z of [15.6, 20.4]) box(p, [x - 0.15, x + 0.15], [0.4, 3], [z - 0.15, z + 0.15], DARK, { top: null });
  box(p, [19, 25], [3, 5], [15, 21], "#6d6a60", { top: "#837f72" });
  if (fine) {
    for (const f of faces([19, 25], [15, 21])) p.quad(f(0.5, 3.5, 0.05), f(5.5, 3.5, 0.05), f(5.5, 4.4, 0.05), f(0.5, 4.4, 0.05), "#a9a598");
    for (const [x, z] of [[16.5, 12], [27, 11], [17, 18], [27, 23], [21, 10.5], [18, 24]]) plate(p, [[x - 0.9, z], [x, z + 0.9], [x + 0.9, z], [x, z - 0.9]], 0.45, "#6f8a48");
    for (const [x0, x1, z0, z1] of [[21, 27, 12.6, 13], [26.4, 27, 13, 17]]) plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], 0.55, LIGHT);
    for (const [x, z] of [[27.5, 20], [28, 21.5], [26.8, 21]]) tree(p, [x, 0.4, z], 2.6, 0.6, "#8aa24c", 4);
  }

  // --- la cappella: il cubo di cemento ruotato, nell'acqua, con le feritoie alte e la cornice a gradini
  plate(p, [[-X + 2, IZ - 1.5], [-15, IZ - 1.5], [-15, -Z + 2.5], [-X + 2, -Z + 2.5]], 0.4, POOL);
  p.within(moved(-23, 0, -18, Math.PI / 4), () => {
    const h = 4.6;
    box(p, [-h, h], [0, 7.4], [-h, h], CONCRETE, { low: shade(MOSS, 0.8), top: LIGHT });
    box(p, [-h - 0.4, h + 0.4], [7.4, 8], [-h - 0.4, h + 0.4], LIGHT);
    box(p, [-h + 0.6, h - 0.6], [8, 8.7], [-h + 0.6, h - 0.6], CONCRETE, { top: LIGHT });
    box(p, [-h, -h + 2.4], [8, m.altezza_m], [-h, -h + 2.4], CONCRETE, { top: LIGHT });
    for (const f of faces([-h, h], [-h, h])) {
      for (const t of fine ? [0.18, 0.4, 0.62, 0.84] : [0.3, 0.7]) {
        p.quad(f(f.span * t - 0.35, 1, 0.06), f(f.span * t + 0.35, 1, 0.06), f(f.span * t + 0.35, 6.4, 0.06), f(f.span * t - 0.35, 6.4, 0.06), DARK);
      }
    }
  });
}, { turned: true });
