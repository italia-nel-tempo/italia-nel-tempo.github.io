// castel-sant-elmo: la grande stella a sei punte di tufo, coi muri a scarpa, in cima al colle verde del Vomero; sulla piazza
// d'armi pochi edifici bassi. Le regole di WORKS (works.js).
import { TILE, jitter, line, mix, moved, pane, plate, prism, shade, tree, work } from "../parts.js";

export default work("castel-sant-elmo", {
  larghezza_m: 213, lunghezza_m: 204, altezza_mura_m: 25, altezza_m: 44, punte: 6,
}, (p, fine, m) => {
  const TUFA = "#b8996c", OLD = "#9b835f", PALE = "#d9c9a4", DARK = "#3d3026", DECK = "#ad9878";
  // il contorno della mappa, in metri (x est, z sud)
  const STAR = [[-37, 59], [3, 64], [41, 100], [63, 56], [114, 37], [80, 7], [64, -8], [61, -33], [27, -41], [-35, -104], [-58, -58], [-99, -39], [-42, 22]];
  const BASE = 12, TOP = BASE + m.altezza_mura_m;
  const cx = (114 - 99) / 2, cz = (100 - 104) / 2;
  const scaled = (k, mx, mz) => STAR.map(([x, z]) => [mx + (x - mx) * k, mz + (z - mz) * k]);

  // east: il fronte sul golfo guarda +z
  p.within(moved(0, 0, 0, -Math.PI / 2), () => p.within(moved(-cx, 0, -cz), () => {
    const foot = scaled(1, cx, cz), lip = scaled(0.93, cx, cz);
    // --- il colle: un pezzo di pendio col verde, poco più largo delle mura ------------------------------------------------
    p.land(() => {
      const GREEN = "#5f7d43", ring = scaled(1, cx, cz);
      ring.forEach((a, k) => {
        const b = ring[(k + 1) % ring.length];
        const out = ([x, z], y) => [x, y, z];
        p.quad(out(a, 0), out(b, 0), out([cx + (b[0] - cx) * 0.97, cz + (b[1] - cz) * 0.97], BASE), out([cx + (a[0] - cx) * 0.97, cz + (a[1] - cz) * 0.97], BASE),
          [shade(GREEN, 0.75), shade(GREEN, 0.75), mix(GREEN, TUFA, 0.4), mix(GREEN, TUFA, 0.4)]);
        if (fine) for (let i = 0; i < 2; i++) {
          const t = (i + 0.5) / 2, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
          tree(p, [cx + (x - cx) * 0.94, 3, cz + (z - cz) * 0.94], 9 + jitter(k * 5 + i) * 4, 5, shade(GREEN, 0.8 + jitter(k + i * 7) * 0.4));
        }
      });
    });
    // --- le mura a scarpa ------------------------------------------------------------------------------------------------
    foot.forEach((a, k) => {
      const b = foot[(k + 1) % foot.length], c = lip[(k + 1) % lip.length], d = lip[k];
      const inn = q => [cx + (q[0] - cx) * 0.97, cz + (q[1] - cz) * 0.97];
      const [a0, b0] = [inn(a), inn(b)], tone = shade(TUFA, 0.9 + jitter(k * 3) * 0.2);
      p.quad([a0[0], BASE, a0[1]], [b0[0], BASE, b0[1]], [c[0], TOP - 6, c[1]], [d[0], TOP - 6, d[1]], [shade(tone, 0.72), shade(tone, 0.72), tone, tone]);
      p.quad([d[0], TOP - 6, d[1]], [c[0], TOP - 6, c[1]], [c[0], TOP, c[1]], [d[0], TOP, d[1]], [tone, tone, tone, tone]);
      // il cordone e le cannoniere
      let f = line(d, c);
      if (Math.hypot(f(f.span / 2, 0, 2)[0] - cx, f(f.span / 2, 0, 2)[2] - cz) < Math.hypot(f(f.span / 2, 0, -2)[0] - cx, f(f.span / 2, 0, -2)[2] - cz)) f = line(c, d);
      pane(p, f, f.span / 2, f.span / 2, TOP - 6.4, TOP - 5.4, PALE, 0.5);
      if (fine) for (let u = 6; u < f.span - 3; u += 9) pane(p, f, u, 1, TOP - 3.6, TOP - 1.4, DARK, 0.15);
    });
    plate(p, lip, TOP - 1.2, DECK);
    // --- sulla piazza d'armi: le caserme, il palazzo e la chiesetta, coi tetti ---------------------------------------------
    for (const [pts, h, color] of [[[[5, 14], [-38, -31], [-48, -22], [-5, 23]], 4, PALE], [[[26, -6], [-18, -51], [-33, -36], [10, 9]], 5, OLD],
      [[[57, 27], [33, 2], [10, 24], [32, 47]], 6, PALE]]) {
      prism(p, pts, TOP - 1.2, TOP + h, { color, low: shade(color, 0.8), top: shade(TILE, 0.95) });
    }
    prism(p, [[36, 24], [28, 16], [20, 24], [28, 32]], TOP + 6, m.altezza_m, { color: PALE, top: shade(TILE, 0.9) });
  }));
}, { turned: true });
