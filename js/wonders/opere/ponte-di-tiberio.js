// ponte-di-tiberio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { STONE, archway, beam, mix, moved, oval, profile, river, slab, tree, voussoirs, work } from "../parts.js";


// Ponte di Tiberio: cinque arcate di pietra bianca coi piloni larghi, un'edicola cieca col timpano su ogni pila, la cornice sulle
// mensole e il parapetto a lastroni, più alto al centro dove sta l'iscrizione.
export default work("ponte-di-tiberio", {
  lunghezza_m: 62.6, larghezza_m: 8.6, arcate: 5, luci_centrali_m: 8.77, luci_laterali_m: 7.54, edicole_per_lato: 4,
}, (p, fine, m) => {
  const STONE = "#f1ecdf", LOW = "#b9b19f", BRICK = "#b98a6c", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, SPRING = 2.6, END = 40;
  const spans = Array.from({ length: m.arcate }, (_, k) => (k === 0 || k === m.arcate - 1 ? m.luci_laterali_m : m.luci_centrali_m));
  const pier = (m.lunghezza_m - spans.reduce((s, v) => s + v)) / (m.arcate - 1), top = x => 8.6 - 1.3 * Math.max(0, (Math.abs(x) - 17) / (L - 17)) ** 1.3;
  let x = -L;
  const bays = spans.map(w => { const bay = [x, x + w]; x += w + pier; return bay; });
  const n = fine ? 10 : 6;
  p.within(moved(0, 0, 0, -0.2), () => {
    river(p, { water: [-L, L], end: END, deep: oval(END, 19, 0.7), shadow: Z, high: 6.9, n: fine ? 12 : 2, quay: BRICK, ground: "#b3a88d" });
    const openings = bays.map(([a, b]) => archway(a, b, { base: 0, spring: SPRING, rise: (b - a) / 2, seg: fine ? 14 : 6 }));
    slab(p, { outline: profile({ from: -L - 2, to: L + 2, top, openings, n }), z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 4)), reveal: "#8d8472",
      cut: (a, b) => Math.max(a[1], b[1]) < 7.2 && Math.abs(a[0]) <= L + 0.01 && Math.abs(b[0]) <= L + 0.01 && (a[1] > 0 || b[1] > 0) });
    for (const s of [-1, 1]) {
      const out = (d, lift) => (s > 0 ? [Z - lift, Z + d] : [-Z - d, -Z + lift]);
      beam(p, { from: -L - 2, to: L + 2, n, z: out(0.7, 0.4), y0: v => top(v) - 0.05, y1: v => top(v) + 0.4, color: STONE });
      beam(p, { from: -L - 2, to: L + 2, n, z: out(0.35, 0.35), y0: v => top(v) + 0.4, y1: v => top(v) + 1.4, color: "#d9d1bd" });
      beam(p, { from: -4.6, to: 4.6, z: out(0.4, 0.4), y0: top(0) + 0.4, y1: top(0) + 1.95, color: STONE });
      for (const pts of openings) if (fine) voussoirs(p, pts.slice(1, -1), s * (Z + 0.06), 1.05, ["#f1ebdb", "#dcd4c0"]);
      if (fine) for (let v = -L; v <= L; v += 1.05) p.quad([v - 0.2, top(v) - 0.65, s * (Z + 0.05)], [v + 0.2, top(v) - 0.65, s * (Z + 0.05)],
        [v + 0.2, top(v), s * (Z + 0.65)], [v - 0.2, top(v), s * (Z + 0.65)], "#8f8673");
      // edicole: due lesene, il fondo in ombra e il timpano
      for (let k = 0; k < m.edicole_per_lato; k++) {
        const c = (bays[k][1] + bays[k + 1][0]) / 2, w = 1.15, f = s * (Z + 0.1), g = s * (Z + 0.3);
        p.quad([c - w, 2.9, f], [c + w, 2.9, f], [c + w, 5.7, f], [c - w, 5.7, f], "#766c5a");
        if (fine) for (const e of [-1, 1]) p.quad([c + e * w, 2.7, g], [c + e * (w + 0.45), 2.7, g], [c + e * (w + 0.45), 5.7, g], [c + e * w, 5.7, g], "#f4eee0");
        beam(p, { from: c - w - 0.6, to: c + w + 0.6, z: s > 0 ? [Z, Z + 0.4] : [-Z - 0.4, -Z], y0: 5.7, y1: 6.15, color: "#f4eee0" });
        p.tri([c - w - 0.6, 6.15, g], [c + w + 0.6, 6.15, g], [c, 7.1, g], "#efe8d8");
      }
    }
    beam(p, { from: -END + 0.5, to: END - 0.5, n: fine ? 14 : 6, z: [-Z + 0.3, Z - 0.3], y0: 6.9, y1: v => Math.max(7.05, top(v) + 0.25), color: "#b7ae9b", top: "#aaa18e", ends: false });
    if (fine) for (const [a, z, h] of [[-36, 9, 3], [-35.4, -10, 3.2], [36, 10, 3], [35.5, -9, 3.2]]) tree(p, [a, 6.9, z], h, 1.9, "#5d7d46", 6);
  });
}, { turned: true });
