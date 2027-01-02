// battistero-di-san-giovanni-firenze: l'ottagono di marmo bianco riquadrato di verde, coi cantoni a fasce, le tre arcate
// per lato, l'attico e il tetto bianco a piramide con la lanterna; a ovest la scarsella. Sta come nel mondo. Le regole di
// WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, drum, ghiera, light, line, moved, pane, plate, shade, sides, wall, band, work } from "../parts.js";

export default work("battistero-di-san-giovanni-firenze", {
  larghezza_m: 34, est_ovest_m: 38, altezza_m: 35, lati: 8,
}, (p, fine, m) => p.within(moved(2, 0, 0), () => {
  const WHITE = "#f1ede2", GREEN = "#4f6a5c", ROOF = "#e4e0d4", DARK = "#3b3a38", GOLD = "#e0ad3c", BRONZE = "#7a6a3e";
  const n = m.lati, R = (m.larghezza_m / 2 - 0.7) / Math.cos(Math.PI / n);
  box(p, [-21, -15], [0, 12], [-6.6, 6.6], WHITE, { low: shade(WHITE, 0.75), top: null });
  // la scarsella: fasce verdi, frontone e tetto
  const w0 = line([-21, -6.6], [-21, 6.6]);
  for (const g of [w0, line([-21, 6.6], [-16, 6.6]), line([-16, -6.6], [-21, -6.6])]) {
    for (const y of [0.6, 6.4, 11]) p.quad(g(0, y, 0.08), g(g.span, y, 0.08), g(g.span, y + 0.7, 0.08), g(0, y + 0.7, 0.08), GREEN);
  }
  p.quad([-21, 12, -6.6], [-21, 12, 0], [-15, 14.6, 0], [-15, 12, -6.6], ROOF);
  p.quad([-21, 12, 6.6], [-21, 12, 0], [-15, 14.6, 0], [-15, 12, 6.6], shade(ROOF, 0.88));
  p.tri([-21, 12, -6.6], [-21, 12, 6.6], [-21, 14.6, 0], WHITE);

  sides(n, R).forEach((f, k) => {
    const L = f.span;
    const strip = (u0, u1, y0, y1, color, w = 0.08) => p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), color);
    // riquadro di marmo bianco col bordo verde
    const inlay = (u, half, y0, y1) => { strip(u - half, u + half, y0, y1, GREEN, 0.1); strip(u - half + 0.35, u + half - 0.35, y0 + 0.35, y1 - 0.35, WHITE, 0.2); };
    wall(p, f, { y0: 0, y1: 25, color: WHITE, low: shade(WHITE, 0.78) });
    // cantoni a fasce bianche e verdi
    for (let y = 0.6; y < 20; y += fine ? 1.5 : 5) for (const [u0, u1] of [[0, 1.5], [L - 1.5, L]]) strip(u0, u1, y, y + (fine ? 0.75 : 2.2), GREEN, 0.14);
    const bay = (L - 3) / 3;
    for (let i = 0; i < 3; i++) {
      const u = 1.5 + (i + 0.5) * bay;
      if (fine) {
        inlay(u, bay * 0.42, 0.9, 5.4);
        inlay(u, bay * 0.42, 6, 10.6);
        ghiera(p, f, u, bay * 0.38, 17.2, { seg: 6, edge: 0.55, foot: 11.6, color: GREEN });
        light(p, f, u, 0.65, 13.6, 16.2, { color: DARK, frame: WHITE, edge: 0.35, seg: 2 });
        inlay(u, bay * 0.4, 21, 24.2);
        strip(u - 0.16, u + 0.16, 21.4, 23.8, GREEN, 0.3);
      } else if (k % 2 === 0) { inlay(u, bay * 0.42, 1, 10.4); inlay(u, bay * 0.4, 21, 24.2); light(p, f, u, bay * 0.34, 12, 17, { color: shade(GREEN, 1.2), w: 0.1, seg: 2 }); }
    }
    strip(0, L, 11, 11.7, GREEN, 0.18);
    band(p, f, { u0: -0.25, u1: L + 0.25, y0: 19.6, y1: 20.5, out: 0.6, color: WHITE });
    strip(0, L, 19, 19.6, GREEN, 0.18);
    band(p, f, { u0: -0.25, u1: L + 0.25, y0: 24.6, y1: 25.4, out: 0.7, color: WHITE });
    // le porte di bronzo a sud, est e nord
    if (k === 0 || k === 2 || k === 4) {
      strip(L / 2 - 2.5, L / 2 + 2.5, 0, 8.4, WHITE, 0.3);
      strip(L / 2 - 1.8, L / 2 + 1.8, 0, 7.2, k === 2 ? GOLD : BRONZE, 0.4);
    }
  });
  // tetto a piramide di marmo bianco, poi la lanterna con la palla dorata
  drum(p, { n, r0: R + 0.4, r1: 3.2, y0: 25.4, y1: 31, color: ROOF, low: shade(ROOF, 0.86), top: ROOF });
  if (fine) sides(n, 1).forEach((_, k) => {
    const a = (k - 0.5) * Math.PI * 2 / n, at = (r, y, e) => [r * Math.sin(a) + e * Math.cos(a), y, r * Math.cos(a) - e * Math.sin(a)];
    p.quad(at(R + 0.5, 25.5, -0.25), at(R + 0.5, 25.5, 0.25), at(3.2, 31.1, 0.25), at(3.2, 31.1, -0.25), shade(ROOF, 0.72));
  });
  drum(p, { n, r0: 2.3, y0: 31, y1: 32.4, color: WHITE, top: null });
  sides(n, 1.9).forEach(f => { wall(p, f, { y0: 31, y1: 33.2, color: WHITE }); pane(p, f, f.span / 2, 0.42, 31.6, 33, DARK, 0.1); });
  drum(p, { n, r0: 2.4, r1: 0.35, y0: 33.2, y1: 34, color: ROOF });
  drum(p, { n: 6, r0: 0.25, r1: 0.7, y0: 34, y1: 34.5, color: GOLD, top: null });
  drum(p, { n: 6, r0: 0.7, r1: 0, y0: 34.5, y1: m.altezza_m, color: GOLD });
}), { turned: false });
