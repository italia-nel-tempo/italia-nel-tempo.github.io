// Villa Adriana, il Canopo: la lunga vasca verde col colonnato ad archi sul capo tondo, le cariatidi in fila sul bordo e in
// fondo la semicupola del Serapeo.
import { arc, ball, box, column, drum, line, pane, plate, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const SAND = "#bba681", WATER = "#5d8466", STONE = "#d9d3c3", WHITE = "#eeeae0", BRICK = "#a97a58", TUFF = "#bda88a", INNER = "#d2bd9a", DARK = "#3a2c20";

export default work("villa-adriana", {
  larghezza_m: 55, profondita_m: 176, altezza_m: 15, vasca_lunghezza_m: 122, vasca_larghezza_m: 19, statue: 6,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m;
  const R = m.vasca_larghezza_m / 2, HEAD = Z - 5, TAIL = HEAD - m.vasca_lunghezza_m, C = HEAD - R, ZC = -56;

  // il terreno e la vasca, col capo nord tondo
  const basin = (r, z0, n) => [[-r, z0], ...Array.from({ length: n + 1 }, (_, k) => {
    const a = Math.PI * (k / n - 0.5);
    return [r * Math.sin(a), C + r * Math.cos(a)];
  }), [r, z0]];
  const ground = basin(Z - C, ZC - 10, fine ? 14 : 8);
  ground.forEach((a, k) => {
    const b = ground[(k + 1) % ground.length];
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.5, b[1]], [a[0], 0.5, a[1]], shade(SAND, 0.75));
  });
  plate(p, [...ground].reverse(), 0.5, SAND);
  plate(p, [...basin(R + 0.8, TAIL - 0.8, fine ? 14 : 8)].reverse(), 0.6, STONE);
  plate(p, [...basin(R, TAIL, fine ? 14 : 8)].reverse(), 0.7, WATER);

  // il colonnato sul capo: colonne sul semicerchio, unite a turno da un architrave e da un arco
  const CR = R + 2.2, COL = 7;
  const spot = deg => [CR * Math.sin(deg * Math.PI / 180), C + CR * Math.cos(deg * Math.PI / 180)];
  const posts = [-80, -62, -34, -16, 16, 34, 62, 80].map(spot);
  posts.forEach(([x, z]) => column(p, x, z, { y0: 0.5, y1: COL, r0: 0.8, r1: 0.68, n: fine ? 6 : 3, cap: fine ? [1, 0.45, 0.35] : null, color: STONE }));
  for (let i = 0; i + 1 < posts.length; i++) {
    const a = posts[i], b = posts[i + 1];
    for (const f of [line(a, b), line(b, a)]) {
      const S = f.span;
      if (i % 2 === 0) p.quad(f(0, COL, 0.45), f(S, COL, 0.45), f(S, COL + 0.8, 0.45), f(0, COL + 0.8, 0.45), STONE);
      else {
        const seg = fine ? 8 : 4, out = arc(0, S, COL, S / 2, seg), inn = arc(0.8, S - 0.8, COL, S / 2 - 0.8, seg);
        for (let k = 0; k < seg; k++) p.quad(f(...inn[k], 0.45), f(...inn[k + 1], 0.45), f(...out[k + 1], 0.45), f(...out[k], 0.45), STONE);
      }
    }
  }

  // le statue sul bordo ovest: sileni ai due capi, cariatidi col capitello in mezzo
  const n = m.statue, sx = R + 2.8;
  for (let i = 0; i < n; i++) {
    const z = 8 + i * 8, cary = i > 0 && i < n - 1;
    box(p, [sx - 1.3, sx + 1.3], [0.5, 2.6], [z - 1.3, z + 1.3], shade(STONE, 0.9), { top: STONE });
    drum(p, { x: sx, z, n: fine ? 6 : 3, r0: 1.25, r1: 0.8, y0: 2.6, y1: 6.6, color: WHITE });
    if (fine) ball(p, [sx, 7.2, z], 0.72, WHITE, 5);
    if (cary) box(p, [sx - 1, sx + 1], [7.7, 8.3], [z - 1, z + 1], WHITE, { top: WHITE });
  }
  // due statue sotto il colonnato, i fusti mozzi sul bordo est e la colonna alta a ovest
  for (const d of [-25, 25]) {
    const [x, z] = [(CR - 1.4) * Math.sin(d * Math.PI / 180), C + (CR - 1.4) * Math.cos(d * Math.PI / 180)];
    drum(p, { x, z, n: fine ? 5 : 3, r0: 0.95, r1: 0.5, y0: 0.6, y1: 5, color: WHITE });
  }
  [-30, -22, -14, -6].forEach((z, i) => column(p, -sx, z, { y0: 0.5, y1: [4.6, 3.4, 5, 4][i], r0: 0.8, n: fine ? 6 : 3, color: shade(STONE, 0.92) }));
  column(p, sx - 0.6, 64, { y0: 0.5, y1: 8.5, r0: 0.75, r1: 0.6, n: fine ? 6 : 3, cap: fine ? [0.95, 0.5, 0.35] : null, color: STONE });

  // il Serapeo: l'abside coperta da mezza cupola, aperta verso la vasca
  const RO = 11, RI = 9, WH = 8, na = fine ? 10 : 5, ne = fine ? 4 : 2;
  const at = (k, j, r, v) => {
    const a = Math.PI * (0.5 + k / na), e = Math.PI / 2 * j / ne;
    return [r * Math.cos(e) * Math.sin(a), WH + v * Math.sin(e), ZC + r * Math.cos(e) * Math.cos(a)];
  };
  const foot = q => [q[0], 0.5, q[2]];
  for (let k = 0; k < na; k++) {
    p.quad(foot(at(k, 0, RO, H - WH)), foot(at(k + 1, 0, RO, H - WH)), at(k + 1, 0, RO, H - WH), at(k, 0, RO, H - WH), shade(BRICK, k % 2 ? 0.95 : 1.05));
    p.quad(foot(at(k + 1, 0, RI, H - WH - 1)), foot(at(k, 0, RI, H - WH - 1)), at(k, 0, RI, H - WH - 1), at(k + 1, 0, RI, H - WH - 1), INNER);
    for (let j = 0; j < ne; j++) {
      p.quad(at(k, j, RO, H - WH), at(k + 1, j, RO, H - WH), at(k + 1, j + 1, RO, H - WH), at(k, j + 1, RO, H - WH), shade(TUFF, k % 2 ? 0.92 : 1));
      p.quad(at(k + 1, j, RI, H - WH - 1), at(k, j, RI, H - WH - 1), at(k, j + 1, RI, H - WH - 1), at(k + 1, j + 1, RI, H - WH - 1), shade(INNER, k % 2 ? 0.86 : 0.93));
    }
  }
  // il taglio della cupola e i due piedritti, di fronte
  const lip = (e, r, v) => [r * Math.cos(e), WH + v * Math.sin(e), ZC];
  const nl = fine ? 12 : 6;
  for (let k = 0; k < nl; k++) {
    const a = Math.PI * k / nl, b = Math.PI * (k + 1) / nl;
    p.quad(lip(a, RI, H - WH - 1), lip(a, RO, H - WH), lip(b, RO, H - WH), lip(b, RI, H - WH - 1), BRICK);
  }
  for (const [a, b] of [[-RO, -RI], [RI, RO]]) p.quad([a, 0.5, ZC], [b, 0.5, ZC], [b, WH, ZC], [a, WH, ZC], BRICK);
  // il fornice di fondo con le nicchie, e le quattro colonne davanti
  const back = line([-3, ZC - RI + 0.9], [3, ZC - RI + 0.9]);
  arched(p, back, 3, 2, 0.6, 5.4, { seg: fine ? 5 : 2, color: DARK });
  if (fine) for (const s of [-1, 1]) for (const [x0, x1] of [[3.6, 5.6], [6.1, 7.5]]) {
    const z = x => ZC - Math.sqrt(RI * RI - x * x) + 0.5;
    const f = s > 0 ? line([x0, z(x0)], [x1, z(x1)]) : line([-x1, z(x1)], [-x0, z(x0)]);
    arched(p, f, f.span / 2, 0.55, 2, 3.8, { color: DARK });
  }
  for (const x of [-7.4, -2.7, 2.7, 7.4]) column(p, x, ZC + 3.4, { y0: 0.5, y1: 9.5, r0: 0.75, r1: 0.62, n: fine ? 7 : 3, cap: fine ? [0.95, 0.5, 0.4] : null, color: STONE });

  // le ali con le arcate, le murature dietro e il lungo condotto di fondo
  for (const s of [-1, 1]) {
    const span = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    box(p, span(RO, X - 8), [0.5, 8.4], [ZC - 7, ZC - 2], BRICK, { top: TUFF });
    box(p, span(X - 8, X), [0.5, 6.2], [ZC - 7, ZC - 2], shade(BRICK, 0.94), { top: TUFF });
    const [a, b] = span(RO, X);
    const f = line([a, ZC - 2], [b, ZC - 2]), bays = 3;
    for (let i = 0; i < bays; i++) arched(p, f, (i + 0.5) * f.span / bays, 1.9, 0.6, 3.2, { seg: fine ? 5 : 2, color: DARK });
    box(p, span(5, 16), [0.5, s < 0 ? 12.5 : 10], [ZC - 14, ZC - 9], shade(BRICK, 0.88), { top: TUFF });
  }
  box(p, [-5, 5], [0.5, 7.5], [-Z, ZC - RO + 1], TUFF, { low: shade(BRICK, 0.8), top: shade(TUFF, 0.85) });
  if (fine) for (const s of [-1, 1]) {
    const f = s > 0 ? line([5, ZC - RO], [5, -Z]) : line([-5, -Z], [-5, ZC - RO]);
    for (let i = 0; i < 4; i++) pane(p, f, (i + 0.5) * f.span / 4, 1, 1.5, 4.5, DARK);
  }
}, { turned: true });
