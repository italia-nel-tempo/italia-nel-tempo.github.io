// mose: la schiera di paratoie gialle alzate, inclinate, fra due spalle di cemento con le loro cabine, il mare davanti e la laguna
// dietro, più bassa. Mare a sud. I pezzi comuni sono in parts.js.
import { box, drum, faces, jitter, light, pane, plate, shade, WATER, work } from "../parts.js";

export default work("mose", {
  larghezza_m: 156, profondita_m: 52, altezza_m: 13, paratoie: 6, larghezza_paratoia_m: 20,
}, (p, fine, m) => {
  const YELLOW = "#ffd21f", FOLD = "#dca50f", CONCRETE = "#c3c1ba", DARK = "#55534e", WHITE = "#eceae2", RED = "#b0433a", LAGOON = "#4f7d84", FOAM = "#d7e6e8";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, n = m.paratoie, w = m.larghezza_paratoia_m, gap = 0.9, run = n * w + (n - 1) * gap, x0 = -run / 2;

  // le paratoie: cassoni inclinati con la cerniera verso il mare e la testa verso la laguna, ognuna un poco diversa
  for (let k = 0; k < n; k++) {
    const a = x0 + k * (w + gap), b = a + w, y = 8.2 + (jitter(k) - 0.5) * 1.2, zf = 6, zt = -3.5, thick = 3.6;
    p.quad([a, 0, zf], [b, 0, zf], [b, y, zt], [a, y, zt], [FOLD, FOLD, YELLOW, YELLOW]);
    p.quad([a, y, zt], [b, y, zt], [b, y - 0.4, zt - thick], [a, y - 0.4, zt - thick], shade(YELLOW, 1.15));
    p.quad([a, 0, zf - thick - 2], [b, 0, zf - thick - 2], [b, y - 0.4, zt - thick], [a, y - 0.4, zt - thick], FOLD);
    for (const x of [a, b]) p.quad([x, 0, zf], [x, y, zt], [x, y - 0.4, zt - thick], [x, 0, zf - thick - 2], shade(FOLD, 0.8));
    // i due occhi di sollevamento e la riga bagnata
    const on = (u, s, out = 0.08) => [u, y * s + out, zf + (zt - zf) * s + out];
    for (const u of [a + 4, b - 4]) p.quad(on(u - 1, 0.72), on(u + 1, 0.72), on(u + 1, 0.86), on(u - 1, 0.86), DARK);
    p.quad(on(a, 0.02), on(b, 0.02), on(b, 0.2), on(a, 0.2), "#8f7a22");
    if (fine) for (const u of [a + w / 3, a + 2 * w / 3]) p.quad(on(u - 0.25, 0.2), on(u + 0.25, 0.2), on(u + 0.25, 1), on(u - 0.25, 1), FOLD);
  }
  // le spalle di cemento, con la cabina bianca dal tetto rosso e il fanale
  for (const s of [-1, 1]) {
    const xa = s < 0 ? -X : run / 2 + 1, xb = s < 0 ? -run / 2 - 1 : X, c = (xa + xb) / 2;
    box(p, [xa, xb], [0, 6], [-11, 11], CONCRETE, { low: DARK, top: shade(CONCRETE, 1.1) });
    for (const f of faces([xa, xb], [-11, 11])) {
      pane(p, f, f.span / 2, f.span / 2, 0.3, 1.5, DARK, 0.06);
      if (fine) for (let u = 3; u < f.span - 1; u += 4) pane(p, f, u, 0.2, 1.5, 6, shade(CONCRETE, 0.8), 0.07);
    }
    box(p, [c - 4, c + 4], [6, 9.4], [-6, 1], WHITE);
    box(p, [c - 4.4, c + 4.4], [9.4, 10.2], [-6.4, 1.4], RED);
    for (const f of faces([c - 4, c + 4], [-6, 1])) for (let i = 0; i < 3; i++) light(p, f, (i + 0.5) * f.span / 3, 0.7, 7, 8.6, { rise: 0, color: DARK, seg: 1 });
    drum(p, { x: c, z: 6, n: fine ? 8 : 4, r0: 1, r1: 0.6, y0: 6, y1: 11.5, color: WHITE });
    drum(p, { x: c, z: 6, n: fine ? 8 : 4, r0: 0.9, r1: 0, y0: 11.5, y1: m.altezza_m, color: s < 0 ? RED : "#3f8a5a" });
  }
  p.land(() => {
    plate(p, [[-X, Z], [X, Z], [X, 1], [-X, 1]], 0.5, WATER);
    plate(p, [[-X, 1], [X, 1], [X, -Z], [-X, -Z]], 0.3, LAGOON);
    for (let k = 0; k < n; k++) {
      const a = x0 + k * (w + gap);
      p.quad([a, 0.6, 7.2], [a + w, 0.6, 7.2], [a + w, 0.6, 5.4], [a, 0.6, 5.4], FOAM);
    }
  });
}, { turned: true });
