// basilica-della-santa-casa: la facciata bianca coi due campaniletti, la grande cupola, le absidi di mattoni fortificate col
// cammino di ronda sui beccatelli e il campanile a bulbo accanto. Facciata verso +z. I pezzi sono in parts.js.
import { box, cross, dome, drum, faces, light, line, pane, pointed, roof, shade, sides, wall, band, disc, work } from "../parts.js";
import { mass, rake } from "../parts-chiese.js";

export default work("basilica-della-santa-casa", {
  larghezza_m: 75.4, profondita_m: 99.6, facciata_larga_m: 32, facciata_alta_m: 45, diametro_cupola_m: 22, cupola_alta_m: 68, altezza_m: 75.6, absidi: 9,
}, (p, fine, m) => {
  const BRICK = "#bd8f68", STONE = "#e9e4d8", WHITE = "#fdfaf0", DARK = "#4a3c33", TILE = "#a9694f", DOME = "#c9ccc9", LEAD = "#6d7376";
  const Z = m.profondita_m / 2, X = m.larghezza_m / 2;
  const ZC = -Z + 39;                           // centro della cupola
  const H = 28;                                 // cammino di ronda

  // coronamento fortificato di un fronte: beccatelli, parapetto sporgente e merli bassi
  const walk = f => {
    const n = Math.max(1, Math.round(f.span / (fine ? 2 : 5)));
    if (fine) for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, f.span / n * 0.28, H - 2.6, H - 1, shade(BRICK, 0.5), 0.08);
    if (fine) band(p, f, { y0: H - 1, y1: H + 1.6, out: 0.9, color: shade(BRICK, 1.08) });
    if (fine) for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, f.span / n * 0.2, H, H + 0.9, DARK, 0.98);
  };

  // le nove absidi: tre per ognuno dei tre bracci (retro, sinistra, destra)
  const apse = (cx, cz, r, a) => {
    const n = fine ? 10 : 4;
    for (let k = 0; k < n; k++) {
      const [s, t] = [k, k + 1].map(i => a - Math.PI * 0.6 + Math.PI * 1.2 * i / n);
      const f = line([cx + r * Math.sin(s), cz + r * Math.cos(s)], [cx + r * Math.sin(t), cz + r * Math.cos(t)]);
      wall(p, f, { y0: 0, y1: fine ? H : H + 1.6, color: BRICK, low: shade(BRICK, 0.74) });
      walk(f);
      p.tri(f(0, H + 1.6, 0.9), f(f.span, H + 1.6, 0.9), [cx, H + 3.6, cz], [shade(TILE, 0.85), shade(TILE, 0.85), TILE]);
      if (fine && k % 3 === 1) light(p, f, f.span / 2, 0.8, 9, 18, { keen: true, color: DARK, frame: STONE, edge: 0.3 });
    }
  };
  // bracci: direzione dall'incrocio, lunghezza fino alla punta dell'abside di mezzo
  const arms = [[Math.PI, ZC + Z], [-Math.PI / 2, X], [Math.PI / 2, X]];
  let count = 0;
  for (const [a, reach] of arms) {
    const [dx, dz] = [Math.round(Math.sin(a)), Math.round(Math.cos(a))];
    const at = (d, side) => [d * dx - side * dz, ZC + d * dz + side * dx];
    const R = 7.2, end = reach - R - 0.9;
    // corpo del braccio
    for (const side of [-1, 1]) {
      const [q, t] = [at(6, side * 12), at(end - 3, side * 12)];
      const f = side === 1 ? line(q, t) : line(t, q);
      wall(p, f, { y0: 0, y1: H, color: BRICK, low: shade(BRICK, 0.74) });
      walk(f);
    }
    const [x0, z0] = at(4, -12), [x1, z1] = at(end - 3, 12);
    roof(p, [Math.min(x0, x1), Math.max(x0, x1)], [Math.min(z0, z1), Math.max(z0, z1)], [H + 1, H + 7], { axis: dz ? "z" : "x", color: TILE, wall: BRICK });
    for (const [d, side, turn] of [[end, 0, 0], [end - 7, -8, 1], [end - 7, 8, -1]]) {
      if (count++ >= m.absidi) break;
      const [cx, cz] = at(d, side);
      apse(cx, cz, side ? 6.4 : R, a + turn * 0.7);
    }
  }

  // navata: le navatelle basse e quella di mezzo
  const FZ = Z - 1.6, half = 14.5;
  for (const [f, from] of [[line([-half, ZC + 6], [-half, FZ - 1]), 0], [line([half, FZ - 1], [half, ZC + 6]), 1]]) {
    wall(p, f, { y0: 0, y1: 21, color: BRICK, low: shade(BRICK, 0.74) });
    band(p, f, { y0: 20, y1: 21, out: 0.5, color: STONE });
    for (let k = 0; k < (fine ? 6 : 3); k++) light(p, f, (k + 0.5) * f.span / (fine ? 6 : 3), 1.2, 8, 15, { color: DARK, frame: fine ? STONE : null, edge: 0.35, seg: fine ? 4 : 2 });
  }
  roof(p, [-half, half], [ZC + 6, FZ - 1], [21, 26], { axis: "z", color: TILE, wall: BRICK });
  box(p, [-8, 8], [21, 31], [ZC + 6, FZ - 1], BRICK, { top: null });
  roof(p, [-8.5, 8.5], [ZC + 6, FZ - 1], [31, 35], { axis: "z", color: TILE, wall: BRICK });

  // facciata di pietra bianca: due ordini, volute, timpano e i due campaniletti con gli orologi
  const W = m.facciata_larga_m / 2;
  mass(p, [[-W, 0], [W, 0], [W, 22], [9.5, 22], [9.5, 36], [-9.5, 36], [-9.5, 22], [-W, 22]], [FZ - 1.4, FZ], WHITE, { fade: 14 });
  mass(p, [[-9.5, 36], [9.5, 36], [0, 41.5]], [FZ - 1.2, FZ], WHITE);
  if (fine) for (const s of [-1, 1]) mass(p, s < 0 ? [[-14, 22], [-9.5, 22], [-9.5, 30]] : [[9.5, 22], [14, 22], [9.5, 30]], [FZ - 0.9, FZ - 0.2], STONE);
  rake(p, [-10, 36], [0, 42], 0.8, [FZ - 1.2, FZ + 0.5], STONE, fine);
  rake(p, [0, 42], [10, 36], 0.8, [FZ - 1.2, FZ + 0.5], STONE, fine);
  const front = line([-W, FZ], [W, FZ]);
  for (const y of [20, 34.5]) band(p, front, { u0: y > 22 ? W - 9.8 : 0, u1: y > 22 ? W + 9.8 : 2 * W, y0: y, y1: y + 1.6, out: 0.6, color: STONE });
  for (const x of fine ? [-15.3, -10, -4.2, 4.2, 10, 15.3] : [-10, 10]) {
    pane(p, front, W + x, 0.55, 2, 20, STONE, 0.3);
    if (Math.abs(x) < 10) pane(p, front, W + x * 0.93, 0.5, 22, 34.5, STONE, 0.3);
  }
  light(p, front, W, 2.2, 0, 8.5, { color: DARK, frame: STONE, edge: 0.9, seg: fine ? 6 : 3 });
  for (const s of [-1, 1]) {
    light(p, front, W + s * 7.2, 1.5, 0, 6.2, { rise: 0, color: DARK, frame: STONE, edge: 0.6 });
    pane(p, front, W + s * 7.2, 1, 13, 16, DARK);
  }
  light(p, front, W, 1.5, 24, 30, { color: DARK, frame: STONE, edge: 0.8 });
  for (const s of [-1, 1]) {
    const x = s * (W - 2.2), z = FZ - 2;
    box(p, [x - 2, x + 2], [22, 30], [z - 2, z + 1.9], WHITE);
    disc(p, line([x - 2, z + 1.95], [x + 2, z + 1.95]), 2, 26.5, 1.5, DARK, 0.1, fine ? 12 : 6);
    drum(p, { x, z, n: fine ? 8 : 4, r0: 2, r1: 0.5, y0: 30, y1: 33.5, color: LEAD, top: null });
    if (fine) cross(p, [x, z], 33.5, 35.5, LEAD);
  }
  cross(p, [0, FZ - 0.6], 41.5, m.facciata_alta_m, LEAD, 0.9);
  // scalinata del sagrato
  for (let k = 0; k < (fine ? 3 : 1); k++) box(p, [-W, W], [k * 0.4, (k + 1) * 0.4], [FZ, Z - k * 0.5], shade(STONE, 0.9 + k * 0.03));

  // tamburo ottagonale, cupola e lanterna con la statua
  const R = m.diametro_cupola_m / 2 + 1;
  drum(p, { z: ZC, n: 8, r0: R + 1.2, y0: H, y1: 40, color: BRICK, top: STONE });
  drum(p, { z: ZC, n: 8, r0: R + 1.7, y0: 40, y1: 41.4, color: STONE, top: STONE });
  for (const f of sides(8, R + 1.2).filter((_, k) => fine || k % 2 === 0)) {
    const g = (u, y, w = 0) => { const [x, Y, z] = f(u, y, w); return [x, Y, z + ZC]; };
    disc(p, g, f.span / 2, 35.5, 1.9, STONE, 0.1, fine ? 12 : 6);
    disc(p, g, f.span / 2, 35.5, 1.3, DARK, 0.2, fine ? 12 : 6);
  }
  const profile = pointed(R, 2.2, 17, 0.12, fine ? 7 : 3);
  dome(p, { z: ZC, y: 41.4, n: fine ? 16 : 8, profile, panel: DOME, rib: fine ? WHITE : null, width: 0.5, out: 0.3 });
  drum(p, { z: ZC, n: 8, r0: 2.6, y0: 58.2, y1: 59, color: STONE });
  drum(p, { z: ZC, n: 8, r0: 1.9, y0: 59, y1: 63.4, color: WHITE, top: null });
  if (fine) for (const f of sides(8, 1.9)) { const [x, , z] = f(f.span / 2, 0, 0.05); box(p, [x - 0.18, x + 0.18], [59.7, 62.4], [z + ZC - 0.18, z + ZC + 0.18], DARK); }
  drum(p, { z: ZC, n: 8, r0: 2.3, r1: 0.4, y0: 63.4, y1: 65.8, color: DOME, top: null });
  drum(p, { z: ZC, n: 5, r0: 0.6, r1: 0, y0: 65.8, y1: m.cupola_alta_m, color: "#8c7b48" });

  // campanile a sinistra della facciata: ripiani quadrati, ottagono delle campane e il bulbo
  const bx = -23, bz = FZ - 6;
  const storey = (half, y0, y1, color) => {
    box(p, [bx - half, bx + half], [y0, y1 - 1.2], [bz - half, bz + half], color, { top: null });
    box(p, [bx - half - 0.5, bx + half + 0.5], [y1 - 1.2, y1], [bz - half - 0.5, bz + half + 0.5], STONE);
  };
  storey(4.6, 0, 22, BRICK);
  storey(4.4, 22, 36, STONE);
  for (const f of faces([bx - 4.4, bx + 4.4], [bz - 4.4, bz + 4.4]).slice(0, fine ? 4 : 2)) {
    light(p, f, f.span / 2, 1.5, 25, 30, { color: DARK, seg: fine ? 4 : 2 });
    if (fine) for (const u of [1, f.span - 1]) pane(p, f, u, 0.45, 22, 34.8, WHITE, 0.2);
  }
  const ring = (r, y0, y1, color) => drum(p, { x: bx, z: bz, n: fine ? 8 : 6, r0: r, y0, y1, color, top: fine ? STONE : null });
  ring(4.3, 36, 47, shade(BRICK, 1.1));
  if (!fine) for (const f of sides(4, 4.6)) pane(p, (u, y, w = 0) => { const [x, Y, z] = f(u, y, w); return [x + bx, Y, z + bz]; }, f.span / 2, 0.9, 38.5, 44, DARK);
  ring(4.8, 47, 48.2, STONE);
  if (fine) for (const f of sides(8, 4.3)) light(p, (u, y, w = 0) => { const [x, Y, z] = f(u, y, w); return [x + bx, Y, z + bz]; }, f.span / 2, 0.8, 38.5, 43.5, { color: DARK, frame: WHITE, edge: 0.35, seg: 2 });
  ring(3.2, 48.2, 57, STONE);
  ring(3.6, 57, 58, WHITE);
  if (fine) for (const f of sides(8, 3.2)) light(p, (u, y, w = 0) => { const [x, Y, z] = f(u, y, w); return [x + bx, Y, z + bz]; }, f.span / 2, 0.6, 50, 54, { color: DARK, seg: 2 });
  const bulb = fine ? [[2.9, 58], [3.5, 60.5], [2.9, 62.8], [1.4, 64.8], [0.8, 67.5], [1.1, 69], [0.35, 71]] : [[2.9, 58], [3.5, 61], [0.8, 67], [0.35, 71]];
  for (let k = 0; k + 1 < bulb.length; k++) drum(p, { x: bx, z: bz, n: fine ? 10 : 6, r0: bulb[k][0], r1: bulb[k + 1][0], y0: bulb[k][1], y1: bulb[k + 1][1], color: LEAD, top: null });
  cross(p, [bx, bz], 71, m.altezza_m, DARK, 0.8, 0.18);
}, { turned: true });
