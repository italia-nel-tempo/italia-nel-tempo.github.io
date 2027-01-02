// basilica-di-sant-andrea-mantova: la facciata dell'Alberti ad arco di trionfo col timpano e l'arcone sopra, la cupola alta
// sul tamburo a colonne e il campanile gotico di mattoni a sinistra. Fronte verso +z. Le regole di WORKS (works.js).
import { arc, bow, box, columns, cross, dome, drum, faces, line, pane, pointed, roof, shade, sides, slab, wall, band, work } from "../parts.js";
import { arched, rake } from "../parts-chiese.js";

export default work("basilica-di-sant-andrea-mantova", {
  lunghezza_m: 114.5, larghezza_m: 70, altezza_m: 80, facciata_m: 20.2, altezza_facciata_m: 23, altezza_campanile_m: 51, fornici: 1,
}, (p, fine, m) => {
  const BRICK = "#b08064", BRICK2 = "#a5735a", STONE = "#e2d8c2", CREAM = "#d6c8ac", LEAD = "#9aa0a2", ROOF = "#a8684f", DARK = "#4a382c", SHADE = "#a4947a";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, AX = 0.85, seg = fine ? 8 : 4;

  // --- navata, transetto coi frontoni tondi e abside --------------------------------------------------------------
  const H = 26, ZF = Z - 11, ZT0 = -36, ZT1 = -3, ZC = -20;
  box(p, [AX - 18.5, AX + 18.5], [0, H], [ZT1, ZF], BRICK, { low: shade(BRICK, 0.74), top: ROOF });
  roof(p, [AX - 11, AX + 11], [ZT1, ZF], [H, H + 6], { axis: "z", color: ROOF, wall: BRICK2 });
  box(p, [-X, X], [0, H], [ZT0, ZT1], BRICK2, { low: shade(BRICK2, 0.74), top: ROOF });
  roof(p, [-X + 0.5, X - 0.5], [ZC - 10, ZC + 10], [H, H + 4], { axis: "x", color: ROOF, wall: BRICK });
  for (const s of [-1, 1]) {
    const end = s > 0 ? line([X, ZT1], [X, ZT0]) : line([-X, ZT0], [-X, ZT1]), mid = end.span / 2;
    const pts = arc(mid - 10, mid + 10, H, 7, fine ? 8 : 4);
    for (let i = 0; i + 1 < pts.length; i++) p.quad(end(pts[i][0], H, -0.02), end(pts[i + 1][0], H, -0.02), end(...pts[i + 1], -0.02), end(...pts[i], -0.02), BRICK);
    arched(p, end, mid, 4, 17, 17, { rise: 4, seg, color: CREAM, w: 0.15 });
    arched(p, end, mid, 4, 17, 17, { rise: -4, seg, color: CREAM, w: 0.15 });
    arched(p, end, mid, 3, 17, 17, { rise: 3, seg, color: DARK, w: 0.25 });
    arched(p, end, mid, 3, 17, 17, { rise: -3, seg, color: DARK, w: 0.25 });
    arched(p, end, mid, 5, 0, 7, { seg, color: shade(BRICK2, 0.62) });
  }
  const R = 11, n = fine ? 10 : 5, deep = Z + ZT0;
  for (let k = 0; k < n; k++) {
    const at = j => { const a = -Math.PI / 2 + Math.PI * j / n; return [AX + R * Math.sin(a), ZT0 - deep * Math.cos(a)]; };
    const a = at(k), b = at(k + 1), f = line(b, a);
    wall(p, f, { y0: 0, y1: 22, color: BRICK });
    p.tri([a[0], 22, a[1]], [b[0], 22, b[1]], [AX, 27, ZT0], [shade(ROOF, 0.82), shade(ROOF, 0.82), ROOF]);
  }

  // --- la cupola: base, tamburo a colonne e grandi finestre, calotta di piombo e lanterna ----------------------------
  box(p, [AX - 14, AX + 14], [H, 35], [ZC - 14, ZC + 14], CREAM, { low: shade(CREAM, 0.8), top: LEAD });
  const q = fine ? 16 : 8;
  drum(p, { x: AX, z: ZC, n: q, r0: 12.6, y0: 35, y1: 49, color: CREAM, low: shade(CREAM, 0.86), top: STONE });
  for (const f of sides(q, 12.6).filter((_, k) => fine ? k % 2 === 0 : true)) {
    const g = Object.assign((u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + AX, b, c + ZC]; }, { span: f.span });
    arched(p, g, g.span / 2, fine ? 1.5 : 2, 38, 44, { seg: fine ? 5 : 2, color: DARK, w: 0.12 });
    if (fine) columns(p, g, { n: 1, last: true, y0: 35.5, y1: 47.5, r: 0.55, w: 0.35, sides: 4, color: STONE });
  }
  drum(p, { x: AX, z: ZC, n: q, r0: 13.5, y0: 47.5, y1: 49, color: STONE });
  drum(p, { x: AX, z: ZC, n: q, r0: 11.6, y0: 49, y1: 52.5, color: CREAM, top: STONE });
  dome(p, { x: AX, z: ZC, y: 52.5, n: q, profile: pointed(11.4, 3, 13.5, 0, fine ? 5 : 3), panel: LEAD, rib: fine ? "#c3c6c4" : null, width: 0.6, out: 0.3, flat: true });
  drum(p, { x: AX, z: ZC, n: 8, r0: 3.4, y0: 65.5, y1: 67, color: STONE });
  drum(p, { x: AX, z: ZC, n: 8, r0: 2.4, y0: 67, y1: 73, color: STONE });
  if (fine) for (const f of sides(8, 2.4)) p.within(([a, b, c]) => [a + AX, b, c + ZC], () => pane(p, f, f.span / 2, 0.45, 68, 71.5, DARK, 0.1));
  drum(p, { x: AX, z: ZC, n: 8, r0: 3, r1: 0.6, y0: 73, y1: 76.5, color: LEAD });
  cross(p, [AX, ZC], 76, m.altezza_m, "#a8904f", 0.9, 0.35);

  // --- la facciata ad arco di trionfo: paraste giganti, il fornice profondo, il timpano e l'arcone dietro ------------
  const W = m.facciata_m / 2, F = Z - 5, EAVE = 18, TOP = m.altezza_facciata_m, half = 4.2, spring = 11.8;
  // la facciata è ingrandita di un terzo attorno al suo piede, perché si legga accanto alla cupola
  p.within(([a, b, c]) => [AX + (a - AX) * 1.32, b * 1.32, c], () => {
  const front = line([AX - W, F], [AX + W, F]);
  const hole = [[AX - half, 0], ...bow(AX, half, spring, half, fine ? 10 : 5), [AX + half, 0]];
  slab(p, { outline: [[AX - W, 0], ...hole, [AX + W, 0], [AX + W, EAVE], [AX - W, EAVE]], z: [F - 4.5, F], color: y => shade(STONE, y < 3 ? 0.86 : 1), reveal: SHADE });
  p.quad([AX - half, 0, F - 4.45], [AX + half, 0, F - 4.45], [AX + half, spring + half, F - 4.45], [AX - half, spring + half, F - 4.45], "#c4b594");
  pane(p, line([AX - half, F - 4.4], [AX + half, F - 4.4]), half, 1.6, 0, 5.5, DARK, 0);
  box(p, [AX - W, AX + W], [0, EAVE], [ZF, F - 4.5], CREAM, { top: ROOF });
  for (const u of [0.9, 4.8, 2 * W - 4.8, 2 * W - 0.9]) {
    pane(p, front, u, 0.75, 1.2, EAVE - 1.6, "#f1eada", 0.35);
    pane(p, front, u, 1, EAVE - 2.4, EAVE - 1.4, "#cdbd9c", 0.45);
  }
  for (const u of [2.85, 2 * W - 2.85]) {
    arched(p, front, u, 0.95, 0, 3.8, { rise: 0.01, seg: 1, color: DARK, w: 0.15 });
    for (const y of [6.2, 12]) arched(p, front, u, 0.9, y, y + 2.4, { seg: fine ? 5 : 2, color: SHADE, w: 0.15 });
  }
  band(p, front, { y0: EAVE - 1.4, y1: EAVE, out: 0.6, color: "#c9b998" });
  p.tri(front(0, EAVE), front(2 * W, EAVE), front(W, TOP), STONE);
  p.tri(front(2.5, EAVE + 0.5, 0.1), front(2 * W - 2.5, EAVE + 0.5, 0.1), front(W, TOP - 1.2, 0.1), "#c7b795");
  for (const s of [-1, 1]) {
    rake(p, s < 0 ? [AX - W - 0.5, EAVE] : [AX, TOP], s < 0 ? [AX, TOP] : [AX + W + 0.5, EAVE], 0.9, [F - 1, F + 0.7], "#b39a78", fine);
    p.quad([AX + s * (W + 0.5), EAVE, F - 7], [AX + s * (W + 0.5), EAVE, F], [AX, TOP, F], [AX, TOP, F - 7], ROOF);
  }
  // l'arcone (l'«ombrellone») sopra il timpano
  const big = arc(AX - 7, AX + 7, 22, 7, seg), small = arc(AX - 4.6, AX + 4.6, 22, 4.6, seg);
  for (let i = 0; i < seg; i++) {
    const z = F - 6, b = ZF - 3;
    p.quad([...small[i], z], [...small[i + 1], z], [...big[i + 1], z], [...big[i], z], CREAM);
    p.quad([...big[i], z], [...big[i + 1], z], [...big[i + 1], b], [...big[i], b], LEAD);
    p.quad([...small[i], z], [...small[i + 1], z], [...small[i + 1], b], [...small[i], b], SHADE);
    p.tri([AX, 22, b], [...small[i], b], [...small[i + 1], b], "#5b4a3c");
  }
  for (const s of [-1, 1]) box(p, s < 0 ? [AX - 7, AX - 4.6] : [AX + 4.6, AX + 7], [EAVE, 22], [ZF - 3, F - 6], CREAM);
  });

  // --- il campanile gotico di mattoni, con la cella ottagonale e la cuspide ------------------------------------------
  const cx = -18.6, cz = Z - 5.2, r = 5.2, Hc = m.altezza_campanile_m, xs = [cx - r, cx + r], zs = [cz - r, cz + r];
  box(p, xs, [0, 31], zs, BRICK, { low: shade(BRICK, 0.72) });
  for (const f of faces(xs, zs)) {
    for (const y of fine ? [13, 19.5, 30] : [30]) pane(p, f, r, r, y, y + 0.7, CREAM, 0.15);
    for (const y of fine ? [14.5, 22.5] : [22.5]) for (const s of [-1, 1]) arched(p, f, r + s * 1.4, 0.9, y, y + 3.6, { keen: true, rise: 1.4, seg: fine ? 4 : 2, color: DARK });
  }
  p.within(([a, b, c]) => [a + cx, b, c + cz], () => {
    drum(p, { n: 8, r0: 4.6, y0: 31, y1: 38, color: BRICK2, top: CREAM });
    for (const f of sides(8, 4.6).filter((_, k) => fine || k % 2 === 0)) arched(p, f, f.span / 2, 0.9, 32.5, 35.5, { keen: true, rise: 1.3, seg: fine ? 3 : 2, color: DARK });
    drum(p, { n: 8, r0: 3.4, r1: 0.25, y0: 38, y1: Hc - 1, color: "#bd7a5c" });
    cross(p, [0, 0], Hc - 1.4, Hc, CREAM, 0, 0.25);
    if (fine) for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) drum(p, { x: x * 4.3, z: z * 4.3, n: 4, r0: 0.8, r1: 0, y0: 31, y1: 36, color: CREAM });
  });
}, { turned: true });
