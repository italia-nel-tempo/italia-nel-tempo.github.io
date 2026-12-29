// Gli assedi: le mura dell'epoca, le macchine, le scale, la breccia, e i gesti di chi assale e di chi difende.
// Misure in metri. Spazio delle mura: x lungo la cinta, y in alto, z verso chi assale; l'asse, z = 0, è la fila di chi sta sugli spalti.
import { SUN_DIR } from "../scene.js";
import { Crowd } from "./crowd.js";
import { PACE } from "./rig.js";
import { FORMS, TYPES as T, WHAT as W, spots } from "./script.js";
import { Model, OWN, ball, bar, box, loft, rod } from "./shape.js";
import { TAU, clamp, hex, lerp, mat, mul, place, random, smooth } from "./util.js";

export const WALLS = [T.MURA_ANTICHE, T.MURA_MEDIEVALI, T.MURA_MODERNE];
// top = quota del cammino di ronda; face = filo del muro in alto; batter = quanto la scarpa sporge a ogni metro in giù; jut = quanto sporge il
// parapetto; course, long = altezza e lunghezza dei conci; gate = porta: dove, mezza larghezza, imposta dell'arco; half = mezza lunghezza
export const FORTS = {
  [T.MURA_ANTICHE]: { top: 4.2, face: 0.75, batter: 0, jut: 0, course: 0.52, long: 1.15, half: 12, merlons: true, gate: { x: 0, half: 1.35, spring: 1.7 }, tones: ["#cfbd95", "#c3b087", "#d9c9a4", "#bba87f", "#c9b48a"], core: "#8f8163", walk: "#b8a986" },
  [T.MURA_MEDIEVALI]: { top: 4.2, face: 0.75, batter: 0, jut: 0.34, course: 0.3, long: 0.55, half: 12, merlons: true, gate: { x: 7.3, half: 1.15, spring: 1.5 }, tones: ["#a99d86", "#b8ab90", "#978b79", "#c0b295", "#8d8373", "#ad9a7c"], core: "#776d5e", walk: "#a1957f" },
  [T.MURA_MODERNE]: { top: 3.2, face: 1, batter: 0.32, jut: 0, course: 0.21, long: 0.52, half: 10.4, merlons: false, gate: { x: 7.3, half: 1.1, spring: 1.1 }, tones: ["#a9684c", "#b37355", "#9c5d45", "#bb7f60", "#a26a52"], core: "#7a4b39", walk: "#8d8a55" },
};
const BACK = -1.75, SKIRT = -1.6, PITCH = 1.5, SILL = 0.42;             // filo interno, fin dove scende sotto il suolo, passo dei merli, e davanzale sopra il cammino di ronda
const LEAN = 0.27, LADDER = 5.25;                          // scale: inclinazione, radianti, e lunghezza
const ROWS = 4, COL = 0.75, WIDE = 4.5 * COL;              // breccia: filari di blocchi, larghezza di un blocco, mezza larghezza del tratto che può cadere
const HEAP = { high: 1.05, mid: 0.3, long: 3.1 };          // cumulo delle macerie: altezza, dove sta il colmo, mezza base
const TREB = { pivot: 3.3, long: 4.3, short: 1.15, sling: 2.5, down: -0.74, flight: 1.2, swing: 0.62 };
const RAM = { long: 2.35, wide: 1.12, head: 2.75, hit: 0.55, log: 1.12 };
const TAIL = RAM.long * 2 + 1.7, FILE = 1.2;               // m: dove comincia la coda dietro l'ariete, e da uno all'altro
const TOPPLE = 1.15, LEAP = 0.55;                          // s: quanto ci mette una scala respinta a cadere, e quando chi c'è sopra la lascia
const ASIDE = 1.5, BESIDE = 0.55, AHEAD = 0.9;             // m/s e m: quanto ci si scosta da chi si ha accanto o davanti
const OVER = 1.1;                                          // s: per scavalcare il parapetto dalla cima della scala
const IN = -0.45;                                          // m dall'asse delle mura: dove si posa chi l'ha scavalcato
// Distanza dal filo delle mura a cui si appoggia il piede delle scale, e a cui si fermano gli assalitori: mai sotto le macerie
const footOf = fort => fort.face + fort.jut + Math.tan(LEAN) * (fort.top + 0.45) + 0.05;
export const standOff = type => (type === T.MURA_ANTICHE ? footOf(FORTS[type]) : HEAP.mid + HEAP.long + 0.75);
// Dove sta chi serve le macchine: in avanti (f) e di fianco (w)
export const CREWS = { [T.ARIETE]: [[1.2, -0.62], [1.2, 0.62], [-1.2, -0.62], [-1.2, 0.62]], [T.TRABUCCO]: [[-3.45, -0.55], [-3.45, 0.55]] };

// --- pezzi di muro
const cross = (a, b, c) => { const u = b.map((v, k) => v - a[k]), v = c.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(k => k / l); };
function quad(m, bone, a, b, c, d, color) {
  const n = cross(a, b, c), k = m.fill && n[2] > 0.6 ? m.fill : 1, rgb = hex(color).map((v, c) => v * (1 + (k - 1) * [1.1, 1, 0.8][c]));
  for (const p of [a, b, c, a, c, d]) { m.p.push(...p); m.n.push(...n); m.c.push(...rgb); m.i.push(bone, OWN, 0, 0); }
}
// Solido a sei facce: quattro punti sotto e quattro sopra, nello stesso giro
function solid(m, bone, low, high, color, top = color) {
  for (let k = 0; k < 4; k++) quad(m, bone, low[k], low[(k + 1) % 4], high[(k + 1) % 4], high[k], color);
  quad(m, bone, ...high, top); quad(m, bone, ...[...low].reverse(), color);
}
// Muro pieno fra x0 e x1, y0 e y1; front(y) e back sono i suoi fili; o = origine dell'osso
function slab(m, bone, [x0, x1], [y0, y1], front, back, color, top, o = [0, 0, 0]) {
  const ring = y => [[x0, y, front(y)], [x1, y, front(y)], [x1, y, back], [x0, y, back]].map(p => p.map((v, k) => v - o[k]));
  solid(m, bone, ring(y0), ring(y1), color, top);
}
// Paramento di conci smussati: at(u, v, d) = il punto a u metri lungo la superficie, v in alto e d in fuori; skip(u, v) = qui no
function masonry(m, bone, at, [u0, u1], [v0, v1], { course, long, tones, q, out = 0.045, skip = null }) {
  const rows = Math.max(1, Math.round((v1 - v0) / course)), h = (v1 - v0) / rows;
  for (let r = 0; r < rows; r++) {
    const v = v0 + r * h;
    for (let u = u0 - (r % 2 ? long * 0.5 : 0) - q() * long * 0.2; u < u1 - 1e-6;) {
      const next = u + long * q.in(0.8, 1.25), a = Math.max(u, u0), b = u1 - next < long * 0.3 ? u1 : Math.min(next, u1); u = Math.max(next, b);
      if (b - a < 0.04 || skip?.((a + b) / 2, v + h / 2)) continue;
      const e = Math.min(0.035, h * 0.16), d = out * q.in(0.6, 1.3), tone = tones[Math.floor(q() * tones.length)];
      const O = [[a, v], [b, v], [b, v + h], [a, v + h]].map(([x, y]) => at(x, y, 0)), I = [[a + e, v + e], [b - e, v + e], [b - e, v + h - e], [a + e, v + h - e]].map(([x, y]) => at(x, y, d));
      quad(m, bone, ...I, tone); for (let k = 0; k < 4; k++) quad(m, bone, O[k], O[(k + 1) % 4], I[(k + 1) % 4], I[k], tone);
    }
  }
}

