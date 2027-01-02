// ponte-di-san-francesco-di-paola: il ponte girevole di Taranto, due bracci di ferro ad arco basso che si toccano a metà del
// canale, sulle spalle di pietra. Le regole di WORKS (works.js). Fronte verso +z (il fianco). I pezzi comuni sono in parts.js.
import { box, drum, faces, light, line, pane, plate, work, WATER } from "../parts.js";

export default work("ponte-di-san-francesco-di-paola", {
  larghezza_m: 92, profondita_m: 26, altezza_m: 19.5, ponte_m: 89.9, carreggiata_m: 9.3, canale_m: 58, bracci: 2,
}, (p, fine, m) => {
  const IRON = "#47515e", RUST = "#66717f", STONE = "#d6cdb8", LOW = "#a89f8b", ROAD = "#6a6865", DARK = "#3c362e", QUAY = "#c3b79c";
  const C = m.canale_m / 2, L = m.ponte_m / 2, W = m.carreggiata_m / 2, X = m.larghezza_m / 2, deck = 14;

  // le spalle di pietra, con le nicchie ad arco, e il perno di ogni braccio
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-X, -C] : [C, X];
    box(p, [a, b], [0, 9.6], [-7, 7], STONE, { low: LOW });
    box(p, [a, b], [9.6, 10.3], [-7.4, 7.4], STONE, { low: LOW });
    const f = faces([a, b], [-7, 7]);
    for (const g of [f.s, f.n, s < 0 ? f.e : f.w]) {
      const k = g.span > 15 ? 3 : 2;
      for (let i = 0; i < k; i++) light(p, g, (i + 0.5) * g.span / k, 1.7, 0.6, 5, { color: i % 2 ? DARK : LOW, frame: QUAY, seg: fine ? 6 : 2 });
    }
    drum(p, { x: s * 36, z: 0, n: fine ? 14 : 6, r0: 4, y0: 10.3, y1: 11.4, color: RUST, top: RUST });
    // la cabina di manovra
    box(p, [s * 42 - 2, s * 42 + 2], [10.3, 13], [5.2, 7.4], STONE, { top: ROAD });
  }

  // i due bracci: arco ribassato sotto, piano sopra, tralicci sui due fianchi
  const n = fine ? 10 : 4, under = x => 12.4 - 3.4 * Math.min(1, Math.abs(x) / C) ** 2;
  for (const s of [-1, 1]) {
    const xs = Array.from({ length: n + 1 }, (_, i) => s * (0.15 + (C - 0.15) * i / n));
    for (const z of [-W, W]) {
      for (let i = 0; i < n; i++) {
        const [a, b] = [xs[i], xs[i + 1]];
        p.quad([a, under(a), z], [b, under(b), z], [b, under(b) + 1, z], [a, under(a) + 1, z], RUST);
        if (fine || i % 2) for (const [q, t] of [[a, b], [b, a]]) {
          p.quad([q, under(q) + 0.5, z], [q + s * 0.25, under(q) + 0.5, z], [t + s * 0.25, deck - 0.7, z], [t, deck - 0.7, z], RUST);
        }
        if (fine) box(p, [a - 0.12, a + 0.12], [under(a), deck - 0.6], [z - 0.12, z + 0.12], IRON, { top: null });
      }
      p.quad([s * 0.15, deck - 0.8, z], [s * L, deck - 0.8, z], [s * L, deck + 0.2, z], [s * 0.15, deck + 0.2, z], IRON);
      // il tratto sopra la spalla
      p.quad([s * C, 10.3, z], [s * L, 11.4, z], [s * L, deck - 0.8, z], [s * C, deck - 0.8, z], shadeIron(fine));
      // il parapetto
      p.quad([s * 0.15, deck + 1.2, z], [s * L, deck + 1.2, z], [s * L, deck + 1.45, z], [s * 0.15, deck + 1.45, z], IRON);
      if (fine) for (let x = 1.5; x < L; x += 2.6) box(p, [s * x - 0.08, s * x + 0.08], [deck + 0.2, deck + 1.25], [z - 0.08, z + 0.08], IRON, { top: null });
    }
    plate(p, [[s * 0.15, -W], [s * L, -W], [s * L, W], [s * 0.15, W]], deck, ROAD);
    // i lampioni
    for (const x of [8, 22, 38]) for (const z of [-W, W]) {
      box(p, [s * x - 0.13, s * x + 0.13], [deck, m.altezza_m - 0.6], [z - 0.13, z + 0.13], IRON);
      box(p, [s * x - 0.4, s * x + 0.4], [m.altezza_m - 0.6, m.altezza_m], [z - 0.4, z + 0.4], "#d9d2b4");
    }
  }

  // il canale fra le due spalle
  p.land(() => plate(p, [[-C, -13], [C, -13], [C, 13], [-C, 13]], 0, WATER));

  function shadeIron(near) { return near ? RUST : IRON; }
}, { turned: true });
