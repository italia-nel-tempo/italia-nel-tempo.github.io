// orto-botanico-di-padova: il cerchio di mura con la balaustra e i quattro portali, dentro il quadrato diviso in quattro
// con le aiuole a disegni, le fontane e la serra a otto lati della palma di Goethe. Le regole di WORKS (works.js).
import { TAU, WATER, box, drum, jitter, line, plate, round, shade, tree, work } from "../parts.js";

export default work("orto-botanico-di-padova", {
  diametro_m: 84, lato_quadrato_m: 59.4, altezza_m: 12, serra_m: 6.8, portali: 4, quarti: 4,
}, (p, fine, m) => {
  const GRAVEL = "#d9ccad", LAWN = "#76974e", SOIL = "#8a6f52", HEDGE = "#3f6a37", PALE = "#8fae5c", WALL = "#d8c9ad", BRICK = "#b78563", WHITE = "#f1ecdf", IRON = "#3c3b38",
    GLASS = "#a8cfc8", LEAD = "#8f9ea0";
  const R = m.diametro_m / 2, H = m.lato_quadrato_m / 2, n = fine ? 64 : 24, path = 2.6;

  // --- il suolo: ghiaia nel cerchio
  plate(p, round(R - 0.4, R - 0.4, n), 0.2, GRAVEL);
  const flat = (pts, y, color) => plate(p, pts, y, color);
  const rect = (x0, x1, z0, z1, y, color) => flat([[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, color);

  // --- il muro circolare con la balaustra, aperto ai quattro portali
  const seg = fine ? 96 : 24, gap = 4.2 / R;
  for (let k = 0; k < seg; k++) {
    let a = k / seg * TAU, b = (k + 1) / seg * TAU;
    const near = Math.round((a + b) / 2 / (TAU / 4)) * TAU / 4;
    if (Math.abs((a + b) / 2 - near) < gap) continue;
    const at = (t, r) => [r * Math.sin(t), r * Math.cos(t)];
    const band = (r0, r1, y0, y1, color, low = shade(color, 0.82)) => {
      for (const r of [r0, r1]) {
        const [q, s] = [at(a, r), at(b, r)];
        p.quad([q[0], y0, q[1]], [s[0], y0, s[1]], [s[0], y1, s[1]], [q[0], y1, q[1]], [low, low, color, color]);
      }
      const [c, d, e, g] = [at(a, r1), at(b, r1), at(b, r0), at(a, r0)];
      p.quad([c[0], y1, c[1]], [d[0], y1, d[1]], [e[0], y1, e[1]], [g[0], y1, g[1]], shade(color, 1.06));
    };
    if (!fine) { band(R - 0.9, R, 0, 4.35, WALL, BRICK); continue; }
    band(R - 0.8, R, 0, 2.8, WALL, BRICK);
    band(R - 0.9, R, 3.9, 4.35, WHITE);
    {
      const t = (a + b) / 2;
      for (const d of [-0.35, 0.35]) { const [cx, cz] = at(t + d * TAU / seg, R - 0.4); drum(p, { x: cx, z: cz, n: 4, r0: 0.28, y0: 2.8, y1: 3.9, color: WHITE, top: null }); }
    }
  }
  // i portali: due pilastri col vaso e il cancello
  for (let k = 0; k < m.portali; k++) {
    const a = k * TAU / 4, [s, c] = [Math.sin(a), Math.cos(a)];
    for (const side of [-1, 1]) {
      const x = s * (R - 1.4) + c * side * 3.4, z = c * (R - 1.4) - s * side * 3.4;
      box(p, [x - 0.9, x + 0.9], [0, 6], [z - 0.9, z + 0.9], WHITE, { low: BRICK });
      if (fine) drum(p, { x, z, n: 8, r0: 0.35, r1: 0.9, y0: 6, y1: 7.2, color: WHITE, top: null });
      drum(p, { x, z, n: fine ? 8 : 4, r0: 0.9, r1: 0, y0: fine ? 7.2 : 6, y1: 8.4, color: "#d5cbb5" });
    }
    if (!fine) continue;
    const f = line([s * (R - 1.4) - c * 2.5, c * (R - 1.4) + s * 2.5], [s * (R - 1.4) + c * 2.5, c * (R - 1.4) - s * 2.5]);
    for (let u = 0.25; u < f.span; u += 0.55) p.quad(f(u - 0.07, 0), f(u + 0.07, 0), f(u + 0.07, 3.6), f(u - 0.07, 3.6), IRON);
    p.quad(f(0, 3.2), f(f.span, 3.2), f(f.span, 3.45), f(0, 3.45), IRON);
  }

  // --- i quattro quarti del quadrato, con le aiuole
  let q = 0;
  for (const sz of [1, -1]) for (const sx of [-1, 1]) {
    const x = [sx * path, sx * H].sort((a, b) => a - b), z = [sz * path, sz * H].sort((a, b) => a - b);
    const cx = (x[0] + x[1]) / 2, cz = (z[0] + z[1]) / 2, h = (x[1] - x[0]) / 2;
    const at = (u, v) => [cx + u * h, cz + v * h];
    const shape = (pts, y, color) => flat(pts.map(([u, v]) => at(u, v)), y, color);
    rect(x[0], x[1], z[0], z[1], 0.5, SOIL);
    const polygon = (r, k, turn) => Array.from({ length: k }, (_, i) => [r * Math.sin(turn + i * TAU / k), r * Math.cos(turn + i * TAU / k)]);
    if (q === 0) {                                            // cerchi concentrici
      shape(polygon(0.9, fine ? 24 : 8, 0), 0.65, HEDGE); shape(polygon(0.7, fine ? 24 : 8, 0), 0.72, PALE); shape(polygon(0.44, fine ? 16 : 6, 0), 0.8, HEDGE);
      shape(polygon(0.2, 8, 0), 0.88, SOIL);
    } else if (q === 1) {                                     // stella a otto punte
      shape(polygon(0.92, 4, Math.PI / 4), 0.65, HEDGE); shape(polygon(0.92, 4, 0), 0.7, HEDGE); shape(polygon(0.6, 8, Math.PI / 8), 0.76, PALE);
      shape(polygon(0.3, 4, 0), 0.84, HEDGE);
    } else if (q === 2) {                                     // rombi
      shape(polygon(0.96, 4, 0), 0.65, PALE); shape(polygon(0.68, 4, 0), 0.72, HEDGE); shape(polygon(0.4, 4, 0), 0.8, SOIL);
      for (const [u, v] of [[-0.62, -0.62], [0.62, -0.62], [-0.62, 0.62], [0.62, 0.62]]) shape(polygon(0.24, 4, Math.PI / 4).map(([a, b]) => [a + u, b + v]), 0.8, HEDGE);
    } else {                                                  // scacchiera di aiuole
      const k = fine ? 5 : 3;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) {
        const [u, v, d] = [-0.9 + (i + 0.5) * 1.8 / k, -0.9 + (j + 0.5) * 1.8 / k, 0.7 / k];
        shape([[u - d, v + d], [u + d, v + d], [u + d, v - d], [u - d, v - d]], 0.7, (i + j) % 2 ? HEDGE : PALE);
      }
    }
    // la cancellata del quarto
    const corners = [[x[0], z[1]], [x[1], z[1]], [x[1], z[0]], [x[0], z[0]]];
    corners.forEach((a, k) => {
      const f = line(a, corners[(k + 1) % 4]);
      p.quad(f(0, 1.15), f(f.span, 1.15), f(f.span, 1.4), f(0, 1.4), IRON);
      if (fine) for (let u = 0; u <= f.span; u += f.span / 14) p.quad(f(u - 0.08, 0.2), f(u + 0.08, 0.2), f(u + 0.08, 1.6), f(u - 0.08, 1.6), IRON);
    });
    q++;
  }

  // --- le aiuole curve fra il quadrato e il muro: due per lato
  const inner = R - 10, outer = R - 3.5;
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
    const mid = k * TAU / 4, k0 = fine ? 8 : 2;
    const at = (t, r) => { const a = mid + s * t; return [r * Math.sin(a), r * Math.cos(a)]; };
    // il bordo interno è il lato del quadrato, col suo vialetto
    const t0 = 0.07, t1 = 0.68;
    for (let i = 0; i < k0; i++) {
      const a = t0 + (t1 - t0) * i / k0, b = t0 + (t1 - t0) * (i + 1) / k0;
      const ra = Math.min(outer - 0.5, Math.max(inner, (H + 2.4) / Math.cos(a))), rb = Math.min(outer - 0.5, Math.max(inner, (H + 2.4) / Math.cos(b)));
      const [c, d, e, g] = [at(a, ra), at(b, rb), at(b, outer), at(a, outer)];
      p.quad([c[0], 0.55, c[1]], [d[0], 0.55, d[1]], [e[0], 0.55, e[1]], [g[0], 0.55, g[1]], shade(LAWN, 0.9 + 0.2 * jitter(k * 7 + i + s)));
    }
  }

  // --- le fontane: al centro la vasca grande, sui viali le vasche a otto lati
  const basin = (x, z, r, jet) => {
    const k = fine ? 8 : 4;
    drum(p, { x, z, n: k, r0: r, y0: 0.2, y1: 1.1, turn: Math.PI / k, color: WHITE, top: WHITE });
    plate(p, Array.from({ length: k }, (_, i) => [x + r * 0.76 * Math.sin(i * TAU / k), z + r * 0.76 * Math.cos(i * TAU / k)]), 1.15, WATER);
    if (jet) drum(p, { x, z, n: fine ? 6 : 3, r0: 0.45, r1: 0.1, y0: 1.1, y1: jet, color: WHITE });
  };
  basin(0, 0, 4.6, 3.2);
  for (let k = 0; k < 4; k++) basin(21 * Math.sin(k * TAU / 4), 21 * Math.cos(k * TAU / 4), 2.4, fine ? 2.2 : 0);

  // --- gli alberi, nelle aiuole curve
  for (const [a, r, h] of [[0.55, 36, 10], [1.05, 35, 8], [2.2, 36, 11], [2.75, 34, 8.5], [3.6, 36, 9.5], [4.1, 35, 11], [5.75, 36, 8]].slice(0, fine ? 7 : 4)) {
    const [x, z] = [r * Math.sin(a), r * Math.cos(a)];
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.4, y0: 0.2, y1: h * 0.4, color: "#6b4f35", top: null });
    drum(p, { x, z, n: fine ? 8 : 4, r0: h * 0.18, r1: h * 0.34, y0: h * 0.3, y1: h * 0.62, color: "#4c7a3c", top: null });
    tree(p, [x, h * 0.62, z], h * 0.38, h * 0.34, "#5a8a45", fine ? 8 : 4);
  }

  // --- la serra della palma, presso il portale di nord (a sinistra di chi entra)
  const gx = -34, gz = -21, r = m.serra_m / 2 * 1.15, turn = Math.PI / 8;
  drum(p, { x: gx, z: gz, n: 8, r0: r + 0.4, y0: 0.2, y1: 1.2, turn, color: WALL });
  drum(p, { x: gx, z: gz, n: 8, r0: r, y0: 1.2, y1: 8.4, turn, color: GLASS, low: shade(GLASS, 0.75), top: null });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = turn + (k - 0.5) * TAU / 8, [x, z] = [gx + r * Math.sin(a), gz + r * Math.cos(a)];
    box(p, [x - 0.15, x + 0.15], [1.2, 8.4], [z - 0.15, z + 0.15], WHITE);
  }
  drum(p, { x: gx, z: gz, n: 8, r0: r + 0.35, y0: 8.4, y1: 8.8, turn, color: WHITE });
  drum(p, { x: gx, z: gz, n: 8, r0: r + 0.3, r1: 0.25, y0: 8.8, y1: 11.3, turn, color: LEAD });
  drum(p, { x: gx, z: gz, n: 4, r0: 0.25, r1: 0, y0: 11.2, y1: m.altezza_m, color: IRON });
}, { turned: true });
