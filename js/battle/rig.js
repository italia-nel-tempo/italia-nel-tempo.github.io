// Scheletri e pose. Misure in metri, figura rivolta verso +z, la sua destra a −x. Una posa è un elenco di numeri
// (indici in Q); solve() ne ricava le matrici delle ossa, piegando gomiti e ginocchia perché mani e piedi arrivino al loro posto.
// Solo calcolo, senza three.js: le matrici finiscono in un Cast, che crowd.js sa disegnare.
import { TAU, apply, clamp, lerp, mat, mul, place, smooth } from "./util.js";

export const B = { pelvis: 0, chest: 1, head: 2, uarmL: 3, farmL: 4, handL: 5, uarmR: 6, farmR: 7, handR: 8, thighL: 9, shinL: 10, footL: 11,
  thighR: 12, shinR: 13, footR: 14, weapon: 15, skirt: 16, off: 17, stringUp: 18, stringDown: 19 };   // off = ciò che sta nella sinistra: scudo, arco
export const BONES = 18, ARCHER_BONES = 20;               // l'arciere ha in più le due metà della corda
export const Q = { px: 0, py: 1, pz: 2, pp: 3, pw: 4, pr: 5, sp: 6, sw: 7, sr: 8, hp: 9, hw: 10, rx: 11, ry: 12, rz: 13, dx: 14, dy: 15, dz: 16,
  lx: 17, ly: 18, lz: 19, lw: 20, flx: 21, fly: 22, flz: 23, flp: 24, frx: 25, fry: 26, frz: 27, frp: 28, fall: 29, dir: 30,
  ox: 31, oy: 32, oz: 33, draw: 34 };                       // verso di ciò che sta nella sinistra; quanto la corda segue la destra (0–1)
export const N = 35;
const HIP = 0.93, UA = 0.29, FA = 0.27, TH = 0.45, SH = 0.43, ANKLE = 0.08, FIST = 0.05;   // FIST = dal polso al centro del pugno, dove passa l'arma
export const BOW = { tip: 0.72, back: -0.13, brace: -0.2 };  // arco: mezza altezza, m dietro il pugno a cui stanno le punte e la corda a riposo
const HEEL = 0.08, TOE = 0.15;                            // tacco e punta della suola, dietro e davanti alla caviglia

// Le copie di un modello articolato, in numeri: ossa, tinte, stato e suolo di ognuna.
export class Cast {
  constructor(bones, capacity) {
    this.bones = bones; this.capacity = capacity; this.count = 0;
    this.width = bones * 3;                               // righe di matrice per copia
    this.data = new Float32Array(this.width * capacity * 4);
    this.tints = [0, 1, 2, 3].map(() => new Float32Array(capacity * 3));
    this.state = new Float32Array(capacity * 4);          // quanto si vede, quanto è scura, seme, ombra
    this.ground = new Float32Array(capacity * 3);
  }
  clear() { this.count = 0; }
  // Nuova copia con le sue tinte (COAT, LEGS, TRIM e MARK di shape.js); restituisce il suo numero
  add(a = [1, 1, 1], b = a, c = a, seed = 0, d = c) {
    if (this.count >= this.capacity) throw new Error("folla piena");
    const k = this.count++;
    [a, b, c, d].forEach((tint, q) => this.tints[q].set(tint, k * 3));
    this.state.set([1, 0, seed, 1], k * 4);
    return k;
  }
  setBone(k, bone, m) { this.data.set(m, (k * this.width + bone * 3) * 4); }
  getBone(k, bone, o) {
    const at = (k * this.width + bone * 3) * 4;
    for (let q = 0; q < 12; q++) o[q] = this.data[at + q];
    return o;
  }
  setState(k, alpha, dark, shadow = 1) { this.state[k * 4] = alpha; this.state[k * 4 + 1] = dark; this.state[k * 4 + 3] = shadow; }
  // Il suolo sotto la copia, dove cade l'ombra: y = a + gx·x + gz·z
  setGround(k, a, gx, gz) { this.ground[k * 3] = a; this.ground[k * 3 + 1] = gx; this.ground[k * 3 + 2] = gz; }
}

// Due ossa da un punto a un altro: o1 e o2 hanno l'asse −y lungo l'osso e z verso hint. Restituisce il punto raggiunto.
const E = [0, 0, 0], T = [0, 0, 0];
function limb(o1, o2, S, G, a, b, hx, hy, hz) {
  let dx = G[0] - S[0], dy = G[1] - S[1], dz = G[2] - S[2], d = Math.hypot(dx, dy, dz) || 1e-6;
  dx /= d; dy /= d; dz /= d;
  d = clamp(d, Math.abs(a - b) + 0.02, a + b - 0.002);
  const p = hx * dx + hy * dy + hz * dz;
  hx -= p * dx; hy -= p * dy; hz -= p * dz;
  const h = Math.hypot(hx, hy, hz) || 1e-6;
  hx /= h; hy /= h; hz /= h;
  const u = (a * a - b * b + d * d) / (2 * d), w = Math.sqrt(Math.max(0, a * a - u * u));
  E[0] = S[0] + dx * u + hx * w; E[1] = S[1] + dy * u + hy * w; E[2] = S[2] + dz * u + hz * w;
  T[0] = S[0] + dx * d; T[1] = S[1] + dy * d; T[2] = S[2] + dz * d;
  along(o1, S, E, hx, hy, hz);
  along(o2, E, T, hx, hy, hz);
  return T;
}
function along(o, A, C, hx, hy, hz) {
  let yx = A[0] - C[0], yy = A[1] - C[1], yz = A[2] - C[2];
  const l = Math.hypot(yx, yy, yz) || 1e-6; yx /= l; yy /= l; yz /= l;
  const p = hx * yx + hy * yy + hz * yz;
  let zx = hx - p * yx, zy = hy - p * yy, zz = hz - p * yz;
  const m = Math.hypot(zx, zy, zz) || 1e-6; zx /= m; zy /= m; zz /= m;
  o[0] = yy * zz - yz * zy; o[1] = yx; o[2] = zx; o[3] = A[0];
  o[4] = yz * zx - yx * zz; o[5] = yy; o[6] = zy; o[7] = A[1];
  o[8] = yx * zy - yy * zx; o[9] = yz; o[10] = zz; o[11] = A[2];
}
// Arma: z lungo la direzione d, y verso l'alto quanto si può
function aim(o, p, dx, dy, dz, ux, uy, uz) {
  const l = Math.hypot(dx, dy, dz) || 1e-6; dx /= l; dy /= l; dz /= l;
  const q = ux * dx + uy * dy + uz * dz;
  ux -= q * dx; uy -= q * dy; uz -= q * dz;
  const m = Math.hypot(ux, uy, uz) || 1e-6; ux /= m; uy /= m; uz /= m;
  o[0] = uy * dz - uz * dy; o[1] = ux; o[2] = dx; o[3] = p[0];
  o[4] = uz * dx - ux * dz; o[5] = uy; o[6] = dy; o[7] = p[1];
  o[8] = ux * dy - uy * dx; o[9] = uz; o[10] = dz; o[11] = p[2];
}

