// Cavalli, elefanti e mezzi delle sei epoche. Modelli originali del progetto, foggia generale dell'epoca e non di un esemplare preciso.
// Tinte: COAT il mantello del cavallo o la vernice del mezzo, TRIM criniera e zampe, MARK gualdrappe e bande, col colore della potenza.
import { ELE, ELEPHANT_BONES, H, HORSE_BONES } from "./rig.js";
import { COAT, MARK, Model, TRIM, ball, bar, box, loft, rod, sheet } from "./shape.js";

const W = "#ffffff", IRON = "#8d949b", STEEL = "#c3c9cf", LEATHER = "#5a3a22", BRASS = "#d9a63f", DARK = "#26221f", HOOF = "#1d1712";
const HIDE = { mat: COAT, gloss: 0.35 };

// Tronco del cavallo a sezioni: [z, mezza larghezza, mezza altezza, 0, quota]
const TRUNK = [[-0.86, 0.07, 0.09, 0, 0.05], [-0.78, 0.19, 0.22, 0, 0.02], [-0.55, 0.265, 0.285, 0, 0.0], [-0.15, 0.27, 0.285, 0, -0.045], [0.2, 0.26, 0.29, 0, -0.04], [0.5, 0.235, 0.285, 0, 0.0], [0.7, 0.16, 0.22, 0, 0.03], [0.78, 0.07, 0.1, 0, 0.05]];
function trunk(z) {
  const k = Math.max(1, TRUNK.findIndex(r => r[0] >= z)), a = TRUNK[k - 1], b = TRUNK[k], t = (z - a[0]) / (b[0] - a[0]);
  return [1, 2, 4].map(c => a[c] + (b[c] - a[c]) * t);
}
// Panno steso sul dorso fra z0 e z1, fino all'angolo wide da una parte e dall'altra (0 = in cima), grow metri sopra il pelo
const drape = (z0, z1, wide, grow, nu = 12, nv = 3) => sheet((u, v) => { const z = z0 + (z1 - z0) * v, a = (u - 0.5) * 2 * wide, [w, h, y] = trunk(z); return [Math.sin(a) * (w + grow), y + Math.cos(a) * (h + grow), z]; }, nu, nv);

