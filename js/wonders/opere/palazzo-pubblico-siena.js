// palazzo-pubblico-siena: la facciata di mattoni piegata a conca sulla piazza del Campo, col piano terreno di pietra, le
// file di trifore, il corpo di mezzo più alto col grande disco e le due torrette, e i merli. La torre del Mangia è un'opera
// a sé: qui l'ala di levante si ferma contro il suo fianco. Sta come nel mondo (la facciata guarda a nord-ovest). Le regole di WORKS (works.js). I pezzi sono in parts.js.
import { box, corbels, disc, light, line, merlons, moved, pane, plate, prism, shade, wall, band, work } from "../parts.js";

export default work("palazzo-pubblico-siena", {
  est_ovest_m: 104.5, nord_sud_m: 72.7, facciata_m: 51, ala_est_m: 29, ala_ovest_m: 25.5, centro_m: 37.6, altezza_m: 42, corpi_facciata: 3,
}, (p, fine, m) => p.within(moved(-24.15, 0, -2.8), () => {
  const BRICK = "#bd8468", PALE = "#d3cabb", WHITE = "#efe9dc", TILE = "#a2684f", DARK = "#3b2e27";
  // i capi dei tre corpi, da nord-est a sud-ovest
  const P = [[11.4, -31.5], [1.7, -20.5], [-14.2, -6.1], [-27.9, 1]];

  // dietro: tre corpi di mattoni coi cortili, più bassi, ognuno col suo tetto di cotto
  const back = [
    [18, [P[3], [-10.4, 31.2], [5.5, 21.8], [29.3, -0.4], P[1], P[2]]],
    [22, [P[1], [29.3, -0.4], [51.5, -9.6], [22.2, -33.5], [20.7, -32.6], [16.6, -27.4], P[0]]],
    [15, [[29.3, -0.4], [37, 7.1], [61.1, 35.3], [62, 38.6], [64.8, 39.2], [75.7, 27.8], [76.6, 20.5], [51.5, -9.6]]],
  ];
  back.forEach(([h, pts], k) => {
    prism(p, pts, 0, h, { color: shade(BRICK, 0.96 + k * 0.04), low: shade(BRICK, 0.72), top: null });
    const mid = [0, 1].map(i => pts.reduce((s, q) => s + q[i], 0) / pts.length);
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], one = line(a, b), [ox, , oz] = one(one.span / 2, 0, 1), [mx, , mz] = one(one.span / 2, 0);
      p.tri([a[0], h, a[1]], [b[0], h, b[1]], [mid[0], h + 4, mid[1]], [shade(TILE, 0.84), shade(TILE, 0.84), TILE]);
      // il fronte che guarda fuori
      const f = Math.hypot(ox - mid[0], oz - mid[1]) > Math.hypot(mx - mid[0], mz - mid[1]) ? one : line(b, a);
      if (!fine || f.span < 5) return;
      const n = Math.max(1, Math.round(f.span / 5.5));
      for (let j = 0; j < n; j++) for (const y of [4.5, 10.5]) light(p, f, (j + 0.5) * f.span / n, 0.8, y, y + 2.4, { color: DARK, frame: PALE, edge: 0.25, seg: 2 });
    });
  });
  const inward = (f, d) => [f(f.span, 0, -d), f(0, 0, -d)].map(q => [q[0], q[2]]);

  // la facciata: tre corpi, ognuno un fronte dritto
  [[0, m.ala_est_m, 3], [1, m.centro_m, 4], [2, m.ala_ovest_m, 3]].slice(0, m.corpi_facciata).forEach(([k, H, n]) => {
    const f = line(P[k], P[k + 1]), L = f.span, roof = H - 1.6;
    const body = [P[k], P[k + 1], ...inward(f, 13)];
    prism(p, body, 0, roof, { color: BRICK, low: shade(BRICK, 0.74), top: shade(TILE, 0.85) });
    p.quad(f(0, 0, 0.08), f(L, 0, 0.08), f(L, 10.7, 0.08), f(0, 10.7, 0.08), [shade(PALE, 0.8), shade(PALE, 0.8), PALE, PALE]);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * L / n, w = L / n;
      light(p, f, u, w * 0.28, 0, 4.8, { keen: true, rise: 2.4, color: "#5a4a3e", frame: shade(PALE, 0.82), edge: 0.45, w: 0.18, seg: fine ? 4 : 2 });
      for (const y of [13, 20.4]) {
        light(p, f, u, w * 0.31, y, y + 2.8, { keen: true, rise: 2.2, color: DARK, frame: WHITE, edge: 0.4, w: 0.14, seg: fine ? 4 : 2 });
        if (fine) for (const s of [-1, 1]) pane(p, f, u + s * w * 0.105, 0.14, y, y + 3.6, WHITE, 0.3);
      }
    }
    if (fine) for (const y of [10.7, 19]) band(p, f, { y0: y, y1: y + 0.5, out: 0.35, color: WHITE });
    // archetti e merli quadrati tutt'attorno al corpo
    const edges = [f, ...body.slice(1).map((a, i) => line(a, body[(i + 2) % 4]))];
    edges.forEach((g, i) => {
      if (i === 0 || fine) corbels(p, g, { n: Math.max(2, Math.round(g.span / (fine ? 1.5 : 5))), y0: roof - 2.4, y1: roof - 1.2, out: 0.5, lip: 1.2, color: BRICK });
      merlons(p, g, { n: Math.max(2, Math.round(g.span / (fine ? 2.2 : 6))), y: roof, h: 1.6, w: 0.5, color: BRICK, plain: !fine });
    });
    if (k !== 1) return;
    // il corpo di mezzo: finestrelle, il disco di san Bernardino e le torrette agli spigoli
    disc(p, f, L / 2, 29.6, 2.7, WHITE, 0.2, fine ? 14 : 6);
    disc(p, f, L / 2, 29.6, 1.3, "#5b4a3c", 0.3, fine ? 10 : 4);
    for (const u of [3.4, L - 3.4]) light(p, f, u, 0.9, 28, 30.6, { keen: true, color: DARK, frame: WHITE, seg: 2 });
    for (const u of [1.9, L - 1.9]) {
      const [x, , z] = f(u, 0, -1.6);
      p.within(moved(x, 0, z, Math.atan2(-(P[2][1] - P[1][1]), P[2][0] - P[1][0])), () => {
        box(p, [-1.9, 1.9], [roof, m.altezza_m - 1.4], [-1.6, 1.6], BRICK, { top: shade(TILE, 0.8) });
        const s = [line([-1.9, 1.6], [1.9, 1.6]), line([1.9, 1.6], [1.9, -1.6]), line([1.9, -1.6], [-1.9, -1.6]), line([-1.9, -1.6], [-1.9, 1.6])];
        for (const g of s) merlons(p, g, { n: 2, y: m.altezza_m - 1.4, h: 1.4, deep: 0.5, color: BRICK, plain: !fine });
        pane(p, s[0], 1.9, 0.5, roof + 1, roof + 3, DARK);
      });
    }
  });
}), { turned: false, giro: 138 });
