// san-gimignano: le torri di pietra grigia, alte e a pianta quadrata, che svettano sulle case color ocra dai tetti di cotto
// chiuse nel giro delle mura; la Torre Grossa è la più alta. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, jitter, line, moved, pane, plate, prism, roof, shade, work } from "../parts.js";
import { houses, battlements } from "../parts-castelli.js";

export default work("san-gimignano", {
  larghezza_m: 150, lunghezza_m: 220, torri_est_ovest_m: 75, torri_nord_sud_m: 170, altezza_m: 54, rognosa_m: 51, torri: 14,
}, (p, fine, m) => {
  const TOWER = "#b7ab95", CROWN = "#7d735f", BRICK = "#b98e66", STONE = "#bca888", TILE = "#a9674b", DARK = "#3b3027", EARTH = "#9c8d6c", PAVE = "#c4b394", BELL = "#cbbd9f";
  const HOUSES = ["#cfae80", "#bd9970", "#dcc59c", "#b9a283", "#c79a72"];

  // --- il giro delle mura e il suolo del borgo ---
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2;
  const ring = [[0, Z], [32, 95], [52, 56], [X, 6], [71, -50], [49, -92], [13, -Z], [-36, -103], [-X, -63], [-67, -11], [-51, 43], [-29, 93]];
  p.land(() => plate(p, ring, 0.3, EARTH));
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], h = 7;
    // il fronte che guarda fuori dal borgo
    const one = line(a, b), [ox, , oz] = one(one.span / 2, 0, 1), [mx, , mz] = one(one.span / 2, 0);
    const sign = Math.hypot(ox, oz) > Math.hypot(mx, mz) ? one : line(b, a);
    p.quad(sign(0, 0, 1.2), sign(sign.span, 0, 1.2), sign(sign.span, h), sign(0, h), [shade(STONE, 0.68), shade(STONE, 0.68), STONE, STONE]);
    if (!fine) return;
    p.quad(sign(0, h), sign(sign.span, h), sign(sign.span, h, -2), sign(0, h, -2), shade(STONE, 1.08));
    p.quad(sign(0, 0, -2), sign(sign.span, 0, -2), sign(sign.span, h, -2), sign(0, h, -2), shade(STONE, 0.8));
  });
  // porte e bastioni: torrioni bassi ai vertici
  for (const k of fine ? [0, 3, 6, 8] : [0, 8]) {
    const [x, z] = ring[k], s = k === 0 ? 5.5 : 4.5;
    const cx = x - Math.sign(x) * s, cz = k === 0 ? z - s : k === 6 ? z + s : z;
    box(p, [cx - s, cx + s], [0, 11], [cz - s, cz + s], STONE, { low: shade(STONE, 0.7), top: shade(STONE, 0.85) });
    if (fine && k === 0) pane(p, line([cx - s, cz + s], [cx + s, cz + s]), s, 2.4, 0, 7, DARK);
  }

  // --- le case di pietra e mattoni coi tetti di cotto: [x, z, larghezza, profondità, quante, colmo] ---
  const blocks = [
    [-1, 92, 28, 14, 4, 9], [-14, 75, 28, 20, 7, 10], [17, 76, 30, 20, 7, 9], [-24, 52, 32, 22, 8, 10], [8, 54, 24, 22, 6, 11], [35, 49, 24, 20, 5, 10],
    [-33, 27, 28, 24, 7, 9], [8, 27, 30, 22, 8, 11], [43, 26, 30, 22, 7, 9], [-43, 2, 32, 22, 8, 10], [-6, 9, 18, 10, 3, 11], [40, -2, 40, 26, 12, 10],
    [-42, -23, 28, 18, 5, 10], [22, -22, 32, 20, 8, 11], [52, -27, 24, 24, 6, 9], [-4, -20, 16, 16, 3, 11],
    [-49, -46, 30, 18, 6, 9], [22, -46, 30, 22, 7, 11], [51, -52, 24, 20, 5, 9], [1, -54, 14, 18, 3, 10],
    [-30, -79, 36, 18, 7, 10], [24, -74, 36, 22, 8, 10], [-10, -96, 34, 14, 5, 9], [19, -92, 24, 14, 4, 9], [-46, -62, 20, 12, 3, 9],
  ];
  blocks.forEach(([x, z, w, d, n, h], k) => {
    if (fine) p.within(moved(x, 0, z), () => houses(p, { w, d, h, n, seed: k + 3, colors: HOUSES, tile: TILE }));
    else if (n > 3) {
      const c = HOUSES[k % HOUSES.length], x0 = x - w / 2 + 0.5, x1 = x + w / 2 - 0.5, z0 = z - d / 2 + 0.5, z1 = z + d / 2 - 0.5;
      box(p, [x0, x1], [0, h * 0.62], [z0, z1], c, { top: null });
      roof(p, [x0, x1], [z0, z1], [h * 0.62, h * 0.88], { axis: w > d ? "x" : "z", color: TILE, wall: c });
    }
  });

  // --- piazza della Cisterna col pozzo, la Collegiata e il palazzo comunale merlato ---
  if (fine) {
    p.land(() => plate(p, [[-22, -5], [-3, -5], [-3, -32], [-22, -32]], 0.45, PAVE));
    box(p, [-13, -10], [0, 2.4], [-19, -16], shade(STONE, 1.05));
  }
  box(p, [-48, -26], [0, 14], [-62, -46], BRICK, { top: null });
  roof(p, [-48, -26], [-62, -46], [14, 19], { axis: "x", color: TILE, wall: BRICK });
  box(p, [-26, -10], [0, 18], [-50, -36], BRICK, { low: shade(BRICK, 0.7), top: shade(TILE, 0.9) });
  if (fine) {
    p.within(moved(-18, 18, -43), () => battlements(p, { w: 16, d: 14, h: 3.2, color: BRICK }));
    const f = line([-26, -36], [-10, -36]);
    for (const u of [3.5, 8, 12.5]) for (const y of [6, 11.5]) pane(p, f, u, 1.1, y, y + 3.4, DARK);
    pane(p, line([-48, -46], [-26, -46]), 11, 2, 0, 7, DARK);
  }

  // --- le torri: [x, z, altezza, lato], coi centri dai poligoni di OpenStreetMap ---
  // le distanze fra le torri si stringono con le mura
  const EW = m.torri_est_ovest_m / 110, NS = m.torri_nord_sud_m / 250;
  const towers = [
    [-25, -62, m.altezza_m, 14], [22, -87, m.rognosa_m, 11], [-12, -125, 43, 9], [-8, -110, 41, 9], [1, -123, 31, 9],
    [14, -99, 30, 10], [11, -57, 34, 9], [10, -43, 29, 9], [55, -56, 36, 10], [-55, -42, 28, 10],
    [-21, 2, 40, 10.5], [19, -6, 35, 10], [-21, 33, 32, 10.5], [-50, 125, 24, 9],
  ].slice(0, m.torri);
  towers.forEach(([tx, tz, h, side], k) => {
    const x = tx * EW, z = tz * NS, s = side / 2, big = k < 2;
    const top = k === 0 ? h - 4 : k === 1 ? h - 6 : h;                   // la Grossa e la Rognosa hanno un'edicola in cima
    const tone = shade(TOWER, 0.93 + 0.12 * jitter(k + 2));
    box(p, [x - s, x + s], [0, top - 0.8], [z - s, z + s], tone, { low: shade(tone, 0.68), top: null });
    // la fascia di coronamento e il piano in cima
    const e = s + (big ? 0.9 : 0.35);
    box(p, [x - e, x + e], [top - (big ? 2.2 : 0.8), top], [z - e, z + e], shade(tone, big ? 1.04 : 0.86), { top: null });
    p.quad([x - e, top, z + e], [x + e, top, z + e], [x + e, top, z - e], [x - e, top, z - e], CROWN);
    if (k === 0) box(p, [x - s * 0.5, x + s * 0.5], [top, h], [z - s * 0.5, z + s * 0.5], BELL, { top: TILE });
    if (k === 1) {
      box(p, [x - s * 0.6, x + s * 0.6], [top, h - 2], [z - s * 0.6, z + s * 0.6], BELL, { top: null });
      prism(p, [[x, z + s * 0.6], [x + s * 0.6, z], [x, z - s * 0.6], [x - s * 0.6, z]], h - 2, h - 1.2, { color: TILE });
      box(p, [x - 0.7, x + 0.7], [h - 1.2, h], [z - 0.7, z + 0.7], BELL);
    }
    if (!fine) return;
    for (const f of [line([x - s, z + s], [x + s, z + s]), line([x + s, z + s], [x + s, z - s]), line([x + s, z - s], [x - s, z - s]), line([x - s, z - s], [x - s, z + s])]) {
      for (const [q, y] of [[0.5, top * 0.45], [0.35, top * 0.66], [0.62, top * 0.82]]) pane(p, f, f.span * q, 0.55, y, y + 2.2, DARK, 0.1);
      if (big) pane(p, f, f.span / 2, 1.3, top - 6.5, top - 3.5, DARK, 0.1);
      if (k === 1) pane(p, line([x - s * 0.6, z + s * 0.6], [x + s * 0.6, z + s * 0.6]), s * 0.6, 1.2, top + 0.6, h - 2.8, DARK, 0.1);
    }
  });
  // il campanile della Collegiata, non contato fra le torri
  box(p, [-52, -44], [0, 34], [-70, -62], shade(TOWER, 0.95), { low: shade(TOWER, 0.68), top: TILE });
  if (fine) for (const x of [-50, -46]) pane(p, line([-52, -62], [-44, -62]), x + 52, 1.1, 26, 31, DARK, 0.1);
});
