// teatro-massimo-vittorio-emanuele: il pronao con sei colonne corinzie in cima alla scalinata coi leoni, la grande cupola ribassata sul tamburo tondo, i due corpi curvi ai lati e il corpo della scena. Fronte verso +z.
import { box, columns, dome, drum, faces, line, moved, pediment, pointed, prism, roof, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#c89a55", LIGHT = "#dcb676", DARK = "#5a3a28", TILE = "#a85c45", DOME = "#b99a62", BRONZE = "#33302a", STEP = "#b9ab8f";

export default work("teatro-massimo-vittorio-emanuele", { larghezza_m: 84, profondita_m: 122, altezza_m: 50, colonne: 6, leoni: 2 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m;
  const base = 4.5, eave = 21;
  // due ordini di finestre ad arco fra le lesene, e la cornice
  const dress = (f, n, top = eave) => {
    if (n < 1) return;
    const bays = fine ? n : Math.ceil(n / 2);
    for (let k = 0; k < bays; k++) {
      const u = (k + 0.5) * f.span / bays, half = Math.min(1.6, f.span / n * 0.3);
      if (fine) arched(p, f, u, half, 1.2, 5.4, { seg: 4, color: DARK, w: 0.1 });
      arched(p, f, u, half, 10.5, 15.5, { seg: fine ? 4 : 2, color: DARK, w: 0.1 });
    }
    if (!fine) return;
    columns(p, f, { n, last: true, y0: 9, y1: top - 2.4, r: 0.65, w: 0.25, sides: 5, half: true, color: LIGHT });
    for (const [y0, y1] of [[7.6, 8.8], [top - 2.4, top - 0.8]]) p.quad(f(0, y0, 0.35), f(f.span, y0, 0.35), f(f.span, y1, 0.35), f(0, y1, 0.35), LIGHT);
  };
  const body = (xs, z0, z1, h = eave, n = [4, 3]) => {
    box(p, [-xs, xs], [0, h], [z0, z1], STONE, { low: shade(STONE, 0.72), top: TILE });
    const f = faces([-xs, xs], [z0, z1]);
    dress(f.e, n[1], h); dress(f.w, n[1], h); dress(f.s, n[0], h); dress(f.n, n[0], h);
  };
  body(34, 35, 49, eave, [11, 3]);                         // avancorpo
  body(25, 19, 35, eave, [0, 3]);
  body(24, -26, 19, eave, [0, 0]);
  body(34, -43, -26, eave, [10, 3]);
  body(17, -Z + 0.9, -43, 17, [6, 3]);
  // tetti di coppi sui corpi davanti e dietro
  for (const [x, z0, z1] of [[34, 35, 49], [34, -43, -26]]) roof(p, [-x, x], [z0, z1], [eave, eave + 3], { axis: "x", hip: 6, color: TILE, wall: STONE });
  // i due corpi curvi laterali
  for (const s of [-1, 1]) {
    const cx = s * 24, cz = 3, r = X - 24, n = fine ? 14 : 8;
    const at = k => { const a = Math.PI * k / (n / 2); return [cx + s * r * Math.sin(a), cz + r * Math.cos(a) * 0.85]; };
    for (let k = 0; k < n / 2; k++) {
      const [a, b] = s > 0 ? [at(k), at(k + 1)] : [at(k + 1), at(k)], f = line(a, b);
      p.quad(f(0, 0), f(f.span, 0), f(f.span, eave - 2), f(0, eave - 2), [shade(STONE, 0.72), shade(STONE, 0.72), STONE, STONE]);
      p.tri([a[0], eave - 2, a[1]], [b[0], eave - 2, b[1]], [cx, eave + 1, cz], TILE);
      dress(f, 1, eave - 2);
    }
  }
  // il tamburo della sala e la cupola ribassata
  drum(p, { x: 0, z: 3, n: fine ? 28 : 12, r0: 20, y0: eave, y1: 30, color: STONE, top: TILE });
  drum(p, { x: 0, z: 3, n: fine ? 28 : 12, r0: 20.8, y0: 30, y1: 31.4, color: LIGHT });
  if (fine) for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, r = 20 * Math.cos(Math.PI / 28) + 0.15, [s, c] = [Math.sin(a), Math.cos(a)];
    arched(p, line([r * s - 1.5 * c, 3 + r * c + 1.5 * s], [r * s + 1.5 * c, 3 + r * c - 1.5 * s]), 1.5, 1, 24, 27, { seg: 3, color: DARK, w: 0.1 });
  }
  drum(p, { x: 0, z: 3, n: fine ? 24 : 12, r0: 16.5, y0: 31.4, y1: 35, color: LIGHT, top: STONE });
  dome(p, { x: 0, z: 3, y: 35, n: fine ? 24 : 12, profile: pointed(14.4, 2.5, 10.5, 0, fine ? 5 : 2), panel: DOME, rib: fine ? LIGHT : null, width: 0.6, out: 0.25, flat: true });
  drum(p, { x: 0, z: 3, n: 8, r0: 3, y0: 45.5, y1: 47, color: LIGHT });
  drum(p, { x: 0, z: 3, n: 6, r0: 0.8, y0: 47, y1: 48.5, color: BRONZE });
  drum(p, { x: 0, z: 3, n: 6, r0: 1.8, r1: 0, y0: 48.5, y1: H, color: BRONZE });
  // il corpo della scena col timpano, dietro la cupola
  box(p, [-21, 21], [eave, 36], [-40, -17], STONE, { low: shade(STONE, 0.85), top: null });
  roof(p, [-22, 22], [-40, -17], [36, 42], { axis: "z", color: TILE, wall: LIGHT });
  // la scalinata e il pronao con le colonne
  const steps = fine ? 9 : 3;
  for (let k = 0; k < steps; k++) box(p, [-10.5, 10.5], [0, base * (k + 1) / steps], [49, Z - (Z - 55) * k / steps], shade(STEP, k % 2 ? 0.94 : 1.04), { low: shade(STEP, 0.7) });
  box(p, [-11.5, 11.5], [base, base + 0.5], [49, 55], STEP);
  const porch = line([-9.6, 53.6], [9.6, 53.6]);
  columns(p, porch, { n: m.colonne - 1, last: true, y0: base + 0.5, y1: eave - 2.5, r: 1.05, sides: fine ? 8 : 4, color: LIGHT });
  box(p, [-11, 11], [eave - 2.5, eave], [49, 55], LIGHT, { low: shade(LIGHT, 0.7), top: STONE });
  pediment(p, line([-11, 55], [11, 55]), 0, 22, eave, 5, { color: LIGHT, edge: 0.9, out: 0.4, back: 6 });
  const door = line([-11, 49], [11, 49]);
  for (let k = 0; k < 3; k++) arched(p, door, 11 + (k - 1) * 6, 2, base + 0.5, 11, { seg: fine ? 5 : 2, color: DARK, w: 0.5 });
  // i leoni di bronzo sui plinti ai lati della scala
  for (let k = 0; k < m.leoni; k++) {
    const x = k ? 14 : -14;
    box(p, [x - 2.5, x + 2.5], [0, 4], [54, 60], STONE, { low: shade(STONE, 0.72), top: LIGHT });
    box(p, [x - 1, x + 1], [4, 6], [55, 59], BRONZE);
    box(p, [x - 0.8, x + 0.8], [6, 7.8], [57.4, 59], BRONZE);
  }
}, { turned: true });
