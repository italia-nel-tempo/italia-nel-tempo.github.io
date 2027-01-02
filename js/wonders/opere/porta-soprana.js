// Due torri tonde merlate, alte e uguali, con l'arco a sesto acuto basso in mezzo.
import { box, jitter, line, pane, prism, shade, work, bow } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#bfb094", PALE = "#ded5c0", DARK = "#2b241d";

export default work("porta-soprana", {
  larghezza_m: 19, profondita_m: 7.3, altezza_m: 32, torri: 2, luce_arco_m: 5,
}, (p, fine, form) => {
  const W = form.larghezza_m / 2, D = form.profondita_m / 2, H = form.altezza_m;
  const lip = 0.3, R = W - 6.15 - lip, cz = D - R - lip, n = fine ? 12 : 6;
  // torre: fronte tondo, dietro piatta
  const plan = (x, r, back) => [...Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (i / n - 0.5); return [x + r * Math.sin(a), cz + r * Math.cos(a)]; }), [x + r, back], [x - r, back]];
  const ring = (x, y0, y1, color, out = lip) => prism(p, plan(x, R + out, -D), y0, y1, { color, low: shade(color, 0.68) });
  for (const x of [-6.15, 6.15]) {
    prism(p, plan(x, R, -D + lip), 0, H - 3.4, { color: STONE, low: shade(STONE, 0.72) });
    ring(x, 14.6, 15.6, PALE);
    if (fine) ring(x, 22.4, 22.9, shade(STONE, 1.1), 0.18);
    prism(p, plan(x, R + lip, -D), H - 3.4, H - 1.3, { color: shade(STONE, 1.06), low: shade(STONE, 0.6) });
    ring(x, H - 2, H - 1.3, PALE);
    // archetti sotto le cornici, conci chiari e scuri, feritoie
    for (const y of fine ? [13.7, H - 4.3] : []) for (let i = 0; i < 7; i++) {
      const a = Math.PI * ((i + 0.5) / 7 - 0.5), at = d => [x + (R + 0.06) * Math.sin(a + d), cz + (R + 0.06) * Math.cos(a + d)];
      const f = line(at(-0.17), at(0.17));
      arched(p, f, f.span / 2, f.span * 0.32, y, y + 0.35, { color: DARK, seg: 3, w: 0 });
    }
    if (fine) for (let k = 0; k < 46; k++) {
      const a = Math.PI * (jitter(k * 3 + x) * 0.94 - 0.47), y = 0.8 + (H - 7) * jitter(k * 5 + x), at = d => [x + (R + 0.04) * Math.sin(a + d), cz + (R + 0.04) * Math.cos(a + d)];
      const f = line(at(-0.11), at(0.11));
      pane(p, f, f.span / 2, f.span / 2, y, y + 0.55, shade(STONE, 0.78 + 0.4 * jitter(k * 7)), 0);
    }
    for (const y of [9, 18.5, 25]) { const f = line([x - 0.5, cz + R + 0.03], [x + 0.5, cz + R + 0.03]); pane(p, f, 0.5, 0.16, y, y + 1.5, DARK, 0); }
    // merli a giro
    const merlons = fine ? 8 : 5;
    for (let i = 0; i < merlons; i++) {
      const a = Math.PI * (-0.5 + i / (merlons - 1)), mx = x + (R - 0.15) * Math.sin(a), mz = cz + (R - 0.15) * Math.cos(a);
      box(p, [mx - 0.45, mx + 0.45], [H - 1.3, H], [mz - 0.4, mz + 0.4], PALE, { low: shade(STONE, 0.9) });
    }
    for (const dx of [-R * 0.62, R * 0.62]) box(p, [x + dx - 0.45, x + dx + 0.45], [H - 1.3, H], [-D + 0.3, -D + 1.1], PALE, { low: shade(STONE, 0.9) });
  }

  // cortina con l'arco passante
  const X = 6.15 - R + 0.4, half = form.luce_arco_m / 2, spring = 6, top = 13.6, seg = fine ? 8 : 4;
  const edge = bow(0, half, spring, 3.8, seg, true);
  for (const z of [1.7, -1.7]) {
    for (const s of [-1, 1]) p.quad([s * half, 0, z], [s * X, 0, z], [s * X, top, z], [s * half, top, z], [shade(STONE, 0.75), shade(STONE, 0.75), STONE, STONE]);
    for (let i = 0; i + 1 < edge.length; i++) {
      const [a, b] = [edge[i], edge[i + 1]];
      p.quad([...a, z], [...b, z], [b[0], top, z], [a[0], top, z], STONE);
      p.quad([a[0], a[1], z * 1.04], [b[0], b[1], z * 1.04], [b[0] * 1.2, b[1] + 0.55, z * 1.04], [a[0] * 1.2, a[1] + 0.55, z * 1.04], PALE);
    }
    for (const s of [-1, 1]) box(p, [s * half - 0.22, s * half + 0.22], [0, spring], [z - 0.15, z + 0.15], PALE);
  }
  for (const s of [-1, 1]) p.quad([s * half, 0, -1.7], [s * half, 0, 1.7], [s * half, spring, 1.7], [s * half, spring, -1.7], shade(STONE, 0.5));
  for (let i = 0; i + 1 < edge.length; i++) p.quad([...edge[i], 1.7], [...edge[i], -1.7], [...edge[i + 1], -1.7], [...edge[i + 1], 1.7], shade(STONE, 0.45));
  box(p, [-X, X], [top, top + 0.9], [-1.95, 1.95], PALE, { low: shade(PALE, 0.65) });
  for (const x of [-2, 0, 2]) box(p, [x - 0.55, x + 0.55], [top + 0.9, top + 2.4], [1.1, 1.9], PALE, { low: STONE });
  if (fine) for (let x = -2.4; x <= 2.4; x += 0.8) { const f = line([x - 0.4, 1.74], [x + 0.4, 1.74]); arched(p, f, 0.4, 0.26, 12.5, 12.9, { color: DARK, seg: 3, w: 0 }); }
}, { turned: true });
