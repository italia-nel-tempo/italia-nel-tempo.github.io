// ponte-visconteo-di-valeggio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  archway, beam, box, crag, drum, jitter, lerp, line, mix, moved, oval, plate, river, round, shade, slab, steps, tree,
  work,
} from "../parts.js";


// Ponte visconteo di Valeggio: il tratto della diga attorno al Mincio. Il terrapieno coi muri a scarpa e i contrafforti, la rocca
// centrale vuota, più alta verso valle, la campata di ferro al posto di quella saltata e, di là dal fiume, il moncone coperto d'edera.
export default work("ponte-visconteo-di-valeggio", {
  altezza_m: 9, larghezza_base_m: 25, larghezza_cima_m: 22, rocche_disegnate: 1, campate_di_ferro: 1,
}, (p, fine, m) => {
  const WALL = "#d9b48f", LOW = "#a68a6c", BRICK = "#e2b18a", IVY = "#7c9a4a", ROAD = "#8d8a84", BANK = 1.2, TOP = 0.3 + m.altezza_m, END = 64, L = 61;
  const B = m.larghezza_base_m / 2, Z = m.larghezza_cima_m / 2, RIVER = [3, 21], CREST = TOP + 2.2, deep = oval(END, 27, 0.72);
  p.within(moved(0, 0, 0, -0.14), () => {
    river(p, { water: RIVER, end: END, deep, shadow: 3, high: BANK, n: fine ? 8 : 3, quay: "#87805f", ground: "#7f9a52" });
    // il canale lungo la diga e la briglia che increspa l'acqua a valle
    if (fine) p.quad([RIVER[0], 0.45, 18], [RIVER[1], 0.45, 22], [RIVER[1], 0.45, 23.4], [RIVER[0], 0.45, 19.6], "#cfdde0");
    // il terrapieno: muri a scarpa, parapetti sbrecciati, la strada in mezzo
    const dams = [[-L, 1.5], [22.5, L]];
    for (const [a, b] of dams) {
      for (const s of [-1, 1]) {
        p.quad([a, 0.3, s * B], [b, 0.3, s * B], [b, TOP, s * Z], [a, TOP, s * Z], [LOW, LOW, WALL, WALL]);
        beam(p, { from: a, to: b, z: s > 0 ? [Z - 1, Z] : [-Z, -Z + 1], y0: TOP, y1: CREST - 0.9, color: WALL });
        const f = s > 0 ? line([a, Z], [b, Z]) : line([b, -Z], [a, -Z]), n = Math.round((b - a) / (fine ? 2.3 : 5.5));
        for (let k = 0; k < n; k++) {                                                                       // merli in rovina, alti diversi
          const u = (k + 0.5) / n * f.span, h = 0.7 + 1.7 * jitter(k * 5 + s + a), w = f.span / n * 0.3, y = CREST - 0.9, c = shade(WALL, 0.9 + 0.2 * jitter(k * 3));
          p.quad(f(u - w, y), f(u + w, y), f(u + w * 0.8, y + h), f(u - w * 0.7, y + h * 0.85), c);
          if (fine) { p.quad(f(u - w, y, -1), f(u + w, y, -1), f(u + w * 0.8, y + h, -1), f(u - w * 0.7, y + h * 0.85, -1), c);
            p.quad(f(u + w * 0.8, y + h), f(u - w * 0.7, y + h * 0.85), f(u - w * 0.7, y + h * 0.85, -1), f(u + w * 0.8, y + h, -1), shade(c, 1.15));
            for (const [e, v] of [[-w, -w * 0.7], [w, w * 0.8]]) p.quad(f(u + e, y), f(u + v, y + h * 0.85), f(u + v, y + h * 0.85, -1), f(u + e, y, -1), shade(c, 0.8)); }
        }
        if (fine) for (let x = a + 1.2; x < b - 0.5; x += 2.4) {                                             // contrafforti
          const q = (y, w, out) => { const z = s * (lerp(B, Z, (y - 0.3) / m.altezza_m) + out); return [x + w, y, z]; };
          p.quad(q(0.3, -0.4, 0.45), q(0.3, 0.4, 0.45), q(TOP - 0.6, 0.4, 0.4), q(TOP - 0.6, -0.4, 0.4), ["#c29d78", "#c29d78", "#efcda8", "#efcda8"]);
          for (const w of [-0.4, 0.4]) p.quad(q(0.3, w, 0), q(0.3, w, 0.45), q(TOP - 0.6, w, 0.4), q(TOP - 0.6, w, 0), "#7d6048");
        }
      }
      for (const x of [a, b]) p.quad([x, 0.3, B], [x, 0.3, -B], [x, TOP, -Z], [x, TOP, Z], [LOW, LOW, "#a88a68", "#a88a68"]);
      p.quad([a, TOP, Z], [b, TOP, Z], [b, TOP, -Z], [a, TOP, -Z], "#93a05c");
      p.quad([a, TOP + 0.08, 4], [b, TOP + 0.08, 4], [b, TOP + 0.08, -4], [a, TOP + 0.08, -4], ROAD);
    }
    // la campata di ferro: due travi reticolari sotto la strada
    const [x0, x1] = [1.5, 22.5], IRON = "#4d5a57";
    box(p, [x0, x1], [TOP - 0.5, TOP + 0.08], [-4.3, 4.3], IRON, { top: ROAD });
    for (const s of [-1, 1]) {
      const z = s * 4.2, n = fine ? 8 : 4, w = (x1 - x0) / n;
      beam(p, { from: x0, to: x1, z: [z - 0.15, z + 0.15], y0: TOP - 2.8, y1: TOP - 2.4, color: IRON });
      beam(p, { from: x0, to: x1, z: [z - 0.1, z + 0.1], y0: TOP + 1, y1: TOP + 1.25, color: "#6d7a77" });
      for (let k = 0; k < n; k++) for (const [u, v] of [[0, 1], [1, 0]])
        p.quad([x0 + (k + u) * w - 0.14, TOP - 2.6, z], [x0 + (k + u) * w + 0.14, TOP - 2.6, z], [x0 + (k + v) * w + 0.14, TOP - 0.4, z], [x0 + (k + v) * w - 0.14, TOP - 0.4, z], IRON);
    }
    // la rocca centrale: quattro muri attorno al vuoto, quello verso valle più alto e coronato di beccatelli; la strada passa dentro
    const [r0, r1, S, N] = [-21, -1, B + 1.5, -B - 0.5], TALL = 27, SIDE = 19.5, T = 1.8;
    const ruin = (x, k) => (jitter(Math.round(x) * 7 + k) - 0.5) * 1.6;
    for (const [z, tall, k] of [[S, TALL - 4, 1], [N + T, SIDE, 2]]) {
      const jag = fine ? steps(r1, r0, 10).map(x => [x, tall + (k === 2 ? ruin(x, 3) : 0)]) : [[r1, tall], [r0, tall]];
      const hole = (x, y, w, h) => [[x - w, y], [x - w, y + h], [x + w, y + h], [x + w, y]];
      const holes = k === 1 ? (fine ? [hole(-15.5, 17.2, 0.75, 2.6), hole(-7.5, 17.2, 0.75, 2.6), hole(-6.3, 10.6, 1.5, 3.2), hole(-14.8, 11, 0.8, 2.2)] : [hole(-6.3, 10.6, 1.5, 3.2)]) : [];
      slab(p, { outline: [[r0, 0.3], [r1, 0.3], ...jag], holes, z: [z - T, z], color: y => mix(LOW, BRICK, Math.min(1, y / 10)), reveal: "#6d5240",
        cut: (a, b) => a[1] > 5 && b[1] > 5 && a[0] !== b[0] });
    }
    for (const x of [r0, r1 - T]) {                                                                          // i fianchi con la porta per la strada
      p.within((s => ([a, y, b]) => [s + b, y, a])(x), () => {
        const gate = archway(-3.6, 3.6, { base: TOP, spring: TOP + 3.4, rise: 3.6, seg: fine ? 10 : 4 }), top = fine
          ? steps(S, N, 9).map((z, k) => [z, (k ? SIDE : TALL - 4) + ruin(z, x)]) : [[S, SIDE], [N, SIDE]];
        slab(p, { outline: [[N, 0.3], [-7, 0.3], [-7, TOP], ...gate, [7, TOP], [7, 0.3], [S, 0.3], ...top], z: [0, T],
          color: y => mix(LOW, BRICK, Math.min(1, y / 10)), reveal: "#7a5c46", cut: (a, b) => a[1] > TOP - 0.1 && b[1] > TOP - 0.1 });
      });
    }
    // il coronamento sporgente a beccatelli, coi vani scuri fra l'uno e l'altro
    const out = 1.1, C0 = TALL - 4.2;
    const crown = [line([r0, S], [r1, S]), line([r1, S], [r1, S - 5]), line([r0, S - 5], [r0, S])];
    for (const [k, f] of crown.entries()) {
      const n = Math.round(f.span / (fine ? 1.7 : 4)), e = k ? 0 : out;
      p.quad(f(-e, C0 + 2.4, out), f(f.span + e, C0 + 2.4, out), f(f.span + e, TALL, out), f(-e, TALL, out), "#efc29a");
      p.quad(f(0, C0, 0.02), f(f.span, C0, 0.02), f(f.span + e, C0 + 2.4, out), f(-e, C0 + 2.4, out), "#4d392c");
      p.quad(f(-e, C0 - 0.4, -T), f(f.span + e, C0 - 0.4, -T), f(f.span + e, TALL, -T), f(-e, TALL, -T), "#a87857");
      p.quad(f(-e, TALL, out), f(f.span + e, TALL, out), f(f.span + e, TALL, -T), f(-e, TALL, -T), "#b7a06d");
      for (let i = 0; i <= n; i++) { const u = i / n * f.span, w = fine ? 0.33 : 0.9;
        p.quad(f(u - w, C0, 0.1), f(u + w, C0, 0.1), f(u + w, C0 + 2.4, out + 0.05), f(u - w, C0 + 2.4, out + 0.05), "#efc29a"); }
    }
    for (const x of [r0, r1]) p.quad([x, 14, S], [x, 14, S - 5], [x, TALL, S - 5], [x, TALL, S], BRICK);
    p.quad([r0, 14, S - 5], [r1, 14, S - 5], [r1, 14, S - T], [r0, 14, S - T], "#8a6b52");
    // il moncone di là dal fiume, coperto d'edera, e i muri dell'arco crollato
    const stub = (a, b, z0, z1, y1, k) => crag(p, { rows: [0.3, 6, 12, k => y1 + 2.6 * (jitter(k * 3 + z1) - 0.6)].map((y, j) => ({
      y, pts: [[a, z1], [(a + b) / 2, z1 + 0.6], [b, z1], [b, z0], [(a + b) / 2, z0 - 0.4], [a, z0], [a, z1]]
      .map(([x, z]) => [x + (j < 2 && x === a ? -0.8 * (2 - j) : 0), z]) })), rough: fine ? 0.45 : 0, seed: k,
      color: (y, s) => (jitter(s) < 0.78 ? shade(IVY, 0.75 + 0.5 * jitter(s + 1)) : shade(WALL, 0.75 + 0.3 * jitter(s + 2))) });
    stub(23, 36, 5.5, S - 0.5, 18.5, 5);
    stub(24, 35, -S + 1.5, -5.5, 16.5, 60);
    plate(p, [[23, 5.5], [36, 5.5], [36, S - 0.5], [23, S - 0.5]], 16.4, shade(IVY, 0.8));
    plate(p, [[24, -S + 1.5], [35, -S + 1.5], [35, -5.5], [24, -5.5]], 14.4, shade(IVY, 0.8));
    // cespugli sulle rive e cipressi
    const green = fine ? [[-24, 17, 4.5, 3], [-18, 17.5, 3.6, 3.2], [-11, 17.8, 3, 2.6], [-3, 17.3, 6, 3.2], [-0.5, 16, 5, 2.2], [38, 16.5, 5, 3.4],
      [44, 17.5, 4, 3], [-30, -17, 5, 3], [-6, -17, 5, 3], [27, -17, 5, 3], [-46, 18, 4, 3]]
      : [[-3, 17.3, 6, 3.2], [38, 16.5, 5, 3.4], [-24, 17, 4.5, 3]];
    for (const [k, [x, z, h, r]] of green.entries()) drum(p, { x, z, n: 6, r0: r, r1: r * 0.45, y0: BANK, y1: BANK + h, color: shade("#6d8f45", 0.85 + 0.3 * jitter(k)), low: "#40592f" });
    if (fine) for (const [x, z, h] of [[-52, 18, 13], [-48.5, 19.5, 11], [50, 18, 14], [53, 17, 11], [-50, -18, 13], [48, -19, 12], [57, -15.5, 12]]) tree(p, [x, BANK, z], h, 1.5, "#4d6a40", 6);
  });
}, { turned: true });