const saddle = m => m.add(H.body, loft([[-0.34, 0.12, 0.06, 0, 0.29], [-0.26, 0.16, 0.05, 0, 0.27], [0.06, 0.15, 0.05, 0, 0.262], [0.15, 0.1, 0.07, 0, 0.3]], 10, "z"), LEATHER, { gloss: 0.3 });
const girth = (m, z) => m.add(H.body, loft([[z - 0.03, ...trunk(z).slice(0, 2).map(v => v + 0.01), 0, trunk(z)[2]], [z + 0.03, ...trunk(z).slice(0, 2).map(v => v + 0.01), 0, trunk(z)[2]]], 14, "z"), LEATHER);
// staffe: dove poggiano i piedi della posa ride
const stirrups = m => { for (const s of [-1, 1]) { m.add(H.body, bar([s * 0.27, 0.12, 0.0], [s * 0.36, -0.22, 0.12], 0.011, 0.011, 4), LEATHER); m.add(H.body, box(0.11, 0.018, 0.06), IRON, { at: [s * 0.36, -0.245, 0.13], gloss: 0.7 }); } };
const TACK = {
  antica(m) { m.add(H.body, drape(-0.42, 0.24, 1.75, 0.022), W, { mat: MARK }); girth(m, 0.1); },      // solo una coperta: né sella né staffe
  tarda(m) { m.add(H.body, drape(-0.5, 0.26, 1.7, 0.02), W, { mat: MARK }); girth(m, 0.1); saddle(m); },
  medievale(m) {
    // gualdrappa fino al ginocchio, aperta davanti, e testiera di ferro
    const c = { mat: MARK, flex: (x, y) => Math.max(0, -y) * 0.05 };
    m.add(H.body, sheet((u, v) => {
      const s = (u - 0.5) * 2, z = -0.8 + 1.5 * v, [w, h, y] = trunk(z), q = Math.abs(s), low = Math.max(0, (q - 0.5) * 2), a = Math.min(q, 0.5) * Math.PI;
      return [Math.sign(s) * (Math.sin(a) * (w + 0.035) + 0.07 * low + 0.012 * Math.sin(v * 30) * low), y + Math.cos(a) * (h + 0.03) - low * (0.62 + y), z + (v - 0.5) * 0.5 * low];
    }, 16, 9), W, c);
    m.add(H.body, sheet((u, v) => { const s = (u - 0.5) * 2; return [s * (0.2 + 0.15 * v), 0.24 - v * 0.86, -0.82 - 0.17 * v - 0.05 * (1 - s * s)]; }, 6, 4), W, c);
    for (const s of [-1, 1]) m.add(H.body, sheet((u, v) => [s * (0.05 + u * (0.16 + 0.13 * v)), 0.14 - v * 0.76, 0.8 + 0.13 * v - 0.12 * u * u], 3, 4), W, c);
    m.add(H.neck, loft([[-0.12, 0.2, 0.28, 0, -0.02], [0.2, 0.145, 0.215, 0, -0.01], [0.5, 0.11, 0.16], [0.68, 0.098, 0.13]], 12), W, { mat: MARK });
    m.add(H.head, sheet((u, v) => [(u - 0.5) * (0.15 - 0.05 * v), 0.135 - 0.06 * v - 0.12 * (u - 0.5) ** 2 * 4 * 0.4, -0.02 + v * 0.42], 4, 3), STEEL, { gloss: 1 });
    saddle(m); m.add(H.body, box(0.24, 0.17, 0.04), LEATHER, { at: [0, 0.38, -0.33], rx: -0.2 }); m.add(H.body, box(0.2, 0.13, 0.04), LEATHER, { at: [0, 0.36, 0.17], rx: 0.15 }); stirrups(m);
  },
  moderna(m) { m.add(H.body, drape(-0.68, 0.3, 2.1, 0.02), W, { mat: MARK }); girth(m, 0.1); saddle(m); stirrups(m); for (const s of [-1, 1]) m.add(H.body, bar([s * 0.17, 0.28, 0.2], [s * 0.29, -0.02, 0.32], 0.05, 0.035, 8), LEATHER, { gloss: 0.3 }); },
  ottocento(m) {
    m.add(H.body, drape(-0.62, 0.22, 1.75, 0.018), W, { mat: MARK }); m.add(H.body, drape(-0.645, -0.6, 1.76, 0.024, 12, 1), "#efe9da");
    girth(m, 0.1); saddle(m); stirrups(m); m.add(H.body, bar([-0.24, 0.32, -0.42], [0.24, 0.32, -0.42], 0.065, 0.065, 9), W, { mat: MARK });
  },
};
export function horse(era) {
  const m = new Model(HORSE_BONES);
  m.add(H.body, loft(TRUNK, 14, "z"), W, HIDE);
  m.add(H.neck, loft([[-0.16, 0.15, 0.24, 0, -0.03], [0.1, 0.125, 0.2, 0, -0.01], [0.42, 0.09, 0.145], [0.72, 0.075, 0.11], [0.8, 0.05, 0.07]], 11), W, HIDE);
  m.add(H.neck, sheet((u, v) => [0.01 - v * 0.06, -0.05 + u * 0.8 - v * 0.03, -0.2 + 0.12 * Math.sqrt(u) - v * 0.065], 8, 2), W, { mat: TRIM, flex: 0.05 });
  m.add(H.head, loft([[-0.06, 0.07, 0.1], [0.08, 0.085, 0.12], [0.24, 0.068, 0.092], [0.42, 0.05, 0.062], [0.5, 0.046, 0.055], [0.54, 0.025, 0.03]], 10, "z"), W, HIDE);
  for (const s of [-1, 1]) {
    m.add(H.head, loft([[0.06, 0.03, 0.018, s * 0.05, -0.02], [0.13, 0.022, 0.014, s * 0.055, -0.02], [0.2, 0.002, 0.002, s * 0.05, -0.01]], 6), W, HIDE);
    m.add(H.head, ball(0.012, 0.016, 0.018, 6, 4), "#120d0a", { at: [s * 0.08, 0.03, 0.12], gloss: 1.2 });
    m.add(H.head, bar([s * 0.055, -0.02, 0.44], [s * 0.09, 0.05, 0.0], 0.008, 0.008, 4), LEATHER);
    m.add(H.neck, bar([s * 0.075, 0.62, 0.17], [s * 0.1, 0.02, -0.06], 0.007, 0.007, 4), LEATHER);      // redini
  }
  m.add(H.head, loft([[0.4, 0.054, 0.066], [0.425, 0.053, 0.064]], 10, "z"), LEATHER);
  TACK[era](m);
  for (const [front, legs] of [[true, [H.fl, H.fr]], [false, [H.hl, H.hr]]]) for (const b of legs) {
    m.add(b, loft(front ? [[0.16, 0.08, 0.13], [-0.05, 0.085, 0.115], [-0.3, 0.056, 0.07], [-0.53, 0.044, 0.052]] : [[0.2, 0.1, 0.17], [-0.02, 0.105, 0.17], [-0.28, 0.066, 0.092], [-0.53, 0.046, 0.058]], 9), W, HIDE);
    m.add(b + 1, loft([[0.03, 0.045, 0.058], [-0.12, 0.034, 0.041], [-0.38, 0.03, 0.036], [-0.47, 0.04, 0.046]], 8), W, { mat: TRIM, gloss: 0.2 });
    m.add(b + 1, loft([[-0.45, 0.045, 0.05], [-0.56, 0.058, 0.066, 0, 0.012]], 8), HOOF);
  }
  m.add(H.tail, loft([[0.02, 0.035, 0.035], [-0.2, 0.06, 0.055], [-0.55, 0.06, 0.05], [-0.8, 0.012, 0.012]], 8), W, { mat: TRIM, flex: (x, y) => Math.max(0, -y) * 0.09 });
  return m;
}

