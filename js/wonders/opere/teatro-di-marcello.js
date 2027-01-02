// Teatro di Marcello come si vede oggi: la facciata curva con due ordini di grandi arcate di travertino, e sopra il palazzo
// di mattoni con due file di finestre e il tetto.
import { arcade, band, box, columns, line, pane, shade, wall, work } from "../parts.js";

const STONE = "#d6ccb6", OCHRE = "#bd9a66", BRICK = "#9b765a", TRIM = "#ddd0b6", TILE = "#a9674f", GLASS = "#44505c";

export default work("teatro-di-marcello", {
  larghezza_m: 78, profondita_m: 31, altezza_m: 32, altezza_arcate_m: 20, arcate: 15, ordini: 2,
}, (p, fine, m) => {
  const R = 58.3, HALF = Math.asin((m.larghezza_m - 0.8) / 2 / R), Z = R + 0.85 - m.profondita_m / 2, IN = (Z - m.profondita_m / 2) / Math.cos(HALF), A = m.altezza_arcate_m, H = m.altezza_m;
  // un arco di cerchio attorno al centro della cavea: u in metri sulla facciata, w verso fuori
  const curve = r => Object.assign((u, y, w = 0) => { const a = u / R - HALF; return [(r + w) * Math.sin(a), y, (r + w) * Math.cos(a) - Z]; }, { span: 2 * HALF * R });
  const front = curve(R), span = front.span, bay = span / m.arcate, old = 12 * bay, roman = [[0, old, STONE, 12], [old, span, OCHRE, m.arcate - 12]];
  for (const [u0, u1, color, n] of roman) for (let k = 0; k < m.ordini; k++) {
    const y0 = k * A / m.ordini, y1 = y0 + A / m.ordini;
    arcade(p, front, { u0, u1, n, y0, y1: y1 - 1.3, open: 0.64, sill: y0 + (k ? 0.9 : 0), spring: y0 + 5.4, rise: bay * 0.32, seg: fine ? 5 : 2,
      depth: fine ? 2.6 : 0, color, dark: "#2f241b" });
    band(p, front, { u0, u1, n, y0: y1 - 1.3, y1, out: 0.55, color: shade(color, 1.04) });
    if (fine) columns(p, front, { u0, u1, n, last: u1 === span, y0, y1: y1 - 1.3, r: 0.75, w: 0.1, sides: 6, half: true, color: shade(color, 1.07) });
  }
  // il palazzo sopra le arcate: facciata di mattoni un filo indietro, finestre su due file, cornicione e tetto
  const n = fine ? 30 : 15, inner = curve(IN), top = H - 2.4;
  wall(p, front, { n, y0: A, y1: top, w: -0.4, color: BRICK, low: shade(BRICK, 0.9) });
  band(p, front, { n, y0: top - 0.7, y1: top, out: 0.5, w: -0.4, color: TRIM });
  for (const [count, y0, y1, half] of [[fine ? 13 : 6, 22.2, 24.8, 0.75], [fine ? 17 : 7, 26.5, 27.9, 0.55]]) {
    for (let i = 0; i < count; i++) {
      const u = (i + 0.5) * span / count;
      if (fine) pane(p, front, u, half + 0.3, y0 - 0.3, y1 + 0.4, TRIM, -0.3);
      pane(p, front, u, half, y0, y1, GLASS, -0.22);
    }
  }
  // dietro, verso la cavea: il muro del palazzo con le sue finestre
  wall(p, inner, { n: fine ? 14 : 6, y0: 0, y1: top, color: shade(BRICK, 0.92) });
  if (fine) for (const y of [7, 13, 22, 26.5]) for (let i = 0; i < 11; i++) pane(p, inner, (i + 0.5) * span / 11, 0.6, y, y + 1.8, GLASS, -0.08);
  // le testate
  for (const u of [0, span]) {
    const [a, , b] = front(u, 0), [c, , d] = inner(u, 0), f = line(...(u ? [[a, b], [c, d]] : [[c, d], [a, b]]));
    wall(p, f, { y0: 0, y1: top, color: shade(BRICK, 1.04) });
  }
  // il tetto a due falde che segue la curva
  const ridge = curve((R + IN) / 2), steps = fine ? 20 : 15;
  for (let k = 0; k < steps; k++) {
    const [a, b] = [k / steps * span, (k + 1) / steps * span], dim = shade(TILE, 0.84);
    p.quad(front(a, top, 0.1), front(b, top, 0.1), ridge(b, H - 0.9), ridge(a, H - 0.9), [dim, dim, TILE, TILE]);
    p.quad(ridge(a, H - 0.9), ridge(b, H - 0.9), inner(b, top, -0.1), inner(a, top, -0.1), dim);
  }
  for (const u of [0, span]) p.tri(front(u, top), ridge(u, H - 0.9), inner(u, top), shade(BRICK, 1.04));
  // comignoli e abbaini sul colmo
  for (const t of fine ? [0.06, 0.24, 0.31, 0.52, 0.7, 0.9] : [0.24, 0.7]) {
    const [x, , z] = ridge(t * span, 0);
    box(p, [x - 0.8, x + 0.8], [H - 1.6, H], [z - 0.8, z + 0.8], BRICK, { top: TILE });
  }
  // lo sperone inclinato che regge il capo di ponente
  const [x0, , z0] = front(0, 0), [x1, , z1] = inner(0, 0), out = -m.larghezza_m / 2;
  const a = [x0, 0, z0], b = [x1, 0, z1], high = 19, c = [x0, high, z0], d = [x1, high, z1], e = [out, 0, z0 - 1.5], f = [out, 0, z1 + 3];
  p.quad(e, c, d, f, "#a88166");
  p.tri(a, c, e, shade(BRICK, 1.06));
  p.tri(b, f, d, shade(BRICK, 0.9));
}, { turned: true });
