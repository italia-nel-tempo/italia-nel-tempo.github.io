// galleria-degli-uffizi: due lunghi corpi paralleli di intonaco chiaro e pietra serena attorno al piazzale stretto, col
// portico al piede e le file di finestre, uniti verso l'Arno dalla testata col grande arco. Sta come nel mondo (il piazzale si
// apre a nord, l'Arno è a sud). Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { line, light, moved, pane, plate, prism, shade, slab, wall, band, work } from "../parts.js";

export default work("galleria-degli-uffizi", {
  est_ovest_m: 135, nord_sud_m: 161, altezza_m: 26, piazzale_m: 14, corpi: 2,
}, (p, fine, m) => p.within(moved(42.3, 0, -89.1), () => {
  const PLASTER = "#ddd5c1", SERENA = "#8d8b83", TILE = "#a9634a", DARK = "#39322d", SHADOW = "#57504a";
  const H = m.altezza_m - 2.5, TOP = m.altezza_m;
  // i due corpi, ognuno in giro col primo lato sul piazzale
  const east = [[-50.4, 150.2], [-6, 15.2], [20.4, 26.4], [15.7, 36.9], [25.3, 40.6], [-5, 122.7], [-29.3, 169.4], [-54.1, 161.3]];
  const west = [[-19.2, 15.5], [-63.7, 146.1], [-67.4, 157], [-79.7, 153], [-77.1, 145.6], [-109.9, 127.2], [-99, 108], [-74.4, 84], [-35.9, 26.8], [-30.7, 8.8], [-19.8, 13.2]];

  // facciata sul piazzale e fuori: portico architravato, mezzanino, piano nobile e loggiato in cima
  const facade = (f, court) => {
    const n = Math.max(1, Math.round(f.span / (fine ? (court ? 6.4 : 9) : 30))), d = f.span / n;
    wall(p, f, { y0: 0, y1: H, color: PLASTER, low: shade(PLASTER, 0.8) });
    const strip = (y0, y1, color, w) => p.quad(f(0, y0, w), f(f.span, y0, w), f(f.span, y1, w), f(0, y1, w), color);
    // il portico in ombra coi suoi sostegni
    strip(0.8, 7, SHADOW, 0.08);
    for (const [y0, y1] of [[7, 8.4], [12, 12.8], [18.6, 19.3]]) strip(y0, y1, SERENA, 0.18);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * d;
      if (fine) {
        for (const s of court ? [-0.2, 0.2] : [0.5]) pane(p, f, u + s * d, 0.5, 0.8, 7, shade(PLASTER, 0.8), 0.22);
        pane(p, f, u, d * 0.18, 9.4, 11, DARK, 0.15);
        pane(p, f, u, d * 0.24, 13, 17.6, SERENA, 0.15); pane(p, f, u, d * 0.16, 13.4, 16.8, DARK, 0.25);
        p.tri(f(u - d * 0.26, 17.6, 0.25), f(u + d * 0.26, 17.6, 0.25), f(u, 18.5, 0.25), SERENA);
        pane(p, f, u, d * 0.34, 20, H - 1, DARK, 0.15);
      } else { pane(p, f, u, d * 0.3, 13, 17, DARK, 0.25); pane(p, f, u, d * 0.4, 20, H - 1, DARK, 0.25); }
    }
    if (fine) band(p, f, { y0: H - 0.6, y1: H, out: 1.1, color: shade(SERENA, 0.8) });
  };
  for (const [pts, court] of [[east, 0], [west, 0]]) pts.forEach((a, k) => {
    const b = pts[(k + 1) % pts.length];
    // il lato di testata interno ai due corpi non ha facciata
    const f = line(b, a);
    if (f.span < 6) wall(p, f, { y0: 0, y1: H, color: PLASTER, low: shade(PLASTER, 0.8) }); else facade(f, k === court);
  });
  // tetti di cotto: dalla gronda al colmo, verso il mezzo di ogni corpo
  const roofOn = (a, b, c, d) => {
    const mid = (q, t) => [(q[0] + t[0]) / 2, (q[1] + t[1]) / 2];
    const r0 = mid(a, d), r1 = mid(b, c), at = (q, y) => [q[0], y, q[1]];
    p.quad(at(a, H), at(b, H), at(r1, TOP), at(r0, TOP), [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
    p.quad(at(d, H), at(c, H), at(r1, TOP), at(r0, TOP), [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
    p.tri(at(a, H), at(d, H), at(r0, TOP), PLASTER);
    p.tri(at(b, H), at(c, H), at(r1, TOP), PLASTER);
  };
  plate(p, east, H, shade(TILE, 0.8));
  plate(p, west, H, shade(TILE, 0.8));
  roofOn([-50.4, 150.2], [-6, 15.2], [20.4, 26.4], [-29.3, 165]);
  roofOn([-63.7, 146.1], [-19.2, 15.5], [-35.9, 26.8], [-79.7, 153]);

  // --- la testata sull'Arno: passaggio aperto col grande arco, le tre finestre ad arco e la loggia in alto ---
  const a = [-63.7, 146.1], b = [-50.4, 150.2], f = line(a, b), W = f.span;
  const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  p.within(moved(a[0], 0, a[1], ry), () => {
    // in questo riferimento x corre lungo il fronte (verso est) e z va verso sud, cioè verso l'Arno
    const mid = W / 2, arch = Array.from({ length: fine ? 9 : 4 }, (_, i, all) => {
      const t = Math.PI * (1 - i / ((fine ? 9 : 4) - 1));
      return [mid + 3.1 * Math.cos(t), 8.4 + 3.1 * Math.sin(t)];
    });
    const holes = [[[mid - 3.1, 0.4], ...arch, [mid + 3.1, 0.4]]];
    for (const x of [1, W - 3.2]) holes.push([[x, 0.4], [x, 6.6], [x + 2.2, 6.6], [x + 2.2, 0.4]]);
    slab(p, { outline: [[0, 0], [0, H], [W, H], [W, 0]], holes, z: [0, 11], color: PLASTER, reveal: shade(SERENA, 0.9) });
    const g = line([0, -0.05], [W, -0.05]), south = line([W, 11.05], [0, 11.05]);
    // il fronte nord sta in z = 0 e guarda il piazzale: il giro del fronte va da est a ovest
    for (const [face, out] of [[Object.assign((u, y, w = 0) => [u, y, -w], { span: W }), 1], [Object.assign((u, y, w = 0) => [u, y, 11 + w], { span: W }), 0]]) {
      for (const [y0, y1] of [[7.2, 8.4], [12, 12.9], [18.6, 19.3]]) {
        for (const [s, t] of y0 < 10 ? [[0, mid - 3.1], [mid + 3.1, W]] : [[0, W]]) p.quad(face(s, y0, 0.15), face(t, y0, 0.15), face(t, y1, 0.15), face(s, y1, 0.15), SERENA);
      }
      for (const u of [mid - 4.6, mid, mid + 4.6]) light(p, face, u, 1.5, 13.2, 16.2, { color: DARK, frame: SERENA, edge: 0.4, w: 0.12, seg: fine ? 5 : 2 });
      for (const u of [mid - 4.6, mid, mid + 4.6]) pane(p, face, u, 1.8, 20, H - 0.8, DARK, 0.15);
    }
    p.quad([0, H, -0.6], [W, H, -0.6], [W, TOP, 5.5], [0, TOP, 5.5], TILE);
    p.quad([0, H, 11.6], [W, H, 11.6], [W, TOP, 5.5], [0, TOP, 5.5], shade(TILE, 0.85));
  });
}), { turned: false, giro: 135 });
