// monte-d-accoddi: la terrazza a tronco di piramide in pietra, a due ordini, con la lunga rampa che sale da sud e il menhir accanto. La rampa guarda +z.
import { box, jitter, plate, shade, work } from "../parts.js";

const STONE = "#aaa290", EARTH = "#9c8c6a", BOULDER = "#c0b9a8", GREEN = "#7f8f4e";

export default work("monte-d-accoddi", { larghezza_m: 37.5, profondita_m: 72, altezza_m: 9, rampa_m: 41.5, menhir_m: 4.4 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, foot = Z - m.rampa_m;
  const ring = ([x0, x1], [z0, z1], y) => [[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]];
  // tronco di piramide fra due rettangoli, a corsi di pietre
  const frustum = (a, b, color, top, courses) => {
    for (let c = 0; c < courses; c++) {
      const at = t => a.map((q, i) => q.map((v, j) => v + (b[i][j] - v) * t));
      const [q, r] = [at(c / courses), at((c + 1) / courses)], tone = shade(color, 0.88 + 0.07 * (c % 3));
      for (let k = 0; k < 4; k++) {
        const parts = fine ? 10 : 1, mix = (u, v, t) => u.map((w, j) => w + (v[j] - w) * t);
        for (let i = 0; i < parts; i++) {
          const [s, t] = [i / parts, (i + 1) / parts], stone = shade(tone, (k === 1 ? 0.88 : 1) * (fine ? 0.86 + 0.28 * jitter(i * 7 + k * 31 + c * 13 + a[0][0]) : 1));
          p.quad(mix(q[k], q[(k + 1) % 4], s), mix(q[k], q[(k + 1) % 4], t), mix(r[k], r[(k + 1) % 4], t), mix(r[k], r[(k + 1) % 4], s), stone);
        }
      }
    }
    p.quad(...b, top);
  };
  frustum(ring([-X, X], [-Z, foot], 0), ring([-X + 3.6, X - 3.6], [-Z + 3.4, foot - 2.6], 5.4), STONE, EARTH, fine ? 5 : 2);
  frustum(ring([-X + 6, X - 6], [-Z + 5.6, foot - 4.6], 5.4), ring([-X + 8.2, X - 8.2], [-Z + 7.6, foot - 6.4], H), shade(STONE, 0.97), EARTH, fine ? 3 : 1);
  // la rampa: larga 7 m al piede e 13,5 contro la terrazza, coi muretti ai lati
  const n = fine ? 12 : 3, half = t => 6.75 + (3.5 - 6.75) * t, z = t => foot - 2.6 + (Z - foot + 2.6) * t, y = t => 5.4 * (1 - t) + 0.25 * t;
  for (let k = 0; k < n; k++) {
    const [a, b] = [k / n, (k + 1) / n];
    p.quad([-half(a), y(a), z(a)], [half(a), y(a), z(a)], [half(b), y(b), z(b)], [-half(b), y(b), z(b)], shade(EARTH, 0.95 + 0.08 * jitter(k * 5)));
    for (const s of [-1, 1]) {
      const u = t => s * half(t), v = t => s * (half(t) - 0.9), tone = shade(STONE, 0.9 + 0.2 * jitter(k * 7 + s));
      p.quad([u(a), 0, z(a)], [u(b), 0, z(b)], [u(b), y(b) + 0.7, z(b)], [u(a), y(a) + 0.7, z(a)], tone);
      p.quad([u(a), y(a) + 0.7, z(a)], [u(b), y(b) + 0.7, z(b)], [v(b), y(b) + 0.7, z(b)], [v(a), y(a) + 0.7, z(a)], shade(tone, 1.1));
      p.quad([v(a), y(a), z(a)], [v(b), y(b), z(b)], [v(b), y(b) + 0.7, z(b)], [v(a), y(a) + 0.7, z(a)], shade(tone, 0.85));
    }
  }
  p.quad([-3.5, 0, Z], [3.5, 0, Z], [3.5, 0.95, Z], [-3.5, 0.95, Z], shade(STONE, 0.9));
  // la scaletta dalla rampa alla cima
  for (let k = 0; k < 4; k++) box(p, [-2.2, 2.2], [5.4, 6.3 + k * 0.9], [foot - 5.6 - k * 0.4, foot - 2.6 - k * 1.25], shade(BOULDER, 0.95));
  // i massi al piede della terrazza
  if (fine) {
    const sides = [[[-X + 0.9, -Z + 0.9], [X - 0.9, -Z + 0.9]], [[-X + 0.9, -Z + 0.9], [-X + 0.9, foot - 0.9]], [[X - 0.9, -Z + 0.9], [X - 0.9, foot - 0.9]],
      [[-X + 0.9, foot - 0.9], [-7.6, foot - 0.9]], [[7.6, foot - 0.9], [X - 0.9, foot - 0.9]]];
    let seed = 0;
    for (const [a, b] of sides) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), count = Math.round(len / 2);
      for (let k = 0; k <= count; k++) {
        const x = a[0] + (b[0] - a[0]) * k / count, zz = a[1] + (b[1] - a[1]) * k / count, w = 0.55 + 0.35 * jitter(++seed), h = 0.8 + 1.3 * jitter(seed * 3);
        box(p, [x - w, x + w], [0, h], [zz - w, zz + w], shade(BOULDER, 0.8 + 0.3 * jitter(seed * 7)));
      }
    }
  }
  // il menhir a fianco della rampa
  box(p, [9.6, 10.9], [0, m.menhir_m], [Z - 12, Z - 11], shade(BOULDER, 1.08));
  box(p, [-11.2, -8.6], [0, 1], [Z - 17, Z - 14.6], BOULDER);
  p.land(() => plate(p, [[-13, Z], [13, Z], [13, foot], [-13, foot]], 0, GREEN));
}, { turned: true });