// Le mura di un'epoca: guards = quanti stanno sugli spalti, sempre fra un merlo e l'altro; breach = il tratto in mezzo è fatto di blocchi che
// possono cadere; ladders = quante scale; fine = conci piccoli;
// fill = quanto schiarire la faccia verso chi assale, quando il sole non la prende. Dà {model, leaves, ladders, heap, chunks}: gli ultimi quattro sono ossa.
export function fortOf(type, { guards = 7, breach = false, ladders = 0, fine = true, fill = 1 } = {}) {
  const F = FORTS[type], { top, face, jut, batter, half, gate, core, walk, tones } = F, q = random(97), modern = !F.merlons;
  const chunks = [];
  if (breach) for (let r = 0; r < ROWS; r++) {
    const shift = r % 2 ? 0 : COL / 2;                     // i giunti di un filare cadono in mezzo ai blocchi dell'altro
    for (let x = -WIDE - shift; x < WIDE - 1e-6; x += COL) for (const deep of [0, 1]) chunks.push({ r, deep, x0: Math.max(-WIDE, x), x1: Math.min(WIDE, x + COL) });
  }
  const m = new Model(4 + ladders + chunks.length), stones = { course: F.course * (fine ? 1 : 1.7), long: F.long * (fine ? 1 : 1.6), tones, q };
  const front = y => face + batter * (top - y), wallAt = (o = [0, 0, 0]) => (u, v, d) => [u - o[0], v - o[1], front(v) + d - o[2]];
  m.fill = fill;
  // l'arco della porta: quanto è alto a x metri dal suo mezzo
  const arch = x => (Math.abs(x) >= gate.half ? 0 : gate.spring + Math.sqrt(gate.half ** 2 - x * x));
  const inArch = (u, v) => { const x = u - gate.x; return Math.abs(x) < gate.half + 0.3 && v < gate.spring + Math.sqrt(Math.max(0, (gate.half + 0.36) ** 2 - x * x)); };
  const merlonAt = Math.abs(guards) % 2 ? PITCH / 2 : 0, lip = face + jut, thick = 0.4;

  // parapetto fra x0 e x1: davanzale e merli; nel Cinquecento e dopo un terrapieno d'erba
  function parapet(bone, x0, x1, o = [0, 0, 0]) {
    if (modern) {
      const ring = (y, a, b) => [[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]].map(p => p.map((v, k) => v - o[k]));
      solid(m, bone, ring(top - 0.02, face + 0.02, 0.32), ring(top + 0.92, face - 0.32, 0.42), "#7d8148", "#939556");
      return;
    }
    if (jut) slab(m, bone, [x0, x1], [top - 0.16, top], () => lip, face - 0.05, tones[1], walk, o);
    slab(m, bone, [x0, x1], [top, top + SILL], () => lip, lip - thick, tones[0], tones[3], o);
    for (let k = Math.ceil((x0 - 0.3 - merlonAt) / PITCH); merlonAt + k * PITCH < x1 - 0.3; k++) {
      const c = merlonAt + k * PITCH, a = c - 0.36, b = c + 0.36, y = top + 1.12;
      slab(m, bone, [a, b], [top + 0.42, y], () => lip, lip - thick, tones[(k + 40) % tones.length], tones[2], o);
      masonry(m, bone, (u, v, d) => [u - o[0], v - o[1], lip + d - o[2]], [a, b], [top + 0.42, y], { ...stones, long: 0.5, course: Math.min(stones.course, 0.36), out: 0.03 });
      const cap = (y, g) => [[a - g, y, lip + g], [b + g, y, lip + g], [b + g, y, lip - thick - g], [a - g, y, lip - thick - g]].map(p => p.map((v, i) => v - o[i]));
      solid(m, bone, cap(y, 0.04), cap(y + 0.1, 0.02), tones[2]);
    }
    // beccatelli
    if (jut) for (let x = Math.ceil(x0 / COL) * COL; x < x1 - 0.1; x += COL) for (const [y0, y1, z] of [[0.62, 0.4, 0.5], [0.4, 0.16, 1]]) slab(m, bone, [x - 0.12, x + 0.12], [top - y0, top - y1], () => face + jut * z, face - 0.05, tones[2], tones[2], o);
  }
  const cordon = (x0, x1) => { if (modern) m.add(0, loft([[x0, 0.13, 0.13], [x1, 0.13, 0.13]], 8, "z"), "#d2c4a3", { ry: Math.PI / 2, at: [0, top - 0.55, front(top - 0.55) + 0.05] }); };

  // --- il muro fermo, a pezzi: attorno alla porta e al tratto che può cadere
  const inner = half - (modern ? 0 : 1.2), cuts = [[-inner, inner]];
  for (const [a, b] of [...(breach ? [[-WIDE, WIDE]] : []), [gate.x - gate.half, gate.x + gate.half]]) { const k = cuts.findIndex(([x, y]) => a >= x && b <= y), [x, y] = cuts[k]; cuts.splice(k, 1, [x, a], [b, y]); }
  for (const [x0, x1] of cuts) {
    slab(m, 0, [x0, x1], [SKIRT, top], front, BACK, core, walk);
    masonry(m, 0, wallAt(), [x0, x1], [-0.3, top], { ...stones, skip: inArch });
    masonry(m, 0, (u, v, d) => [u, v, BACK - d], [x0, x1], [-0.3, top], { ...stones, course: 0.6, long: 1.4 });
  }
  const N = 10, step = 2 * gate.half / N;
  for (let k = 0; k < N; k++) { const x = -gate.half + k * step; slab(m, 0, [gate.x + x, gate.x + x + step], [Math.max(arch(x + 1e-3), arch(x + step - 1e-3)) - 0.05, top], front, BACK, core, walk); }
  masonry(m, 0, wallAt(), [gate.x - gate.half, gate.x + gate.half], [gate.spring + gate.half * 0.7, top], { ...stones, skip: inArch });
  for (let k = 0; k < 9; k++) {                            // ghiera
    const a = Math.PI * k / 9, b = Math.PI * (k + 0.94) / 9, z = front(gate.spring + 0.8), ring = d => [[a, 0], [b, 0], [b, 0.4], [a, 0.4]].map(([t, g]) => { const r = gate.half - 0.03 + g; return [gate.x + Math.cos(t) * r, gate.spring + Math.sin(t) * r, z + d]; });
    solid(m, 0, ring(-0.3), ring(0.09), modern ? "#d2c4a3" : tones[k % 2 ? 2 : 0]);
  }
  for (const s of [-1, 1]) for (let y = 0; y < gate.spring - 0.05; y += gate.spring / 3) slab(m, 0, [gate.x + s * (gate.half + 0.2) - 0.22, gate.x + s * (gate.half + 0.2) + 0.22], [y + 0.02, y + gate.spring / 3 - 0.02], v => front(v) + 0.08, face - 0.4, modern ? "#d2c4a3" : tones[y ? 2 : 0]);
  for (const [a, b] of breach ? [[-inner, -WIDE], [WIDE, inner]] : [[-inner, inner]]) { parapet(0, a, b); cordon(a, b); }
  // i battenti, ognuno sul suo cardine
  for (const s of [-1, 1]) {
    const leaf = [1, 2][(s + 1) / 2];
    for (let k = 0; k < 5; k++) { const w = gate.half / 5, x = -s * (k + 0.5) * w, tall = Math.min(arch(-s * (gate.half - k * w - 0.01)), arch(-s * (gate.half - (k + 1) * w + 0.01)) || 9) + 0.02; m.add(leaf, box(w - 0.015, tall, 0.12), k % 2 ? "#6d4d30" : "#7c5a39", { at: [x, tall / 2, 0] }); }
    for (const y of [0.45, gate.spring - 0.1]) { m.add(leaf, box(gate.half - 0.06, 0.13, 0.05), "#4a4d50", { at: [-s * gate.half / 2, y, 0.08], gloss: 0.5 }); for (let k = 0; k < 4; k++) m.add(leaf, ball(0.035, 0.035, 0.03, 5, 3), "#8a8f94", { at: [-s * gate.half * (k + 0.6) / 4.4, y, 0.11], gloss: 0.6 }); }
  }

  // --- torri e bastioni ai due capi
  for (const s of [-1, 1]) {
    if (type === T.MURA_ANTICHE) {
      const c = s * half, w = 1.75, z0 = -1.9, z1 = 1.95, tall = top + 2;
      slab(m, 0, [c - w, c + w], [SKIRT, tall], () => z1, z0, core, walk);
      const faces = [[(u, v, d) => [c + u, v, z1 + d], w], [(u, v, d) => [c + u, v, z0 - d], w], [(u, v, d) => [c + w + d, v, (z0 + z1) / 2 + u], (z1 - z0) / 2], [(u, v, d) => [c - w - d, v, (z0 + z1) / 2 + u], (z1 - z0) / 2]];
      for (const [at, wide] of faces) {
        masonry(m, 0, at, [-wide, wide], [-0.3, tall], stones);
        for (let k = -1; k <= 1; k++) { const u = k * (wide - 0.36), p = [[u - 0.36, 0.02], [u + 0.36, 0.02], [u + 0.36, -0.36], [u - 0.36, -0.36]]; solid(m, 0, p.map(([a, d]) => at(a, tall, d)), p.map(([a, d]) => at(a, tall + 0.85, d)), tones[(k + 3) % 5], tones[2]); }
      }
      for (const [x, z] of [[c, z1 + 0.05], [c - s * (w + 0.05), 1.4]]) m.add(0, box(z > z1 ? 0.2 : 0.06, 0.8, z > z1 ? 0.06 : 0.2), "#2b251d", { at: [x, 3.1, z] });
    } else if (type === T.MURA_MEDIEVALI) {
      const r = 1.85, tall = top + 2.1, on = (k, y, R) => [s * half + Math.sin(k) * R, y, Math.cos(k) * R], turn = u => u / r;
      m.add(0, loft([[SKIRT, r + 0.25, r + 0.25], [0.9, r - 0.02, r - 0.02], [tall, r - 0.02, r - 0.02]], 20), core, { at: [s * half, 0, 0] });
      masonry(m, 0, (u, v, d) => on(turn(u), v, r + d + Math.max(0, 0.9 - v) * 0.12), [0, TAU * r], [-0.3, tall - 0.1], stones);
      for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, p = [[a - 0.06, r - 0.1], [a + 0.06, r - 0.1], [a + 0.06, r + 0.32], [a - 0.06, r + 0.32]]; solid(m, 0, p.map(([t, R]) => on(t, tall - 0.55, R - (R > r ? 0.22 : 0))), p.map(([t, R]) => on(t, tall - 0.08, R)), tones[2]); }
      m.add(0, loft([[tall - 0.1, r + 0.36, r + 0.36], [tall + 0.4, r + 0.36, r + 0.36]], 24), tones[0], { at: [s * half, 0, 0] });
      for (let k = 0; k < 10; k++) { const a = (k + 0.5) / 10 * TAU, g = 0.19, p = [[a - g, r - 0.04], [a + g, r - 0.04], [a + g, r + 0.38], [a - g, r + 0.38]]; solid(m, 0, p.map(([t, R]) => on(t, tall + 0.4, R)), p.map(([t, R]) => on(t, tall + 1.15, R)), tones[k % 6], tones[2]); }
      for (const a of [0.5, -0.5]) for (const y of [2.4, 4.7]) { const p = on(a, y, r + 0.05); m.add(0, box(0.1, 0.75, 0.06), "#241f19", { at: p, ry: a }); }
    } else {
      // bastione a punta, a scarpa, col suo terrapieno
      const plan = [[half - 0.1, 0.95], [half + 0.5, 3.0], [half + 2.5, 3.9], [half + 4, 2.1], [half + 4, -1.9], [half - 0.1, -1.9]].map(([x, z]) => [s * x, z]), mid = [s * (half + 1.95), 0.6];
      const at = ([x, z], y, g = 0) => { const dx = x - mid[0], dz = z - mid[1], l = Math.hypot(dx, dz), k = batter * (top - y) + g; return [x + dx / l * k, y, z + dz / l * k]; };
      plan.forEach((p, k) => {
        const n = plan[(k + 1) % 6], wide = Math.hypot(n[0] - p[0], n[1] - p[1]), on = (u, v, d) => { const a = at(p, v, d), b = at(n, v, d); return a.map((c, i) => lerp(c, b[i], u / wide)); };
        if (k !== 5) masonry(m, 0, on, [0, wide], [-0.3, top], { ...stones, skip: (u, v) => u < 0.24 || u > wide - 0.24 });
        for (let y = -0.3; y < top; y += 0.42) for (const [a, b] of [[0, y % 0.84 < 0.42 ? 0.42 : 0.26], [wide - (y % 0.84 < 0.42 ? 0.26 : 0.42), wide]]) if (k !== 5) quad(m, 0, on(a, y, 0.05), on(b, y, 0.05), on(b, Math.min(top, y + 0.4), 0.05), on(a, Math.min(top, y + 0.4), 0.05), "#d2c4a3");       // cantonali di pietra
        quad(m, 0, at(p, SKIRT), at(n, SKIRT), at(n, top), at(p, top), core);
        if (k !== 5) { const a = at(p, top - 0.55, 0.05), b = at(n, top - 0.55, 0.05); m.add(0, bar(a, b, 0.13, 0.13, 8), "#d2c4a3"); m.add(0, ball(0.13, 0.13, 0.13, 7, 5), "#d2c4a3", { at: a }); }
        const inward = (c, y, g) => { const o = at(c, top); return [lerp(o[0], mid[0], g), y, lerp(o[2], mid[1], g)]; };
        if (k !== 5) solid(m, 0, [inward(p, top, 0.01), inward(n, top, 0.01), inward(n, top, 0.5), inward(p, top, 0.5)], [inward(p, top + 0.9, 0.1), inward(n, top + 0.9, 0.1), inward(n, top + 0.9, 0.34), inward(p, top + 0.9, 0.34)], "#7d8148", "#939556");
        quad(m, 0, at(p, top), at(n, top), [mid[0], top, mid[1]], [mid[0], top, mid[1]], walk);
      });
      // garitta sulla punta
      const g = at(plan[2], top - 0.2); m.add(0, loft([[top - 0.9, 0.08, 0.08], [top - 0.2, 0.5, 0.5], [top + 1.6, 0.5, 0.5], [top + 1.7, 0.62, 0.62], [top + 2.4, 0.03, 0.03]], 10), (x, y) => (y > top + 1.65 ? "#8a4f3a" : "#d2c4a3"), { at: [g[0], 0, g[2]] });
      m.add(0, box(0.14, 0.5, 0.06), "#241f19", { at: [g[0] - s * 0.1, top + 0.9, g[2] + 0.48] });
    }
  }

  // --- le scale, in piedi lungo y
  for (let n = 0; n < ladders; n++) {
    for (const s of [-1, 1]) m.add(4 + n, bar([s * 0.29, 0, 0], [s * 0.24, LADDER, 0], 0.05, 0.042), "#8a6a45");
    for (let y = 0.35; y < LADDER; y += 0.36) m.add(4 + n, bar([-0.29, y, 0], [0.29, y, 0], 0.027, 0.027, 5), "#775836");
  }
  // --- il tratto che può cadere: ogni blocco ha l'origine nel suo mezzo
  chunks.forEach((c, n) => {
    const bone = 4 + ladders + n, high = top / ROWS, y0 = c.r * high, y1 = y0 + high, z = front(y0 + high / 2), o = [(c.x0 + c.x1) / 2, y0 + high / 2, c.deep ? (z - 0.6 + BACK) / 2 : z - 0.3];
    Object.assign(c, { bone, at: o });
    slab(m, bone, [c.x0, c.x1], [y0, y1], c.deep ? y => front(y) - 0.58 : front, c.deep ? BACK : z - 0.6, core, c.r === ROWS - 1 ? walk : core, o);
    if (c.deep) { masonry(m, bone, (u, v, d) => [u - o[0], v - o[1], BACK - d - o[2]], [c.x0, c.x1], [y0, y1], { ...stones, course: 0.5, long: 0.8 }); return; }
    masonry(m, bone, wallAt(o), [c.x0, c.x1], [y0, y1], stones);
    if (c.r === ROWS - 1) { parapet(bone, c.x0, c.x1, o); if (modern) m.add(bone, loft([[c.x0, 0.13, 0.13], [c.x1, 0.13, 0.13]], 8, "z"), "#d2c4a3", { ry: Math.PI / 2, at: [-o[0], top - 0.55 - o[1], front(top - 0.55) + 0.05 - o[2]] }); }
  });
  // il cumulo: una superficie mossa e pietre sparse
  if (breach) {
    const nx = 16, nz = 14, X = i => lerp(-4.2, 4.2, i / nx), Z = j => lerp(HEAP.mid - HEAP.long - 0.3, HEAP.mid + HEAP.long + 0.3, j / nz), rough = Array.from({ length: (nx + 1) * (nz + 1) }, () => q.in(-0.13, 0.05)), P = (i, j) => [X(i), heap(Z(j), X(i)) + rough[j * (nx + 1) + i] - 0.03, Z(j)];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) quad(m, 3, P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), tones[Math.floor(q() * tones.length)]);
    for (let k = 0; k < (fine ? 130 : 50); k++) {
      const x = q.in(-3.9, 3.9), z = q.in(HEAP.mid - HEAP.long, HEAP.mid + HEAP.long + 0.4), g = q.in(0.09, 0.26) * (Math.abs(x) < 1.7 ? 0.6 : 1);
      m.add(3, box(g * 1.5, g, g * 1.1), tones[k % tones.length], { at: [x, heap(z, x) + g * 0.15, z], rx: q.in(-0.6, 0.6), ry: q() * 3, rz: q.in(-0.6, 0.6) });
    }
  }
  return { model: m, leaves: [1, 2], heap: 3, ladders: Array.from({ length: ladders }, (_, n) => 4 + n), chunks };
}
// Altezza delle macerie, che cominciano e finiscono piano, a f metri dall'asse e w dal mezzo della breccia
export const heap = (f, w) => HEAP.high * smooth(0, 1, 1 - Math.abs(f - HEAP.mid) / HEAP.long) * (1 - smooth(2.7, 4.1, Math.abs(w)));

