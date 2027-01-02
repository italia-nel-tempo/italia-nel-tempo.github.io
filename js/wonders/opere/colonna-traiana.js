// Colonna Traiana: il fusto di marmo avvolto dal fregio a spirale, sull'alto piedistallo, col capitello quadrato e la statua di bronzo.
import { box, drum, faces, jitter, pane, shade, work, TAU } from "../parts.js";

const MARBLE = "#dcd2bc", TRIM = "#ebe3cf", BAND = "#7f7055", SUNK = "#a89a7d", BRONZE = "#43584c", IRON = "#3f3a33";

export default work("colonna-traiana", {
  lato_x_m: 5.5, lato_z_m: 5.5, altezza_m: 39.86, diametro_m: 3.83, piedistallo_m: 6.16, giri: 17,
}, (p, fine, m) => {
  const W = m.lato_x_m / 2, D = m.lato_z_m / 2, H = m.altezza_m, PED = m.piedistallo_m, R = m.diametro_m / 2;
  const FOOT = PED + 1.1, NECK = 33.2, TOP = 35.07, n = fine ? 20 : 8;
  // piedistallo: zoccolo, dado con le cataste d'armi, cornice
  box(p, [-W, W], [0, 0.8], [-D, D], shade(MARBLE, 0.82), { low: shade(MARBLE, 0.7) });
  box(p, [-W + 0.35, W - 0.35], [0.8, PED - 0.65], [-D + 0.35, D - 0.35], MARBLE, { low: shade(MARBLE, 0.8), top: null });
  box(p, [-W + 0.1, W - 0.1], [PED - 0.65, PED], [-D + 0.1, D - 0.1], TRIM, { low: shade(TRIM, 0.68) });
  const f = faces([-W + 0.35, W - 0.35], [-D + 0.35, D - 0.35]), c = f.s.span / 2;
  if (fine) for (const [g, k] of [[f.e, 1], [f.n, 2], [f.w, 3]]) for (let i = 0; i < 30; i++) {
    const u = 0.4 + jitter(k * 40 + i) * (g.span - 0.8), y = 1.1 + jitter(k * 70 + i * 3) * 3.6;
    pane(p, g, u, 0.15 + jitter(i * 5 + k) * 0.2, y, y + 0.25 + jitter(i * 11) * 0.3, i % 2 ? SUNK : TRIM, 0.04 + (i % 3) * 0.01);
  }
  // sul lato sud la porta, l'iscrizione e le due vittorie
  pane(p, f.s, c, 0.6, 0.8, 2.5, IRON, 0.05);
  pane(p, f.s, c, 1.5, 3.1, 4.7, TRIM, 0.04);
  if (fine) {
    for (let k = 0; k < 4; k++) pane(p, f.s, c, 1.3 - (k % 2) * 0.15, 4.35 - k * 0.36, 4.52 - k * 0.36, BAND, 0.07);
    for (const s of [-1, 1]) p.tri(f.s(c + s * 2.2, 4.8, 0.05), f.s(c + s * 1.55, 4.4, 0.05), f.s(c + s * 2, 2.6, 0.05), SUNK);
  }
  // la corona d'alloro alla base e il fusto rastremato
  drum(p, { n, r0: R * 1.2, r1: R * 1.34, y0: PED, y1: PED + 0.55, color: TRIM, low: shade(TRIM, 0.7), top: null });
  drum(p, { n, r0: R * 1.34, r1: R * 1.06, y0: PED + 0.55, y1: FOOT, color: shade(TRIM, 0.95), top: null });
  const radius = y => R * (1 - 0.12 * (y - FOOT) / (NECK - FOOT));
  const at = (k, y, out = 0) => { const a = (k - 0.5) * TAU / n; return [(radius(y) + out) * Math.sin(a), y, (radius(y) + out) * Math.cos(a)]; };
  drum(p, { n, r0: R, r1: radius(NECK), y0: FOOT, y1: NECK, color: MARBLE, low: shade(MARBLE, 0.82), top: null });
  // il fregio: il nastro scuro che sale a elica e, fra un giro e l'altro, le figure a piccole macchie
  const pitch = (NECK - FOOT - 0.4) / m.giri, thick = fine ? 0.3 : 0.4;
  for (let i = 0; i < m.giri * n; i++) {
    const [a, b] = [FOOT + pitch * i / n, FOOT + pitch * (i + 1) / n];
    p.quad(at(i, a, 0.04), at(i + 1, b, 0.04), at(i + 1, b + thick, 0.04), at(i, a + thick, 0.04), BAND);
    if (!fine) continue;
    const y = a + thick + 0.12 + jitter(i * 7) * 0.2, wide = 0.28 + jitter(i * 3) * 0.3;
    p.quad(at(i + 0.1, y, 0.03), at(i + 0.1 + wide, y, 0.03), at(i + 0.1 + wide, y + 0.65, 0.03), at(i + 0.1, y + 0.65, 0.03), jitter(i) < 0.5 ? SUNK : TRIM);
  }
  // capitello: l'echino a ovoli, l'abaco quadrato, la ringhiera
  drum(p, { n, r0: radius(NECK) * 1.02, r1: 2.35, y0: NECK, y1: TOP - 0.8, color: shade(MARBLE, 0.9), low: shade(MARBLE, 0.6), top: null });
  if (fine) for (let k = 0; k < n; k++) p.tri(at(k, NECK + 0.15, 0.05), at(k + 1, NECK + 0.15, 0.05), at(k + 0.5, TOP - 1, 0.65), SUNK);
  box(p, [-2.55, 2.55], [TOP - 0.8, TOP], [-2.55, 2.55], TRIM, { low: shade(TRIM, 0.7) });
  if (fine) for (const g of faces([-2.45, 2.45], [-2.45, 2.45])) {
    pane(p, g, g.span / 2, g.span / 2, TOP + 0.95, TOP + 1.1, IRON, 0);
    for (let u = 0.05; u <= g.span; u += 0.49) pane(p, g, u, 0.05, TOP, TOP + 1, IRON, 0);
  }
  // il tamburo con la sua porta, la cupoletta e la statua
  drum(p, { n: fine ? 14 : 6, r0: 1.45, y0: TOP, y1: TOP + 1.25, color: MARBLE, top: null });
  drum(p, { n: fine ? 14 : 6, r0: 1.55, r1: 0.65, y0: TOP + 1.25, y1: TOP + 2, color: TRIM });
  if (fine) pane(p, faces([-1.45, 1.45], [-1.45, 1.45]).s, 1.45, 0.35, TOP, TOP + 1, IRON, 0.02);
  const FEET = TOP + 2;
  drum(p, { n: fine ? 8 : 4, r0: 1.0, r1: 0.62, y0: FEET, y1: H - 0.85, color: BRONZE, top: null });
  drum(p, { n: fine ? 8 : 4, r0: 0.75, r1: 0.3, y0: H - 0.95, y1: H - 0.6, color: shade(BRONZE, 1.1), top: null });
  drum(p, { n: fine ? 8 : 4, r0: 0.46, r1: 0.38, y0: H - 0.65, y1: H, color: shade(BRONZE, 1.15) });
  if (fine) box(p, [0.8, 1], [FEET + 0.6, H - 0.15], [0.2, 0.4], BRONZE);
}, { turned: true });
