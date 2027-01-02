// duomo-di-san-giorgio-modica: la facciata a torre di tre ordini, convessa al centro, con la guglia e la croce, in cima alla lunghissima scalinata fra i giardini. Facciata verso +z.
import { box, dome, drum, line, pointed, roof, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#e8cf9f", LIGHT = "#f6e4bd", DARK = "#4f5546", STEP = "#9d9484", ROOF = "#b57c5c", LEAD = "#cfc4a8";

export default work("duomo-di-san-giorgio-modica", { larghezza_m: 41, profondita_m: 91, altezza_m: 76, facciata_alta_m: 62, cupola_m: 36, scalinata_m: 14, ordini: 3, portali: 5 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, W = m.larghezza_m / 2, S = m.scalinata_m;
  const F = Z - 32;                                       // il filo delle ali, in cima alla scalinata
  // la scalinata a rampe, e ai lati i giardini a terrazze
  const ramps = 4, steps = fine ? 7 : 1, run = 32 / ramps, half = 12;
  for (let r = 0; r < ramps; r++) for (let k = 0; k < steps; k++) {
    const tread = (run - 1.4) / steps, z = Z - r * run - k * tread, y0 = (r + k / steps) * S / ramps, y1 = y0 + S / ramps / steps;
    const back = k === steps - 1 ? Z - (r + 1) * run : z - tread;
    p.quad([-half, y0, z], [half, y0, z], [half, y1, z], [-half, y1, z], shade(STEP, 0.66));
    p.quad([-half, y1, z], [half, y1, z], [half, y1, back], [-half, y1, back], STEP);
    for (const x of [-half, half]) p.quad([x, 0, z], [x, y1, z], [x, y1, back], [x, 0, back], shade(STEP, 0.8));
  }
  p.land(() => {
    for (const s of [-1, 1]) for (let r = 0; r < ramps; r++) {
      const xs = s < 0 ? [-W, -half] : [half, W], zs = [Z - (r + 1) * run, Z - r * run], h = (r + 0.6) * S / ramps;
      box(p, xs, [0, h], zs, "#c9b896", { top: "#6e8c46" });
      if (r < ramps - 1) for (const u of fine ? [0.3, 0.72] : [0.5]) tree(p, [xs[0] + (xs[1] - xs[0]) * u, h, zs[0] + run * (1 - u)], 5, 2.2, "#55793a", fine ? 6 : 4);
    }
  });
  // la chiesa dietro: navate, navata alta col tetto, cupola all'incrocio
  box(p, [-W, W], [0, S + 14], [-Z, F - 4], STONE, { low: shade(STONE, 0.72), top: ROOF });
  box(p, [-9, 9], [S + 14, S + 20], [-Z, F - 4], STONE, { top: null });
  roof(p, [-9.5, 9.5], [-Z, F - 4], [S + 20, S + 24], { axis: "z", color: ROOF, wall: STONE });
  for (const s of [-1, 1]) for (let k = 0; fine && k < 5; k++) {
    const z = -Z + 6 + k * 9.6, f = line([s * W, z + s * 2], [s * W, z - s * 2]);
    arched(p, f, 2, 1.1, S + 6, S + 9, { color: "#6a5a48" });
  }
  const cz = -30;
  drum(p, { z: cz, n: fine ? 12 : 8, r0: 7, y0: S + 20, y1: S + 27, color: LIGHT, top: ROOF });
  dome(p, { z: cz, y: S + 27, n: fine ? 12 : 8, profile: pointed(6.6, 1.2, 7, 0.15, fine ? 4 : 2), panel: LEAD });
  drum(p, { z: cz, n: 6, r0: 1.2, r1: 0, y0: S + 34, y1: S + m.cupola_m, color: LIGHT });
  // le ali della facciata, coi loro portali
  box(p, [-W, W], [S, S + 19], [F - 4, F], STONE, { low: shade(STONE, 0.82), top: LIGHT });
  box(p, [-W, W], [S + 19, S + 20.4], [F - 4, F + 0.6], LIGHT);
  if (fine) for (const x of [-20, -14.5, -9, 9, 14.5, 20]) drum(p, { x: x * 0.98, z: F + 0.3, n: 5, r0: 0.6, y0: S, y1: S + 19, color: LIGHT, top: null });
  // la torre di mezzo: ogni ordine è un prisma a pianta convessa, con le colonne agli spigoli
  const bulge = (h, deep, y0, y1, back = 8) => {
    const plan = [[-h, F + 0.4], [-h * 0.55, F + deep * 0.8], [0, F + deep], [h * 0.55, F + deep * 0.8], [h, F + 0.4]];
    for (let i = 0; i + 1 < plan.length; i++) {
      const f = line(plan[i], plan[i + 1]);
      p.quad(f(0, y0), f(f.span, y0), f(f.span, y1), f(0, y1), i === 1 || i === 2 ? LIGHT : STONE);
    }
    for (const s of [-1, 1]) p.quad([s * h, y0, F + 0.4], [s * h, y0, F - back], [s * h, y1, F - back], [s * h, y1, F + 0.4], shade(STONE, 0.86));
    p.quad([-h, y0, F - back], [h, y0, F - back], [h, y1, F - back], [-h, y1, F - back], shade(STONE, 0.8));
    const cap = [...plan, [h, F - back], [-h, F - back]];
    for (let i = 1; i + 1 < cap.length; i++) p.tri(...[cap[0], cap[i], cap[i + 1]].map(([x, z]) => [x, y1, z]), shade(LIGHT, 1.04));
    return plan;
  };
  const tiers = [[S, S + 22, 8.5, 3.6], [S + 23.4, S + 36, 7, 3.2], [S + 37.4, S + 48, 6, 2.8]];
  for (let k = 0; k < m.ordini; k++) {
    const [y0, y1, h, deep] = tiers[k];
    const plan = bulge(h, deep, y0, y1);
    bulge(h + 0.6, deep + 0.6, y1, y1 + 1.4);
    for (const i of fine ? [0, 1, 3, 4] : [0, 4]) {
      const [x, z] = plan[i];
      drum(p, { x, z: z + 0.2, n: fine ? 6 : 4, r0: 0.75, y0, y1, color: LIGHT, low: shade(LIGHT, 0.82), top: null });
    }
    // l'apertura in mezzo: portale, finestrone, cella della campana
    const mid = line([-3, F + deep + 0.05], [3, F + deep + 0.05]);
    const [sill, spring, wide] = [[y0, y0 + 7.5, 2.4], [y0 + 3, y0 + 8, 2.1], [y0 + 3, y0 + 7, 1.6]][k];
    arched(p, mid, 3, wide, sill, spring, { color: k ? "#5a4a3a" : DARK, w: 0.3 });
  }
  // i quattro portali laterali e le finestre
  const front = line([-W, F], [W, F]);
  for (let k = 1; k < m.portali; k++) {
    const x = [-17, -11.8, 11.8, 17][k - 1];
    arched(p, front, W + x, 1.5, S, S + 5, { color: DARK });
    if (fine) arched(p, front, W + x, 1.1, S + 11, S + 14, { color: "#6a5a48" });
  }
  // le volute che raccordano le ali al secondo ordine
  for (const s of [-1, 1]) {
    const curve = [[14, 20.4], [10.5, 22], [9, 26], [7, 30]];
    for (let i = 0; i + 1 < curve.length; i++) {
      const [[x0, y0], [x1, y1]] = [curve[i], curve[i + 1]];
      p.quad([s * 7, S + y0, F - 0.5], [s * x0, S + y0, F - 0.5], [s * x1, S + y1, F - 0.5], [s * 7, S + y1, F - 0.5], LIGHT);
    }
  }
  // il coronamento a cupolino, la lanterna e la croce
  dome(p, { z: F - 2.4, y: S + 49.4, n: fine ? 12 : 8, profile: pointed(5.6, 1.4, 7.4, 0.1, fine ? 4 : 2), panel: LEAD });
  if (fine) for (const [x, z] of [[-5.6, 0], [5.6, 0], [-3.6, 3], [3.6, 3]]) drum(p, { x, z: F - 2.4 + z, n: 5, r0: 0.6, r1: 0.1, y0: S + 49.4, y1: S + 53, color: LIGHT });
  drum(p, { z: F - 2.4, n: 6, r0: 1.4, y0: S + 56.4, y1: S + 58.6, color: LIGHT, top: null });
  drum(p, { z: F - 2.4, n: 6, r0: 1.7, r1: 0, y0: S + 58.6, y1: S + 60, color: LEAD });
  box(p, [-0.25, 0.25], [S + 59.5, S + m.facciata_alta_m], [F - 2.6, F - 2.2], "#5a4a3a");
  box(p, [-1, 1], [S + 60.6, S + 61.1], [F - 2.6, F - 2.2], "#5a4a3a");
}, { turned: true });