// Elefante da guerra: gualdrappa e frontale, senza torre
export function elephant() {
  const m = new Model(ELEPHANT_BONES), G = "#85796e", D = "#6f645a", S = { gloss: 0.12 };
  const wrinkled = (x, y, z) => (Math.sin(y * 23 + x * 5) + Math.sin(z * 17 - y * 6) > 1.1 ? D : G);
  const TORSO = [[-1.45, 0.16, 0.2, 0, 0.02], [-1.32, 0.42, 0.52, 0, 0.02], [-0.9, 0.66, 0.74, 0, 0.0], [-0.2, 0.74, 0.8, 0, -0.03], [0.5, 0.68, 0.78, 0, 0.0], [1.0, 0.5, 0.64, 0, 0.12], [1.3, 0.3, 0.42, 0, 0.2]];
  m.add(ELE.body, loft(TORSO, 16, "z"), wrinkled, S);
  const at = z => { const k = Math.max(1, TORSO.findIndex(r => r[0] >= z)), a = TORSO[k - 1], b = TORSO[k], t = (z - a[0]) / (b[0] - a[0]); return [1, 2, 4].map(c => a[c] + (b[c] - a[c]) * t); };
  const cloth = (z0, z1, wide, grow, nv) => sheet((u, v) => { const z = z0 + (z1 - z0) * v, a = (u - 0.5) * 2 * wide, [w, h, y] = at(z); return [Math.sin(a) * (w + grow), y + Math.cos(a) * (h + grow), z]; }, 14, nv);
  m.add(ELE.body, cloth(-0.95, 0.55, 1.75, 0.03, 5), W, { mat: MARK }); m.add(ELE.body, cloth(-0.99, -0.9, 1.77, 0.038, 1), BRASS); m.add(ELE.body, cloth(0.5, 0.59, 1.77, 0.038, 1), BRASS);
  // testa: fronte alta, orecchie, zanne
  m.add(ELE.head, loft([[-0.35, 0.3, 0.36, 0, 0.0], [0.05, 0.4, 0.46, 0, 0.04], [0.35, 0.36, 0.42, 0, 0.02], [0.6, 0.22, 0.3, 0, -0.08], [0.7, 0.13, 0.18, 0, -0.14]], 13, "z"), wrinkled, S);
  m.add(ELE.head, sheet((u, v) => { const s = (u - 0.5) * 2; return [s * 0.27, 0.44 - v * 0.42, 0.4 + v * 0.24 - 0.12 * s * s + 0.05 * Math.sin(v * 3)]; }, 5, 3), W, { mat: MARK });
  for (const s of [-1, 1]) {
    m.add(ELE.head, sheet((u, v) => { const a = v * Math.PI, w = 0.1 + 0.52 * Math.sin(a) ** 0.7; return [s * (0.36 + u * w * 0.62), 0.4 - v * 0.95 + 0.08 * u, 0.05 - u * w * 0.75 + 0.05 * Math.sin(u * 5)]; }, 4, 6), wrinkled, { flex: 0.03 });
    m.add(ELE.head, ball(0.03, 0.035, 0.03, 6, 4), "#120d0a", { at: [s * 0.335, 0.1, 0.4], gloss: 1.2 });
    const P = [[0.2, -0.2, 0.52], [0.26, -0.42, 0.78], [0.25, -0.45, 1.06], [0.2, -0.33, 1.3]].map(([x, y, z]) => [s * x, y, z]);
    for (let k = 0; k < 3; k++) m.add(ELE.head, bar(P[k], P[k + 1], 0.055 - k * 0.013, k < 2 ? 0.042 - k * 0.013 : 0.004, 7), "#efe6cf", { gloss: 0.5 });
  }
  m.add(ELE.trunk, loft([[0.08, 0.17, 0.18], [-0.3, 0.14, 0.145], [-0.72, 0.1, 0.105]], 10), wrinkled, S);
  m.add(ELE.tip, loft([[0.04, 0.1, 0.105], [-0.3, 0.085, 0.085], [-0.7, 0.06, 0.06], [-0.74, 0.03, 0.03]], 9), wrinkled, S);
  for (const [b, k] of [[ELE.fl, 1], [ELE.fr, 1], [ELE.hl, 1.06], [ELE.hr, 1.06]]) {
    m.add(b, loft([[0.25, 0.2 * k, 0.27 * k], [-0.1, 0.22 * k, 0.26 * k], [-0.5, 0.175, 0.19], [-0.76, 0.165, 0.175]], 11), wrinkled, S);
    m.add(b + 1, loft([[0.08, 0.16, 0.17], [-0.3, 0.155, 0.16], [-0.6, 0.18, 0.19], [-0.7, 0.2, 0.215], [-0.74, 0.19, 0.2]], 11), wrinkled, S);
    for (const s of [-1, 0, 1]) m.add(b + 1, ball(0.045, 0.045, 0.025, 5, 3), "#c9bda6", { at: [s * 0.09, -0.69, 0.2 - Math.abs(s) * 0.025] });
  }
  m.add(ELE.tail, bar([0, 0, 0], [0, -0.85, 0], 0.045, 0.02, 6), D); m.add(ELE.tail, loft([[-0.82, 0.03, 0.03], [-1.05, 0.04, 0.03], [-1.15, 0.01, 0.01]], 6), "#2b2420", { flex: 0.04 });
  return m;
}

