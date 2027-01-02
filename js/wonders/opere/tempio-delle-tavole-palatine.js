// tempio-delle-tavole-palatine: le due file di colonne doriche rimaste, dieci a nord e cinque a sud, legate dall'architrave, senza
// tetto. Le regole di WORKS (works.js). Fronte verso +z, il fianco sud. I pezzi comuni sono in parts.js.
import { box, column, jitter, mix, plate, shade, work, meadow } from "../parts.js";

export default work("tempio-delle-tavole-palatine", {
  larghezza_m: 38, profondita_m: 20, altezza_m: 7.3, stilobate_m: 34.3, colonne: 15, colonne_nord: 10, colonne_sud: 5,
}, (p, fine, m) => {
  const STONE = "#c3a66e", OLD = "#a8996f", BLOCK = "#b7a785", EARTH = "#a2906a";
  const step = 3.06, foot = 1.2, cap = 6.6, at = i => -step * 5.5 + i * step;

  p.land(() => {
    const W = m.larghezza_m / 2, D = m.profondita_m / 2;
    plate(p, [[-W, D], [W, D], [W, -D], [-W, -D]], 0, EARTH);
    for (let k = 0; k < (fine ? 70 : 2); k++) {
      const x = (jitter(k * 3) - 0.5) * (2 * W - 4), z = (jitter(k * 7) - 0.5) * (2 * D - 4), r = 0.7 + jitter(k * 11) * 1.4;
      plate(p, [[x - r, z], [x, z + r * 0.7], [x + r, z], [x, z - r * 0.7]], 0.04 + k * 0.0005, meadow(x * 3, 0, z * 3));
    }
  });

  // i gradini sotto le due file: a nord lunghi, a sud solo dal capo di est
  for (const [z, from, n] of [[-5.9, 2, m.colonne_nord], [5.9, 7, m.colonne_sud]]) {
    const a = at(from) - 1.4, b = at(from + n - 1) + 1.4;
    box(p, [a - 0.6, b + 0.5], [0, 0.55], [z - 1.6, z + 1.6], shade(BLOCK, 0.88), { low: shade(BLOCK, 0.65), top: BLOCK });
    box(p, [a, b], [0.55, foot], [z - 1.05, z + 1.05], BLOCK, { low: shade(BLOCK, 0.8), top: shade(BLOCK, 1.08) });
    for (let i = 0; i < n; i++) {
      const x = at(from + i), tone = mix(STONE, OLD, jitter(from * 7 + i) * 0.8);
      column(p, x, z, { y0: foot, y1: cap, r0: 0.72, r1: 0.55, n: fine ? 16 : 5, flute: 0.78, cap: [0.95, 0.35, 0.3], color: tone });
    }
    for (let i = 0; i < n - 1; i++) {
      const x = at(from + i), tone = shade(mix(STONE, OLD, 0.5), 0.9 + jitter(i * 3 + from) * 0.2);
      box(p, [x, x + step - 0.04], [cap, m.altezza_m - jitter(i * 5 + from) * 0.08 * (i ? 1 : 0)], [z - 0.62, z + 0.62], tone, { low: shade(tone, 0.8) });
    }
    box(p, [at(from) - 0.8, at(from)], [cap, cap + 0.55], [z - 0.62, z + 0.62], OLD);
    box(p, [at(from + n - 1), at(from + n - 1) + 0.8], [cap, cap + 0.6], [z - 0.62, z + 0.62], OLD);
  }
  // le fondazioni della cella e i blocchi caduti
  for (const z of [-2.6, 2.6]) for (let i = 0; i < (fine ? 10 : 2); i++) {
    const w = fine ? 1.7 : 8.4, x = -6 + i * w;
    box(p, [x, x + w - 0.15], [0, 0.4 + jitter(i * 3 + z) * 0.25], [z - 0.5, z + 0.5], BLOCK, { low: shade(BLOCK, 0.7), top: shade(BLOCK, 1.1) });
  }
  for (const [x, z, w, d] of [[-14, 4.5, 1.6, 1.1], [-10, 7.5, 1.2, 1.3], [-4, 7, 1.8, 0.9], [-16, -1, 1.1, 1.4], [16, 0, 1, 1.6], [12, 1.5, 1.4, 0.8]].slice(0, fine ? 6 : 2)) {
    box(p, [x - w / 2, x + w / 2], [0, 0.6], [z - d / 2, z + d / 2], BLOCK, { low: shade(BLOCK, 0.75), top: shade(BLOCK, 1.12) });
  }
}, { turned: true });
