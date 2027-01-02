// galleria: il modello condiviso del tipo, le regole di TIPI (tipi.js). I pezzi comuni sono in parts.js.
import {
  TAU, arcade, at, band, box, jitter, line, mix, model, prism, shade, slope, smooth, steps, tree, woodland,
} from "../parts.js";


// galleria: un monte di roccia e bosco e, nel suo piede verso sud, il portale di pietra: l'arco buio coi conci, i pilastri, la
// cornice, i muri d'ala; ne esce una pista di ghiaia fra due cordoli
export default Object.assign(model((p, fine) => {
  const R = 100, FRONT = 46, W = 15, SPRING = 17, PORTAL = "#e0d2ad";
  // quota del monte nel punto (x, z): due cime e i contrafforti; davanti al portale resta la trincea della pista
  const peak = (x, z, cx, cz, h, r) => h * Math.exp(-(((x - cx) / r) ** 2 + ((z - cz) / (r * 0.86)) ** 2));
  const tall = (x, z) => {
    const d = Math.hypot(x, z) / R, ridge = 9 * Math.sin(Math.atan2(x, -z + 8) * 7) * smooth(d * 2.4);
    return Math.max(0, (peak(x, z, -12, -22, 122, 41) + peak(x, z, 38, -6, 62, 30) + peak(x, z, -52, 4, 40, 28) + peak(x, z, 0, 26, 24, 20) + ridge * (1 - d) + 12) * smooth((1 - d) * 3.2));
  };
  const cut = (x, z) => tall(x, z) * (z > FRONT - 11 ? smooth((Math.abs(x) - W - 5 - Math.max(0, z - FRONT) * 0.25) / 16) : 1);
  const rock = (x, y, z) => {
    const bare = smooth((y - 44 + 12 * Math.sin(x / 11 + z / 7)) / 26);
    return mix(woodland(x, y, z), mix("#a39a88", "#cfc6b2", 0.5 + 0.5 * Math.sin(x / 6 - z / 8 + y / 10)), bare);
  };
  const nx = fine ? 60 : 24, nz = fine ? 20 : 7;
  p.land(() => slope(p, { nx, nz, color: rock, at: (i, j) => {
    const a = i / nx * TAU, r = R * (1 - j / nz), x = r * Math.sin(a) - 12 * j / nz, z = r * Math.cos(a) - 22 * j / nz;
    return [x, j ? cut(x, z) : 0, z];
  } }));
  // il portale; dietro la fronte il tetto e i fianchi entrano nel monte
  const wide = W + 10, top = 42;
  p.quad([-wide, top, FRONT - 17], [wide, top, FRONT - 17], [wide, top, FRONT], [-wide, top, FRONT], "#6b8a50");
  for (const s of [-1, 1]) p.quad([s * wide, 0, FRONT - 17], [s * wide, 0, FRONT], [s * wide, top, FRONT], [s * wide, top, FRONT - 17], shade(PORTAL, 0.8));
  arcade(p, line([-wide, FRONT], [wide, FRONT]),
    { n: 1, y0: 0, y1: top, open: W / wide, spring: SPRING, rise: W, seg: fine ? 14 : 7, depth: 3.5, color: PORTAL, low: shade(PORTAL, 0.86),
    dark: "#15110d", floor: "#6d6456" });
  if (fine) {
    const f = line([0, FRONT], [1, FRONT]), n = 13;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k + 0.06, k + 0.94].map(v => Math.PI * v / n), out = k === (n - 1) / 2 ? 6.5 : 4.4, w = k % 2 ? 0.5 : 0.8;
      p.quad(...[[a, W], [b, W], [b, W + out], [a, W + out]].map(([t, r]) => f(-r * Math.cos(t), SPRING + r * Math.sin(t), w)), k % 2 ? "#cbbb91" : "#f1e6c6");
    }
    for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
      box(p, [s * (W + 7) - 2.6, s * (W + 7) + 2.6], [j * 7, j * 7 + 6.5], [FRONT, FRONT + (j % 2 ? 1.6 : 2.1)], j % 2 ? "#d3c49c" : "#ece0bd");
    }
  }
  band(p, line([-wide - 1, FRONT], [wide + 1, FRONT]), { y0: 35, y1: 38, out: 2.6, color: "#efe4c4" });
  box(p, [-wide - 1.5, wide + 1.5], [top, top + 3], [FRONT - 5, FRONT + 2], "#efe4c4");
  for (const s of [-1, 1]) {
    // muro d'ala: si apre verso valle e scende a gradoni
    const steps = fine ? 4 : 2;
    for (let k = 0; k < steps; k++) {
      const [a, b] = [k, k + 1].map(v => v / steps), at = t => [s * (wide - 1 + 13 * t), FRONT - 1 + 27 * t], [q, r] = [at(a), at(b)], h = 30 - 24 * a;
      prism(p, [[q[0], q[1]], [r[0], r[1]], [r[0] + s * 3, r[1]], [q[0] + s * 3, q[1]]], 0, h, { color: shade(PORTAL, 0.94), top: "#efe4c4" });
    }
  }
  // la pista
  const end = 98, road = z => W - 5 + Math.max(0, z - FRONT) * 0.03, edge = [FRONT - 11, end];
  p.quad([-road(edge[0]), 0.9, edge[0]], [road(edge[0]), 0.9, edge[0]], [road(end), 0.9, end], [-road(end), 0.9, end], ["#4e473d", "#4e473d", "#b8ad98", "#b8ad98"]);
  for (const s of [-1, 1]) box(p, s > 0 ? [road(end) - 0.2, road(end) + 1.8] : [-road(end) - 1.8, -road(end) + 0.2], [0, 1.9], [FRONT - 4, end - 1], "#e8dcbd");
  if (fine) p.land(() => {
    for (let k = 0; k < 95; k++) {
      const a = (k * 0.618 % 1) * TAU, r = 62 + jitter(k * 3) * 31, x = r * Math.sin(a), z = r * Math.cos(a), y = cut(x, z);
      if (Math.abs(x) < 42 && z > 0 || y > 52) continue;
      tree(p, [x, y - 1, z], 9 + jitter(k * 5) * 5, 3.4, shade("#4d6e40", 0.85 + jitter(k * 7) * 0.35));
    }
  });
  // il portale, i muri d'ala e la pista: ciò che resta fuori dal versante
}), { mouth: [[-26, 40], [26, 40], [38, 73], [18, 98], [-18, 98], [-38, 73]] });
