// la-zisa: il blocco compatto alto e liscio con le arcate cieche a più ordini, i tre fornici d'ingresso e le due torrette strette sui lati corti. Fronte verso +z.
import { box, drum, faces, merlons, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#a98b66", LIGHT = "#bfa47d", RED = "#b0644c", DARK = "#3b2c22", BLIND = "#907454", SHUTTER = "#2f6670";

export default work("la-zisa", { larghezza_m: 42, profondita_m: 20, altezza_m: 25.7, fornici: 3, torrette: 2 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, top = 21, W = X - 2.4;
  const xs = [-W, W], zs = [-Z, Z];
  box(p, xs, [0, top], zs, STONE, { low: shade(STONE, 0.74), top: "#8d7559" });
  const all = faces(xs, zs);
  for (const f of [all.s, all.n]) {
    // arcate cieche a tutta altezza, poi la serie piccola in cima
    const bays = [0.07, 0.21, 0.36, 0.5, 0.64, 0.79, 0.93];
    for (const t of bays) {
      const u = t * f.span;
      arched(p, f, u, 2, 7.6, 15, { keen: true, rise: 1.8, seg: fine ? 5 : 2, color: BLIND, w: 0.06 });
      for (const [y0, y1] of [[8.2, 11.2], [13.2, 16]]) box2(f, u, 0.75, y0, y1, Math.abs(t - 0.5) < 0.01 ? DARK : SHUTTER);
      if (fine) arched(p, f, u, 1.7, 17.4, 18.8, { keen: true, rise: 1.5, seg: 4, color: BLIND, w: 0.06 });
    }
    if (fine) arched(p, f, f.span / 2, f.span / 2, 6.2, 6.6, { rise: 0.1, seg: 1, color: LIGHT, w: 0.1 });
    // i tre fornici, quello di mezzo più alto
    for (let k = 0; k < m.fornici; k++) {
      const u = f.span * (0.5 + (k - 1) * 0.285), r = k === 1 ? 3.4 : 2.2, y = k === 1 ? 4.4 : 2.4;
      arched(p, f, u, r + 0.6, 0, y, { keen: true, rise: r * 1.05, seg: fine ? 8 : 2, color: LIGHT, w: 0.1 });
      arched(p, f, u, r, 0, y, { keen: true, rise: r * 0.85, seg: fine ? 8 : 2, color: DARK, w: 0.18 });
    }
  }
  function box2(f, u, half, y0, y1, color) {
    p.quad(f(u - half, y0, 0.14), f(u + half, y0, 0.14), f(u + half, y1, 0.14), f(u - half, y1, 0.14), color);
  }
  for (const f of [all.e, all.w]) if (fine) for (const u of [4, 10, 16]) arched(p, f, u, 1.8, 7.6, 16, { keen: true, rise: 1.6, seg: 3, color: BLIND, w: 0.06 });
  if (fine) for (const f of all) merlons(p, f, { n: Math.round(f.span / 2.2), y: top, h: 1.1, color: LIGHT, plain: true });
  // i padiglioni rossastri sul tetto
  for (const [x, w] of [[-7.5, 2.6], [0, 5], [7.5, 2.6]]) {
    box(p, [x - w, x + w], [top, top + (x ? 2.8 : 2.2)], [-3, 3], RED, { top: shade(RED, 0.8) });
    if (x) drum(p, { x, z: 0, n: 4, r0: 2.6, r1: 0, y0: top + 2.8, y1: top + 4, color: shade(RED, 1.1) });
  }
  // le due torrette sui lati corti, fino in cima
  for (let k = 0; k < m.torrette; k++) {
    const s = k ? 1 : -1, x = s * (X - 1.6), tx = [x - 1.6, x + 1.6], tz = [-2.6, 2.6];
    box(p, tx, [0, 22.6], tz, STONE, { low: shade(STONE, 0.74), top: LIGHT });
    box(p, [x - 1.5, x + 1.5], [22.6, 23.2], [-2.3, 2.3], LIGHT);
    drum(p, { x, z: 0, n: 4, r0: 2.1, r1: 0, y0: 23.2, y1: H, color: shade(STONE, 0.9) });
    if (fine) for (const f of faces(tx, tz)) arched(p, f, f.span / 2, 0.6, 18, 20.4, { keen: true, rise: 0.8, seg: 3, color: DARK, w: 0.08 });
  }
}, { turned: true });
