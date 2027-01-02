// ferrovia: il modello condiviso del tipo, le regole di TIPI (tipi.js). I pezzi comuni sono in parts.js.
import {
  STONE, almond, along, arches, at, band, box, brook, country, house, jitter, line, model, ribbon, ring, shade, smooth,
  tree, winding, woodland,
} from "../parts.js";

// Ruota con l'asse lungo z: un disco scuro da una parte e dall'altra del centro (x, y, z).
function drum2(p, x, y, z, r) {
  const at = k => [x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3), z + Math.sign(z) * 0.2];
  for (let k = 1; k < 5; k++) p.tri(at(0), at(k), at(k + 1), "#2d2a29");
}


// ferrovia: il binario sulla massicciata, che passa una valle su un viadotto di pietra a sei arcate; sopra, tre carrozze;
// accanto al viadotto il casello
export default model((p, fine) => {
  const RX = 86, DEEP = 36, TOP = 34, HALF = 48, BED = 6.5, bays = 6, pier = 3.2;
  const axis = x => -14 * Math.sign(x) * (Math.max(0, Math.abs(x) - HALF - 6) / (RX - HALF)) ** 2;
  const run = x => TOP - 13 * smooth((Math.abs(x) - 52) / 38);
  const ground = x => run(x) * smooth((Math.abs(x) - 10) / 42) ** 1.3 * smooth((RX - Math.abs(x)) / 24 + 0.001);
  p.land(() => p.within(winding(RX, 7), () => {
    country(p, { rx: RX, axis, level: ground, half: BED + 3, wide: almond(RX, DEEP, BED + 8), nx: fine ? 44 : 14, nz: fine ? 8 : 3, color: woodland });
    brook(p, { half: 5, rz: DEEP - 1, y: 0.8, n: fine ? 24 : 6 });
  }));
  const bay = 2 * HALF / bays, openings = Array.from({ length: bays }, (_, k) => [-HALF + k * bay + pier / 2, -HALF + (k + 1) * bay - pier / 2]);
  const stop = RX - 6;
  arches(p, { from: -HALF - 8, to: HALF + 8, z: [-BED, BED], openings, spring: 21, rise: (bay - pier) / 2, top: TOP, seg: fine ? 12 : 4, color: STONE, ring: fine ? "#efe0b8" : null, collar: 1.3 });
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([-HALF - 8, BED], [HALF + 8, BED]) : line([HALF + 8, -BED], [-HALF - 8, -BED]);
    band(p, f, { y0: TOP - 1.6, y1: TOP + 0.2, out: 1.1, color: "#efe0b8" });
    if (fine) for (let k = 0; k <= bays; k++) {                         // lesene delle pile e fascia dell'imposta
      const x = -HALF + k * bay, z = s > 0 ? [BED, BED + 1.2] : [-BED - 1.2, -BED];
      box(p, [x - pier / 2, x + pier / 2], [0, 20.4], z, shade(STONE, 0.95), { low: shade(STONE, 0.65), top: "#efe0b8" });
    }
  }
  // rilevato di pietrisco, tratti d'argine fuori dal viadotto, traverse e rotaie
  const along = { x0: -stop, x1: stop, axis, level: run };
  ribbon(p, { ...along, n: fine ? 44 : 16, a: -BED, b: BED, up: 0.2, color: "#a3998a" });
  for (const s of [-1, 1]) for (let k = 0; k < (fine ? 6 : 3); k++) for (const d of [-1, 1]) {
    const [u, v] = [k, k + 1].map(i => s * (HALF + 8 + (stop - HALF - 8) * i / (fine ? 6 : 3))),
      foot = x => [x, Math.max(0, Math.min(run(x), ground(x)) - 0.5), axis(x) + d * (BED + 3)], rim = x => [x, run(x) + 0.2, axis(x) + d * BED];
    p.quad(foot(u), foot(v), rim(v), rim(u), "#7f8d58");
  }
  for (const s of [-1, 1]) p.quad(...[[-BED - 3, 0], [BED + 3, 0], [BED, 1], [-BED, 1]].map(([d, h]) => [s * stop, h ? run(stop) + 0.2 : 0, axis(s * stop) + d]), "#7f8d58");
  const ties = fine ? 72 : 30;
  for (let k = 0; k < ties; k++) {
    const x = -stop + (k + 0.5) * 2 * stop / ties, y = run(x), z = axis(x), w = fine ? 0.62 : 1.1;
    p.quad([x - w, y + 0.55, z - 4.6], [x + w, y + 0.55, z - 4.6], [x + w, y + 0.55, z + 4.6], [x - w, y + 0.55, z + 4.6], "#574434");
    if (fine) p.quad([x - w, y, z + 4.6], [x + w, y, z + 4.6], [x + w, y + 0.55, z + 4.6], [x - w, y + 0.55, z + 4.6], "#43352a");
  }
  for (const d of [-2.6, 2.6]) ribbon(p, { ...along, n: fine ? 44 : 16, a: d - 0.42, b: d + 0.42, up: 1.3, color: "#c3c6cb", side: fine ? 0.8 : 0 });
  // tre carrozze uguali, senza motrice in vista: vanno bene per ogni epoca
  for (let k = 0; k < 3; k++) {
    const [a, b] = [-34 + k * 23.4, -34 + k * 23.4 + 22], y = TOP + 1.3, red = "#93392c", z = 3.9;
    if (fine) for (const x of [a + 4, a + 7, b - 7, b - 4]) for (const s of [-1, 1]) drum2(p, x, y + 1.3, s * 2.9, 1.3);
    box(p, [a + 0.6, b - 0.6], [y + 1.4, y + 2.6], [-z + 0.6, z - 0.6], "#3a3532");
    box(p, [a, b], [y + 2.6, y + 9], [-z, z], red, { top: null });
    for (const s of [-1, 1]) {
      p.quad([a, y + 5, s * (z + 0.08)], [b, y + 5, s * (z + 0.08)], [b, y + 7.9, s * (z + 0.08)], [a, y + 7.9, s * (z + 0.08)], "#eadfba");
      for (let j = 0; j < (fine ? 7 : 3); j++) {
        const n = fine ? 7 : 3, x = a + (j + 0.5) * 22 / n, w = 22 / n * 0.33;
        p.quad([x - w, y + 5.4, s * (z + 0.16)], [x + w, y + 5.4, s * (z + 0.16)], [x + w, y + 7.6, s * (z + 0.16)], [x - w, y + 7.6, s * (z + 0.16)], "#2f3a40");
      }
    }
    // tetto bombato
    const arcOf = [[-z - 0.4, 9], [-z * 0.6, 10.5], [z * 0.6, 10.5], [z + 0.4, 9]];
    for (let j = 0; j < 3; j++) p.quad([a - 0.3, y + arcOf[j][1], arcOf[j][0]], [b + 0.3, y + arcOf[j][1], arcOf[j][0]],
      [b + 0.3, y + arcOf[j + 1][1], arcOf[j + 1][0]], [a - 0.3, y + arcOf[j + 1][1], arcOf[j + 1][0]], j === 1 ? "#8b8880" : "#77746d");
    for (const x of [a, b]) p.quad(...arcOf.map(([d, h]) => [x, y + h, d]), red);
  }
  p.land(() => {
    house(p, [64, ground(64) - 1.5, axis(64) + 19], 13, 9, 10, "#d9a56e", fine);
    if (fine) for (let k = 0; k < 40; k++) {
      const s = k % 2 ? 1 : -1, x = s * (16 + jitter(k * 3) * 56), side = k % 4 < 2 ? 1 : -1, w = almond(RX, DEEP, BED + 8)(x), t = 0.2 + jitter(k * 5) * 0.55;
      if (side > 0 && Math.abs(x - 64) < 14) continue;
      tree(p, [x, Math.max(0, ground(x) * (1 - smooth(t)) - 0.6), axis(x) + side * (BED + 3 + (w - BED - 3) * t)], 7 + jitter(k * 7) * 4, 3, shade("#54764a", 0.85 + jitter(k * 11) * 0.35));
    }
  });
});