const L = Array.from({ length: ARCHER_BONES }, mat), M = mat(), F = mat(), K = mat(), S = [0, 0, 0], G = [0, 0, 0], D = [0, 0, 0], U = [0, 0, 0], W = [0, 0, 0], V = [0, 0, 0], HIDDEN = new Float64Array(12);
const rot = (m, x, y, z, o) => { o[0] = m[0] * x + m[1] * y + m[2] * z; o[1] = m[4] * x + m[5] * y + m[6] * z; o[2] = m[8] * x + m[9] * y + m[10] * z; return o; };

// Quota che la caviglia deve avere perché un piede inclinato di pitch non entri nel suolo
const above = pitch => ANKLE * Math.cos(pitch) + (pitch > 0 ? TOE : -HEEL) * Math.sin(pitch);
// Quanto la suola del piede f sta sotto lo zero nello spazio della matrice m
function sunk(m, f) {
  let low = 0;
  mul(M, m, f);
  for (const z of [-HEEL, TOE]) low = Math.min(low, -M[5] * ANKLE + M[6] * z + M[7]);
  return -low;
}

// Dove la sinistra, da una spalla in S, arriva a tenere l'arma m: a grip metri dalla destra, o più vicino se non ci arriva
function slide(S, m, low, grip) {
  const r = UA + FA + FIST - 0.01, x = m[3] - m[1] * low - S[0], y = m[7] - m[5] * low - S[1], z = m[11] - m[9] * low - S[2];
  const b = x * m[2] + y * m[6] + z * m[10], c = x * x + y * y + z * z - r * r, d = b * b - c;
  return d <= 0 || grip < 0 ? grip : Math.min(grip, Math.max(0.13, -b + Math.sqrt(d)));
}

// Mette la copia k della folla (Cast) nella posa q, con la figura appoggiata alla matrice world; grip = dove la mano
// sinistra tiene l'arma, lungo l'arma, e low = quanto sotto il suo asse; slope = [di fianco, in avanti], pendenza del suolo per
// chi sta in piedi; bare = senz'arma, open = senza ciò che sta nella sinistra. Lascia in solve.muzzle la punta dell'arma a
// distanza reach, in solve.weapon la matrice dell'arma.
export function solve(crowd, k, q, world, { grip = 0.42, low = 0, reach = 1, slope = null, bare = false, open = false } = {}) {
  const fall = q[Q.fall], [side, front] = slope ?? FLAT;
  place(L[0], q[Q.px], HIP + q[Q.py], q[Q.pz], q[Q.pp], q[Q.pw], q[Q.pr]);
  place(M, 0, 0.1, 0, q[Q.sp], q[Q.sw], q[Q.sr]); mul(L[1], L[0], M);
  place(M, 0, 0.45, 0.01, q[Q.hp], q[Q.hw], 0); mul(L[2], L[1], M);
  // braccio destro, arma, braccio sinistro: il pugno arriva al punto voluto, il polso sta FIST metri prima
  apply(L[1], -0.19, 0.38, 0, S); apply(L[1], q[Q.rx], q[Q.ry], q[Q.rz], G);
  rot(L[1], -0.75, -0.55, -0.65, D);
  const hand = limb(L[6], L[7], S, G, UA, FA + FIST, D[0], D[1], D[2]);
  W[0] = hand[0]; W[1] = hand[1]; W[2] = hand[2];
  rot(L[1], q[Q.dx], q[Q.dy], q[Q.dz], D);
  const steep = Math.abs(q[Q.dy]) > 0.9 * Math.hypot(q[Q.dx], q[Q.dy], q[Q.dz]);
  rot(L[1], 0, steep ? 0 : 1, steep ? -1 : 0, U);
  aim(L[15], W, D[0], D[1], D[2], U[0], U[1], U[2]);
  wrist(L[8], L[7], W);
  apply(L[1], 0.19, 0.38, 0, S); apply(L[1], q[Q.lx], q[Q.ly], q[Q.lz], G);
  const w = q[Q.lw];
  if (w > 0) { apply(L[15], 0, -low, slide(S, L[15], low, grip), U); for (let c = 0; c < 3; c++) G[c] = lerp(G[c], U[c], w); }
  rot(L[1], 0.75, -0.6, -0.55, D);
  const left = limb(L[3], L[4], S, G, UA, FA + FIST, D[0], D[1], D[2]);
  wrist(L[5], L[4], left);
  rot(L[1], q[Q.ox], q[Q.oy], q[Q.oz], D); rot(L[1], 0, 1, 0, U);
  aim(L[B.off], left, D[0], D[1], D[2], U[0], U[1], U[2]);
  if (crowd.bones > BONES) string(q[Q.draw]);
  // gambe
  for (const [x, t, f, o] of [[0.095, 9, Q.flx, 1], [-0.095, 12, Q.frx, -1]]) {
    apply(L[0], x, 0, 0, S);
    // chi cade in avanti distende i piedi
    const pitch = q[f + 3] + (q[Q.dir] > 0 ? 1.2 * clamp(fall) : 0), hill = fall ? 0 : clamp(side * q[f] + front * q[f + 2], -0.3, 0.3);
    G[0] = q[f]; G[1] = hill + (fall ? ANKLE + q[f + 1] : Math.max(ANKLE + q[f + 1], above(pitch))); G[2] = q[f + 2];
    const foot = limb(L[t], L[t + 1], S, G, TH, SH, 0.12 * o, 0.05, 1);
    place(L[t + 2], foot[0], foot[1], foot[2], pitch - (fall ? 0 : Math.atan(front)), 0.18 * o);
  }
  // falde: seguono il bacino e un poco le gambe
  const swing = clamp((q[Q.flz] + q[Q.frz]) * 0.35 - 0.05, -0.4, 0.4);
  place(M, 0, 0, 0, -swing * 0.6); mul(L[16], L[0], M);
  // caduta: tutto il corpo gira attorno ai piedi, e si posa sul pendio
  if (fall !== 0) {
    const a = fall * (1.5 * (q[Q.dir] < 0 ? -1 : 1) - Math.atan(front));
    place(F, 0, 0.08 * Math.min(1, fall), 0, a);
    F[7] += Math.max(sunk(F, L[B.footL]), sunk(F, L[B.footR]));
    mul(K, world, F);
  } else K.set(world);
  mul(solve.weapon, K, L[15]);
  for (let b = 0; b < crowd.bones; b++) { mul(M, K, L[b]); crowd.setBone(k, b, (bare && b === B.weapon) || (open && b >= B.off) ? HIDDEN : M); }
  apply(solve.weapon, 0, 0.02, reach, solve.muzzle);
}
solve.muzzle = [0, 0, 0]; solve.weapon = mat();
const FLAT = [0, 0];
// L'osso della mano: al polso, col verso dell'avambraccio, che finisce col pugno in p
function wrist(o, arm, p) { o.set(arm); o[3] = p[0] + arm[1] * FIST; o[7] = p[1] + arm[5] * FIST; o[11] = p[2] + arm[9] * FIST; }
// La corda dell'arco: due metà da una punta dell'arco al punto in cui la si tiene. Ogni metà è lunga 1 lungo y.
function string(draw) {
  const m = L[B.off], dx = W[0] - m[3], dy = W[1] - m[7], dz = W[2] - m[11];
  const mid = apply(m, draw * (m[0] * dx + m[4] * dy + m[8] * dz), draw * (m[1] * dx + m[5] * dy + m[9] * dz), lerp(BOW.brace, m[2] * dx + m[6] * dy + m[10] * dz, draw), V);
  for (const [b, y] of [[B.stringUp, BOW.tip], [B.stringDown, -BOW.tip]]) {
    const o = L[b], tip = apply(m, 0, y, BOW.back, U);
    o.set(m);
    for (let c = 0; c < 3; c++) { o[c * 4 + 1] = tip[c] - mid[c]; o[c * 4 + 3] = mid[c]; }
  }
}

