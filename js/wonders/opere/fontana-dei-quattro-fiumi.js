// fontana-dei-quattro-fiumi: l'obelisco di granito rosa alto su una roccia di travertino forata, con le quattro grandi figure
// dei fiumi sedute agli angoli e la vasca ovale d'acqua. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { ball, box, crag, drum, jitter, line, plate, prism, round, shade, strut, work, TAU } from "../parts.js";

export default work("fontana-dei-quattro-fiumi", {
  larghezza_m: 18.9, profondita_m: 15.9, altezza_m: 30, fiumi: 4, obelischi: 1,
}, (p, fine, m) => {
  const RIM = "#d9cdb5", ROCK = "#efdfbb", LIGHT = "#f7ebcd", FIGURE = "#faf6ea", AQUA = "#57aeb0", FOAM = "#d3efea", GRANITE = "#d9c0aa",
    BASE = "#d3a790", BRONZE = "#44604e", PALM = "#c9b98f", DARK = "#8d7757";
  const RX = m.larghezza_m / 2, RZ = m.profondita_m / 2, N = fine ? 40 : 14;

  // --- la vasca ovale col bordo e l'acqua ---
  const outer = round(RX, RZ, N), inner = round(RX - 0.7, RZ - 0.7, N);
  for (let k = 0; k < N; k++) {
    const [a, b, c, d] = [outer[k], outer[(k + 1) % N], inner[(k + 1) % N], inner[k]];
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 1, b[1]], [a[0], 1, a[1]], [shade(RIM, 0.75), shade(RIM, 0.75), RIM, RIM]);
    p.quad([a[0], 1, a[1]], [b[0], 1, b[1]], [c[0], 1, c[1]], [d[0], 1, d[1]], shade(RIM, 1.08));
    p.quad([d[0], 1, d[1]], [c[0], 1, c[1]], [c[0], 0.6, c[1]], [d[0], 0.6, d[1]], shade(RIM, 0.7));
  }
  plate(p, inner, 0.65, AQUA);

  // --- la roccia: quattro piloni agli angoli che si uniscono in alto e lasciano i varchi da cui si vede attraverso ---
  const rock = (y, k) => shade(jitter(k) < 0.5 ? ROCK : LIGHT, 0.86 + 0.16 * Math.min(1, y / 5) + jitter(k + 3) * 0.1);
  const n = fine ? 9 : 5;
  const blob = (cx, cz, levels, seed) => {
    const rows = levels.map(([y, rx, rz, dx = 0, dz = 0]) => ({ y, pts: Array.from({ length: n + 1 }, (_, i) => {
      const a = (i % n) / n * TAU, q = 1 + (fine ? (jitter(seed + (i % n) * 5 + y * 3) - 0.5) * 0.35 : 0);
      return [cx + dx + rx * q * Math.sin(a), cz + dz + rz * q * Math.cos(a)];
    }) }));
    const pts = crag(p, { rows, color: rock, seed });
    plate(p, pts.at(-1).slice(0, -1).map(q => [q[0], q[2]]), pts.at(-1)[0][1], LIGHT);
  };
  const legs = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  for (const [i, [sx, sz]] of legs.entries()) {
    const mid = fine ? [[1.8, 2.1, 1.9, sx * 0.1, sz * 0.1]] : [];
    blob(sx * 3.4, sz * 2.7, [[0.6, 2.8, 2.4], ...mid, [3, 2.2, 2, -sx * 0.5, -sz * 0.4], [5.4, 2.2, 2, -sx * 1.7, -sz * 1.4]], 11 + i * 31);
  }
  blob(0, 0, [[4.4, 3.9, 3.2], [6.4, 3, 2.5], [8.4, 1.8, 1.7]], 7);

  // --- le quattro figure sedute, più grandi del vero: gambe, busto, testa e un braccio che si muove ---
  const skin = shade(FIGURE, 0.82);
  const figure = (sx, sz, arm) => p.within(([x, y, z]) => {
    const a = Math.atan2(sx, sz * 1.4), c = Math.cos(a), s = Math.sin(a);
    return [x * c + z * s + sx * 4.1, y, -x * s + z * c + sz * 3.2];
  }, () => {
    // un membro tondo, grosso r0 in partenza e r1 in arrivo
    const limb = (a, b, w0, w1) => {
      const r0 = w0 * 1.45, r1 = w1 * 1.45;
      const d = b.map((v, i) => v - a[i]), long = Math.hypot(...d), u = d.map(v => v / long);
      const side = Math.abs(u[1]) > 0.9 ? [1, 0, 0] : [u[2], 0, -u[0]], len = Math.hypot(...side), e = side.map(v => v / len);
      const g = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]], K = fine ? 6 : 3;
      const at = (q, r, k) => q.map((v, i) => v + r * (Math.cos(k / K * TAU) * e[i] + Math.sin(k / K * TAU) * g[i]));
      for (let k = 0; k < K; k++) p.quad(at(a, r0, k), at(a, r0, k + 1), at(b, r1, k + 1), at(b, r1, k), k % 2 ? FIGURE : skin);
    };
    // seduta di traverso sulla roccia: una gamba piegata, l'altra distesa, il busto che si gira, un braccio levato
    limb([0, 3.1, -0.4], [arm * 0.5, 4.2, -0.5], 0.75, 0.6);
    limb([arm * 0.5, 4.2, -0.5], [arm * 0.3, 5.3, -0.6], 0.6, 0.85);
    ball(p, [arm * 0.15, 5.95, -0.3], 0.68, FIGURE, fine ? 7 : 4);
    limb([-arm * 0.3, 3.2, -0.2], [-arm * 0.9, 3.7, 1.4], 0.5, 0.36);
    limb([-arm * 0.9, 3.7, 1.4], [-arm * 0.6, 1.9, 2], 0.36, 0.2);
    limb([arm * 0.3, 3, -0.1], [arm * 1.5, 2.8, 1.2], 0.48, 0.34);
    limb([arm * 1.5, 2.8, 1.2], [arm * 2.5, 1.8, 1.4], 0.34, 0.2);
    limb([arm * 0.9, 5.2, -0.6], [arm * 2.1, 5, 0], 0.34, 0.24);
    limb([arm * 2.1, 5, 0], [arm * 2.4, 6.3, 0.3], 0.24, 0.14);
    if (fine) {
      limb([-arm * 0.4, 5.1, -0.6], [-arm * 1.5, 4.1, 0], 0.32, 0.22);
      limb([-arm * 1.5, 4.1, 0], [-arm * 1.2, 3.4, 1], 0.22, 0.14);
      // il panneggio
      p.tri([-0.9, 3.6, 0], [0.9, 3.6, 0], [-arm * 0.2, 1.5, 0.9], shade(FIGURE, 0.74));
    }
  });
  legs.forEach(([sx, sz], i) => figure(sx, sz, i % 2 ? 1 : -1));
  // lo stemma sul davanti e dietro, la palma, il cavallo e il leone, e l'acqua che cade
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([-1, 2.2], [1, 2.2]) : line([1, -2.2], [-1, -2.2]);
    p.quad(f(0.3, 6.2, 0), f(1.7, 6.2, 0), f(2, 7.9, 0.1), f(0, 7.9, 0.1), FIGURE);
    p.tri(f(0.3, 6.2, 0), f(1.7, 6.2, 0), f(1, 5.4, 0), FIGURE);
    p.tri(f(0.4, 7.9, 0.1), f(1.6, 7.9, 0.1), f(1, 8.9, 0.1), FIGURE);
    if (fine) p.quad(f(0.65, 6.6, 0.15), f(1.35, 6.6, 0.15), f(1.35, 7.5, 0.2), f(0.65, 7.5, 0.2), DARK);
    if (fine) for (const x of [-1.6, 1.4]) p.quad([s * x - 0.35, 0.68, s * 4.4], [s * x + 0.35, 0.68, s * 4.4], [s * x + 0.2, 3.4, s * 3.7], [s * x - 0.2, 3.4, s * 3.7], FOAM);
  }
  if (fine) {
    strut(p, [2.5, 3, -0.4, 0.22, 0.22], [2.9, 8, -0.8, 0.15, 0.15], PALM);
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * TAU, at = (r, y, e) => [2.9 + r * Math.sin(a) + e * Math.cos(a), y, -0.8 + r * Math.cos(a) - e * Math.sin(a)];
      p.tri(at(0, 8, 0), at(1.2, 8.7, -0.35), at(2, 8, 0), PALM);
      p.tri(at(0, 8, 0), at(2, 8, 0), at(1.2, 8.7, 0.35), shade(PALM, 1.12));
    }
    for (const [s, color] of [[-1, FIGURE], [1, LIGHT]]) {
      strut(p, [s * 3.2, 0.65, 0, 0.5, 0.45], [s * 3.8, 2.4, 0, 0.4, 0.35], color);
      ball(p, [s * 4.1, 2.7, 0], 0.55, color, 6);
    }
  }

  // --- il piedistallo, l'obelisco di granito e la colomba di bronzo ---
  const slabs = [[8.4, 9.1, 1.75], [9.1, 12, 1.4], [12, 12.6, 1.75], [12.6, 13.2, 1.1]];
  for (const [y0, y1, r] of fine ? slabs : [[8.4, 12, 1.45], [12, 13.2, 1.7]]) box(p, [-r, r], [y0, y1], [-r, r], BASE, { low: shade(BASE, 0.85), top: shade(BASE, 1.1) });
  drum(p, { n: 4, r0: 0.85 * Math.SQRT2, r1: 0.55 * Math.SQRT2, y0: 13.2, y1: 27.2, color: GRANITE, low: shade(GRANITE, 0.9), top: null });
  drum(p, { n: 4, r0: 0.55 * Math.SQRT2, r1: 0, y0: 27.2, y1: 28.2, color: GRANITE });
  if (fine) for (const s of [-1, 1]) for (let y = 14; y < 26.5; y += 1.25) {
    const r = 0.85 - 0.3 * (y - 13.2) / 14, w = r * 0.45;
    p.quad([-w, y, s * (r + 0.02)], [w, y, s * (r + 0.02)], [w, y + 0.7, s * (r - 0.005)], [-w, y + 0.7, s * (r - 0.005)], shade(GRANITE, 0.72));
  }
  // la colomba col ramo d'ulivo
  drum(p, { n: fine ? 6 : 4, r0: 0.25, r1: 0.4, y0: 28.1, y1: 28.6, color: BRONZE });
  ball(p, [0, 29, 0], 0.48, BRONZE, fine ? 6 : 4);
  for (const s of [-1, 1]) p.tri([0, 28.9, 0.2], [0, 28.9, -0.3], [s * 1.1, 29.5, -0.1], BRONZE);
  prism(p, [[0.2, 0.3], [0.5, 0.3], [0.5, 0.1]], 29.1, m.altezza_m, { color: BRONZE });
}, { turned: true });
