// stadio-artemio-franchi: l'anello bianco di cemento a D allungata, sui suoi telai a vista, con la tribuna coperta dalla sottile
// pensilina a sbalzo, le tre scale elicoidali e l'alta torre di Maratona col pennone. La tribuna coperta e l'ingresso guardano
// +z. I pezzi comuni sono in parts.js.
import { box, disc, drum, line, pane, plate, shade, work } from "../parts.js";

export default work("stadio-artemio-franchi", {
  larghezza_m: 270, profondita_m: 144, altezza_m: 75, gradinate_m: 13.65, pensilina_m: 110, scale_elicoidali: 3,
}, (p, fine, m) => {
  const WHITE = "#e8e3d3", UNDER = "#6f6a5e", SEATS = "#54468f", SEATS2 = "#6a5aa6", YELLOW = "#e0b93e", GRASS = "#558a3b",
    PLASTER = "#ddd0ae", GLASS = "#4b5a5c", CANOPY = "#dcc78f", STAIR = "#f2ead2", PANE = "#b9cfca", STEEL = "#8b9092";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, top = m.gradinate_m;
  const back = D - 8;                                     // il filo delle gradinate scoperte: le scale sporgono oltre

  // --- l'anello: un punto di fuori e quello di dentro, a giro ------------------------------------------------------------------
  const half = [[0, 1], [98, 1], [111, 0.94], [122, 0.88], [129, 0.79], [131, 0.65], [131, 0.47], [W, 0.47], [W, 0.05], [134, -0.2],
    [128, -0.45], [118, -0.66], [104, -0.83], [86, -0.96], [64, -1], [0, -1]];
  const side = half.map(([x, z]) => [x, z > 0 ? z * (D - 4.5) : z * back]);
  const full = [...side, ...side.slice(1, -1).reverse().map(([x, z]) => [-x, z])];
  const ring = fine ? full : full.filter((q, k) => ![2, 4, 7, 9, 11, 13].includes(k) && ![18, 20, 22, 24, 27, 29].includes(k));
  const inner = ([x, z]) => {
    const a = Math.min(Math.abs(x), 62);                  // raggio di dentro attorno all'asse del campo
    const dx = x - Math.sign(x) * a, d = Math.hypot(dx, z) || 1, r = Math.min(d, 43);
    return [Math.sign(x) * a + dx / d * Math.min(r, d - 24), z / d * Math.min(r, d - 24)];
  };
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], ia = inner(a), ib = inner(b);
    const at = ([x, z], y) => [x, y, z], mid = (q, w, t) => q.map((v, i) => v + (w[i] - v) * t);
    // le gradinate viola, la parte bassa più chiara, e l'orlo bianco in cima
    p.quad(at(a, top), at(b, top), at(mid(b, ib, 0.6), 5.5), at(mid(a, ia, 0.6), 5.5), SEATS);
    p.quad(at(mid(a, ia, 0.6), 5.5), at(mid(b, ib, 0.6), 5.5), at(ib, 1.4), at(ia, 1.4), SEATS2);
    p.quad(at(ia, 0), at(ib, 0), at(ib, 1.4), at(ia, 1.4), WHITE);
    const span = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (span < 0.5) return;
    const f = line(a, b);
    p.quad(f(0, top - 1.1, 0.3), f(span, top - 1.1, 0.3), f(span, top + 0.5, 0.3), f(0, top + 0.5, 0.3), WHITE);
    p.quad(f(0, top + 0.5, 0.3), f(span, top + 0.5, 0.3), f(span, top + 0.5, -1.6), f(0, top + 0.5, -1.6), shade(WHITE, 1.06));
    // sotto, il vuoto in ombra coi telai di cemento a vista e la trave di mezzo
    p.quad(f(0, 0, -6), f(span, 0, -6), f(span, top - 1.1, -0.2), f(0, top - 1.1, -0.2), UNDER);
    pane(p, f, span / 2, span / 2, 6, 6.8, WHITE, 0);
    const n = Math.max(1, Math.round(span / (fine ? 8 : 24)));
    for (let i = 0; i <= n; i++) {
      const u = i * span / n;
      p.quad(f(u - 0.65, 0), f(u + 0.65, 0), f(u + 0.65, top - 1, 0.1), f(u - 0.65, top - 1, 0.1), WHITE);
      // le scalette gialle fra i settori
      if (!fine) continue;
      const t = u / span, o = mid(a, b, t), q = mid(ia, ib, t), s = [(b[0] - a[0]) / span * 0.8, (b[1] - a[1]) / span * 0.8];
      p.quad([o[0] - s[0], top + 0.08, o[1] - s[1]], [o[0] + s[0], top + 0.08, o[1] + s[1]],
        [mid(o, q, 0.6)[0] + s[0], 5.6, mid(o, q, 0.6)[1] + s[1]], [mid(o, q, 0.6)[0] - s[0], 5.6, mid(o, q, 0.6)[1] - s[1]], YELLOW);
    }
  });
  plate(p, ring.map(inner), 0.3, "#9d9a8c");
  const [L, V] = [52.5, 34];
  p.quad([-L, 0.4, V], [L, 0.4, V], [L, 0.4, -V], [-L, 0.4, -V], GRASS);
  if (fine) for (let k = 0; k < 5; k++) {
    const a = -L + (2 * k + 1) * L / 5.5, b = a + L / 5.5;
    p.quad([a, 0.45, V], [b, 0.45, V], [b, 0.45, -V], [a, 0.45, -V], shade(GRASS, 1.14));
  }

  // --- il corpo d'ingresso sotto la tribuna coperta, a lesene e finestre alte ------------------------------------------------
  box(p, [-98, 98], [0, 10], [D - 6.5, D], PLASTER, { low: shade(PLASTER, 0.72), top: WHITE });
  box(p, [-30, 30], [10, 12.4], [D - 5.5, D - 0.5], PLASTER, { top: WHITE });
  const front = line([-98, D], [98, D]);
  for (let u = 5; u < front.span - 3; u += fine ? 6.5 : 19.5) pane(p, front, u, 1.2, 2.5, 8.4, GLASS, 0.1);
  if (fine) for (let k = -3; k <= 3; k++) pane(p, front, front.span / 2 + k * 8.6, 0.9, 0, 11.8, WHITE, 0.2);

  // --- la pensilina di Nervi: la lastra sottile a sbalzo sui mensoloni -------------------------------------------------------
  const P = m.pensilina_m / 2, z0 = D - 5, z1 = z0 - 22.5;
  const roof = [[z0, 15.2], [z0 - 6, 18], [z0 - 13, 18.4], [z1, 17]];
  for (let s = 0; s + 1 < roof.length; s++) {
    const [[za, ya], [zb, yb]] = [roof[s], roof[s + 1]];
    p.quad([-P, ya, za], [P, ya, za], [P, yb, zb], [-P, yb, zb], shade(CANOPY, [0.88, 1.02, 0.95][s]));
    p.quad([-P, ya - 0.7, za], [P, ya - 0.7, za], [P, yb - 0.7, zb], [-P, yb - 0.7, zb], shade(CANOPY, 0.7));
  }
  p.quad([-P, 16.3, z1], [P, 16.3, z1], [P, 17, z1], [-P, 17, z1], WHITE);
  const ribs = fine ? 24 : 6;
  for (let k = 0; k < ribs; k++) {
    const x = -P + 0.4 + k * (2 * P - 0.8) / (ribs - 1);
    p.quad([x, top - 3, z0 - 2], [x, 14.8, z0], [x, 17.4, z0 - 6], [x, 11, z0 - 5], WHITE);
    p.tri([x, 17.4, z0 - 6], [x, 16.4, z1], [x, 15.6, z0 - 6], shade(CANOPY, 0.82));
  }

  // --- la torre di Maratona: la lama bianca con la vetrata verso il campo, la terrazza a sbalzo e il pennone -----------------
  const tz = -back - 1.5, shaft = H - 15;
  box(p, [-3.6, 3.6], [0, shaft], [tz - 2.4, tz + 2.4], WHITE, { low: shade(WHITE, 0.82), top: shade(WHITE, 0.95) });
  box(p, [-1.8, 1.8], [top + 5, shaft - 3], [tz + 2.4, tz + 3], PANE, { low: shade(PANE, 0.9), top: WHITE });
  if (fine) for (let y = top + 8; y < shaft - 4; y += 3.2) box(p, [-1.9, 1.9], [y, y + 0.25], [tz + 3, tz + 3.1], STEEL);
  drum(p, { x: 0, z: tz + 4, n: fine ? 14 : 6, r0: 4, r1: 7.5, y0: top + 0.4, y1: top + 3.4, color: WHITE });
  drum(p, { x: 0, z: tz, n: 4, r0: 0.55, r1: 0.3, y0: shaft, y1: H, color: STEEL });

  // --- le tre scale elicoidali: la rampa che sale a spirale sul suo pilastro ----------------------------------------------
  const turns = fine ? 26 : 7;
  for (const [x, z, from] of [[-66, -back, 0], [66, -back, 0], [-112, -back * 0.72, -0.9]]) {
    const at = (t, r, dy = 0) => {
      const a = Math.PI + from + t * Math.PI * 1.75;
      return [x + r * Math.sin(a), Math.max(0, t * top + dy), z + r * Math.cos(a)];
    };
    for (let i = 0; i < turns; i++) {
      const [a, b] = [i / turns, (i + 1) / turns];
      p.quad(at(a, 3.4, 0.3), at(b, 3.4, 0.3), at(b, 8.5, 0.3), at(a, 8.5, 0.3), STAIR);
      p.quad(at(a, 8.5, -0.9), at(b, 8.5, -0.9), at(b, 8.5, 0.3), at(a, 8.5, 0.3), STAIR);
      p.quad(at(a, 8.5, 0.3), at(b, 8.5, 0.3), at(b, 8.5, 1.8), at(a, 8.5, 1.8), STAIR);
    }
    drum(p, { x, z, n: 4, r0: 0.8, y0: 0, y1: top, color: WHITE });
  }

  // --- le torri dei fari ----------------------------------------------------------------------------------------------------
  for (const [x, z] of [[-122, 58], [122, 58], [-118, -50], [118, -50]]) {
    drum(p, { x, z, n: 4, r0: 0.9, r1: 0.5, y0: 0, y1: 36, color: STEEL, top: null });
    const f = line([x - 4, z], [x + 4, z]);
    pane(p, f, 4, 4, 35, 43, shade(STEEL, 0.75), 0);
    if (fine) for (const y of [36.6, 39, 41.4]) for (const u of [1.3, 4, 6.7]) { disc(p, f, u, y, 0.8, "#eef0ec", 0.1, 5); disc(p, f, u, y, 0.8, "#eef0ec", -0.1, 5); }
  }
}, { turned: true });