// --- Pose. Ogni funzione scrive q dal tempo t dello stato (s) e dai campi di a, il combattente: seed (0–1), hold (chiave di
// HOLD), phase del passo in giri; raise = 0 arma puntata, 1 arma alzata; drift = passetti di chi si sposta senza camminare; kneel
// per aim e fire; dir e fallT per fall; bob, cut (−1 o 0–1), level (0–1, lancia in resta) e cheer per ride.
const set = (q, o) => { for (const k in o) q[Q[k]] = o[k]; };
const REST = { px: 0, py: -0.03, pz: 0, pp: 0, pw: 0, pr: 0, sp: 0.03, sw: 0, sr: 0, hp: 0, hw: 0, flx: 0.12, fly: 0, flz: 0.05, flp: 0, frx: -0.12, fry: 0, frz: -0.06, frp: 0, fall: 0, dir: 1, ox: 0.25, oy: 0.05, oz: 1, draw: 0 };
// Come si tiene l'arma: pugno destro (r), verso dell'arma (d), pugno sinistro (l), quanto la sinistra sta sull'arma (lw), verso
// di scudo o arco (o), nello spazio del petto. port = a riposo e in marcia, hip = pronto, aim = mira, up = esultanza.
const way = (r, d, l, lw = 0, o = [0.25, 0.05, 1], draw = 0) => ({ rx: r[0], ry: r[1], rz: r[2], dx: d[0], dy: d[1], dz: d[2], lx: l[0], ly: l[1], lz: l[2], lw, ox: o[0], oy: o[1], oz: o[2], draw });
const SIDE = [0.75, 0.05, 0.65];                           // lo scudo al fianco
const HOLD = {
  musket: {
    port: way([-0.12, 0.02, 0.2], [0.62, 0.95, 0.18], [0.1, 0.2, 0.3], 1), hip: way([-0.2, 0.02, 0.12], [0.12, 0.12, 1], [0.05, 0.1, 0.4], 1),
    aim: way([-0.13, 0.36, 0.2], [0.1, 0.02, 1], [0.05, 0.3, 0.5], 1), up: way([-0.22, 0.72, 0.12], [0.35, 1, 0.2], [0.32, 0.75, 0.05]),
  },
  crossbow: {
    port: way([-0.08, 0.05, 0.24], [0.35, -0.3, 1], [0.1, 0.1, 0.4], 1), hip: way([-0.14, 0.08, 0.16], [0.14, -0.1, 1], [0.05, 0.1, 0.4], 1),
    aim: way([-0.11, 0.36, 0.16], [0.1, 0.02, 1], [0.05, 0.3, 0.5], 1), up: way([-0.22, 0.72, 0.12], [0.35, 1, 0.2], [0.32, 0.75, 0.05]),
  },
  sword: {
    port: way([-0.28, 0.05, 0.26], [0.1, 0.9, 0.55], [0.14, 0.14, 0.34], 0, SIDE), hip: way([-0.3, 0.12, 0.22], [0.05, 0.85, 0.4], [0.1, 0.18, 0.4]),
    aim: way([-0.3, 0.3, 0.1], [0, 1, -0.2], [0.05, 0.26, 0.4]), up: way([-0.24, 0.82, 0.08], [0.1, 1, 0.1], [0.36, 0.3, 0.2], 0, SIDE),
  },
  gladius: {
    port: way([-0.28, 0, 0.2], [0.06, 0.55, 0.8], [0.14, 0.12, 0.34], 0, SIDE), hip: way([-0.32, 0.04, 0.1], [0.02, 0.28, 1], [0.18, 0.14, 0.36], 0, [0.12, 0.05, 1]),
    aim: way([-0.3, 0.3, 0.1], [0, 1, -0.2], [0.05, 0.26, 0.4]), up: way([-0.24, 0.82, 0.08], [0.1, 1, 0.1], [0.36, 0.3, 0.2], 0, SIDE),
  },
  spear: {
    port: way([-0.3, 0.06, 0.2], [-0.04, 1, 0.04], [0.14, 0.14, 0.34], 0, SIDE), hip: way([-0.32, 0.1, 0.08], [0.02, 0.05, 1], [0.24, 0.17, 0.34], 0, [0.12, 0.05, 1]),
    aim: way([-0.32, 0.1, 0.08], [0.02, 0.05, 1], [0.24, 0.17, 0.34]), up: way([-0.26, 0.6, 0.1], [0.05, 1, 0.05], [0.36, 0.3, 0.2], 0, SIDE),
  },
  pike: {
    port: way([-0.18, 0.02, 0.24], [0.04, 1, 0.02], [-0.1, 0.36, 0.26], 1), hip: way([-0.19, 0.04, -0.04], [0.1, 0.03, 1], [0.02, 0.1, 0.36], 1),
    aim: way([-0.19, 0.04, -0.04], [0.1, 0.03, 1], [0.02, 0.1, 0.36], 1), up: way([-0.2, 0.3, 0.24], [0.06, 1, 0.05], [-0.1, 0.62, 0.2], 1),
  },
  javelin: {
    port: way([-0.3, 0, 0.16], [0.05, 0.4, 1], [0.14, 0.12, 0.34], 0, SIDE), hip: way([-0.31, 0.2, 0.06], [0.06, 0.2, 1], [0.1, 0.16, 0.38]),
    aim: way([-0.36, 0.56, -0.2], [0.36, 0.2, 1], [0.24, 0.26, 0.38], 0, [0.6, 0.05, 0.8]), up: way([-0.24, 0.78, 0.08], [0.3, 0.5, 0.8], [0.36, 0.3, 0.2], 0, SIDE),
  },
  // il petto è di fianco al bersaglio: la sinistra tende l'arco, la destra sta alla guancia
  bow: {
    port: way([-0.16, -0.02, 0.22], [0.9, -0.4, 0.2], [0.28, 0, 0.22], 0, [0.3, -0.6, 0.8]), hip: way([-0.02, 0.04, 0.26], [0.86, -0.25, 0.45], [0.3, 0.02, 0.36], 0, [0.75, -0.3, 0.6], 0.6),
    aim: way([-0.09, 0.42, 0.1], [0.87, 0.1, 0.5], [0.6, 0.48, 0.37], 0, [0.87, 0.1, 0.5], 1), up: way([-0.24, 0.6, 0.15], [0.1, 1, 0.2], [0.36, 0.72, 0.1], 0, [0.2, 0.1, 1]),
  },
  flag: { port: way([-0.1, 0, 0.24], [0, 1, 0.16], [0.02, 0.2, 0.28], 1), up: way([-0.12, 0.32, 0.24], [0.1, 1, 0.1], [0.02, 0.4, 0.28], 1) },
  // serventi: calcatoio, mani libere, impugnature della mitragliatrice
  rammer: { port: way([-0.26, 0.02, 0.22], [0.05, 1, 0.1], [0.24, -0.08, 0.14]), hip: way([-0.2, 0.06, 0.16], [0.3, 0.3, 1], [0.05, 0.1, 0.4], 1), up: way([-0.24, 0.7, 0.1], [0.4, 1, 0.1], [0.34, 0.7, 0.08]) },
  empty: { port: way([-0.25, -0.12, 0.1], [0, -0.3, 1], [0.25, -0.12, 0.1]), hip: way([-0.2, 0, 0.36], [0, 0, 1], [0.2, 0, 0.36]), up: way([-0.3, 0.76, 0.06], [0, 1, 0], [0.3, 0.76, 0.06]) },
  handles: { port: way([-0.08, 0.1, 0.42], [0, 0, 1], [0.08, 0.1, 0.42]) },
};
HOLD.flag.hip = { ...HOLD.flag.port, dz: 0.45 }; HOLD.flag.aim = HOLD.flag.port;
HOLD.rammer.aim = HOLD.rammer.hip; HOLD.empty.aim = HOLD.empty.hip;
HOLD.handles.hip = HOLD.handles.aim = HOLD.handles.up = HOLD.handles.port;
const SHIELDED = ["sword", "gladius", "spear", "javelin"], LEVEL = ["gladius", "spear", "pike"];   // chi para con lo scudo; armi che restano puntate comunque si muova il petto
// Affondo: quanto vanno avanti il corpo e il pugno
const LUNGE = { gladius: [0.34, 0.36], spear: [0.3, 0.3], pike: [0.22, 0.26], musket: [0.3, 0.26] };
// L'arma e il suo uso nella mischia: grip, low, reach come in solve; fight = distanza a cui si combatte, m; attack = stato del colpo
export const ARMS = {
  sword: { reach: 0.86, fight: 1.4, attack: "slash" }, gladius: { reach: 0.62, fight: 1.35, attack: "thrust" }, spear: { reach: 1.3, fight: 2.05, attack: "thrust" },
  pike: { grip: 0.4, reach: 2.35, fight: 3, attack: "thrust" }, musket: { grip: 0.42, low: 0.03, reach: 1, fight: 2.2, attack: "thrust" }, crossbow: { grip: 0.3, low: 0.03, reach: 0.55, fight: 1.6, attack: "thrust" },
  javelin: { reach: 0.7, fight: 1.6, attack: "thrust" }, bow: { reach: 0.6, fight: 1.6, attack: "thrust" }, flag: { grip: -0.3, fight: 1.6 }, rammer: { grip: 0.4, reach: 0.8 }, empty: {}, handles: {},
};

