// viadotto-sfalassa: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  WATER, along, beam, drum, jitter, lerp, mix, moved, oval, prism, relief, shade, smooth, strut, work,
} from "../parts.js";

// Tirante o corrimano fra due punti: nastro a croce largo wide, visto da ogni lato.
function cable(p, a, b, wide, color) {
  const h = wide / 2;
  for (const [x, y, z] of [[0, h, 0], [0, 0, h]]) {
    p.quad([a[0] - x, a[1] - y, a[2] - z], [b[0] - x, b[1] - y, b[2] - z], [b[0] + x, b[1] + y, b[2] + z], [a[0] + x, a[1] + y, a[2] + z], color);
  }
}


// Viadotto Sfalassà: la strada d'acciaio posa su due coppie di gambe inclinate, che partono dal piede delle pile di cemento e la
// raggiungono a un terzo della luce; sotto, la valle verde e profonda.
export default work("viadotto-sfalassa", {
  altezza_m: 253.78, luce_m: 376, luce_fra_le_gambe_m: 156, luci_laterali_m: 110, gambe_inclinate: 4, pile_verticali: 2,
}, (p, fine, m) => {
  const CONCRETE = "#e6e1d3", DIM = "#9c978a", STEEL = "#7e8d99", H = m.altezza_m, B = m.luce_m / 2, A = m.luce_fra_le_gambe_m / 2, FOOT = H - 132, END = 258, OUT = 222, W = 9.5;
  const ground = [[-END, 0], [-244, 66], [-226, 118], [-206, 134], [-B, FOOT], [-168, 112], [-120, 70], [-70, 30], [-26, 5], [-10, 0], [10, 0], [30, 7],
    [76, 36], [124, 78], [168, 110], [B, FOOT], [206, 130], [226, 112], [244, 62], [END, 0]];
  const deep = oval(END, 140, 0.45), few = [-END, -232, -B, -120, -10, 10, 124, B, 232, END];
  const xs = fine ? ground.flatMap(([x], k) => (k + 1 < ground.length && ground[k + 1][0] - x > 28 ? [x, (x + ground[k + 1][0]) / 2] : [x])) : few;
  p.within(moved(0, 0, 0, 0.16), () => {
    relief(p, { xs, nz: fine ? 20 : 10, deep, fall: 0.68, y: (x, v) => along(ground, x) * (1 + 0.07 * Math.sin(x / 23 + v * 4) * Math.abs(v)),
      color: (x, y, z) => { const dry = Math.sin(x / 15 + z / 11) * Math.sin(z / 21 - x / 37 + 1); return dry > 0.55 ? "#a59a68"
        : mix("#567a40", "#83a052", 0.5 + 0.5 * Math.sin(x / 27 + z / 33)); } });
    const wet = fine ? 8 : 2;
    for (let k = 0; k < wet; k++) {
      const [a, b] = [k, k + 1].map(v => -1 + 2 * v / wet), q = v => 3 * Math.sin(v * 5);
      p.quad([q(a) - 5, 0.8, a * deep(0)], [q(a) + 5, 0.8, a * deep(0)], [q(b) + 5, 0.8, b * deep(0)], [q(b) - 5, 0.8, b * deep(0)], WATER);
    }
    if (fine) for (let k = 0; k < 110; k++) {
      const x = (jitter(k * 3 + 5) - 0.5) * 2 * 226, v = (jitter(k * 7 + 4) - 0.5) * 1.6, z = v * deep(x), y = along(ground, x) * smooth((1 - Math.abs(v)) / 0.68);
      if (Math.abs(x) < 16 || (Math.abs(z) < 24 && Math.abs(x) > 60) || y < 4) continue;
      drum(p, { x, z, n: 5, r0: 5.5, r1: 2.6, y0: y - 2, y1: y + 6 + 4 * jitter(k), color: shade("#5f8145", 0.8 + jitter(k * 11) * 0.4), low: "#3d5a30" });
    }
    // la strada: cassone d'acciaio e soletta
    beam(p, { from: -OUT, to: OUT, z: [-5.5, 5.5], y0: H - 7, y1: H - 1.4, color: STEEL, low: shade(STEEL, 0.72), top: null });
    beam(p, { from: -OUT, to: OUT, z: [-W, W], y0: H - 1.6, y1: H, color: "#a5b0b8", top: "#74716c" });
    if (fine) for (let x = -OUT + 5; x < OUT; x += 11) for (const s of [-1, 1]) p.quad([x - 0.5, H - 7, s * 5.65], [x + 0.5, H - 7, s * 5.65],
      [x + 0.5, H - 1.6, s * 5.65], [x - 0.5, H - 1.6, s * 5.65], shade(STEEL, 0.78));
    for (const s of [-1, 0, 1]) beam(p, { from: -OUT, to: OUT, z: [s * (W - 0.4) - 0.4, s * (W - 0.4) + 0.4], y0: H, y1: H + 1.4, color: "#dcd9d0", low: "#a9a69c" });
    for (const q of [-1, 1]) {
      // la pila di cemento, col blocco da cui parte la gamba
      strut(p, [q * B, FOOT - 6, 0, 5, 9], [q * B, H - 7, 0, 3.6, 7.5], CONCRETE, { low: DIM });
      prism(p, [[q * B - 9, 12], [q * B + 9, 12], [q * B + 9, -12], [q * B - 9, -12]], FOOT - 14, FOOT + 1.5, { color: "#d8d2c2", low: DIM });
      for (const s of [-1, 1]) strut(p, [q * (B - 6), FOOT, s * 11, 2.6, 1.7], [q * A, H - 6.5, s * 4.4, 3.4, 1.4], "#efeae0", { low: "#c3bcad", top: null });
      // il traliccio a zig-zag fra le due gambe
      const on = (t, s) => [q * lerp(B - 6, A, t), lerp(FOOT, H - 6.5, t), s * lerp(11, 4.4, t)], knots = fine ? [0.06, 0.24, 0.42, 0.58, 0.72, 0.84, 0.94] : [0.2, 0.55, 0.85];
      knots.forEach((t, k) => { if (k) cable(p, on(knots[k - 1], k % 2 ? 1 : -1), on(t, k % 2 ? -1 : 1), 1.5, "#d8d1c2"); });
    }
  });
}, { turned: true });
