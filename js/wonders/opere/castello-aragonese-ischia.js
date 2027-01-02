// Castello Aragonese di Ischia: l'isolotto di roccia a picco sul mare, il castello in cima con la cupola e il lungo ponte di pietra.
import { TAU, WATER, arcade, box, crag, dome, drum, jitter, line, mix, pane, plate, pointed, shade, wall, windows, work } from "../parts.js";

const ROCK = "#87745f", GREEN = "#5f7a44", STONE = "#a89b86", PALE = "#bcae95", ROOF = "#a7745a", DARK = "#4b3f35";

export default work("castello-aragonese-ischia", { isolotto_m: 330, ponte_m: 100, altezza_m: 113 }, (p, fine, m) => {
  const L = m.isolotto_m / 2, H = m.altezza_m, cx = m.ponte_m / 2, D = 120;    // cx = centro dell'isolotto
  const n = fine ? 28 : 12;
  p.land(() => {
    const sea = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU; sea.push([cx + L * Math.sin(a), D * Math.cos(a)]); }
    plate(p, sea, 0.6, WATER);
    plate(p, [[cx - L - m.ponte_m, 62], [cx - L * 0.7, 62], [cx - L * 0.7, 20], [cx - L - m.ponte_m, 20]], 0.5, WATER);
    // roccia: [quota, centro, raggio x, raggio z]: fianchi a picco e un pianoro in cima, più alto a sinistra
    const levels = [[0, 0, 158, 110], [22, -2, 153, 104], [46, -12, 132, 90], [56, -40, 104, 72], [76, -70, 78, 56], [86, -80, 54, 40]];
    const rows = (fine ? levels : [levels[0], levels[2], levels[4], levels[5]]).map(([y, dx, rx, rz], j) => ({ y, pts: Array.from({ length: n + 1 }, (_, k) => {
      const i = k % n, a = i / n * TAU, rough = j ? 1 + (jitter(i * 13 + j * 57) - 0.5) * 0.14 : 1;    // lo stesso scarto ai due capi del giro
      return [cx + dx + rx * rough * Math.sin(a), rz * rough * Math.cos(a)];
    }) }));
    const pts = crag(p, { rows, color: (y, k) => {
      const t = jitter(k * 7 + 1);
      return t < (y > 22 && y < 56 ? 0.35 : 0.14) ? shade(GREEN, 0.9 + jitter(k) * 0.25) : shade(ROCK, 0.82 + t * 0.28 + y / 500);
    } });
    plate(p, pts.at(-1).slice(0, n).map(([x, , z]) => [x, z]), 86, mix(ROCK, GREEN, 0.5));
  });
  const house = (x0, x1, y0, y1, z0, z1, color, roof = true) => {
    box(p, [cx + x0, cx + x1], [y0, y1], [z0, z1], color, { low: shade(color, 0.75), top: roof ? ROOF : shade(color, 1.1) });
    if (fine) windows(p, line([cx + x0, z1], [cx + x1, z1]), { n: Math.max(1, Math.round((x1 - x0) / 7)), half: 1.1, rows: [[y1 - 6.5, y1 - 3]], color: DARK });
  };
  // il maschio in cima, a picco sulla parte alta
  house(-128, -92, 66, H, -6, 34, PALE, false);
  house(-94, -70, 70, 102, 4, 40, STONE, false);
  // la chiesa dell'Immacolata con la cupola
  const dx = cx - 50;
  house(-68, -32, 60, 92, 20, 56, STONE);
  drum(p, { x: dx, z: 38, n: fine ? 8 : 6, r0: 14, y0: 91, y1: 99, color: PALE, top: null });
  dome(p, { x: dx, z: 38, y: 99, n: fine ? 10 : 6, profile: pointed(14, 1.8, 10, 0.05, fine ? 4 : 2), panel: "#9c8a74" });
  drum(p, { x: dx, z: 38, n: 6, r0: 2.2, y0: 108.5, y1: 112, color: PALE });
  // il convento a logge e i corpi che scendono verso destra
  const front = line([cx - 114, 66], [cx - 66, 66]);
  box(p, [cx - 114, cx - 66], [46, 80], [36, 65.8], STONE, { low: shade(STONE, 0.75), top: ROOF });
  arcade(p, front, { n: 4, y0: 60, y1: 74, open: 0.68, spring: 66, rise: 5, seg: fine ? 5 : 2, color: PALE });
  house(-30, 4, 55, 78, 40, 76, PALE);
  house(8, 38, 50, 68, 36, 72, STONE, false);
  house(44, 66, 44, 60, 40, 70, PALE);
  // i bastioni a metà altezza, con i merli
  const walls = [[-34, 18, 22, 52, 88], [18, 70, 24, 47, 86], [70, 136, 22, 41, 66]];
  for (const [x0, x1, y0, y1, z] of walls) {
    box(p, [cx + x0, cx + x1], [y0, y1], [z - 20, z], shade(STONE, 0.96), { low: shade(STONE, 0.7), top: shade(STONE, 1.08) });
    const f = line([cx + x0, z], [cx + x1, z]);
    if (fine) for (let u = 3; u < f.span - 2; u += 7) box(p, [cx + x0 + u - 1.8, cx + x0 + u + 1.8], [y1, y1 + 2.4], [z - 2, z], PALE);
    if (fine) for (let u = 8; u < f.span - 4; u += 13) pane(p, f, u, 0.9, y0 + 9, y0 + 13, DARK, 0.15);
  }
  // la casamatta e l'approdo ai piedi, la scala coperta che sale
  house(-128, -96, 0.6, 16, 66, 96, PALE, false);
  if (fine) for (let k = 0; k < 7; k++) box(p, [cx - 96 + k * 8, cx - 88 + k * 8], [k * 5 + 5, k * 5 + 10], [86, 94], shade(STONE, 0.9));
  // il ponte di pietra verso Ischia Ponte
  const x0 = cx - L - m.ponte_m, x1 = cx - 118;
  box(p, [x0, x1], [0, 6], [36, 45], "#b3a58c", { low: "#7d7263", top: "#cbbd9f" });
  const deck = line([x0, 45], [x1, 45]);
  if (fine) for (let u = 14; u < m.ponte_m; u += 22) arcade(p, deck, { u0: u, u1: u + 10, n: 1, y0: 0.6, y1: 5.9, open: 0.7, spring: 1.6, rise: 3, seg: 5, color: "#b3a58c", w: 0.15 });
  wall(p, deck, { y0: 6, y1: 7.4, color: "#d6c9ad", w: 0 });
  wall(p, line([x1, 36], [x0, 36]), { y0: 6, y1: 7.4, color: "#d6c9ad", w: 0 });
}, { turned: true });
