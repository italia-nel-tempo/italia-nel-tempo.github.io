// alba-fucens: la città romana sotto il Velino, con l'anfiteatro ellittico scavato fra i terrapieni d'erba, le strade lastricate,
// i muretti di pietra chiara, le colonne in piedi e le terme. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni
// sono in parts.js.
import { box, drum, jitter, line, mix, plate, shade, tree, work, TAU } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("alba-fucens", {
  anfiteatro_lunghezza_m: 96, anfiteatro_larghezza_m: 79, larghezza_m: 190, profondita_m: 106, altezza_m: 9, colonne: 3,
}, (p, fine, m) => {
  const STONE = "#d6d0c0", RUIN = "#c3bba8", PAVE = "#dedacd", SAND = "#cdb489", GRASS = "#88904c", DRY = "#a39a5e", EARTH = "#b59f78", DARK = "#463a2e";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, G = 0.8, CX = -X + m.anfiteatro_lunghezza_m / 2 + 1;

  // il terreno degli scavi, a erba e terra
  p.land(() => {
    box(p, [-X, X], [0, G], [-Z, Z], "#7c8447", { top: GRASS });
    plate(p, [[10, 46], [90, 46], [90, -46], [10, -46]], G + 0.04, DRY);
  });

  // l'anfiteatro: terrapieno d'erba, gradinate di pietra, arena di sabbia e i due ingressi ad arco
  const n = fine ? 40 : 16;
  const ring = (rx, rz, y) => Array.from({ length: n }, (_, k) => [CX + rx * Math.cos(k / n * TAU), y, rz * Math.sin(k / n * TAU)]);
  const skirt = (a, b, color) => { for (let k = 0; k < n; k++) p.quad(a[k], a[(k + 1) % n], b[(k + 1) % n], b[k], color(k)); };
  const A = m.anfiteatro_lunghezza_m / 2, C = m.anfiteatro_larghezza_m / 2;
  p.land(() => {
    skirt(ring(A, C, G), ring(A - 7, C - 7, 6.4), k => shade(DRY, 0.86 + jitter(k) * 0.16));
    skirt(ring(A - 7, C - 7, 6.4), ring(A - 10, C - 10, 6.4), () => DRY);
    skirt(ring(A - 10, C - 10, 6.4), ring(A - 15, C - 14.5, 4.2), k => shade(GRASS, 0.9 + jitter(k + 5) * 0.16));
  });
  const steps = fine ? 4 : 2, high = 3.4 / steps;
  for (let i = 0; i < steps; i++) {
    const a = 15 + i * 7 / steps, b = 15 + (i + 1) * 7 / steps, y = 4.2 - i * high;
    skirt(ring(A - a, C - a + 0.5, y), ring(A - b + 1, C - b + 1.5, y), () => STONE);
    skirt(ring(A - b + 1, C - b + 1.5, y), ring(A - b, C - b + 0.5, y - high), () => shade(RUIN, 0.72));
  }
  const inner = ring(A - 22, C - 21.5, G + 0.06);
  for (let k = 1; k + 1 < n; k++) p.tri(inner[0], inner[k], inner[k + 1], SAND);
  for (const s of [-1, 1]) {
    const x = CX + s * (A - 14);
    box(p, [x - 2.5, x + 2.5], [G, 6.8], [-6, 6], STONE, { top: shade(STONE, 1.05) });
    const f = line([x - s * 2.5, -6 * s], [x - s * 2.5, 6 * s]);
    arched(p, f, 6, 2.6, G, 3.6, { seg: fine ? 6 : 2, color: DARK, w: 0.15 });
    plate(p, [[x - s * 2.5, 4], [x - s * 24, 4], [x - s * 24, -4], [x - s * 2.5, -4]], G + 0.1, SAND);
  }

  // le strade lastricate
  const road = (x0, x1, z0, z1) => {
    plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], G + 0.12, PAVE);
    if (!fine) return;
    for (let k = 0; k < 44; k++) {
      const x = x0 + 0.8 + jitter(k * 3 + x0) * (x1 - x0 - 2.4), z = z0 + 0.8 + jitter(k * 7 + z0) * (z1 - z0 - 2.4);
      plate(p, [[x, z + 1.4], [x + 1.5, z + 1], [x + 1.2, z - 0.2], [x - 0.2, z]], G + 0.16, shade(PAVE, 0.82 + jitter(k) * 0.1));
    }
  };
  road(6, X - 2, 18, 25);
  road(36, 43, -Z + 2, 18);

  // i muretti: la piazza col suo recinto, le botteghe, le case e le terme
  const wall = (x0, z0, x1, z1, h = 2) => box(p, [x0, x1], [G, G + h * 1.3], [z0, z1], RUIN, { top: STONE });
  wall(46, -40, 48, 12); wall(72, -40, 74, 12); wall(48, -40, 72, -38); wall(48, 10, 72, 12, 2.6);
  plate(p, [[48, 10], [72, 10], [72, -38], [48, -38]], G + 0.1, EARTH);
  for (let k = 0; k < (fine ? 7 : 4); k++) {
    const z = -44 + k * (fine ? 8.6 : 16);
    wall(78, z, X - 3, z + 1.4); wall(X - 4.4, z + 1.4, X - 3, z + (fine ? 6 : 12), 1.4);
    wall(10, z, 30, z + 1.4, 1.6); wall(20, z + 1.4, 21.4, z + (fine ? 6 : 12), 1.4);
  }
  wall(8, -44, 9.4, 12, 1.6); wall(31, -44, 32.4, 12, 1.6);
  for (let k = 0; k < (fine ? 6 : 3); k++) {
    const x = 8 + k * (fine ? 13 : 28);
    wall(x, 30, x + 1.4, 46, 1.8); wall(x + 1.4, 44.6, x + (fine ? 10 : 20), 46, 1.5);
  }
  wall(8, 30, 86, 31.4, 1.4);
  for (let k = 0; k < (fine ? 8 : 4); k++) {
    const a = Math.PI * k / (fine ? 8 : 4), b = a + Math.PI / (fine ? 8 : 4), at = (t, r) => [60 + r * Math.cos(t), 38 + r * Math.sin(t) * 0.9];
    const f = line(at(b, 7), at(a, 7));
    p.quad(f(0, G), f(f.span, G), f(f.span, G + 3), f(0, G + 3), RUIN);
    p.quad(f(0, G + 3), f(f.span, G + 3), f(f.span, G + 3, -1.2), f(0, G + 3, -1.2), STONE);
  }

  // le colonne in piedi in fondo alla piazza e i rocchi sparsi sulle basi
  for (const x of [50, 57, 68]) {
    box(p, [x - 1.4, x + 1.4], [G, G + 0.9], [-36.4, -33.6], STONE);
    drum(p, { x, z: -35, n: fine ? 8 : 5, r0: 1.35, r1: 1.15, y0: G + 0.9, y1: 8.4, color: "#e8e1cf", top: null });
    box(p, [x - 1.2, x + 1.2], [8.4, m.altezza_m], [-36.2, -33.8], "#efe9da");
  }
  if (fine) for (let k = 0; k < 7; k++) {
    for (const x of [52, 68]) drum(p, { x, z: -28 + k * 5.6, n: 6, r0: 0.9, r1: 0.8, y0: G, y1: G + 0.8 + jitter(k + x) * 1.4, color: STONE });
  }

  // alberi fra le rovine
  p.land(() => {
    for (const [x, z] of [[25, 38], [88, 39], [-1, -44], [-X + 6, 43], [-X + 7, -43], [1, 42]].slice(0, fine ? 6 : 4)) tree(p, [x, G, z], 6, 3, mix("#55713a", "#708848", jitter(x)), fine ? 7 : 4);
  });
}, { turned: true });
