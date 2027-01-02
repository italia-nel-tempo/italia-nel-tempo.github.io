// battistero-di-parma: l'ottagono alto di marmo rosa, i portali strombati, quattro ordini di logge architravate con le colonnine, la
// fascia di archetti e in cima la balaustra con le guglie. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { band, drum, moved, pane, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("battistero-di-parma", {
  larghezza_m: 23.4, altezza_m: 33.6, cornice_m: 28, lati: 8, ordini_logge: 4, guglie: 8,
}, (p, fine, m) => {
  const PINK = "#e6bfae", LIGHT = "#f3ddd0", ROSE = "#d6a393", DEEP = "#a97d72", DARK = "#3a2b28", ROOF = "#b9897a";
  const A = m.larghezza_m / 2 - 0.25, cos = Math.cos(Math.PI / m.lati), R = A / cos, H = m.cornice_m, B = 10.6, T = 24.2;
  const step = (T - B) / m.ordini_logge, outer = sides(m.lati, R), inner = sides(m.lati, (A - 0.9) / cos);

  outer.forEach((f, k) => {
    const s = f.span, u = s / 2;
    // zoccolo e piano dei portali
    wall(p, f, { y0: 0, y1: B, color: PINK, low: ROSE });
    pane(p, f, u, u, 0, 0.9, ROSE, 0.06);
    if (k % 2 === 0 && k !== 4) {
      arched(p, f, u, 3.5, 0, 5.4, { seg: fine ? 8 : 3, color: LIGHT, w: 0.1 });
      if (fine) for (const [half, c] of [[2.9, ROSE], [2.35, LIGHT], [1.9, DEEP]]) arched(p, f, u, half, 0, 5.4, { seg: 7, color: c, w: 0.18 + (3 - half) * 0.08 });
      arched(p, f, u, 1.35, 0, 4.8, { seg: fine ? 5 : 2, rise: 0.1, color: DARK, w: 0.35 });
    } else {
      arched(p, f, u, 3.3, 0.9, 5.6, { seg: fine ? 8 : 3, color: shade(PINK, 0.9), w: 0.08 });
      if (fine) for (const x of [-1.2, 1.2]) pane(p, f, u + x, 0.22, 0.9, 5.8, LIGHT, 0.2);
    }
    // logge: il fondo rientrato, i solai a filo, le colonnine e le porte scure
    wall(p, inner[k], { y0: B, y1: T, color: DEEP, low: DEEP });
    p.quad(f(0, B, -0.9), f(s, B, -0.9), f(s, B, 0), f(0, B, 0), ROSE);
    for (let i = 0; i <= m.ordini_logge; i++) {
      const y = B + i * step;
      band(p, f, { y0: y - (i ? 0.75 : 0.2), y1: y, out: 0, color: PINK, top: LIGHT });
      if (fine && i) p.quad(f(0, y - 0.75, 0), f(s, y - 0.75, 0), f(s, y - 0.75, -0.9), f(0, y - 0.75, -0.9), DEEP);
    }
    for (let i = 0; i < m.ordini_logge; i++) {
      const y0 = B + i * step, y1 = y0 + step - 0.75;
      for (const x of fine ? [-2.05, 0, 2.05] : [0]) pane(p, f, u + x, 0.2, y0, y1, LIGHT, 0.02);
      if (fine && (i + k) % 2) pane(p, inner[k], inner[k].span / 2, 0.5, y0, y0 + 1.7, DARK, 0.05);
    }
    // fascia degli archetti ciechi e cornice
    wall(p, f, { y0: T, y1: H, color: PINK, low: PINK });
    const n = fine ? 7 : 4;
    for (let j = 0; j < n; j++) arched(p, f, 0.7 + (j + 0.5) * (s - 1.4) / n, (s - 1.4) / n * 0.36, T + 0.4, T + 2.5, { seg: fine ? 4 : 2, color: DEEP, w: 0.06 });
    band(p, f, { y0: H - 0.6, y1: H, out: 0.25, color: LIGHT });
    // lesene degli spigoli
    for (const x of [0.6, s - 0.6]) pane(p, f, x, 0.6, 0, H, shade(PINK, 1.05), 0.14);
    // balaustra
    pane(p, f, u, u, H + 1.05, H + 1.35, LIGHT, 0);
    for (let j = 0; j < (fine ? 10 : 1); j++) pane(p, f, (j + 0.5) * s / (fine ? 10 : 1), fine ? 0.12 : 0.7, H, H + 1.1, LIGHT, 0);
  });
  drum(p, { n: 8, r0: R - 0.5, r1: 0, y0: H, y1: H + 1.9, color: ROOF });
  // le guglie agli spigoli
  const tip = m.altezza_m;
  for (let k = 0; k < m.guglie; k++) p.within(moved(0, 0, 0, (k + 0.5) * Math.PI / 4), () => {
    const z = R - 0.7, n = 4;
    drum(p, { z, n, r0: 0.85, y0: H, y1: H + 1.7, color: PINK, top: LIGHT });
    drum(p, { z, n: fine ? 6 : 3, r0: 0.5, y0: H + 1.7, y1: H + 3.2, color: fine ? DEEP : PINK, top: null });
    if (fine) for (const [x, dz] of [[-0.5, 0], [0.5, 0], [0, 0.5]]) drum(p, { x, z: z + dz, n: 4, r0: 0.13, y0: H + 1.7, y1: H + 3.2, color: LIGHT, top: null });
    drum(p, { z, n: fine ? 6 : 3, r0: 0.75, r1: 0, y0: H + 3.1, y1: tip, color: ROSE });
  });
}, { turned: true });
