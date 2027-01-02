// Il palazzo rosso coi riquadri crema, le persiane bianche dei due piani nobili, le balaustre e il tetto di ardesia con gli abbaini.
import { band, box, faces, pane, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const RED = "#bf5a45", CREAM = "#dcbf8b", WHITE = "#e9e5da", SLATE = "#6f747b", GLASS = "#3f3a38", GREEN = "#2f4a3a";

export default work("palazzo-rosso-genova", {
  larghezza_m: 26.1, profondita_m: 29.1, altezza_m: 32, campate: 7,
}, (p, fine, form) => {
  const lip = 0.65, W = form.larghezza_m / 2 - lip, D = form.profondita_m / 2 - lip, H = form.altezza_m, E = H - 5, n = form.campate;
  const court = 4.5;

  // muri, dal basso più scuro, e cornicioni
  const fronts = faces([-W, W], [-D, D]);
  fronts.forEach((f, side) => {
    wall(p, f, { y0: 0, y1: E, color: RED, low: shade(RED, 0.84) });
    const step = f.span / n;
    band(p, f, { y0: 14.6, y1: 15.4, out: 0.3, color: shade(RED, 1.12) });
    band(p, f, { y0: E - 0.7, y1: E, out: lip, color: shade(RED, 1.05) });
    // parapetto crema sopra la gronda, a denti
    band(p, f, { y0: E, y1: E + 1.1, out: lip * 0.8, color: CREAM });
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step, small = k >= 2 && k < n - 2;
      // piani nobili: finestre alte, quello di sopra con le persiane bianche aperte
      pane(p, f, u, step * 0.19, 16.2, 21.4, fine ? GLASS : shade(WHITE, 0.86), 0.09);
      pane(p, f, u, step * 0.19, 7.4, 12, GLASS, 0.09);
      if (!fine) band(p, f, { u0: u - step * 0.4, u1: u + step * 0.4, y0: 15.4, y1: 16.4, out: 0.5, color: WHITE });
      if (fine) for (const s of [-1, 1]) pane(p, f, u + s * step * 0.31, step * 0.11, 16.2, 21.4, WHITE, 0.14);
      if (!fine) continue;
      pane(p, f, u, step * 0.22, E - 3.5, E - 1.3, small ? WHITE : GREEN, 0.1);
      if (small) pane(p, f, u, step * 0.17, E - 3.2, E - 1.6, GLASS, 0.16);
      pane(p, f, u, step * 0.2, 12.9, 14.3, small ? WHITE : GREEN, 0.1);
      if (small) pane(p, f, u, step * 0.15, 13.1, 14.1, GLASS, 0.16);
      // timpani e mascheroni rossi sopra le finestre
      p.tri(f(u - step * 0.36, 21.9, 0.18), f(u + step * 0.36, 21.9, 0.18), f(u, 23.2, 0.18), shade(RED, 0.82));
      pane(p, f, u, step * 0.24, 12.1, 12.6, shade(RED, 0.72), 0.18);
      // balaustre di marmo
      for (const y of [15.4, 6.3]) band(p, f, { u0: u - step * 0.4, u1: u + step * 0.4, y0: y, y1: y + 1, out: 0.5, color: WHITE });
      if (side === 0 && k === (n - 1) / 2) continue;
      pane(p, f, u, step * 0.2, 1.6, 4.8, GLASS, 0.09);
    }
    // lesene crema fra le campate
    for (let k = 0; k <= n; k++) {
      const u = Math.max(0.5, Math.min(f.span - 0.5, k * step));
      pane(p, f, u, 0.28, 0.8, 14.4, CREAM, 0.07);
      pane(p, f, u, 0.28, 16, E - 0.9, CREAM, 0.07);
    }
  });
  // portale sul fronte
  const f = fronts.s, mid = f.span / 2;
  pane(p, f, mid, 2.1, 0, 5.4, CREAM, 0.16);
  arched(p, f, mid, 1.2, 0, 3.6, { rise: 0.6, seg: fine ? 4 : 2, color: "#2a211d", w: 0.22 });

  // tetto a padiglione di ardesia attorno al cortile
  const y0 = E + 0.6, ring = (x, z, y) => [[-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]];
  const outer = ring(W, D, y0), ridge = ring(W - 6, D - 6.5, H), inner = ring(court, court, y0);
  for (let k = 0; k < 4; k++) {
    const j = (k + 1) % 4, tone = shade(SLATE, k % 2 ? 0.86 : 1);
    p.quad(outer[k], outer[j], ridge[j], ridge[k], [shade(tone, 0.82), shade(tone, 0.82), tone, tone]);
    p.quad(ridge[k], ridge[j], inner[j], inner[k], shade(tone, 0.92));
  }
  for (const g of faces([-court, court], [-court, court])) wall(p, g, { y0: 0, y1: y0, color: CREAM });
  box(p, [-court, court], [0, 0.4], [-court, court], "#c9c2b2");
  // abbaini
  for (const x of fine ? [-6.4, -2.7, 0, 2.7, 6.4] : [-4, 0, 4]) {
    box(p, [x - 0.75, x + 0.75], [E + 2, E + 3.6], [D - 4, D - 2.3], CREAM, { top: shade(SLATE, 0.8) });
    if (fine) pane(p, faces([x - 0.75, x + 0.75], [D - 4, D - 2.3]).s, 0.75, 0.4, E + 2.5, E + 3.2, GLASS, 0.06);
  }
}, { turned: true });
