// cattedrale-di-palermo: il lungo fianco sud dorato e merlato col portico a tre archi, le quattro torrette, la cupola neoclassica, le cupolette e il campanile unito da due archi. Fianco del portico verso +z, absidi a destra.
import { arches, box, cross, dome, drum, faces, line, merlons, pointed, roof, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#c6a677", LIGHT = "#d8bf93", DARK = "#46362a", ROOF = "#a88a66", LEAD = "#98aba8", MAIOLICA = "#a9a77a";

export default work("cattedrale-di-palermo", { lunghezza_m: 127, larghezza_m: 47, altezza_m: 52, torrette: 4, cupolette: 16 }, (p, fine, m) => {
  const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, H = m.altezza_m;
  // corpo merlato: muri, piano del tetto e merli sui quattro lati
  const block = (xs, zs, h, color = STONE) => {
    box(p, xs, [0, h], zs, color, { low: shade(color, 0.74), top: ROOF });
    if (!fine) return;
    for (const f of faces(xs, zs)) {
      merlons(p, f, { n: Math.max(2, Math.round(f.span / 2.4)), y: h, h: 1.3, color: LIGHT, plain: true });
      arched(p, f, f.span / 2, f.span / 2, h - 2, h - 1.4, { rise: 0.1, seg: 1, color: shade(color, 0.8), w: 0.06 });
    }
  };
  const windows = (f, n, y0, y1, half, keen = true) => {
    for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, half, y0, y1, { keen, rise: half * 1.4, seg: fine ? 3 : 2, color: DARK, w: 0.12 });
  };
  const aisle = 12, nave = 22;
  block([-43, 56], [-Z + 4, Z - 4], aisle);               // navate laterali e cappelle
  block([-43, 52], [-11, 5], nave);                        // navata centrale
  block([13, 30], [-Z + 3, Z - 4], 27);                    // transetto
  block([30, 52], [-13, 9], 25);                           // presbiterio
  block([10, 30], [-Z, -Z + 6], 12);                      // sagrestia a nord
  // absidi
  for (const [z, r, h] of [[-3.5, 7, 20], [8, 4, 12], [-15, 4, 12]]) drum(p, { x: X - r, z, n: fine ? 12 : 8, r0: r, y0: 0, y1: h, turn: Math.PI / (fine ? 12 : 8), color: STONE, top: ROOF });
  // finestre del fianco: archi ciechi e monofore
  const south = line([-43, Z - 4], [13, Z - 4]);
  if (fine) {
    windows(south, 18, 3.5, 6, 0.7);
    windows(line([-43, 5], [13, 5]), 14, 14, 18, 1);
    windows(line([13, Z - 4], [30, Z - 4]), 3, 14, 20, 1.2);
    windows(line([13, Z - 4], [30, Z - 4]), 7, 4, 7, 0.6);
    windows(line([30, 9], [52, 9]), 7, 15, 20, 1);
    windows(line([30, Z - 4], [56, Z - 4]), 9, 3.5, 6, 0.7);
  } else windows(south, 5, 4, 7, 1.4);
  // cupolette maiolicate sulle navate, otto per parte
  for (let k = 0; k < m.cupolette; k++) {
    const x = -39 + (k % 8) * 7, z = k < 8 ? 12.5 : -17.5;
    if (!fine && k % 2) continue;
    drum(p, { x, z, n: fine ? 6 : 4, r0: 2, y0: aisle, y1: aisle + 2, color: LIGHT, top: null });
    drum(p, { x, z, n: fine ? 6 : 4, r0: 2.2, r1: 0, y0: aisle + 2, y1: aisle + 5, color: MAIOLICA });
  }
  // le quattro torrette agli angoli
  const turrets = [[-40.5, 5], [-40.5, -11], [46.5, 9], [46.5, -13]];
  for (const [x, z] of turrets.slice(0, m.torrette)) {
    const xs = [x - 3, x + 3], zs = [z - 3, z + 3];
    box(p, xs, [0, 36], zs, STONE, { low: shade(STONE, 0.74), top: LIGHT });
    for (const f of faces(xs, zs)) {
      if (fine) for (const y of [25.5, 31]) for (const du of [-1.2, 1.2]) arched(p, f, 3 + du, 0.8, y, y + 2.8, { keen: true, rise: 1.2, seg: 2, color: DARK, w: 0.12 });
      if (fine) merlons(p, f, { n: 4, y: 36, h: 1, color: LIGHT, plain: true });
    }
    drum(p, { x, z, n: 8, r0: 2.3, y0: 36, y1: 40, color: LIGHT, top: null });
    drum(p, { x, z, n: 8, r0: 2.6, r1: 0, y0: 40, y1: 46, color: STONE });
    if (fine) for (const sx of [-1, 1]) for (const sz of [-1, 1]) drum(p, { x: x + sx * 2.5, z: z + sz * 2.5, n: 4, r0: 0.7, r1: 0, y0: 36, y1: 41, color: STONE });
  }
  // il portico meridionale: tre archi acuti e il timpano
  const px = -20, front = Z, back = Z - 4;
  if (!fine) {
    slab(p, { outline: [[px - 10, 0], [px - 10, 13], [px, 19], [px + 10, 13], [px + 10, 0]], z: [front - 1, front], color: LIGHT, cut: (a, b) => a[1] + b[1] > 0 });
    for (const k of [-1, 0, 1]) arched(p, line([px - 10, front], [px + 10, front]), 10 + k * 6, 2.6, 0, k ? 6.5 : 7.5, { keen: true, rise: 3.5, seg: 2, color: DARK, w: 0.15 });
  } else slab(p, { outline: [[px - 10, 0], [px - 10, 13], [px, 19], [px + 10, 13], [px + 10, 0], [px + 8.6, 0],
    ...[-1, 0, 1].reverse().flatMap(k => { const c = px + k * 6, r = k ? 2.6 : 3.1, y = k ? 6.5 : 7.5; return [[c + r, 0], [c + r, y], [c, y + r * 1.25], [c - r, y], [c - r, 0]]; }),
    [px - 8.6, 0]], z: [front - 1, front], color: LIGHT });
  if (fine) p.tri([px - 7, 13.4, front + 0.1], [px + 7, 13.4, front + 0.1], [px, 17.6, front + 0.1], shade(STONE, 0.86));
  box(p, [px - 9, px + 9], [0, 12], [back, back + 0.15], "#7c654a");
  roof(p, [px - 10, px + 10], [back, front - 1], [13, 19], { axis: "z", color: ROOF, wall: STONE });
  // la cupola su tamburo
  const dx = 21.5, dz = -3.5;
  drum(p, { x: dx, z: dz, n: fine ? 16 : 8, r0: 9.4, y0: 27, y1: 38, color: LIGHT, top: null });
  drum(p, { x: dx, z: dz, n: fine ? 16 : 8, r0: 10.1, y0: 38, y1: 39.2, color: STONE });
  if (fine) for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, r = 9.4 * Math.cos(Math.PI / 16) + 0.1, [s, c] = [Math.sin(a), Math.cos(a)];
    const g = line([dx + r * s - 2 * c, dz + r * c + 2 * s], [dx + r * s + 2 * c, dz + r * c - 2 * s]);
    arched(p, g, 2, 1.1, 30, 34.5, { rise: 0.3, seg: 2, color: DARK, w: 0.15 });
  }
  dome(p, { x: dx, z: dz, y: 39.2, n: fine ? 16 : 8, profile: pointed(9.4, 2, 7.6, 0.05, fine ? 5 : 2), panel: LEAD, rib: fine ? "#d7ddd8" : null, width: 0.5, out: 0.2, flat: true });
  drum(p, { x: dx, z: dz, n: 8, r0: 2, y0: 46.8, y1: 49.6, color: LIGHT, top: null });
  drum(p, { x: dx, z: dz, n: 8, r0: 2.3, r1: 0, y0: 49.6, y1: 51, color: LEAD });
  cross(p, [dx, dz], 50.6, H, "#6b6250", 0.7, 0.18);
  // il campanile oltre la via, con la selva di guglie
  const tx = -X + 6.5, tz = -5, xs = [tx - 6.5, tx + 6.5], zs = [tz - 7.5, tz + 7.5];
  box(p, xs, [0, 24], zs, STONE, { low: shade(STONE, 0.74), top: ROOF });
  for (const f of faces(xs, zs)) {
    if (fine) { merlons(p, f, { n: 5, y: 24, h: 1.3, color: LIGHT, plain: true }); windows(f, 3, 15, 19, 1); }
  }
  box(p, [tx - 3.6, tx + 3.6], [24, 39], [tz - 3.6, tz + 3.6], LIGHT, { top: STONE });
  for (const f of faces([tx - 3.6, tx + 3.6], [tz - 3.6, tz + 3.6])) for (const y of fine ? [27, 33] : [33]) arched(p, f, f.span / 2, 1.5, y, y + 3, { keen: true, rise: 2, seg: 2, color: DARK, w: 0.12 });
  drum(p, { x: tx, z: tz, n: 8, r0: 2.6, y0: 39, y1: 43, color: STONE, top: null });
  drum(p, { x: tx, z: tz, n: 8, r0: 3, r1: 0, y0: 43, y1: 50, color: LIGHT });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const o = { x: tx + sx * 4.8, z: tz + sz * 5.6, n: fine ? 6 : 4 };
    drum(p, { ...o, r0: 1.4, y0: 24, y1: 33, color: STONE, top: null });
    drum(p, { ...o, r0: 1.6, r1: 0, y0: 33, y1: 39, color: LIGHT });
  }
  // i due archi acuti che lo legano alla cattedrale
  for (const z of [tz - 5, tz + 5]) {
    const a = tx + 6.5, b = -43, c = (a + b) / 2, h = (b - a) / 2;
    slab(p, { outline: [[a, 8], [a + 0.8, 8], ...(fine ? [[c - h * 0.55, 13], [c, 15], [c + h * 0.55, 13]] : [[c, 15]]), [b - 0.8, 8], [b, 8], [b, 18], [a, 18]], z: [z - 1, z + 1], color: STONE });
  }
}, { turned: true });
