// castello-scaligero-sirmione: la rocca sull'acqua coi merli a coda di rondine, il mastio alto e la darsena chiusa dalle mura,
// col ponte d'ingresso. Fronte verso +z (la darsena a destra). Le regole di WORKS (works.js).
import { WATER, box, faces, line, merlons, pane, plate, roof, wall, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("castello-scaligero-sirmione", {
  lunghezza_m: 78, larghezza_m: 118, altezza_m: 47, altezza_torri_m: 31, altezza_mura_m: 14, torri_maggiori: 3,
}, (p, fine, m) => {
  const STONE = "#c7b294", PALE = "#d5c3a5", OLD = "#b7a488", ROOF = "#a8664c", DARK = "#3f342a", DECK = "#a9977b";
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, H = m.altezza_mura_m;
  // dalle coordinate del contorno (est, sud) al modello
  const at = (x, z) => [x - 38, z - 12];

  p.land(() => plate(p, [[-X, Z], [X, Z], [X, -Z], [-X, -Z]], 0.15, WATER));

  // cortina: due facce, il camminamento e i merli ghibellini verso fuori e verso dentro
  const curtain = (a, b, h = H, color = STONE, t = 2.4, step = 3.4, kind = true) => {
    const f = line(a, b), n = Math.max(2, Math.round(f.span / (fine ? step : step * 2.6)));
    wall(p, f, { y0: 0, y1: h, color, low: shade(color, 0.72) });
    wall(p, f, { y0: 0, y1: h, w: -t, color: shade(color, 0.9) });
    p.quad(f(0, h), f(f.span, h), f(f.span, h, -t), f(0, h, -t), DECK);
    if (kind) swallow(f, n, h, color);
  };
  // merli a coda di rondine: il dente con l'intaglio in cima
  const swallow = (f, n, y, color) => {
    const d = f.span / n, w = d * 0.33, h = fine ? 2.4 : 2.6;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * d;
      if (!fine) { p.quad(f(u - w, y, 0.05), f(u + w, y, 0.05), f(u + w, y + h, 0.05), f(u - w, y + h, 0.05), color); continue; }
      p.quad(f(u - w, y, 0.05), f(u + w, y, 0.05), f(u + w, y + h * 0.6, 0.05), f(u - w, y + h * 0.6, 0.05), color);
      for (const s of [-1, 1]) p.tri(f(u + s * w, y + h * 0.6, 0.05), f(u, y + h * 0.6, 0.05), f(u + s * w, y + h, 0.05), color);
    }
  };
  // torre: fusto, sporto in cima sui beccatelli e corona di merli
  const tower = (x, z, r, h, color = PALE) => {
    const xs = [x - r, x + r], zs = [z - r, z + r], top = h - 2.4;
    box(p, xs, [0, top - 3], zs, color, { low: shade(color, 0.7), top: null });
    const o = 0.7, wide = [x - r - o, x + r + o], deep = [z - r - o, z + r + o];
    box(p, wide, [top - 3, top], deep, color, { low: shade(color, 0.62), top: DECK });
    for (const f of faces(wide, deep)) {
      swallow(f, fine ? 3 : 2, top, color);
      if (fine) for (let k = 0; k < 5; k++) pane(p, f, (k + 0.5) * f.span / 5, f.span / 14, top - 3, top - 2.1, DARK, 0.08);
    }
    if (fine) for (const f of faces(xs, zs)) arched(p, f, f.span / 2, 0.6, top - 10, top - 8.2, { seg: 3, color: DARK });
  };

  // --- la rocca: il recinto attorno al cortile, le tre torri maggiori e il mastio ------------------------------------
  const yard = [at(0, -8), at(9, -23), at(36, -20), at(36, 16), at(21, 17), at(-6, 7)];
  for (let i = 0; i < yard.length; i++) curtain(yard[(i + 1) % yard.length], yard[i], H + 2, STONE, 2.6, 4);
  p.quad(...[yard[0], yard[1], yard[2], yard[3]].map(([x, z]) => [x, 1.4, z]), DECK);
  const corners = [at(6, -20), at(33, -21), at(-2, 7)];
  for (const [x, z] of corners.slice(0, m.torri_maggiori)) tower(x, z, 4.4, m.altezza_torri_m);
  {
    // il mastio, il più alto
    const [x, z] = at(25.5, -3), r = 5.4, top = m.altezza_m - 2.4, xs = [x - r, x + r], zs = [z - r, z + r];
    box(p, xs, [0, top - 4], zs, PALE, { low: shade(PALE, 0.7), top: null });
    const wide = [x - r - 0.9, x + r + 0.9], deep = [z - r - 0.9, z + r + 0.9];
    box(p, wide, [top - 4, top], deep, PALE, { low: shade(PALE, 0.62), top: DECK });
    for (const f of faces(wide, deep)) {
      swallow(f, fine ? 4 : 2, top, PALE);
      if (fine) for (let k = 0; k < 6; k++) pane(p, f, (k + 0.5) * f.span / 6, f.span / 16, top - 4, top - 2.8, DARK, 0.08);
    }
    if (fine) for (const f of faces(xs, zs)) for (const y of [24, 34]) arched(p, f, f.span / 2, 0.8, y, y + 2, { seg: 3, color: DARK });
  }

  // --- la darsena: le mura nell'acqua e le torrette agli angoli ------------------------------------------------------
  const ne = at(87, -7), se = at(87, 44), sw = at(36, 27);
  curtain(at(36, -15), ne, 9, OLD);
  curtain(ne, se, 9, OLD);
  curtain(se, sw, 9, OLD);
  curtain(sw, at(28, 17), 9, OLD);
  for (const [x, z] of [ne, se]) {
    box(p, [x - 4, x + 4], [0, 13], [z - 4, z + 4], OLD, { low: shade(OLD, 0.72), top: null });
    roof(p, [x - 4.6, x + 4.6], [z - 4.6, z + 4.6], [13, 16], { axis: "x", hip: 4.5, color: ROOF, wall: OLD });
  }
  tower(...at(37, 27), 3, 17, OLD);

  // --- l'ingresso col ponte, dalla parte del borgo -------------------------------------------------------------------
  const gate = line(at(-1, 22), at(13, 22));
  curtain(at(-1, 22), at(13, 22), 11, STONE, 2.4, 3.4);
  curtain(at(13, 22), at(13, 17), 11, STONE, 2, 3);
  curtain(at(-1, 10), at(-1, 22), 11, STONE, 2, 3);
  arched(p, gate, gate.span / 2, 2.6, 0, 5, { seg: fine ? 6 : 2, color: DARK, w: 0.15 });
  const [bx, bz] = at(6, 22);
  box(p, [bx - 2, bx + 2], [0, 2], [bz, Z - 1], DECK, { low: shade(DECK, 0.6) });
  box(p, [-X + 1, at(-1, 0)[0]], [0, 2], [at(0, 12)[1], at(0, 16)[1]], DECK, { low: shade(DECK, 0.6) });
}, { turned: true });
