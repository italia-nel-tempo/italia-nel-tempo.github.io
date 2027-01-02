// galleria-umberto-i: la croce di volte di ferro e vetro con la grande cupola al centro, fra quattro isolati color crema, e
// verso il San Carlo la facciata a esedra col portico. Membro di un complesso: sta come nel mondo. Le regole di WORKS (works.js).
import { arc, box, drum, dome, line, moved, pane, plate, pointed, prism, shade, wall, work, columns, light } from "../parts.js";

export default work("galleria-umberto-i", {
  larghezza_m: 142, lunghezza_m: 108, altezza_m: 57, larghezza_bracci_m: 16, diametro_cupola_m: 35, bracci: 4,
}, (p, fine, m) => p.within(moved(0, 0, 0, -4.5 * Math.PI / 180), () => {
  const CREAM = "#e6d8b4", OCHRE = "#d9bf8c", TRIM = "#f0e8d2", DARK = "#4a3c30", GLASS = "#8aa0aa", RIB = "#dfe3df", IRON = "#66767c", ROOF = "#a8917a", PAVE = "#c4b291";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, A = m.larghezza_bracci_m / 2, O = 18, H = 24;

  p.quad([-A, 0, Z - 9], [A, 0, Z - 9], [A, 0, -Z], [-A, 0, -Z], PAVE);
  p.quad([-X, 0.05, A], [X, 0.05, A], [X, 0.05, -A], [-X, 0.05, -A], PAVE);

  // --- i quattro isolati; i due a sud si incurvano nell'esedra ----------------------------------------------------------
  const exedra = [[26, Z], [20, Z - 4], [14, Z - 7.5], [A, Z - 9]];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const color = sx * sz > 0 ? CREAM : OCHRE;
    const pts = [[A, O], [O, A], [X, A], [X, Z], ...(sz > 0 ? exedra : [[A, Z]])].map(([x, z]) => [sx * x, sz * z]);
    if (sx * sz < 0) pts.reverse();
    prism(p, pts, 0, H, { color, low: shade(color, 0.74), top: null });
    plate(p, pts, H, ROOF);
    const centre = [sx * (X + A) / 2, sz * (Z + O) / 2];
    pts.forEach((a, k) => {
      const b = pts[(k + 1) % pts.length];
      let f = line(a, b);
      const one = f(f.span / 2, 0, 1), two = f(f.span / 2, 0, -1);
      if (Math.hypot(one[0] - centre[0], one[2] - centre[1]) < Math.hypot(two[0] - centre[0], two[2] - centre[1])) f = line(b, a);
      const u = f.span / 2;
      pane(p, f, u, u, H - 1.8, H - 0.5, TRIM, 0.12);
      if (!fine) { pane(p, f, u, u - 0.5, 0.2, 5.4, shade(color, 0.58), 0.1); pane(p, f, u, u - 0.5, 9, 19, shade(color, 0.72), 0.1); return; }
      pane(p, f, u, u, 6.4, 7.4, TRIM, 0.14);
      const n = Math.max(1, Math.round(f.span / 7));
      for (let i = 0; i < n; i++) {
        const at = (i + 0.5) * f.span / n, w = Math.min(1.2, f.span / n * 0.3);
        pane(p, f, at, w * 1.5, 0, 5.4, DARK, 0.1);
        for (const [y0, y1] of [[8.5, 12.5], [14, 17.5], [19, 21.4]]) pane(p, f, at, w, y0, y1, DARK, 0.1);
      }
    });
  }

  // tetti mossi: terrazze e coppi a quote diverse
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const [x, z, w, d, h, c] of [[50, 36, 14, 9, 2.6, "#b5765a"], [28, 40, 9, 6, 1.8, "#cbbfa8"], [56, 18, 8, 5, 1.6, "#9a8a7a"]].slice(0, fine ? 3 : 1)) {
    const u = sx * (x - (sz < 0 ? 5 : 0)), v = sz * (z + (sx < 0 ? 3 : 0));
    box(p, [u - w / 2, u + w / 2], [H, H + h], [v - d / 2, v + d / 2], c, { top: shade(c, 1.1) });
  }
  // gli altri tre ingressi, ad arco, alle testate dei bracci
  for (const [a, b] of [[[X + 0.05, A], [X + 0.05, -A]], [[-X - 0.05, -A], [-X - 0.05, A]], [[A, -Z - 0.05], [-A, -Z - 0.05]]]) {
    const f = line(a, b);
    wall(p, f, { y0: 0, y1: H + 1, color: TRIM, low: shade(CREAM, 0.85) });
    light(p, f, A, 5.5, 0, 13, { rise: 5.5, seg: fine ? 8 : 3, color: DARK, w: 0.15 });
  }

  // --- le volte di vetro sui quattro bracci -------------------------------------------------------------------------------
  const y0 = H + 0.4, rise = A + 1, ring = arc(-A - 0.6, A + 0.6, y0, rise, fine ? 10 : 4);
  const arm = (ry, to) => p.within(moved(0, 0, 0, ry), () => {
    for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]];
      p.quad([...a, O - 2], [...b, O - 2], [...b, to], [...a, to], shade(GLASS, 0.85 + 0.25 * ((a[1] + b[1]) / 2 - y0) / rise));
      p.tri([...a, to], [...b, to], [0, y0, to], shade(GLASS, 0.7));
    }
    const bays = fine ? Math.round((to - O) / 5) : 2;
    for (let k = 1; k <= bays; k++) for (let i = 0; i + 1 < ring.length; i++) {
      const [a, b] = [ring[i], ring[i + 1]], z = O - 2 + k * (to - O + 2) / bays, e = 0.3;
      p.quad([a[0], a[1] + 0.12, z - e], [b[0], b[1] + 0.12, z - e], [b[0], b[1] + 0.12, z], [a[0], a[1] + 0.12, z], RIB);
    }
    p.quad([-0.5, y0 + rise + 0.15, O - 2], [0.5, y0 + rise + 0.15, O - 2], [0.5, y0 + rise + 0.15, to], [-0.5, y0 + rise + 0.15, to], RIB);
  });
  [[0, Z - 9.5], [Math.PI / 2, X - 0.3], [Math.PI, Z - 0.3], [-Math.PI / 2, X - 0.3]].slice(0, m.bracci).forEach(([ry, to]) => arm(ry, to));

  // --- la cupola: tamburo a otto lati con le finestre a semicerchio, calotta di vetro a costoloni, lanterna e punta --------
  const R = m.diametro_cupola_m / 2;
  drum(p, { n: 8, r0: R, y0: H, y1: 35, color: IRON, low: shade(IRON, 0.8), top: null });
  drum(p, { n: 8, r0: R + 0.8, y0: 35, y1: 36.4, color: TRIM, low: IRON, top: IRON });
  if (fine) {
    const side = 2 * R * Math.sin(Math.PI / 8), d = R * Math.cos(Math.PI / 8);
    for (let k = 0; k < 8; k++) p.within(moved(0, 0, 0, k * Math.PI / 4), () => {
      const f = line([-side / 2, d], [side / 2, d]);
      light(p, f, side / 2, 5, 28, 29.5, { rise: 4.6, seg: 6, color: "#b9ccd2", frame: RIB, edge: 0.5, w: 0.12 });
    });
  }
  dome(p, { y: 36.4, n: fine ? 16 : 8, profile: pointed(R - 0.4, 4.4, 12.6, 0, fine ? 6 : 2), panel: GLASS, rib: RIB, width: fine ? 0.5 : 0.8, out: 0.15, flat: true });
  drum(p, { n: 8, r0: 4.4, y0: 49, y1: 51.6, color: RIB, low: IRON, top: null });
  drum(p, { n: 8, r0: 5, r1: 1.2, y0: 51.6, y1: 53.6, color: IRON, top: null });
  drum(p, { n: 4, r0: 0.9, r1: 0, y0: 53.6, y1: m.altezza_m, color: RIB });

  // --- la facciata sull'esedra: l'arco d'ingresso, il portico di colonne, l'attico con le statue ---------------------------
  const front = line([-A, Z - 9], [A, Z - 9]);
  box(p, [-A, A], [25, 29], [Z - 11, Z - 9], TRIM, { low: shade(CREAM, 0.7) });
  light(p, front, A, 4.6, 0, 11, { rise: 4.6, seg: fine ? 8 : 3, color: DARK, frame: TRIM, edge: 1, w: 0.15 });
  for (const s of [-1, 1]) pane(p, front, A + s * 6.8, 1.2, 0, 25, TRIM, 0.2);
  pane(p, front, A, A, 16, 25, shade(CREAM, 0.94), 0.14);
  pane(p, front, A, 6, 26, 28, shade(TRIM, 0.82), 0.1);
  if (fine) {
    for (const x of [-4.5, 0, 4.5]) light(p, front, A + x, 1.4, 17, 21, { seg: 4, color: DARK, w: 0.24 });
    for (const [x, h] of [[-3, 2.4], [0, 4], [3, 2.4]]) drum(p, { x, z: Z - 10, n: 5, r0: 1, r1: 0.3, y0: 29, y1: 29 + h, color: "#f5f2e8" });
  }
  // il portico corre lungo la curva
  for (const s of [-1, 1]) for (let i = 0; i + 1 < exedra.length; i++) {
    const a = [s * exedra[i][0], exedra[i][1]], b = [s * exedra[i + 1][0], exedra[i + 1][1]];
    const f = s > 0 ? line(b, a) : line(a, b);
    wall(p, f, { y0: 6.6, y1: 8.4, w: 1.6, color: TRIM, low: shade(TRIM, 0.85) });
    p.quad(f(0, 8.4, 0), f(f.span, 8.4, 0), f(f.span, 8.4, 1.6), f(0, 8.4, 1.6), TRIM);
    if (fine) columns(p, f, { n: 3, y0: 0, y1: 6.6, r: 0.45, w: 1.4, sides: 6, color: "#e9dcc0" });
    else pane(p, f, f.span / 2, 0.5, 0, 6.6, TRIM, 1.4);
  }
}), { turned: false, giro: 100 });
