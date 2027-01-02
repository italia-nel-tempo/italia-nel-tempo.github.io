// castello-di-gradara: la rocca di mattoni a quadrilatero con le torri poligonali agli angoli e il mastio più alto, i
// beccatelli sotto le coperture, dentro il giro di mura merlate con le sue torrette quadrate.
import { arched } from "../parts-chiese.js";
import { box, drum, faces, line, pane, plate, roof, shade, work } from "../parts.js";
import { crenels } from "../parts-castelli.js";

const BRICK = "#b87a56", PALE = "#c9906a", TILE = "#96604a", DARK = "#33251c", GRASS = "#6f9048";

export default work("castello-di-gradara", {
  larghezza_m: 72, profondita_m: 64, altezza_m: 30, rocca_larghezza_m: 31, rocca_profondita_m: 25, torri_rocca: 4,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, w = m.rocca_larghezza_m / 2, d = m.rocca_profondita_m / 2, cz = -3;
  const low = c => shade(c, 0.74);

  p.land(() => {
    const pts = [[-W, D], [W, D], [W, -20], [22, -D], [-24, -D], [-W, -18]];
    plate(p, pts, 0, GRASS);
  });

  // la cinta merlata: muro spesso fra due punti, guardato da fuori
  const wall = (a, b, h) => {
    const f = line(a, b), n = Math.max(3, Math.round(f.span / (fine ? 3.4 : 11)));
    p.quad(f(0, 0), f(f.span, 0), f(f.span, h - 1.6), f(0, h - 1.6), [low(BRICK), low(BRICK), BRICK, BRICK]);
    p.quad(f(f.span, 0, -1.6), f(0, 0, -1.6), f(0, h - 1.6, -1.6), f(f.span, h - 1.6, -1.6), shade(BRICK, 0.84));
    p.quad(f(0, h - 1.6), f(f.span, h - 1.6), f(f.span, h - 1.6, -1.6), f(0, h - 1.6, -1.6), PALE);
    crenels("guelfi", p, f, { n, y: h - 1.6, h: 1.6, color: PALE, deep: 0.8, plain: !fine });
  };
  const ring = [[-W + 0.5, D - 0.5], [W - 0.5, D - 0.5], [W - 0.5, -20], [22, -D + 0.5], [-24, -D + 0.5], [-W + 0.5, -18]];
  ring.forEach((a, k) => wall(a, ring[(k + 1) % ring.length], 9.5));
  // torrette quadrate sulle mura; davanti la porta
  const square = (x, z, a, b, h) => {
    box(p, [x - a, x + a], [0, h - 1.8], [z - b, z + b], BRICK, { low: low(BRICK), top: PALE });
    for (const f of faces([x - a, x + a], [z - b, z + b])) {
      crenels("guelfi", p, f, { n: 2, y: h - 1.8, h: 1.8, color: PALE, deep: 0.8, plain: !fine });
      if (fine) arched(p, f, f.span / 2, 0.8, h - 5, h - 3.6, { seg: 4, color: DARK });
    }
  };
  for (const [x, z] of [[-W + 3, D - 3], [W - 3, D - 3], [W - 3, -18], [-W + 3, -18], [0, -D + 3]]) square(x, z, 3, 3, 13);
  square(-15, D - 3, 4.5, 3, 12.5);
  arched(p, line([-19.5, D], [-10.5, D]), 4.5, 2, 0, 4, { seg: fine ? 6 : 2, color: DARK, w: 0.05 });

  // la rocca: scarpa, muro, beccatelli, finestre sotto la copertura e tetto basso
  const Z0 = cz - d, Z1 = cz + d;
  faces([-w, w], [Z0, Z1]).forEach((f, side) => {
    const k = side % 2 ? 7 : 9;
    p.quad(f(-1.4, 0, 1.4), f(f.span + 1.4, 0, 1.4), f(f.span, 6.5), f(0, 6.5), [low(BRICK), low(BRICK), BRICK, BRICK]);
    p.quad(f(0, 6.5), f(f.span, 6.5), f(f.span, 12), f(0, 12), BRICK);
    p.quad(f(0, 12), f(f.span, 12), f(f.span + 1, 14.5, 1), f(-1, 14.5, 1), shade(BRICK, 0.86));
    p.quad(f(-1, 14.5, 1), f(f.span + 1, 14.5, 1), f(f.span + 1, 17.5, 1), f(-1, 17.5, 1), PALE);
    if (fine) for (let i = 0; i < k; i++) {
      const u = (i + 0.5) * f.span / k;
      arched(p, f, u, 0.9, 12.3, 13.4, { seg: 3, color: DARK, w: 0.6 });
      pane(p, f, u, 0.75, 15.3, 16.9, DARK, 1.06);
      if (i % 2 && i < k - 1) arched(p, f, u, 0.7, 8, 9.6, { seg: 3, color: DARK });
    }
    else pane(p, f, f.span / 2, f.span * 0.45, 15.4, 16.7, shade(DARK, 1.8), 1.05);
  });
  roof(p, [-w - 1.2, w + 1.2], [Z0 - 1.2, Z1 + 1.2], [17.5, 20], { hip: 8, color: TILE, wall: PALE });
  // l'avancorpo della porta col ponte levatoio
  box(p, [-3.5, 3.5], [0, 15], [Z1, Z1 + 2.4], BRICK, { low: low(BRICK), top: TILE });
  const door = line([-3.5, Z1 + 2.4], [3.5, Z1 + 2.4]);
  arched(p, door, 3.5, 1.7, 0.2, 3.6, { seg: fine ? 6 : 2, color: DARK });
  if (fine) for (const u of [2.2, 4.8]) pane(p, door, u, 0.25, 5.4, 11, DARK, 0.1);

  // le quattro torri a otto facce; dietro a sinistra il mastio
  for (const [x, z, r, eave, top] of [[-w, Z1, 4.6, 21.2, 22.6], [w, Z1, 4.6, 21.2, 22.6], [w, Z0, 4.6, 21.2, 22.6], [-w, Z0, 5.8, 28.4, m.altezza_m]]) {
    const n = 8, turn = Math.PI / 8, part = (r0, r1, y0, y1, color, cap = null) => drum(p, { x, z, n, turn, r0, r1, y0, y1, color, low: shade(color, 0.76), top: cap });
    part(r * 1.25, r, 0, 6.5, BRICK);
    part(r, r, 6.5, eave - 5.5, BRICK);
    part(r, r + 0.9, eave - 5.5, eave - 3, shade(BRICK, 0.86));
    part(r + 0.9, r + 0.9, eave - 3, eave, PALE);
    part(r + 0.9, 0, eave, top, TILE);
    for (let k = 0; k < n; k++) {
      const a = turn + k * 2 * turn, R = (r + 0.9) * Math.cos(turn) + 0.12, s = (r + 0.9) * Math.sin(turn) * 0.34;
      const at = (u, y) => [x + R * Math.sin(a) + u * Math.cos(a), y, z + R * Math.cos(a) - u * Math.sin(a)];
      if (fine || k % 2 === 0) p.quad(at(-s, eave - 2.3), at(s, eave - 2.3), at(s, eave - 0.6), at(-s, eave - 0.6), DARK);
    }
  }
}, { turned: true });
