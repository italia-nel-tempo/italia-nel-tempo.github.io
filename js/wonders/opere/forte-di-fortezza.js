// forte-di-fortezza: tre blocchi di granito grigio uno sopra l'altro sul pendio, le casematte a feritoie e il lago accanto.
import { WATER, drum, jitter, line, meadow, pane, plate, prism, roof, shade, tree, woodland, work } from "../parts.js";

// I tre forti sono avvicinati fra loro; il forte basso è in fronte, col lago alla sua sinistra.
export default work("forte-di-fortezza", {
  dislivello_forte_alto_m: 75, blocchi: 3, altezza_m: 94, ingombro_x_m: 210, ingombro_z_m: 180,
}, (p, fine, m) => {
  const GRANITE = "#b7b4ab", CORNICE = "#d5d2c7", ROOF = "#858580", ROCK = "#918c80", DARK = "#37332e", PINE = "#47653f";
  const X = m.ingombro_x_m / 2, Z = m.ingombro_z_m / 2, HIGH = m.dislivello_forte_alto_m + 4;   // i due ripiani distano quanto il dislivello

  // il terreno: prato, lago, i due dossi boscosi che portano il forte medio e quello alto
  // un dosso: a metà altezza il fianco rientra e sporge, a chiazze di bosco e di roccia
  const mound = (foot, top, h) => {
    const mid = foot.map(([x, z], k) => { const t = 0.45 + jitter(k * 11 + h) * 0.25; return [x + (top[k][0] - x) * t, z + (top[k][1] - z) * t]; });
    const rows = [[foot, 0], [mid, h * 0.5], [top, h]];
    for (let r = 0; r < 2; r++) foot.forEach((_, k) => {
      const j = (k + 1) % foot.length, [a, ya] = rows[r], [b, yb] = rows[r + 1];
      p.quad([a[k][0], ya, a[k][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[k][0], yb, b[k][1]],
        jitter(k * 13 + r * 5 + h) > 0.8 ? shade(ROCK, 0.85 + jitter(k) * 0.3) : shade(woodland(a[k][0], ya, a[k][1]), 0.72 + jitter(k * 7 + r * 3 + h) * 0.45));
    });
    if (fine) foot.forEach((_, k) => { for (const t of [0.2, 0.75]) tree(p, [mid[k][0] * (1 - t) + foot[k][0] * t, h * 0.5 * (1 - t) - 2, mid[k][1] * (1 - t) + foot[k][1] * t], 9, 3.2, shade(PINE, 0.85 + jitter(k * 17 + t) * 0.35), 5); });
  };
  p.land(() => {
    plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], 0.1, meadow(0, 0, 0));
    plate(p, [[-X, Z], [-52, Z], [-44, 55], [-50, 20], [-72, 4], [-X, 0]], 0.6, WATER);
    mound([[-86, 22], [24, 24], [36, -14], [14, -60], [-62, -62], [-94, -20]], [[-70, 12], [6, 12], [12, -10], [2, -36], [-58, -38], [-74, -14]], 30);
    mound([[-4, -2], [88, 6], [X, -34], [X - 4, -Z], [6, -Z], [-22, -52]], [[22, -36], [72, -34], [86, -52], [82, -78], [28, -80], [16, -58]], HIGH);
    if (fine) for (let k = 0; k < 26; k++) {
      const x = -95 + jitter(k * 3) * 60 + (k % 2) * 140, z = -82 + jitter(k * 5 + 1) * 40;
      tree(p, [x, 0, z], 16 + jitter(k) * 12, 5, shade(PINE, 0.85 + jitter(k * 9) * 0.3), 5);
    }
  });

  // un forte: muro di granito a scarpa sul poligono, cornice chiara, tetto piano erboso e una o due file di feritoie
  const fort = (pts, y0, h, rows, roofTop) => {
    const y = y0 + h;
    pts.forEach((a, k) => {
      const b = pts[(k + 1) % pts.length], f = line(a, b), low = shade(GRANITE, 0.72);
      p.quad(f(0, y0), f(f.span, y0), f(f.span, y - 1.6), f(0, y - 1.6), [low, low, GRANITE, GRANITE]);
      p.quad(f(0, y - 1.6, 0.5), f(f.span, y - 1.6, 0.5), f(f.span, y, 0.5), f(0, y, 0.5), CORNICE);
      const n = Math.max(1, Math.floor(f.span / (fine ? 7 : 20)));
      for (let i = 0; i < n; i++) for (const r of fine ? rows : rows.slice(-1)) pane(p, f, f.span * (i + 0.5) / n, fine ? 1 : 1.8, y0 + r, y0 + r + 2.4, DARK, 0.2);
    });
    plate(p, pts, y, roofTop);
  };
  const ridge = (x0, x1, z0, z1, y) => {
    prism(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, y + 2, { color: GRANITE, top: null });
    roof(p, [x0 - 1, x1 + 1], [z0 - 1, z1 + 1], [y + 2, y + 6], { hip: Math.min(x1 - x0, z1 - z0) / 2, axis: x1 - x0 > z1 - z0 ? "x" : "z", color: ROOF });
  };

  // forte basso: largo, col bastione spezzato sul fronte e due cortine basse sul ripiano
  fort([[-32, 32], [-32, 66], [-8, 82], [52, 82], [84, 62], [84, 32]], 0, 15, [3.5, 8.5], "#7a9150");
  prism(p, [[-16, 60], [54, 60], [54, 44], [-16, 44]], 15, 21, { color: shade(GRANITE, 1.04), top: "#87995c" });
  if (fine) for (let k = 0; k < 9; k++) pane(p, line([-16, 60], [54, 60]), 5 + k * 7.5, 0.9, 16.5, 19, DARK, 0.15);
  // forte medio, a mezza costa
  fort([[-64, -30], [-66, 0], [-48, 8], [0, 8], [6, -8], [-4, -30]], 30, 14, [3, 8], "#7b9251");
  ridge(-46, -18, -24, -10, 44);
  ridge(-14, -2, -24, -2, 44);
  // forte alto, coi tetti bassi a padiglione
  fort([[24, -76], [20, -54], [32, -40], [70, -40], [84, -54], [80, -76]], HIGH, 11, [2.5, 6.8], "#aaa69b");
  prism(p, [[30, -46], [72, -46], [72, -56], [30, -56]], HIGH + 11, HIGH + 13, { color: GRANITE, top: "#a29e93" });
  ridge(28, 46, -72, -50, HIGH + 9);
  ridge(54, 76, -70, -54, HIGH + 9);
  drum(p, { x: 24, z: -53, n: fine ? 12 : 6, r0: 7, y0: HIGH, y1: HIGH + 12, color: GRANITE, top: "#a29e93" });
}, { turned: true, soil: "#77806a" });
