// forte-di-bard: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  PINE, STONE, TAU, at, box, faces, jitter, lightTorri, mix, pane, plate, roof, round, shade, slab, slope, tree,
  windows, wing, woodland, work,
} from "../parts.js";


// Forte di Bard: la rocca nella gola della Dora, coi corpi di fabbrica a gradoni uno sopra l'altro, dalla tenaglia di Ferdinando in
// basso all'opera Carlo Alberto in cima. In pianta è a poco più di sette decimi del vero, le opere basse ancora più vicine a quella alta.
// Nel modello le opere basse guardano a sud, dove si vedono i gradoni; sul posto stanno a nord.
export default work("forte-di-bard", {
  opere: 5, opere_a_tenaglia: 2, altezza_sulla_gola_m: 80, altezza_forte_m: 60,
}, (p, fine, m) => {
  const STONE = "#cfc3a9", SLATE = "#9c9788", ROCK = "#ab9d88", PINE = "#557347", HIGH = m.altezza_sulla_gola_m, BASE = 112, C = [4, -42], FOOT = HIGH + 24 - m.altezza_forte_m;
  // la rocca: dal piano in cima (raggio FLAT attorno a C) scende al bordo; dalla parte delle opere basse il dorso è più dolce
  const edge = a => 104 + 5 * Math.sin(3 * a + 1) - 5 * Math.cos(2 * a);
  const rim = a => {                                              // distanza da C al bordo del cerchio di base nella direzione a
    const [s, c] = [Math.sin(a), Math.cos(a)], b = C[0] * s + C[1] * c, R = edge(a) * BASE / 109;
    return -b + Math.sqrt(b * b - (C[0] ** 2 + C[1] ** 2) + R * R);
  };
  const FLAT = 46, steep = a => 1.3 - 0.25 * Math.exp(-(((a - 0.2 + Math.PI) % TAU - Math.PI) ** 2) / 0.35);
  const drop = (d, a) => HIGH * (1 - Math.max(0, Math.min(1, (d - FLAT) / (rim(a) - FLAT)))) ** steep(a);
  const ground = (x, z) => { const [dx, dz] = [x - C[0], z - C[1]]; return drop(Math.hypot(dx, dz), Math.atan2(dx, dz)); };
  const nx = fine ? 44 : 16, nz = fine ? 11 : 5;
  const at = (i, j) => {
    const a = i / nx * TAU, d = rim(a) + (FLAT * 0.95 - rim(a)) * j / nz, bump = j && j < nz ? (jitter(i % nx * 7 + j * 31) - 0.5) * (fine ? 5 : 2) : 0;
    return [C[0] + d * Math.sin(a), Math.max(0, drop(d, a) + bump), C[1] + d * Math.cos(a)];
  };
  // un'opera: terrapieno con la scarpa di pietra, corpo di fabbrica col tetto di lose, file di cannoniere
  const work = (path, half, y0, y1, rise, { bays = 4, rows, hip = 5, apron = 3 }) => {
    const deep = Math.max(0, Math.min(...path.map(([x, z]) => ground(x, z + half + apron))) - 6);
    const slab = wing(p, path, half + apron, { y0: deep, y1: y0, rise: 0, over: 0, color: shade(STONE, 0.92), low: shade(STONE, 0.7), tile: "#bdb294" });
    if (fine) for (const f of [...slab.right, ...slab.ends]) pane(p, f, f.span / 2, f.span / 2, y0 - 0.5, y0 + 0.5, "#e2d8bf", 0.1);
    const body = wing(p, path, half, { y0, y1, rise, hip, over: 0.9, color: STONE, low: shade(STONE, 0.84), tile: SLATE });
    for (const f of [...body.right, ...body.ends, ...body.left]) {
      const n = Math.max(1, Math.round(f.span / (fine ? bays : bays * 2.6)));
      for (const [a, b] of fine ? rows : rows.slice(0, 1)) for (let k = 0; k < n; k++) lightTorri(p, f, f.span * (k + 0.5) / n, fine ? 0.62 : 1.2, y0 + a, y0 + b, { rise: 0.5, seg: 2 });
      if (fine) pane(p, f, f.span / 2, f.span / 2, y1 - 0.9, y1 - 0.3, "#e2d8bf", 0.12);
    }
    return body;
  };
  // dal basso: Ferdinando (a tenaglia), Mortai (a tenaglia), Vittorio, Gola, Carlo Alberto attorno alla sua corte
  const WORKS5 = [
    () => work([[0, 50], [24, 64], [44, 54]], 6, FOOT, FOOT + 12, 3.4, { rows: [[2.4, 4], [6.8, 8.6]] }),
    () => work([[4, 27], [24, 37], [41, 29]], 5, 54, 64, 3, { rows: [[2.4, 4], [6, 7.6]] }),
    () => work([[-1, 11], [51, 13]], 5.6, 64, 75, 3.4, { rows: [[2.2, 3.8], [6.6, 8.4]], bays: 3.6 }),
    () => work([[-42, -21], [-17, 5]], 5, 74, 84, 3, { rows: [[2.2, 3.8], [6, 7.8]] }),
    () => {
      const path = [[-8, 34], [22, 33], [42, 18], [36, 0], [8, -24], [-35, -28], [-33, 8]].map(([x, z]) => [C[0] + x, C[1] + z]);
      const body = wing(p, path, 7, { y0: HIGH - 24, y1: HIGH + 19, rise: 5, over: 1, closed: true, color: STONE, low: shade(STONE, 0.74), tile: SLATE });
      for (const f of [...body.right, ...body.left]) {
        const n = Math.max(1, Math.round(f.span / (fine ? 4.2 : 13)));
        for (const [a, b] of fine ? [[4, 5.6], [8.6, 10.8], [13.4, 15.4]] : [[8.6, 11]]) for (let k = 0; k < n; k++) lightTorri(p, f, f.span * (k + 0.5) / n,
          fine ? 0.7 : 1.6, HIGH + a, HIGH + b, { rise: 0.6, seg: 2 });
        if (fine) for (const y of [1.6, 17.4]) pane(p, f, f.span / 2, f.span / 2, HIGH + y, HIGH + y + 0.7, "#e2d8bf", 0.12);
      }
      // gli avancorpi ai due cantoni della fronte
      for (const [x, z] of [[-10, -3], [31, -5]]) {
        box(p, [x - 5, x + 5], [HIGH - 16, HIGH + 20], [z - 5, z + 5], STONE, { low: shade(STONE, 0.7), top: null });
        roof(p, [x - 6, x + 6], [z - 6, z + 6], [HIGH + 20, HIGH + 24], { axis: "x", hip: 5.9, color: SLATE });
        if (fine) for (const f of faces([x - 5, x + 5], [z - 5, z + 5])) windows(p, f, { n: 2, half: 0.7, rows: [[HIGH + 4, HIGH + 6], [HIGH + 9, HIGH + 11.4], [HIGH + 14, HIGH + 16]] });
      }
    },
  ];
  slope(p, { nx, nz, at, color: (x, y, z) => {
    const v = Math.sin(x / 9 + z / 14) * Math.sin(y / 11 + x / 17 + 1) + (x > 20 ? 0.35 : 0);
    return v > 0.12 && y > 6 ? mix(ROCK, "#8d8272", 0.5 + 0.5 * Math.sin(x / 5 + y / 7)) : woodland(x, y, z);
  } });
  plate(p, Array.from({ length: nx }, (_, i) => { const [x, , z] = at(i, nz); return [x, z]; }), HIGH, "#979b74");
  WORKS5.slice(0, m.opere).forEach(draw => draw());
  // la strada coi muraglioni, che sale a tornanti di fianco alle opere
  const road = [[26, 92], [54, 78], [64, 60], [56, 44], [68, 30], [62, 14], [66, -4], [52, -14]], step = fine ? 4 : 1;
  for (let k = 0; k + 1 < road.length; k++) for (let i = 0; i < step; i++) {
    const on = t => road[k].map((v, q) => v + (road[k + 1][q] - v) * t), [a, b] = [on(i / step), on((i + 1) / step)], [ya, yb] = [ground(...a), ground(...b)];
    p.quad([a[0], ya - 4, a[1] + 1], [b[0], yb - 4, b[1] + 1], [b[0], yb + 2.4, b[1]], [a[0], ya + 2.4, a[1]], shade(STONE, 0.74));
    p.quad([a[0], ya + 2.4, a[1]], [b[0], yb + 2.4, b[1]], [b[0], yb + 2, b[1] - 3], [a[0], ya + 2, a[1] - 3], shade(STONE, 0.86));
  }
  if (fine) for (let k = 0; k < 90; k++) {
    const a = jitter(k * 3) * TAU, d = FLAT + 8 + (rim(a) - FLAT - 12) * jitter(k * 5 + 1), [x, z] = [C[0] + d * Math.sin(a), C[1] + d * Math.cos(a)];
    if (x > -52 && x < 72 && z > -34 && z < 88) continue;         // davanti alle opere la rocca resta scoperta
    tree(p, [x, drop(d, a) - 2, z], 8 + jitter(k) * 5, 3.4, shade(PINE, 0.85 + jitter(k * 11) * 0.35));
  }
}, { turned: true });
