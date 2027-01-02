// villa-barbaro: al centro la casa a tempio, con quattro semicolonne ioniche e il frontone, ai lati le due barchesse ad
// archi e ai capi le colombaie con la meridiana. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { arcade, band, box, disc, drum, faces, hall, light, line, pane, pediment, shade, wall, work } from "../parts.js";

export default work("villa-barbaro", {
  larghezza_m: 86, profondita_m: 37, altezza_m: 14, semicolonne: 4, arcate_barchessa: 5,
}, (p, fine, m) => {
  const OCHRE = "#dcbc85", CREAM = "#e9dfc2", WHITE = "#f6f2e6", SHADE = "#c9bea2", TILE = "#9a6650", DARK = "#453a2e", WOOD = "#6d5a40";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, seg = fine ? 6 : 3;
  const F = D - 2, BF = 3, BB = -10, C = 7.6, K = 30.4;       // filo del tempio, fronte e retro delle barchesse

  // --- il corpo centrale: il tempio che sporge, col basso podio e i gradini
  for (let i = 0; i < 3; i++) box(p, [-C - 1.6, C + 1.6], [i * 0.33, (i + 1) * 0.33], [F - 1, D - i * 0.65], "#ddd6c3", { top: WHITE });
  hall(p, [-C, C], [BB, F], [0, 10.6, 13.6], { axis: "z", color: OCHRE, tile: TILE, over: 0.5 });
  const front = line([-C, F], [C, F]);
  pediment(p, front, 0, front.span, 10.6, m.altezza_m - 10.6, { color: WHITE, edge: 0.6, out: 0.8, back: 1, field: "#e9e4d5" });
  band(p, front, { y0: 9.1, y1: 10.6, out: 0.8, color: WHITE });
  for (const x of [-6.6, -2.5, 2.5, 6.6].slice(0, m.semicolonne)) {
    drum(p, { x, z: F + 0.15, n: fine ? 10 : 5, r0: 0.68, r1: 0.58, y0: 1, y1: 8.7, color: WHITE, low: SHADE, top: null });
    box(p, [x - 0.85, x + 0.85], [8.7, 9.1], [F - 0.2, F + 0.9], WHITE);
    if (fine) box(p, [x - 0.8, x + 0.8], [1, 1.35], [F - 0.2, F + 0.9], SHADE);
  }
  // porta, balcone, il vano ad arco e le finestre coi loro frontoncini
  pane(p, front, C, 0.95, 1, 4.3, WHITE, 0.07);
  pane(p, front, C, 0.65, 1, 4, DARK, 0.12);
  light(p, front, C, 0.85, 5.5, 7.6, { color: DARK, frame: WHITE, edge: 0.3, seg });
  box(p, [-1.5, 1.5], [5.1, 5.5], [F, F + 0.8], WHITE);
  if (fine) {
    box(p, [-1.4, 1.4], [6.1, 6.35], [F + 0.55, F + 0.75], WHITE);
    for (let x = -1.2; x <= 1.25; x += 0.6) box(p, [x - 0.08, x + 0.08], [5.5, 6.1], [F + 0.6, F + 0.72], WHITE, { top: null });
    // gli stucchi del frontone
    disc(p, front, C, 11.9, 0.75, SHADE, 0.12, 8);
    for (const s of [-1, 1]) p.tri(front(C + s * 0.8, 11.3, 0.12), front(C + s * 4.2, 10.9, 0.12), front(C + s * 1, 12.4, 0.12), SHADE);
  }
  for (const s of [-1, 1]) for (const [y0, y1] of [[2, 4.2], [6, 8]]) {
    const u = C + s * 4.55;
    pane(p, front, u, 0.8, y0 - 0.25, y1 + 0.3, WHITE, 0.06);
    pane(p, front, u, 0.55, y0, y1, DARK, 0.12);
    if (fine) p.tri(front(u - 1, y1 + 0.3, 0.14), front(u + 1, y1 + 0.3, 0.14), front(u, y1 + 1, 0.14), WHITE);
  }
  if (fine) for (const f of [line([C, F], [C, BF]), line([-C, BF], [-C, F])]) {
    for (let i = 0; i < 3; i++) for (const [y0, y1] of [[2, 4.2], [6, 8]]) {
      const u = (i + 0.5) * f.span / 3;
      pane(p, f, u, 0.8, y0 - 0.25, y1 + 0.3, WHITE, 0.06);
      pane(p, f, u, 0.55, y0, y1, DARK, 0.12);
    }
  }

  // --- le barchesse: portico di cinque arcate, tetto basso di coppi e comignoli
  for (const s of [-1, 1]) {
    const x = s < 0 ? [-K, -C] : [C, K];
    hall(p, x, [BB, BF - 1.8], [0, 5, 6.6], { color: CREAM, tile: TILE, over: 0.2 });
    box(p, x, [4.5, 5], [BF - 1.8, BF], CREAM);
    p.quad([x[0], 5, BF + 0.4], [x[1], 5, BF + 0.4], [x[1], 5.7, BF - 1.8], [x[0], 5.7, BF - 1.8], TILE);
    const f = line([x[0], BF], [x[1], BF]);
    if (fine) arcade(p, f, { n: m.arcate_barchessa, y0: 0, y1: 5, open: 0.74, spring: 2.6, rise: 1.7, seg: 6, depth: 1.6, color: CREAM, dark: "#7d5f38" });
    else {
      wall(p, f, { y0: 0, y1: 5, color: CREAM });
      for (let i = 0; i < m.arcate_barchessa; i++) pane(p, f, (i + 0.5) * f.span / m.arcate_barchessa, 1.6, 0, 3.8, DARK, 0.08);
    }
    for (const d of fine ? [0.25, 0.75] : []) {
      const cx = x[0] + (x[1] - x[0]) * d;
      drum(p, { x: cx, z: -5.5, n: 6, r0: 0.45, y0: 5.6, y1: 8.6, color: WHITE, top: null });
      drum(p, { x: cx, z: -5.5, n: 6, r0: 0.75, r1: 0.3, y0: 8.6, y1: 9.4, color: SHADE });
    }

    // --- la colombaia: tre arcate, il coronamento col timpano curvo e la meridiana
    const c = s < 0 ? [-W, -K] : [K, W], mid = (c[0] + c[1]) / 2, half = (c[1] - c[0]) / 2;
    hall(p, c, [-D, BF - 0.8], [0, 6, 7.8], { axis: "z", color: CREAM, tile: TILE, over: 0 });
    // davanti il portico, col suo architrave
    wall(p, line([c[0], BF + 0.5], [c[1], BF + 0.5]), { y0: 4.6, y1: 5.5, color: CREAM });
    p.quad([c[0], 5.5, BF + 0.5], [c[1], 5.5, BF + 0.5], [c[1], 6, BF - 0.8], [c[0], 6, BF - 0.8], TILE);
    for (const [x0, z0, z1] of [[c[0], BF - 0.8, BF + 0.5], [c[1], BF + 0.5, BF - 0.8]]) wall(p, line([x0, z0], [x0, z1]), { y0: 0, y1: 5.5, color: CREAM });
    const g = line([c[0], BF + 0.5], [c[1], BF + 0.5]);
    if (fine) arcade(p, g, { n: 3, y0: 0, y1: 4.6, open: 0.68, spring: 2.5, rise: 1.4, seg: 5, depth: 1.1, color: CREAM, dark: "#7d5f38" });
    else {
      wall(p, g, { y0: 0, y1: 4.6, color: CREAM });
      for (let i = 0; i < 3; i++) pane(p, g, (i + 0.5) * g.span / 3, 1.3, 0, 3.6, DARK, 0.1);
    }
    band(p, g, { y0: 4.9, y1: 5.5, out: 0.5, color: WHITE });
    // il coronamento: volute ai lati e il fastigio tondo
    const crown = [[-half, 5.5], [-half * 0.72, 6.1], [-half * 0.55, 7.4], [-half * 0.5, 8.4],
      ...Array.from({ length: seg + 1 }, (_, i) => [-half * 0.5 * Math.cos(Math.PI * i / seg), 8.4 + 1.8 * Math.sin(Math.PI * i / seg)]),
      [half * 0.5, 8.4], [half * 0.55, 7.4], [half * 0.72, 6.1], [half, 5.5]];
    for (let i = 1; i + 1 < crown.length; i++) {
      p.tri(...[crown[0], crown[i], crown[i + 1]].map(([u, y]) => [mid + u, y, BF + 0.65]), CREAM);
    }
    for (let i = 0; i + 1 < crown.length; i++) {
      const [q, t] = [crown[i], crown[i + 1]];
      p.quad([mid + q[0], q[1], BF + 0.65], [mid + t[0], t[1], BF + 0.65], [mid + t[0], t[1], BF - 0.3], [mid + q[0], q[1], BF - 0.3], WHITE);
    }
    disc(p, g, half, 7.9, 1.9, WHITE, 0.24, fine ? 16 : 8);
    disc(p, g, half, 7.9, 1.5, "#d2c6a6", 0.3, fine ? 16 : 8);
    if (fine) {
      disc(p, g, half, 7.9, 0.3, "#b08a3e", 0.36, 8);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4, [co, si] = [Math.cos(a), Math.sin(a)];
        p.tri(g(half - si * 0.1, 7.9 + co * 0.1, 0.34), g(half + si * 0.1, 7.9 - co * 0.1, 0.34), g(half + co * 1.35, 7.9 + si * 1.35, 0.34), WOOD);
      }
      for (const u of [-half + 0.4, half - 0.4]) drum(p, { x: mid + u, z: BF + 0.2, n: 4, r0: 0.35, r1: 0.1, y0: 5.5, y1: 7.3, color: WHITE });
    }
  }
}, { turned: true });
