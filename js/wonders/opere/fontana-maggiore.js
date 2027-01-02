// fontana-maggiore: due vasche poligonali di marmo bianco e rosa una sull'altra, sopra i gradini tondi cinti dalla
// cancellata, e in cima la tazza di bronzo con le tre figure. Fronte libero: è tonda. I pezzi sono in parts.js.
import { TAU, box, columns, drum, pane, plate, shade, sides, wall, work } from "../parts.js";

export default work("fontana-maggiore", {
  vasca_bassa_m: 8.8, larghezza_m: 14, profondita_m: 14, altezza_m: 6.3, specchi_vasca_bassa: 25,
}, (p, fine, m) => {
  const STEP = "#d6cbb7", WHITE = "#e9e2d3", PINK = "#c99786", WATER = "#4f7c86", BRONZE = "#557064", IRON = "#3f3832";
  const R = m.larghezza_m / 2 / Math.cos(Math.PI / 32);
  // gradini tondi
  [[R, 0, 0.3], [6.3, 0.3, 0.55], [5.8, 0.55, 0.8], [5.3, 0.8, 1.05]].forEach(([r, y0, y1], k) =>
    drum(p, { n: fine || k === 0 ? 32 : 16, r0: r, y0, y1, color: shade(STEP, 0.92 + k * 0.035), low: shade(STEP, 0.76) }));

  // vasca: parete di fuori a specchi, orlo, parete di dentro e acqua
  const basin = (n, r, y0, y1, water) => {
    const out = sides(n, r), inn = sides(n, r - 0.35);
    out.forEach((f, k) => {
      wall(p, f, { y0, y1, color: WHITE, low: shade(WHITE, 0.82) });
      p.quad(f(0, y1), f(f.span, y1), inn[k](inn[k].span, y1), inn[k](0, y1), shade(WHITE, 1.06));
      wall(p, inn[k], { y0: water, y1, color: shade(WHITE, 0.72) });
    });
    plate(p, Array.from({ length: n }, (_, k) => { const [x, , z] = inn[k](0, 0); return [x, z]; }), water, WATER);
    return out;
  };
  // vasca bassa: 25 specchi, divisi dai pilastrini
  const low = basin(m.specchi_vasca_bassa, m.vasca_bassa_m / 2, 1.05, 2.3, 2.05);
  for (const f of low) {
    if (fine) {
      pane(p, f, f.span / 2, f.span * 0.33, 1.3, 2.05, shade(WHITE, 0.86), 0.03);
      columns(p, f, { n: 1, y0: 1.05, y1: 2.3, r: 0.07, w: 0.05, sides: 4, color: shade(WHITE, 1.05) });
    }
  }
  // le colonnine e il fusto che reggono la vasca alta
  drum(p, { n: fine ? 12 : 6, r0: 1.6, y0: 1.05, y1: 3.2, color: shade(PINK, 0.62), top: null });
  if (fine) for (let k = 0; k < 24; k++) {
    const a = (k + 0.5) / 24 * TAU;
    drum(p, { x: 2.55 * Math.sin(a), z: 2.55 * Math.cos(a), n: 4, r0: 0.13, y0: 2.05, y1: 3.2, color: WHITE, top: null });
  }
  // vasca alta: specchi di marmo rosa e statuine bianche
  const high = basin(12, 2.95, 3.2, 4.4, 4.2);
  for (const f of high) {
    pane(p, f, f.span / 2, f.span * (fine ? 0.4 : 0.36), 3.37, 4.2, PINK, 0.03);
    if (fine) for (const u of [0, f.span / 2]) {
      const [x, , z] = f(u, 0, 0.1);
      drum(p, { x, z, n: 5, r0: 0.17, r1: 0.1, y0: 3.3, y1: 4.2, color: shade(WHITE, 1.08), top: shade(WHITE, 1.1) });
    }
  }
  // fusto, tazza di bronzo e le tre figure
  drum(p, { n: fine ? 10 : 5, r0: 0.42, r1: 0.26, y0: 4.2, y1: 5.1, color: BRONZE, top: null });
  drum(p, { n: fine ? 14 : 8, r0: 0.35, r1: 1.15, y0: 5.1, y1: 5.45, color: BRONZE, low: shade(BRONZE, 0.7), top: shade(WATER, 0.9) });
  for (let k = 0; k < 3; k++) {
    const a = k / 3 * TAU + 0.4, [x, z] = [0.26 * Math.sin(a), 0.26 * Math.cos(a)];
    drum(p, { x, z, n: fine ? 6 : 4, r0: 0.25, r1: 0.14, y0: 5.45, y1: 6, color: shade(BRONZE, 1.05), top: null });
    drum(p, { x, z, n: fine ? 6 : 4, r0: 0.17, r1: 0, y0: 6, y1: m.altezza_m, color: shade(BRONZE, 1.12) });
  }
  // cancellata
  const F = 6.65, rail = sides(fine ? 32 : 16, F);
  for (const f of rail) {
    const a = f(0, 1.25), b = f(f.span, 1.25);
    p.quad(a, b, f(f.span, 1.38), f(0, 1.38), IRON);
    if (fine) for (let k = 0; k < 3; k++) {
      const [x, , z] = f((k + 0.5) / 3 * f.span, 0);
      box(p, [x - 0.035, x + 0.035], [0.3, 1.5], [z - 0.035, z + 0.035], IRON);
    }
  }
}, { turned: true });
