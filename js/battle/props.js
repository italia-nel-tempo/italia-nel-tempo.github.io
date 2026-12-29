// Le cose del campo che non sono uomini: erba, alberi, dardi, ponte.
import { Model, ball, bar, box, loft, sheet } from "./shape.js";

// Ciuffo d'erba
export function tuft() {
  const m = new Model(1);
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4, h = 0.22 + 0.2 * ((k * 37 % 10) / 10), x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1;
    m.add(0, sheet((u, v) => [x + (u - 0.5) * 0.045 * (1 - v) + Math.cos(a) * 0.12 * v * v, v * h, z + (u - 0.5) * 0.03 * (1 - v) + Math.sin(a) * 0.12 * v * v], 1, 2),
      (px, py) => (py > 0.12 ? "#98a055" : "#66773a"), { up: true, flex: (px, py) => py * 0.1 });
  }
  return m;
}

// Sposta i vertici di una forma liscia: una chioma mossa
function rough(g, k, s) {
  const p = g.attributes.position;
  for (let q = 0; q < p.count; q++) {
    const x = p.getX(q), y = p.getY(q), z = p.getZ(q);
    const d = 1 + k * (Math.sin(x * s + y * 2.1) * Math.sin(y * s * 0.8 + z * 1.7) + Math.sin(z * s * 1.3 + x));
    p.setXYZ(q, x * d, y, z * d);
  }
  g.computeVertexNormals();
  return g;
}
export function poplar() {
  const m = new Model(1), rings = [[0.9, 0.12, 0.12], [1.3, 0.5, 0.5], [1.9, 0.72, 0.72], [2.6, 0.88, 0.88], [3.3, 0.95, 0.95, 0.05], [4.1, 0.9, 0.9],
    [4.9, 0.84, 0.84, -0.05], [5.7, 0.72, 0.72], [6.5, 0.56, 0.56], [7.3, 0.38, 0.38], [8.4, 0.03, 0.03]];
  m.add(0, bar([0, -0.3, 0], [0, 2.4, 0], 0.16, 0.1), "#6b5138");
  m.add(0, rough(loft(rings, 13), 0.13, 5), (x, y, z) => (Math.sin(x * 9 + y * 3) + Math.sin(z * 8 - y * 4) > 0.2 ? "#8a9f56" : "#5f7f42"), { flex: (x, y) => y * 0.012 });
  return m;
}
export function oak() {
  const m = new Model(1);
  m.add(0, bar([0, -0.3, 0], [0.1, 1.9, 0], 0.2, 0.13), "#5f4731");
  for (const [x, y, z, r] of [[0, 3.1, 0, 1.5], [1.0, 2.6, 0.3, 1.05], [-0.9, 2.7, -0.3, 1.1], [0.1, 2.6, 0.95, 1.0], [0.1, 4.0, -0.2, 1.0]]) {
    m.add(0, rough(ball(r, r * 0.82, r, 13, 9), 0.09, 4), (px, py) => (py > 3 ? "#93a55a" : "#66834a"), { at: [x, y, z], flex: 0.03 });
  }
  return m;
}
// Spighe di grano in un ciuffo
export function wheat() {
  const m = new Model(1);
  for (let k = 0; k < 8; k++) {
    const a = k * 2.4, h = 0.62 + 0.2 * ((k * 37 % 10) / 10), r = 0.05 + 0.035 * k, x = Math.cos(a) * r, z = Math.sin(a) * r, o = { up: true, flex: (px, py) => py * 0.07 };
    m.add(0, sheet((u, v) => [x + (u - 0.5) * 0.02, v * h, z + (u - 0.5) * 0.015], 1, 1), (px, py) => (py > 0.2 ? "#cdb060" : "#9a9148"), o);
    m.add(0, loft([[h - 0.02, 0.012, 0.012, x, z], [h + 0.06, 0.02, 0.02, x + 0.01, z], [h + 0.16, 0.002, 0.002, x + 0.03, z]], 4), "#dcbb62", o);
  }
  return m;
}
// Stoppie: gli steli tagliati di un campo mietuto
export function stubble() {
  const m = new Model(1);
  for (let k = 0; k < 9; k++) {
    const a = k * 2.4, h = 0.13 + 0.07 * ((k * 37 % 10) / 10), r = 0.05 + 0.035 * k, x = Math.cos(a) * r, z = Math.sin(a) * r;
    m.add(0, sheet((u, v) => [x + (u - 0.5) * 0.028 + v * 0.03 * Math.cos(a), v * h, z + (u - 0.5) * 0.02], 1, 1), (px, py) => (py > 0.08 ? "#b9a273" : "#8f7f55"), { up: true });
  }
  return m;
}
export function pine() {
  const m = new Model(1);
  m.add(0, bar([0, -0.3, 0], [0, 2.2, 0], 0.17, 0.12), "#5b4532");
  for (const [y, r, h] of [[1.1, 1.5, 2.2], [2.3, 1.25, 2.1], [3.5, 0.95, 1.9], [4.7, 0.62, 1.8]]) m.add(0, rough(loft([[y, r * 0.75, r * 0.75], [y + 0.15, r, r], [y + h * 0.5, r * 0.5, r * 0.5], [y + h, 0.02, 0.02]], 13), 0.12, 6), (px, py) => (py > y + 0.4 ? "#4f7a4a" : "#3c6140"), { flex: (px, py) => py * 0.006 });
  return m;
}
export function bush() {
  const m = new Model(1);
  for (const [x, y, z, r] of [[0, 0.5, 0, 0.75], [0.6, 0.38, 0.2, 0.52], [-0.55, 0.4, -0.1, 0.55], [0.1, 0.36, 0.55, 0.5]]) m.add(0, rough(ball(r, r * 0.78, r, 11, 7), 0.11, 7), (px, py) => (py > 0.6 ? "#8b9a56" : "#667a45"), { at: [x, y, z], flex: 0.02 });
  return m;
}
export function rock() {
  const m = new Model(1);
  for (const [x, z, a, b, c, t] of [[0, 0, 0.95, 0.75, 0.8, 0.2], [0.95, 0.35, 0.5, 0.42, 0.55, 0.9], [-0.75, 0.5, 0.42, 0.3, 0.36, 0.5]]) {
    const g = rough(ball(a, b, c, 7, 5), 0.16, 4).toNonIndexed(); g.computeVertexNormals();
    m.add(0, g, (px, py) => (py > b * 0.5 ? "#a49c8c" : "#857d70"), { at: [x, b * 0.35, z], ry: t, rz: t * 0.3 });
  }
  return m;
}
// Giavellotto, con la punta a +z
export function dart() {
  const m = new Model(1);
  m.add(0, bar([0, 0, -0.6], [0, 0, 0.6], 0.012), "#9a7748");
  m.add(0, loft([[0.55, 0.014, 0.014], [0.62, 0.008, 0.028], [0.76, 0.001, 0.001]], 5, "z"), "#e6ebef", { gloss: 1.2 });
  return m;
}
// Dardo di balestra o freccia, con la punta a +z
export function bolt() {
  const m = new Model(1);
  m.add(0, bar([0, 0, -0.45], [0, 0, 0.4], 0.018), "#8a6238");
  m.add(0, loft([[0.38, 0.03, 0.03], [0.55, 0.002, 0.002]], 5, "z"), "#c3c9cf", { gloss: 1 });
  for (const a of [0, 1.57]) m.add(0, sheet((u, v) => [Math.cos(a) * (u - 0.5) * 0.16, Math.sin(a) * (u - 0.5) * 0.16, -0.45 + v * 0.18], 1, 1), "#efe9da");
  return m;
}

// Il ponte, lungo z: long = mezza lunghezza, wide = mezza larghezza
export function bridge(long, wide) {
  const m = new Model(1);
  for (let k = -5; k < 5; k++) {
    const z = (k + 0.5) * long / 5, y = deckOf(z, long);
    m.add(0, box(2 * wide, 0.5, long / 5 + 0.04), k % 2 ? "#b9ab8d" : "#b1a384", { at: [0, y - 0.25, z], rx: Math.atan((deckOf(z - 0.1, long) - deckOf(z + 0.1, long)) / 0.2) });
    for (const s of [-1, 1]) m.add(0, box(0.22, 0.55, long / 5 + 0.04), "#a08f70", { at: [s * wide, y + 0.2, z] });
  }
  return m;
}
// Quota del piano del ponte sopra il suolo, a z metri dal suo mezzo: una schiena d'asino, long = mezza lunghezza
export const deckOf = (z, long) => (Math.abs(z) >= long ? 0 : 0.9 * Math.cos(z / long * Math.PI / 2) ** 2 + 0.06);
