// basilica-di-san-lorenzo-milano: il tiburio ottagonale chiaro con la cupola verdina, le quattro torri di mattoni agli angoli,
// le cappelle che sporgono tutto attorno e le sedici colonne romane in fila davanti. Le regole di WORKS (works.js).
import { TILE, arc, box, columns, dome, drum, faces, line, moved, pane, pointed, prism, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("basilica-di-san-lorenzo-milano", {
  larghezza_m: 95, lunghezza_m: 94, altezza_m: 64, altezza_torri_m: 35, altezza_colonne_m: 7.5, colonne: 16, torri: 4,
}, (p, fine, m) => {
  const BRICK = "#b27055", BRICK2 = "#a8694f", PALE = "#d9d4c6", WHITE = "#eae6da", MARBLE = "#e3d8c0", LEAD = "#a9cbbd", DARK = "#352a22", ROOF = TILE;
  const H = m.altezza_m, seg = fine ? 6 : 2;
  // il centro del tiburio sta in (cx, cz): la pianta intera è centrata sull'origine
  const cx = -m.larghezza_m / 2 + 34, cz = -m.lunghezza_m / 2 + 37;

  // tetto a piramide tronca da un quadrato di semilato a alla quota y0 a uno di semilato b alla quota y1
  const frustum = (x, z, a, y0, b, y1, color) => drum(p, { x, z, n: 4, r0: a * Math.SQRT2, r1: b * Math.SQRT2, y0, y1, color, low: shade(color, 0.8), top: color });
  // un'abside o cappella: mezzo giro o giro intero a n lati col tettuccio
  const chapel = (x, z, r, h, color = BRICK2, n = fine ? 10 : 6, roof = ROOF) => {
    drum(p, { x, z, n, r0: r, y0: 0, y1: h, color, low: shade(color, 0.74), top: null });
    drum(p, { x, z, n, r0: r * 1.05, r1: 0, y0: h, y1: h + r * 0.42, color: roof, low: shade(roof, 0.8) });
    if (!fine) return;
    for (const f of sides(n, r)) p.within(moved(x, 0, z), () => arched(p, f, f.span / 2, Math.min(0.9, f.span * 0.2), h * 0.52, h * 0.74, { seg: 3, color: DARK }));
  };

  // --- il corpo centrale quadrato e le quattro esedre ------------------------------------------------------------------
  box(p, [cx - 18, cx + 18], [0, 22], [cz - 18, cz + 18], BRICK, { low: shade(BRICK, 0.72), top: null });
  frustum(cx, cz, 18.6, 21.8, 14, 27, ROOF);
  for (const [dx, dz] of [[-18, 0], [18, 0], [0, -18]]) chapel(cx + dx, cz + dz, 11, 16);
  if (fine) for (const f of faces([cx - 18, cx + 18], [cz - 18, cz + 18])) for (const u of [0.1, 0.9]) arched(p, f, f.span * u, 1, 11, 16, { seg: 4, color: DARK });
  // la cappella di Sant'Ippolito a nord, quella di Sant'Aquilino a sud col suo atrio, quella di San Sisto verso l'abside
  box(p, [cx - 30, cx - 27], [0, 9], [cz - 3, cz + 3], BRICK2, { top: ROOF });
  chapel(-m.larghezza_m / 2 + 5, cz, 5, 11, BRICK, 8);
  box(p, [cx + 27, cx + 41], [0, 10], [cz - 5, cz + 5], BRICK2, { low: shade(BRICK2, 0.75), top: ROOF });
  chapel(m.larghezza_m / 2 - 10, cz, 10 / Math.cos(Math.PI / 8), 20, BRICK, 8);
  box(p, [cx - 7, cx + 7], [0, 10], [cz - 37, cz - 28], BRICK2, { low: shade(BRICK2, 0.75), top: ROOF });

  // --- le quattro torri -----------------------------------------------------------------------------------------------
  const R = 4, TH = m.altezza_torri_m;
  [[15, 16, TH], [15, -16, TH], [-15, -16, TH], [-15, 16, TH - 8]].slice(0, m.torri).forEach(([dx, dz, h]) => {
    const x = cx + dx, z = cz + dz, xs = [x - R, x + R], zs = [z - R, z + R];
    box(p, xs, [0, h - 3], zs, BRICK, { low: shade(BRICK, 0.72), top: null });
    frustum(x, z, R + 0.5, h - 3, 0.2, h, ROOF);
    for (const f of faces(xs, zs)) {
      for (const u of fine ? [0.33, 0.67] : [0.5]) arched(p, f, f.span * u, fine ? 0.9 : 1.6, h - 8, h - 5.6, { seg: fine ? 4 : 2, color: DARK, w: 0.1 });
      if (fine) for (const y of [h - 10, h - 3.5]) pane(p, f, f.span / 2, R, y, y + 0.5, shade(BRICK, 1.2), 0.12);
    }
  });

  // --- il tiburio ottagonale, la cupola e la lanterna ------------------------------------------------------------------
  const r = 14.6, n = 8;
  p.within(moved(cx, 0, cz), () => {
    drum(p, { n, r0: r, y0: 22, y1: 40, color: PALE, low: shade(PALE, 0.86), top: LEAD });
    drum(p, { n, r0: r * 1.07, y0: 38.4, y1: 40, color: WHITE, low: shade(PALE, 0.7), top: WHITE });
    if (fine) drum(p, { n, r0: r * 1.04, y0: 28, y1: 29.2, color: WHITE, top: null });
    for (const f of sides(n, r)) {
      pane(p, f, f.span / 2, 2.5, 30.4, 37, WHITE, 0.14);
      pane(p, f, f.span / 2, 1.7, 31, 36, DARK, 0.26);
      if (fine) for (const u of [0.07, 0.93]) pane(p, f, f.span * u, 0.55, 29.2, 38.4, WHITE, 0.14);
    }
    // i pinnacoli sugli spigoli
    for (let k = 0; k < n; k++) {
      const a = (k + 0.5) * Math.PI / 4, x = r * Math.sin(a), z = r * Math.cos(a);
      drum(p, { x, z, n: 3, r0: 0.9, r1: fine ? 0.6 : 0, y0: 40, y1: fine ? 42.4 : 44, color: WHITE, top: null });
      if (fine) drum(p, { x, z, n: 4, r0: 1, r1: 0, y0: 42.4, y1: 45, color: WHITE });
    }
    drum(p, { n, r0: 11.4, y0: 40, y1: 42, color: WHITE, top: null });
    dome(p, { y: 42, n, profile: pointed(11.2, 2.9, 8.4, 0, fine ? 5 : 2), panel: LEAD, rib: fine ? WHITE : null, width: 0.6, out: 0.2, flat: true });
    drum(p, { n, r0: 3.3, y0: 50, y1: 51.2, color: WHITE });
    drum(p, { n: fine ? 8 : 4, r0: 2.5, y0: 51.2, y1: 57, color: PALE, top: null });
    if (fine) for (const f of sides(8, 2.5)) pane(p, f, f.span / 2, 0.55, 52, 55.6, DARK, 0.08);
    drum(p, { n: fine ? 8 : 4, r0: 3, r1: 1, y0: 57, y1: 60, color: LEAD });
    drum(p, { n: 4, r0: 0.8, r1: 0, y0: 60, y1: H - 1, color: PALE });
    box(p, [-0.25, 0.25], [H - 2, H], [-0.25, 0.25], "#8a7440");
  });

  // --- il pronao con le tre arcate, sul fronte ------------------------------------------------------------------------
  const front = cz + 34, zs = [cz + 17, front];
  box(p, [cx - 17, cx + 17], [0, 14], zs, PALE, { low: shade(PALE, 0.82), top: ROOF });
  box(p, [cx - 17.6, cx + 17.6], [13, 14.6], [front - 3, front + 0.4], WHITE, { low: shade(PALE, 0.8) });
  box(p, [cx - 11, cx + 11], [14.6, 17.4], [front - 3, front - 0.6], PALE, { top: ROOF });
  const g = line([cx - 17, front], [cx + 17, front]);
  for (const [k, half] of [[-2, 1.6], [-1, 2.4], [0, 2.4], [1, 2.4], [2, 1.6]]) {
    arched(p, g, g.span / 2 + k * 6.6, half, 0, 11.4 - half, { seg, color: DARK, w: 0.16 });
  }
  for (let k = 0; k < 6; k++) pane(p, g, g.span / 2 + (k - 2.5) * 6.6, 0.6, 0, 13, WHITE, 0.24);

  // --- le sedici colonne romane, con la trabeazione e l'arco di mattoni al centro --------------------------------------
  const Z = m.lunghezza_m / 2 - 1.5, span = 43, tall = m.altezza_colonne_m * 1.25, f = line([cx - span / 2, Z], [cx + span / 2, Z]);
  const half = span / (m.colonne - 1), mid = span / 2;
  columns(p, f, { n: m.colonne - 1, last: true, y0: 0, y1: tall, r: 0.62, sides: fine ? 6 : 3, color: MARBLE, low: shade(MARBLE, 0.8) });
  const beam = (u0, u1, y0, y1, color) => box(p, [cx - span / 2 + u0, cx - span / 2 + u1], [y0, y1], [Z - 1.2, Z + 1.2], color, { low: shade(color, 0.8) });
  beam(-1, mid - half / 2, tall, tall + 1.9, BRICK2);
  beam(mid + half / 2, span + 1, tall, tall + 1.9, BRICK2);
  if (fine) for (let k = 0; k < m.colonne; k++) beam(k * half - 0.85, k * half + 0.85, tall - 0.8, tall + 0.1, MARBLE);
  const bow = arc(cx - half / 2, cx + half / 2, tall, half / 2, fine ? 8 : 3);
  for (let i = 0; i + 1 < bow.length; i++) {
    const [a, b] = [bow[i], bow[i + 1]], top = ([x]) => tall + 4 - Math.abs(x - cx) * 0.5;
    for (const z of [Z + 1.2, Z - 1.2]) p.quad([...a, z], [...b, z], [b[0], top(b), z], [a[0], top(a), z], BRICK);
    p.quad([a[0], top(a), Z - 1.2], [a[0], top(a), Z + 1.2], [b[0], top(b), Z + 1.2], [b[0], top(b), Z - 1.2], ROOF);
  }
}, { turned: true });
