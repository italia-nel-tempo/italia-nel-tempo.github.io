// basilica-di-san-gaudenzio: la cupola dell'Antonelli altissima, coi due ordini di colonne uno sull'altro, la guglia e la
// statua d'oro, e il campanile barocco accanto. Fronte verso +z. Le regole di WORKS (works.js).
import { ball, band, box, columns, cross, dome, drum, faces, line, pane, pointed, roof, shade, sides, wall, work } from "../parts.js";
import { arched, rake } from "../parts-chiese.js";

export default work("basilica-di-san-gaudenzio", {
  lunghezza_m: 84, larghezza_m: 54, altezza_m: 126, altezza_campanile_m: 92, diametro_cupola_m: 22, ordini_colonne: 2,
}, (p, fine, m) => {
  const BRICK = "#a8674c", CREAM = "#ded0b0", STONE = "#eee4cc", ROOF = "#a8644c", DARK = "#43362c", LEAD = "#858a80", GOLD = "#e8b83c";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, AX = -5.7, CZ = -17, q = fine ? 16 : 8;

  // --- la chiesa: navata, transetto, abside e facciata a colonne -------------------------------------------------
  const F = Z, H = 24;
  box(p, [AX - 12.5, AX + 12.5], [0, H], [-Z + 10, F - 1], BRICK, { low: shade(BRICK, 0.74), top: ROOF });
  roof(p, [AX - 12.5, AX + 12.5], [-Z + 10, F - 1], [H, H + 6], { axis: "z", color: ROOF, wall: BRICK });
  box(p, [-X, X], [0, H], [CZ - 14, CZ + 14], BRICK, { low: shade(BRICK, 0.74), top: ROOF });
  roof(p, [-X + 0.5, X - 0.5], [CZ - 10, CZ + 10], [H, H + 5], { axis: "x", color: ROOF, wall: BRICK });
  const n = fine ? 8 : 4, R = 10;
  for (let k = 0; k < n; k++) {
    const at = j => { const a = -Math.PI / 2 + Math.PI * j / n; return [AX + R * Math.sin(a), -Z + 10 - 10 * Math.cos(a)]; };
    const a = at(k), b = at(k + 1), f = line(b, a);
    wall(p, f, { y0: 0, y1: 19, color: BRICK });
    p.tri([a[0], 19, a[1]], [b[0], 19, b[1]], [AX, 25, -Z + 10], [shade(ROOF, 0.82), shade(ROOF, 0.82), ROOF]);
  }
  const front = line([AX - 13, F], [AX + 13, F]);
  box(p, [AX - 13, AX + 13], [0, 27], [F - 1, F], CREAM, { low: shade(CREAM, 0.78), top: STONE });
  band(p, front, { y0: 12.5, y1: 13.8, out: 0.7, color: STONE });
  band(p, front, { y0: 25.6, y1: 27, out: 0.8, color: STONE });
  for (const u of [1.2, 7.4, 18.6, 24.8]) {
    for (const [y0, y1] of [[0, 12.5], [13.8, 25.6]]) {
      if (fine) columns(p, front, { u0: u, n: 1, y0, y1, r: 0.8, w: 0.3, sides: 6, half: true, color: STONE });
      else pane(p, front, u, 0.8, y0, y1, STONE, 0.15);
    }
  }
  arched(p, front, 13, 2.4, 0, 6.5, { seg: fine ? 5 : 2, color: DARK, w: 0.2 });
  arched(p, front, 13, 2.2, 15, 21, { seg: fine ? 5 : 2, color: DARK, w: 0.2 });
  if (fine) for (const u of [4.3, 21.7]) for (const [y0, y1] of [[3, 7], [16, 20]]) arched(p, front, u, 1.2, y0, y1, { seg: fine ? 4 : 2, color: DARK, w: 0.2 });
  p.tri(front(4, 27), front(22, 27), front(13, 33), CREAM);
  p.quad(front(4, 27, -1), front(13, 33, -1), front(13, 33), front(4, 27), ROOF);
  p.quad(front(22, 27, -1), front(13, 33, -1), front(13, 33), front(22, 27), ROOF);
  rake(p, [AX - 9.6, 27], [AX, 33.4], 0.9, [F - 0.4, F], STONE, false);
  rake(p, [AX, 33.4], [AX + 9.6, 27], 0.9, [F - 0.4, F], STONE, false);

  // --- la cupola: tamburo di mattoni, due ordini di colonne, calotta, lanterna, guglia e statua ------------------
  box(p, [AX - 13.5, AX + 13.5], [H, 32], [CZ - 13.5, CZ + 13.5], BRICK, { top: ROOF });
  const ring = (r, y0, y1, color, top = color) => drum(p, { x: AX, z: CZ, n: q, r0: r, y0, y1, color, low: shade(color, 0.86), top: fine ? top : null });
  // un ordine: il nucleo in ombra finestrato, la corona di colonne staccate e la trabeazione
  const order = (r, core, y0, y1) => {
    ring(core, y0, y1, "#9c8a70", null);
    const count = fine ? 20 : 8;
    for (let k = 0; k < count; k++) {
      const a = k * 2 * Math.PI / count;
      drum(p, { x: AX + (r - 0.7) * Math.sin(a), z: CZ + (r - 0.7) * Math.cos(a), n: fine ? 5 : 3, r0: fine ? 0.62 : 1.05, y0, y1, turn: a, color: STONE, top: null });
    }
    ring(r, y1, y1 + 1.8, STONE);
  };
  ring(14.6, 30, 44, BRICK, STONE);
  if (fine) for (const f of sides(q, 14.6).filter((_, k) => k % 2 === 0)) {
    p.within(([a, b, c]) => [a + AX, b, c + CZ], () => arched(p, f, f.span / 2, 1.3, 35, 39.5, { color: DARK, w: 0.12 }));
  }
  ring(15.4, 43.5, 45, STONE);
  order(14.6, 11.4, 45, 56.5);
  ring(12.6, 58.3, 62.5, CREAM);
  if (m.ordini_colonne > 1) order(m.diametro_cupola_m / 2 + 2, 9.6, 62.5, 72);
  ring(11.4, 73.8, 79, CREAM, STONE);
  dome(p, { x: AX, z: CZ, y: 79, n: q, profile: pointed(m.diametro_cupola_m / 2, 3.6, 16, 0.15, fine ? 5 : 3), panel: LEAD, rib: fine ? CREAM : null, width: 0.6, out: 0.3, flat: true });
  ring(4.6, 95, 96.5, STONE);
  ring(2.9, 96.5, 103, CREAM);
  if (fine) ring(3.6, 103, 104, STONE);
  ring(2.1, 104, 109, CREAM);
  if (fine) ring(2.7, 109, 110, STONE);
  drum(p, { x: AX, z: CZ, n: 8, r0: 1.7, r1: 0.35, y0: 110, y1: 121, color: STONE });
  // la statua, accentuata
  drum(p, { x: AX, z: CZ, n: 6, r0: 1.1, r1: 0.5, y0: 120.5, y1: 124.4, color: GOLD });
  ball(p, [AX, 124.9, CZ], m.altezza_m - 124.9, GOLD, fine ? 6 : 4);

  // --- il campanile barocco, staccato a sinistra dell'abside ------------------------------------------------------
  const cx = -21, cz = -36.5, r = 4.6, T = m.altezza_campanile_m, xs = [cx - r, cx + r], zs = [cz - r, cz + r];
  box(p, xs, [0, 44], zs, BRICK, { low: shade(BRICK, 0.72), top: STONE });
  box(p, [cx - 3.9, cx + 3.9], [44, 68], [cz - 3.9, cz + 3.9], CREAM, { top: STONE });
  for (const y of [22, 33, 43.5, 55, 67.5]) {
    const s = y < 44 ? r + 0.4 : 4.4;
    if (fine || y === 43.5 || y === 67.5) box(p, [cx - s, cx + s], [y, y + 1.2], [cz - s, cz + s], STONE);
  }
  for (const f of faces([cx - 3.9, cx + 3.9], zs.map(z => z + (z < cz ? 0.7 : -0.7)))) arched(p, f, f.span / 2, 1.7, 58, 63.5, { seg: fine ? 5 : 2, color: DARK, w: 0.15 });
  if (fine) for (const f of faces(xs, zs)) for (const y of [27, 38]) pane(p, f, f.span / 2, 1, y - 2, y + 1.5, DARK, 0.1);
  drum(p, { x: cx, z: cz, n: 8, r0: 3.4, y0: 69, y1: 77, color: CREAM, top: STONE });
  drum(p, { x: cx, z: cz, n: 8, r0: 3.7, r1: 1.4, y0: 77, y1: 81, color: LEAD });
  drum(p, { x: cx, z: cz, n: 8, r0: 1.4, y0: 81, y1: 84, color: CREAM });
  drum(p, { x: cx, z: cz, n: 8, r0: 1.8, r1: 0.2, y0: 84, y1: 89, color: LEAD });
  cross(p, [cx, cz], 88, T, "#8a7a55", 1.1, 0.3);
}, { turned: true });
