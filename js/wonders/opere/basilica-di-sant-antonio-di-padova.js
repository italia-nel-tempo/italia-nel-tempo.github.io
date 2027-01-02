// basilica-di-sant-antonio-di-padova: le cupole di piombo a grappolo col cono al centro, i due campanili sottili a otto
// lati e le torrette, sopra la facciata di mattoni a capanna con la loggia e il rosone. Le regole di WORKS (works.js).
import { arcade, box, cross, dome, drum, ghiera, hall, light, line, pane, pointed, rose, shade, work } from "../parts.js";

export default work("basilica-di-sant-antonio-di-padova", {
  lunghezza_m: 115, larghezza_m: 55, altezza_m: 68, larghezza_facciata_m: 37, altezza_facciata_m: 28, cupole: 8, campanili: 2,
}, (p, fine, m) => {
  const BRICK = "#b07a5c", PALE = "#c29573", STONE = "#e9e2d0", ROOF = "#a2654e", LEAD = "#a8b0b3", CAP = "#9d5743", DARK = "#3b3029", GOLD = "#e3b23c";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, F = Z - 0.8, W = m.larghezza_facciata_m / 2, HF = m.altezza_facciata_m, seg = fine ? 5 : 2;
  const CZ = -5;                                              // la crociera
  const walls = { color: BRICK, tile: ROOF, over: 0.3 };

  // --- navate: quella di mezzo alta, le laterali più basse; transetto, presbiterio
  hall(p, [-10.5, 10.5], [-38, F - 1], [0, 23, 27], { axis: "z", ...walls });
  hall(p, [-W + 0.5, W - 0.5], [CZ + 10, F - 1.2], [0, 17, 21], { axis: "z", ...walls });
  hall(p, [-X, X], [CZ - 9, CZ + 9], [0, 21, 26], { axis: "x", ...walls, over: 0 });
  hall(p, [-16, 16], [-38, CZ - 9], [0, 17, 21], { axis: "z", ...walls });
  // le finestre sui fianchi e i contrafforti
  for (const s of [-1, 1]) {
    const x = s * (W - 0.5), a = CZ + 10, b = F - 1.2;
    const f = s > 0 ? line([x, b], [x, a]) : line([x, a], [x, b]);
    const n = 6;
    for (let i = 0; i < n; i++) {
      if (fine) light(p, f, (i + 0.5) * f.span / n, 1, 5, 12, { color: DARK, frame: STONE, edge: 0.3, keen: true, rise: 1.6, seg });
      const z = a + (i + 1) * (b - a) / n - 1.2;
      if (i < n - 1) box(p, [x - 0.7 + s * 0.4, x + 0.7 + s * 0.4], [0, 18.5], [z, z + 1.1], PALE, { top: STONE });
    }
    const t = s > 0 ? line([s * X, CZ + 9], [s * X, CZ - 9]) : line([s * X, CZ - 9], [s * X, CZ + 9]);
    if (fine) rose(p, t, t.span / 2, 16, 2.4, { stone: STONE, n: 10, seg: 14, w: 0.1 });
    for (const u of fine ? [4, 9, 14] : []) light(p, t, u, 0.9, 4, 10, { color: DARK, frame: STONE, edge: 0.3, keen: true, rise: 1.5, seg });
    // le cuspidi agli spigoli del transetto
    for (const dz of fine ? [-9, 9] : []) {
      drum(p, { x: s * (X - 1), z: CZ + dz * 0.9, n: 4, r0: 1.2, y0: 20, y1: 27, color: PALE, top: null });
      drum(p, { x: s * (X - 1), z: CZ + dz * 0.9, n: 4, r0: 1.4, r1: 0, y0: 27, y1: 31, color: CAP });
    }
  }
  // --- l'abside col giro delle cappelle
  const na = fine ? 9 : 4;
  const ap = (k, r) => { const a = k * Math.PI / na; return [r * Math.cos(a), -38 - r * Math.sin(a)]; };
  for (let k = 0; k < na; k++) {
    const f = line(ap(k, 19.4), ap(k + 1, 19.4));
    p.quad(f(0, 0), f(f.span, 0), f(f.span, 13), f(0, 13), [shade(BRICK, 0.75), shade(BRICK, 0.75), BRICK, BRICK]);
    p.tri(f(0, 13, 0.3), f(f.span, 13, 0.3), [0, 18, -38], ROOF);
    if (fine) light(p, f, f.span / 2, 0.7, 4, 9, { color: DARK, frame: STONE, edge: 0.25, keen: true, rise: 1.2, seg });
  }

  // --- le cupole di piombo: tamburo di mattoni, calotta e lanternino
  const n = fine ? 14 : 6;
  const cupola = (x, z, r, base, top, lantern = true) => {
    drum(p, { x, z, n, r0: r, y0: base, y1: top, color: BRICK, top: null });
    if (fine) drum(p, { x, z, n, r0: r + 0.5, y0: top - 0.9, y1: top + 0.2, color: STONE });
    if (fine) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, [s, c] = [Math.sin(a), Math.cos(a)], d = r * Math.cos(Math.PI / n) + 0.05;
      light(p, line([x + d * s - c, z + d * c + s], [x + d * s + c, z + d * c - s]), 1, 0.55, top - 4.6, top - 2.6, { color: DARK, seg: 3 });
    }
    dome(p, { x, z, y: top + 0.2, n, profile: pointed(r, 0.8, r * 0.98, 0.05, fine ? 6 : 2), panel: LEAD, rib: fine ? "#868f93" : null, width: 0.35, out: 0.25, flat: true });
    if (!lantern) return;
    const y = top + r * 0.98;
    if (!fine) { drum(p, { x, z, n: 3, r0: 1.4, r1: 0, y0: y - 0.4, y1: y + 5.6, color: STONE }); return; }
    drum(p, { x, z, n: 6, r0: 1.1, y0: y - 0.4, y1: y + 2, color: STONE, top: null });
    drum(p, { x, z, n: 6, r0: 1.4, r1: 0, y0: y + 2, y1: y + 3.6, color: LEAD });
    cross(p, [x, z], y + 3.4, y + 5.6, "#8a7a4c", fine ? 0.6 : 0, 0.16);
  };
  cupola(0, 40, 9.6, 23, 34, false);                          // dietro la facciata, con la sua torretta
  cupola(0, 17, 9.6, 23, 33);
  cupola(-18, CZ, 9, 22, 33);
  cupola(18, CZ, 9, 22, 33);
  cupola(0, -25, 9.6, 21, 33);
  cupola(0, -50, 6.5, 12, 24);                                // la cappella del tesoro, in fondo
  cupola(-13, -22, 4.2, 14, 24);                              // la minore, di fianco al coro
  // la torretta sulla cupola della facciata
  drum(p, { z: 40, n: fine ? 8 : 4, r0: 2, y0: 42.5, y1: 50, color: PALE, top: null });
  if (fine) drum(p, { z: 40, n: 8, r0: 2.4, y0: 49.4, y1: 50.2, color: STONE });
  drum(p, { z: 40, n: fine ? 8 : 4, r0: 2.1, r1: 0, y0: 50.2, y1: 56, color: CAP });
  if (fine) cross(p, [0, 40], 55.5, 58, "#8a7a4c", 0.6, 0.16);
  // --- il cono sopra la crociera, con l'angelo d'oro
  drum(p, { z: CZ, n, r0: 8.6, y0: 24, y1: 41, color: BRICK, top: null });
  drum(p, { z: CZ, n, r0: 9.3, y0: 40, y1: 41.4, color: STONE });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = (k + 0.5) * Math.PI / 4, [s, c] = [Math.sin(a), Math.cos(a)], d = 8.6 * Math.cos(Math.PI / n) + 0.05;
    light(p, line([d * s - c, CZ + d * c + s], [d * s + c, CZ + d * c - s]), 1, 0.7, 34, 37.5, { color: DARK, frame: STONE, edge: 0.25, seg: 3 });
  }
  drum(p, { z: CZ, n, r0: 8.6, r1: 2, y0: 41.4, y1: 57, color: LEAD, low: shade(LEAD, 0.8), top: null });
  drum(p, { z: CZ, n: fine ? 8 : 4, r0: 2.2, y0: 56.6, y1: 60, color: STONE, top: null });
  drum(p, { z: CZ, n: fine ? 8 : 4, r0: 2.6, r1: 0, y0: 60, y1: 63.5, color: LEAD });
  box(p, [-0.5, 0.5], [63, 65.4], [CZ - 0.4, CZ + 0.4], GOLD);
  if (fine) box(p, [-1.3, 1.3], [64.2, 64.8], [CZ - 0.2, CZ + 0.2], GOLD);

  // --- i due campanili a otto lati, ai fianchi del coro
  for (const s of [-1, 1].slice(0, m.campanili)) {
    const x = s * 11.5, z = -16;
    drum(p, { x, z, n: fine ? 8 : 4, r0: 2.7, r1: 2.5, y0: 0, y1: 52, color: PALE, low: shade(BRICK, 0.8), top: null });
    for (const y of fine ? [41, 51.4] : []) drum(p, { x, z, n: 8, r0: 3.1, y0: y, y1: y + 0.9, color: STONE });
    drum(p, { x, z, n: fine ? 8 : 4, r0: 2.3, y0: 52.3, y1: 58, color: PALE, top: null });
    if (fine) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, [si, c] = [Math.sin(a), Math.cos(a)];
      for (const [d, y0, y1] of [[2.42, 44, 48.5], [2.16, 53.5, 56]]) light(p, line([x + d * si - c, z + d * c + si], [x + d * si + c, z + d * c - si]), 1, 0.5, y0, y1, { color: DARK, seg: 3 });
    }
    if (fine) drum(p, { x, z, n: 8, r0: 2.8, y0: 57.6, y1: 58.5, color: STONE });
    drum(p, { x, z, n: fine ? 8 : 4, r0: 2.6, r1: 0, y0: 58.5, y1: 66.6, color: CAP });
    cross(p, [x, z], 66, m.altezza_m, "#8a7a4c", fine ? 0.6 : 0, 0.18);
  }

  // --- la facciata a capanna
  const f = line([-W, F], [W, F]), u = x => x + W, spring = 19.5;
  box(p, [-W, W], [0, spring], [F - 1.4, F], PALE, { low: shade(BRICK, 0.8), top: STONE });
  p.tri([-W, spring, F], [W, spring, F], [0, HF, F], PALE);
  p.tri([-W, spring, F - 1.4], [W, spring, F - 1.4], [0, HF, F - 1.4], BRICK);
  for (const s of [-1, 1]) {
    p.quad([s * W, spring, F + 0.4], [0, HF, F + 0.4], [0, HF, F - 1.4], [s * W, spring, F - 1.4], ROOF);
    p.quad([s * W, spring - 0.9, F + 0.4], [0, HF - 0.9, F + 0.4], [0, HF, F + 0.4], [s * W, spring, F + 0.4], STONE);
  }
  // quattro arconi a sesto acuto e il portale di mezzo con la nicchia
  for (const x of [-13.6, -6.9, 6.9, 13.6]) {
    const half = Math.abs(x) > 10 ? 3.9 : 2.7, sp = 8.2, rise = Math.abs(x) > 10 ? 4 : 3.4;
    light(p, f, u(x), half, 0, sp, { rise, color: shade(BRICK, 0.86), keen: true, seg: fine ? 8 : 3, w: 0.08 });
    ghiera(p, f, u(x), half, sp, { rise, keen: true, edge: 0.65, color: STONE, seg: fine ? 8 : 3, w: 0.18 });
    if (fine) light(p, f, u(x), 0.9, 0, 3.4, { rise: 0.9, color: DARK, frame: STONE, edge: 0.3, w: 0.2, seg });
    if (fine) for (const dx of Math.abs(x) > 10 ? [-1.5, 1.5] : [0]) light(p, f, u(x + dx), 0.5, 5.5, 9, { color: DARK, frame: STONE, edge: 0.2, keen: true, rise: 0.9, w: 0.2, seg: 4 });
  }
  pane(p, f, u(0), 3, 0, 9.6, STONE, 0.1);
  light(p, f, u(0), 1.6, 0, 4.6, { color: DARK, frame: PALE, edge: 0.5, w: 0.22, seg });
  if (fine) light(p, f, u(0), 1.1, 6.8, 10.6, { color: "#6b5b4a", frame: STONE, edge: 0.5, w: 0.22, seg });
  if (fine) box(p, [-0.35, 0.35], [7.2, 10], [F, F + 0.6], "#f4efe2");
  // la loggia ad archetti fra le due balaustre
  box(p, [-W - 0.3, W + 0.3], [13.2, 13.8], [F - 0.2, F + 1], STONE);
  if (fine) {
    arcade(p, line([-W, F + 0.5], [W, F + 0.5]), { n: 18, y0: 13.8, y1: 18.6, open: 0.74, spring: 16.8, rise: 1, seg: 4, color: STONE, dark: "#5a463a" });
    for (let x = -W + 0.6; x < W; x += 1.15) for (const y of [13.9, 18.9]) pane(p, f, u(x), 0.18, y, y + 0.8, "#8a7b69", 0.95);
  } else {
    pane(p, f, u(0), W, 13.8, 18.6, STONE, 0.4);
    for (let i = 0; i < 7; i++) pane(p, f, (i + 0.5) * f.span / 7, 1.6, 14, 17.6, "#5a463a", 0.5);
  }
  box(p, [-W - 0.3, W + 0.3], [18.6, 19.8], [F - 0.2, F + 0.9], STONE);
  if (fine) rose(p, f, u(0), 23, 2.6, { stone: STONE, n: 12, seg: 16, w: 0.12 });
  else light(p, f, u(0), 2.4, 23, 23, { color: DARK, seg: 4, w: 0.12 });
  for (const x of fine ? [-5.6, 5.6] : []) for (const dx of [-0.6, 0.6]) light(p, f, u(x + dx), 0.45, 20.6, 22, { color: DARK, frame: STONE, edge: 0.2, seg: 3, w: 0.15 });
  cross(p, [0, F - 0.5], HF - 0.4, HF + 2.4, STONE, fine ? 0.7 : 0, 0.18);
}, { turned: true });
