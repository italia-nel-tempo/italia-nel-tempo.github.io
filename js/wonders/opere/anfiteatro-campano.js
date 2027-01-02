// Anfiteatro campano: la grande ellisse in rovina, il tratto di arcate chiare con dietro l'alto rudere di mattoni e l'arena coi sotterranei aperti.
import { TAU, arcade, box, columns, jitter, line, openwork, pane, plate, prism, shade, wall, work } from "../parts.js";

const STONE = "#d8cbb0", WHITE = "#e6ddc8", BRICK = "#b07253", TUFF = "#b99a72", PAVE = "#c9bc9f", GRASS = "#7d9350", DARK = "#3b2d23";

export default work("anfiteatro-campano", { asse_maggiore_m: 170, asse_minore_m: 139, altezza_m: 23, arcate_fronte: 7, arcate_esterne: 2 }, (p, fine, m) => {
  const A = m.asse_maggiore_m / 2, B = m.asse_minore_m / 2, H = m.altezza_m;
  const at = (a, k, y) => [A * k * Math.sin(a), y, B * k * Math.cos(a)], flat = (a, k) => [A * k * Math.sin(a), B * k * Math.cos(a)];
  const ring = (n, k0, y0, k1, y1, color) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [i / n * TAU, (i + 1) / n * TAU];
      p.quad(at(a, k0, y0), at(b, k0, y0), at(b, k1, y1), at(a, k1, y1), typeof color === "function" ? color(i) : color);
    }
  };
  const n = fine ? 48 : 16;
  // lastricato attorno e i monconi dei pilastri dell'anello esterno
  ring(n, 1, 0, 1, 0.8, shade(PAVE, 0.75));
  ring(n, 1, 0.8, 0.8, 0.8, i => shade(PAVE, 0.93 + jitter(i) * 0.14));
  for (let i = 0; i < (fine ? 52 : 12); i++) {
    const a = (i + 0.5) / (fine ? 52 : 12) * TAU, [x, z] = flat(a, 0.95), e = fine ? 1.3 : 2;
    if (Math.abs(x + 47) < 20 && z > 0) continue;
    box(p, [x - e, x + e], [0.8, 1.8 + jitter(i * 7) * 2.6], [z - e, z + e], shade(STONE, 0.9 + jitter(i * 3) * 0.15));
  }
  // muro della cavea, rotto a tratti; davanti lo sostituisce il fronte chiaro
  const K = 0.8, front = 0.45, seg = fine ? 40 : 14, tall = i => 4.5 + jitter(i * 5 + 2) * 6;
  for (let i = 0; i < seg; i++) {
    const a = front + (TAU - 2 * front) * i / seg, b = front + (TAU - 2 * front) * (i + 1) / seg, h = tall(i);
    const f = line(flat(a, K), flat(b, K)), color = shade(i % 3 ? TUFF : BRICK, 0.92 + jitter(i) * 0.16), h2 = tall(i + 1);
    p.quad(f(0, 0.8), f(f.span, 0.8), f(f.span, h2), f(0, h), [shade(color, 0.65), shade(color, 0.65), color, color]);
    if (fine) pane(p, f, f.span / 2, f.span * 0.28, 0.8, Math.min(h, h2) * 0.62, DARK, 0.15);
    // cresta e gradinate crollate fino al podio, continue da un tratto all'altro
    p.quad(at(a, K, h), at(b, K, h2), at(b, K - 0.05, h2), at(a, K - 0.05, h), shade(color, 1.12));
    const steps = fine ? 4 : 1;
    for (let j = 0; j < steps; j++) {
      const k = q => K - 0.05 - (K - 0.53) * q / steps, y = (top, q) => top + (3.4 - top) * q / steps;
      const c = jitter(i * 11 + j) < 0.16 ? GRASS : shade(j % 2 ? STONE : TUFF, 0.85 + jitter(i + j * 9) * 0.22);
      p.quad(at(a, k(j), y(h, j)), at(b, k(j), y(h2, j)), at(b, k(j + 1), y(h2, j + 1)), at(a, k(j + 1), y(h, j + 1)), c);
    }
  }
  // testate dell'anello ai due capi del fronte
  for (const [a, h] of [[front, tall(0)], [TAU - front, tall(seg)]]) {
    p.quad(at(a, K, 0.8), at(a, 0.53, 0.8), at(a, 0.53, 3.4), at(a, K, h), shade(TUFF, 0.8));
  }
  // gradinate dietro il fronte
  const m2 = fine ? 10 : 3;
  for (let i = 0; i < m2; i++) {
    const a = -front + 2 * front * i / m2, b = -front + 2 * front * (i + 1) / m2;
    p.quad(at(a, 0.7, 10.5), at(b, 0.7, 10.5), at(b, 0.53, 3.4), at(a, 0.53, 3.4), shade(TUFF, 0.85 + jitter(i * 4) * 0.2));
    p.quad(at(a, 0.8, 11), at(b, 0.8, 11), at(b, 0.7, 10.5), at(a, 0.7, 10.5), shade(STONE, 0.95));
  }
  // podio e arena coi sotterranei
  ring(n, 0.53, 0.8, 0.53, 3.4, shade(BRICK, 0.9));
  const floor = Array.from({ length: n }, (_, i) => flat(i / n * TAU, 0.53));
  plate(p, floor, 1, "#8a7a60");
  for (const [z, long] of [[-24, 20], [-16, 33], [-8, 39], [0, 42], [8, 39], [16, 33], [24, 20]]) {
    box(p, [-long, long], [1, 1.7], [z - 2, z + 2], z ? "#d5c49c" : "#e3d5ae");
    if (fine && z < 24) for (let x = -long + 3; x < long - 5; x += 7) box(p, [x, x + 3.5], [1, 1.3], [z + 2.6, z + 5.4], DARK);
  }
  // fronte: sette arcate chiare dell'anello interno
  const [xa, za] = flat(-front, K), [xb, zb] = flat(front, K), fz = B * K, N = m.arcate_fronte;
  const face = line([xa, fz - 1], [xb, fz - 1]);
  arcade(p, face, { n: N, y0: 0.8, y1: 10, open: 0.62, spring: 5.6, rise: face.span / N * 0.31, seg: fine ? 6 : 2, depth: fine ? 5 : 0, color: WHITE, low: shade(WHITE, 0.78) });
  box(p, [xa, xb], [10, 11], [fz - 6, fz - 0.4], shade(WHITE, 0.9));
  for (const [x, z] of [[xa, za], [xb, zb]]) box(p, [x - 2, x + 2], [0.8, 10], [z, fz - 1], TUFF);
  // dietro, l'alto rudere di mattoni con due ordini di vani
  const back = line([-27, fz - 9], [24, fz - 9]);
  arcade(p, back, { n: 6, y0: 10, y1: 16, open: 0.6, sill: 10.5, spring: 12.6, rise: 2.2, seg: fine ? 5 : 2, depth: fine ? 3 : 0, color: BRICK });
  arcade(p, back, { u0: 5, u1: 45, n: 5, y0: 16, y1: 21, open: 0.62, spring: 17.6, rise: 2.3, seg: fine ? 5 : 2, depth: fine ? 3 : 0, color: shade(BRICK, 1.05) });
  box(p, [-27, 24], [0.8, 10], [fz - 14, fz - 12], shade(BRICK, 0.8));
  box(p, [-22, 18], [10, 21], [fz - 15, fz - 12.5], shade(BRICK, 0.85));
  for (const [x0, x1, y0, y1] of [[-18, -11, 21, H], [-7, -1, 21, 22], [5, 10, 21, 22.6], [-27, -22, 16, 19], [19, 24, 16, 17.5]]) {
    box(p, [x0, x1], [y0, y1], [fz - 13, fz - 9.5], shade(BRICK, 0.9));
  }
  if (fine) for (const x of [-23.2, -14.8, -6.4, 2, 10.4, 18.8]) box(p, [x - 0.8, x + 0.8], [10, 20], [fz - 9, fz - 8.3], shade(BRICK, 1.15));
  // le due arcate superstiti dell'ordine esterno, con le semicolonne
  const out = line(flat(-0.76, 0.93), flat(-0.44, 0.93));
  openwork(p, out, { n: m.arcate_esterne, y0: 0.8, y1: 14, open: 0.6, spring: 8, rise: out.span / 2 * 0.3, seg: fine ? 6 : 2, thick: 3, color: WHITE });
  columns(p, out, { n: m.arcate_esterne, last: true, y0: 0.8, y1: 13.4, r: 1.1, sides: fine ? 8 : 4, w: 0.3, color: shade(WHITE, 1.03) });
  if (!fine) return;
  columns(p, face, { n: N, last: true, y0: 0.8, y1: 9.4, r: 0.8, w: 0.3, half: true, color: WHITE });
  // resti del fianco destro, isolati
  for (const [a, h, r] of [[0.95, 15, 3], [1.75, 11, 2.2], [2.2, 13, 1.8]]) {
    const [x, z] = flat(a, 0.86);
    prism(p, [[x - r, z + r], [x + r, z + r * 0.6], [x + r * 0.7, z - r], [x - r * 0.8, z - r]], 0.8, h, { color: BRICK, top: TUFF });
  }
}, { turned: true });
