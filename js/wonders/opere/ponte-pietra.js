// ponte-pietra: cinque arcate diseguali sull'Adige, tre di mattoni rossi e due di pietra bianca romana, il grande tondo in un
// pilone e la torre al capo dei mattoni. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { WATER, arches, beam, box, disc, faces, jitter, light, line, merlons, plate, shade, work } from "../parts.js";

export default work("ponte-pietra", { lunghezza_m: 92.8, larghezza_m: 7.2, altezza_m: 26, arcate: 5, ingombro_z_m: 14 }, (p, fine, m) => {
  const BRICK = "#a9654c", RED = "#8e4f3c", WHITE = "#d9d2c0", STONE = "#ece6d6", ROOF = "#9a5c45", DARK = "#3a2e27";
  const L = m.lunghezza_m / 2, W = m.larghezza_m / 2;
  // le luci da sinistra (la torre) a destra, approssimate sulla fotografia
  const openings = [[-43.4, -27.5], [-23.6, -11.3], [-6.2, 8.5], [12.4, 27.6], [31.6, 44.8]];
  const top = x => 10.2 - 1.6 * (x / L) ** 2, CUT = 10.4, seg = fine ? 12 : 6;
  const part = (from, to, holes, color, ring) => arches(p, { from, to, z: [-W, W], openings: holes, spring: 1.4,
    rise: holes.map(([a, b]) => Math.min(6.2, (b - a) * 0.43)), top, seg, color, ring, collar: 0.9 });
  part(-L, CUT, openings.slice(0, 3), BRICK, STONE);
  part(CUT, L, openings.slice(3), WHITE, "#f3eee0");
  // piano e parapetti
  for (const [a, b, color] of [[-L, CUT, BRICK], [CUT, L, WHITE]]) {
    const n = fine ? 8 : 3;
    beam(p, { from: a, to: b, n, z: [-W, W], y0: x => top(x) - 0.4, y1: top, color: "#b8ad9a", top: "#c9c0ae", ends: false });
    for (const z of [[-W, -W + 0.5], [W - 0.5, W]]) beam(p, { from: a, to: b, n, z, y0: top, y1: x => top(x) + 1.1, color, top: STONE });
  }
  // i rostri davanti ai piloni e il tondo grande fra la seconda e la terza arcata
  for (let k = 0; k < 4; k++) {
    const a = openings[k][1], b = openings[k + 1][0], c = (a + b) / 2, color = k < 2 ? RED : WHITE;
    for (const s of [-1, 1]) {
      const tip = [c, 0, s * (W + 2.6)], A = [a, 0, s * W], B = [b, 0, s * W], up = ([x, , z]) => [x, 2.6, z];
      p.quad(A, tip, up(tip), up(A), color);
      p.quad(tip, B, up(B), up(tip), color);
      p.tri(up(A), up(tip), up(B), STONE);
    }
  }
  const front = line([-L, W], [L, W]), rear = line([L, -W], [-L, -W]);
  for (const [f, u] of [[front, x => x + L], [rear, x => L - x]]) {
    const c = (openings[1][1] + openings[2][0]) / 2;
    disc(p, f, u(c), 6.6, 2.1, STONE, 0.2, fine ? 14 : 8);
    disc(p, f, u(c), 6.6, 1.5, DARK, 0.3, fine ? 14 : 8);
    if (fine) light(p, f, u((openings[3][1] + openings[4][0]) / 2), 0.8, 3.4, 5.8, { color: DARK, seg: 4, w: 0.2 });
  }
  // la torre sulla spalla, coi merli e il tettuccio
  const x0 = -L, x1 = -L + 6.6, H = m.altezza_m;
  box(p, [x0, x1], [0, H - 5.2], [-W - 0.4, W + 0.4], BRICK, { low: "#8a5240" });
  const sides = faces([x0, x1], [-W - 0.4, W + 0.4]);
  for (const f of sides) {
    light(p, f, f.span / 2, 1.5, 10.2, 13.6, { color: DARK, seg: fine ? 5 : 2 });
    if (fine) for (const t of [0.3, 0.7]) light(p, f, f.span * t, 0.5, 16.6, 18, { color: DARK, seg: 2, frame: STONE, edge: 0.2 });
  }
  box(p, [x0, x1], [H - 5.2, H - 4.6], [-W - 0.4, W + 0.4], STONE);
  // la loggia in cima: quattro pilastri e il tetto a padiglione
  for (const x of [x0 + 0.5, x1 - 0.5]) for (const z of [-W, W]) box(p, [x - 0.4, x + 0.4], [H - 4.6, H - 2.2], [z - 0.4, z + 0.4], BRICK);
  const c = [(x0 + x1) / 2, H, 0], eave = [[x0, H - 2.2, W + 0.4], [x1, H - 2.2, W + 0.4], [x1, H - 2.2, -W - 0.4], [x0, H - 2.2, -W - 0.4]];
  eave.forEach((a, k) => p.tri(a, eave[(k + 1) % 4], c, ROOF));
  if (fine) for (const f of sides) merlons(p, f, { n: 5, y: H - 5.9, h: 0.7, color: STONE, plain: true, w: 0.15 });

  p.land(() => {
    const n = fine ? 12 : 4, Z = m.ingombro_z_m / 2, strips = 20;
    // il fiume a strisce appena diverse, con la corrente
    for (let k = 0; k < strips; k++) {
      const [a, b] = [k, k + 1].map(i => -L + 2 * L * i / strips);
      plate(p, [[a, Z], [b, Z], [b, -Z], [a, -Z]], 0.15, shade(WATER, 0.94 + jitter(k) * 0.12));
    }
    if (fine) for (let k = 0; k < n; k++) {
      const x = -40 + 80 * k / (n - 1), z = (k % 2 ? 1 : -1) * 5.4;
      p.quad([x - 2, 0.2, z], [x + 2, 0.2, z], [x + 2, 0.2, z + 0.25], [x - 2, 0.2, z + 0.25], "#8fb0c2");
    }
  });
}, { turned: true });