const mixed = (q, a, b, t) => { for (const k in a) q[Q[k]] = lerp(a[k], b[k], t); };
// L'arma pronta, più o meno alzata
const grasp = (q, a) => { const h = HOLD[a.hold]; if (a.raise > 0) mixed(q, h.hip, h.port, a.raise); else set(q, h.hip); };
// Tiene la punta dov'è anche se il petto si inclina o gira
function steady(q, a) {
  if (!LEVEL.includes(a.hold)) return;
  const k = 1 - (a.raise ?? 0);
  q[Q.dy] += k * (q[Q.sp] + q[Q.pp]); q[Q.dx] -= k * (q[Q.pw] + q[Q.sw]);
}
// Di quanto va avanti la caviglia perché, col piede inclinato di p, la punta (p > 0) o il tacco restino fermi sul suolo
const pivot = p => (p > 0 ? TOE : -HEEL) * (1 - Math.cos(p)) + ANKLE * Math.sin(p);
// Quanto deve scendere il bacino perché un piede a long metri dal suo asse tocchi il suolo
export const stoop = long => ANKLE - HIP + Math.sqrt(Math.max(0, (TH + SH - 0.02) ** 2 - long * long));
// passo: phase in giri; stride = mezza ampiezza, lift = quanto si alza il piede. Per mezzo giro il piede sta fermo sul suolo: tocca
// col tacco e si stacca dalla punta.
function gait(q, phase, stride, lift) {
  const strike = -0.35 * Math.min(1, lift * 4), push = 0.8 * Math.min(1, lift * 4);
  for (const [f, o] of [[Q.flx, 0], [Q.frx, 0.5]]) {
    const u = (((phase + o) % 1) + 1) % 1, w = (u - 0.5) * 2, p = u < 0.06 ? strike * (1 - u / 0.06) : u < 0.34 ? 0 : u < 0.5 ? push * (u - 0.34) / 0.16 : lerp(push, strike, w);
    q[f] = f === Q.flx ? 0.09 : -0.09; q[f + 3] = p;
    if (u < 0.5) { q[f + 2] = stride * (1 - 4 * u) + pivot(p); q[f + 1] = 0; }
    else { q[f + 2] = -stride * Math.cos(w * Math.PI) + lerp(pivot(push), pivot(strike), smooth(0, 1, w)); q[f + 1] = Math.sin(w * Math.PI) * lift * (1.15 - w * 0.4); }
  }
}
export const STRIDE = { walk: 0.34, run: 0.52, drift: 0.12 };
// m fatti in un giro di passo, per stato: così il piede a terra non scivola
export const PACE = { walk: STRIDE.walk * 4, run: STRIDE.run * 4, drift: STRIDE.drift * 4 };
// Passetti di chi, pronto, si sposta di poco: drift = [quanto, di fianco, in avanti]
function shuffle(q, a) {
  const k = a.drift?.[0] ?? 0;
  if (k <= 0) return;
  for (const [f, o] of [[Q.flx, 0], [Q.frx, 0.5]]) {
    const u = (((a.phase + o) % 1) + 1) % 1, s = STRIDE.drift * (u < 0.5 ? 1 - 4 * u : -Math.cos((u - 0.5) * 2 * Math.PI)) * k;
    q[f] += s * a.drift[1]; q[f + 2] += s * a.drift[2]; q[f + 1] += u < 0.5 ? 0 : Math.sin((u - 0.5) * 2 * Math.PI) * 0.05 * k;
  }
}

