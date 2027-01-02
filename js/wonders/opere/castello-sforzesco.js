// castello-sforzesco: il grande quadrato di mattoni merlati, la torre del Filarete a gradoni al centro del fronte, i due
// torrioni rotondi di pietra grigia agli angoli e i cortili dentro. Le regole di WORKS (works.js).
import { TILE, box, disc, drum, faces, line, pane, roof, shade, sides, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";
import { crenels } from "../parts-castelli.js";

export default work("castello-sforzesco", {
  larghezza_m: 206, lunghezza_m: 206, altezza_m: 70, altezza_mura_m: 20, altezza_torrioni_m: 31, torrioni: 2,
}, (p, fine, m) => {
  const BRICK = "#b0715a", BRICK2 = "#bd7f62", PIETRA = "#a2968a", STONE = "#ddd2bd", DARK = "#352a24", ROOF = TILE, PAVE = "#c3b496", GREEN = "#7c9655", LEAD = "#6f7475";
  const W = m.larghezza_m / 2, H = m.altezza_mura_m, R = 12, X = W - R, D = 13;

  // un'ala fra due angoli: muro di mattoni, tetto a una falda verso il cortile, merli a coda di rondine fuori
  const wing = (a, b, h, { merli = true, inward = 13 } = {}) => {
    const f = line(a, b), top = h - 2.4;
    wall(p, f, { y0: 0, y1: top, color: BRICK, low: shade(BRICK, 0.72) });
    wall(p, f, { y0: 0, y1: top - 2, w: -inward, color: BRICK2, low: shade(BRICK2, 0.76) });
    p.quad(f(0, top - 0.4, 0), f(f.span, top - 0.4, 0), f(f.span, top - 2, -inward), f(0, top - 2, -inward), ROOF);
    if (!merli) return;
    if (fine) {
      wall(p, f, { y0: top - 3.6, y1: top, w: 0.7, color: BRICK2, low: shade(BRICK, 0.6) });
      const n = Math.round(f.span / 6);
      for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, 1.4, top - 3.6, top - 2.4, { seg: 2, color: DARK, w: 0.8 });
      for (let k = 0; k < n; k += 2) pane(p, f, (k + 0.5) * f.span / n, 0.8, 7, 10, DARK, 0.1);
    }
    crenels("ghibellini", p, f, { n: fine ? Math.round(f.span / 5) : 5, y: top, h: h - top + 0.4, w: 0.7, color: BRICK2, plain: true });
  };
  // il quadrato: fronte (verso +z), destra, retro, sinistra
  wing([-X, X], [X, X], H);
  wing([X, X], [X, -X], H);
  wing([X, -X], [-X, -X], H - 1, { inward: 16 });
  wing([-X, -X], [-X, X], H);

  // --- i cortili: la piazza d'armi davanti, la Rocchetta e la corte ducale dietro --------------------------------------
  const C = -22;
  p.quad([-X + D, 0.2, X - D], [X - D, 0.2, X - D], [X - D, 0.2, C + 7], [-X + D, 0.2, C + 7], PAVE);
  p.quad([-X + D, 0.25, C - 7], [X - D, 0.25, C - 7], [X - D, 0.25, -X + 15], [-X + D, 0.25, -X + 15], PAVE);
  if (fine) for (const s of [-1, 1]) p.quad([s * 14, 0.4, 55], [s * 55, 0.4, 55], [s * 55, 0.4, 5], [s * 14, 0.4, 5], GREEN);
  const block = (xs, zs, h) => {
    box(p, xs, [0, h], zs, BRICK2, { low: shade(BRICK, 0.76), top: null });
    const along = xs[1] - xs[0] > zs[1] - zs[0] ? "x" : "z";
    roof(p, xs, zs, [h, h + 4], { axis: along, color: ROOF, wall: BRICK2, hip: fine ? 3 : 0 });
  };
  block([-X + 2, X - 2], [C - 7, C + 7], 16);
  block([-34, -22], [-X + 6, C - 7], 16);
  block([8, 20], [-X + 40, C - 7], 13);
  // la torre di Bona di Savoia sopra l'ala di mezzo
  box(p, [-22, -12], [0, 31], [C - 5, C + 5], BRICK2, { low: shade(BRICK, 0.74), top: ROOF });
  box(p, [-23, -11], [31, 35], [C - 6, C + 6], BRICK, { top: ROOF });

  // --- i torrioni rotondi di serizzo ----------------------------------------------------------------------------------
  const T = m.altezza_torrioni_m, n = fine ? 16 : 8;
  [-1, 1].slice(0, m.torrioni).forEach(s => {
    const x = s * (W - R), z = W - R;
    drum(p, { x, z, n, r0: R, r1: R * 0.92, y0: 0, y1: T - 9, color: PIETRA, low: shade(PIETRA, 0.72), top: null });
    drum(p, { x, z, n, r0: R * 0.92, r1: R, y0: T - 9, y1: T - 7, color: shade(PIETRA, 0.8), top: null });
    drum(p, { x, z, n, r0: R, y0: T - 7, y1: T - 3.5, color: BRICK2, low: BRICK, top: null });
    drum(p, { x, z, n, r0: R * 0.98, r1: 0, y0: T - 3.5, y1: T, color: ROOF, low: shade(ROOF, 0.8) });
    for (const f of sides(n, R * 0.99)) {
      const at = (u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + x, b, c + z]; };
      const g = Object.assign(at, { span: f.span });
      pane(p, g, f.span / 2, f.span * 0.2, T - 6.3, T - 4.2, DARK, 0.1);
      if (fine) for (const y of [7, 13, 19]) pane(p, g, f.span / 2, f.span / 2, y, y + 0.5, shade(PIETRA, 1.2), 0.2);
    }
  });
  // le due torri quadrate sul retro
  for (const s of [-1, 1]) {
    const x = s * (W - R), z = -W + R, xs = [x - R, x + R], zs = [z - R, z + R];
    box(p, xs, [0, 22], zs, BRICK, { low: shade(BRICK, 0.72), top: null });
    roof(p, xs, zs, [22, 27], { color: ROOF, wall: BRICK, hip: 10 });
    if (fine) for (const f of faces(xs, zs)) for (const u of [0.25, 0.5, 0.75]) pane(p, f, f.span * u, 1.2, 15, 18.5, DARK);
  }

  // --- la torre del Filarete ------------------------------------------------------------------------------------------
  const Z = X - 2.5, H70 = m.altezza_m;
  const stage = (half, y0, y1, color, crown) => {
    const xs = [-half, half], zs = [Z - half, Z + half];
    box(p, xs, [y0, y1], zs, color, { low: shade(color, 0.8), top: ROOF });
    if (!crown) return;
    box(p, [-half - 1.3, half + 1.3], [y1 - 3, y1], [Z - half - 1.3, Z + half + 1.3], BRICK2, { low: shade(BRICK, 0.62), top: ROOF });
    for (const f of faces([-half - 1.3, half + 1.3], [Z - half - 1.3, Z + half + 1.3])) {
      crenels("ghibellini", p, f, { n: fine ? 6 : 3, y: y1, h: 2, color: BRICK2, plain: true });
      if (fine) for (let k = 0; k < 5; k++) arched(p, f, (k + 0.5) * f.span / 5, f.span / 16, y1 - 3, y1 - 2.2, { seg: 2, color: DARK });
    }
  };
  stage(10, 0, 33, BRICK, true);
  stage(6.6, 33, 47, BRICK2, true);
  stage(4.6, 47, 55, BRICK, false);
  const front = line([-10, Z + 10], [10, Z + 10]);
  arched(p, front, 10, 4.6, 0, 8, { seg: fine ? 8 : 3, color: STONE, w: 0.14 });
  arched(p, front, 10, 3.2, 0, 7.4, { seg: fine ? 8 : 3, color: DARK, w: 0.26 });
  pane(p, front, 10, 5.5, 13.5, 17, STONE, 0.2);
  const clock = line([-6.6, Z + 6.6], [6.6, Z + 6.6]);
  disc(p, clock, 6.6, 39, 3, STONE, 0.2, fine ? 12 : 6);
  disc(p, clock, 6.6, 39, 2.1, "#3f5a80", 0.32, fine ? 12 : 6);
  for (const f of faces([-4.6, 4.6], [Z - 4.6, Z + 4.6])) arched(p, f, f.span / 2, 1.8, 48.5, 52, { seg: fine ? 5 : 2, color: DARK });
  drum(p, { z: Z, n: 8, r0: 4.2, y0: 55, y1: 62, color: BRICK2, top: ROOF });
  if (fine) for (const f of sides(8, 4.2)) pane(p, Object.assign((u, y, w) => { const [a, b, c] = f(u, y, w); return [a, b, c + Z]; }, { span: f.span }), f.span / 2, 0.8, 56.5, 60, DARK);
  drum(p, { z: Z, n: 8, r0: 4.7, r1: 3.2, y0: 62, y1: 65, color: LEAD, top: LEAD });
  drum(p, { z: Z, n: 8, r0: 3.2, r1: 0.5, y0: 65, y1: 68, color: LEAD });
  drum(p, { z: Z, n: 4, r0: 0.6, r1: 0, y0: 67.5, y1: H70, color: "#8a7440" });
}, { turned: true });
