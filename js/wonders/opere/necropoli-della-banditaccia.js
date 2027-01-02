// necropoli-della-banditaccia: i grandi tumuli tondi, col tamburo di tufo a cornici sporgenti e la calotta di terra ed erba secca,
// lungo la via sepolcrale con la fila delle tombe a dado e i pini. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { TAU, box, jitter, line, mix, pane, pine, plate, shade, work } from "../parts.js";

export default work("necropoli-della-banditaccia", {
  tumulo_grande_m: 46, larghezza_m: 120, lunghezza_m: 90, altezza_m: 13, tumuli: 7,
}, (p, fine, m) => {
  const TUFF = "#8f6742", RING = "#c19c6a", DRY = "#ab9558", GREEN = "#75843f", SOIL = "#aa936d", GRASS = "#849150", ROAD = "#cdb892", DARK = "#2c211a";
  const W = m.larghezza_m / 2, D = m.lunghezza_m / 2;
  p.land(() => {
    plate(p, [[-W, D - 8], [-W, -D + 9], [-W + 10, -D], [W - 14, -D], [W, -D + 12], [W, D - 10], [W - 12, D], [-W + 9, D]], 0.1, SOIL);
    for (const [x, z, rx, rz] of [[-47, 4, 9, 5], [2, -16, 11, 8], [45, -35, 10, 6], [-27, 35, 7, 5], [35, 2, 8, 5]]) {
      if (fine) plate(p, Array.from({ length: 9 }, (_, k) => [x + rx * Math.sin(k / 9 * TAU) * (0.8 + 0.3 * jitter(k + x)), z + rz * Math.cos(k / 9 * TAU) * (0.8 + 0.3 * jitter(k + z))]), 0.15, GRASS);
    }
    plate(p, [[-W, 8], [-20, 10], [15, 12], [W, 17], [W, 23], [15, 18], [-20, 16], [-W, 14]], 0.2, ROAD);
  });

  // tumulo di raggio r in (x, z), alto h; door = angolo dell'ingresso
  const mound = (x, z, r, h, door, seed) => {
    const n = fine ? (r > 12 ? 30 : 18) : r > 12 ? 12 : 6, drumTop = Math.min(5.2, 2.6 + r * 0.12);
    const at = (k, q, y) => [x + q * Math.sin(k / n * TAU), y, z + q * Math.cos(k / n * TAU)];
    const ring = (q0, y0, q1, y1, color) => {
      for (let k = 0; k < n; k++) p.quad(at(k, q0, y0), at(k + 1, q0, y0), at(k + 1, q1, y1), at(k, q1, y1), typeof color === "function" ? color(k) : color);
    };
    ring(r - 0.6, 0, r - 0.6, drumTop * 0.55, shade(TUFF, 0.82));
    if (fine) {
      // le cornici: due tori sporgenti e il listello in cima
      ring(r - 0.6, drumTop * 0.55, r, drumTop * 0.65, RING);
      ring(r, drumTop * 0.65, r - 0.5, drumTop * 0.76, shade(RING, 0.8));
      ring(r - 0.5, drumTop * 0.76, r - 0.05, drumTop * 0.88, RING);
      ring(r - 0.05, drumTop * 0.88, r - 0.5, drumTop, shade(RING, 1.08));
    } else {
      ring(r - 0.6, drumTop * 0.55, r, drumTop * 0.7, RING);
      ring(r, drumTop * 0.7, r - 0.9, drumTop, RING);
    }
    // la calotta, a chiazze di erba secca e verde
    const shape = fine ? [[0.97, 0], [0.86, 0.38], [0.67, 0.68], [0.44, 0.88], [0.2, 0.98], [0, 1]] : [[0.97, 0], [0.7, 0.66], [0, 1]];
    for (let i = 0; i + 1 < shape.length; i++) {
      const [[a, b], [c, d]] = [shape[i], shape[i + 1]], y = t => drumTop + (h - drumTop) * t;
      const tone = k => mix(DRY, GREEN, jitter(seed + k * 7 + i * 31) * (fine ? 0.75 : 0.5));
      for (let k = 0; k < n; k++) {
        if (c) p.quad(at(k, r * a, y(b)), at(k + 1, r * a, y(b)), at(k + 1, r * c, y(d)), at(k, r * c, y(d)), tone(k));
        else p.tri(at(k, r * a, y(b)), at(k + 1, r * a, y(b)), at(0, 0, y(d)), tone(k));
      }
    }
    // l'ingresso: il corridoio incassato e la porta buia, fra due muretti di blocchi
    const s = Math.sin(door), c = Math.cos(door), half = Math.max(1.2, r * 0.09);
    const spot = (u, out) => [x + s * out + c * u, z + c * out - s * u];
    const front = line(spot(-half, r + 0.2), spot(half, r + 0.2));
    pane(p, front, half, half * 0.75, 0.2, drumTop * 0.95, DARK, 0.15);
    if (!fine) return;
    const quad = (pts, y, color) => p.quad(...pts.map(([px, pz]) => [px, y, pz]), color);
    quad([spot(-half, r - 0.4), spot(half, r - 0.4), spot(half, r + 4), spot(-half, r + 4)], 0.3, shade(DARK, 2.2));
    for (const u of [-half - 0.5, half + 0.5]) {
      const a = spot(u, r), b = spot(u, r + 4);
      const wall = line(a, b);
      for (const w of [-0.4, 0.4]) p.quad(wall(0, 0, w), wall(4, 0, w), wall(4, 1.5, w), wall(0, 1.5, w), shade(TUFF, 1.05));
      p.quad(wall(0, 1.5, -0.4), wall(4, 1.5, -0.4), wall(4, 1.5, 0.4), wall(0, 1.5, 0.4), RING);
    }
  };

  // sette tumuli: [x, z, raggio, altezza, ingresso]
  const big = m.tumulo_grande_m / 2;
  [[-30, -18, big, m.altezza_m, 0.5], [28, -21, 18, 11, -0.4], [-42, 27, 9.5, 6.5, 2.6], [-14, 29, 8.5, 6, Math.PI],
    [51, -3, 7, 5, -0.9], [4, -34, 6.5, 4.8, 0.3], [49, 33, 6, 4.5, Math.PI]].slice(0, m.tumuli)
    .forEach(([x, z, r, h, door], k) => mound(x, z, r, h, door, k * 101));

  // le tombe a dado, in schiera sulla via
  for (let k = 0; k < 5; k++) {
    const x = -3 + k * 8.4, z = 25 + k * 0.5;
    box(p, [x, x + 7], [0, 3.2], [z, z + 7], TUFF, { low: shade(TUFF, 0.7), top: shade(GREEN, 1.15) });
    box(p, [x - 0.3, x + 7.3], [3.2, 3.9], [z - 0.3, z + 7.3], RING, { low: shade(RING, 0.8), top: fine ? shade(RING, 0.9) : shade(GREEN, 1.1) });
    pane(p, line([x + 7, z], [x, z]), 3.5, 1, 0.2, 2.5, DARK, 0.08);
  }

  // i pini a ombrello e i cespugli
  p.land(() => {
    [[-55, 3, 11], [-6, -7, 10], [4, -6, 8.5], [55, -27, 11], [-56, -40, 10], [-27, 39, 9], [35, 5, 9], [-52, 39, 8], [20, 40, 8], [56, 12, 9]]
      .forEach(([x, z, h], k) => { if (fine || k % 5 === 0) pine(p, [x, 0, z], h, h * 0.36, fine); });
  });
}, { turned: true });
