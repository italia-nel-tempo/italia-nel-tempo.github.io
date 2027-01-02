// palazzo-della-ragione-padova: il gran tetto di piombo a carena rovesciata con gli abbaini tondi, le doppie logge sui
// due lati lunghi e la merlatura bianca. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { arcade, box, disc, jitter, light, line, pane, shade, wall, work } from "../parts.js";

export default work("palazzo-della-ragione-padova", {
  lunghezza_m: 87.9, larghezza_m: 45.6, altezza_m: 35, altezza_merli_m: 26, arcate_loggia: 22,
}, (p, fine, m) => {
  const BRICK = "#cfa27a", STONE = "#a99c8c", WHITE = "#efe9db", CREAM = "#e6d3a4", LEAD = "#99a0a8", SLATE = "#6f7279", DARK = "#53382c", VOID = "#3a2b22";
  const L = m.lunghezza_m / 2, T = m.larghezza_m / 2, X = L - 2, Z = 13.5, ZL = 19.2, TOP = m.altezza_merli_m, seg = fine ? 5 : 3;

  // --- il salone: muri alti coi tondi, la fascia e la merlatura
  box(p, [-X, X], [0, TOP - 1.6], [-Z, Z], BRICK, { low: shade(BRICK, 0.7), top: "#8c8f94" });
  const walls = [line([-X, Z], [X, Z]), line([X, Z], [X, -Z]), line([X, -Z], [-X, -Z]), line([-X, -Z], [-X, Z])];
  walls.forEach((f, k) => {
    wall(p, f, { y0: TOP - 2.6, y1: TOP - 1.6, w: 0.15, color: WHITE, low: WHITE });
    const n = fine ? Math.round(f.span / 2.6) : Math.round(f.span / 10);
    for (let i = 0; i <= n; i++) {
      const u = 0.6 + (f.span - 1.2) * i / n, w = fine ? 0.6 : 1.4;
      p.quad(f(u - w, TOP - 1.6, 0.1), f(u + w, TOP - 1.6, 0.1), f(u + w * 0.5, TOP - 0.5, 0.1), f(u - w * 0.5, TOP - 0.5, 0.1), WHITE);
      p.tri(f(u - w * 0.5, TOP - 0.5, 0.1), f(u + w * 0.5, TOP - 0.5, 0.1), f(u, TOP, 0.1), WHITE);
    }
    if (!fine) return;
    const ends = k % 2;
    for (let i = 0; i < (ends ? 3 : 10); i++) disc(p, f, (i + 0.5) * f.span / (ends ? 3 : 10), 20.8, 0.75, VOID, 0.12, 8);
    if (ends) for (let i = 0; i < 4; i++) light(p, f, (i + 0.5) * f.span / 4, 1, 11, 14.5, { color: VOID, frame: WHITE, edge: 0.3, seg });
    if (ends) for (let i = 0; i < 3; i++) light(p, f, (i + 0.5) * f.span / 3, 2, 0, 4, { color: VOID, seg });
  });

  // --- il tetto: la carena di piombo coi capi tondi, a lastre
  const RX = X - 0.8, RZ = Z - 0.4, y0 = TOP - 1.6, H = m.altezza_m - y0, end = 17;
  const nu = fine ? 40 : 10, nv = fine ? 14 : 6;
  const height = (x, a) => {
    const over = Math.max(0, Math.abs(x) - (RX - end)) / end, s = Math.sqrt(Math.max(0, 1 - over * over));
    return [x, y0 + H * s ** 0.75 * Math.sin(a) ** 0.72, RZ * (0.6 + 0.4 * s) * Math.cos(a)];
  };
  const us = Array.from({ length: nu + 1 }, (_, i) => {
    const t = i / nu * 2 - 1;
    return Math.sign(t) * RX * Math.sin(Math.abs(t) ** 0.8 * Math.PI / 2);
  });
  p.sheet(Array.from({ length: nv + 1 }, (_, j) => us.map(x => height(x, Math.PI * j / nv))),
    (x, y) => shade(LEAD, 0.82 + 0.2 * (y - y0) / H + (jitter(Math.round(x * 3)) - 0.5) * 0.14));
  box(p, [-0.2, 0.2], [m.altezza_m - 0.6, m.altezza_m], [-0.2, 0.2], SLATE);
  // gli abbaini tondi, sette per falda
  if (fine) for (const a of [Math.PI * 0.2, Math.PI * 0.8]) for (let i = 0; i < 7; i++) {
    const [x, y, z] = height((i - 3) * 8.6, a), s = Math.sign(z), f = line([x - s * 1.3, z + s * 0.5], [x + s * 1.3, z + s * 0.5]);
    light(p, f, 1.3, 1, y - 0.2, y + 0.7, { color: VOID, frame: WHITE, edge: 0.3, seg, w: 0.05 });
    p.quad(f(-0.1, y + 2, 0.05), f(2.7, y + 2, 0.05), f(2.7, y + 1.6, -2), f(-0.1, y + 1.6, -2), SLATE);
  }

  // --- le logge sui due lati lunghi
  for (const s of [1, -1]) {
    const f = s > 0 ? line([-X - 1.4, s * ZL], [X + 1.4, s * ZL]) : line([X + 1.4, s * ZL], [-X - 1.4, s * ZL]);
    const span = f.span, depth = ZL - Z;
    // sotto: gli archi grandi di pietra scura
    if (fine) arcade(p, f, { n: 10, y0: 0, y1: 10, open: 0.78, spring: 4, rise: 3.6, seg: 7, depth: 1.8, color: STONE, dark: VOID });
    else {
      wall(p, f, { y0: 0, y1: 10, color: STONE });
      for (let i = 0; i < 5; i++) pane(p, f, (i + 0.5) * span / 5, span / 13, 0, 7, VOID, 0.08);
    }
    // sopra: la loggia alta di archi bianchi su colonnine
    if (fine) {
      arcade(p, f, { n: m.arcate_loggia, y0: 11.4, y1: 17.8, open: 0.82, spring: 14.6, rise: 1.65, seg: 4, depth: 2.4, color: WHITE, low: WHITE, dark: DARK, jamb: "#d9cbb4" });
      for (let i = 0; i < m.arcate_loggia * 4; i++) pane(p, f, (i + 0.5) * span / (m.arcate_loggia * 4), 0.2, 11.5, 12.6, "#c9bca6", 0.15);
    } else {
      wall(p, f, { y0: 11.4, y1: 17.8, color: WHITE, low: WHITE });
      for (let i = 0; i < 11; i++) pane(p, f, (i + 0.5) * span / 11, span / 27, 12.4, 16, DARK, 0.08);
    }
    p.quad(f(0, 10, 0.25), f(span, 10, 0.25), f(span, 11.4, 0.25), f(0, 11.4, 0.25), fine ? "#b9a999" : STONE);
    p.quad(f(0, 12.6, 0.3), f(span, 12.6, 0.3), f(span, 13, 0.3), f(0, 13, 0.3), WHITE);
    p.quad(f(-0.2, 17.6, 0.7), f(span + 0.2, 17.6, 0.7), f(span, 20, -depth), f(0, 20, -depth), SLATE);
    // le testate della loggia
    for (const u of [0, span]) p.quad(f(u, 0), f(u, 0, -depth), f(u, 18.5, -depth), f(u, 17.6), [shade(STONE, 0.7), shade(STONE, 0.7), BRICK, BRICK]);
    // davanti: la loggetta bassa dei negozi
    const g = s > 0 ? line([-X + 4, s * (T - 0.2)], [X - 4, s * (T - 0.2)]) : line([X - 4, s * (T - 0.2)], [-X + 4, s * (T - 0.2)]);
    if (fine) arcade(p, g, { n: 19, y0: 0, y1: 4.6, open: 0.76, spring: 2.6, rise: 1.4, seg: 4, depth: 1.2, color: CREAM, dark: VOID });
    else {
      wall(p, g, { y0: 0, y1: 4.6, color: CREAM });
      for (let i = 0; i < 9; i++) pane(p, g, (i + 0.5) * g.span / 9, g.span / 24, 0, 3.4, VOID, 0.08);
    }
    p.quad(g(-0.2, 4.6, 0.2), g(g.span + 0.2, 4.6, 0.2), g(g.span, 6.2, ZL - T + 0.2), g(0, 6.2, ZL - T + 0.2), SLATE);
    for (const u of [0, g.span]) p.quad(g(u, 0), g(u, 0, ZL - T), g(u, 6.2, ZL - T + 0.2), g(u, 4.6), CREAM);
  }
}, { turned: true });