// Quanto si alza il piede che fa un passo fra gli istanti a e b
const lift = (t, a, b) => 0.08 * Math.sin(clamp((t - a) / (b - a)) * Math.PI);
// Pronto, coi piedi larghi: da qui partono i colpi
function stance(q, t, a) {
  const s = Math.sin(t * 5 + a.seed * 20);
  set(q, REST); grasp(q, a);
  set(q, { py: -0.13 + s * 0.02, sp: 0.16, flx: 0.14, flz: 0.26, frx: -0.16, frz: -0.24, sw: -0.15, hp: -0.1 });
  if (a.hold === "bow") set(q, { pw: -0.5, sw: -0.3, hw: 0.7, sp: 0.05 });
  q[Q.rz] += s * 0.03; steady(q, a);
}

export const POSES = {
  idle(q, t, a) {
    const s = Math.sin(t * 1.9 + a.seed * 20);
    set(q, REST); set(q, HOLD[a.hold].port);
    q[Q.py] = -0.03 + s * 0.006; q[Q.sp] = 0.03 + s * 0.012; q[Q.hw] = 0.25 * Math.sin(t * 0.7 + a.seed * 40);
    q[Q.pr] = 0.02 * Math.sin(t * 0.8 + a.seed * 9);
    shuffle(q, a);
  },
  ready(q, t, a) { stance(q, t, a); shuffle(q, a); },
  walk(q, t, a) {
    set(q, REST); grasp(q, a); gait(q, a.phase, STRIDE.walk, 0.12);
    q[Q.py] = -0.06 + 0.025 * Math.cos(a.phase * 2 * TAU); q[Q.sp] = 0.1; q[Q.sw] = 0.1 * Math.sin(a.phase * TAU); q[Q.pw] = -0.08 * Math.sin(a.phase * TAU);
    steady(q, a);
  },
  run(q, t, a) {
    set(q, REST); grasp(q, a); gait(q, a.phase, STRIDE.run, 0.34);
    q[Q.py] = -0.09 + 0.06 * Math.cos(a.phase * 2 * TAU + 0.6); q[Q.pp] = 0.16; q[Q.sp] = 0.2; q[Q.hp] = -0.25;
    q[Q.sw] = 0.22 * Math.sin(a.phase * TAU); q[Q.pw] = -0.16 * Math.sin(a.phase * TAU); q[Q.ry] += 0.05 * Math.sin(a.phase * 2 * TAU); q[Q.pr] = 0.04 * Math.sin(a.phase * TAU);
    steady(q, a);
  },
  flee(q, t, a) {
    POSES.run(q, t, a);
    if (a.hold === "musket") set(q, { rx: -0.3, ry: -0.05, rz: 0.1 + 0.2 * Math.sin(a.phase * TAU), dx: 0.1, dy: 0.1, dz: 1, lw: 0, lx: 0.25, ly: 0.12, lz: 0.2 - 0.25 * Math.sin(a.phase * TAU) });
    q[Q.hw] = 0.9 * smooth(0.55, 0.9, Math.sin(t * 2.1 + a.seed * 30)); q[Q.sp] = 0.3;
  },
  aim(q, t, a) {
    const k = smooth(0, 0.35, t);
    set(q, REST); mixed(q, HOLD[a.hold].port, HOLD[a.hold].aim, k);
    set(q, { py: -0.07, flx: 0.1, flz: 0.24, frx: -0.14, frz: -0.2, pw: -0.35, sw: -0.1, sp: 0.06, hp: 0.05, hw: 0.38 });
    if (a.hold === "bow") set(q, { pw: -0.65, sw: -0.4 * k, hw: 0.9, sp: 0, hp: 0, py: -0.05 });
    if (a.hold === "javelin") set(q, { pw: -0.4 * k, sw: -0.45 * k, sp: 0.03 - 0.15 * k, hp: 0.1, hw: 0.75 * k, flz: 0.34, frz: -0.32, frp: 0.3 * k });
    if (a.hold === "handles") { set(q, { py: -0.46, pw: 0, sw: 0, sp: 0.2, hw: 0 }); const up = 0.44 * (a.slope?.[1] ?? 0); q[Q.ry] += up; q[Q.ly] += up; }      // le impugnature stanno 0,44 m più avanti, sul pendio
    if (a.kneel) set(q, { py: -0.42, flz: 0.34, frz: -0.34, frp: 1.0, fry: 0.04 });
  },
  fire(q, t, a) {
    POSES.aim(q, 1, a);
    if (a.hold === "bow") {                               // la corda parte, la destra resta indietro
      const k = smooth(0, 0.05, t);
      q[Q.draw] = 1 - k; q[Q.rx] -= 0.1 * k; q[Q.rz] -= 0.06 * k;
      return;
    }
    if (a.hold === "javelin") {                           // il braccio passa sopra la spalla e finisce avanti in basso
      const go = smooth(0, 0.16, t), low = smooth(0.14, 0.42, t);
      set(q, { pw: lerp(-0.4, 0.15, go), sw: lerp(-0.45, 0.4, go), sp: lerp(-0.12, 0.32, go), hw: lerp(0.75, -0.3, go), pz: 0.2 * go, rx: lerp(lerp(-0.36, -0.3, go), -0.02, low), ry: lerp(lerp(0.56, 0.6, go), 0.06, low), rz: lerp(lerp(-0.2, 0.42, go), 0.36, low), dx: lerp(0.36, -0.1, go) });
      return;
    }
    const k = Math.exp(-t * 9) * Math.min(1, t * 40);
    q[Q.rz] -= 0.12 * k; q[Q.dy] += 0.22 * k; q[Q.sp] -= 0.16 * k; q[Q.hp] -= 0.1 * k;
  },
  thrust(q, t, a) {                                      // affondo di baionetta o di punta, 0,7 s
    const back = smooth(0, 0.2, t) * (1 - smooth(0.2, 0.32, t)), go = smooth(0.2, 0.32, t) * (1 - smooth(0.44, 0.7, t)), [body, arm] = LUNGE[a.hold] ?? LUNGE.musket;
    stance(q, 0, a);
    set(q, HOLD[a.hold].hip);
    if (SHIELDED.includes(a.hold)) { q[Q.lz] -= 0.06 * go; q[Q.lx] += 0.06 * go; }
    q[Q.pz] = body * go - 0.1 * back; q[Q.flz] = 0.26 + 0.42 * go; q[Q.fly] = lift(t, 0.18, 0.34) + lift(t, 0.44, 0.7);
    q[Q.py] = -0.13 - 0.12 * go; q[Q.sp] = 0.16 + 0.26 * go - 0.12 * back; q[Q.sw] = -0.15 + 0.4 * go - (LEVEL.includes(a.hold) ? 0 : 0.2) * back; q[Q.frp] = 0.6 * go; q[Q.frz] = -0.24 + pivot(0.6 * go);
    q[Q.rz] += arm * go - 0.2 * back; q[Q.rx] += (q[Q.lw] && a.hold !== "pike" ? 0.1 : 0) * go - 0.05 * back; q[Q.ry] += 0.14 * go;
    if (LEVEL.includes(a.hold)) steady(q, { hold: a.hold }); else q[Q.dy] = lerp(0.12, 0.05, go);
    shuffle(q, a);
  },
  slash(q, t, a) {                                       // fendente dall'alto, 0,7 s
    const up = smooth(0, 0.22, t), down = smooth(0.22, 0.38, t), back = smooth(0.48, 0.7, t);
    stance(q, 0, a);
    const R = [-0.3, 0.12, 0.22], H = [-0.26, 0.68, -0.08], D0 = [0.05, 0.85, 0.4], DH = [-0.1, 0.55, -0.9], E1 = [0.1, 0.12, 0.5], DE = [0.45, -0.35, 1];
    for (let c = 0; c < 3; c++) {
      q[Q.rx + c] = lerp(lerp(lerp(R[c], H[c], up), E1[c], down), R[c], back);
      q[Q.dx + c] = lerp(lerp(lerp(D0[c], DH[c], up), DE[c], down), D0[c], back);
    }
    const go = down * (1 - back), over = 4 * down * (1 - down);
    q[Q.rx] -= 0.12 * over; q[Q.dy] += 0.9 * over; q[Q.dx] -= 0.2 * over;     // la lama passa sopra la spalla destra, non per la testa
    set(q, { lx: 0.1 + 0.14 * go, lz: 0.4 - 0.14 * go, ox: 0.25 + 0.5 * go });   // lo scudo lascia passare il colpo
    q[Q.sw] = -0.15 - 0.35 * up * (1 - down) + 0.5 * go; q[Q.sp] = 0.1 - 0.12 * up * (1 - down) + 0.3 * go;
    q[Q.pz] = 0.26 * go; q[Q.flz] = 0.26 + 0.28 * go; q[Q.fly] = lift(t, 0.2, 0.4) + lift(t, 0.48, 0.7); q[Q.py] = -0.13 - 0.08 * go;
    shuffle(q, a);
  },
  parry(q, t, a) {
    const k = smooth(0.05, 0.22, t) * (1 - smooth(0.45, 0.7, t));
    stance(q, 0, a);
    if (SHIELDED.includes(a.hold)) { q[Q.ly] += 0.2 * k; q[Q.lz] += 0.06 * k; if (a.hold !== "spear") q[Q.lx] -= 0.1 * k; q[Q.oy] += 0.15 * k; }
    else if (a.hold === "pike") { q[Q.dy] += 0.1 * k; q[Q.dx] += 0.08 * k; q[Q.ry] += 0.1 * k; }
    else { q[Q.dx] = lerp(0.12, 0.9, k); q[Q.dy] = lerp(0.12, 0.45, k); q[Q.ry] += 0.18 * k; q[Q.rz] += 0.14 * k; }
    q[Q.sp] = 0.16 - 0.28 * k; q[Q.pz] = -0.16 * k; q[Q.frz] = -0.24 - 0.2 * k;
    shuffle(q, a);
  },
  climb(q, t, a) {                                       // su per i pioli: mani e piedi alternati, il petto vicino alla scala
    const u = Math.sin(a.phase * TAU), v = Math.max(0, u), w = Math.max(0, -u);
    set(q, REST);
    set(q, { py: -0.16, sp: 0.12, hp: -0.35, pz: -0.04, lw: 0, lx: 0.2, ly: 0.42 + 0.24 * v, lz: 0.36, rx: -0.2, ry: 0.42 + 0.24 * w, rz: 0.36, dx: 0, dy: 0.3, dz: 1, flx: 0.1, fly: 0.06 + 0.32 * w, flz: 0.2, frx: -0.1, fry: 0.06 + 0.32 * v, frz: 0.2 });
    q[Q.pr] = 0.06 * u;
  },
  heave(q, t, a) {                                         // coi piedi a terra spinge in su a braccia alte; a.stride = quanto cammina, 0–1
    const k = a.stride ?? 0;
    set(q, REST); if (k > 0) gait(q, a.phase, STRIDE.walk * k, 0.12 * k);
    set(q, { py: -0.1, sp: 0.1, hp: -0.4, lw: 0, lx: 0.24, ly: 0.62, lz: 0.3, rx: -0.24, ry: 0.62, rz: 0.3, dx: 0, dy: 0.3, dz: 1 });
  },
  duck(q, t, a) {                                        // si abbassa dove sta, testa giù
    const k = smooth(0, 0.3, t);
    stance(q, 0, { ...a, raise: Math.max(a.raise ?? 0, 0.35 * k) });
    set(q, { py: lerp(-0.13, -0.45, k), sp: lerp(0.16, 0.5, k), hp: 0.25 * k, flz: lerp(0.26, 0.32, k), frz: lerp(-0.24, -0.34, k), frp: k, fry: 0.04 * k });
  },
  hit(q, t, a) {
    const k = smooth(0, 0.1, t);
    stance(q, 0, a);
    q[Q.sp] = lerp(0.16, -0.4, k); q[Q.hp] = -0.4 * k; q[Q.pz] = -0.18 * k; q[Q.sr] = 0.25 * k * (a.seed > 0.5 ? 1 : -1); q[Q.lw] *= 1 - k; q[Q.lx] += 0.3 * k; q[Q.ly] += 0.25 * k; q[Q.draw] = 0;
    shuffle(q, a);
  },
  fall(q, t, a) {                                        // a.dir: −1 all'indietro, +1 in avanti
    POSES.hit(q, 1, a);
    const T = a.fallT, k = clamp((t - 0.12) / T), f = k * k * (1 + 0.12 * Math.sin(k * Math.PI)), rest = smooth(0.7, 1, k), bounce = t > 0.12 + T ? Math.exp(-(t - 0.12 - T) * 9) * Math.sin((t - 0.12 - T) * 22) * 0.05 : 0;
    q[Q.fall] = f - Math.abs(bounce); q[Q.dir] = a.dir;
    const buckle = Math.sin(k * Math.PI), up = a.dir < 0;
    q[Q.py] = lerp(-0.13, -0.05, rest) - 0.32 * buckle; q[Q.sp] = lerp(a.dir > 0 ? 0.45 : -0.35, a.dir > 0 ? 0.08 : 0.05, rest); q[Q.hp] = 0.25 * a.dir * (1 - rest) - 0.1;
    set(q, { flx: lerp(0.14, 0.26, k), fly: 0, flz: 0.1 + 0.2 * buckle, frx: lerp(-0.16, -0.12, k), frz: -0.05, fry: 0.3 * buckle, pz: 0 });
    // le braccia si aprono, l'arma scivola; chi cade supino ha lo scudo sul petto
    set(q, { lw: 0, lx: lerp(0.35, up ? 0.2 : 0.5, k), ly: lerp(0.45, up ? 0.12 : 0.62 + 0.15 * a.seed, k), lz: up ? lerp(0.02, 0.22, k) : 0.02, rx: lerp(-0.35, -0.55, k), ry: lerp(0.4, 0.3 + 0.35 * a.seed, k), rz: 0.02, dx: -0.5, dy: 0.7, dz: a.dir > 0 ? 0.1 : -0.1, ox: 0, oy: 0, oz: a.dir > 0 ? -1 : 1 });
    q[Q.sr] = 0.18 * (a.seed - 0.5); q[Q.hw] = 0.9 * (a.seed - 0.5) * k;
  },
  cheer(q, t, a) {
    const u = Math.max(0, Math.sin(t * 5.2 + a.seed * 12)), k = smooth(0, 0.35, t);
    set(q, REST); mixed(q, HOLD[a.hold].hip, HOLD[a.hold].up, k);
    q[Q.ry] += 0.12 * u - 0.06; q[Q.py] = -0.05 + 0.05 * u; q[Q.sp] = -0.1 * k; q[Q.hp] = -0.25 * k; q[Q.sw] = 0.12 * Math.sin(t * 2.6 + a.seed * 8);
    q[Q.fly] = q[Q.fry] = 0.06 * smooth(0.75, 1, u);
  },
  ride(q, t, a) {                                        // seduto; la gamba scende lungo il fianco del cavallo
    set(q, REST); const b = a.bob, c = a.cut;
    set(q, { py: b * 0.05, pp: 0.05, sp: 0.18 + b * 0.05, hp: -0.12, flx: 0.33, fly: 0.36, flz: 0.16, flp: -0.25, frx: -0.33, fry: 0.36, frz: 0.16, frp: -0.25 });
    set(q, { lx: 0.06, ly: 0.02 + b * 0.02, lz: 0.42, lw: 0, ox: 0.8, oy: 0.1, oz: 0.5 });
    if (a.hold === "spear") {                             // diritta al passo, in resta alla carica; il colpo la spinge avanti
      const k = a.level ?? 0, hit = c >= 0 ? smooth(0, 0.3, c) * (1 - smooth(0.55, 0.95, c)) : 0;
      set(q, { rx: lerp(-0.34, -0.3, k), ry: lerp(0.12, 0.14, k), rz: lerp(0.22, 0.06, k) + 0.34 * hit, dx: 0.06 * k, dy: lerp(1, 0.12, k), dz: lerp(0.12, 1, k) });
      if (a.cheer) set(q, { ry: 0.6 + 0.05 * Math.sin(t * 6), rz: 0.1, dx: 0, dy: 1, dz: 0.1 });
      return;
    }
    if (a.hold === "pistol") {                            // canna in alto; il colpo a braccio teso
      const k = c >= 0 ? smooth(0, 0.3, c) * (1 - smooth(0.65, 0.95, c)) : 0, kick = c >= 0.35 ? Math.exp(-(c - 0.35) * 14) : 0;
      set(q, { rx: lerp(-0.3, -0.24, k), ry: lerp(0.24, 0.36, k) + 0.08 * kick, rz: lerp(0.26, 0.5, k) - 0.06 * kick, dx: 0.05 * k, dy: lerp(1, 0.12, k) + 0.35 * kick, dz: lerp(0.3, 1, k) });
      if (a.cheer) set(q, { ry: 0.8 + 0.06 * Math.sin(t * 6), rz: 0.1, dx: 0, dy: 1, dz: 0.15 });
      return;
    }
    set(q, { rx: -0.34, ry: 0.3, rz: 0.24, dx: -0.02, dy: 0.62, dz: 0.8 });
    if (c >= 0) {
      const up = smooth(0, 0.25, c), dn = smooth(0.25, 0.45, c), bk = smooth(0.6, 0.9, c);
      const put = (i, p0, p1, p2) => { q[i] = lerp(lerp(lerp(p0, p1, up), p2, dn), p0, bk); };
      put(Q.rx, -0.34, -0.3, -0.5); put(Q.ry, 0.3, 0.8, 0.02); put(Q.rz, 0.24, -0.02, 0.2); put(Q.dx, 0, -0.1, -0.5); put(Q.dy, 0.62, 0.6, -0.55); put(Q.dz, 0.8, -0.8, 0.8);
      q[Q.sr] = 0.3 * dn * (1 - bk); q[Q.sp] += 0.18 * dn * (1 - bk);
    }
    if (a.cheer) set(q, { ry: 0.8 + 0.06 * Math.sin(t * 6), rz: 0.1, dx: 0, dy: 1, dz: 0.15 });
  },
};

