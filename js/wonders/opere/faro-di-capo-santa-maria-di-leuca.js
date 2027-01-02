// faro-di-capo-santa-maria-di-leuca: la torre bianca a otto lati, altissima e sottile, con la lanterna in cima, sopra la bassa
// casa bianca dei fanalisti. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, drum, faces, pane, work } from "../parts.js";

export default work("faro-di-capo-santa-maria-di-leuca", {
  larghezza_m: 24.6, profondita_m: 17.6, altezza_m: 48.6, lati: 8,
}, (p, fine, m) => {
  const WHITE = "#eeece4", SHADE = "#d5d2c8", ROOF = "#cfcabb", GREEN = "#39614a", GLASS = "#3e5566", METAL = "#55595c", DARK = "#33383b";
  const X = 12, Z = 8.5, H = 9.6, top = m.altezza_m, n = m.lati;

  // la casa a due piani con le persiane verdi e il cornicione
  box(p, [-X, X], [0, H - 0.7], [-Z, Z], WHITE, { low: SHADE, top: null });
  box(p, [-X - 0.3, X + 0.3], [H - 0.7, H], [-Z - 0.3, Z + 0.3], WHITE, { low: SHADE, top: ROOF });
  const f = faces([-X, X], [-Z, Z]);
  for (const g of f) {
    const k = Math.round(g.span / 4.6);
    for (let i = 0; i < k; i++) {
      const u = (i + 0.5) * g.span / k;
      pane(p, g, u, 0.65, 5.3, 7.7, GREEN);
      pane(p, g, u, 0.7, i === (k >> 1) ? 0 : 1.2, 3.6, i === (k >> 1) ? DARK : GREEN);
    }
    if (fine) { pane(p, g, g.span / 2, g.span / 2, 4.5, 4.8, SHADE, 0.12); pane(p, g, g.span / 2, g.span / 2, 0, 0.6, SHADE, 0.12); }
  }

  // lo zoccolo della torre, il fusto rastremato, la galleria, la lanterna e la cupoletta
  drum(p, { n, r0: 4.5, y0: H, y1: 12.6, color: WHITE, top: null });
  drum(p, { n, r0: 4.8, y0: 12.6, y1: 13.3, color: WHITE, low: SHADE, top: ROOF });
  drum(p, { n, r0: 3.7, r1: 2.85, y0: 13.3, y1: 40.6, color: WHITE, low: SHADE, top: null });
  drum(p, { n, r0: 2.9, r1: 3.9, y0: 40.6, y1: 42, color: WHITE, low: SHADE, top: null });
  drum(p, { n, r0: 4, y0: 42, y1: 42.7, color: WHITE, top: ROOF });
  drum(p, { n: fine ? 12 : 8, r0: 2, y0: 42.7, y1: 43.4, color: WHITE, top: null });
  drum(p, { n: fine ? 12 : 8, r0: 1.9, y0: 43.4, y1: 45.9, color: GLASS, low: DARK, top: null });
  drum(p, { n: fine ? 12 : 8, r0: 2.15, r1: 0.4, y0: 45.9, y1: 47.8, color: METAL, low: DARK, top: METAL });
  drum(p, { n: 4, r0: 0.3, r1: 0.1, y0: 47.8, y1: top, color: DARK });
  if (fine) {
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * Math.PI * 2, [x, z] = [3.7 * Math.sin(a), 3.7 * Math.cos(a)];
      box(p, [x - 0.07, x + 0.07], [42.7, 44], [z - 0.07, z + 0.07], METAL);
    }
    drum(p, { n: 16, r0: 3.8, y0: 43.85, y1: 44.05, color: METAL, top: null });
    for (let k = 0; k < 12; k++) {
      const a = (k + 0.5) / 12 * Math.PI * 2, [x, z] = [1.9 * Math.sin(a), 1.9 * Math.cos(a)];
      box(p, [x - 0.06, x + 0.06], [43.4, 45.9], [z - 0.06, z + 0.06], WHITE);
    }
    for (const y of [17, 24, 31, 37]) box(p, [-0.35, 0.35], [y, y + 1], [3.2 - (y - 13) * 0.027, 3.5 - (y - 13) * 0.027], DARK);
  }
}, { turned: true });