// Cannone. Ossa: affusto, ruote, canna, calcatoio (l'asta lungo z, nel pugno del servente). Dal 1914 lo scudo e la culatta, senza calcatoio.
export const WHEEL = 0.62, BORE = 0.82;                    // raggio delle ruote e quota della canna, m
export function cannon(modern) {
  const m = new Model(modern ? 3 : 4), wood = modern ? W : "#6b5b3a", paint = modern ? { mat: COAT } : {};
  for (const s of [-1, 1]) {
    // ruote: cerchio di ferro, gavello, dieci razze
    for (const [r, w, color] of [[WHEEL, 0.04, "#4a3a28"], [WHEEL - 0.08, 0.04, "#6d573c"]]) m.add(1, sheet((u, v) => { const a = u * Math.PI * 2; return [s * 0.62 + (v - 0.5) * 2 * w, Math.sin(a) * r, Math.cos(a) * r]; }, 20, 1), color);
    for (const f of [-1, 1]) m.add(1, sheet((u, v) => { const a = u * Math.PI * 2, r = WHEEL - 0.08 * v; return [s * 0.62 + f * 0.04, Math.sin(a) * r, Math.cos(a) * r]; }, 20, 1), "#5a4630");
    m.add(1, rod(0.085, 0.085, 0.18, 8).rotateZ(Math.PI / 2), IRON, { at: [s * 0.62, 0, 0] });
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; m.add(1, bar([s * 0.62, 0, 0], [s * 0.62, Math.sin(a) * (WHEEL - 0.06), Math.cos(a) * (WHEEL - 0.06)], 0.026, 0.021, 5), "#6d573c"); }
    m.add(0, loft([[-1.75, 0.05, 0.07, s * 0.09, 0.1], [-0.4, 0.05, 0.11, s * 0.17, 0.58], [0.25, 0.05, 0.12, s * 0.19, 0.72]], 6, "z"), wood, paint);
  }
  m.add(0, bar([-0.6, WHEEL, 0], [0.6, WHEEL, 0], 0.045), IRON); m.add(0, box(0.3, 0.08, 0.1), IRON, { at: [0, 0.14, -1.6] });
  m.add(0, box(0.32, 0.06, 0.35), wood, { ...paint, at: [0, 0.44, -0.75], rx: -0.33 });
  if (modern) {
    m.add(0, sheet((u, v) => { const s = (u - 0.5) * 2; return [s * 0.52, 0.42 + v * 0.92, 0.2 - 0.12 * v - 0.1 * s * s]; }, 6, 3), W, { mat: COAT });
    m.add(0, sheet((u, v) => { const s = (u - 0.5) * 2; return [s * 0.52, 1.25 + v * 0.09, 0.085 - 0.012 * v - 0.1 * s * s]; }, 6, 1), W, { mat: MARK });
    m.add(2, loft([[-0.5, 0.09, 0.1], [-0.3, 0.095, 0.1], [-0.28, 0.066, 0.066], [0.5, 0.055, 0.055], [1.55, 0.045, 0.045], [1.6, 0.058, 0.058], [1.68, 0.055, 0.055], [1.68, 0.034, 0.034], [1.55, 0.03, 0.03]], 12, "z"), "#7d837f", { gloss: 0.5 });
    m.add(2, loft([[-0.35, 0.06, 0.05, 0, -0.11], [0.75, 0.055, 0.045, 0, -0.11]], 9, "z"), W, { mat: COAT }); m.add(2, bar([0.09, 0.02, -0.44], [0.2, 0.08, -0.44], 0.014), IRON, { gloss: 0.6 });
    return m;
  }
  m.add(2, loft([[-0.62, 0.02, 0.02], [-0.58, 0.06, 0.06], [-0.5, 0.05, 0.05], [-0.46, 0.145, 0.145], [-0.42, 0.15, 0.15], [-0.4, 0.138, 0.138], [-0.1, 0.13, 0.13], [-0.07, 0.137, 0.137], [-0.04, 0.128, 0.128], [0.5, 0.105, 0.105], [0.98, 0.088, 0.088], [1.02, 0.115, 0.115], [1.1, 0.108, 0.108], [1.1, 0.06, 0.06], [0.95, 0.05, 0.05]], 13, "z"), "#b98438", { gloss: 1 });
  m.add(2, bar([-0.2, 0, 0], [0.2, 0, 0], 0.045, 0.045, 8), "#b98438", { gloss: 1 });
  m.add(3, bar([0, 0, -0.7], [0, 0, 1.15], 0.02, 0.02, 6), "#9a7748"); m.add(3, loft([[1.1, 0.045, 0.045], [1.14, 0.056, 0.056], [1.32, 0.056, 0.056], [1.35, 0.045, 0.045]], 9, "z"), "#d9ceb2"); m.add(3, loft([[-0.82, 0.05, 0.05], [-0.7, 0.05, 0.05]], 8, "z"), "#6b5b3a");
  return m;
}

