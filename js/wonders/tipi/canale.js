// canale: il modello condiviso del tipo, le regole di TIPI (tipi.js). I pezzi comuni sono in parts.js.
import {
  GRASS, WATER, WOOD, almond, arches, at, box, flat, house, jitter, meadow, model, moved, poplar, ribbon, ring, shade,
  slope, smooth,
} from "../parts.js";


// canale: acqua ferma fra due sponde murate e la strada alzaia, un ponte di mattoni a schiena d'asino, la casa del
// guardiano; dalla sponda a valle due bocche con la paratoia mandano l'acqua ai campi, su quella a monte i pioppi
export default model((p, fine) => {
  const RX = 84, CUT = 11, BANK = 14, TOP = 7, BRICK = "#b9785a";
  const axis = x => 9 * Math.sin(x / 58), wide = almond(RX, 54, BANK + 14), nx = fine ? 36 : 11;
  const flat = 0.42;                                                    // quota dei campi, in frazioni di quella dell'argine
  // campagna: dall'argine ai campi, poi al bordo
  const rows = fine ? [0, 0.12, 0.24, 0.9, 1] : [0, 0.2, 0.9, 1], fall = [1, fine ? 0.6 : flat, flat, flat, 0].filter((_, k) => fine || k !== 2);
  p.land(() => { for (const s of [-1, 1]) slope(p, { nx, nz: rows.length - 1, color: meadow, at: (i, j) => {
    const x = -RX + 2 * RX * i / nx, d = BANK + 6 + (wide(x) - BANK - 6) * rows[j];
    return [x, TOP * fall[j], axis(x) + s * d];
  } }); });
  const strip = o => ribbon(p, { x0: -RX, x1: RX, n: nx, axis, level: () => 0, ...o });
  strip({ a: -CUT, b: CUT, up: 3.4, color: WATER });
  for (const s of [-1, 1]) {
    const at = (x, d, y) => [x, y, axis(x) + s * d];
    for (let k = 0; k < nx; k++) {
      const [u, v] = [k, k + 1].map(i => -RX + 2 * RX * i / nx);
      p.quad(at(u, CUT, 0), at(v, CUT, 0), at(v, CUT, TOP + 0.6), at(u, CUT, TOP + 0.6), ["#8d7b5e", "#8d7b5e", "#cdbb92", "#cdbb92"]);
    }
    strip({ a: s * CUT, b: s * (CUT + 1.8), up: TOP + 0.6, color: "#e4d6b0" });
    strip({ a: s * (CUT + 1.8), b: s * (BANK + 6), up: TOP + 0.05, color: s > 0 ? "#c9b994" : GRASS });
  }
  // testate del modello: l'argine tagliato
  for (const x of [-RX, RX]) for (const s of [-1, 1]) p.quad([x, 0, axis(x) + s * CUT], [x, 0, axis(x) + s * (BANK + 6)], [x, TOP, axis(x) + s * (BANK + 6)], [x, TOP, axis(x) + s * CUT], "#7d8f55");
  for (const x of [-RX, RX]) p.quad([x, 0, axis(x) - CUT], [x, 0, axis(x) + CUT], [x, 3.4, axis(x) + CUT], [x, 3.4, axis(x) - CUT], shade(WATER, 0.8));
  // campi a strisce: verde, giallo del grano, risaia
  const FIELDS = ["#a9b05a", "#7fa04c", "#c2b463", "#6f97a0", "#8fa851"];
  for (const [s, list] of [[1, [-70, -50, -32, -2, 26, 48, 70]], [-1, [-68, -40, -10, 18, 46, 70]]]) for (let k = 0; k + 1 < list.length; k++) {
    if (s > 0 && (k === 2 || k === 3)) continue;                        // qui passano la strada del ponte e la casa
    const [a, b] = [list[k] + 1.6, list[k + 1] - 1.6], inner = BANK + 6 + 14, outer = x => BANK + 6 + (wide(x) - BANK - 6) * 0.86, y = TOP * flat + 0.35;
    const hue = FIELDS[(k * 2 + (s > 0 ? 3 : 0)) % 5], rowsOf = fine ? 5 : 1;
    for (let j = 0; j < rowsOf; j++) {
      const [u, v] = [j, j + 1].map(i => a + (b - a) * i / rowsOf), near = x => axis(x) + s * inner, far = x => axis(x) + s * Math.max(inner + 1, outer(x));
      p.land(() => p.quad([u, y, near(u)], [v, y, near(v)], [v, y, far(v)], [u, y, far(u)], shade(hue, j % 2 ? 0.9 : 1.02)));
    }
  }
  // bocche irrigue: due spalle, la paratoia di legno con la vite e il fosso verso il bordo
  for (const x of [-50, 26, 48]) {
    const z = axis(x), end = axis(x) + BANK + 6 + (wide(x) - BANK - 6) * 0.9;
    p.quad([x - 1.3, TOP * flat + 0.6, z + BANK + 12], [x + 1.3, TOP * flat + 0.6, z + BANK + 12], [x + 1.3, TOP * flat + 0.6, end], [x - 1.3, TOP * flat + 0.6, end], WATER);
    for (const s of [-1, 1]) box(p, [x + s * 3.4 - 1, x + s * 3.4 + 1], [2, TOP + 7], [z + CUT - 1.4, z + CUT + 1.6], "#d8c79e");
    box(p, [x - 4.8, x + 4.8], [TOP + 7, TOP + 8.4], [z + CUT - 1.8, z + CUT + 2], "#efe2bd");
    p.quad([x - 2.4, 3, z + CUT - 0.6], [x + 2.4, 3, z + CUT - 0.6], [x + 2.4, TOP + 3, z + CUT - 0.6], [x - 2.4, TOP + 3, z + CUT - 0.6], WOOD);
    if (fine) box(p, [x - 0.4, x + 0.4], [TOP + 2, TOP + 11], [z + CUT - 1, z + CUT - 0.2], "#4b4038");
  }
  // il ponte: un arco solo, il piano a schiena d'asino, i parapetti chiari
  p.within(moved(-17, 0, axis(-17), Math.PI / 2 - 0.15), () => {
    const L = 27, W = 6, hump = x => TOP + 8.5 * (1 - smooth(Math.abs(x) / L)) + 0.4, n = fine ? 14 : 6, stop = L - 0.5;
    arches(p, { from: -stop, to: stop, z: [-W, W], base: 0, openings: [[-CUT + 0.5, CUT - 0.5]], spring: 4.2, rise: 8.4, top: hump, seg: fine ? 14 : 6,
      color: BRICK, low: shade(BRICK, 0.7), ring: fine ? "#ecdcb4" : null, collar: 1.3 });
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map(v => -stop + 2 * stop * v / n);
      p.quad([a, hump(a), -W], [b, hump(b), -W], [b, hump(b), W], [a, hump(a), W], "#c4b794");
      for (const s of [-1, 1]) for (const [z, c] of [[s * W, BRICK], [s * (W - 1.2), shade(BRICK, 0.8)]]) p.quad([a, hump(a) - 1.4, z],
        [b, hump(b) - 1.4, z], [b, hump(b) + 3, z], [a, hump(a) + 3, z], c);
      for (const s of [-1, 1]) p.quad([a, hump(a) + 3, s * W], [b, hump(b) + 3, s * W], [b, hump(b) + 3, s * (W - 1.2)], [a, hump(a) + 3, s * (W - 1.2)], "#ecdcb4");
    }
  });
  p.quad(...[[-24, 26], [-14, 26], [-10, 50], [-19, 50]].map(([x, d]) => [x, TOP * flat + 0.4, axis(x) + d]), "#c4b794");
  p.land(() => {
    house(p, [12, TOP * flat, axis(12) + 33], 19, 12, 10, "#e3bd7c", fine);
    for (let k = 0; k < (fine ? 12 : 6); k++) {
      const x = -76 + (k + 0.5) * 152 / (fine ? 12 : 6);
      if (Math.abs(x + 17) > 10) poplar(p, [x, TOP - 0.4, axis(x) - BANK - 3], 25 + jitter(k * 3) * 7, 4.2, fine);
    }
  });
});
