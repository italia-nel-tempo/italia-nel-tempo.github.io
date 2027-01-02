// segesta: il tempio dorico dorato di 6 × 14 colonne lisce coi due frontoni, senza cella né tetto, sul suo poggio; dietro, più in alto, la cavea del teatro. Frontone del tempio verso +z.
import { box, column, frame, jitter, line, mix, moved, pane, pediment, shade, tree, work, TAU } from "../parts.js";

const STONE = "#d6a862", LIGHT = "#e4bd7c", GRASS = "#75853f", DRY = "#a89660", ROCK = "#b9ab8b", SEAT = "#d8d0bc", RISER = "#9d947f";

export default work("segesta", { larghezza_m: 82, profondita_m: 112, altezza_m: 26.1, tempio_larghezza_m: 24, tempio_lunghezza_m: 56, colonne: 36, altezza_colonne_m: 10, teatro_m: 36 }, (p, fine, m) => {
  const W = m.tempio_larghezza_m, L = m.tempio_lunghezza_m, H = 8, S = H + 1.5, T = S + m.altezza_colonne_m;
  // un'ellisse di n punti: il poggio e il colle del teatro, a fasce di terra ed erba
  const hill = (cx, cz, rows, n, seed) => {
    const rings = rows.map(([rx, rz, y]) => Array.from({ length: n }, (_, i) => [cx + rx * Math.sin(i / n * TAU), y, cz + rz * Math.cos(i / n * TAU)]));
    for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < n; i++) {
      const k = (i + 1) % n, tone = mix(mix(GRASS, DRY, jitter(seed + i * 5 + j * 11)), ROCK, jitter(seed + i + j * 3) < 0.15 ? 0.7 : 0);
      p.quad(rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i], [shade(tone, 0.8), shade(tone, 0.8), tone, tone]);
    }
    const top = rings.at(-1);
    for (let i = 0; i < n; i++) p.tri([cx, rows.at(-1)[2], cz], top[i], top[(i + 1) % n], mix(GRASS, DRY, 0.5 + jitter(seed + i) * 0.4));
  };
  // il tempio davanti a sinistra, il teatro dietro a destra
  const tx = -14, tz = 14;
  p.land(() => {
    const n = fine ? 24 : 12;
    hill(tx, tz, [[27, 42, 0], [23, 38, 4], [17, 32.5, H]], n, 3);
    hill(15, -28, fine ? [[26, 28, 0], [24.5, 26, 5], [22, 23, 10], [19, 20, 14], [18, 19, 15]] : [[26, 28, 0], [22, 23, 10], [18, 19, 15]], n, 29);
    for (let k = 0; k < (fine ? 22 : 5); k++) {
      const a = (k + 0.5) / (fine ? 22 : 5) * TAU, x = tx + 21 * Math.sin(a), z = tz + 36 * Math.cos(a);
      tree(p, [x, 2.5, z], 3.5 + jitter(k) * 3, 2 + jitter(k * 3), shade("#55703a", 0.85 + jitter(k * 7) * 0.3), 5);
    }
    // il sentiero di terra attorno al tempio
    p.quad([tx - 14.5, H + 0.05, tz + 30.5], [tx + 14.5, H + 0.05, tz + 30.5], [tx + 14.5, H + 0.05, tz - 30.5], [tx - 14.5, H + 0.05, tz - 30.5], "#c3ae82");
  });
  p.within(moved(tx, 0, tz), () => {
    const X = W / 2, Z = L / 2;
    for (let k = fine ? 0 : 2; k < 3; k++) {
      const e = (2 - k) * 0.7;
      box(p, [-X - e, X + e], [k ? H + k * 0.5 : H, H + (k + 1) * 0.5], [-Z - e, Z + e], shade(STONE, 0.86 + 0.04 * k), { top: shade(STONE, 1.05) });
    }
    const r = 1, cx = X - r - 0.4, cz = Z - r - 0.4, spots = [];
    for (let i = 0; i < 6; i++) for (const s of [1, -1]) spots.push([-cx + 2 * cx * i / 5, s * cz]);
    for (let i = 1; i < 13; i++) for (const s of [1, -1]) spots.push([s * cx, -cz + 2 * cz * i / 13]);
    spots.slice(0, m.colonne).forEach(([x, z], k) => column(p, x, z, { y0: S, y1: T, r0: r * 1.05, r1: r * 0.82, n: fine ? 8 : 4, flute: fine ? 0.9 : 1,
      cap: fine ? [1.35, 0.4, 0.4] : null, color: shade(STONE, 0.93 + jitter(k * 7) * 0.16) }));
    // architrave, fregio coi triglifi, cornice
    const ox = X - 0.35, oz = Z - 0.35;
    frame(p, [-ox, ox], [-oz, oz], [T, T + 1.4], 2, STONE);
    frame(p, [-ox, ox], [-oz, oz], [T + 1.4, T + 2.7], 2, LIGHT);
    frame(p, [-ox - 0.35, ox + 0.35], [-oz - 0.35, oz + 0.35], [T + 2.7, T + 3.2], 2.35, shade(LIGHT, 1.05), { low: shade(STONE, 0.65) });
    const fronts = [line([-ox, oz], [ox, oz]), line([ox, -oz], [-ox, -oz])];
    if (fine) for (const [f, n] of [[fronts[0], 11], [fronts[1], 11], [line([ox, oz], [ox, -oz]), 27], [line([-ox, -oz], [-ox, oz]), 27]]) {
      for (let k = 0; k < n; k++) pane(p, f, 1.4 + (f.span - 2.8) * k / (n - 1), 0.35, T + 1.5, T + 2.6, shade(STONE, 0.66), 0.06);
    }
    for (const f of fronts) pediment(p, f, -0.35, f.span + 0.35, T + 3.2, m.altezza_m - T - 3.2, { color: LIGHT, edge: 0.8, out: 0.4, back: 1.6 });
  });
  // il teatro: gradoni a semicerchio aperti verso +z, l'orchestra e il muro di sostegno
  p.within(moved(15, 15, -28), () => {
    const R = m.teatro_m / 2, r0 = R * 0.34, seg = fine ? 18 : 9, rows = fine ? 7 : 3, rise = 5.6 / rows;
    const pt = (r, t, y) => [r * Math.sin(t), y, -r * Math.cos(t) + 4];
    for (let k = 0; k < seg; k++) {
      const [a, b] = [k, k + 1].map(v => -Math.PI / 2 - 0.15 + (Math.PI + 0.3) * v / seg);
      p.tri(pt(0, 0, 0.1), pt(r0, a, 0.1), pt(r0, b, 0.1), "#c3ae82");
      for (let i = 0; i < rows; i++) {
        const ra = r0 + (R - r0) * i / rows, rb = r0 + (R - r0) * (i + 1) / rows, y = (i + 1) * rise;
        p.quad(pt(ra, a, y - rise), pt(ra, b, y - rise), pt(ra, b, y), pt(ra, a, y), RISER);
        p.quad(pt(ra, a, y), pt(ra, b, y), pt(rb, b, y), pt(rb, a, y), shade(SEAT, 0.93 + jitter(k * 13 + i) * 0.14));
      }
      p.quad(pt(R, a, -1), pt(R, b, -1), pt(R, b, 5.6), pt(R, a, 5.6), shade(ROCK, 0.85));
    }
    for (const t of [-Math.PI / 2 - 0.15, Math.PI / 2 + 0.15]) p.quad(pt(r0, t, 0), pt(R, t, 0), pt(R, t, 5.6), pt(r0, t, 0.4), ROCK);
  });
}, { turned: true });
