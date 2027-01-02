// cupola-del-brunelleschi: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TAU, TILE, WINDOW, arcade, at, ball, band, box, disc, dome, drum, faces, flat, line, moved, pointed, prism, profile,
  roof, round, shade, sides, wall, work,
} from "../parts.js";


// Cupola del Brunelleschi: otto vele di cotto fra otto costoloni bianchi, la lanterna con la palla dorata, il tamburo con
// gli occhi; sotto, le tre tribune del Duomo con le loro mezze cupole e l'attacco della navata, verso ovest.
export default work("cupola-del-brunelleschi", {
  altezza_m: 116, diametro_m: 54.8, imposta_m: 55, altezza_cupola_m: 34, altezza_lanterna_m: 21, altezza_tamburo_m: 13,
  vele: 8, occhi: 8, tribune_distanza_m: 95, larghezza_navata_m: 43,
}, (p, fine, m) => {
  const WHITE = "#f3ecdc", GREEN = "#6b8172", PINK = "#dfb9a4", RAW = "#b0926c", r = m.diametro_m / 2, n = m.vele;
  const y0 = m.imposta_m - m.altezza_tamburo_m, y1 = m.imposta_m, y2 = y1 + m.altezza_cupola_m, y3 = y2 + m.altezza_lanterna_m, H = m.altezza_m;
  // specchiatura: riquadro bianco dal bordo verde, sul fronte f
  const inlay = (f, a, b, c, d, w = 0) => {
    const g = 0.5;
    p.quad(f(a, c, w + 0.08), f(b, c, w + 0.08), f(b, d, w + 0.08), f(a, d, w + 0.08), GREEN);
    p.quad(f(a + g, c + g, w + 0.16), f(b - g, c + g, w + 0.16), f(b - g, d - g, w + 0.16), f(a + g, d - g, w + 0.16), WHITE);
  };
  const inlays = (f, a, b, c, d, count) => { for (let k = 0; k < count; k++) inlay(f, a + (b - a) * k / count + 0.3, a + (b - a) * (k + 1) / count - 0.3, c, d); };
  const seg = fine ? 10 : 5;      // lati degli occhi
  // tamburo: specchiature e un occhio per lato, poi la fascia di pietra rimasta grezza; il ballatoio sul solo lato di sud-est
  sides(n, r).forEach((f, k) => {
    const L = f.span, mid = y0 + 5.2, raw = y1 - 4.4;
    wall(p, f, { y0: fine ? 24 : 26, y1: raw, color: WHITE, low: shade(WHITE, 0.72) });
    wall(p, f, { y0: raw, y1, color: RAW, low: shade(RAW, 0.8) });
    if (fine) {
      inlays(f, 1.2, L / 2 - 4, y0 + 0.8, raw - 0.6, 2);
      inlays(f, L / 2 + 4, L - 1.2, y0 + 0.8, raw - 0.6, 2);
      disc(p, f, L / 2, mid, 3.4, "#d8c6a6", 0.25, seg);
      band(p, f, { y0: y0 - 0.9, y1: y0, out: 1, color: WHITE });
      band(p, f, { y0: raw - 0.4, y1: raw, out: 0.7, color: "#e6dcc6" });
      if (k === 1) {
        arcade(p, f, { n: 9, y0: raw, y1: y1 - 0.2, w: 1.1, open: 0.6, sill: raw + 1, spring: raw + 2.6, rise: 0.7, color: WHITE, dark: "#6b5a48" });
        band(p, f, { y0: y1 - 0.5, y1: y1 + 0.2, out: 1.9, color: WHITE });
      }
    }
    disc(p, f, L / 2, mid, fine ? 2.4 : 2.9, WINDOW, 0.35, seg);
    const [x, , z] = f(0, 0);
    if (fine) drum(p, { x, z, n: 4, r0: 1.7, y0: 26, y1: y1 + 1, turn: (k - 0.5) * TAU / n, color: WHITE, low: shade(WHITE, 0.72) });
  });
  const profile = pointed(r, 5.6, m.altezza_cupola_m, 0.5, fine ? 9 : 4);
  dome(p, { y: y1, n, profile, panel: "#b56d53", low: "#875040", rib: "#fbf5e8", width: fine ? 2.3 : 2.8, out: fine ? 0.8 : 0.5, flat: !fine,
    eyes: fine ? i => (i === 2 ? [[0.3, 0.5, 0.55], [0.7, 0.5, 0.55]] : i === 4 ? [[0.28, 0.5, 0.5], [0.72, 0.5, 0.5]] : i === 6 ? [[0.5, 0.5, 0.45]] : []) : null });
  // lanterna: corpo ottagono con le finestre, contrafforti a voluta, cono, palla e croce
  drum(p, { n, r0: 6.6, y0: y2 - 0.8, y1: y2 + 0.5, color: "#e9e0cd", top: "#cfc4ae" });
  const body = y2 + 12.6;
  sides(n, 3.3).forEach((f, k) => {
    arcade(p, f, { n: 1, y0: y2 + 0.5, y1: body, open: 0.44, sill: y2 + 1.4, spring: y2 + 9.6, rise: fine ? 0.55 : 0, color: WHITE, dark: "#4d443a" });
    if (!fine) return;
    const a = (k - 0.5) * TAU / n, [s, c] = [Math.sin(a), Math.cos(a)], at = (q, y, e) => [q * s + e * c, y, q * c - e * s];
    const edge = [[5.9, y2 + 0.5], [5.9, y2 + 5.2], [4.9, y2 + 6.6], [3.5, y2 + 9.4]];
    for (const e of [-0.45, 0.45]) {
      p.quad(at(3, y2 + 0.5, e), at(...edge[0], e), at(...edge[1], e), at(3, y2 + 9.4, e), "#d9d0bd");
      p.quad(at(3, y2 + 9.4, e), at(...edge[1], e), at(...edge[2], e), at(...edge[3], e), "#d9d0bd");
    }
    for (let i = 0; i < 3; i++) p.quad(at(...edge[i], -0.45), at(...edge[i], 0.45), at(...edge[i + 1], 0.45), at(...edge[i + 1], -0.45), "#fffaf0");
    drum(p, { x: 3.5 * s, z: 3.5 * c, n: 4, r0: 0.5, r1: 0, y0: body + 1.2, y1: body + 3.4, color: WHITE });
  });
  drum(p, { n, r0: 4.3, y0: body, y1: body + 1.2, color: WHITE, top: "#e2d8c4" });
  drum(p, { n, r0: 3, r1: 0.5, y0: body + 1.2, y1: y3, color: "#e8e6d8", low: "#cfc9b8" });
  ball(p, [0, y3 + 1.2, 0], 1.45, "#e8b53c", fine ? 8 : 5);
  for (const q of [[[-0.2, 0.2], [y3 + 2.4, H]], [[-1, 1], [H - 1.6, H - 1.2]]]) box(p, ...q, [-0.2, 0.2], "#e8b53c");
  // tribune a sud, est e nord: corona di cappelle, tetto, tamburo e mezza cupola
  const reach = m.tribune_distanza_m / 2, c = 18.3, at = reach - c, big = c / Math.cos(TAU / 16);
  for (const turn of [0, 1, 2]) p.within(moved(0, 0, 0, turn * TAU / 4), () => {
    const five = [6, 7, 0, 1, 2].map(k => k % 8), lower = sides(8, big), upper = sides(8, 11.4);
    p.within(moved(0, 0, at), () => {
      for (const k of five) {
        const f = lower[k], g = upper[k], L = f.span;
        wall(p, f, { y0: 0, y1: 21, color: WHITE, low: shade(WHITE, 0.66) });
        band(p, f, { y0: 20, y1: 21.4, out: fine ? 0.9 : 0.5, color: "#e9dfca" });
        p.quad(f(0, 21.4), f(L, 21.4), g(g.span, 25.6), g(0, 25.6), [shade(TILE, 0.72), shade(TILE, 0.72), TILE, TILE]);
        wall(p, g, { y0: 25.6, y1: 32.6, color: WHITE, low: shade(WHITE, 0.8) });
        if (!fine) continue;
        for (const [y, d] of [[1.4, 7.4], [8.2, 18.8]]) { inlays(f, 0.6, L / 2 - 2, y, d, 2); inlays(f, L / 2 + 2, L - 0.6, y, d, 2); }
        p.quad(f(0, 7.4, 0.2), f(L, 7.4, 0.2), f(L, 8.2, 0.2), f(0, 8.2, 0.2), PINK);
        arcade(p, f, { u0: L / 2 - 2, u1: L / 2 + 2, n: 1, y0: 8, y1: 19.4, w: 0.05, open: 0.45,
          sill: 9, spring: 15.6, rise: 1.6, color: WHITE, low: WHITE, dark: WINDOW });
        arcade(p, g, { n: 1, y0: 25.6, y1: 31.6, open: 0.24, sill: 26.8, spring: 29.6, rise: 0.9, color: WHITE, dark: WINDOW });
        band(p, g, { y0: 31.6, y1: 32.6, out: 0.7, color: "#e9dfca" });
        const rise = (u, y, w) => f(u, y, w);    // contrafforti spioventi fra le cappelle
        for (const s of [-0.5, 0.5]) p.quad(rise(s, 21.4, 0), rise(s, 24.4, -1), g(s, 29.6), g(s, 25.6), "#d9d0bd");
        p.quad(rise(-0.5, 24.4, -1), rise(0.5, 24.4, -1), g(0.5, 29.6), g(-0.5, 29.6), "#b9714f");
      }
      dome(p, { y: 32.6, n: 8, profile: pointed(11.6, 0.6, 9.6, 0.15, fine ? 4 : 2), panel: "#b06c54", low: "#845040", faces: [-2, -1, 0, 1, 2] });
      // il braccio che lega la tribuna al tamburo
      for (const s of [-1, 1]) p.quad([s * 11.4, 25, 4], [s * 11.4, 25, -8], [s * 11.4, 34, -8], [s * 11.4, 34, 4], WHITE);
      p.quad([-11.4, 33, 4], [11.4, 33, 4], [11.4, 34, -8], [-11.4, 34, -8], TILE);
    });
  });
  // sagrestie sulle diagonali, col terrazzo, e sopra le tribunette semicircolari dal tetto a cono
  prism(p, round(35.4, 35.4, 8), 0, 24, { color: WHITE, low: shade(WHITE, 0.62), top: "#b7a48a" });
  if (fine) sides(8, 35.4).forEach((f, k) => {
    if (k % 2) for (const [y, d] of [[1.4, 7.4], [8.4, 14.6], [15.6, 21.6]]) inlays(f, 4, f.span - 4, y, d, 6);
    if (k % 2) band(p, f, { y0: 22.4, y1: 24, out: 0.9, color: "#e9dfca" });
  });
  for (const k of [1, 3, 5, 7]) p.within(moved(0, 0, 0, k * TAU / 8), () => {
    const f = Object.assign((u, y, w = 0) => { const a = (u - 0.5) * Math.PI; return [(6.4 + w) * Math.sin(a), y, 24.8 + (6.4 + w) * Math.cos(a)]; }, { span: 1 });
    const q = fine ? 10 : 4;
    arcade(p, f, { n: 5, y0: 24, y1: 33.4, open: fine ? 0.5 : 0.4, sill: 26.4, spring: 30, rise: fine ? 0.95 : 0, color: WHITE, dark: "#a3937c", skip: k => !fine && k % 2 });
    if (fine) band(p, f, { n: q, y0: 32.4, y1: 33.6, out: 0.8, color: "#e9dfca" });
    for (let i = 0; i < q; i++) p.tri(f(i / q, 33.5, 0.9), f((i + 1) / q, 33.5, 0.9), [0, 39.6, 24.6], [shade(TILE, 0.76), shade(TILE, 0.76), TILE]);
  });
  // attacco della navata: navate laterali col tetto a una falda, nave maggiore con gli occhi e il tetto a capanna
  const w = m.larghezza_navata_m / 2, x0 = -57.5, x1 = -21, v = 10.8;
  box(p, [x0, x1], [0, 23.4], [-w, w], WHITE, { low: shade(WHITE, 0.62), top: null });
  box(p, [x0, x1], [23.4, 37], [-v, v], WHITE, { low: shade(WHITE, 0.85), top: null });
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([x0, w], [x1, w]) : line([x1, -w], [x0, -w]), g = s > 0 ? line([x0, v], [x1, v]) : line([x1, -v], [x0, -v]);
    p.quad([x0, 23.6, s * (w + 0.7)], [x1, 23.6, s * (w + 0.7)], [x1, 28, s * v], [x0, 28, s * v], [shade(TILE, 0.76), shade(TILE, 0.76), TILE, TILE]);
    p.tri([x0, 23.4, s * w], [x0, 23.4, s * v], [x0, 28, s * v], WHITE);
    for (const x of fine ? [-48.5, -31] : [-40]) { const u = s > 0 ? x - x0 : x1 - x; if (fine) disc(p, g, u, 32.8, 3, "#d8c6a6", 0.2, seg); disc(p, g, u, 32.8, 2.1, WINDOW, 0.3, seg); }
    if (!fine) continue;
    for (const [y, d] of [[1.4, 7.4], [8.4, 14.6], [15.6, 21.4]]) inlays(f, 0.5, f.span - 0.5, y, d, 12);
    p.quad(f(0, 7.5, 0.2), f(f.span, 7.5, 0.2), f(f.span, 8.3, 0.2), f(0, 8.3, 0.2), PINK);
    band(p, f, { y0: 22, y1: 23.5, out: 1, color: "#e9dfca" });
    band(p, g, { y0: 36, y1: 37.1, out: 0.9, color: "#e9dfca" });
    for (const x of [-52, -40]) {
      const u = s > 0 ? x - x0 : x1 - x;
      arcade(p, f, { u0: u - 2.4, u1: u + 2.4, n: 1, y0: 8, y1: 21, w: 0.2, open: 0.42, sill: 9, spring: 16.6, rise: 1.6,
        color: WHITE, low: WHITE, dark: WINDOW });
    }
  }
  if (fine) {
    const low = line([x0, -w], [x0, w]), high = line([x0, -v], [x0, v]);
    for (const [f, y, d, count] of [[low, 1.4, 11, 9], [low, 12.4, 22, 9], [high, 24.6, 35, 5]]) inlays(f, 0.6, f.span - 0.6, y, d, count);
  }
  roof(p, [x0, -16], [-v - 1, v + 1], [37, 43.2], { axis: "x", color: shade(TILE, 0.98), wall: WHITE });
});
