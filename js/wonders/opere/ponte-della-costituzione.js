// ponte-della-costituzione: l'arco lungo e ribassato d'acciaio rosso, con le costole sotto, il bordo di pietra bianca e i parapetti
// di vetro, fra due spalle di pietra sul Canal Grande. Di fianco verso sud. I pezzi comuni sono in parts.js.
import { box, lerp, plate, shade, WATER, work } from "../parts.js";

export default work("ponte-della-costituzione", {
  lunghezza_m: 94, larghezza_m: 9.38, altezza_m: 10.4, campata_m: 81,
}, (p, fine, m) => {
  const RED = "#d8442f", DARK = "#8e2a20", WHITE = "#eee9dd", GLASS = "#a9cfd0", RAIL = "#6b5632", STONE = "#d8d1c2", STEP = "#8f938c";
  const L = m.lunghezza_m / 2, S = m.campata_m / 2, peak = m.altezza_m - 1.12;
  const t = (x, a) => (x / a) ** 2;
  const deck = x => lerp(peak, 3.2, t(x, L));
  const half = x => lerp(m.larghezza_m, 5.58, t(x, L)) / 2;
  const belly = x => lerp(peak - 2.3, 0.9, t(x, S));

  const n = fine ? 40 : 14;
  for (let k = 0; k < n; k++) {
    const a = -L + k * 2 * L / n, b = a + 2 * L / n;
    const [ya, yb, wa, wb] = [deck(a), deck(b), half(a), half(b)];
    // l'impalcato: i gradini chiari e scuri
    p.quad([a, ya, wa], [b, yb, wb], [b, yb, -wb], [a, ya, -wa], k % 2 ? STEP : shade(STEP, 1.18));
    for (const s of [-1, 1]) {
      const at = (x, y, w, out = 0) => [x, y, s * (w + out)];
      p.quad(at(a, ya - 0.55, wa), at(b, yb - 0.55, wb), at(b, yb, wb), at(a, ya, wa), WHITE);
      // il parapetto di vetro e il corrimano
      p.quad(at(a, ya, wa, -0.15), at(b, yb, wb, -0.15), at(b, yb + 0.9, wb, -0.15), at(a, ya + 0.9, wa, -0.15), GLASS);
      p.quad(at(a, ya + 0.9, wa, -0.15), at(b, yb + 0.9, wb, -0.15), at(b, yb + 1.12, wb, -0.15), at(a, ya + 1.12, wa, -0.15), RAIL);
    }
  }
  // l'arco d'acciaio: fianchi rossi, il filo scuro in basso e le costole
  const r = fine ? 32 : 12;
  for (let k = 0; k < r; k++) {
    const a = -S + k * 2 * S / r, b = a + 2 * S / r;
    for (const s of [-1, 1]) {
      const za = s * (half(a) - 0.4), zb = s * (half(b) - 0.4);
      p.quad([a, belly(a), za], [b, belly(b), zb], [b, deck(b) - 0.55, zb], [a, deck(a) - 0.55, za], RED);
      p.quad([a, belly(a) - 0.5, za], [b, belly(b) - 0.5, zb], [b, belly(b), zb], [a, belly(a), za], DARK);
    }
  }
  if (fine) for (let x = -S + 2.5; x < S; x += 2.8) for (const s of [-1, 1]) {
    const z = s * (half(x) - 0.3);
    p.quad([x, belly(x), z], [x + 0.6, belly(x + 0.6), z], [x + 0.6, deck(x + 0.6) - 0.55, z], [x, deck(x) - 0.55, z], DARK);
  }
  // le spalle di pietra, a scalini fino alle rive
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    box(p, span(S - 1.5, S + 2.5), [0, 2.6], [-3.6, 3.6], STONE);
    box(p, span(S + 2.5, L - 1.5), [0, 2.4], [-3.1, 3.1], STONE);
    box(p, span(L - 1.5, L), [0, 3.2 - 0.55], [-2.8, 2.8], STONE, { top: WHITE });
  }
  p.land(() => {
    plate(p, [[-S + 1, 14], [S - 1, 14], [S - 1, -14], [-S + 1, -14]], 0.2, WATER);
    for (const s of [-1, 1]) box(p, s < 0 ? [-L, -S + 1] : [S - 1, L], [0, 0.9], [-14, 14], "#c3b8a5");
  });
}, { turned: true });
