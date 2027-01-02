// battistero-neoniano: l'ottagono basso di mattoni, con le quattro piccole absidi ai piedi, le finestre ad arco e in alto gli
// archetti ciechi a coppie. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { drum, line, moved, pane, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("battistero-neoniano", {
  larghezza_m: 13.9, altezza_m: 13.5, lato_m: 5.35, lati: 8, absidi: 4,
}, (p, fine, m) => {
  const BRICK = "#b99c7e", RED = "#a8755c", PANEL = "#a98b70", TILE = "#a9654b", DARK = "#372a22", FRAME = "#a06e54";
  const R = m.lato_m / (2 * Math.sin(Math.PI / m.lati)), A = R * Math.cos(Math.PI / m.lati), H = 12;

  sides(m.lati, R).forEach((f, k) => {
    const s = f.span;
    wall(p, f, { y0: 0, y1: H, color: BRICK, low: shade(RED, 0.95) });
    if (fine) {
      // due specchiature per faccia, ognuna chiusa da due archetti ciechi
      for (const u of [s * 0.29, s * 0.71]) {
        pane(p, f, u, s * 0.17, 7.6, 10.9, PANEL, 0.04);
        for (const d of [-0.085, 0.085]) arched(p, f, u + d * s, s * 0.075, 10.9, 10.9, { color: PANEL, w: 0.04 });
      }
      arched(p, f, s / 2, 1.05, 4.3, 6.4, { color: FRAME, w: 0.07 });
    } else pane(p, f, s / 2, s * 0.38, 7.6, 11.2, PANEL, 0.04);
    arched(p, f, s / 2, fine ? 0.7 : 0.8, 4.4, 6.4, { seg: fine ? 5 : 2, color: DARK, w: 0.12 });
    if (k === 0) {
      pane(p, f, s / 2, 0.75, 0, 2.8, "#d6cdbb", 0.08);
      pane(p, f, s / 2, 0.5, 0, 2.5, DARK, 0.14);
    }
  });
  // cornice di cotto e tetto a otto falde
  drum(p, { n: 8, r0: R + 0.3, y0: H - 0.35, y1: H + 0.15, color: shade(RED, 0.85), low: shade(RED, 0.65), top: null });
  drum(p, { n: 8, r0: R + 0.38, r1: 0, y0: H + 0.15, y1: m.altezza_m, color: TILE });
  // le quattro absidi sulle facce di sbieco
  const r = 2.18, n = fine ? 8 : 4;
  for (let k = 0; k < m.absidi; k++) p.within(moved(0, 0, 0, Math.PI / 4 + k * Math.PI / 2), () => {
    const at = (j, rr) => { const a = -Math.PI / 2 + j * Math.PI / n; return [rr * Math.sin(a), A + rr * Math.cos(a)]; };
    for (let j = 0; j < n; j++) {
      wall(p, line(at(j, r), at(j + 1, r)), { y0: 0, y1: 3.2, color: BRICK, low: shade(RED, 0.9) });
      const [x0, z0] = at(j, r + 0.2), [x1, z1] = at(j + 1, r + 0.2);
      p.tri([x0, 3.15, z0], [x1, 3.15, z1], [0, 4.4, A], [shade(TILE, 0.85), shade(TILE, 0.85), TILE]);
    }
  });
}, { turned: true });
