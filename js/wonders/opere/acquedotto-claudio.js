// acquedotto-claudio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, arcade, arches, at, band, box, broadleaf, jitter, lawn, lerp, line, meadow, mix, moved, pane, pine, ring,
  semicircle, shade, slab, smooth, work,
} from "../parts.js";


// Acquedotto Claudio: un tratto di arcate nella campagna, rotto a un capo; pile a grandi blocchi, sopra gli archi i due condotti uno
// sull'altro, quello di sopra di mattoni. Dove il muro è spezzato i condotti si vedono in sezione; oltre la rottura una pila col
// suo pezzo d'arco e un moncone.
export default work("acquedotto-claudio", {
  altezza_m: 27.4, pila_larga_m: 3.35, pila_profonda_m: 3.1, distanza_pile_m: 5.5, luce_arcate_m: 6, condotti: 2, condotto_largo_m: 1.14, condotto_alto_m: 1.75,
}, (p, fine, m) => {
  const STONE = "#b5a584", BRICK = "#b4704f", H = m.altezza_m, STEP = m.pila_larga_m + m.distanza_pile_m, SPRING = 17.2, MID = 23.2, D = m.pila_profonda_m / 2, W = m.pila_larga_m / 2;
  const at = k => (k - 4) * STEP, side = (STEP - m.luce_arcate_m) / 2, last = 6, RX = 45, RZ = 26;
  const block = (y, k) => shade(STONE, (0.74 + 0.26 * Math.min(1, y / 14)) * (0.92 + jitter(k) * 0.16));
  lawn(p, RX, RZ, 1, fine, (x, y, z) => mix(meadow(x * 1.4, y, z * 1.4), "#b9ad6c", 0.55 * smooth(1.1 - Math.abs(z + 1) / 7)));
  p.within(moved(0, 1, 0), () => {
    const pier = (k, top) => {
      const rows = fine ? 9 : 1;
      for (let j = 0; j < rows; j++) {
        const [a, b] = [j, j + 1].map(v => (top - 0.8) * v / rows), c = fine ? block(b, k * 17 + j) : STONE;
        box(p, [at(k) - W, at(k) + W], [a, b], [-D, D], c, { low: shade(c, fine ? 0.86 : 0.7), top: null });
      }
      box(p, [at(k) - W - (fine ? 0.2 : 0), at(k) + W + (fine ? 0.2 : 0)], [top - 0.8, top], [-D - 0.25, D + 0.25], "#cdbf9d");
    };
    for (let k = 0; k <= 7; k++) pier(k, SPRING);
    // le arcate intere, fino al letto del condotto di sopra
    const from = at(0) - W, to = at(last) + W;
    arches(p, { from, to, z: [-D, D], base: SPRING - 0.1, openings: Array.from({ length: last }, (_, k) => [at(k) + side, at(k + 1) - side]),
      spring: SPRING, rise: semicircle(m.luce_arcate_m / 2), top: MID,
      seg: fine ? 10 : 4, color: STONE, low: shade(STONE, 0.86), ring: fine ? "#d3c6a4" : null, collar: 0.8 });
    // il condotto di sopra, di mattoni, col ciglio rotto
    const n = fine ? 26 : 9, crest = Array.from({ length: n + 1 }, (_, k) => (k < 2 || k % 6 === 3 ? H : H - 1.5 * jitter(k * 5 + 2) ** 1.6));
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map(v => lerp(from, to, v / n)), hue = shade(BRICK, 0.9 + jitter(k * 3) * 0.2);
      for (const z of [-D, D]) p.quad([a, MID, z], [b, MID, z], [b, crest[k + 1], z], [a, crest[k], z], [mix(STONE, BRICK, 0.35), mix(STONE, BRICK, 0.35), hue, hue]);
      p.quad([a, crest[k], -D], [b, crest[k + 1], -D], [b, crest[k + 1], D], [a, crest[k], D], k % 5 ? "#a58a63" : "#8d9a58");
    }
    for (const s of [-1, 1]) band(p, s > 0 ? line([from, D], [to, D]) : line([to, -D], [from, -D]), { y0: MID - 0.5, y1: MID, out: 0.3, color: "#d3c6a4" });
    // le due testate coi condotti in sezione
    const open = m.condotto_largo_m / m.pila_profonda_m, seen = { n: 1, open, depth: 3.4, dark: "#231a13" };
    for (const f of [line([from, -D], [from, D]), line([to, D], [to, -D])]) {
      arcade(p, f, { ...seen, y0: SPRING, y1: MID, sill: MID - 0.35 - m.condotto_alto_m, spring: MID - 0.35, color: STONE });
      arcade(p, f, { ...seen, y0: MID, y1: crest[f(0, 0)[0] === from ? 0 : n], sill: MID + 0.55, spring: MID + 0.55 + m.condotto_alto_m, color: BRICK });
    }
    // la rottura: i monconi d'arco che sporgono, la pila isolata, l'ultima spezzata a metà
    const stub = [[W - 0.25, SPRING], [side + 0.5, SPRING + 1.75], [side + 1.3, SPRING + 2.55], [side + 2, SPRING + 4], [side + 1, SPRING + 4.6], [W, MID]];
    slab(p, { outline: stub.map(([x, y]) => [at(last) + x, y]), z: [-D, D], color: STONE });
    const head = [[-W + 0.2, SPRING], [-side - 0.5, SPRING + 1.75], [-side - 1.4, SPRING + 2.6], [-side - 1.9, SPRING + 4.6], [-side - 0.7, MID],
      [-side - 0.5, H - 1.4], [-0.4, H - 0.4], [0.9, H - 1.1], [1.5, MID + 0.6], [side + 1.6, MID - 0.8], [side + 1.3, SPRING + 2.55],
      [side + 0.5, SPRING + 1.75], [W - 0.2, SPRING]];
    slab(p, { outline: head.map(([x, y]) => [at(7) + x, y]), z: [-D, D], color: mix(STONE, BRICK, 0.18) });
    for (const s of fine ? [-1, 1] : []) pane(p, s > 0 ? line([at(7) + 1.62, D], [at(7) + 1.62, -D]) : line([at(7) - 1.62, -D], [at(7) - 1.62, D]), D,
      m.condotto_largo_m / 2, MID + 0.6, MID + 2.2, "#231a13", 0.35);
    const rows = fine ? 5 : 1;
    for (let j = 0; j < rows; j++) {
      const c = fine ? block(j * 2.2, 90 + j) : STONE;
      box(p, [at(8) - W, at(8) + W], [j * 10 / rows, (j + 1) * 10 / rows], [-D, D], c, { low: shade(c, fine ? 0.86 : 0.7), top: "#bfb18e" });
    }
    if (fine) {
      slab(p, { outline: [[at(8) - W, 10], [at(8) - W + 0.4, 12.2], [at(8) - 0.3, 12.8], [at(8) + 0.4, 11], [at(8) + W, 10]], z: [-D, D], color: STONE });
      // blocchi caduti
      for (let k = 0; k < 15; k++) p.within(moved(at(6.5) + (jitter(k * 3) - 0.35) * 17, -0.3, (k % 2 ? 1 : -1) * (3.6 + jitter(k * 5) * 6), k), () => {
        const s = 0.6 + jitter(k * 7) * 0.7;
        box(p, [-s * 1.3, s * 1.3], [0, s * 1.5], [-s, s], shade(STONE, 0.85 + jitter(k) * 0.25));
      });
      for (let k = 0; k < 16; k++) broadleaf(p, [(jitter(k * 3 + 5) - 0.5) * 70, -0.2, (k % 2 ? 1 : -1) * (7 + jitter(k * 5 + 5) * 11)], 0.9 + jitter(k * 7) * 0.8, k);
    }
    for (const [x, z, h] of fine ? [[-30, -15, 15], [-22, -19, 17], [9, -20, 16], [16, -17, 14], [-35, 11, 12]]
      : [[-22, -19, 17], [9, -20, 16], [-35, 11, 12]]) pine(p, [x, 0, z], h, h * 0.31, fine);
  });
}, { turned: true });