// Mitragliatrice raffreddata ad acqua su treppiede. Ossa: treppiede, arma; l'asse dell'arma sta a NEST metri dal suolo e le
// impugnature a GRIPS metri dietro il perno.
export const NEST = 0.6, GRIPS = 0.5;
export function nest() {
  const m = new Model(2);
  for (const [x, z] of [[-0.42, 0.42], [0.42, 0.42], [0, -0.62]]) m.add(0, bar([0, NEST - 0.12, 0], [x, 0.02, z], 0.026, 0.02), W, { mat: COAT });
  m.add(0, rod(0.05, 0.065, 0.16, 9), IRON, { at: [0, NEST - 0.12, 0], gloss: 0.4 });
  m.add(1, box(0.1, 0.17, 0.42), IRON, { at: [0, 0, -0.18], gloss: 0.5 });
  m.add(1, loft([[0.03, 0.04, 0.04], [0.05, 0.062, 0.062], [0.62, 0.062, 0.062], [0.64, 0.03, 0.03], [0.76, 0.018, 0.018], [0.8, 0.03, 0.03]], 12, "z"), W, { mat: COAT, gloss: 0.3 });
  for (const s of [-1, 1]) { m.add(1, bar([s * 0.08, -0.07, -GRIPS], [s * 0.08, 0.07, -GRIPS], 0.017, 0.017, 7), "#5a3a22"); for (const y of [-0.06, 0.06]) m.add(1, bar([s * 0.03, y, -0.38], [s * 0.08, y, -GRIPS], 0.009, 0.009, 5), IRON); }
  // cassetta e nastro, dal lato del secondo servente
  m.add(0, box(0.12, 0.2, 0.3), W, { mat: COAT, at: [0.42, 0.1, -0.1] }); m.add(1, sheet((u, v) => [0.05 + u * 0.34, 0.02 - 0.36 * u * u, -0.16 + (v - 0.5) * 0.07], 6, 1), BRASS, { gloss: 0.7 });
  return m;
}

