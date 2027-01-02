// reggia-di-caserta: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  DARK, GRASS, STONE, at, band, box, columns, disc, drum, faces, frame, lightTorri, line, mix, pane, plate, roof,
  round, shade, sides, smooth, wall, windows, work,
} from "../parts.js";


// Reggia di Caserta: un blocco rettangolare enorme, quattro cortili dagli angoli smussati divisi dai bracci a croce, basamento a bugne,
// un ordine gigante sulle quattro fronti, avancorpi ai capi e al centro col timpano; all'incrocio la lanterna.
export default work("reggia-di-caserta", {
  lunghezza_m: 247, larghezza_m: 190, altezza_m: 41, cortili: 4, cortile_lungo_m: 74, cortile_largo_m: 52, piani: 5, ingressi: 3,
}, (p, fine, m) => {
  const STONE = "#efe2c6", PLAIN = "#d9a788", DARK = "#4a3d31", ROOF = "#c08a6b", H = m.altezza_m, X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, smooth = 7;
  const armX = (m.lunghezza_m - 2 * m.cortile_lungo_m) / 3, armZ = (m.larghezza_m - 2 * m.cortile_largo_m) / 3, BASE = 15, TOP = 33, CORNICE = 38;
  // i cinque piani: terreno e mezzanino nel basamento, piano nobile e secondo nell'ordine gigante, l'attico nella trabeazione
  const FLOORS = [[2, 6.6], [10, 12.6], [17.6, 22.8], [26.4, 30.4], [34.2, 36.2]].slice(0, m.piani);
  const bays = (f, n, { rich = true, w = 0, u0 = 0, u1 = f.span, columnar = false, skip = [] } = {}) => {
    const step = (u1 - u0) / n, at = (u, y, d = 0) => f(u, y, w + d), face = Object.assign(at, { span: f.span });
    wall(p, f, { u0, u1, y0: 0, y1: BASE, w, color: STONE, low: shade(STONE, 0.78) });
    wall(p, f, { u0, u1, y0: BASE, y1: TOP, w, color: columnar || !fine ? STONE : PLAIN, low: shade(columnar || !fine ? STONE : PLAIN, 0.92) });
    wall(p, f, { u0, u1, y0: TOP, y1: H, w, color: STONE, low: STONE });
    if (fine) {
      for (const y of rich ? [2.6, 5.2, 7.8, 10.4] : []) pane(p, face, (u0 + u1) / 2, (u1 - u0) / 2, y, y + 0.35, shade(STONE, 0.8), 0.05);
      band(p, face, { u0, u1, y0: BASE - 1, y1: BASE, out: 0.8, color: STONE });
      band(p, face, { u0, u1, y0: CORNICE - 1, y1: CORNICE, out: 1.4, color: STONE });
      pane(p, face, (u0 + u1) / 2, (u1 - u0) / 2, CORNICE + 0.8, H - 0.8, shade(STONE, 0.84), 0.06);
    }
    for (let k = 0; k < n; k++) {
      const u = u0 + (k + 0.5) * step;
      FLOORS.forEach(([a, b], j) => {
        if (skip.includes(k) && j < 2) return;
        if (!fine && (j === 1 || j === 4)) return;
        pane(p, face, u, fine ? 0.95 : 1.9, a, b, DARK, 0.2);
        if (fine && rich && (j === 2 || j === 3)) pane(p, face, u, 1.45, a - 0.5, b + 0.8, STONE, 0.12);
      });
      if (fine && rich) columns(p, face, { u0: u0 + k * step, u1: 9999, n: 1, y0: BASE, y1: TOP, r: columnar ? 0.95 : 0.7, sides: 4, half: true, color: STONE });
    }
  };
  // portone ad arco nel basamento
  const gate = (f, u, w) => lightTorri(p, (a, y, d) => f(a, y, w + d), u, 2.7, 0, 8, { rise: 2.7, seg: fine ? 8 : 3, frame: fine ? STONE : null, edge: 0.9, w: 0.3 });
  faces([-X, X], [-Z, Z]).forEach((f, k) => {
    const long = k % 2 === 0, L = f.span, end = long ? 25 : 22, mid = long ? 26 : 0, out = 2.4, n = fine ? (long ? 13 : 23) : (long ? 3 : 4);
    const box3 = (a, b, count, tall) => {               // avancorpo: sporge, con le semicolonne
      bays(f, count, { u0: a, u1: b, w: 0, columnar: true, skip: tall ? [1] : [] });
      for (const u of [a, b]) p.quad(f(u, 0, 0), f(u, 0, -out), f(u, H, -out), f(u, H, 0), shade(STONE, 0.86));
      p.quad(f(a, H, 0), f(b, H, 0), f(b, H, -out), f(a, H, -out), STONE);
    };
    box3(0, end, fine ? 4 : 2); box3(L - end, L, fine ? 4 : 2);
    if (!long) { bays(f, n, { u0: end, u1: L - end, w: -out }); return; }
    const c = L / 2;
    bays(f, n, { u0: end, u1: c - mid / 2, w: -out, skip: fine ? [6] : [1] }); bays(f, n, { u0: c + mid / 2, u1: L - end, w: -out, skip: fine ? [6] : [1] });
    box3(c - mid / 2, c + mid / 2, 3, true);
    gate(f, c, 0);
    const side = (end + c - mid / 2) / 2;
    for (const u of [side, L - side].slice(0, m.ingressi - 1)) gate(f, u, -out);
    // timpano e, dietro, l'edicola dell'orologio
    p.tri(f(c - mid / 2 - 0.6, TOP + 0.4, 1), f(c + mid / 2 + 0.6, TOP + 0.4, 1), f(c, H + 1, 1), "#fbf2dc");
    p.quad(f(c - mid / 2 - 0.6, TOP + 0.4, 1), f(c, H + 1, 1), f(c, H + 1, -2), f(c - mid / 2 - 0.6, TOP + 0.4, -2), STONE);
    p.quad(f(c + mid / 2 + 0.6, TOP + 0.4, 1), f(c, H + 1, 1), f(c, H + 1, -2), f(c + mid / 2 + 0.6, TOP + 0.4, -2), STONE);
    const niche = line(f(c - 4.6, 0, -2.6).filter((_, i) => i !== 1), f(c + 4.6, 0, -2.6).filter((_, i) => i !== 1));
    wall(p, niche, { y0: H - 1, y1: H + 6, color: STONE, low: STONE });
    const [q0, , q1] = f(c - 4.6, 0, -2.6), [q2, , q3] = f(c + 4.6, 0, -5.6);
    box(p, [Math.min(q0, q2), Math.max(q0, q2)], [H - 1, H + 6], [Math.min(q1, q3), Math.max(q1, q3)], STONE);
    disc(p, niche, 4.6, H + 3, 1.9, "#fffaf0", 0.2, fine ? 14 : 4); if (fine) disc(p, niche, 4.6, H + 3, 1.4, "#5d6a70", 0.3, 12);
  });
  // i cortili: quattro pareti e gli angoli smussati
  const signs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].slice(0, m.cortili), a = m.cortile_lungo_m / 2, b = m.cortile_largo_m / 2;
  for (const [sx, sz] of signs) {
    const [cx, cz] = [sx * (armX / 2 + a), sz * (armZ / 2 + b)], t = smooth;
    const pts = [[-a + t, b], [-a, b - t], [-a, -b + t], [-a + t, -b], [a - t, -b], [a, -b + t], [a, b - t], [a - t, b]].map(([x, z]) => [cx + x, cz + z]);
    pts.forEach((q, k) => {
      const f = line(q, pts[(k + 1) % 8]);
      if (!fine) { wall(p, f, { y0: 0.2, y1: H, color: STONE, low: shade(STONE, 0.66) }); if (k % 2) windows(p, f, { n: 2, half: 3, rows: [[17.6, 22.8]] }); return; }
      wall(p, f, { y0: 0.2, y1: BASE, color: STONE, low: shade(STONE, 0.6) });
      wall(p, f, { y0: BASE, y1: TOP, color: mix(STONE, PLAIN, 0.35), low: shade(STONE, 0.84) }); wall(p, f, { y0: TOP, y1: H, color: STONE, low: STONE });
      windows(p, f, { n: Math.max(1, Math.round(f.span / 7.4)), half: 1, rows: FLOORS.slice(1) });
      lightTorri(p, f, f.span / 2, k % 2 ? 2.2 : 1.6, 0.3, 5.6, { frame: STONE });
      if (k % 2) for (const e of [-0.25, 0.25]) lightTorri(p, f, f.span * (0.5 + e), 1.8, 0.3, 4.4, {});
      band(p, f, { y0: CORNICE - 1, y1: CORNICE, out: 1, color: STONE });
    });
    plate(p, pts, 0.3, "#d3c6aa");
    if (fine) for (const [ux, uz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) plate(p,
      [[cx + ux * 3, cz + uz * 3], [cx + ux * 26, cz + uz * 3], [cx + ux * 26, cz + uz * 17], [cx + ux * 3, cz + uz * 17]], 0.5, GRASS);
  }
  // i tetti dei bracci dietro la balaustra: tre lungo la fronte, tre di traverso
  const lid = (pts, y) => plate(p, pts, y, "#cdbf9f"), hx = armX / 2, hz = armZ / 2, xs = [-X + hx, 0, X - hx], zs = [-Z + hz, 0, Z - hz];
  for (const z of zs) lid([[-X + 2.4, z + hz - 0.1], [X - 2.4, z + hz - 0.1], [X - 2.4, z - hz + 0.1],
    [-X + 2.4, z - hz + 0.1]].map(([x, w]) => [x, Math.max(-Z + 2.4, Math.min(Z - 2.4, w))]), H - 1.4);
  for (const x of xs) lid([[x - hx, Z - 2.4], [x + hx, Z - 2.4], [x + hx, -Z + 2.4], [x - hx, -Z + 2.4]].map(([v, z]) => [Math.max(-X + 2.4, Math.min(X - 2.4, v)), z]), H - 1.3);
  for (const [sx, sz] of signs) for (const [ux, uz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const [cx, cz] = [sx * (hx + a) + ux * a, sz * (hz + b) + uz * b];
    p.tri([cx, H - 0.1, cz], [cx - ux * smooth, H - 0.1, cz], [cx, H - 0.1, cz - uz * smooth], "#cdbf9f");
  }
  for (const z of zs) roof(p, [-X + 5, X - 5], [z - hz + 4, z + hz - 4], [H - 1.4, H + 2.4], { axis: "x", hip: 9, color: ROOF });
  for (const x of xs) roof(p, [x - hx + 4.4, x + hx - 4.4], [-Z + 5, Z - 5], [H - 1.4, H + 2.4], { axis: "z", hip: 9, color: ROOF });
  // la lanterna sull'incrocio dei bracci
  drum(p, { n: 8, r0: 9, y0: H - 1, y1: H + 6, color: STONE, top: null });
  if (fine) sides(8, 9).forEach(f => lightTorri(p, f, f.span / 2, 1.2, H + 1.6, H + 3.6, { frame: "#fffaf0" }));
  drum(p, { n: 8, r0: 9.8, r1: 0, y0: H + 6, y1: H + 9.4, color: ROOF });
});