// --- Cavallo: corpo, collo, testa, quattro zampe da due ossa, coda. Misure in metri.
export const H = { body: 0, neck: 1, head: 2, fl: 3, fr: 5, hl: 7, hr: 9, tail: 11 };
export const HORSE_BONES = 12;
const HL = Array.from({ length: HORSE_BONES }, mat), HW = mat();
const LEGS = [[H.fl, 0.17, 0.5, 0, 0.55], [H.fr, -0.17, 0.5, 0, 0.42], [H.hl, 0.18, -0.55, 1, 0.08], [H.hr, -0.18, -0.55, 1, -0.05]];
// go: 0 fermo, 1 galoppo; phase in giri; t in secondi. Restituisce il sobbalzo del dorso, tra −1 e 1, e lascia in
// solveHorse.saddle la matrice della sella.
export function solveHorse(crowd, k, world, { phase, go, t, seed }) {
  const u = phase * TAU, bob = Math.sin(u + 0.6) * go, pitch = -0.09 * Math.sin(u - 0.5) * go;
  place(HL[0], 0, 1.16 + 0.09 * bob, 0, pitch);
  place(HW, 0, 0.18, 0.62, lerp(0.38 + 0.05 * Math.sin(t * 1.3 + seed * 9), 0.85 + 0.12 * Math.sin(u - 1.2), go), 0.08 * Math.sin(t * 0.8 + seed * 7) * (1 - go)); mul(HL[1], HL[0], HW);
  place(HW, 0, 0.72, 0.02, lerp(0.75, 0.42, go)); mul(HL[2], HL[1], HW);
  place(HW, 0, 0.16, -0.78, lerp(0.05, 0.85 + 0.15 * Math.sin(u), go), 0.12 * Math.sin(t * 2 + seed * 5)); mul(HL[11], HL[0], HW);
  for (const [b, x, z, hind, off] of LEGS) {
    apply(HL[0], x, -0.08, z, S);
    const w = (((phase + off) % 1) + 1) % 1, st = 0.72;
    let fz, fy;
    if (w < 0.38) { fz = lerp(st, -st, w / 0.38); fy = 0; } else { const v = (w - 0.38) / 0.62; fz = -st * Math.cos(v * Math.PI); fy = Math.sin(v * Math.PI) * 0.46; }
    G[0] = x * 1.05; G[1] = 0.05 + fy * go; G[2] = z + fz * go + (hind ? -0.06 : 0.02);
    limb(HL[b], HL[b + 1], S, G, 0.53, 0.55, 0, 0, hind ? -1 : 1);
  }
  for (let b = 0; b < HORSE_BONES; b++) { mul(HW, world, HL[b]); crowd.setBone(k, b, HW); }
  // sella: dove si appoggia il cavaliere (i piedi della sua posa stanno 0,93 m sotto il bacino)
  place(HW, 0, 0.32 - 0.93, -0.06); mul(solveHorse.saddle, mul(solveHorse.saddle, world, HL[0]), HW);
  return bob;
}
solveHorse.saddle = mat();

