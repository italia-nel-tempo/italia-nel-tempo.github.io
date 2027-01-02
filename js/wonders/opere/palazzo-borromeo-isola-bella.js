// palazzo-borromeo-isola-bella: l'isola nel lago col palazzo dai tetti rossi da un capo e, dall'altro, il giardino a terrazze
// digradanti col teatro Massimo, gli obelischi e l'unicorno. Fronte verso +z, il palazzo a sinistra. Regole di WORKS.
import { GRASS, TILE, WATER, ball, box, cross, drum, faces, pane, plate, prism, roof, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("palazzo-borromeo-isola-bella", {
  lunghezza_m: 120, larghezza_m: 250, altezza_m: 34, facciata_m: 80, altezza_palazzo_m: 22, altezza_teatro_m: 26, esedre: 3,
}, (p, fine, m) => {
  const WALL = "#d9d2c0", WARM = "#ddd0b2", WHITE = "#eee8da", ROOF = TILE, DARK = "#46403a", ROCK = "#8f877a", STONE = "#b9b2a2",
    LEAF = "#4f7040", HEDGE = "#5d7f45", FLOWER = "#c47a8a";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2;

  // --- il lago e l'isola: sponda di pietra, prato --------------------------------------------------------------------
  p.land(() => plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], 0.15, WATER));
  const shore = [[-112, 34], [-40, 44], [20, 42], [96, 36], [114, 14], [112, -22], [80, -40], [0, -44], [-70, -50], [-112, -42]];
  prism(p, shore, 0, 2.6, { color: ROCK, top: null });
  plate(p, shore, 2.6, "#b7ad97");
  const G = 2.6;

  // --- il palazzo: l'ala lunga sulla punta, il salone tondo col suo tetto, l'ala verso il giardino ---------------------
  const H = m.altezza_palazzo_m;
  const block = (x0, x1, z0, z1, h, color, { axis = "z", hip = 8, floors = 4, bays = 6, up = 5 } = {}) => {
    box(p, [x0, x1], [G, h], [z0, z1], color, { low: shade(color, 0.76), top: null });
    roof(p, [x0 - 0.8, x1 + 0.8], [z0 - 0.8, z1 + 0.8], [h, h + up], { axis, hip, color: ROOF, wall: color });
    for (const f of faces([x0, x1], [z0, z1])) {
      const n = Math.max(1, Math.round(f.span / (fine ? 5.2 : 13)));
      for (let k = 0; k < n; k++) for (let j = 0; j < (fine ? floors : 2); j++) {
        const y = G + 1.4 + j * (h - G - 1) / (fine ? floors : 2);
        pane(p, f, (k + 0.5) * f.span / n, fine ? 0.9 : 1.6, y, y + (fine ? 2.4 : 3.4), DARK, 0.1);
      }
    }
  };
  const L = m.facciata_m;
  block(-106, -82, -L / 2 - 4, L / 2 - 4, H, WALL);
  block(-82, -44, -18, 10, H - 2, WARM, { axis: "x", hip: 4 });
  block(-60, -40, 10, 28, H - 5, WARM, { axis: "z", hip: 6, floors: 3, up: 4 });
  // il salone d'onore, la sporgenza curva sulla facciata di punta, col tetto a cupola
  const sx = -100, sz = -8, top = m.altezza_m;
  drum(p, { x: sx, z: sz, n: fine ? 12 : 8, r0: 12, y0: G, y1: H + 3, color: WARM, top: null });
  drum(p, { x: sx, z: sz, n: fine ? 12 : 8, r0: 13, r1: 4, y0: H + 3, y1: top - 4, color: ROOF });
  drum(p, { x: sx, z: sz, n: 8, r0: 3, y0: top - 4, y1: top - 2.6, color: WHITE, top: null });
  drum(p, { x: sx, z: sz, n: 8, r0: 3.4, r1: 0, y0: top - 2.6, y1: top - 1, color: ROOF });
  cross(p, [sx, sz], top - 1.2, top, "#6d6a62", 0.7, 0.25);
  if (fine) for (const f of faces([sx - 11.6, sx + 11.6], [sz - 11.6, sz + 11.6])) for (const y of [6, 12, 18]) pane(p, f, f.span / 2, 1, y, y + 2.6, DARK, 0.4);
  // la torretta dell'orologio
  box(p, [-52, -47], [H - 5, H + 5], [-2.5, 2.5], WHITE, { top: STONE });
  drum(p, { x: -49.5, z: 0, n: 4, r0: 3, r1: 0, y0: H + 5, y1: H + 9, color: "#7d7f7c" });

  // --- il piano della Canfora e il giardino quadro -------------------------------------------------------------------
  p.land(() => {
    plate(p, [[-36, 32], [20, 34], [20, -34], [-36, -36]], G + 0.15, GRASS);
    plate(p, [[72, 30], [106, 24], [108, -18], [72, -34]], G + 0.15, GRASS);
    if (fine) for (const [x, z] of [[-26, 14], [-8, 14], [-26, -14], [-8, -14]]) plate(p, [[x - 6, z + 6], [x + 6, z + 6], [x + 6, z - 6], [x - 6, z - 6]], G + 0.3, FLOWER);
    plate(p, [[84, 8], [100, 8], [100, -8], [84, -8]], G + 0.3, WATER);
    const trees = [[-34, 30], [-24, 31], [-12, 32], [0, 33], [-30, -32], [-16, -34], [-2, -36], [12, -36], [96, 28], [86, 31], [100, -26], [88, -34], [-66, -36], [-54, -32], [-72, 36], [-86, 36], [14, 34], [110, 6]];
    for (const [x, z] of trees.slice(0, fine ? 18 : 10)) tree(p, [x, G, z], 11 + (x * 7 + z) % 4, 3.6, LEAF, fine ? 6 : 4);
  });

  // --- il giardino a terrazze: quattro gradinate a piramide, e verso il palazzo il teatro Massimo a esedre ------------
  const cx = 46, T = m.altezza_teatro_m;
  const steps = [[27, 30, 8], [22, 24, 13], [17, 18, 18], [12, 12, T - 4]];
  let y0 = G;
  for (const [hx, hz, y] of steps) {
    const xs = [cx - hx, cx + hx], zs = [-hz, hz];
    box(p, xs, [y0, y], zs, STONE, { low: shade(STONE, 0.72), top: HEDGE });
    for (const f of faces(xs, zs)) {
      pane(p, f, f.span / 2, f.span / 2, y - 1.2, y, WHITE, 0.15);
      if (fine) { const n = Math.round(f.span / 6); for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, 1.2, y0 + 0.4, y - 3.2, { rise: 1.2, seg: 3, color: shade(LEAF, 0.8), w: 0.12 }); }
    }
    y0 = y;
  }
  // le tre esedre sovrapposte: nicchie tonde affacciate sul palazzo, ognuna più stretta e più alta
  [[-27, 11, 12], [-22, 8.5, 18], [-17, 6, 23]].slice(0, m.esedre).forEach(([dx, r, y]) => {
    const x = cx + dx, n = fine ? 6 : 3;
    for (let k = 0; k < n; k++) {
      const a = Math.PI * k / n, b = Math.PI * (k + 1) / n, at = t => [x + 3 - (3 + 1.4) * Math.sin(t), -r * Math.cos(t)];
      const [q, s] = [at(a), at(b)];
      p.quad([q[0], G, q[1]], [s[0], G, s[1]], [s[0], y, s[1]], [q[0], y, q[1]], [shade(ROCK, 0.7), shade(ROCK, 0.7), WHITE, WHITE]);
      if (fine) drum(p, { x: q[0] - 0.3, z: q[1], n: 4, r0: 0.7, y0: y - 5, y1: y + 2.4, color: WHITE, top: null });
    }
  });
  // l'unicorno in cima e gli obelischi agli angoli, accentuati
  box(p, [cx - 7, cx - 3], [T - 4, T - 1.6], [-3, 3], WHITE);
  ball(p, [cx - 5, T - 0.4, 0], 1.6, WHITE, fine ? 6 : 4);
  drum(p, { x: cx - 5, z: 0.9, n: 4, r0: 0.5, r1: 0, y0: T, y1: T + 3, color: WHITE });
  for (const [x, z] of [[cx - 10, -10], [cx + 10, -10], [cx - 10, 10], [cx + 10, 10]]) {
    drum(p, { x, z, n: 4, r0: 1.5, r1: 0.5, y0: T - 4, y1: T + 5, color: WHITE });
    ball(p, [x, T + 5.4, z], 0.8, DARK, 4);
  }
  if (fine) for (const z of [-22, -11, 11, 22]) drum(p, { x: cx - 24.5, z, n: 4, r0: 0.8, y0: 13, y1: 17, color: WHITE });
}, { turned: true });