// Carro medio della seconda guerra mondiale, foggia generica. Ossa: scafo, torretta.
export const TURRET = [0, 1.62, 0.15], MUZZLE = 3.1;     // perno della torretta sopra il suolo; bocca del cannone davanti al perno, m
export function tank() {
  const m = new Model(2), P = { mat: COAT, gloss: 0.12 };
  const hull = (w, list, color, o) => {
    const n = list.length;
     for (const s of [-1, 1]) m.add(0, sheet((u, v) => { const p = list[Math.min(n - 1, Math.round(u * (n - 1)))]; return [s * w, p[1] + (p[2] - p[1]) * v, p[0]]; }, n - 1, 1), color, o);
    for (const c of [1, 2]) m.add(0, sheet((u, v) => { const p = list[Math.round(v * (n - 1))]; return [(u - 0.5) * 2 * w, p[c], p[0]]; }, 1, n - 1), color, o);
    for (const p of [list[0], list[n - 1]]) m.add(0, sheet((u, v) => [(u - 0.5) * 2 * w, p[1] + (p[2] - p[1]) * v, p[0]], 1, 1), color, o);
  };
  hull(0.85, [[-2.7, 0.75, 1.3], [-2.4, 0.45, 1.32], [2.3, 0.45, 1.32], [2.75, 0.75, 0.95]], W, P);
  hull(1.3, [[-2.65, 1.02, 1.36], [-2.5, 1.02, 1.42], [1.45, 1.02, 1.42], [2.35, 1.02, 1.05]], W, P);
  // cingoli e ruote
  const path = [[-2.55, 0.72], [-2.35, 0.98], [2.4, 0.98], [2.72, 0.76], [2.6, 0.48], [1.95, 0.06], [-1.9, 0.06], [-2.45, 0.42], [-2.55, 0.72]];
  for (const s of [-1, 1]) {
    for (let k = 0; k < path.length - 1; k++) { const [z0, y0] = path[k], [z1, y1] = path[k + 1], n = Math.max(1, Math.round(Math.hypot(z1 - z0, y1 - y0) / 0.34)), l = Math.hypot(z1 - z0, y1 - y0); for (let q = 0; q < n; q++) { const t = (q + 0.5) / n; m.add(0, box(0.42, 0.075, l / n * 0.86), "#3a3733", { at: [s * 1.09, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t], rx: -Math.atan2(y1 - y0, z1 - z0) }); } }
    for (let k = 0; k < 6; k++) { m.add(0, rod(0.29, 0.29, 0.3, 11).rotateZ(Math.PI / 2), "#4b4741", { at: [s * 1.1, 0.39, -1.8 + k * 0.74] }); m.add(0, rod(0.2, 0.2, 0.32, 9).rotateZ(Math.PI / 2), W, { ...P, at: [s * 1.1, 0.39, -1.8 + k * 0.74] }); }
    for (const [z, y] of [[2.42, 0.74], [-2.3, 0.72]]) m.add(0, rod(0.24, 0.24, 0.32, 9).rotateZ(Math.PI / 2), W, { ...P, at: [s * 1.1, y, z] });
    m.add(0, box(0.3, 0.16, 0.7), W, { ...P, at: [s * 1.1, 1.5, -1.9] });
    m.add(0, bar([s * 0.6, 1.05, -2.72], [s * 0.6, 1.05, -2.95], 0.07, 0.07, 8), "#2c2a28");
  }
  m.add(0, ball(0.11, 0.11, 0.11, 8, 5), "#3a3d3a", { at: [-0.55, 1.18, 2.05], gloss: 0.4 }); m.add(0, bar([-0.55, 1.18, 2.1], [-0.55, 1.18, 2.45], 0.025, 0.022), "#2c2e2c", { gloss: 0.5 });
  // torretta: banda nel colore della potenza, cupola, cannone
  m.add(1, loft([[-0.22, 0.8, 0.95], [0.12, 0.84, 0.98, 0, -0.02], [0.42, 0.7, 0.8, 0, -0.08], [0.5, 0.5, 0.58, 0, -0.1]], 16), W, P);
  m.add(1, loft([[0.0, 0.842, 0.985, 0, -0.01], [0.13, 0.85, 0.99, 0, -0.02]], 16), W, { mat: MARK });
  m.add(1, loft([[0.46, 0.27, 0.27, 0.28, -0.3], [0.62, 0.25, 0.25, 0.28, -0.3], [0.66, 0.15, 0.15, 0.28, -0.3]], 12), W, P);
  m.add(1, box(0.62, 0.42, 0.34), W, { ...P, at: [0, 0.12, 0.95] });
  m.add(1, loft([[1.05, 0.1, 0.1, 0, 0.12], [1.4, 0.085, 0.085, 0, 0.12], [1.45, 0.062, 0.062, 0, 0.12], [MUZZLE - 0.25, 0.052, 0.052, 0, 0.12], [MUZZLE - 0.23, 0.08, 0.08, 0, 0.12], [MUZZLE, 0.08, 0.08, 0, 0.12], [MUZZLE, 0.045, 0.045, 0, 0.12]], 11, "z"), W, P);
  return m;
}

