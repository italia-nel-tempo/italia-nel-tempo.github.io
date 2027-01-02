// tempio-malatestiano: l'involucro di marmo bianco incompiuto, con la facciata ad arco trionfale, le arcate profonde sui
// fianchi e, sopra, i monconi che lasciano vedere i mattoni; il campanile a cupoletta.
import { arcade, band, box, columns, drum, faces, ghiera, light, line, pane, roof, shade, slab, wall, work } from "../parts.js";

const MARBLE = "#d9d5c9", WHITE = "#ebe7dc", BRICK = "#b07a58", TILE = "#9c6a50", DARK = "#4a3a2e", PORPHYRY = "#8a5d55";

export default work("tempio-malatestiano", {
  larghezza_m: 30.5, lunghezza_m: 69.5, altezza_m: 32, cornice_m: 15, arcate_fianco: 7, semicolonne: 4,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, Z = m.lunghezza_m / 2, X = W - 0.25, F = Z - 0.25, B = Z - 43, C = m.cornice_m, seg = fine ? 8 : 2;
  const low = c => shade(c, 0.74);

  // lo zoccolo alto che gira attorno al marmo
  box(p, [-W, W], [0, 2.2], [B, Z], shade(MARBLE, 0.86), { low: shade(MARBLE, 0.6), top: MARBLE });
  box(p, [-W, W], [2.2, 3], [B, Z], WHITE, { low: low(MARBLE), top: WHITE });
  // i fianchi a sette arcate profonde, ognuna col suo occhio fra un arco e l'altro
  for (const f of [line([X, F], [X, B]), line([-X, B], [-X, F])]) {
    const step = f.span / m.arcate_fianco;
    arcade(p, f, { n: m.arcate_fianco, y0: 3, y1: C - 1.2, open: 0.68, spring: 8.4, rise: step * 0.34, seg, depth: 1.4, color: MARBLE, dark: "#6b5a4a" });
    if (fine) for (let k = 1; k < m.arcate_fianco; k++) pane(p, f, k * step, 0.4, 11, 11.8, DARK, 0.06);
  }
  // la facciata: tre campate con l'arco di mezzo profondo e quelli ai lati ciechi
  const front = line([-X, F], [X, F]);
  wall(p, front, { y0: 3, y1: C - 1.2, color: MARBLE, low: shade(MARBLE, 0.84) });
  for (const [x, half, spring] of [[-9.6, 3, 8.4], [9.6, 3, 8.4], [0, 3.4, 8.8]]) {
    ghiera(p, front, X + x, half, spring, { edge: 0.6, seg: fine ? 10 : 3, foot: 3, color: WHITE, w: 0.1 });
    light(p, front, X + x, half, 3, spring, { seg: fine ? 10 : 3, color: x ? shade(MARBLE, 0.93) : "#b7a896", w: 0.15 });
  }
  light(p, front, X, 1.5, 0.3, 6.4, { rise: 0.01, seg: 1, color: DARK, w: 0.3, frame: WHITE, edge: 0.5 });
  if (fine) {
    p.tri(front(X - 2.4, 7, 0.4), front(X + 2.4, 7, 0.4), front(X, 8.6, 0.4), WHITE);
    for (const [x, y] of [[-1.6, 9.3], [0, 10.3], [1.6, 9.3]]) pane(p, front, X + x, 0.65, y - 0.55, y + 0.55, PORPHYRY, 0.35);
    for (const x of [-12.8, -6.9, -4, 4, 6.9, 12.8]) pane(p, front, X + x, 0.55, 11.6, 12.7, DARK, 0.18);
  }
  // le quattro semicolonne sui loro piedistalli
  for (const x of [-14.2, -5.2, 5.2, 14.2]) {
    box(p, [x - 0.8, x + 0.8], [3, 4.2], [F - 0.2, Z], WHITE, { low: low(MARBLE) });
    if (fine) columns(p, front, { u0: X + x, u1: X + x + 1, n: 1, y0: 4.2, y1: C - 2.2, r: 0.75, w: 0, sides: 10, half: true, color: WHITE });
    else pane(p, front, X + x, 0.7, 4.2, C - 2.2, WHITE, 0.25);
    box(p, [x - 0.85, x + 0.85], [C - 2.2, C - 1.2], [F - 0.2, Z], WHITE, { low: low(MARBLE) });
  }
  // la trabeazione tutto attorno
  for (const f of faces([-X, X], [B, F])) {
    wall(p, f, { y0: C - 1.2, y1: C - 0.5, color: WHITE, low: shade(WHITE, 0.86) });
    band(p, f, { y0: C - 0.5, y1: C, out: 0.25, color: shade(WHITE, 0.94), top: WHITE });
  }
  // sopra: i due mezzi spioventi di marmo, i monconi dei pilastri e il timpano di mattoni rimasto nudo
  const z = [F - 1, F - 0.1];
  for (const s of [-1, 1]) {
    const pts = [[s * 6.4, C], [s * X, C], [s * X, C + 0.7], [s * 6.4, C + 4.8]];
    slab(p, { outline: s > 0 ? pts : pts.reverse(), z, color: y => shade(MARBLE, 0.9 + 0.1 * Math.min(1, (y - C) / 4)), reveal: shade(MARBLE, 0.8) });
    box(p, [s * 5.5 - 0.9, s * 5.5 + 0.9], [C, C + 6], [F - 1.2, F], WHITE, { low: shade(MARBLE, 0.8), top: BRICK });
    if (fine) box(p, [s * 5.5 - 0.35, s * 5.5 + 0.35], [C, C + 5.6], [F, Z - 0.02], MARBLE);
  }
  const gable = [[-4.6, C], [4.6, C], [4.6, C + 2.6], [0, C + 4.6], [-4.6, C + 2.6]];
  slab(p, { outline: gable, z: [F - 1.4, F - 0.5], color: BRICK, reveal: shade(BRICK, 0.7) });
  pane(p, line([-4, F - 0.5], [4, F - 0.5]), 4, 1, C + 0.5, C + 2.5, DARK, 0.06);

  // il tetto del tempio, la parte di mattoni dietro e l'abside tonda
  roof(p, [-X + 0.3, X - 0.3], [B, F - 1.2], [C - 0.4, C + 1.2], { axis: "z", color: TILE, wall: BRICK });
  const bx = W - 2.4, bz = -Z + 6.5;
  box(p, [-bx, bx], [0, C - 1], [bz, B], BRICK, { low: low(BRICK), top: null });
  roof(p, [-bx, bx], [bz, B], [C - 1, C + 0.6], { axis: "z", color: TILE, wall: BRICK });
  drum(p, { z: bz, n: fine ? 20 : 8, r0: 6.5, y0: 0, y1: C - 1.5, color: BRICK, low: low(BRICK), top: null });
  drum(p, { z: bz, n: fine ? 20 : 8, r0: 6.5, r1: 0, y0: C - 1.5, y1: C + 0.2, color: shade(TILE, 0.9), top: null });
  if (fine) for (const s of [-1, 1]) for (const f of [line(...(s > 0 ? [[bx, B], [bx, bz]] : [[-bx, bz], [-bx, B]]))]) {
    for (let k = 0; k < 3; k++) light(p, f, (k + 0.5) * f.span / 3, 1.1, 5, 9, { color: DARK, frame: shade(BRICK, 1.15) });
  }

  // il campanile di mattoni sul fianco sinistro
  const cx = -8, cz = Z - 35.6, r = 3.8, brick = shade(BRICK, 0.92);
  box(p, [cx - r, cx + r], [0, 25], [cz - r, cz + r], brick, { low: low(BRICK), top: brick });
  box(p, [cx - r - 0.3, cx + r + 0.3], [24.3, 25], [cz - r - 0.3, cz + r + 0.3], WHITE);
  for (const f of faces([cx - r, cx + r], [cz - r, cz + r])) {
    for (const u of fine ? [-1.2, 1.2] : [0]) light(p, f, f.span / 2 + u, fine ? 0.85 : 1.8, 19.5, 22.3, { seg: fine ? 5 : 1, color: DARK });
  }
  drum(p, { x: cx, z: cz, n: 8, r0: 3.2, y0: 25, y1: 27.5, color: brick, top: null });
  const dome = fine ? [[3.4, 27.5], [3.1, 28.8], [2.2, 29.8], [0.9, 30.4]] : [[3.4, 27.5], [2.5, 29.5], [0.9, 30.4]];
  for (let k = 0; k + 1 < dome.length; k++) drum(p, { x: cx, z: cz, n: 8, r0: dome[k][0], r1: dome[k + 1][0], y0: dome[k][1], y1: dome[k + 1][1], color: "#8e4a38", top: null });
  drum(p, { x: cx, z: cz, n: 6, r0: 0.9, y0: 30.4, y1: 31.1, color: WHITE, top: null });
  drum(p, { x: cx, z: cz, n: 6, r0: 0.9, r1: 0, y0: 31.1, y1: m.altezza_m, color: "#8e4a38", top: null });
}, { turned: true });