// --- Elefante: corpo, testa, proboscide in due pezzi, quattro zampe da due ossa, coda. Misure in metri.
export const ELE = { body: 0, head: 1, trunk: 2, tip: 3, fl: 4, fr: 6, hl: 8, hr: 10, tail: 12 };
export const ELEPHANT_BONES = 13;
const EL = Array.from({ length: ELEPHANT_BONES }, mat);
const PILLARS = [[ELE.fl, 0.4, 0.78, 0.25], [ELE.fr, -0.4, 0.78, 0.75], [ELE.hl, 0.42, -0.95, 0], [ELE.hr, -0.42, -0.95, 0.5]], SWAY = 0.5;
export const AMBLE = SWAY * 2 / 0.62;                       // m fatti in un giro di passo: ogni zampa è a terra per 0,62 giri
// go: 0 fermo, 1 al passo svelto; rear = 0–1, testa e proboscide levate. Lascia in solveElephant.seat la matrice del conducente, sul collo.
export function solveElephant(crowd, k, world, { phase, go, t, seed, rear = 0 }) {
  const u = phase * TAU, nod = Math.sin(2 * u) * go;
  place(EL[0], 0.05 * Math.sin(u) * go, 1.95 + 0.04 * nod, 0, 0.02 * Math.cos(2 * u) * go - 0.05 * rear, 0, 0.035 * Math.sin(u) * go);
  place(HW, 0, 0.34, 1.42, 0.12 + 0.05 * nod - 0.3 * rear, 0.08 * Math.sin(t * 0.9 + seed * 9)); mul(EL[1], EL[0], HW);
  const curl = Math.sin(t * 1.4 + seed * 7);
  place(HW, 0, -0.16, 0.62, lerp(-0.12 + 0.06 * curl, -1.15, rear), 0.1 * curl); mul(EL[2], EL[1], HW);
  place(HW, 0, -0.7, 0, lerp(-0.25 + 0.15 * curl, -1.0 + 0.2 * curl, rear)); mul(EL[3], EL[2], HW);
  place(HW, 0, 0.25, -1.42, 0.14, 0.2 * Math.sin(t * 1.7 + seed * 5)); mul(EL[12], EL[0], HW);
  for (const [b, x, z, off] of PILLARS) {
    apply(EL[0], x, -0.5, z, S);
    const w = (((phase + off) % 1) + 1) % 1, st = SWAY;
    let fz, fy = 0;
    if (w < 0.62) fz = lerp(st, -st, w / 0.62); else { const v = (w - 0.62) / 0.38; fz = -st * Math.cos(v * Math.PI); fy = Math.sin(v * Math.PI) * 0.22; }
    G[0] = x; G[1] = 0.03 + fy * go; G[2] = z + fz * go;
    limb(EL[b], EL[b + 1], S, G, 0.74, 0.74, 0, 0, 1);
  }
  for (let b = 0; b < ELEPHANT_BONES; b++) { mul(HW, world, EL[b]); crowd.setBone(k, b, HW); }
  place(HW, 0, 0.72 - 0.93, 0.95); mul(solveElephant.seat, mul(solveElephant.seat, world, EL[0]), HW);
}
solveElephant.seat = mat();
