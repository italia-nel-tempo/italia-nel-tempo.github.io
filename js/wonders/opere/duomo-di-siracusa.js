// duomo-di-siracusa: la facciata barocca bianca a due ordini di colonne e, sul fianco, le colonne doriche del tempio di Atena chiuse nel muro sotto la fila dei merli tondi. Facciata verso +z.
import { box, drum, line, roof, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WHITE = "#e9e1cc", LIGHT = "#f6f0df", OLD = "#cdb489", PALE = "#dfc9a0", DARK = "#4a3a2c", ROOF = "#b47a58", STEP = "#bdb5a2";

export default work("duomo-di-siracusa", { larghezza_m: 31.6, profondita_m: 85, altezza_m: 32, colonne_facciata_basso: 6, colonne_facciata_alto: 4, colonne_doriche: 12, colonna_alta_m: 8.6, colonna_diametro_m: 2 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, X = m.larghezza_m / 2, F = Z - 5, S = 1.8, r = m.colonna_diametro_m / 2;
  // la gradinata, coi due santi sui loro piedistalli
  for (let k = 0; k < (fine ? 4 : 2); k++) {
    const n = fine ? 4 : 2, z = Z - k * 3 / n;
    box(p, [-11, 11], [0, (k + 1) * S / n], [F, z], STEP, { low: shade(STEP, 0.7) });
  }
  for (const x of [-12.4, 12.4]) {
    box(p, [x - 1.2, x + 1.2], [0, 3.6], [Z - 2.4, Z], WHITE, { low: shade(WHITE, 0.75) });
    drum(p, { x, z: Z - 1.2, n: fine ? 6 : 4, r0: 0.8, r1: 0.25, y0: 3.6, y1: 7, color: LIGHT });
  }
  // il corpo: basamento, le due navate laterali e la navata alta col tetto
  box(p, [-X, X], [0, S], [-Z, F], shade(OLD, 0.9), { top: PALE });
  const inner = X - m.colonna_diametro_m * 0.75;
  box(p, [-inner, X], [S, 12], [-Z, F - 3], OLD, { low: shade(OLD, 0.8), top: ROOF });
  box(p, [-7, 7], [12, 18], [-Z + 4, F - 3], PALE, { top: null });
  roof(p, [-7.6, 7.6], [-Z + 4, F - 3], [18, 21.5], { axis: "z", color: ROOF, wall: PALE });
  // il fianco del tempio: le colonne doriche, il capitello, la trabeazione e i merli
  const n = m.colonne_doriche, first = -Z + 5, step = (F - 10 - first) / (n - 1);
  for (let k = 0; k < n; k++) {
    const x = -X + r + 0.25, z = first + k * step, top = S + m.colonna_alta_m;
    drum(p, { x, z, n: fine ? 8 : 4, r0: r * 1.05, r1: r * 0.82, y0: S, y1: top - 1, color: LIGHT, low: shade(LIGHT, 0.82), top: null });
    if (fine) drum(p, { x, z, n: 8, r0: r * 0.82, r1: r * 1.2, y0: top - 1, y1: top - 0.4, color: LIGHT, top: null });
    box(p, [x - r - 0.25, x + r + 0.25], [top - 0.4, top + 0.3], [z - r - 0.2, z + r + 0.2], LIGHT);
  }
  box(p, [-X, -inner], [S + m.colonna_alta_m + 0.3, 12.4], [-Z, F - 6], PALE, { top: OLD });
  const merlons = fine ? 22 : 7, gap = (F - 6 + Z) / merlons;
  for (let k = 0; k < merlons; k++) {
    const z = -Z + (k + 0.5) * gap, w = gap * 0.34;
    const top = fine ? [[-w, 12.4], [-w, 13.6], [-w * 0.6, 14.2], [0, 14.4], [w * 0.6, 14.2], [w, 13.6], [w, 12.4]] : [[-w, 12.4], [-w, 14.4], [w, 14.4], [w, 12.4]];
    p.within(([u, y, d]) => [d, y, u], () => slab(p, { outline: top.map(([u, y]) => [z + u, y]), z: [-X + 0.1, -X + 0.7], color: LIGHT }));
  }
  // le finestre sull'altro fianco
  for (let k = 0; fine && k < 7; k++) {
    const z = -Z + 6 + k * 10, f = line([X, z + 2], [X, z - 2]);
    arched(p, f, 2, 1, 6.4, 8.6, { color: DARK });
  }
  // la facciata
  box(p, [-13, 13], [S, 16], [F - 3, F], WHITE, { low: shade(WHITE, 0.82), top: LIGHT });
  box(p, [-13.4, 13.4], [16, 17.4], [F - 3, F + 1.2], LIGHT);
  box(p, [-8.6, 8.6], [17.4, 26.6], [F - 3, F - 0.2], WHITE, { top: null });
  box(p, [-9, 9], [26.6, 27.6], [F - 3, F + 0.8], LIGHT);
  p.tri([-6.4, 27.6, F + 0.6], [6.4, 27.6, F + 0.6], [0, 30.4, F + 0.6], LIGHT);
  p.tri([-6.4, 27.6, F - 1.4], [6.4, 27.6, F - 1.4], [0, 30.4, F - 1.4], WHITE);
  for (const s of [-1, 1]) {
    p.quad([s * 6.4, 27.6, F + 0.6], [0, 30.4, F + 0.6], [0, 30.4, F - 1.4], [s * 6.4, 27.6, F - 1.4], LIGHT);
    // il timpano spezzato e le volute
    p.tri([s * 7.6, 17.4, F + 1], [s * 2.4, 17.4, F + 1], [s * 2.4, 19.6, F + 1], LIGHT);
    p.tri([s * 8.6, 17.4, F - 0.4], [s * 12.6, 17.4, F - 0.4], [s * 8.6, 23, F - 0.4], WHITE);
    if (fine) drum(p, { x: s * 11.6, z: F - 0.4, n: 6, r0: 0.9, r1: 0.25, y0: 17.4, y1: 21.6, color: LIGHT });
  }
  const column = (x, y0, y1, z, size) => {
    drum(p, { x, z, n: fine ? 6 : 4, r0: size, r1: size * 0.85, y0, y1: y1 - 1, color: LIGHT, low: shade(LIGHT, 0.84), top: null });
    box(p, [x - size * 1.3, x + size * 1.3], [y1 - 1, y1], [z - size * 1.3, z + size * 1.3], LIGHT);
  };
  const low = [-11.4, -7.4, -3.5, 3.5, 7.4, 11.4], up = [-7.4, -3.4, 3.4, 7.4];
  for (let k = 0; k < m.colonne_facciata_basso; k++) column(low[k], S, 16, F + 1, 0.75);
  for (let k = 0; k < m.colonne_facciata_alto; k++) column(up[k], 17.4, 26.6, F + 0.35, 0.6);
  const front = line([-13, F], [13, F]);
  arched(p, front, 13, 2.2, S, 8.4, { color: DARK });
  for (const s of [-1, 1]) {
    arched(p, front, 13 + s * 9.4, 1.1, S, 5.6, { color: DARK });
    arched(p, front, 13 + s * 9.4, 1, 9.4, 11.6, { color: "#5d5245" });
  }
  arched(p, line([-8.6, F - 0.2], [8.6, F - 0.2]), 8.6, 1.8, 19, 23, { color: shade(WHITE, 0.55) });
  drum(p, { x: 0, z: F + 0.1, n: fine ? 6 : 4, r0: 0.7, r1: 0.2, y0: 19, y1: 23, color: LIGHT });
  // la croce di ferro in cima
  box(p, [-0.2, 0.2], [30.4, m.altezza_m], [F + 0.1, F + 0.4], DARK);
  box(p, [-0.9, 0.9], [31, 31.4], [F + 0.1, F + 0.4], DARK);
}, { turned: true, giro: 35 });
