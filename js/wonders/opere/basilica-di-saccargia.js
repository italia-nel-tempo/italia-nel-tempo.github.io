// basilica-di-saccargia: le strisce bianche e nere, il campanile alto e snello con la cuspide e il portico a tre archi davanti alla facciata. Facciata verso +z.
import { box, drum, faces, line, roof, shade, slab, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WHITE = "#f4eee0", BLACK = "#5d5550", ROOF = "#b9674b", DARK = "#2f2722", CUSP = "#8f857a";

export default work("basilica-di-saccargia", { larghezza_m: 21, profondita_m: 39, altezza_m: 41, campanile_lato_m: 8, archi_portico: 3 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, half = 4.8;
  // muri a fasce alterne, il piede più scuro
  const striped = (f, y0, y1, step = fine ? 0.95 : 3) => {
    const n = Math.max(2, Math.round((y1 - y0) / step)), d = (y1 - y0) / n;
    for (let k = 0; k < n; k++) {
      const color = shade(k % 2 ? BLACK : WHITE, y0 === 0 && k < 2 ? 0.85 : 1);
      wall(p, f, { y0: y0 + k * d, y1: y0 + (k + 1) * d, color, low: color });
    }
  };
  const block = (xs, zs, y0, y1, step) => { for (const f of faces(xs, zs)) striped(f, y0, y1, step); };
  // navata col tetto a due falde e transetto alla stessa altezza
  const front = Z - 6, back = -Z + 3, cross = back + 7.5;
  block([-half, half], [cross, front], 0, 11);
  roof(p, [-half - 0.4, half + 0.4], [cross, front], [10.8, 14.4], { axis: "z", color: ROOF, wall: WHITE });
  block([-X, X], [back, cross], 0, 11);
  roof(p, [-X, X], [back, cross], [11, 14.4], { axis: "x", color: ROOF, wall: WHITE });
  // le tre absidi
  for (const [x, r, h] of [[0, 3, 10], [-7.2, 1.7, 6], [7.2, 1.7, 6]]) {
    const z = back - (r > 2 ? 0 : 0.2), n = fine ? 12 : 8;
    drum(p, { x, z, n, r0: r, y0: 0, y1: h, color: "#a99a80", top: null });
    drum(p, { x, z, n, r0: r, r1: 0, y0: h, y1: h + 1.6, color: ROOF });
  }
  // facciata: timpano a fasce più alto del tetto, con le due file di archetti
  const face = line([-half, front + 0.05], [half, front + 0.05]);
  for (let k = 0; k < 5; k++) {
    const y = 11 + k * 0.9, w = half * (1 - k / 5.6), color = k % 2 ? BLACK : WHITE;
    slab(p, { outline: [[-w, y], [w, y], [w - half / 5.6, y + 0.9], [-w + half / 5.6, y + 0.9]], z: [front - 0.3, front + 0.1], color });
  }
  if (fine) for (const [y, n] of [[8.4, 6], [11.2, 4]]) for (let k = 0; k < n; k++) arched(p, face, half + (k - (n - 1) / 2) * 1.35, 0.4, y, y + 1.1, { rise: 0.4, seg: 3, color: DARK, w: 0.16 });
  // portico a tre archi sul davanti e due per fianco, col tetto a capanna
  const px = half + 0.4, pz = Z, holes = [];
  for (let k = m.archi_portico - 1; k >= 0; k--) {
    const c = (k - 1) * 3.2;
    holes.push([c + 1.25, 0], [c + 1.25, 3.2], ...(fine ? [[c + 0.88, 4.1]] : []), [c, 4.45], ...(fine ? [[c - 0.88, 4.1]] : []), [c - 1.25, 3.2], [c - 1.25, 0]);
  }
  slab(p, { outline: [[-px, 0], [-px, 5.4], [px, 5.4], [px, 0], ...holes], z: [pz - 0.7, pz], color: WHITE });
  if (fine) {
    // le fasce nere sui pilastri e sopra gli archi, le colonne bianche in mezzo
    for (const [a, b] of [[-px, -4.45], [4.45, px]]) for (let y = 0.6; y < 5; y += 1.6) box(p, [a, b], [y, y + 0.8], [pz - 0.72, pz + 0.04], BLACK);
    for (const y of [4.65]) box(p, [-px, px], [y, y + 0.4], [pz - 0.72, pz + 0.04], BLACK);
  }
  for (const x of [-px, px - 0.6]) {
    const f = x < 0 ? line([-px, front], [-px, pz - 0.7]) : line([px, pz - 0.7], [px, front]);
    striped(f, 0, 5.4, fine ? 0.9 : 2.7);
    for (let k = 0; k < 2; k++) arched(p, f, f.span * (k + 0.5) / 2, 0.95, 0, 3, { rise: 0.95, seg: fine ? 4 : 2, color: DARK, w: 0.08 });
  }
  box(p, [-half, half], [0, 4.6], [front, front + 0.1], "#6a5d4e");
  if (fine) arched(p, line([-half, front + 0.15], [half, front + 0.15]), half, 1, 0, 2.8, { rise: 1, seg: 4, color: DARK });
  roof(p, [-px, px], [front, pz], [5.4, 7.8], { axis: "z", color: ROOF, wall: WHITE });
  // finestrelle strette e archetti sotto la gronda sui fianchi
  for (const f of [line([half, front], [half, cross]), line([-half, cross], [-half, front]), line([X, cross], [X, back]), line([-X, back], [-X, cross])]) {
    const n = f.span > 10 ? 5 : 2;
    if (fine) for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, 0.3, 6.5, 8.6, { rise: 0.3, seg: 2, color: DARK, w: 0.1 });
  }
  // il campanile a fianco, con le aperture ad arco e la cuspide
  const s = m.campanile_lato_m / 2, cx = -X + s, xs = [cx - s, cx + s], zs = [-s, s], top = H - 6.5;
  block(xs, zs, 0, top, fine ? 1.1 : 3.4);
  for (const f of faces(xs, zs)) {
    if (fine) {
      for (const [y, n, h] of [[18.5, 1, 1.6], [23.5, 2, 2], [29.5, 3, 2.6]]) for (let k = 0; k < n; k++) arched(p, f, s + (k - (n - 1) / 2) * 1.5, 0.55, y, y + h, { rise: 0.55, seg: 3, color: DARK, w: 0.14 });
    } else arched(p, f, s, 1.6, 29.5, 32, { rise: 1.4, seg: 2, color: DARK, w: 0.14 });
  }
  for (const y of fine ? [16.5, 22, 28, top - 0.5] : [top - 0.5]) box(p, [cx - s - 0.15, cx + s + 0.15], [y, y + 0.5], [-s - 0.15, s + 0.15], WHITE);
  drum(p, { x: cx, z: 0, n: 4, r0: s * Math.SQRT2, r1: 0, y0: top, y1: H, color: CUSP });
}, { turned: true });