// Biplano della prima guerra mondiale, foggia generica. Ossa: tutto, elica. Bande di tinta unita, senza insegne.
function biplane() {
  const m = new Model(2), LINEN = "#d8c79c", P = { gloss: 0.12 }, SPAN = 4.4;
  m.add(0, loft([[-3.6, 0.03, 0.12, 0, 0.12], [-2.0, 0.24, 0.27, 0, 0.05], [-0.4, 0.4, 0.44], [0.9, 0.42, 0.45], [1.5, 0.4, 0.42], [1.75, 0.2, 0.22]], 11, "z"), (x, y, z) => (z > 0.85 ? IRON : LINEN), P);
  const wing = (y, z, span) => { for (const s of [-1, 1]) for (const [from, to, mat] of [[0, 0.68, 0], [0.68, 0.94, MARK], [0.94, 1, 0]]) m.add(0, loft([[from * span, 0.05, 0.72, y + from * span * 0.03, z], [to * span, to === 1 ? 0.02 : 0.05, to === 1 ? 0.5 : 0.72, y + to * span * 0.03, z]], 10).rotateZ(-Math.PI / 2).scale(s, -1, 1), mat ? W : LINEN, { mat, ...P }); };
  wing(0.95, 0.62, SPAN); wing(-0.38, 0.3, SPAN * 0.94);
  for (const s of [-1, 1]) {
    for (const x of [1.7, 3.5]) for (const z of [0.05, 0.8]) m.add(0, bar([s * x, -0.33, z - 0.2], [s * x, 0.98, z + 0.12], 0.035, 0.035, 5), "#7a5b3a");
    for (const z of [0.2, 0.95]) m.add(0, bar([s * 0.3, 0.3, z], [s * 0.45, 0.95, z], 0.03, 0.03, 5), "#7a5b3a");
    m.add(0, bar([s * 0.3, -0.35, 0.85], [s * 0.75, -1.05, 0.95], 0.035, 0.035, 5), "#7a5b3a"); m.add(0, rod(0.32, 0.32, 0.1, 14).rotateZ(Math.PI / 2), DARK, { at: [s * 0.8, -1.05, 0.95] });
    m.add(0, sheet((u, v) => [s * u * 1.3, 0.16, -2.75 - v * (0.8 - 0.25 * u) + 0.2 * (1 - u)], 3, 1), LINEN, P);
  }
  m.add(0, bar([-0.8, -1.05, 0.95], [0.8, -1.05, 0.95], 0.03), IRON);
  m.add(0, sheet((u, v) => [0, 0.15 + v * 0.85 * Math.sin(0.35 + u * 2.2), -2.8 - u * 1.0], 5, 2), W, { mat: MARK });
  m.add(0, ball(0.13, 0.16, 0.14, 8, 6), LEATHER, { at: [0, 0.58, -0.45] }); m.add(0, sheet((u, v) => [(u - 0.5) * 0.4, 0.42 + v * 0.22, -0.12], 1, 1), "#b9cdd6", { gloss: 1 });
  m.add(1, ball(0.13, 0.13, 0.18, 8, 5), IRON, { gloss: 0.8 });
  for (const s of [-1, 1]) m.add(1, sheet((u, v) => [s * (0.05 + u * 1.15), (v - 0.5) * 0.2 * Math.sin(0.5 + u * 2.4), (v - 0.5) * 0.08 * s], 5, 1), "#6e4526", { gloss: 0.5 });
  return m;
}
// Monoplano ad ala bassa del 1936 e dopo, foggia generica: metallo, abitacolo chiuso, carrello rientrato. Ossa e bande come il biplano.
function monoplane() {
  const m = new Model(2), METAL = "#959a92", P = { gloss: 0.45 }, SPAN = 4.9, chord = k => 0.95 * Math.sqrt(1 - 0.72 * k * k);
  m.add(0, loft([[-3.7, 0.04, 0.1, 0, 0.16], [-2.2, 0.2, 0.27, 0, 0.1], [-0.6, 0.38, 0.46, 0, 0.02], [0.7, 0.42, 0.48], [1.35, 0.36, 0.4], [1.78, 0.16, 0.17]], 14, "z"), METAL, P);
  // ali rastremate, appena sollevate verso la punta
  for (const s of [-1, 1]) for (const [from, to, mat] of [[0, 0.35, 0], [0.35, 0.66, 0], [0.66, 0.86, MARK], [0.86, 0.95, 0], [0.95, 1, 0]]) {
    const ring = k => [k * SPAN, 0.12 - 0.08 * k, chord(k), -0.26 + k * SPAN * 0.1, 0.3];
    m.add(0, loft([ring(from), ring(to)], 12).rotateZ(-Math.PI / 2).scale(s, -1, 1), mat ? W : METAL, { mat, ...P });
  }
  for (const s of [-1, 1]) m.add(0, loft([[0, 0.05, 0.42, 0.2, -3.15], [1.1, 0.035, 0.32, 0.2, -3.2], [1.5, 0.015, 0.12, 0.2, -3.25]], 10).rotateZ(-Math.PI / 2).scale(s, -1, 1), METAL, P);
  m.add(0, loft([[0.2, 0.05, 0.5, 0, -3.15], [0.75, 0.04, 0.42, 0, -3.25], [1.15, 0.02, 0.2, 0, -3.35]], 10), W, { mat: MARK });
  // abitacolo e, sotto il muso, la presa d'aria
  m.add(0, loft([[-1.0, 0.05, 0.05, 0, 0.42], [-0.6, 0.22, 0.27, 0, 0.44], [0.05, 0.24, 0.32, 0, 0.45], [0.5, 0.06, 0.07, 0, 0.45]], 12, "z"), "#5d7480", { gloss: 1 });
  for (const z of [-0.45, -0.05]) m.add(0, loft([[z - 0.02, 0.245, 0.315, 0, 0.45], [z + 0.02, 0.245, 0.315, 0, 0.45]], 12, "z"), METAL, P);
  m.add(0, loft([[0.1, 0.1, 0.06, 0, -0.46], [0.9, 0.17, 0.12, 0, -0.44], [0.95, 0.12, 0.08, 0, -0.44]], 10, "z"), DARK);
  m.add(1, loft([[-0.12, 0.17, 0.17], [0.12, 0.13, 0.13], [0.34, 0.02, 0.02]], 12, "z"), IRON, { gloss: 0.6 });
  for (let k = 0; k < 3; k++) m.add(1, sheet((u, v) => [(v - 0.5) * 0.22 * Math.sin(0.5 + u * 2.3), 0.08 + u * 1.1, (v - 0.5) * 0.09], 5, 1).rotateZ(k * Math.PI * 2 / 3), DARK, { gloss: 0.5 });
  return m;
}
// L'aereo di quell'anno
export const plane = year => (year < 1936 ? biplane() : monoplane());
export const PROPELLER = 1.82;                             // m davanti al centro dell'aereo
