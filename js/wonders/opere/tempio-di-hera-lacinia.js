// tempio-di-hera-lacinia: la sola colonna dorica rimasta in piedi, color miele, sul suo basamento di blocchi, al ciglio della
// falesia sul mare. Le regole di WORKS (works.js). Fronte verso +z, col mare dietro. I pezzi comuni sono in parts.js.
import { box, column, crag, jitter, mix, moved, plate, shade, tree, work, TAU, WATER } from "../parts.js";

export default work("tempio-di-hera-lacinia", {
  larghezza_m: 17, profondita_m: 16, altezza_m: 13.2, colonna_m: 8.2, colonne: 1,
}, (p, fine, m) => {
  const STONE = "#cfa560", OLD = "#bd9a62", BLOCK = "#c6ac7c", ROCK = "#b39a70", GRASS = "#718a3c";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = 2.5, top = m.altezza_m, S = top - m.colonna_m, C = -1.5;

  // la falesia col prato in cima, e il mare ai piedi, dietro
  p.land(() => {
    const n = fine ? 24 : 12;
    plate(p, [[-X, -3], [X, -3], [X, -Z], [-X, -Z]], 0, WATER);
    const ring = (rx, z0, z1, seed, dent) => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k % n) / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** 0.5, in_ = k % (n / 4) ? 1 - jitter((k % n) * 7 + seed) * dent : 1;
      return [rx * in_ * swell(Math.sin(a)), (z0 + z1) / 2 + (z1 - z0) / 2 * in_ * swell(Math.cos(a))];
    });
    const rows = crag(p, {
      rows: [{ y: 0, pts: ring(X, -6.5, Z, 1, 0) }, { y: 1.3, pts: ring(X - 0.6, -5.6, Z - 0.6, 7, 0.1) }, { y: G, pts: ring(X - 1, -5.4, Z - 1, 13, 0.08) }],
      color: (y, k) => mix(ROCK, "#8f7a57", jitter(k * 5)),
    });
    const edge = rows.at(-1);
    for (let k = 0; k < n; k++) p.tri([0, G, 1], edge[k], edge[k + 1], mix(GRASS, "#93a24c", jitter(k)));
    for (let k = 0; k < (fine ? 16 : 10); k++) tree(p, [(k % 2 ? 1 : -1) * (5 + jitter(k) * 2), G - 0.1, -4 + jitter(k * 3) * 10], 0.5 + jitter(k * 7) * 0.5, 0.7, "#5c7234", fine ? 6 : 3);
  });

  // lo stilobate a lastre e il basamento di blocchi a gradoni
  box(p, [-5, 5], [G, G + 0.5], [C - 3, C + 4.2], shade(BLOCK, 0.95), { top: BLOCK });
  box(p, [-4.2, 4.2], [G + 0.5, G + 1], [C - 2.6, C + 2.8], BLOCK, { top: shade(BLOCK, 1.08) });
  for (const [k, half] of [2.3, 2, 1.7].entries()) {
    const y0 = G + 1 + k * (S - G - 1) / 3, y1 = G + 1 + (k + 1) * (S - G - 1) / 3;
    box(p, [-half, half], [y0, y1], [C - half, C + half], shade(OLD, 0.94 + k * 0.06), { low: shade(OLD, 0.72), top: shade(BLOCK, 1.08) });
  }

  // la colonna: fusto scanalato e rastremato, rocchi, capitello e abaco
  column(p, 0, C, { y0: S, y1: top, r0: 1.05, r1: 0.8, n: fine ? 20 : 8, flute: 0.8, cap: [1.3, 0.55, 0.45], color: STONE });
  if (fine) for (let k = 1; k < 7; k++) {
    const y = S + k * (m.colonna_m - 1) / 7, r = 1.05 - 0.25 * k / 7 + 0.02;
    p.within(moved(0, 0, C), () => { for (let i = 0; i < 20; i++) {
      const a = (i + 0.5) / 20 * TAU, b = (i + 1.5) / 20 * TAU;
      p.quad([r * Math.sin(a), y, r * Math.cos(a)], [r * Math.sin(b), y, r * Math.cos(b)], [r * Math.sin(b), y + 0.07, r * Math.cos(b)], [r * Math.sin(a), y + 0.07, r * Math.cos(a)], shade(OLD, 0.75));
    } });
  }
  // blocchi caduti sul prato
  for (const [x, z, w, d] of [[-5.6, 3, 1.6, 1], [5.2, 4.2, 1.2, 1.4], [3, 5.6, 2, 0.9], [-3.4, 5.2, 1.1, 1.1], [6, -0.5, 1, 1.5]]) {
    box(p, [x - w / 2, x + w / 2], [G - 0.1, G + 0.6], [z - d / 2, z + d / 2], BLOCK, { low: shade(BLOCK, 0.75), top: shade(BLOCK, 1.1) });
  }
}, { turned: true });
