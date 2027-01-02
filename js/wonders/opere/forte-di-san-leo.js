// forte-di-san-leo: i due grossi torrioni tondi con la cortina a punta fra l'uno e l'altro, coronati di beccatelli, il mastio
// alto alle spalle, tutto sul ciglio di una rupe a picco.
import { arched } from "../parts-chiese.js";
import { box, crag, drum, jitter, line, mix, pane, plate, roof, shade, tree, work } from "../parts.js";

const STONE = "#c4ad86", PALE = "#d2bd95", ROCK = "#bdb29c", TILE = "#a87355", DARK = "#4a3c2e", GREEN = "#5f7d42";

export default work("forte-di-san-leo", {
  larghezza_m: 78, profondita_m: 44, altezza_m: 44, rupe_m: 20, diametro_torrione_m: 15.6, torrioni: 2,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, R = m.rupe_m, TOP = m.altezza_m, r = m.diametro_torrione_m / 2;
  const low = c => shade(c, 0.74);

  // la rupe: pareti quasi a piombo, con qualche macchia al piede
  p.land(() => {
    const edge = [[-W, 13], [-32, D], [-10, D], [12, 21], [32, D], [W, 13], [W, -8], [29, -18], [8, -D], [-14, -20], [-31, -17], [-W, -4], [-W, 13]];
    const inner = k => edge.map(([x, z]) => [x * k, z * k]);
    crag(p, { rows: [{ y: 0, pts: edge }, { y: R * 0.55, pts: inner(0.955) }, { y: R, pts: inner(0.975) }], rough: 0.9, seed: 5,
      color: (y, k) => mix(shade(ROCK, 0.72), shade(ROCK, 1.08), Math.min(1, y / R) * 0.7 + jitter(k) * 0.3) });
    plate(p, inner(0.975).slice(0, -1), R, "#b5a98c");
    for (let k = 0; k < (fine ? 22 : 6); k++) {
      const a = edge[k % 12], b = edge[k % 12 + 1], t = jitter(k * 3);
      tree(p, [(a[0] + (b[0] - a[0]) * t) * 0.97, jitter(k * 7) * 4, (a[1] + (b[1] - a[1]) * t) * 0.93], 4 + jitter(k) * 3, 1.5, GREEN);
    }
  });

  // un muro a scarpa coi beccatelli in cima, fra due punti guardati da fuori
  const wall = (a, b, h, n) => {
    const f = line(a, b), mid = R + h * 0.45, neck = R + h - 3.2;
    p.quad(f(0, R, 1.6), f(f.span, R, 1.6), f(f.span, mid), f(0, mid), [low(STONE), low(STONE), STONE, STONE]);
    p.quad(f(0, mid), f(f.span, mid), f(f.span, neck), f(0, neck), STONE);
    p.quad(f(0, neck), f(f.span, neck), f(f.span, neck + 1.6, 0.9), f(0, neck + 1.6, 0.9), shade(PALE, 0.9));
    p.quad(f(0, neck + 1.6, 0.9), f(f.span, neck + 1.6, 0.9), f(f.span, R + h, 0.9), f(0, R + h, 0.9), PALE);
    p.quad(f(0, R + h, 0.9), f(f.span, R + h, 0.9), f(f.span, R + h, -1.4), f(0, R + h, -1.4), shade(PALE, 1.06));
    if (fine) {
      for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, f.span / n * 0.3, neck - 0.2, neck + 0.9, { seg: 3, color: DARK, w: 0.6 });
      pane(p, f, f.span / 2, f.span / 2, mid - 0.25, mid + 0.25, PALE, 0.1);
    }
  };
  wall([-26, 13], [0, 19], 13, 18);
  wall([0, 19], [26, 13], 13, 18);
  wall([36, 8], [30, -13], 10, 12);
  wall([-30, -13], [-36, 8], 10, 12);
  wall([30, -14], [-30, -15], 9, 12);

  // i due torrioni: scarpa, fusto, corona sporgente sui beccatelli
  const n = fine ? 24 : 10;
  for (const s of [-1, 1]) {
    const x = s * 31, z = 12, ring = (r0, r1, y0, y1, color, top = null) => drum(p, { x, z, n, r0, r1, y0: R + y0, y1: R + y1, color, low: shade(color, 0.8), top });
    ring(r * 1.07, r * 0.9, 0, 7, shade(STONE, 0.94));
    ring(r * 0.9, r * 0.9, 7, 11.5, STONE);
    ring(r * 0.9, r, 11.5, 13, shade(PALE, 0.86));
    ring(r, r, 13, 16, PALE, shade(TILE, 1.1));
    if (!fine) { ring(r * 0.99, r * 0.99, 11.4, 12.6, "#6a5a45"); continue; }
    ring(r * 0.93, r * 0.93, 7, 7.5, PALE);
    for (let k = 0; k < 20; k++) {
      const a = k * Math.PI / 10, at = (u, y) => [x + (r * 0.96) * Math.sin(a + u), R + y, z + (r * 0.96) * Math.cos(a + u)];
      p.quad(at(-0.07, 11.2), at(0.07, 11.2), at(0.07, 12.6), at(-0.07, 12.6), DARK);
      if (k % 2) continue;
      const out = (u, y) => [x + (r + 0.05) * Math.sin(a + u), R + y, z + (r + 0.05) * Math.cos(a + u)];
      p.quad(out(-0.07, 14), out(0.07, 14), out(0.07, 15.2), out(-0.07, 15.2), DARK);
    }
  }

  // alle spalle: il palazzetto col tetto di coppi, il mastio più alto e la torretta di mezzo
  const house = (x0, x1, z0, z1, y0, y1, color = STONE) => {
    box(p, [x0, x1], [R, R + y0], [z0, z1], color, { low: low(color), top: null });
    roof(p, [x0, x1], [z0, z1], [R + y0, R + y1], { hip: 3, color: TILE, wall: color });
    if (!fine) return;
    const f = line([x0, z1], [x1, z1]), k = Math.round(f.span / 5);
    for (let i = 0; i < k; i++) for (const y of [y0 - 3, y0 - 7]) pane(p, f, (i + 0.5) * f.span / k, 0.6, R + y, R + y + 1.5, DARK);
  };
  house(-22, 12, -15, -1, 17, 19.5);
  house(11, 28, -17, -2, TOP - R - 2.2, TOP - R, PALE);
  house(-6, 2, -8, 2, 20, 22);
  house(-30, -21, -12, 0, 13, 15, PALE);
}, { turned: true });
