// chiesa-di-san-cataldo-palermo: il piccolo blocco di pietra con le tre cupole rosse in fila, la merlatura traforata e le arcate cieche. Il fianco lungo con le tre cupole verso +z, la porta sul lato corto a destra.
import { box, dome, drum, faces, line, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#b39d78", LIGHT = "#c7b390", RED = "#b8473c", DARK = "#42362c", WOOD = "#7a4a30";

export default work("chiesa-di-san-cataldo-palermo", { larghezza_m: 12.8, profondita_m: 9.8, altezza_m: 13.2, cupole: 3, monofore: 3 }, (p, fine, m) => {
  const X = m.larghezza_m / 2 - 0.15, Z = m.profondita_m / 2 - 0.15, H = m.altezza_m, wall = 9;
  const xs = [-X, X], zs = [-Z, Z];
  box(p, xs, [0, wall], zs, STONE, { low: shade(STONE, 0.72), top: LIGHT });
  const all = faces(xs, zs);
  for (const [f, n] of [[all.s, m.monofore], [all.n, m.monofore], [all.e, 3], [all.w, 1]]) {
    const step = f.span / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step, r = Math.min(step * 0.44, 1.7);
      arched(p, f, u, r, 2.4, 6, { keen: true, rise: r * 1.2, seg: fine ? 6 : 2, color: LIGHT, w: 0.05 });
      arched(p, f, u, r * 0.76, 2.4, 5.9, { keen: true, rise: r * 0.92, seg: fine ? 6 : 2, color: shade(STONE, 0.84), w: 0.09 });
      arched(p, f, u, r * 0.38, 4, 5.8, { keen: true, rise: r * 0.5, seg: fine ? 4 : 2, color: DARK, w: 0.13 });
    }
  }
  arched(p, all.e, all.e.span / 2, 1, 0, 3, { keen: true, rise: 1.3, seg: fine ? 5 : 2, color: WOOD, w: 0.18 });
  arched(p, all.s, all.s.span * 0.84, 0.6, 0, 2.2, { keen: true, rise: 0.7, seg: 2, color: WOOD, w: 0.18 });
  // la fascia con l'iscrizione e la merlatura traforata, un poco ingrandita
  for (const f of all) {
    box(p, ...(f === all.s ? [[-X - 0.08, X + 0.08], [wall - 1, wall - 0.6], [Z - 0.08, Z + 0.08]] : f === all.n ? [[-X - 0.08, X + 0.08], [wall - 1, wall - 0.6], [-Z - 0.08, -Z + 0.08]]
      : f === all.e ? [[X - 0.08, X + 0.08], [wall - 1, wall - 0.6], [-Z, Z]] : [[-X - 0.08, -X + 0.08], [wall - 1, wall - 0.6], [-Z, Z]]), LIGHT);
    const n = fine ? Math.round(f.span / 0.75) : 0;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * f.span / n, w = f.span / n * 0.4;
      p.quad(f(u - w, wall, 0), f(u + w, wall, 0), f(u + w * 0.5, wall + 0.9, 0), f(u - w * 0.5, wall + 0.9, 0), LIGHT);
    }
    if (!fine) p.quad(f(0, wall, 0), f(f.span, wall, 0), f(f.span, wall + 0.6, 0), f(0, wall + 0.6, 0), LIGHT);
  }
  // le tre cupole rosse sul loro basamento
  box(p, [-X + 0.9, X - 0.9], [wall, wall + 1.8], [-2.3, 2.3], shade(STONE, 0.92), { top: LIGHT });
  const r = 1.7, y = wall + 2.4, rise = H - y;
  for (let k = 0; k < m.cupole; k++) {
    const x = (k - 1) * 3.6, n = fine ? 12 : 8;
    drum(p, { x, z: 0, n, r0: r * 0.95, y0: wall + 1.8, y1: y, color: LIGHT, top: null });
    dome(p, { x, y, z: 0, n, profile: Array.from({ length: (fine ? 6 : 3) + 1 }, (_, i) => {
      const a = i / (fine ? 6 : 3) * Math.PI / 2;
      return [i === (fine ? 6 : 3) ? 0 : r * Math.cos(a), rise * Math.sin(a)];
    }), panel: RED, low: shade(RED, 0.82) });
  }
}, { turned: true });