// --- macchine, volte a +z
const OAK = "#80603d", DARK = "#5d4329", ROPE = "#cbb88d", IRON = "#6a7077", HIDES = ["#7a5638", "#8b6644", "#6b4a31", "#94704d"];
const wheel = (m, bone, x, r) => { for (const s of [-1, 1]) { m.add(bone, rod(r, r, 0.12, 14), DARK, { rz: Math.PI / 2, at: [s * x, 0, 0] }); m.add(bone, rod(r * 0.24, r * 0.24, 0.22, 8), IRON, { rz: Math.PI / 2, at: [s * x, 0, 0], gloss: 0.4 }); for (const a of [0, 1.05, 2.1]) m.add(bone, box(0.15, r * 1.8, 0.07), OAK, { at: [s * x, 0, 0], rx: a }); } };
// Ariete sotto una tettoia di pelli su ruote. Ossa: tettoia, trave appesa, due assi
export function ramModel() {
  const m = new Model(4), { long, wide } = RAM;
  for (const s of [-1, 1]) {
    m.add(0, bar([s * wide, 0.62, -long], [s * wide, 0.62, long], 0.085, 0.085, 6), OAK); m.add(0, bar([s * wide, 1.82, -long], [s * wide, 1.82, long], 0.075, 0.075, 6), OAK);
    for (const z of [-2.1, -0.7, 0.7, 2.1]) { m.add(0, bar([s * wide, 0.6, z], [s * wide, 1.85, z], 0.06), DARK); m.add(0, bar([s * wide, 1.82, z], [0, 2.75, z], 0.055), DARK); }
    // pelli sovrapposte sulla tettoia
    for (let k = 0; k < 6; k++) for (let r = 0; r < 2; r++) { const z = -2.55 + k * 0.85, a = r * 0.48, b = a + 0.56, p = (t, zz, up) => [s * (0.03 + t * 1.42), 2.86 - t * 1.12 + up, zz]; quad(m, 0, p(a, z - 0.03, 0.03), p(a, z + 0.88, 0.05), p(b, z + 0.86, 0.02), p(b, z - 0.01, 0), HIDES[(k * 3 + r * 2 + (s > 0 ? 1 : 0)) % 4]); }
  }
  for (const z of [-2.1, 0, 2.1]) m.add(0, bar([-wide, 0.62, z], [wide, 0.62, z], 0.06), OAK);
  m.add(0, bar([0, 2.8, -2.6], [0, 2.8, 2.6], 0.07), DARK);
  m.add(1, bar([0, 0, -2.5], [0, 0, 2.3], 0.17, 0.19, 10), "#8f6e47"); for (const z of [-1.9, -0.6, 0.8, 1.9]) m.add(1, loft([[z - 0.05, 0.205, 0.205], [z + 0.05, 0.205, 0.205]], 10, "z"), IRON, { gloss: 0.4 });
  m.add(1, loft([[2.1, 0.23, 0.23], [2.45, 0.25, 0.25], [2.62, 0.2, 0.2], [RAM.head, 0.1, 0.1]], 10, "z"), IRON, { gloss: 0.7 });
  for (const z of [-1.4, 1.4]) for (const s of [-1, 1]) m.add(1, bar([s * 0.18, 0, z], [s * 0.05, 1.6, z], 0.018, 0.018, 4), ROPE);
  for (const b of [2, 3]) { wheel(m, b, wide + 0.12, 0.44); m.add(b, bar([-wide, 0, 0], [wide, 0, 0], 0.06), IRON); }
  return m;
}
// Trabucco. Ossa: castello, braccio, contrappeso, frombola, due pietre, fune dell'argano
export function trebuchetModel() {
  const m = new Model(7), { pivot, long, short, sling } = TREB;
  for (const s of [-1, 1]) {
    const x = s * 0.95;
    m.add(0, bar([x, 0.16, -3.4], [x, 0.16, 2.6], 0.13, 0.13, 6), OAK); for (const z of [-2, 2]) m.add(0, bar([x, 0.16, z], [s * 0.62, pivot + 0.12, 0], 0.11, 0.09, 6), OAK);
    m.add(0, bar([x, 0.16, 0], [s * 0.62, pivot, 0], 0.09, 0.08, 6), DARK); m.add(0, bar([x * 0.86, 1.4, -1.15], [x * 0.86, 1.4, 1.15], 0.06), DARK); m.add(0, bar([s * 1.5, 0.12, 0], [s * 0.72, 2.1, 0], 0.07), DARK);
    m.add(0, bar([x, 0.1, -3.1], [x, 1, -3.1], 0.07), DARK);
  }
  for (const z of [-3.3, -1.4, 0, 2.4]) m.add(0, bar([-1.55 + Math.abs(z) * 0.15, 0.12, z], [1.55 - Math.abs(z) * 0.15, 0.12, z], 0.1), DARK);
  m.add(0, bar([-0.85, pivot, 0], [0.85, pivot, 0], 0.075, 0.075, 8), IRON, { gloss: 0.4 });
  m.add(0, bar([-1.05, 0.95, -3.1], [1.05, 0.95, -3.1], 0.12, 0.12, 9), OAK); for (const s of [-1, 1]) for (const a of [0, 1.57]) m.add(0, box(0.05, 1.05, 0.06), DARK, { at: [s * 1.12, 0.95, -3.1], rx: a + 0.4 });
  for (const s of [-1, 1]) m.add(0, box(0.07, 0.07, 3.4), DARK, { at: [s * 0.28, 0.24, -0.9] });       // la guida della pietra
  for (const [x, z, y] of [[2, -1.4, 0.2], [2.4, -1.1, 0.2], [2.1, -0.9, 0.2], [2.15, -1.15, 0.5]]) m.add(0, ball(0.24, 0.22, 0.24, 8, 6), "#a79d8b", { at: [x, y, z] });
  m.add(1, bar([0, 0, short + 0.15], [0, 0, -long], 0.19, 0.075, 8), "#93714a"); for (const z of [0.6, -0.7, -1.7, -2.8]) m.add(1, loft([[z - 0.06, 0.2 + z * 0.02, 0.2 + z * 0.02], [z + 0.06, 0.2 + z * 0.02, 0.2 + z * 0.02]], 8, "z"), ROPE);
  // la cassa del contrappeso, piena di pietre
  for (const s of [-1, 1]) m.add(2, bar([s * 0.3, 0, 0], [s * 0.42, -0.75, 0], 0.045), IRON);
  for (let k = 0; k < 4; k++) m.add(2, box(1.02, 0.26, 1.15), k % 2 ? OAK : "#73542f", { at: [0, -0.88 - k * 0.27, 0] });
  for (const x of [-0.35, 0, 0.35]) for (const z of [-0.35, 0.05, 0.4]) m.add(2, ball(0.2, 0.16, 0.2, 6, 4), "#a79d8b", { at: [x, -0.72, z] });
  for (const s of [-1, 1]) m.add(2, box(0.08, 1.15, 1.2), IRON, { at: [s * 0.4, -1.28, 0], gloss: 0.3 });
  // la frombola: due funi e la tasca, lungo +z
  for (const s of [-1, 1]) m.add(3, bar([s * 0.02, 0, 0], [s * 0.14, 0, sling - 0.15], 0.022, 0.022, 4), ROPE);
  m.add(3, loft([[sling - 0.32, 0.03, 0.03, 0, -0.1], [sling, 0.24, 0.1, 0, -0.16], [sling + 0.3, 0.03, 0.03, 0, -0.1]], 8, "z"), HIDES[2]);
  for (const b of [4, 5]) m.add(b, ball(0.27, 0.25, 0.26, 10, 7), "#b3a996");
  m.add(6, bar([0, 0, 0], [0, 1, 0], 0.022, 0.022, 4), ROPE);
  return m;
}
// Gabbioni davanti ai cannoni d'assedio: ceste di vimini piene di terra, attorno a ogni pezzo in at = [[x, z], …]
export function gabions(at) {
  const m = new Model(1);
  for (const [x, z] of at) for (const s of [-1, 1]) for (const [dx, dz] of [[1.25, 1.5], [2.1, 1.4], [2.75, 0.75]]) {
    const o = { at: [x + s * dx, 0, z + dz] }, weave = (px, py) => (Math.floor(py * 9) % 2 ? "#a58757" : "#866a42");
    for (let k = 0; k < 6; k++) m.add(0, rod(0.39 + (k % 2) * 0.03, 0.39 + (k % 2) * 0.03, 0.19, 12), weave, { at: [o.at[0], 0.08 + k * 0.18, o.at[2]] });
    m.add(0, ball(0.37, 0.16, 0.37, 9, 5), "#6f5a3c", { at: [o.at[0], 1.08, o.at[2]] });
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; m.add(0, bar([o.at[0] + Math.sin(a) * 0.4, 0, o.at[2] + Math.cos(a) * 0.4], [o.at[0] + Math.sin(a) * 0.4, 1.22, o.at[2] + Math.cos(a) * 0.4], 0.02, 0.014, 4), "#6f5534"); }
  }
  return m;
}

