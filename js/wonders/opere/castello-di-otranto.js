// castello-di-otranto: la fortezza color sabbia a pianta irregolare, coi tre torrioni tondi scarpati, il grande bastione a punta
// verso il mare e il fossato. Le regole di WORKS (works.js). Fronte verso +z, come la si vede da sud. I pezzi comuni sono in parts.js.
import { box, corbels, drum, light, line, pane, plate, prism, ringAt, shade, slab, work, jitter, GRASS } from "../parts.js";

// contorno sulla mappa (est, sud): cortine, bastione e cortile
const WALLS = [[-43, -7], [-37, -6], [-22, -21], [-15, -29], [-9, -20], [-10, -18], [6, -4.5], [21.5, -15], [21.4, -21.7], [22, 2], [23, 2], [20.7, 22.6], [-7.3, 24.4], [-17, 22], [-26, 19], [-32, 15], [-40, 12]];
const YARD = [[-15.7, -10.5], [0.8, 4.4], [-10, 13.8], [-27.8, 3], [-20.9, -4.8]];
const BASTION = [[23, 2], [46.5, -0.3], [53.3, -31.7], [21.4, -21.7]];
const TOWERS = [[-16.8, 21.8, 9.8], [-43, 3.4, 10.6], [-15.3, -23.6, 7.4]];   // x, z, raggio

export default work("castello-di-otranto", {
  larghezza_m: 118, profondita_m: 76, altezza_m: 23, torrioni: 3,
}, (p, fine, m) => {
  const STONE = "#c7ae7e", LOW = "#968264", TOPC = "#dcc89c", OLD = "#a29479", FLOOR = "#bca987", DARK = "#3d3325", MOAT = GRASS;
  const H = 18;

  // le cortine, la terrazza e il cortile
  const walls = (pts, color, low) => pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], [low, low, color, color]);
  });
  walls(WALLS, STONE, LOW);
  walls(YARD, shade(STONE, 0.85), shade(LOW, 0.8));
  p.within(([x, z, y]) => [x, y, z], () => slab(p, { outline: WALLS, holes: [YARD], z: [H - 0.02, H], color: FLOOR, cut: () => false }));
  plate(p, YARD, 0.4, shade(FLOOR, 1.05));

  // i cordoni di pietra chiara, gli archetti e le aperture sulle cortine
  const south = line([-7.3, 24.4], [20.7, 22.6]), east = line([20.7, 22.6], [23, 2]), north = line([6, -4.5], [21.5, -15]), nw = line([-10, -18], [6, -4.5]);
  for (const [f, k] of [[south, 0], [east, 1], [north, 2], [nw, 3]]) {
    pane(p, f, f.span / 2, f.span / 2, 6.6, 7.1, TOPC, 0.15);
    pane(p, f, f.span / 2, f.span / 2, 13.2, 13.7, TOPC, 0.15);
    corbels(p, f, { n: fine ? Math.round(f.span / 1.8) : 4, y0: 15, y1: 16, out: 0.5, lip: 0.4, color: TOPC, dark: DARK });
    pane(p, f, f.span / 2, f.span / 2, H - 0.4, H + 0.7, shade(STONE, 1.05), 0);
    if (fine) for (const [u, y] of [[0.25, 3], [0.65, 9], [0.4, 16.2]]) light(p, f, u * f.span + k, 0.8, y, y + 0.8, { color: DARK, frame: TOPC });
    if (fine) for (let i = 0; i < 30; i++) pane(p, f, 1 + jitter(i * 3 + k) * (f.span - 2), 0.7, 1 + jitter(i * 7 + k) * 11, 1.5 + jitter(i * 7 + k) * 11, shade(STONE, 0.84), 0.05);
  }
  // l'ingresso
  light(p, line([-26, 19], [-7.3, 24.4]), 12, 1.6, 6, 9.5, { color: DARK, frame: TOPC, w: 0.2 });

  // i tre torrioni: base scarpata, cordoni e archetti
  const n = fine ? 24 : 10;
  for (const [x, z, r] of TOWERS) {
    drum(p, { x, z, n, r0: r + 1.5, r1: r, y0: 0, y1: 7, color: STONE, low: LOW, top: null });
    drum(p, { x, z, n, r0: r, y0: 7, y1: 20.5, color: shade(STONE, 1.05), low: STONE, top: FLOOR });
    drum(p, { x, z, n, r0: r + 0.25, y0: 7, y1: 7.5, color: TOPC, top: null });
    const ring = ringAt(x, z, r);
    corbels(p, ring, { n: fine ? 26 : 8, y0: 14.6, y1: 15.8, out: 0.6, lip: 0.4, color: TOPC, dark: DARK, cut: n });
    if (fine) for (let i = 0; i < 7; i++) pane(p, ring, i / 7 + 0.03, 0.014, 16.8, 18.2, DARK, 0.15);
  }

  // il bastione a punta, scarpato, con lo spigolo di conci chiari e la torretta di vedetta
  const mid = [36, -12], wide = BASTION.map(([x, z]) => [x + (x - mid[0]) * 0.07, z + (z - mid[1]) * 0.07]);
  BASTION.forEach((a, k) => {
    const j = (k + 1) % 4, b = BASTION[j];
    p.quad([wide[k][0], 0, wide[k][1]], [wide[j][0], 0, wide[j][1]], [b[0], H, b[1]], [a[0], H, a[1]], [shade(OLD, 0.75), shade(OLD, 0.75), OLD, OLD]);
  });
  plate(p, BASTION, H, shade(FLOOR, 0.9));
  for (const k of [1, 2]) {
    const [x, z] = BASTION[k], [wx, wz] = wide[k];
    p.quad([wx + 0.9, 0, wz], [wx - 0.9, 0, wz + 0.4], [x - 0.6, H, z + 0.4], [x + 0.6, H, z], TOPC);
  }
  box(p, [46, 51.4], [H, m.altezza_m], [-28.5, -23.5], shade(OLD, 1.1), { low: OLD, top: FLOOR });
  if (fine) pane(p, line([46, -23.5], [51.4, -23.5]), 2.7, 0.6, 20, 21.2, DARK, 0.1);

  // il fossato erboso e il muro di controscarpa
  p.land(() => {
    const out = [[-59, 6], [-50, 24], [-26, 38], [24, 35], [59, 6], [59, -38], [12, -29], [-16, -38], [-40, -22], [-59, -8]];
    plate(p, out, 0, MOAT);
    for (const k of [0, 1, 2, 9]) {
      const a = out[k], b = out[(k + 1) % out.length];
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 2.6, b[1]], [a[0], 2.6, a[1]], [shade(LOW, 0.8), shade(LOW, 0.8), STONE, STONE]);
    }
  });
}, { turned: true });
