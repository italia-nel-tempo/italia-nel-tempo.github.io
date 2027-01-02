// castel-tirolo: il mastio quadrato isolato e il lungo palazzo romanico con le bifore e la cappella, sul crinale di terra chiara.
import { drum, faces, jitter, light, line, merlons, pane, plate, prism, ringAt, roof, round, shade, tree, windows, work } from "../parts.js";

// La fronte è quella delle cartoline: il mastio a sinistra, il palazzo a destra.
export default work("castel-tirolo", {
  lunghezza_m: 92, larghezza_m: 40, bifore: 4, altezza_m: 54, ingombro_x_m: 106, ingombro_z_m: 54,
}, (p, fine, m) => {
  const STONE = "#aca08c", PALACE = "#d3c8ae", ROOF = "#9b604b", SLATE = "#6f574c", EARTH = "#b9ac94", DARK = "#42352b", PINE = "#4f6f40";
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, HILL = 18, [RX, RZ] = [m.ingombro_x_m / 2, m.ingombro_z_m / 2];

  // il crinale: pareti di terra a solchi, col bosco al piede
  p.land(() => {
    const n = 12, foot = round(RX, RZ, n), top = round(X + 2, Z + 2, n, 0.6);
    const mid = foot.map(([x, z], k) => { const s = 0.88 + jitter(k * 11) * 0.1; return [x * s, z * s]; });
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, tone = shade(EARTH, 0.74 + jitter(k * 5 + 1) * 0.4);
      p.quad([foot[k][0], 0, foot[k][1]], [foot[j][0], 0, foot[j][1]], [mid[j][0], HILL * 0.4, mid[j][1]], [mid[k][0], HILL * 0.4, mid[k][1]], shade(PINE, 0.85 + jitter(k) * 0.35));
      p.quad([mid[k][0], HILL * 0.4, mid[k][1]], [mid[j][0], HILL * 0.4, mid[j][1]], [top[j][0], HILL, top[j][1]], [top[k][0], HILL, top[k][1]], [shade(tone, 0.82), shade(tone, 0.82), tone, tone]);
    }
    plate(p, top, HILL, "#879260");
    if (fine) for (const [x, z, h] of [[-6, 16, 14], [-48, -14, 10], [40, -24, 9], [-22, -23, 9]]) tree(p, [x, HILL - 2, z], h, h * 0.28, shade(PINE, 0.85 + jitter(x) * 0.3), 7);
  });

  const block = (xs, zs, h, color, { cols = 0, rows = [] } = {}) => {
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], HILL, HILL + h, { color, low: shade(color, 0.74), top: null });
    if (fine && cols) for (const g of faces(xs, zs)) windows(p, g, { n: Math.max(1, Math.round(cols * g.span / (xs[1] - xs[0]))), half: 0.75, rows: rows.map(([a, b]) => [HILL + a, HILL + b]), color: DARK });
  };

  // il mastio: torre quadrata liscia, con le buche in cima e il tetto a piramide
  const K = [-X + 10, -X + 25], KZ = [-7, 8], deck = m.altezza_m - 8;
  prism(p, [[K[0], KZ[1]], [K[1], KZ[1]], [K[1], KZ[0]], [K[0], KZ[0]]], HILL, deck, { color: STONE, low: shade(STONE, 0.72), top: null });
  for (const f of faces(K, KZ)) {
    for (const u of [0.28, 0.5, 0.72]) pane(p, f, f.span * u, 0.9, deck - 4.5, deck - 2, DARK);
    if (fine) pane(p, f, f.span / 2, 0.8, HILL + 13, HILL + 16, DARK);
  }
  drum(p, { x: (K[0] + K[1]) / 2, z: 0.5, n: 4, r0: 8.4 * Math.SQRT2, r1: 0, y0: deck, y1: m.altezza_m, color: ROOF, top: null });

  // il palazzo: corpo lungo col tetto ripido, le bifore in fronte
  const P = [4, X - 4], PZ = [-6, 13], H = 18;
  block(P, PZ, H, PALACE, { cols: 7, rows: [[12.5, 14.2]] });
  roof(p, [P[0] - 1, P[1] + 1], [PZ[0] - 1, PZ[1] + 1], [HILL + H, HILL + H + 9], { hip: 7, color: SLATE });
  const front = line([P[0], PZ[1]], [P[1], PZ[1]]), y = HILL + 6;
  for (let k = 0; k < m.bifore; k++) {
    const u = front.span * (k + 0.5) / m.bifore;
    pane(p, front, u, 2.9, y - 0.6, y + 4.4, "#ece3cd", 0.06);
    if (fine) for (const s of [-1, 1]) light(p, front, u + s * 1.25, 1.05, y, y + 2.6, { color: DARK, w: 0.14, seg: 3 });
    else pane(p, front, u, 2.3, y, y + 3.4, DARK, 0.14);
  }
  // l'avancorpo tondo al cantone e l'ala corta sul retro
  drum(p, { x: X - 5, z: 11, n: fine ? 14 : 6, r0: 5, y0: HILL, y1: HILL + H - 1, color: PALACE, low: shade(PALACE, 0.74), top: null });
  drum(p, { x: X - 5, z: 11, n: fine ? 14 : 6, r0: 5.8, r1: 0, y0: HILL + H - 1, y1: HILL + H + 6, color: SLATE, top: null });
  block([P[1] - 20, P[1]], [-Z, -6], 14, PALACE, { cols: 3, rows: [[8, 10]] });
  roof(p, [P[1] - 21, P[1] + 1], [-Z, -5], [HILL + 14, HILL + 20], { axis: "z", hip: 4, color: SLATE });
  // la cappella col campaniletto a punta
  block([-6, 4], [-4, 9], 14, STONE, { cols: 2, rows: [[7, 10]] });
  roof(p, [-7, 4], [-5, 10], [HILL + 14, HILL + 19], { color: SLATE, wall: STONE });
  block([-3, 1.4], [-8, -3.6], 23, PALACE, { cols: 1, rows: [[19, 21.5]] });
  drum(p, { x: -0.8, z: -5.8, n: 4, r0: 3.4, r1: 0, y0: HILL + 23, y1: HILL + 30, color: ROOF, top: null });

  // i muri sul crinale fra il mastio e il palazzo, coi merli
  const curtain = (a, b, h) => {
    const f = line(a, b), d = [(b[0] - a[0]) / f.span, (b[1] - a[1]) / f.span], g = line([b[0] + d[1] * 1.6, b[1] - d[0] * 1.6], [a[0] + d[1] * 1.6, a[1] - d[0] * 1.6]);
    for (const s of [f, g]) p.quad(s(0, HILL), s(s.span, HILL), s(s.span, HILL + h), s(0, HILL + h), [shade(STONE, 0.72), shade(STONE, 0.72), STONE, STONE]);
    p.quad(f(0, HILL + h), f(f.span, HILL + h), f(f.span, HILL + h, -1.6), f(0, HILL + h, -1.6), shade(STONE, 1.1));
    if (fine) merlons(p, f, { n: Math.round(f.span / 4), y: HILL + h, h: 1.6, color: STONE, plain: true });
  };
  curtain([K[1], 5], [-6, 8], 8);
  curtain([-X, 8], [K[0] + 2, 12], 6);
  curtain([-X, -10], [-X, 8], 6);
  curtain([K[0] + 2, 12], [4, Z], 5);
  curtain([-6, -8], [-X, -10], 6);
}, { turned: true, soil: "#9d9276" });
