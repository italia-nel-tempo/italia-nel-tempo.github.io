// torrazzo-di-cremona: il fusto di mattoni altissimo col grande orologio astronomico, la merlatura, e sopra la ghirlandina
// ottagonale a due ordini con la guglia; ai piedi la loggia bianca della Bertazzola. L'orologio guarda +z.
import { TAU, arcade, band, box, disc, drum, faces, flat, line, merlons, moved, pane, shade, sides, wall, work } from "../parts.js";

export default work("torrazzo-di-cremona", {
  larghezza_m: 28, profondita_m: 20, altezza_m: 112.54, lato_m: 13.6, fusto_m: 72, quadrante_m: 8.4, ordini_ghirlandina: 2,
  quota_orologio_m: 37,
}, (p, fine, m) => {
  const BRICK = "#b46f4d", CUSP = "#a4634a", STONE = "#e2d3b6", WHITE = "#e8dfcc", DARK = "#3c2a22", DIAL = "#d8c59a",
    RING = "#3f5c52", GOLD = "#d9a83f", TILE = "#9d5f45";
  const H = m.altezza_m, L = m.lato_m, half = L / 2, T = m.fusto_m;
  const W = m.larghezza_m / 2, D = m.profondita_m / 2;
  const cx = -W + 1.4 + half, back = -D, front = back + L, cz = back + half;

  // il fusto, con le lesene d'angolo e le cornici ad archetti
  const f = faces([cx - half, cx + half], [back, front]);
  for (const g of f) {
    wall(p, g, { y0: 0, y1: T - 2, color: BRICK, low: shade(BRICK, 0.72) });
    for (const u of [0.6, g.span - 0.6, ...(fine ? [g.span / 2] : [])]) pane(p, g, u, u === g.span / 2 ? 0.28 : 0.6, 0, T - 2, shade(BRICK, 1.08), 0.12);
    for (const y of fine ? [19, 31, 43.5, 47, 54, 60.5] : [43.5, 60.5]) band(p, g, { y0: y, y1: y + 0.8, out: 0.25, color: shade(STONE, 0.86) });
    // le aperture dall'alto: la loggetta, la quadrifora, le bifore
    const arch = (u, r, sill, spring) => {
      pane(p, g, u, r + 0.3, sill, spring + 0.2, STONE, 0.16);
      pane(p, g, u, r, sill + 0.2, spring, DARK, 0.24);
      if (!fine) return;
      g.span && p.tri(g(u - r - 0.3, spring + 0.2, 0.18), g(u + r + 0.3, spring + 0.2, 0.18), g(u, spring + r + 0.6, 0.18), STONE);
      p.tri(g(u - r, spring, 0.26), g(u + r, spring, 0.26), g(u, spring + r, 0.26), DARK);
    };
    for (let i = 0; i < (fine ? 7 : 3); i++) arch(g.span * (i + 1.5) / (fine ? 10 : 6) + (fine ? 0 : g.span / 12), fine ? 0.42 : 0.9, 66.4, 68.2);
    arch(g.span / 2, 2.4, 61.6, 63.6);
    if (fine) for (const u of [-1.2, 0, 1.2]) pane(p, g, g.span / 2 + u, 0.14, 61.8, 63.6, STONE, 0.32);
    for (const u of [0.3, 0.7]) arch(g.span * u, 1.1, 55.4, 57.6);
    arch(g.span / 2, 1.1, 48.8, 51);
    // lo sporto della merlatura
    wall(p, g, { y0: T - 2, y1: T - 1, w: 0.35, color: STONE });
    merlons(p, g, { u0: -0.3, u1: g.span + 0.3, n: fine ? 5 : 3, y: T - 1, h: 2.4, w: 0.35, color: BRICK, plain: !fine });
    wall(p, g, { y0: T - 2, y1: T - 1, w: 0.02, color: BRICK });
  }
  flat(p, [cx - half, cx + half], [back, front], T - 1, "#8b6a52", 0);

  // l'orologio astronomico, e lo stemma sotto
  const s = f.s, R = m.quadrante_m / 2, y = m.quota_orologio_m, n = fine ? 24 : 10;
  disc(p, s, half, y, R, RING, 0.3, n);
  disc(p, s, half, y, R * 0.9, DIAL, 0.38, n);
  disc(p, s, half, y, R * 0.66, GOLD, 0.44, fine ? 12 : 8);
  disc(p, s, half, y, R * 0.46, DIAL, 0.5, fine ? 12 : 8);
  disc(p, s, half, y, R * 0.26, "#2f3f46", 0.56, 8);
  pane(p, s, half + R * 0.25, R * 0.32, y - 0.15, y + 0.15, DARK, 0.62);
  pane(p, s, half, 0.15, y, y + R * 0.75, DARK, 0.62);
  disc(p, s, half, 24, 1.8, STONE, 0.3, 8, 1.35);

  // la ghirlandina: due ordini ottagonali di archetti, poi la guglia con la palla dorata
  p.within(moved(cx, 0, cz), () => {
    let base = T - 1;
    for (const [r, top] of [[6.4, 83], [4.6, 93]]) {
      drum(p, { n: 8, r0: r * 0.8, y0: base, y1: top, color: shade(BRICK, 0.9), top: null });
      for (const g of sides(8, r)) {
        const sill = base + (top - base) * 0.34, spring = top - 3;
        if (fine) arcade(p, g, { n: 2, y0: sill, y1: top - 1.4, open: 0.62, sill: sill + 0.8, spring, rise: 0.8, seg: 3, color: WHITE, dark: "#5a3c30" });
        else {
          wall(p, g, { y0: sill, y1: top - 1.4, color: WHITE });
          pane(p, g, g.span / 2, g.span * 0.3, sill + 0.8, spring + 0.6, "#5a3c30", 0.1);
        }
        wall(p, g, { y0: base, y1: sill, color: BRICK });
        band(p, g, { y0: top - 1.4, y1: top, out: 0.35, color: STONE });
      }
      drum(p, { n: 8, r0: r * 1.05, r1: r * 0.5, y0: top, y1: top + 1, color: TILE, top: TILE });
      base = top;
    }
    drum(p, { n: 8, r0: 3, y0: 93, y1: 96.5, color: WHITE, low: shade(WHITE, 0.8) });
    if (fine) for (const g of sides(8, 3)) pane(p, g, g.span / 2, g.span * 0.22, 94, 95.6, DARK, 0.08);
    drum(p, { n: 8, r0: 3.3, r1: 0.4, y0: 96.5, y1: 109.5, color: CUSP, top: STONE });
    box(p, [-0.15, 0.15], [109.5, 111], [-0.15, 0.15], GOLD);
    drum(p, { n: 6, r0: 0.5, r1: 0.9, y0: 110.4, y1: 111.4, color: GOLD, top: null });
    drum(p, { n: 6, r0: 0.9, r1: 0, y0: 111.4, y1: H, color: GOLD });
  });

  // la Bertazzola: due ordini di archi davanti alla torre, che proseguono verso il duomo
  const z0 = front, z1 = D, x0 = -W, x1 = W;
  box(p, [x0 + 0.4, x1], [0, 12], [z0 - 0.2, z0 + 1.2], shade(STONE, 0.9), { top: null });
  const loggia = line([x0, z1], [x1, z1]);
  arcade(p, loggia, { n: 7, y0: 0, y1: 7.2, open: 0.78, spring: 4, rise: 1.9, seg: fine ? 6 : 2, depth: fine ? 1.6 : 0, color: WHITE, dark: "#6a5346" });
  arcade(p, loggia, { n: fine ? 12 : 7, y0: 7.2, y1: 11.8, sill: 8.2, open: 0.72, spring: 9.9, rise: 0.9, seg: fine ? 4 : 2, depth: fine ? 1.2 : 0, color: WHITE,
    dark: "#5a463b" });
  band(p, loggia, { y0: 7, y1: 7.5, out: 0, color: STONE });
  for (const [x, turn] of [[x0, 0], [x1, 1]]) {
    const g = turn ? line([x, z1], [x, z0]) : line([x, z0], [x, z1]);
    arcade(p, g, { n: 1, y0: 0, y1: 7.2, open: 0.7, spring: 4, rise: 1.9, seg: fine ? 6 : 2, color: WHITE, dark: "#6a5346" });
    arcade(p, g, { n: fine ? 2 : 1, y0: 7.2, y1: 11.8, sill: 8.2, open: 0.7, spring: 9.9, rise: 0.9, seg: 2, color: WHITE, dark: "#5a463b" });
  }
  p.quad([x0, 11.8, z1], [x1, 11.8, z1], [x1, 13.2, z0], [x0, 13.2, z0], TILE);
}, { turned: true });
