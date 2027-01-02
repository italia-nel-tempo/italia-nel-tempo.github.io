// basilica-di-santa-maria-della-salute: la chiesa bianca a otto lati con le grandi volute a ricciolo, la cupola maggiore e
// dietro quella minore coi due campanili. Le regole di WORKS (works.js).
import { TAU, box, columns, cross, disc, dome, drum, faces, hall, light, line, pane, pediment, pointed, shade, sides, work } from "../parts.js";

export default work("basilica-di-santa-maria-della-salute", {
  lunghezza_m: 72, larghezza_m: 45.1, altezza_m: 57, cupole: 2, campanili: 2,
}, (p, fine, m) => {
  const WHITE = "#ece8de", SHADOW = "#c6c0b4", LEAD = "#b0b8bc", ROOF = "#969da0", DARK = "#3b3934", GLASS = "#55606a";
  const Z = m.lunghezza_m / 2, cz = 12.6, W = m.larghezza_m / 2, seg = fine ? 4 : 2, k8 = TAU / 8;
  const radial = a => ([r, y, t]) => [r * Math.sin(a) + t * Math.cos(a), y, cz + r * Math.cos(a) - t * Math.sin(a)];

  // --- il corpo a otto lati e le cappelle ------------------------------------------------------------------------------------
  drum(p, { z: cz, n: 8, r0: 20.6, y0: 0, y1: 16, color: WHITE, low: SHADOW, top: ROOF });
  // le sei cappelle, col timpano e la finestra a mezzaluna: due a destra, due a sinistra e due sul davanti
  for (const a of [k8, 2 * k8, -k8, -2 * k8, 3 * k8, -3 * k8]) {
    const half = Math.abs(a) > 2.5 * k8 ? 4.5 : 6.4, out = Math.abs(a) === 2 * k8 ? W : Math.abs(a) === k8 ? 22 : 18.5;
    p.within(radial(a), () => {
      // assi locali: r verso fuori, t lungo il fronte
      const f = line([out, half], [out, -half]);
      for (const g of [f, line([16, half], [out, half]), line([out, -half], [16, -half])]) {
        p.quad(g(0, 0), g(g.span, 0), g(g.span, 16), g(0, 16), [SHADOW, SHADOW, WHITE, WHITE]);
      }
      p.quad([16, 16, -half], [out, 16, -half], [out, 19, 0], [16, 19, 0], ROOF);
      p.quad([16, 16, half], [out, 16, half], [out, 19, 0], [16, 19, 0], ROOF);
      if (fine) pediment(p, f, 0, f.span, 16, 3.2, { color: WHITE, edge: 0.6, out: 0.4, field: SHADOW });
      else p.tri(f(0, 16), f(f.span, 16), f(half, 19), WHITE);
      if (fine) light(p, f, half, half * 0.55, 10, 10.2, { rise: half * 0.45, color: GLASS, frame: SHADOW, edge: 0.4, seg });
      if (fine) for (const u of [0.5, f.span - 0.5, 2, f.span - 2]) pane(p, f, u, 0.35, 1.5, 15, SHADOW, 0.2);
    });
  }

  // --- il portale maggiore sul davanti, con la scalinata -------------------------------------------------------------------------
  const F = Z - 2.2;
  for (let k = 0, n = fine ? 6 : 2; k < n; k++) box(p, [-11, 11], [k * 2.4 / n, (k + 1) * 2.4 / n], [F - 1, Z - k * 2.2 / n], "#d6d0c3", { top: WHITE });
  box(p, [-9.4, 9.4], [0, 17], [cz + 17, F], WHITE, { low: SHADOW, top: ROOF });
  const f = line([-9.4, F], [9.4, F]);
  light(p, f, 9.4, 2.4, 2.4, 11, { color: DARK, frame: SHADOW, edge: 0.5, seg });
  for (const d of fine ? [-8.2, -3.9, 3.9, 8.2] : []) columns(p, f, { u0: 9.4 + d, u1: 10.4 + d, n: 1, y0: 4, y1: 15, r: 0.8, w: 0.5, sides: fine ? 8 : 4, color: "#f8f5ed" });
  if (fine) for (const s of [-1, 1]) for (const y of [4, 11.5]) light(p, f, 9.4 + s * 6, 0.9, y, y + 3.6, { color: "#8f8a80", seg });
  box(p, [-10, 10], [15, 16.8], [F - 0.4, F + 1.2], "#f6f3ea", { low: SHADOW });
  pediment(p, f, -0.6, 19.4, 16.8, 4.6, { color: "#f8f5ed", edge: 0.8, out: 1.2, back: 3, field: SHADOW });

  // --- il tamburo, le sedici volute e la cupola maggiore ------------------------------------------------------------------------------
  drum(p, { z: cz, n: 8, r0: 13.8, y0: 16, y1: 29, color: WHITE, low: SHADOW, top: null });
  drum(p, { z: cz, n: 8, r0: 14.5, y0: 27.8, y1: 29.4, color: "#f6f3ea", top: WHITE });
  if (fine) for (const g of sides(8, 13.8)) for (const s of [-1, 1]) {
    light(p, (u, y, w) => { const [a, b, c] = g(u, y, w); return [a, b, c + cz]; }, g.span / 2 + s * 2.2, 1.2, 21, 25.5, { color: GLASS, frame: SHADOW, edge: 0.35, seg });
  }
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) {
    const a = (k + 0.5) * k8 + s * 0.13;
    p.within(radial(a), () => {
      // il ricciolo: una ruota verticale in punta e la voluta che sale al tamburo
      const r = 17.8, y = 20, R = 2.5, n = fine ? 10 : 4, t = 0.6;
      if (!fine) {
        if (k % 2 === 0 || s > 0) p.quad([12.5, 19, 0], [r + R, y, 0], [r, y + R, 0], [12.5, 26.5, 0], WHITE);
        return;
      }
      const at = (j, q, side) => [r + q * Math.cos(j / n * TAU), y + q * Math.sin(j / n * TAU), side];
      for (const side of [-t, t]) {
        for (let j = 1; j + 1 < n; j++) p.tri(at(0, R, side), at(j, R, side), at(j + 1, R, side), WHITE);
        p.tri([12.5, 26.5, side], [r, y + R, side], [12.5, 19, side], WHITE);
      }
      for (let j = 0; j < n; j++) p.quad(at(j, R, -t), at(j + 1, R, -t), at(j + 1, R, t), at(j, R, t), SHADOW);
      p.quad([12.5, 26.5, -t], [r, y + R, -t], [r, y + R, t], [12.5, 26.5, t], "#f6f3ea");
      if (fine) {
        for (const side of [-t - 0.05, t + 0.05]) for (let j = 1; j + 1 < 6; j++) {
          const q = i => [r + R * 0.45 * Math.cos(i / 6 * TAU), y + R * 0.45 * Math.sin(i / 6 * TAU), side];
          p.tri(q(0), q(j), q(j + 1), "#9d978b");
        }
        drum(p, { x: r - 0.3, n: 4, r0: 0.55, r1: 0.15, y0: y + R, y1: y + R + 2.4, color: "#d9d4c8" });
      }
    });
  }
  const n = fine ? 16 : 8;
  dome(p, { z: cz, y: 29.4, n, profile: pointed(12.8, 4, 14.8, 0.05, fine ? 7 : 3), panel: LEAD, rib: fine ? "#d5dadb" : null, width: 0.5, out: 0.3, flat: true });
  drum(p, { z: cz, n: 8, r0: 5, y0: 43.4, y1: 44.8, color: WHITE });
  drum(p, { z: cz, n: 8, r0: 3.4, y0: 44.8, y1: 49.6, color: WHITE, top: null });
  if (fine) for (const g of sides(8, 3.4)) light(p, (u, y, w) => { const [a, b, c] = g(u, y, w); return [a, b, c + cz]; }, g.span / 2, 0.6, 45.6, 48, { color: DARK, seg });
  drum(p, { z: cz, n: 8, r0: 4, y0: 49.4, y1: 50.2, color: WHITE });
  dome(p, { z: cz, y: 50.2, n: 8, profile: fine ? [[3.2, 0], [2.4, 2], [0.5, 3.4]] : [[3.2, 0], [0.5, 3.4]], panel: LEAD });
  drum(p, { z: cz, n: 4, r0: 0.9, r1: 0.35, y0: 53.4, y1: m.altezza_m, color: "#cfc8b6" });

  // --- il presbiterio con le due absidi, la cupola minore e il coro --------------------------------------------------------------------------
  box(p, [-12, 12], [0, 19], [-21, cz - 16], WHITE, { low: SHADOW, top: ROOF });
  for (const s of [-1, 1]) {
    const q = fine ? 8 : 4, at = i => { const a = i * Math.PI / q; return [s * (11 + 5.5 * Math.sin(a)), -12 + s * 7.5 * Math.cos(a)]; };
    for (let i = 0; i < q; i++) {
      const g = line(at(i), at(i + 1));
      p.quad(g(0, 0), g(g.span, 0), g(g.span, 16), g(0, 16), [SHADOW, SHADOW, WHITE, WHITE]);
      p.tri(g(0, 16, 0.2), g(g.span, 16, 0.2), [s * 11, 20, -12], ROOF);
      if (fine && i % 2) light(p, g, g.span / 2, 0.7, 7, 10, { color: GLASS, seg });
    }
  }
  drum(p, { z: -12, n: 8, r0: 9, y0: 18, y1: 26, color: WHITE, low: SHADOW, top: null });
  drum(p, { z: -12, n: 8, r0: 9.5, y0: 25.2, y1: 26.4, color: "#f6f3ea" });
  if (fine) for (const g of sides(8, 9)) light(p, (u, y, w) => { const [a, b, c] = g(u, y, w); return [a, b, c - 12]; }, g.span / 2, 1, 20.5, 23.5, { color: GLASS, frame: SHADOW, edge: 0.3, seg });
  dome(p, { z: -12, y: 26.4, n, profile: pointed(8.4, 1.8, 9.6, 0.05, fine ? 6 : 3), panel: "#a0a9ae" });
  drum(p, { z: -12, n: 8, r0: 2, y0: 35.6, y1: 39, color: WHITE, top: null });
  dome(p, { z: -12, y: 39, n: 8, profile: fine ? [[2.4, 0], [1.8, 1.6], [0.3, 2.8]] : [[2.4, 0], [0.3, 2.8]], panel: LEAD });
  cross(p, [0, -12], 41.6, 43.6, "#8a8272", fine ? 0.5 : 0, 0.2);
  hall(p, [-7.2, 7.2], [-Z, -21], [0, 16, 19.5], { axis: "z", color: WHITE, low: SHADOW, tile: ROOF, over: 0 });
  for (const s of [-1, 1]) hall(p, s < 0 ? [-14.5, -7.2] : [7.2, 14.5], [-31, -22], [0, 9, 11.5], { color: WHITE, low: SHADOW, tile: ROOF, over: 0 });

  // --- i due campanili -------------------------------------------------------------------------------------------------------------------
  for (const s of [-1, 1].slice(0, m.campanili)) {
    const x = s * 10, z = -22, r = 2.5;
    box(p, [x - r, x + r], [0, 30], [z - r, z + r], WHITE, { low: SHADOW, top: null });
    box(p, [x - r - 0.4, x + r + 0.4], [29.4, 30.6], [z - r - 0.4, z + r + 0.4], "#f6f3ea");
    box(p, [x - r + 0.2, x + r - 0.2], [30.6, 36], [z - r + 0.2, z + r - 0.2], WHITE, { top: null });
    for (const g of faces([x - r + 0.2, x + r - 0.2], [z - r + 0.2, z + r - 0.2])) {
      if (fine) light(p, g, g.span / 2, 1.2, 31.2, 34, { color: DARK, seg });
      if (fine) disc(p, g, g.span / 2, 26, 1, SHADOW, 0.15, 10);
    }
    box(p, [x - r - 0.2, x + r + 0.2], [36, 37], [z - r - 0.2, z + r + 0.2], "#f6f3ea");
    drum(p, { x, z, n: 8, r0: 1.8, y0: 37, y1: 39.4, color: WHITE, top: null });
    dome(p, { x, z, y: 39.4, n: fine ? 8 : 4, profile: fine ? [[2.2, 0], [1.6, 1.6], [0.3, 2.8]] : [[2.2, 0], [0.3, 2.8]], panel: "#8f979b" });
    cross(p, [x, z], 42, 44.5, "#8a8272", fine ? 0.5 : 0, 0.18);
  }
}, { turned: true });
