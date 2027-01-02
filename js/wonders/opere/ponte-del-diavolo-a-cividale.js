// ponte-del-diavolo-a-cividale: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, TAU, WINDOW, along, archway, beam, box, drum, house, jitter, line, mix, moved, oval, pane, plate, prism,
  profile, relief, ringAt, roof, round, shade, slab, voussoirs, wall, work,
} from "../parts.js";


// Ponte del Diavolo a Cividale: due arcate disuguali di pietra grigia sulla gola del Natisone, la pila su un macigno in mezzo all'acqua
// verde; in cima il parapetto pieno coi lampioni e, alle teste, le case.
export default work("ponte-del-diavolo-a-cividale", {
  altezza_m: 22.5, lunghezza_m: 48, arcate: 2, luce_maggiore_m: 22, luce_minore_m: 19, larghezza_m: 3.6,
}, (p, fine, m) => {
  const STONE = "#d6cfbf", LOW = "#8f8878", LIGHT = "#ece6d8", W = "#2f8d86", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2 + 0.7, LEVEL = 0.4, ROAD = LEVEL + m.altezza_m - 1.1, END = 36;
  const edge = (m.lunghezza_m - m.luce_maggiore_m - m.luce_minore_m) / 4, a0 = -L + edge, a1 = a0 + m.luce_maggiore_m, b0 = a1 + 2 * edge, b1 = b0 + m.luce_minore_m, pier = (a1 + b0) / 2;
  const deep = oval(END, 24, 0.62), bend = v => 2.2 * Math.sin(v * 3 + 0.4);
  // la gola: due rive a picco, con un gradino di roccia al piede
  const bank = [[-END, 0], [-34, 17], [-31, ROAD - 0.4], [a0 - 0.6, ROAD - 0.6], [a0, 8.8], [a0 + 0.8, 7.6], [a0 + 2.6, 5], [a0 + 5.5, 1.6], [a0 + 7, 0],
    [b1 - 5.5, 0], [b1 - 4, 2], [b1 - 1.8, 6.5], [b1 - 0.8, 8.8], [b1, 10], [b1 + 0.6, ROAD - 0.6], [31, ROAD - 0.4], [34, 17], [END, 0]];
  const lay = (x, v) => { const c = Math.abs(x) < 25 ? bend(v) * Math.min(1, Math.abs(v) * 1.6) : 0; return along(bank, x - c); };
  p.within(moved(0, 0, 0, -0.26), () => {
    const xs = fine ? [...bank.map(q => q[0]), -28, 28, a0 + 1.6, a0 + 4, b1 - 2.9, -5, 5].sort((q, t) => q - t)
      : [-END, -34, -31, a0 - 0.6, a0, a0 + 2.6, a0 + 7, b1 - 5.5, b1 - 1.8, b1, b1 + 0.6, 31, 34, END];
    p.land(() => {
      relief(p, { xs, nz: fine ? 18 : 8, deep, fall: 0.16,
        y: (x, v) => lay(x, v) * (1 - 0.12 * Math.abs(v) + (fine ? 0.09 * Math.sin(x * 1.7 + v * 13) * (Math.abs(x) < 26 && Math.abs(v) > 0.12 ? 1 : 0) : 0)),
        color: (x, y, z) => {
          if (y < 0.3 && Math.abs(x) < 20) return "#c9c4b2";
          if (y > ROAD - 5 && Math.abs(x) > 22) return Math.abs(z) < 5 ? "#b7ad9c" : mix("#7f9a55", "#6b8549", 0.5 + 0.5 * Math.sin(x + z));
          return Math.sin(x * 0.9 + z * 0.55) + Math.sin(z * 0.8 - y * 0.5) > 0.35 ? mix("#4f6b3a", "#6d8749", 0.5 + 0.5 * Math.sin(z)) : shade("#b9b09b", 0.7 + 0.35 * Math.min(1, y / 16));
        } });
      // il Natisone, più scuro sotto il ponte, con un banco di ghiaia
      const rows = fine ? 12 : 4;
      for (let k = 0; k < rows; k++) {
        const [u, v] = [k, k + 1].map(q => -1 + 2 * q / rows), tint = q => (Math.abs(q) < 0.2 ? "#1f655f" : W),
          [ea, eb] = [u, v].map(q => [a0 + 5.6, b1 - 4.4].map(x => x + bend(q) * Math.min(1, Math.abs(q) * 1.6)));
        p.quad([ea[0], LEVEL, u * deep(ea[0])], [ea[1], LEVEL, u * deep(ea[1])], [eb[1], LEVEL, v * deep(eb[1])], [eb[0], LEVEL, v * deep(eb[0])], [tint(u), tint(u), tint(v), tint(v)]);
      }
      if (fine) plate(p, [[-3, -20], [0, -21], [2.5, -16], [3, -11], [1, -9.5], [-1.5, -14]], LEVEL + 0.12, "#d8d4c6");
      // il macigno sotto la pila e i massi nell'acqua
      const rock = (x, z, rx, rz, h, n, seed) => {
        const ringAt = k => Array.from({ length: n + 1 }, (_, i) => { const t = (i % n) / n * TAU; return [x + Math.cos(t) * rx * k, z + Math.sin(t) * rz * k]; });
        const pt = [[0, 1], [0.45, 0.92], [0.85, 0.7], [1, 0.3]].map(([y, k]) => ({ y: y * h, pts: ringAt(k) }));
        const grid = pt.map(({ y, pts }, j) => pts.map(([u, w], i) => { const s = seed + j * 57 + (i % n) * 13, o = j ? (jitter(s) - 0.5) * rx * 0.22 : 0;
          return [u + o, y + (j ? o * 0.4 : 0), w + (j ? (jitter(s + 2) - 0.5) * rz * 0.22 : 0)]; }));
        for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) p.quad(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i],
          shade("#c2baa6", 0.72 + 0.12 * j + 0.2 * jitter(seed + i * 5 + j)));
        plate(p, grid[3].slice(0, n).map(q => [q[0], q[2]]), h, "#d3ccb9");
      };
      rock(pier, 0, 4.6, 6.4, 5.4, fine ? 11 : 6, 3);
      if (fine) for (const [x, z, r, h, s] of [[-7, 8, 2.1, 1.8, 20], [-9.5, 10.5, 1.7, 1.5, 31], [-5.5, 11, 1.3, 1.2, 42], [2.8, 12, 1.4, 1.5, 53],
        [1.6, 19, 1.5, 1.4, 64]]) rock(x, z, r, r * 0.8, h, 6, s);
    });
    // le due arcate
    const spring = r => ROAD - 1.5 - r, openings = [[a0, a1], [b0, b1]].map(([a, b]) => archway(a, b, { base: 3, spring: spring((b - a) / 2), rise: (b - a) / 2, seg: fine ? 18 : 8 }));
    slab(p, { outline: profile({ from: -L, to: L, base: 3, top: ROAD, openings, n: 1 }), z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 13)), reveal: "#a39b88",
      cut: (a, b) => b[0] >= a[0] && a[0] >= a0 && b[0] <= b1 && (a[1] > 3 || b[1] > 3) });
    for (const s of [-1, 1]) {
      for (const pts of openings) voussoirs(p, pts.slice(1, -1), s * (Z + 0.07), 0.95, fine ? [LIGHT, "#c5bdab"] : [LIGHT]);
      // la lesena della pila, dal rostro fino alla piazzola sul parapetto
      const out = d => (s > 0 ? [Z - 0.2, Z + d] : [-Z - d, -Z + 0.2]);
      prism(p, [[pier - 1.6, s * Z], [pier, s * (Z + 2.2)], [pier + 1.6, s * Z]], 4.6, 9, { color: STONE, low: LOW, top: LIGHT });
      beam(p, { from: pier - 1.25, to: pier + 1.25, z: out(0.8), y0: 6, y1: ROAD - 0.4, color: LIGHT, low: LOW });
      beam(p, { from: -31, to: 31, z: out(0.35), y0: ROAD - 0.45, y1: ROAD, color: LIGHT });
      beam(p, { from: -L, to: L, z: s > 0 ? [Z - 0.7, Z] : [-Z, -Z + 0.7], y0: ROAD, y1: ROAD + 1.1, color: "#dcd5c6", top: "#f3eee2" });
      beam(p, { from: pier - 1.5, to: pier + 1.5, z: out(0.95), y0: ROAD, y1: ROAD + 1.1, color: LIGHT });
      if (fine) for (const x of [-20, -9, 13, 22]) { drum(p, { x, z: s * (Z - 0.35), n: 4, r0: 0.13, y0: ROAD + 1.1, y1: ROAD + 4.6, color: "#3c4642", top: null });
        drum(p, { x, z: s * (Z - 0.35), n: 6, r0: 0.3, r1: 0.42, y0: ROAD + 4.5, y1: ROAD + 5.2, color: "#fbf6e6" }); }
    }
    p.quad([-31, ROAD + 0.05, Z - 0.7], [31, ROAD + 0.05, Z - 0.7], [31, ROAD + 0.05, -Z + 0.7], [-31, ROAD + 0.05, -Z + 0.7], "#a8a094");
    p.land(() => {
      // le case alle due teste
      const house = (x, z, w, d, h, paint, axis) => {
        const y = ROAD - 1.5;
        box(p, [x - w / 2, x + w / 2], [y, ROAD + h], [z - d / 2, z + d / 2], paint, { top: null });
        roof(p, [x - w / 2 - 0.4, x + w / 2 + 0.4], [z - d / 2 - 0.4, z + d / 2 + 0.4], [ROAD + h, ROAD + h + 1.6], { axis, hip: 1.6, color: "#c0714f", wall: paint });
        if (!fine) return;
        for (const f of [line([x - w / 2, z + d / 2], [x + w / 2, z + d / 2]), line([x - w / 2, z - d / 2], [x - w / 2, z + d / 2])]) {
          const n = Math.max(1, Math.round(f.span / 2.6));
          for (let i = 0; i < n; i++) for (const up of [0.8, 3.6]) if (up + 1.6 < h) pane(p, f, (i + 0.5) / n * f.span, 0.42, ROAD + up, ROAD + up + 1.5, WINDOW);
        }
      };
      house(29.6, 11, 5.4, 6, 5, "#e9c48a", "z"); house(28.2, -7, 6, 7, 6.6, "#dd9f7c", "z");
      if (fine) house(27.6, -13.4, 5, 5, 5.2, "#ecd9b2", "z");
      house(-28.5, -8, 5.5, 8, 6, "#e4b285", "z");
      if (fine) for (const [x, z, h] of [[-28, 8, 4], [-26.5, 11, 3.4], [-30, 11.5, 4.2], [25.6, 14.8, 3.2], [-26, -14, 3.6]]) drum(p,
        { x, z, n: 6, r0: 1.9, r1: 0.9, y0: ROAD - 2.6, y1: ROAD - 2.4 + h, color: "#6f8d4a", low: "#40592f" });
    });
  });
}, { turned: true });
