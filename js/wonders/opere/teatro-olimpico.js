// teatro-olimpico: in spaccato, senza tetto: la gradinata a semiellisse col colonnato e le statue, e di fronte la scena
// di marmo chiaro con l'arco centrale, le due porte e le vie in prospettiva. Le regole di WORKS (works.js).
import { arc, band, box, columns, disc, drum, faces, line, pane, plate, shade, slab, work } from "../parts.js";

export default work("teatro-olimpico", {
  lunghezza_m: 38.4, larghezza_m: 23, altezza_m: 14.5, archi_scena: 3,
}, (p, fine, m) => {
  const BRICK = "#b27a5c", STUCCO = "#e6e1d3", WHITE = "#f4f1e8", SHADOW = "#b9b2a2", STONE = "#cbb795", WOOD = "#8d6a46", DARK = "#4a4036", SKY = "#7fb2de";
  const W = m.larghezza_m / 2, L = m.lunghezza_m / 2, H = m.altezza_m;
  const zs = -5.5, z0 = 3;                                 // filo della scena e centro delle ellissi
  const figure = (x, y, z, h = 1.5) => {
    drum(p, { x, z, n: fine ? 5 : 3, r0: h * 0.2, r1: h * 0.14, y0: y, y1: y + h * 0.72, color: WHITE, top: null });
    drum(p, { x, z, n: fine ? 5 : 3, r0: h * 0.17, r1: 0, y0: y + h * 0.72, y1: y + h, color: WHITE });
  };

  // --- il pavimento e i muri dell'edificio, tagliati bassi
  box(p, [-W, W], [0, 0.4], [-L, L], "#a89a80");
  for (const s of [-1, 1]) {
    const x = [s * W, s * (W - 0.7)].sort((a, b) => a - b);
    box(p, x, [0.4, 4], [zs, L - 2.5], BRICK, { low: shade(BRICK, 0.74), top: STUCCO });
    box(p, x, [0.4, 9], [-L, zs], BRICK, { low: shade(BRICK, 0.74), top: STUCCO });
  }
  box(p, [-W, W], [0.4, 9], [-L, -L + 0.7], BRICK, { low: shade(BRICK, 0.74), top: STUCCO });

  // --- la gradinata a semiellisse: gradoni bassi e larghi, chiari e scuri
  const n = fine ? 28 : 8, steps = fine ? 10 : 3;
  const oval = (a, b, t) => [a * Math.cos(Math.PI * t), z0 + b * Math.sin(Math.PI * t)];
  const inner = [5.4, 5.6], outer = [W - 1.5, L - z0 - 1.4];
  const rim = k => [0, 1].map(i => inner[i] + (outer[i] - inner[i]) * k / steps), rise = k => 0.7 + 2.9 * k / steps;
  for (let k = 0; k < steps; k++) {
    const [a, b] = [rim(k), rim(k + 1)], y = rise(k + 1), tone = shade(STONE, k % 2 ? 0.8 : 1.08);
    for (let i = 0; i < n; i++) {
      const [q, t] = [i / n, (i + 1) / n], [c, d, e, g] = [oval(...a, q), oval(...a, t), oval(...b, t), oval(...b, q)];
      p.quad([c[0], y, c[1]], [d[0], y, d[1]], [e[0], y, e[1]], [g[0], y, g[1]], tone);
      p.quad([c[0], rise(k), c[1]], [d[0], rise(k), d[1]], [d[0], y, d[1]], [c[0], y, c[1]], shade(STONE, 0.6));
    }
  }
  // l'orchestra
  plate(p, Array.from({ length: n + 1 }, (_, i) => oval(...inner, i / n)), 0.6, "#9d8463");

  // --- il colonnato in cima alla gradinata, la trabeazione, la balaustra e le statue
  const ring = [outer[0] + 0.6, outer[1] + 0.6], cols = fine ? 24 : 12, y1 = rise(steps), y2 = y1 + 4.3;
  for (let i = 0; i <= cols; i++) {
    const [x, z] = oval(...ring, i / cols);
    drum(p, { x, z, n: fine ? 6 : 3, r0: 0.34, r1: 0.29, y0: y1, y1: y2, color: WHITE, low: SHADOW, top: null });
    if (fine || i % 2 === 0) figure(x, y2 + 0.9, z, 1.6);
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    const f = line(oval(...ring, a), oval(...ring, b));
    for (const w of [0.42, -0.42]) p.quad(f(0, y2, w), f(f.span, y2, w), f(f.span, y2 + 0.9, w), f(0, y2 + 0.9, w), w > 0 ? SHADOW : STUCCO);
    p.quad(f(0, y2 + 0.9, 0.42), f(f.span, y2 + 0.9, 0.42), f(f.span, y2 + 0.9, -0.42), f(0, y2 + 0.9, -0.42), WHITE);
    // il muro basso di fondo con le nicchie, sui tratti vicini alla scena
    p.quad(f(0, 0.4, 0), f(f.span, 0.4, 0), f(f.span, y1, 0), f(0, y1, 0), shade(STUCCO, 0.9));
  }

  // --- il palco di legno e le due ali ai lati
  box(p, [-W + 0.7, W - 0.7], [0.4, 1.6], [zs, z0 - 0.2], WOOD, { low: shade(WOOD, 0.6), top: "#a47d55" });
  for (const s of [-1, 1]) {
    const x = s * (W - 0.9), f = s > 0 ? line([x, zs], [x, 0.4]) : line([x, 0.4], [x, zs]);
    box(p, [Math.min(x, s * (W - 0.2)), Math.max(x, s * (W - 0.2))], [1.6, 10.6], [zs, 0.4], STUCCO, { low: SHADOW });
    pane(p, f, f.span / 2, 1.1, 1.6, 5, DARK, 0.06);
    if (fine) for (const y of [6.6, 9]) pane(p, f, f.span / 2, 0.8, y, y + 1.4, SHADOW, 0.06);
  }

  // --- la scena: il muro coi tre fornici, i due ordini di colonne, l'attico e le statue
  const seg = fine ? 10 : 4, HW = W - 0.7, floor = 1.6, arch = 2.4, spring = 6.8, side = 1.05, sx = 6.2;
  const outline = [[-HW, floor], [-sx - side, floor], [-sx - side, 5.6], [-sx + side, 5.6], [-sx + side, floor],
    [-arch, floor], ...arc(-arch, arch, spring, arch, seg), [arch, floor],
    [sx - side, floor], [sx - side, 5.6], [sx + side, 5.6], [sx + side, floor], [HW, floor], [HW, 12.8], [-HW, 12.8]];
  slab(p, { outline, z: [zs - 0.8, zs], color: y => shade(STUCCO, 0.86 + 0.14 * Math.min(1, y / 8)), reveal: SHADOW, cut: (a, b) => a[1] > floor || b[1] > floor });
  const f = line([-HW, zs], [HW, zs]), u = x => x + HW;
  for (const [y0, y1] of [[6.2, 7], [10.4, 11.1], [12.5, 13]]) {
    for (const [a, b] of y0 < 9 ? [[-HW, -arch - 0.3], [arch + 0.3, HW]] : [[-HW, HW]]) {
      box(p, [a, b], [y0, y1], [zs - 0.4, zs + 0.55], WHITE, { low: SHADOW });
    }
  }
  for (const s of [-1, 1]) for (const x of [2.9, 4.6, 7.8, 9.9]) {
    columns(p, f, { u0: u(s * x), n: 1, y0: floor, y1: 6.2, r: 0.3, w: 0.35, sides: fine ? 6 : 3, color: WHITE });
    columns(p, f, { u0: u(s * x), n: 1, y0: 7, y1: 10.4, r: 0.25, w: 0.35, sides: fine ? 6 : 3, color: WHITE });
    if (fine) figure(s * x, 11.1, zs + 0.3, 1.3);
  }
  for (const s of [-1, 1]) {
    if (fine) for (const [x, y] of [[3.75, 3.2], [8.85, 3.2], [3.75, 7.6], [6.2, 7.6], [8.85, 7.6]]) {
      pane(p, f, u(s * x), 0.55, y, y + 2.1, SHADOW, 0.08);
      figure(s * x, y, zs + 0.25, 1.8);
    }
  }
  // l'iscrizione sopra l'arco e le statue in cima
  pane(p, f, u(0), 2, 9.5, 10.2, DARK, 0.1);
  for (const x of fine ? [-10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10] : [-8, 0, 8]) figure(x, H - 1.5, zs - 0.2);
  if (fine) for (let x = -9.4; x < 10; x += 2.5) pane(p, f, u(x), 0.8, 11.5, 12.3, SHADOW, 0.08);

  // --- le vie in prospettiva: il piano che sale, le case che si stringono e il cielo in fondo
  for (const [cx, half, high, end] of [[0, arch, 8.4, -L + 1.4], [-sx, side, 5.4, -L + 6], [sx, side, 5.4, -L + 6]]) {
    const k = fine ? 5 : 2, z = t => zs - 0.8 + (end - zs + 0.8) * t, near = t => half * (1 - 0.72 * t);
    const lean = cx * 0.25;                                    // le vie laterali si allargano a ventaglio
    const at = (t, s) => cx + lean * t + s * near(t), y = t => floor + 1.9 * t, top = t => high - (high - floor - 3) * t;
    for (let i = 0; i < k; i++) {
      const [a, b] = [i / k, (i + 1) / k], tone = i % 2 ? 0.9 : 1;
      p.quad([at(a, -1), y(a), z(a)], [at(a, 1), y(a), z(a)], [at(b, 1), y(b), z(b)], [at(b, -1), y(b), z(b)], shade("#a99c86", tone));
      for (const s of [-1, 1]) {
        const c = shade(s < 0 ? "#d7cbb0" : "#c3b59a", tone);
        p.quad([at(a, s), y(a), z(a)], [at(b, s), y(b), z(b)], [at(b, s), top(b), z(b)], [at(a, s), top(a), z(a)], c);
        if (fine) {
          const t = (a + b) / 2, h = (top(t) - y(t)) * 0.3, x = at(t, s * 0.98);
          p.quad([x, y(t) + h * 0.4, z(a + 0.06)], [x, y(t) + h * 0.4, z(b - 0.06)], [x, y(t) + h * 1.5, z(b - 0.06)], [x, y(t) + h * 1.5, z(a + 0.06)], DARK);
        }
      }
    }
    p.quad([at(1, -1.4), y(1), z(1)], [at(1, 1.4), y(1), z(1)], [at(1, 1.4), top(1) + 1, z(1)], [at(1, -1.4), top(1) + 1, z(1)], SKY);
  }
}, { turned: true });
