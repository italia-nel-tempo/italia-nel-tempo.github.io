// ponte-dell-ammiraglio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, STONE, along, archway, beam, drum, flat, jitter, mix, moved, oval, pointed, prism, slab, steps, voussoirs,
  work,
} from "../parts.js";


// Ponte dell'Ammiraglio: schiena d'asino di conci dorati, sette arcate a sesto acuto e, fra l'una e l'altra, cinque aperture strette;
// sotto non passa più il fiume ma un prato con le agavi. Le altezze sono esagerate di TALL volte, perché dall'alto gli archi si leggano.
export default work("ponte-dell-ammiraglio", {
  arcate: 12, arcate_grandi: 7, aperture_strette: 5, lunghezza_m: 76, larghezza_m: 6, altezza_m: 10.5,
}, (p, fine, m) => {
  const STONE = "#e6b574", LOW = "#b98850", TALL = 1.4, L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, END = 43, deep = oval(END, 17, 0.6), n = fine ? 20 : 8;
  // da sinistra: [larghezza, altezza in chiave] di ogni vano; il più alto sta sotto il colmo
  const list = [[2, 1.6], [1.2, 2.2], [3.8, 3.2], [1.4, 3.4], [6.2, 5.4], [1.4, 3.8], [9.6, 8.3], [1.7, 4], [9.4, 6.7], [1.7, 3.2], [9.2, 5], [4.6, 2.2]];
  const gap = (m.lunghezza_m - 6 - list.reduce((t, [w]) => t + w, 0)) / (list.length - 1);
  let x = -L + 2;
  const openings = list.map(([w, tall]) => {
    const slit = w < 1.8, half = w / 2, rise = slit ? half : Math.min(tall - 0.2, half * 1.4), a = x;
    x += w + gap;
    return archway(a, a + w, { base: 0.4, spring: Math.max(0.4, tall - rise), rise, pointed: !slit, seg: slit ? (fine ? 6 : 2) : fine ? 12 : 4 });
  });
  const peak = openings[6].reduce((q, t) => (t[1] > q[1] ? t : q))[0], top = v => along([[-L, 2.6], [peak, m.altezza_m - 0.9], [peak + 1, m.altezza_m - 0.9], [L, 3.2]], v);
  const aside = moved(0, 0, 0, -0.22);
  p.within(([x, y, z]) => aside([x, y * TALL, z]), () => {
    prism(p, [...steps(-END, END, n).map(v => [v, deep(v)]), ...steps(END, -END, n).map(v => [v, -deep(v)])], 0, 0.4, { color: "#8f8a6a", top: GRASS });
    for (const s of [-1, 1]) p.quad([-L, 0.45, 0], [L, 0.45, 0], [L, 0.45, s * (Z + 2.5)], [-L, 0.45, s * (Z + 2.5)], ["#2b3420", "#2b3420", GRASS, GRASS]);
    const outline = [[-L, 0.4], ...openings.flat(), [L, 0.4], [L, top(L)], [peak + 1, top(peak)], [peak, top(peak)], [-L, top(-L)]];
    slab(p, { outline, z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 4)), reveal: "#6b4d2c",
      cut: (a, b) => b[0] > a[0] && (a[1] > 0.4 || b[1] > 0.4) && Math.max(a[1], b[1]) < 8.5 && a[0] > -L && b[0] < L || (a[0] === b[0] && Math.abs(a[0]) === L) });
    for (const [a, b] of [[-L, peak], [peak, peak + 1], [peak + 1, L]]) {
      beam(p, { from: a, to: b, z: [-Z, Z], y0: v => top(v) - 0.1, y1: top, color: STONE, top: "#c0a67c", ends: false });
      for (const s of [-1, 1]) beam(p, { from: a, to: b, z: s > 0 ? [Z - 0.5, Z + 0.08] : [-Z - 0.08, -Z + 0.5], y0: v => top(v) - 0.1, y1: v => top(v) + 0.9, color: "#dfae6c", top: "#efcf98" });
    }
    for (const [k, pts] of openings.entries()) for (const s of [-1, 1]) {
      const arch = pts.slice(1, -1), wide = list[k][0] < 1.8 ? 0.5 : 0.95;
      if (fine) voussoirs(p, arch, s * (Z + 0.07), wide, ["#f6d59c", "#d0a062"]);
    }
    // i pilastri tondi alle testate
    for (const [a, z] of [[L + 1, Z], [-L - 0.6, Z], [L + 1, -Z], [-L - 0.6, -Z]]) drum(p, { x: a, z, n: fine ? 10 : 6, r0: 1.35, y0: 0.4, y1: a > 0 ? 7 : 5.5, color: "#dcab68", low: LOW });
    if (fine) for (const [a, z, r] of [[-20, 10, 1.9], [-6, 12, 2.3], [9, 12, 2], [22, 11.5, 2.4], [-30, -10, 2], [2, -12, 2.2], [27, -11, 2]]) {
      for (let k = 0; k < 9; k++) { const t = k * 2.4, c = Math.cos(t), q = Math.sin(t), up = 0.6 + 0.5 * jitter(k + a);
        p.tri([a - q * 0.3, 0.4, z + c * 0.3], [a + q * 0.3, 0.4, z - c * 0.3], [a + c * r, 0.4 + r * up, z + q * r], k % 2 ? "#7f9f8e" : "#5f8272"); }
    }
  });
}, { turned: true });
