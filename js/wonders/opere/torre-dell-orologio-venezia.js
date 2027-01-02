// torre-dell-orologio-venezia: la torre di pietra bianca col grande arco al piede, il quadrante azzurro e oro, la Madonna, il
// leone alato sul cielo stellato e i due Mori di bronzo che battono la campana; ai lati le due ali più basse. Sta come nel mondo:
// il fronte guarda la piazza, a sud-sud-est. I pezzi comuni sono in parts.js.
import { TAU, arcade, ball, band, box, columns, cross, disc, drum, faces, light, moved, pane, plate, rail, slab, wall, work } from "../parts.js";

const STONE = "#ebe4d4", WARM = "#e2d6c0", TRIM = "#f6f1e6", BLUE = "#2e4d93", GOLD = "#e8b641", DARK = "#352a24", RED = "#91413a",
  BRONZE = "#4d6152", BELL = "#55605a", LEAD = "#a9abaa";

export default work("torre-dell-orologio-venezia", {
  lunghezza_m: 22.8, profondita_m: 8.7, torre_larga_m: 6, torre_m: 24, altezza_m: 28, quadrante_m: 4.5, mori: 2, ali: 2,
}, (p, fine, m) => p.within(moved(0, 0, 0, 0.541), () => {
  const L = m.lunghezza_m / 2 - 0.15, D = m.profondita_m / 2 - 0.15, T = m.torre_larga_m / 2, X = -L + 8.47 + T, TOP = m.torre_m, WING = 15, ATTIC = 18.5;
  // le due ali, con le finestre a piani e il piano alto arretrato
  [[-L, X - T], [X + T, L]].slice(0, m.ali).forEach(([a, b]) => {
    const f = faces([a, b], [-D, D - 0.25]), outer = a < X ? f.w : f.e, w = b - a;
    box(p, [a, b], [0, WING], [-D, D - 0.25], WARM, { low: "#c9bca5", top: LEAD });
    for (const g of [f.s, f.n, outer]) {
      for (let i = 0; i < 2; i++) {
        const u = (i + 0.5) * g.span / 2;
        if (!fine) {
          pane(p, g, u, 1.2, 0, 3, DARK);
          for (const y of [4.6, 8.1, 11.8]) pane(p, g, u, 1.05, y, y + 2, y > 10 ? RED : DARK);
          continue;
        }
        pane(p, g, u, g.span / 2 * 0.36, 0, 3.1, DARK);
        for (const s of [-0.7, 0.7]) {
          pane(p, g, u + s, 0.42, 4.5, 6.5, DARK, 0.12);
          light(p, g, u + s, 0.44, 7.9, 9.7, { color: a > X ? RED : DARK, frame: TRIM, edge: 0.18, seg: 4 });
          pane(p, g, u + s, 0.42, 11.6, 13.2, RED, 0.12);
        }
      }
      for (const y of [3.4, 7.1, 10.8]) band(p, g, { y0: y, y1: y + 0.4, out: 0.22, color: TRIM });
      if (fine) for (const u of [0.25, g.span / 2, g.span - 0.25]) pane(p, g, u, 0.22, 3.8, WING - 0.8, TRIM, 0.14);
      band(p, g, { y0: WING - 0.8, y1: WING - 0.2, out: 0.35, color: TRIM });
      if (fine) rail(p, g, { y: WING - 0.2, h: 1.1, n: 10, color: TRIM });
      else wall(p, g, { y0: WING - 0.2, y1: WING + 0.9, color: TRIM });
    }
    const back = [a + (a < X ? 0.4 : 0), b - (a < X ? 0 : 0.4)];
    box(p, back, [WING, ATTIC - 1], [-D + 0.4, D - 2.2], WARM, { top: LEAD });
    const s = faces(back, [-D + 0.4, D - 2.2]).s;
    for (let i = 0; i < 4; i++) if (fine || i % 2 === 0) pane(p, s, (i + 0.5) / 4 * s.span, 0.4, WING + 0.9, WING + 2.1, RED);
    if (fine) rail(p, s, { y: ATTIC - 1, h: 1, n: 10, color: TRIM });
    else wall(p, s, { y0: ATTIC - 1, y1: ATTIC, color: TRIM });
  });
  // la torre: l'arco passante, poi il fusto fino alla terrazza
  const half = 2.05, spring = 5.8, seg = fine ? 10 : 4;
  const arch = Array.from({ length: seg + 1 }, (_, i) => [X - half * Math.cos(Math.PI * i / seg), spring + half * Math.sin(Math.PI * i / seg)]);
  slab(p, { outline: [[X - T, 0], [X - half, 0], ...arch, [X + half, 0], [X + T, 0], [X + T, 8.4], [X - T, 8.4]], z: [-D, D], color: STONE,
    reveal: "#9d917d", cut: a => a[1] < 8.4 });
  box(p, [X - T, X + T], [8.4, TOP - 1.1], [-D, D], STONE, { top: TRIM });
  const t = faces([X - T, X + T], [-D, D]), f = t.s, mid = T;
  if (fine) for (const g of t) for (const u of [0.35, g.span - 0.35]) {
    pane(p, g, u, 0.32, g === f || g === t.n ? 0 : 8.4, TOP - 1.1, TRIM, 0.16);
  }
  for (const y of [8, 13, 18.2, 22.4]) for (const g of t) band(p, g, { y0: y, y1: y + 0.55, out: 0.35, color: TRIM });
  // il quadrante: la corona bianca delle ore, il cielo azzurro, lo zodiaco e il sole d'oro
  const R = m.quadrante_m / 2, cy = 10.75, n = fine ? 24 : 10;
  disc(p, f, mid, cy, R, "#f4efe2", 0.22, n);
  disc(p, f, mid, cy, R * 0.72, GOLD, 0.26, n);
  disc(p, f, mid, cy, R * 0.64, BLUE, 0.3, n);
  if (fine) {
    disc(p, f, mid, cy, R * 0.34, "#1f3673", 0.33, 16);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU;
      disc(p, f, mid + R * 0.5 * Math.cos(a), cy + R * 0.5 * Math.sin(a), R * 0.09, GOLD, 0.34, 5);
      disc(p, f, mid + R * 0.86 * Math.cos(a + 0.13), cy + R * 0.86 * Math.sin(a + 0.13), R * 0.055, DARK, 0.34, 4);
    }
    disc(p, f, mid - R * 0.44, cy + R * 0.22, R * 0.17, GOLD, 0.38, 8);
    disc(p, f, mid, cy, R * 0.09, GOLD, 0.4, 8);
  }
  // la Madonna nell'edicola fra i due riquadri azzurri, sul balcone tondo
  pane(p, f, mid, 2.35, 13.6, 18.1, BLUE, 0.12);
  pane(p, f, mid, 0.85, 14.4, 16.9, TRIM, 0.22);
  light(p, f, mid, 0.5, 14.6, 16.1, { color: "#8d7c64", w: 0.34, seg: fine ? 6 : 3 });
  for (const s of [-1, 1]) {
    pane(p, f, mid + s * 1.6, 0.55, 14.5, 16.2, TRIM, 0.22);
    pane(p, f, mid + s * 1.6, 0.38, 14.9, 15.8, "#1c2f66", 0.28);
  }
  {
    const [x, , z] = f(mid, 0, 0);
    drum(p, { x, z, n: fine ? 10 : 6, r0: 0.35, r1: 1.4, y0: 13, y1: 14.1, color: TRIM, low: "#c4b9a5", top: TRIM });
    if (fine) {
      drum(p, { x, z: z + 0.6, n: 5, r0: 0.42, r1: 0.1, y0: 14.6, y1: 16, color: "#fbf8ef" });
      ball(p, [x, 16.1, z + 0.6], 0.24, "#fbf8ef", 5);
      p.tri(f(mid - 1, 16.9, 0.35), f(mid + 1, 16.9, 0.35), f(mid, 17.8, 0.35), TRIM);
      for (let k = 0; k < 14; k++) disc(p, f, mid + (k % 2 ? 1 : -1) * (1.1 + (k % 3) * 0.45), 16.6 + (k % 4) * 0.34, 0.1, GOLD, 0.2, 4);
    }
  }
  // il leone di San Marco sul cielo a stelle d'oro, un poco accentuato
  pane(p, f, mid, 2.35, 18.9, 22.3, BLUE, 0.12);
  const lion = pts => { for (let i = 1; i + 1 < pts.length; i++) p.tri(...[pts[0], pts[i], pts[i + 1]].map(([u, y]) => f(mid + u, y, 0.45)), "#f3ede0"); };
  lion([[-1.4, 19.8], [0.9, 19.8], [1.1, 20.6], [-1.2, 20.7]]);
  lion([[0.5, 20.2], [1.5, 20.4], [1.6, 21.2], [1.1, 21.6], [0.6, 21.2]]);
  lion([[-0.9, 20.6], [0.4, 20.6], [0.1, 22.1], [-0.9, 21.8], [-1.6, 22]]);
  for (const u of [-1.25, -0.6, 0.35, 0.9]) lion([[u, 19.1], [u + 0.28, 19.1], [u + 0.28, 19.9], [u, 19.9]]);
  lion([[-1.35, 20.3], [-2.1, 19.4], [-1.9, 19.25], [-1.25, 20.05]]);
  if (fine) for (let k = 0; k < 22; k++) {
    const u = -2.05 + (k % 6) * 0.82 + (Math.floor(k / 6) % 2) * 0.35, y = 19.25 + Math.floor(k / 6) * 0.92;
    disc(p, f, mid + u, y, 0.11, GOLD, 0.2, 4);
  }
  // la terrazza, la campana col suo castello e i due Mori
  box(p, [X - T - 0.3, X + T + 0.3], [TOP - 1.1, TOP - 0.9], [-D - 0.3, D + 0.3], TRIM);
  for (const g of faces([X - T, X + T], [-D, D])) {
    if (fine) rail(p, g, { y: TOP - 0.9, h: 0.9, n: 7, color: TRIM });
    else wall(p, g, { y0: TOP - 0.9, y1: TOP, color: TRIM });
  }
  plate(p, [[X - T, D], [X + T, D], [X + T, -D], [X - T, -D]], TOP - 0.85, LEAD);
  const z = D - 1.6, B = fine ? 8 : 5;
  for (const s of [-0.95, 0.95]) box(p, [X + s - 0.1, X + s + 0.1], [TOP - 0.85, TOP + 2.2], [z - 0.1, z + 0.1], DARK);
  drum(p, { x: X, z, n: B, r0: 0.9, r1: 0.55, y0: TOP + 0.9, y1: TOP + 1.9, color: BELL, top: null });
  drum(p, { x: X, z, n: B, r0: 0.55, r1: 0, y0: TOP + 1.9, y1: TOP + 2.6, color: BELL });
  ball(p, [X, TOP + 2.95, z], 0.28, GOLD, 5);
  cross(p, [X, z], TOP + 2.9, m.altezza_m, GOLD, 0.4, 0.08);
  for (const s of [-1, 1].slice(0, m.mori)) {
    const x = X + s * 2.05;
    for (const d of [-0.22, 0.22]) box(p, [x + d - 0.14, x + d + 0.14], [TOP - 0.85, TOP + 0.5], [z - 0.14, z + 0.14], BRONZE);
    drum(p, { x, z, n: fine ? 6 : 4, r0: 0.42, r1: 0.55, y0: TOP + 0.4, y1: TOP + 1.8, color: BRONZE });
    ball(p, [x, TOP + 2.1, z], 0.36, BRONZE, 5);
    // il braccio col martello verso la campana
    p.quad([x, TOP + 1.65, z + 0.15], [x - s * 1.1, TOP + 1.85, z + 0.15], [x - s * 1.1, TOP + 1.6, z + 0.15], [x, TOP + 1.3, z + 0.15], BRONZE);
  }
}));
