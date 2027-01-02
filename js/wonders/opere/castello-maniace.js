// castello-maniace: il quadrato svevo color miele con le quattro torri tonde agli angoli, il portale a sesto acuto, il faro verde e i bastioni bassi sulla punta in mezzo al mare. Portale verso +z.
import { WATER, box, drum, faces, jitter, line, merlons, prism, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#c9a86f", LIGHT = "#dcc18e", DARK = "#3e3025", ROCK = "#9b8d73", ROOF = "#b9a07a", GREEN = "#2f8574";

export default work("castello-maniace", { larghezza_m: 68, profondita_m: 82, altezza_m: 22.5, lato_m: 51, mura_m: 12, torri: 4 }, (p, fine, m) => {
  const W = m.larghezza_m / 2, Z = m.profondita_m / 2, half = m.lato_m / 2;
  const cz = Z - 4 - half - 3.5, G = 3, H = G + m.mura_m;   // il centro del quadrato, il suo piede e la cima delle mura
  // il mare e la punta di roccia
  p.land(() => {
    p.quad([-W, 0.15, Z], [W, 0.15, Z], [W, 0.15, -Z], [-W, 0.15, -Z], WATER);
    const shore = [[-22, Z], [22, Z], [31, cz + 22], [33, cz - 6], [27, cz - 30], [10, -Z + 3], [-10, -Z + 3], [-27, cz - 30], [-33, cz - 6], [-31, cz + 22]];
    prism(p, shore, 0, 1.6, { color: ROCK, low: shade(ROCK, 0.7) });
    if (fine) for (let k = 0; k < 40; k++) {
      const a = k / 40 * Math.PI * 2, x = Math.sin(a) * (W - 3), z = Math.cos(a) * (Z - 3);
      drum(p, { x: x * (0.9 + jitter(k) * 0.08), z: z * (0.9 + jitter(k + 9) * 0.08), n: 5, r0: 1.5 + jitter(k * 3), r1: 0.4, y0: 0, y1: 1.2 + jitter(k * 5), color: shade(ROCK, 0.85) });
    }
  });
  // i bastioni bassi verso il mare, col torrione tondo in punta
  const spur = [[-half - 3, cz - half], [half + 3, cz - half], [16, cz - half - 9], [6, -Z + 7], [-6, -Z + 7], [-16, cz - half - 9]];
  prism(p, spur, 1.6, 7, { color: STONE, low: shade(STONE, 0.7), top: ROOF });
  drum(p, { z: -Z + 14, n: fine ? 20 : 10, r0: 10, y0: 1.6, y1: 9, color: STONE, low: shade(STONE, 0.68), top: ROOF });
  drum(p, { z: -Z + 14, n: fine ? 20 : 10, r0: 10.5, y0: 9, y1: 10, color: LIGHT, top: ROOF });
  // il quadrato
  const xs = [-half, half], zs = [cz - half, cz + half];
  box(p, xs, [1.6, H], zs, STONE, { low: shade(STONE, 0.76), top: ROOF });
  for (const f of faces(xs, zs)) {
    const along = (y0, y1, w, color) => p.quad(f(0, y0, w), f(f.span, y0, w), f(f.span, y1, w), f(0, y1, w), color);
    along(H, H + 1, 0.05, LIGHT);
    if (fine) {
      along(G, G + 1.4, 0.1, shade(STONE, 0.8));
      merlons(p, f, { n: 20, y: H + 1, h: 1, color: LIGHT, plain: true });
      for (const u of [10, 18, 33, 41]) arched(p, f, u, 0.6, G + 6, G + 8, { keen: true, rise: 0.8, color: DARK });
    }
  }
  // la terrazza: le campate delle volte e il cortiletto
  for (let i = 0; fine && i < 5; i++) for (let j = 0; j < 5; j++) {
    if (i === 2 && j === 2) continue;
    const x = (i - 2) * 9, z = cz + (j - 2) * 9;
    p.quad([x - 3.6, H + 0.08, z + 3.6], [x + 3.6, H + 0.08, z + 3.6], [x + 3.6, H + 0.08, z - 3.6], [x - 3.6, H + 0.08, z - 3.6], shade(ROOF, (i + j) % 2 ? 0.86 : 0.93));
  }
  p.quad([-4, H + 0.12, cz + 4], [4, H + 0.12, cz + 4], [4, H + 0.12, cz - 4], [-4, H + 0.12, cz - 4], "#6d5d45");
  // il portale di marmo a sesto acuto
  const front = line([-half, cz + half], [half, cz + half]);
  arched(p, front, half, 4.2, 1.6, G + 5.2, { keen: true, rise: 4.6, color: "#eee6d2", w: 0.15 });
  arched(p, front, half, 2.6, 1.6, G + 4.6, { keen: true, rise: 3, color: DARK, w: 0.3 });
  box(p, [-3, 3], [1.6, G], [cz + half, Z - 1], "#b9a583");
  // le quattro torri tonde agli angoli
  const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (let k = 0; k < m.torri; k++) {
    const [sx, sz] = corners[k], x = sx * half, z = cz + sz * half;
    drum(p, { x, z, n: fine ? 16 : 8, r0: 3.5, y0: 1.6, y1: H + 2.6, color: LIGHT, low: shade(STONE, 0.72), top: ROOF });
    drum(p, { x, z, n: fine ? 16 : 8, r0: 3.8, y0: H + 2.6, y1: H + 3.4, color: LIGHT, top: ROOF });
  }
  // il faro sulla torre di destra, verso il mare
  const x = half, z = cz - half;
  drum(p, { x, z, n: fine ? 8 : 4, r0: 1.3, y0: H + 3.4, y1: H + 5.4, color: GREEN });
  drum(p, { x, z, n: fine ? 8 : 4, r0: 1.6, r1: 0, y0: H + 5.4, y1: m.altezza_m, color: shade(GREEN, 1.15) });
}, { turned: true });
