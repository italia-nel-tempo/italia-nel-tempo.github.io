// selinunte: il tempio E sulla sua alta gradinata, le lunghe file di colonne doriche color ruggine con la trabeazione a tratti e in giro i rocchi dei templi caduti. Fianco lungo verso +z, ingresso a est (+x).
import { box, column, drum, jitter, line, mix, moved, pane, plate, shade, tree, work, TAU } from "../parts.js";

const STONE = "#b9834f", LIGHT = "#cd9d66", DRUM = "#b09a7a", SAND = "#c2a676", GRASS = "#78803f";

export default work("selinunte", { larghezza_m: 96, profondita_m: 58, altezza_m: 17, tempio_lunghezza_m: 67.82, tempio_larghezza_m: 25.33, colonne: 38, altezza_colonne_m: 10.19 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, L = m.tempio_lunghezza_m / 2, W = m.tempio_larghezza_m / 2;
  const S = 3.2, T = S + m.altezza_colonne_m, x0 = 0, z0 = -5;
  p.land(() => {
    const n = fine ? 20 : 12;
    plate(p, Array.from({ length: n }, (_, i) => [X * Math.sin(i / n * TAU), Z * Math.cos(i / n * TAU)]), 0.25, SAND);
    p.quad([-X * 0.7, 0, Z * 0.7], [X * 0.7, 0, Z * 0.7], [X * 0.7, 0, -Z * 0.7], [-X * 0.7, 0, -Z * 0.7], SAND);
    // macchie d'erba e lentischi
    for (let k = 0; k < (fine ? 26 : 5); k++) {
      const a = jitter(k * 3 + 1) * TAU, x = Math.sin(a) * (X - 7), z = Math.cos(a) * (Z - 7) * (k % 3 ? 1 : 0.9);
      if (Math.abs(x - x0) < L + 5 && Math.abs(z - z0) < W + 4) continue;
      tree(p, [x, 0.25, z], 2.5 + jitter(k) * 2.5, 3 + jitter(k * 5) * 2, mix(GRASS, "#4d6234", jitter(k * 7)), fine ? 6 : 4);
    }
    // i rocchi crollati: tamburi rovesciati e blocchi, soprattutto davanti e a fianco
    for (let k = 0; k < (fine ? 70 : 9); k++) {
      const front = k % 4 !== 0, u = jitter(k * 11), v = jitter(k * 13 + 2);
      const x = front ? -X + 10 + u * (2 * X - 20) : (k % 8 ? 1 : -1) * (L + 4 + u * 6);
      const z = front ? z0 + W + 5 + v * (Z - z0 - W - 11) : -Z + 8 + v * (2 * Z - 16);
      const s = (fine ? 1 : 1.05) * (0.9 + jitter(k * 5) * 0.9), tone = shade(DRUM, 0.85 + jitter(k * 7) * 0.3);
      if (k % 3) drum(p, { x, z, n: fine ? 8 : 4, r0: s, y0: 0, y1: 0.8 + jitter(k) * 1.8, turn: k, color: tone, top: shade(tone, 1.08) });
      else box(p, [x - s * 1.4, x + s * 1.4], [0, s], [z - s * 0.6, z + s * 0.6], tone);
    }
    // una colonna rimasta in piedi da sola
    column(p, -8, Z - 9, { y0: 0, y1: 7.5, r0: 1.2, r1: 1, n: fine ? 8 : 4, flute: 0.85, color: DRUM });
  });
  p.within(moved(x0, 0, z0), () => {
    // la gradinata
    for (let k = fine ? 0 : 3; k < 4; k++) {
      const e = (3 - k) * 0.85;
      box(p, [-L - e, L + e], [k * S / 4, (k + 1) * S / 4], [-W - e, W + e], shade(DRUM, 0.86 + 0.04 * k), { top: shade(DRUM, 1.06) });
    }
    if (!fine) box(p, [-L - 2.55, L + 2.55], [0, S * 0.6], [-W - 2.55, W + 2.55], shade(DRUM, 0.86), { top: shade(DRUM, 1.02) });
    const r = 1.12, cx = L - r - 0.2, cz = W - r - 0.2, dx = 2 * cx / 14, dz = 2 * cz / 5, spots = [];
    for (let i = 0; i < 15; i++) for (const s of [1, -1]) spots.push([-cx + i * dx, s * cz]);
    for (let j = 1; j < 5; j++) for (const s of [1, -1]) spots.push([s * cx, -cz + j * dz]);
    spots.slice(0, m.colonne).forEach(([x, z], k) => column(p, x, z, { y0: S, y1: T, r0: r, r1: r * 0.82, n: fine ? 10 : 4, flute: fine ? 0.82 : 1,
      cap: fine ? [1.45, 0.45, 0.45] : null, color: shade(STONE, 0.9 + jitter(k * 7) * 0.22) }));
    // architrave, fregio e cornice restano a tratti: [lato, da colonna, a colonna, strati]
    const blocks = (x1, x2, z1, z2, levels) => {
      const ys = [T, T + 1.5, T + 2.9, T + 3.6];
      for (let k = 0; k < levels; k++) box(p, [x1 - (k > 1 ? 0.3 : 0), x2 + (k > 1 ? 0.3 : 0)], [ys[k], ys[k + 1]], [z1 - (k > 1 ? 0.3 : 0), z2 + (k > 1 ? 0.3 : 0)], [STONE, LIGHT, shade(LIGHT, 1.05)][k]);
    };
    const row = (z, i, j, levels) => blocks(-cx + i * dx - 0.9, -cx + j * dx + 0.9, z - 1, z + 1, levels);
    row(cz, 0, 5, 1); row(cz, 0, 3, 2); row(cz, 9, 14, 2); row(cz, 11, 14, 3);
    row(-cz, 0, 14, 1); row(-cz, 0, 4, 2); row(-cz, 10, 14, 3);
    blocks(cx - 1, cx + 1, -cz - 0.9, cz + 0.9, 3); blocks(-cx - 1, -cx + 1, -cz - 0.9, cz + 0.9, 2);
    // i triglifi sul fregio davanti e sulla testata dell'ingresso
    if (fine) {
      for (const [a, b] of [[0, 3], [9, 14]]) {
        const f = line([-cx + a * dx, cz + 1], [-cx + b * dx, cz + 1]);
        for (let k = 0; k <= 2 * (b - a); k++) pane(p, f, f.span * k / (2 * (b - a)), 0.5, T + 1.65, T + 2.75, shade(STONE, 0.68), 0.06);
      }
      const e = line([cx + 1, cz], [cx + 1, -cz]);
      for (let k = 0; k <= 10; k++) pane(p, e, e.span * k / 10, 0.5, T + 1.65, T + 2.75, shade(STONE, 0.68), 0.06);
    }
    // i muri bassi della cella e le quattro colonne alle sue testate, mozze
    for (const s of [-1, 1]) box(p, [-L * 0.62, L * 0.62], [S, S + 3.2], [s * W * 0.42 - 0.7, s * W * 0.42 + 0.7], shade(STONE, 0.86));
    for (const x of [-L * 0.62, -L * 0.3, L * 0.5]) box(p, [x - 0.7, x + 0.7], [S, S + 2.4], [-W * 0.42, W * 0.42], shade(STONE, 0.8));
  });
}, { turned: true });
