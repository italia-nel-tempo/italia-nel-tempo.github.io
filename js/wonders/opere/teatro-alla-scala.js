// La Scala: facciata a tre corpi col portico per le carrozze coperto a terrazza, le colonne a coppie e il timpano; dietro,
// il tetto della sala, la torre scenica chiara e, sopra il Casino Ricordi, la torre ellittica.
import { moved, arc, arcade, band, box, columns, drum, line, pane, pediment, plate, prism, ring, roof, shade, slab, wall, work } from "../parts.js";

const GRANITE = "#bc9a76", STONE = "#e3d5b8", PLASTER = "#f1ecdf", TILES = "#a66350", DARK = "#4a4036", DOOR = "#3d473f", BOTTA = "#e6e3da", LINE = "#a9a69d";

export default work("teatro-alla-scala", {
  larghezza_m: 77, lunghezza_m: 104, facciata_m: 38.5, altezza_facciata_m: 21.5, altezza_m: 38, altezza_ellittica_m: 34,
  corpi_facciata: 3, arcate_portico: 3,
}, (p, fine, m) => p.within(moved(-7.1, 0, -1.6), () => {
  const W = m.larghezza_m / 2, L = m.lunghezza_m / 2, F = m.facciata_m / 2, cx = W - F, HF = m.altezza_facciata_m;
  const left = cx - F, Z = L - 5, sala = cx - 16.7;       // Z = filo del corpo centrale della facciata
  const TALL = 1.2;                                       // la facciata è più alta del vero, per leggerla nell'insieme
  const seg = fine ? 8 : 3, seen = fine ? [-9.5, -4.7, 0, 4.7, 9.5] : [-9.5, 0, 9.5];
  const block = (x0, x1, z0, z1, y1, color, top = shade(color, 0.9)) => box(p, [x0, x1], [0, y1], [z0, z1], color, { low: shade(color, 0.76), top });
  const rails = (x0, x1, z, y, h) => {
    const f = line([x0, z], [x1, z]);
    wall(p, f, { y0: y, y1: y + h, color: STONE, low: STONE });
    if (fine) for (let u = 0.5; u < f.span - 0.3; u += 0.55) pane(p, f, u, 0.12, y + 0.25, y + h - 0.25, "#8d816c", 0.05);
    p.quad(f(0, y + h), f(f.span, y + h), f(f.span, y + h, -0.4), f(0, y + h, -0.4), PLASTER);
  };
  const urn = (x, y, z) => {
    drum(p, { x, z, n: 5, r0: 0.2, r1: 0.45, y0: y, y1: y + 0.8, color: STONE, top: null });
    drum(p, { x, z, n: 5, r0: 0.45, r1: 0, y0: y + 0.8, y1: y + 1.5, color: STONE });
  };

  // --- sala: il corpo dietro la facciata col tetto a falde
  block(sala, cx + 16.7, 0, Z - 1, 17.5, STONE);
  roof(p, [sala, cx + 16.7], [0, Z - 2], [17.5, 22.5], { axis: "z", hip: 6, color: TILES, wall: STONE });
  p.within(([x, y, z]) => [x, y * TALL, z], () => {
  // corpo centrale e attico della facciata
  block(cx - 12.8, cx + 12.8, Z - 8, Z, 18.3, STONE);
  // i due corpi laterali bassi a terrazza
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? left : cx + 12.8, x1 = s < 0 ? cx - 12.8 : cx + F;
    block(x0, x1, Z - 9, Z + 1.8, 6.8, GRANITE, shade(STONE, 0.9));
    rails(x0, x1, Z + 1.8, 6.8, 1.1);
    const f = line([x0, Z + 1.8], [x1, Z + 1.8]), u = f.span / 2;
    pane(p, f, u, 1.5, 0, 5.2, PLASTER, 0.08);
    pane(p, f, u, 0.8, 0, 3.6, DOOR, 0.14);
    if (fine) pane(p, f, u, 0.8, 4, 5, DARK, 0.14);
    // ali alte: balaustra, vasi e finestra col timpano
    rails(cx + s * 14.75 - 1.95, cx + s * 14.75 + 1.95, Z - 1, 17.5, 0.9);
    if (fine) for (const x of [13.8, 16]) urn(cx + s * x, 18.4, Z - 1.3);
    const g = line([cx + s * 14.75 - 1.95, Z - 1], [cx + s * 14.75 + 1.95, Z - 1]);
    pane(p, g, 1.95, 0.7, 8.6, 11.6, DARK, 0.1);
    if (fine) {
      p.tri(g(0.8, 12, 0.16), g(3.1, 12, 0.16), g(1.95, 13, 0.16), STONE);
      columns(p, g, { u0: 0.35, u1: 3.55, n: 1, last: true, y0: 7.9, y1: 15.2, r: 0.35, w: 0.1, sides: 6, half: true, color: "#cfb58c" });
    }
  }
  const front = line([cx - 12.8, Z], [cx + 12.8, Z]), mid = 12.8;
  // cornicioni
  for (const [y, out] of [[15.2, 0.8], [18, 0.5]]) {
    box(p, [cx - 13.2, cx + 13.2], [y, y + 0.7], [Z - 0.6, Z + out], PLASTER, { low: shade(STONE, 0.66) });
    if (fine) box(p, [cx - 17, cx + 17], [y - 0.25, y + 0.3], [Z - 1.8, Z - 0.6], PLASTER, { low: shade(STONE, 0.7) });
  }
  // intonaco chiaro del piano nobile, colonne a coppie e finestre coi timpani
  pane(p, front, mid, 12.6, 9.8, 15.2, PLASTER, 0.04);
  for (const x of [-11.9, -6.9, -2.25, 2.35, 7, 12]) for (const d of [-0.6, 0.6]) {
    if (fine) columns(p, front, { u0: mid + x + d, n: 1, y0: 9.4, y1: 15.2, r: 0.45, w: 0.4, sides: 7, color: "#cfb58c" });
    else if (d > 0) pane(p, front, mid + x, 1, 9.4, 15.2, shade(STONE, 0.9), 0.12);
  }
  for (const x of seen) {
    pane(p, front, mid + x, 0.75, 9.8, 12.4, DARK, 0.12);
    pane(p, front, mid + x, 0.65, 16.1, 17.9, DARK, 0.1);
    if (!fine) continue;
    pane(p, front, mid + x, 1.05, 12.45, 12.8, STONE, 0.18);
    p.tri(front(mid + x - 1.3, 12.8, 0.2), front(mid + x + 1.3, 12.8, 0.2), front(mid + x, 13.9, 0.2), shade(STONE, 0.92));
  }
  // timpano col carro del Sole, balaustre dell'attico e vasi
  const ped = line([cx - 7.8, Z + 0.3], [cx + 7.8, Z + 0.3]);
  pediment(p, ped, 0, ped.span, 18.7, HF - 18.7, { color: STONE, edge: 0.45, out: 0.4, back: 2, field: shade(STONE, 0.7) });
  if (fine) for (const [u, h] of [[4.6, 0.6], [6, 0.9], [7.2, 1.5], [8.4, 1.1], [9.6, 0.8], [11, 0.5]]) pane(p, ped, u, 0.55, 18.9, 18.9 + h, PLASTER, 0.1);
  for (const s of [-1, 1]) {
    rails(cx + s * 10.3 - 2.5, cx + s * 10.3 + 2.5, Z, 18.7, 0.9);
    if (fine) for (const x of [8.2, 9.3, 11.4, 12.4]) urn(cx + s * x, 19.5, Z - 0.3);
  }

  // --- portico per le carrozze: tre arcate di fronte, una per fianco, terrazza sopra
  const P = 11.2, zp = L - 0.5, half = 1.95, spring = 4.6;
  const outline = [[cx - P, 0]];
  for (const x of [-6.6, 0, 6.6]) outline.push([cx + x - half, 0], ...arc(cx + x - half, cx + x + half, spring, half, seg), [cx + x + half, 0]);
  outline.push([cx + P, 0], [cx + P, 7.3], [cx - P, 7.3]);
  slab(p, { outline, z: [zp - 1, zp], color: y => shade(GRANITE, 0.82 + 0.18 * Math.min(1, y / 4)), reveal: shade(GRANITE, 0.62), cut: (a, b) => a[1] > 0 || b[1] > 0 });
  if (fine) for (let y = 0.6; y < 4.6; y += 0.65) for (const [a, b] of [[-P, -8.55], [-4.65, -1.95], [1.95, 4.65], [8.55, P]]) {
    pane(p, line([cx + a, zp], [cx + b, zp]), (b - a) / 2, (b - a) / 2, y, y + 0.08, shade(GRANITE, 0.68), 0.03);
  }
  // fianchi del portico: un'arcata per lato
  for (const s of [-1, 1]) {
    const x = cx + s * P, f = s > 0 ? line([x, zp - 1], [x, Z]) : line([x, Z], [x, zp - 1]);
    arcade(p, f, { n: 1, y0: 0, y1: 7.3, open: 0.72, spring: 3.8, rise: f.span * 0.36, seg: seg, depth: 0.8, color: GRANITE, dark: shade(GRANITE, 0.5) });
  }
  box(p, [cx - P - 0.3, cx + P + 0.3], [7.3, 8.2], [Z, zp + 0.3], STONE, { low: shade(GRANITE, 0.6) });
  rails(cx - P, cx + P, zp, 8.2, 1.2);
  if (fine) for (const s of [-1, 1]) {
    const x = cx + s * P;
    wall(p, s > 0 ? line([x, zp], [x, Z]) : line([x, Z], [x, zp]), { y0: 8.2, y1: 9.4, color: STONE, low: STONE });
  }
  pane(p, front, mid, 11, 0, 7.3, shade(GRANITE, 0.7), 0.04);
  for (const x of [-6.6, 0, 6.6]) pane(p, front, mid + x, 1.1, 0, 3.8, DOOR, 0.1);

  });

  // --- fianchi della sala
  if (fine) for (const f of [line([cx + 16.7, Z - 9], [cx + 16.7, 0]), line([sala, 0], [sala, Z - 9])]) {
    for (let u = 3; u < f.span - 2; u += 4.4) for (const [y0, y1] of [[1.5, 4.5], [8.5, 11.5], [13, 15]]) pane(p, f, u, 0.8, y0, y1, DARK, 0.1);
  }

  // --- torre scenica, con le fasce a tre righe, le due torrette antincendio e il corpo posteriore inciso
  const tx = [cx - 16.5, cx + 14], tz = [-29, -1], H = m.altezza_m;
  block(...tx, ...tz, H, BOTTA);
  if (fine) for (const [a, b] of [[[tx[0], tz[1]], [tx[1], tz[1]]], [[tx[1], tz[1]], [tx[1], tz[0]]], [[tx[1], tz[0]], [tx[0], tz[0]]], [[tx[0], tz[0]], [tx[0], tz[1]]]]) {
    const f = line(a, b);
    for (let y = 24; y < H - 1; y += 3.2) for (const d of [0, 0.45, 0.9]) pane(p, f, f.span / 2, f.span / 2, y + d, y + d + 0.14, LINE, 0.05);
  }
  for (const s of [-1, 1]) block(cx - 1 + s * 8 - 2, cx - 1 + s * 8 + 2, -2, 2.5, 29, shade(STONE, 0.95));
  block(cx - 17, cx + 17, -47, -29, 25, BOTTA);
  block(cx - 16.6, cx + 5, -L, -46, 18, STONE);
  const back = line([cx + 17, -47], [cx - 17, -47]);
  for (let k = 0; k < (fine ? 7 : 3); k++) pane(p, back, 4 + k * (fine ? 4.3 : 13), 0.7, 18.5, 24, DARK, 0.08);

  // --- Casino Ricordi: portico di sette arcate, due piani di finestre, tetto
  const r = sala, pts = [[left, 39.5], [left, 30], [r, 30], [r, -32], [-W, -32], [-31, 20], [-28.4, 39.5]];
  prism(p, [[-28.4, 38], [left, 38], [left, 30], [r, 30], [r, -32], [-W, -32], [-31, 20]], 0, 16, { color: PLASTER, top: null });
  plate(p, pts, 16, shade(TILES, 0.9));
  const casino = line([-28.4, 39.5], [left, 39.5]);
  if (fine) arcade(p, casino, { n: 7, y0: 0, y1: 6.4, open: 0.68, spring: 3.6, rise: 1.3, seg: 5, depth: 1.5, color: PLASTER });
  else { wall(p, casino, { y0: 0, y1: 6.4, color: PLASTER }); for (let k = 0; k < 7; k += 2) pane(p, casino, (k + 0.5) * casino.span / 7, 1.3, 0, 4.6, DARK, 0.08); }
  wall(p, casino, { y0: 6.4, y1: 16, color: PLASTER, low: PLASTER });
  box(p, [-28.4, left], [6.1, 6.7], [38, 40], STONE);
  if (fine) {
    band(p, casino, { y0: 15.4, y1: 16.2, out: 0.6, color: STONE });
    for (let k = 0; k < 7; k++) {
      const u = (k + 0.5) * casino.span / 7;
      for (const [y0, y1] of [[7.8, 10.6], [12, 14.4]]) { pane(p, casino, u, 0.75, y0 - 0.25, y1 + 0.35, STONE, 0.06); pane(p, casino, u, 0.55, y0, y1, DARK, 0.12); }
    }
    const side = line([-W, -32], [-31, 20]);
    for (let u = 3; u < side.span - 2; u += 4.3) for (const [y0, y1] of [[1.5, 4.5], [7.8, 10.6], [12, 14.4]]) pane(p, side, u, 0.6, y0, y1, DARK, 0.1);
  }
  roof(p, [-28, r], [-28, 36], [16, 19], { axis: "z", hip: 8, color: TILES, wall: PLASTER });

  // --- torre ellittica dei camerini, a lesene verticali
  const n = fine ? 40 : 14, E = m.altezza_ellittica_m, ex = -17, ez = -6, oval = ring(8.5, 13);
  p.within(([x, y, z]) => [x + ex, y, z + ez], () => {
    for (let k = 0; k < n; k++) {
      const c = k % 2 && fine ? shade(BOTTA, 0.82) : BOTTA, [a, b] = [k / n, (k + 1) / n];
      p.quad(oval(a, 17), oval(b, 17), oval(b, E - 1), oval(a, E - 1), c);
      p.quad(oval(a, E - 1, 0.5), oval(b, E - 1, 0.5), oval(b, E, 0.5), oval(a, E, 0.5), "#f3f1ea");
    }
    plate(p, Array.from({ length: n }, (_, k) => { const [x, , z] = oval(k / n, E, 0.5); return [x, z]; }), E, "#c9c6bd");
  });
}), { turned: true });