// Osso che va da a a b con la sua lunghezza lungo y
function stretch(o, a, b) {
  const d = b.map((v, k) => v - a[k]), l = Math.hypot(...d) || 1e-6, y = d.map(v => v / l), h = Math.hypot(y[0], y[2]) || 1, x = Math.abs(y[1]) > 0.999 ? [1, 0, 0] : [y[2] / h, 0, -y[0] / h], z = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]].map(v => -v);
  for (let r = 0; r < 3; r++) o.set([x[r], d[r], z[r], a[r]], r * 4);
  return o;
}

// La parte d'assedio della recita di terra. ctx = {script, site, wall, low, fx, world, local, at, later, stage, shoot, kill, alive, settle, retreat, agents(), guns(), now(), over(), q(), eye()}: gli
// attrezzi di land.js; retreat(a) = si torna indietro; world(u, f, w) e local(u, x, z) passano fra scena e unità, at(x, z) è la quota del suolo.
export function createSiege(ctx) {
  const { script, site, wall, low, fx, world, local, at, later, stage, shoot, kill, alive, now } = ctx, { units, beats, end: win } = script;
  const F = FORTS[wall.type], { top } = F, engine = units.find(u => [T.ARIETE, T.TRABUCCO, T.CANNONE_ASSEDIO].includes(u.type)), ram = engine.type === T.ARIETE, treb = engine.type === T.TRABUCCO, attacker = wall.side < 0 ? -1 : 1 - wall.side, won = attacker >= 0 && win === attacker;
  const scale = units.find(u => u.type === T.SCALA), garrison = units.find(u => u.form === FORMS.SPALTI), foot = footOf(F), stand = standOff(wall.type), odd = garrison.count % 2 === 1;
  const when = what => beats.filter(e => e.what === what && (e.side === engine.side || engine.side < 0)).map(e => e.t), batte = when(W.BATTE), scala = when(W.SCALA)[0] ?? 99, falls = when(W.SFONDA)[0] ?? 99, last = beats.find(e => [W.SFONDA, W.RESPINGE, W.RIPIEGA, W.CONTINUA].includes(e.what) && e.t > 7)?.t ?? 99;
  // le scale vanno al merlo libero più vicino, mai sul tratto che può cadere
  const steps = scale ? spots(scale).map(p => { const [f, w] = local(wall, p.x, p.z), a = odd ? 0 : PITCH / 2; return { from: f, w0: w, w: Math.sign(w) * (a + PITCH * Math.round((Math.max(4.5, Math.abs(w)) - a) / PITCH)) }; }) : [];
  const fort = fortOf(wall.type, { guards: garrison.count, breach: !ram, ladders: steps.length, fine: !low, fill: 1.5 - 0.5 * smooth(-0.2, 0.7, SUN_DIR.x * Math.sin(wall.yaw) + SUN_DIR.z * Math.cos(wall.yaw)) }), crowds = { fort: new Crowd(fort.model, 1) };
  if (ram) crowds.engine = new Crowd(ramModel(), 1); else if (treb) crowds.engine = new Crowd(trebuchetModel(), 1);
  else { const c = spots(engine).map(p => { const [f, w] = local(engine, p.x, p.z); return [w, f]; }); crowds.engine = new Crowd(gabions(c), 1); }
  // Colpi dell'ariete: un ritmo di uno ogni 1,2 s, che finisce con quello che sfonda la porta
  const strikes = [];
  if (ram) { strikes.push(...batte.map(t => t + 0.5)); for (let t = strikes.at(-1) + 1.2; t < (last > 9 ? 9.6 : win < 0 ? 9.6 : last - 0.7); t += 1.2) strikes.push(t); if (won) strikes.push(falls); }
  // Tiri del trabucco, {go: parte, hit: arriva}: il primo colpisce al secondo «batte»; l'ultimo, se la città cade, apre la breccia
  const shots = !treb ? [] : attacker < 0 ? batte.map(t => ({ go: t, hit: t + TREB.flight })) : [{ go: batte[1] - TREB.flight, hit: batte[1] }, ...(won ? [{ go: falls - TREB.flight, hit: falls }] : win < 0 ? [{ go: last - 0.4, hit: last - 0.4 + TREB.flight }] : [])];

  let opened, broken, aside, shed, thrown;
  const across = a => local(wall, a.x, a.z)[1];            // dove sta a lungo la cinta
  const point = (f, w, y = 0) => { const [x, z] = world(wall, f, w); return [x, at(x, z) + y, z]; };
  function reset() { opened = broken = aside = false; shed = null; thrown = shots.map(() => null); for (const c of fort.chunks) c.fall = null; for (const l of steps) l.fall = 0; for (const c of Object.values(crowds)) { c.clear(); c.add(); } }

  // --- le mura che cedono
  const dusty = [0.7, 0.63, 0.52];
  function strike(w, y = top - 0.6, k = 1) {               // un proiettile colpisce il muro
    const e = ctx.eye(), z = F.face + F.batter * (top - y), p = point(z + 0.1, w, y);
    for (let n = 0; n < (low ? 6 : 12) * k; n++) fx.dust(e, [p[0] + e.in(-0.5, 0.5), p[1] + e.in(-0.6, 0.6), p[2] + e.in(-0.5, 0.5)], e.in(1.4, 2.4), dusty);
    for (let n = 0; n < (low ? 8 : 16) * k; n++) { const [vx, vz] = [Math.sin(wall.yaw), Math.cos(wall.yaw)], u = e.in(1, 5), v = e.in(-2, 2); fx.put(p, [vx * u + vz * v, e.in(0, 4), vz * u - vx * v], { life: e.in(0.7, 1.3), s0: e.in(0.05, 0.13), s1: 0.05, g: 12, drag: 0.3, c: hex(F.tones[n % F.tones.length]), type: 2, spin: e(), floor: point(3, w)[1] }); }
  }
  // I blocchi più alti attorno a w cadono al piede del muro
  function knock(w, most = 1) {
    const list = fort.chunks.filter(c => !c.deep && !c.fall && c.r === ROWS - 1).sort((a, b) => Math.abs(a.at[0] - w) - Math.abs(b.at[0] - w)).slice(0, most), q = ctx.q();
    for (const c of list) c.fall = { t: now(), z: F.face + F.batter * top + q.in(0.7, 1.5), x: c.at[0] + q.in(-0.3, 0.3), y: 0.32, spin: [q.in(0.9, 2), q.in(-0.6, 0.6), q.in(-0.5, 0.5)] };
  }
  // Chi sta sul tratto battuto si sposta ai merli liberi più in là
  function clearWalk() {
    if (aside || ram) return; aside = true;
    const place = a => a.post ?? across(a), half = a => Math.sign(Math.round(place(a) * 10)) || (a.seed < 0.5 ? -1 : 1);
    for (const s of [-1, 1]) {                             // restano nell'ordine in cui sono: nessuno passa attraverso un altro
      let w = odd ? PITCH * 3 : PITCH * 2.5;
      for (const a of alive(b => b.wall && half(b) === s).sort((a, b) => Math.abs(place(a)) - Math.abs(place(b)))) {
        w = Math.max(w, Math.abs(place(a)));
        if (w - Math.abs(place(a)) > 0.1) { a.post = s * w; a.hurry = now() + ctx.q().in(0, 0.35); }
        w += PITCH;
      }
    }
  }
  const KEEP = x => (Math.abs(x) > 2.9 ? 2 : Math.abs(x) > 2.2 ? 1 : 0);      // filari che restano in piedi agli orli
  function collapse() {
    broken = now(); const q = ctx.q(), e = ctx.eye();
    for (const c of fort.chunks) if (c.fall) c.fall.sink = broken;      // le pietre cadute prima finiscono sotto il cumulo
    for (const c of fort.chunks) {
      if (c.fall || c.r < KEEP(c.at[0])) continue;
      const z = c.deep ? HEAP.mid - q.in(0.2, 1.4) : F.face + q.in(0, 1.7), x = c.at[0] * 1.08 + q.in(-0.2, 0.2), lane = Math.abs(x) < 1.8;
      c.fall = { t: broken + Math.abs(c.at[0]) * 0.05 + q.in(0, 0.18), z, x, y: heap(z, x) - (c.deep ? 1.3 : lane ? 0.75 : q.in(0.1, 0.45)), spin: c.deep ? [0, 0, 0] : [q.in(0.4, 1.7), q.in(-0.7, 0.7), q.in(-0.6, 0.6)] };
    }
    for (let n = 0; n < (low ? 26 : 60); n++) later(broken + e() * 0.7, () => { const p = point(e.in(-1.6, 3.4), e.in(-3.6, 3.6), e.in(0.1, 2.6)); fx.put(p, [e.in(-1.2, 1.2), e.in(0.2, 1.8), e.in(-1.2, 1.2)], { life: e.in(1.2, 2.6), s0: 0.5, s1: e.in(1.4, 2.6), drag: 1.3, c: dusty, a: 0.6, spin: e(), wind: 0.4 }); });
    stage();
  }
  // Macerie in (x, z), m sopra il suolo
  const rubble = (f, w) => (broken ? Math.max(0, heap(f, w) - (1 - smooth(0.15, 0.8, now() - broken)) * 1.3) : 0);
  const mound = (x, z) => (broken ? rubble(...local(wall, x, z)) : 0);

  // --- le macchine
  // Angolo del braccio e direzione della frombola, radianti, e dove sta ogni pietra
  function sweep(t) {
    const k = shots.findLastIndex(s => t >= s.go - TREB.swing), s = shots[k], next = shots[k + 1], since = s ? t - (s.go - TREB.swing) : -1, up = Math.PI / 2;
    if (!s) return { arm: TREB.down, sling: 0, winch: 1 };
    if (since < TREB.swing) { const u = since / TREB.swing; return { arm: lerp(TREB.down, up - 0.12, u ** 2.1), sling: -Math.PI * 1.5 * u ** 1.7, winch: 0 }; }
    const v = since - TREB.swing, load = next ? smooth(v > 0.9 ? 0.9 : 0, next.go - TREB.swing - s.go - 0.45, v) : 0;
    return { arm: lerp(up + 0.75 * Math.exp(-v * 1.7) * Math.sin(v * 4.6), TREB.down, load), sling: lerp(-Math.PI * (1.5 + smooth(0, 0.8, v)), -TAU, load), winch: next && v > 0.9 ? 1 : 0 };
  }
  // Il punto in cima al braccio e quello della tasca, nello spazio della macchina: [y, z]
  function reachOf({ arm, sling }) {
    const tip = [TREB.pivot + Math.sin(arm) * TREB.long, -Math.cos(arm) * TREB.long], least = 0.3; let s = Math.sin(sling);
    if (tip[0] + s * TREB.sling < least) s = Math.max(-1, (least - tip[0]) / TREB.sling);
    const c = Math.sqrt(1 - s * s) * (Math.cos(sling) < 0 ? -1 : 1);
    return { tip, pouch: [tip[0] + s * TREB.sling, tip[1] + c * TREB.sling], pitch: -Math.atan2(s, c) };
  }
  const HITS = attacker < 0 ? [1.1, -1.1] : [-1.2, 0.4];
  function stoneAt(n, t, base) {
    const s = shots[n];
    if (!s) return null;
    if (t < s.go) {
      const { pouch } = reachOf(sweep(t)), k = n ? smooth(s.go - TREB.swing - 0.9, s.go - TREB.swing - 0.45, t) : 1;      // la seconda aspetta nel mucchio
      const o = [lerp(2.15, 0, k), lerp(0.5, pouch[0] + 0.12, k) + Math.sin(k * Math.PI) * 0.5, lerp(-1.15, pouch[1], k)];
      return [0, 1, 2].map(r => base[r * 4] * o[0] + base[r * 4 + 1] * o[1] + base[r * 4 + 2] * o[2] + base[r * 4 + 3]);
    }
    const from = thrown[n] ??= stoneAt(n, s.go - 1e-4, base), y = top - 0.75, to = point(F.face + F.batter * 0.75 + 0.2, HITS[n], y), u = Math.min(t, s.hit) - s.go, T0 = s.hit - s.go;
    if (t < s.hit) return [lerp(from[0], to[0], u / T0), lerp(from[1], to[1], u / T0) + 4.9 * u * (T0 - u), lerp(from[2], to[2], u / T0)];
    const v = t - s.hit, drop = Math.sqrt(2 * y / 9.8), k = Math.min(1, v / drop), p = point(F.face + F.batter * top + 0.3 + k * 1.1, HITS[n], 0.22);
    p[1] = Math.max(p[1], to[1] - 4.9 * v * v) - (broken ? 1.2 : 0); return p;
  }

  // --- i gesti: vero se li fa tutti questo modulo
  function act({ side, what }, { foot: men, shot: archers, walk, boom }) {
    const q = ctx.q(), e = ctx.eye();
    if (what === W.ACCOSTA) {
      const free = [...men].filter(a => a.flag === undefined && a.mode === "script"), crew = Math.min(3, Math.max(Math.min(2, Math.floor(free.length / 2)), Math.floor(free.length / 3)));
      steps.forEach((l, n) => {                            // chi porta le scale: i più vicini
        const near = a => { const [f, w] = local(wall, a.x, a.z); return Math.hypot(w - l.w0, (f - l.from - 2.5) * 0.6); };
        free.sort((a, b) => near(a) - near(b)).splice(0, crew).forEach((a, k) => Object.assign(a, { mode: "carry", ladder: n, order: k, along: 0.7 + k * 1.85, sideways: k % 2 ? 0.44 : -0.44, own: { hold: a.hold, open: a.open }, hold: "empty", bare: true, open: true }));
      });
      // dietro la tettoia dell'ariete si resta in coda, uno dietro l'altro
      const queue = ram ? men.filter(a => a.mode === "script").map(a => [a, ...local(wall, a.x, a.z)]).filter(([, , w]) => Math.abs(w) < RAM.wide + 0.65) : [];
      for (const a of men) if (a.mode === "script") {
        const mine = queue.find(([b]) => b === a), rank = mine ? queue.filter(([, f, w]) => f < mine[1] - 0.1 && Math.abs(w - mine[2]) < 0.6).length : 0;
        walk(a, Math.min(a.far, mine ? Math.max(0, mine[1] - TAIL - stand * 0.4 - rank * FILE) : 99), 2.9, q.in(0, 0.5)); a.up = true;
      }
      for (const a of alive(b => b.crew && ram)) walk(a, local(wall, engine.x, engine.z)[0] - RAM.head - RAM.hit - 0.48, 3.4);
      for (const a of archers) walk(a, Math.min(a.far, 2.6), 1.9, q.in(0, 0.4));
      return true;
    }
    if (what === W.TIRA) {
      if (attacker < 0) return false;
      const list = alive(a => a.side === side && a.flag === undefined && (a.wall || (a.mode === "script" && (a.shot || (a.gun && a.foot && a.first && side === attacker)))));
      for (const a of list) if (!a.wall) a.rest = "aim";
      volley(side, list); return true;
    }
    if (what === W.BATTE) {
      if (engine.type === T.CANNONE_ASSEDIO) { fire(boom); later(now() + 0.55, clearWalk); stage(); }
      if (attacker >= 0) volley(side, archers);
      return true;
    }
    if (what === W.DIFENDE) { volley(side, alive(a => a.wall && a.side === side)); return true; }
    if (what === W.SCALA) {
      for (const a of alive(b => b.mode === "carry")) Object.assign(a, { mode: "climb", c: -0.4 - a.order * 1.15, top: 3.8 - a.order * 1.5, w: steps[a.ladder].w, busy: 0 });
      volley(side, archers);
      return true;
    }
    if (what === W.MISCHIA) { if (side >= 0 && attacker >= 0) volley(side, side === attacker ? archers : alive(a => a.wall)); return attacker >= 0; }
    if (what === W.SFONDA) {
      if (ram) { opened = now(); const p = point(0.6, 0, 1.3); for (let k = 0; k < 4; k++) fx.splinters(e, p, 0.8, low ? 8 : 16); }
      else { if (!treb) fire(boom); strike(0.4, top - 1.2, 2); collapse(); }
      for (const a of men) if (a.mode === "script") { ctx.settle(a); const behind = ram && inRam(a, 2.6); a.wait = now() + (behind ? q.in(0, 0.12) : (ram ? 0.35 : 0.5) + q.in(0, 0.6)); a.mode = "enter"; a.up = false; }
      for (const a of alive(b => b.mode === "climb")) a.top = 9;
      if (ram) for (const a of alive(b => b.crew && b.unit === engine)) walk(a, a.goal - 2.3, 2.1, 0.55);     // prima si scosta chi sta in coda
      return true;
    }
    if (what === W.RESPINGE || (what === W.RIPIEGA && side === attacker)) { repel(); return what === W.RESPINGE; }
    if (what === W.RIPIEGA && wall.side === side) {         // sugli spalti si lascia il posto a chi sale
      for (const s of [-1, 1]) alive(a => a.wall && (Math.sign(a.post ?? across(a)) || Math.sign(a.seed - 0.5)) === s).sort((a, b) => Math.abs(across(a)) - Math.abs(across(b))).forEach((a, k) => { a.post = s * Math.min(F.half - 1.9, 6.7 + k * 1.05); a.mode = "yield"; a.hurry = now(); });
    }
    return false;
  }
  // Le scale cadono all'indietro, con chi ci sta sopra
  function repel() {
    for (const l of steps) l.fall ||= now();
    for (const a of alive(b => b.mode === "climb" || b.mode === "carry")) if (a.mode === "climb" && a.c > 0) a.mode = "topple"; else { disarm(a); ctx.settle(a); }
  }
  const tiltOf = l => lerp(LEAN, -Math.PI / 2 + 0.02, l.fall ? Math.min(1, (now() - l.fall) / TOPPLE) ** 2 : 0);
  // Va giù con la scala, poi la lascia e cade; chi si rialza torna indietro
  function topple(a) {
    const l = steps[a.ladder], tilt = tiltOf(l), f = foot - Math.sin(tilt) * a.c + 0.3;
    if (a.slide) return;
    if (a.dropped) { ctx.settle(a); ctx.retreat(a); return; }
    if (now() < l.fall + LEAP) { const [bx, bz] = world(wall, foot, a.w); [a.x, a.z] = world(wall, f, a.w); a.y = at(bx, bz) + Math.cos(tilt) * a.c; a.to("climb", now()); return; }
    const pace = 2.4 * a.c / 4, [dx, dz] = [Math.sin(wall.yaw) * pace, Math.cos(wall.yaw) * pace], high = a.y - at(a.x, a.z);
    a.dropped = true; a.slide = { y: a.y }; a.fling = { x: dx, z: dz, t: Math.sqrt(Math.max(0, high) / 5) }; disarm(a);
    if (high < 0.8 || !kill(a, -1)) a.to("hit", now(), true);
  }
  const disarm = a => { if (a.own) { Object.assign(a, a.own); a.own = null; } };        // riprende l'arma e lo scudo
  // I cannoni d'assedio tirano al parapetto, e a ogni colpo se ne stacca un pezzo
  function fire(boom) {
    ctx.guns().forEach((g, k) => later(now() + 0.1 + k * 0.3, () => { const w = (k ? 1 : -1) * ctx.eye().in(0.6, 2.4), p = point(F.face + 0.5, w, top - 0.9); boom(g, [p[0], p[2], top - 0.9]); later(now() + 0.4, () => { strike(w, top - 0.9); knock(w); }); stage(); }));
    stage();
  }
  // Tiri fra chi sta sugli spalti e chi è sotto. Cadono in pochi, e sul cammino di ronda solo dove il muro non può cedere
  function volley(side, list) {
    const q = ctx.q(), up = side >= 0 && side === attacker, foes = () => (up ? alive(a => a.wall) : alive(a => a.side === attacker && a.foot && a.mode === "script" && a.flag === undefined)), most = win < 0 ? 0.35 : side === win ? 0.6 : 0.3;
    for (const a of list) later(now() + q.in(0, 0.9), () => { const f = foes(); if (!a.alive || a.engaged > now() || ["yield", "climb"].includes(a.mode)) return; const b = f[Math.floor(q() * f.length)]; if (b && a.wall) a.aimAt = b; shoot(a, b ?? null); });
    if (side >= 0 && attacker >= 0 && q() < most) later(now() + 0.7, () => {
      const f = foes().filter(a => (up ? ram || Math.abs(across(a)) > WIDE + 0.5 : a.first)), b = f[Math.floor(q() * f.length)];
      if (b && !(b.engaged > now()) && (!up || foes().length > Math.max(2, garrison.count * 0.6))) kill(b, -1);
    });
    if (!up && attacker >= 0) for (const a of alive(b => b.side === attacker && b.mode === "script" && b.foot && b.goal === b.f && b.flag === undefined)) if (q() < 0.4) later(now() + 0.35 + q.in(0, 0.6), () => { if (a.alive && a.mode === "script") { a.to("parry", now(), true); a.cover = now() + 0.7; } });
    stage();
  }

  // --- un passo, per chi è in una di queste maniere: vero se l'ha mosso
  const winding = () => treb && now() > 1 && sweep(now()).winch === 1;
  const MODES = { carry, climb, enter, topple, scale: settleIn, yield: sentry };
  function move(a, dt) {
    if (a.wall) { sentry(a, dt); return true; }
    if (a.cover > now()) return true;
    if (treb && a.unit === engine) a.rest = winding() ? "ready" : "idle";
    if (!MODES[a.mode]) return false;
    MODES[a.mode](a, dt); return true;
  }
  const HASTE = 5.6;                                       // m/s, al più, di chi porta le scale
  // Tiene il passo di ciò che porta
  function tread(a, x, z, dt) {
    const d = Math.hypot(x - a.x, z - a.z);
    if (d > 0.35) { a.go(x, z, HASTE, dt, now()); return; }
    if (d > 0.004) { pull(a, x, z, HASTE * dt, "run"); a.to("run", now()); } else a.to("ready", now());
    a.face(...world(wall, -5, across(a)), dt);
  }
  // Di un tratto verso (x, z), al più most metri, coi piedi che fanno il passo gait
  function pull(a, x, z, most, gait) {
    const d = Math.hypot(x - a.x, z - a.z), s = Math.min(d, most); if (d < 1e-6) return 0;
    a.x += (x - a.x) / d * s; a.z += (z - a.z) / d * s; a.phase += s / PACE[gait] / a.size; a.went += s; a.moved = true; return s;
  }
  const gone = l => smooth(0.75, Math.max(2.6, scala - 0.8), now()), raised = () => smooth(scala - 0.85, scala + 0.1, now());
  function carry(a, dt) {
    const l = steps[a.ladder], k = gone(l), f = lerp(l.from, foot, k), r = raised(), along = lerp(a.along, Math.min(a.along, 0.7 + a.order * 0.75), r);
    const [x, z] = world(wall, f + along, lerp(l.w0, l.w, k) + a.sideways);
    if (r < 0.03) { tread(a, x, z, dt); return; }
    // la spinge su a braccia alte, e le va sotto
    const s = pull(a, x, z, HASTE * dt, "walk"); a.stride = lerp(a.stride ?? 0, clamp(s / dt / 1.2), Math.min(1, 12 * dt)); a.face(...world(wall, -5, across(a)), dt); a.to("heave", now());
  }
  // Oltre il parapetto, dritto fra un merlo e l'altro: il davanzale sta a SILL metri dal cammino di ronda, da lip a lip - 0,4
  function hop(a) {
    const k = clamp((now() - a.over) / OVER), lip = F.face + F.jut, f0 = foot - Math.sin(LEAN) * a.c + 0.3, y0 = Math.cos(LEAN) * a.c, f = lerp(f0, IN, k), sill = top + SILL + 0.04;
    [a.x, a.z] = world(wall, f, a.w); a.yaw = wall.yaw + Math.PI;
    a.y = at(a.x, a.z) + (f > lip - 0.45 ? lerp(y0, sill, smooth(0, 1, (f0 - f) / (f0 - lip - 0.1))) : lerp(sill, top, smooth(0, 1, (lip - 0.45 - f) / (lip - 0.45 - IN))));
    a.phase += 0.9 / OVER / 60; a.to("climb", now());
    if (k >= 1) { disarm(a); a.aloft = true; a.mode = "scale"; }
  }
  // Sul cammino di ronda ognuno va al suo posto, per far largo a chi segue
  function settleIn(a, dt) { if (a.go(...world(wall, IN - a.order * 0.35, a.w + a.order * 0.85 * Math.sign(a.w)), 2.2, dt, now())) { a.mode = "held"; a.to("ready", now()); } }
  // Sulla scala: a.c = metri fatti lungo i pioli; in cima ci si batte, e a città presa si passa sul cammino di ronda
  function climb(a, dt) {
    const q = ctx.q();
    if (a.over) { hop(a); return; }
    if (a.c < 0) {
      const wait = Math.min(0, a.c + dt * 1.6), [x, z] = world(wall, foot + 0.3 + Math.max(0, -a.c) * 0.9, a.w + (a.c < -0.7 ? a.sideways * 0.6 : 0)), d = Math.hypot(x - a.x, z - a.z);
      if (d > 0.2) a.go(x, z, 3.2, dt, now()); else { if (d > 0.01) pull(a, x, z, 1.4 * dt, "walk"); a.face(...world(wall, 0, a.w), dt); a.to(d > 0.01 ? "walk" : "ready", now()); }
      a.c = wait || (d > 0.02 ? -1e-6 : 0.01); a.y = at(a.x, a.z); if (a.c <= 0) return;      // sale chi è arrivato al primo piolo
    }
    const ahead = alive(b => b.mode === "climb" && b.ladder === a.ladder && b.order < a.order && !b.over).reduce((m, b) => Math.min(m, b.c - 1.35), 9);
    if (a.c < Math.min(a.top, ahead) - 0.02) { a.c += dt * 1.95; a.phase += dt * 1.6; if (!a.own) { a.own = { hold: a.hold, open: a.open }; Object.assign(a, { hold: "empty", bare: true, open: true }); } a.to("climb", now()); }
    else if (a.order || a.top > 5) a.to("climb", now());
    else if (now() > a.busy) {
      disarm(a); a.bare = false; const hit = q() < 0.6; a.to(hit ? a.attack : "parry", now(), true); a.busy = now() + 0.72;
      if (hit) { const p = point(F.face + 0.1, a.w, top + 1.1); fx.sparks(ctx.eye(), p, 4); }
    }
    if (a.top > 5 && a.c > 4.05) { a.c = Math.min(a.c, 4.1); a.over = now(); }
    [a.x, a.z] = world(wall, foot - Math.sin(LEAN) * a.c + 0.3, a.w); a.yaw = wall.yaw + Math.PI; const [bx, bz] = world(wall, foot, a.w); a.y = at(bx, bz) + Math.cos(LEAN) * a.c;
  }
  // In mezzo a chi spinge l'ariete; se chi lo spinge si ritira, l'ariete resta dov'è: shed, che cambia solo coi passi della recita
  const amid = () => { const crew = pushers(); return ["x", "z"].map(k => crew.reduce((s, a) => s + a[k], 0) / crew.length); }, pushers = () => ctx.agents().filter(a => a.crew && a.unit === engine);
  // m di a dalla tettoia dell'ariete: vero se è dentro, o a meno di more metri dietro
  function inRam(a, more = 0) {
    if (!shed) return false;
    const s = Math.sin(engine.yaw), c = Math.cos(engine.yaw), dx = a.x - shed[0], dz = a.z - shed[1], f = dx * s + dz * c, w = dx * c - dz * s;
    return f < RAM.long + 0.25 && f > -RAM.long - 0.3 - more && Math.abs(w) < RAM.wide + 0.35 ? w || 1e-3 : false;
  }
  // Nessuno sta dentro un altro o sotto la tettoia: chi va per la sua corsia la sposta di lato, gli altri si scostano. Chi serve le macchine e
  // chi porta o sale le scale non si muove per nessuno.
  function part(dt) {
    if (ram && !(shed && pushers().some(a => a.away))) shed = amid();
    const all = alive(a => !a.wall), fixed = a => a.crew || !["script", "enter", "held"].includes(a.mode), e = ASIDE * dt;
    const push = (a, x, z) => { if (a.mode === "script") { a.x0 += x; a.z0 += z; } else { a.x += x; a.z += z; } };
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const a = all[i], b = all[j]; if (Math.abs(a.y - b.y) > 1.2 || (fixed(a) && fixed(b))) continue;
      const [sx, sz] = [a, b].reduce(([x, z], o) => (o.mode === "script" ? o.go2 : [x, z]), [0, 0]), dx = a.x - b.x, dz = a.z - b.z, d = Math.hypot(dx, dz), lane = sx || sz;
      const w = lane ? dx * sz - dz * sx : 0, f = lane ? Math.abs(dx * sx + dz * sz) : 0;
      if (lane ? Math.abs(w) > BESIDE || f > AHEAD : d > BESIDE) continue;
      const k = lane ? Math.sign(w) || 1 : 1 / Math.max(d, 0.01), [ux, uz] = lane ? [sz * k, -sx * k] : [(d ? dx : 0.01) * k, dz * k];
      if (!fixed(a)) push(a, ux * e, uz * e); if (!fixed(b)) push(b, -ux * e, -uz * e);
    }
    if (ram) for (const a of all) if (!fixed(a)) { const w = inRam(a); if (w) push(a, Math.cos(engine.yaw) * Math.sign(w) * 2 * e, -Math.sin(engine.yaw) * Math.sign(w) * 2 * e); }
  }
  // Per la porta aperta o per la breccia, fino a qualche metro oltre le mura
  function enter(a, dt) {
    if (now() < a.wait) { a.to("ready", now()); return; }
    const [f, w] = local(wall, a.x, a.z), room = ram ? F.gate.half - 0.45 : 1.45, near = ram ? F.face + 0.75 : HEAP.mid + 1.6, deep = -3.1 - a.seed * 2.2 - (a.n % 3) * 0.5, behind = ram && f > stand + 1 && Math.abs(w) < RAM.wide + 0.6;
    const s = Math.sign(w) || (a.seed < 0.5 ? -1 : 1), lane = clamp(w, -room, room);
    const goal = f < BACK - 0.3 ? [deep, w + (a.seed - 0.5) * 2.5 * dt] : f < near + 0.15 && Math.abs(w) <= room + 0.1 ? [deep, lane] : behind ? [f, s * (RAM.wide + 1)] : Math.abs(w) > room ? [Math.max(near, Math.min(f, near + Math.abs(w) * 0.3)), s * room * 0.8] : [near, lane];
    if (a.go(...world(wall, ...goal), 3.7, dt, now())) { a.mode = "held"; a.to("ready", now()); }
  }
  // Sugli spalti: al proprio merlo, volto al bersaglio; contro chi arriva in cima alla scala si batte
  function sentry(a, dt) {
    const [, w] = local(wall, a.x, a.z), post = a.post ?? w, t = now(), q = ctx.q();
    const off = t > (a.hurry ?? 0) ? post : w;             // chi non è ancora partito resta dov'è
    if (Math.abs(off - w) > 0.13) { a.go(...world(wall, -0.35, off), a.mode === "yield" ? 4.6 : 3, dt, t); return; }
    const [bx, bz] = world(wall, 0, off); if (Math.hypot(bx - a.x, bz - a.z) > 0.02) { a.x += (bx - a.x) * Math.min(1, 5 * dt); a.z += (bz - a.z) * Math.min(1, 5 * dt); }
    if (a.mode === "yield") { a.yaw = wall.yaw + Math.PI; a.to("duck", t); return; }
    const foe = agentsNear(a, post);
    if (foe) {
      a.engaged = t + 0.5; a.face(foe.x, foe.z, dt);
      if (t > (a.busy || 0)) { a.to(q() < 0.55 ? a.attack : "parry", t, true); a.busy = t + 0.74; }
      return;
    }
    const b = a.aimAt?.alive ? a.aimAt : null; if (b) a.face(b.x, b.z, dt, 4); else a.face(...world(wall, 9, post), dt, 3);
    if (a.state !== "fire") a.to(t % 3 < 1.5 + a.seed ? "aim" : "ready", t);
  }
  const agentsNear = (a, w) => ctx.agents().find(b => b.alive && b.mode === "climb" && !b.over && b.c > 3 && Math.abs(b.w - w) < 1);

  // Colpi e pietre che arrivano adesso, messi in fila all'inizio
  function schedule() {
    for (const t of strikes) later(t, () => { if (ctx.over() && !won) return; const e = ctx.eye(), p = point(0.7, 0, 1.2); fx.splinters(e, p, 0.5, low ? 6 : 12); for (let k = 0; k < 3; k++) fx.dust(e, p, 1.4, dusty); });
    shots.forEach((s, n) => {
      later(s.go - 0.3, () => { for (let k = 0; k < 4; k++) fx.dust(ctx.eye(), [engine.x + ctx.eye().in(-1, 1), at(engine.x, engine.z) + 0.1, engine.z + ctx.eye().in(-1, 1)], 1.4); });
      later(s.hit, () => { clearWalk(); if (!broken) { strike(HITS[n], top - 0.75, 1.5); if (!(won && n)) knock(HITS[n], 3); } });
    });
    if (treb) for (const s of shots) later(Math.max(0, s.hit - 0.9), clearWalk);
  }

  // --- disegno
  const M = mat(), m1 = mat(), m2 = mat(), HIDDEN = place(mat(), 0, -50, 0, 0, 0, 0, 0);
  // Matrice di un'unità posata sul terreno: verticale, con la base che ne segue la pendenza
  function based(x, z, yaw, o) { const [, gx, gz] = site.ground(x, z), s = Math.sin(yaw), c = Math.cos(yaw); place(o, x, at(x, z), z, 0, yaw); o[4] = gx * c - gz * s; o[6] = gx * s + gz * c; return o; }
  function draw() {
    const c = crowds.fort, t = now(), set = (b, ...p) => c.setBone(0, b, mul(m1, M, place(m2, ...p)));
    based(wall.x, wall.z, wall.yaw, M); c.setBone(0, 0, M); c.setGround(0, ...site.ground(wall.x, wall.z));
    const swing = opened ? smooth(0, 0.55, t - opened) * 1.55 + 0.12 * Math.exp(-(t - opened) * 3) * Math.sin((t - opened) * 14) : 0, shake = ram && !opened ? strikes.reduce((s, h) => (t > h && t < h + 0.4 ? s + 0.09 * Math.exp(-(t - h) * 9) : s), 0) : 0;
    fort.leaves.forEach((b, k) => { const s = k ? 1 : -1; set(b, F.gate.x + s * F.gate.half, 0, F.face + F.batter * (top - 1) - (ram ? 0.35 : 0.3), 0, s * (swing + shake)); });
    if (broken) set(fort.heap, 0, (smooth(0.15, 0.8, t - broken) - 1) * 1.3, 0); else c.setBone(0, fort.heap, HIDDEN);
    for (const p of fort.chunks) {
      if (!p.fall || t < p.fall.t) { set(p.bone, ...p.at); continue; }
      const f = p.fall, v = t - f.t, drop = Math.sqrt(2 * Math.max(0.1, p.at[1] - f.y) / 9.8), k = Math.min(1, v / drop);
      set(p.bone, lerp(p.at[0], f.x, k), Math.max(f.y, p.at[1] - 4.9 * v * v) - (f.sink ? 1.2 * smooth(0.1, 0.6, t - f.sink) : 0), lerp(p.at[2], f.z, k), f.spin[0] * k, f.spin[1] * k, f.spin[2] * k);
    }
    steps.forEach((l, n) => {
      // portata per lungo, col piede davanti; poi in piedi; respinta, cade verso chi assale
      const k = gone(l), r = raised(), tilt = l.fall ? tiltOf(l) : lerp(-Math.PI / 2, LEAN, r), up = smooth(0.35, 0.85, t) * 0.92 * (1 - r) + 0.06;
      const [x, z] = world(wall, lerp(l.from, foot, k), lerp(l.w0, l.w, k)); c.setBone(0, fort.ladders[n], place(m2, x, at(x, z) + up, z, tilt, wall.yaw + Math.PI));
    });
    machine(crowds.engine, t);
    for (const one of Object.values(crowds)) one.flush();
  }
  function machine(c, t) {
    if (engine.type === T.CANNONE_ASSEDIO) { c.setBone(0, 0, based(engine.x, engine.z, engine.yaw, M)); c.setGround(0, ...site.ground(engine.x, engine.z)); return; }
    if (ram) {
      const [x, z] = shed ?? amid(), far = Math.hypot(x - engine.x, z - engine.z), next = strikes.find(h => h >= t), before = strikes.findLast(h => h < t), wound = next !== undefined && !(ctx.over() && !won) ? 0.75 * smooth(0.65, 0.16, next - t) - (0.75 + RAM.hit) * smooth(0.16, 0, next - t) : 0, rebound = before !== undefined ? RAM.hit * Math.exp(-(t - before) * 6) : 0;
      const s = -wound + (next !== undefined && next - t < 0.16 ? 0 : rebound);
      based(x, z, engine.yaw, M); c.setBone(0, 0, M); c.setGround(0, ...site.ground(x, z)); c.setBone(0, 1, mul(m1, M, place(m2, 0, RAM.log, s)));
      for (const [b, f] of [[2, 1.6], [3, -1.6]]) c.setBone(0, b, mul(m1, M, place(m2, 0, 0.44, f, far / 0.44)));
      return;
    }
    const pose = sweep(t), { tip, pouch, pitch } = reachOf(pose), { pivot, short } = TREB, put = (b, ...p) => c.setBone(0, b, mul(m1, M, place(m2, ...p)));
    based(engine.x, engine.z, engine.yaw, M); c.setBone(0, 0, M); c.setGround(0, ...site.ground(engine.x, engine.z));
    put(1, 0, pivot, 0, pose.arm); put(2, 0, pivot - Math.sin(pose.arm) * short, Math.cos(pose.arm) * short, 0.12 * Math.sin(t * 4) * clamp(pose.arm)); put(3, 0, tip[0], tip[1], pitch);
    for (const n of [0, 1]) { const p = stoneAt(n, t, M); c.setBone(0, 4 + n, p ? place(m1, ...p, t > (shots[n]?.go ?? 99) ? Math.min(t, shots[n].hit) * 5 : 0) : HIDDEN); }
    c.setBone(0, 6, pose.winch ? mul(m1, M, stretch(m2, [0, 0.95, -3.1], [0, tip[0], tip[1]])) : HIDDEN);
  }
  // Metri che una figura può stare sopra il suolo
  const high = a => (a.wall || a.aloft || a.mode === "climb" || a.mode === "topple" || a.slide ? top + 0.5 : 0);
  // per le prove: che cosa si è rotto, la pietra del trabucco, la posa del suo braccio, le macerie
  const state = () => ({ opened: Boolean(opened), broken: Boolean(broken), fallen: fort.chunks.filter(c => c.fall).length, stones: treb ? shots.map((s, n) => ({ ...s, at: stoneAt(n, now(), based(engine.x, engine.z, engine.yaw, mat())) })) : [], arm: treb ? sweep(now()).arm : null, strikes, ladders: steps.map(l => ({ w: l.w, up: raised() > 0.99 && !l.fall })) });
  return { crowds, reset, act, move, part, draw, schedule, mound, state, high, top, idles: a => a.mode === "carry" || (winding() && a.unit === engine), lifted: a => (a.wall || a.aloft ? top : 0), busy: a => ["climb", "enter", "carry", "topple", "scale"].includes(a.mode) };
}
