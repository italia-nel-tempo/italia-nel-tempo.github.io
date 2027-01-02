// ponte-delle-torri: a Spoleto, il muro altissimo con dieci arcate acute che scavalca la valle fra due versanti boscosi, e la
// torre del fortilizio a un capo. Le regole di WORKS (works.js). La torre sta verso +x. I pezzi comuni sono in parts.js.
import { box, faces, line, lerp, meadow, openwork, pane, shade, slope, smooth, tree, wall, woodland, work } from "../parts.js";

export default work("ponte-delle-torri", {
  lunghezza_m: 230, larghezza_m: 8, altezza_m: 80, arcate: 10,
}, (p, fine, m) => {
  const STONE = "#d2bd96", TOP = "#c3ae89", Z = m.larghezza_m / 2, H = m.altezza_m, L = m.lunghezza_m / 2;
  // i campi [da, a, luce, imposta, freccia]: verso la Rocca (-x) le arcate sono più larghe, verso il Monteluco i piloni più grossi
  const BAYS = [
    [-99, -73, 17, 40, 14], [-73, -48, 15, 45, 14], [-48, -25, 11, 48, 12], [-25, -3, 10, 49, 12], [-3, 18, 9, 50, 11],
    [18, 37, 8, 50, 11], [37, 55, 7, 50, 11], [55, 71, 6.5, 50, 10], [71, 86, 6, 51, 9], [86, 99, 5.5, 53, 8],
  ];
  for (const s of [1, -1]) {
    // le due facce: i capi pieni
    const f = s > 0 ? line([-L, Z], [L, Z]) : line([L, -Z], [-L, -Z]);
    const end = L - 99;
    for (const u of [[0, end], [f.span - end, f.span]]) wall(p, f, { u0: u[0], u1: u[1], y0: 0, y1: H - 2, color: STONE, low: shade(STONE, 0.72) });
  }
  const front = line([-L, Z], [L, Z]);
  BAYS.slice(0, m.arcate).forEach(([a, b, span, spring, rise]) => openwork(p, front, {
    u0: a + L, u1: b + L, n: 1, y0: 0, y1: H - 2, open: span / (b - a), spring, rise, keen: true, seg: fine ? 5 : 2, thick: m.larghezza_m,
    color: STONE, low: shade(STONE, 0.72), back: 0.82,
  }));
  for (const x of [-L, L]) p.quad([x, 0, -Z], [x, 0, Z], [x, H - 2, Z], [x, H - 2, -Z], shade(STONE, 0.86));
  // il muro del condotto in cima, con la strada accanto, e il finestrone di mezzo
  box(p, [-L, L], [H - 2, H - 1], [-Z, Z], TOP, { top: shade(TOP, 0.9) });
  box(p, [-L, L], [H - 1, H], [-Z, -Z + 1.6], STONE, { top: shade(STONE, 1.05) });
  pane(p, front, L - 3, 1.6, H - 9, H - 5, "#4c3f31", 0.12);

  // i versanti, il bosco e il fortilizio
  p.land(() => {
    const rise = x => x < 0 ? 46 * smooth((-x - 40) / 80) : 58 * smooth((x - 45) / 72);
    const zs = [-24, -20, -8, 8, 20, 24], lift = [0, 1.15, 1.1, 0.72, 0.4, 0];
    const nx = fine ? 24 : 10;
    const at = (i, j) => {
      const x = lerp(-126, 126, i / nx);
      return [x, Math.max(0, rise(x) * lift[j]), zs[j]];
    };
    slope(p, { nx, nz: zs.length - 1, at, color: woodland });
    for (const x of [-126, 126]) for (let j = 0; j + 1 < zs.length; j++) {
      const i = x < 0 ? 0 : nx, a = at(i, j), b = at(i, j + 1);
      p.quad([x, 0, a[2]], [x, 0, b[2]], b, a, "#5d7547");
    }
    const count = fine ? 110 : 20;
    for (let k = 0; k < count; k++) {
      const side = k % 2 ? 1 : -1, t = (k * 0.618) % 1, x = side * lerp(52, 122, t), z = lerp(-20, 20, (k * 0.383) % 1);
      const j = Math.max(1, zs.findIndex(v => v >= z)), y = rise(x) * lerp(lift[j - 1], lift[j], (z - zs[j - 1]) / (zs[j] - zs[j - 1]));
      if (Math.abs(z) < Z + 2) continue;
      tree(p, [x, Math.max(0, y - 1), z], fine ? 8 : 11, fine ? 3 : 4.6, k % 3 ? "#4d6b39" : "#5b7c43", fine ? 5 : 4);
    }
    // la torre del fortilizio sul versante del Monteluco
    box(p, [117, 125], [40, 98], [-5, 3], "#cdbb97", { low: "#a8987a", top: "#8e7d62" });
    for (const f of faces([117, 125], [-5, 3])) {
      pane(p, f, f.span / 2, 1, 90, 94, "#3f342a", 0.1);
      if (fine) pane(p, f, f.span / 2, 0.8, 76, 79, "#3f342a", 0.1);
    }
    box(p, [104, 117], [50, 72], [-8, -1], "#c4b08c", { top: "#a96c55" });
  });
}, { turned: true, soil: "#5d7547" });
