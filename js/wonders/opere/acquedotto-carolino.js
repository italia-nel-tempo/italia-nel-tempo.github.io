// acquedotto-carolino: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  arc, arches, band, box, broadleaf, jitter, lawn, line, meadow, moved, poplar, ring, semicircle, shade, work,
} from "../parts.js";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
// Fronti traforate di un ordine di arcate, senza i fianchi delle pile: vani larghi 2 × half ai centri list, fra from e to.
function lace(p, { from, to, z: [z0, z1], y0, y1, centers, half, spring, rise, color, low = shade(color, 0.7) }) {
  for (const z of [z0, z1]) {
    const piers = [from, ...centers.flatMap(c => [c - half, c + half]), to];
    for (let k = 0; k < piers.length; k += 2) p.quad([piers[k], y0, z], [piers[k + 1], y0, z], [piers[k + 1], y1, z], [piers[k], y1, z], [low, low, color, color]);
    for (const c of centers) {
      const [a, m, b] = arc(c - half, c + half, spring, rise, 2);
      p.quad([...a, z], [...m, z], [m[0], y1, z], [a[0], y1, z], color);
      p.quad([...m, z], [...b, z], [b[0], y1, z], [m[0], y1, z], color);
    }
  }
}


// Acquedotto Carolino: i Ponti della Valle, nel tratto centrale; tre ordini di arcate alte e strette una sull'altra, coi contrafforti
// larghi e sottili alternati e il condotto in cima. Sotto l'arco di mezzo, inquadrato di pietra chiara, passa la strada.
export default work("acquedotto-carolino", {
  altezza_m: 55.8, ordini: 3, passo_m: 11, quota_secondo_ordine_m: 16, quota_terzo_ordine_m: 33.9,
}, (p, fine, m) => {
  const TUFA = "#c09465", PALE = "#dcbc8c", bays = 13, HALF = 3.1, X = bays * m.passo_m / 2 + 2.6, G = 1;
  const levels = [0, m.quota_secondo_ordine_m, m.quota_terzo_ordine_m, m.altezza_m], crowns = [13, 31.3, 49.4], deep = [4, 3.2, 2.4];
  const centers = Array.from({ length: bays }, (_, k) => (k - (bays - 1) / 2) * m.passo_m);
  lawn(p, 82, 44, G, fine, (x, y, z) => meadow(x * 0.8, y, z * 0.8));
  p.within(moved(0, G, 0), () => {
    deep.forEach((d, j) => {
      const [y0, y1] = [levels[j], levels[j + 1]], spring = crowns[j] - HALF, tone = shade(TUFA, 0.94 + j * 0.04), low = shade(TUFA, 0.76 + j * 0.05);
      if (fine) arches(p, { from: -X, to: X, z: [-d, d], base: y0, openings: centers.map(c => [c - HALF, c + HALF]), spring, rise: semicircle(HALF),
        top: y1, seg: 8, color: tone, low, ring: PALE, collar: 1.1 });
      else lace(p, { from: -X, to: X, z: [-d, d], y0, y1, centers, half: HALF, spring, rise: semicircle(HALF), color: tone, low });
      for (const s of [-1, 1]) {
        p.quad([s * X, y0, -d], [s * X, y0, d], [s * X, y1, d], [s * X, y1, -d], shade(tone, 0.82));
        if (j < 2) p.quad([-X, y1, s * d], [X, y1, s * d], [X, y1, s * deep[j + 1]], [-X, y1, s * deep[j + 1]], "#d9c299");
      }
    });
    // contrafforti: ogni due arcate uno largo, che sale da terra alla cima e si assottiglia; al terzo ordine uno sottile sulle altre pile
    for (const s of fine ? [-1, 1] : []) for (let k = 0; k <= bays; k++) {
      const x = (k - bays / 2) * m.passo_m, big = k % 2, w = big ? 2.1 : 1, [y0, y1] = [big ? 0 : levels[2], m.altezza_m - 0.9];
      const [z0, z1] = big ? [6.1, 3.3] : [3.1, 3.1], [low, tone] = [shade(TUFA, big ? 0.8 : 0.95), shade(TUFA, 1.06)];
      p.quad([x - w, y0, s * z0], [x + w, y0, s * z0], [x + w, y1, s * z1], [x - w, y1, s * z1], [low, low, tone, tone]);
      for (const e of [-w, w]) p.quad([x + e, y0, 0], [x + e, y0, s * z0], [x + e, y1, s * z1], [x + e, y1, 0], shade(TUFA, 0.84));
    }
    // attico e condotto in cima
    if (fine) for (const s of [-1, 1]) band(p, s > 0 ? line([-X, deep[2]], [X, deep[2]]) : line([X, -deep[2]], [-X, -deep[2]]), { y0: m.altezza_m - 0.9, y1: m.altezza_m, out: 0.9, color: PALE });
    p.quad([-X, m.altezza_m, -deep[2]], [X, m.altezza_m, -deep[2]], [X, m.altezza_m, deep[2]], [-X, m.altezza_m, deep[2]], "#e2cfa6");
    // il portale della strada
    const P = 7.6, IVORY = "#eee2c4", portal = { from: -P, to: P, z: [-6.6, 6.6], openings: [[-HALF, HALF]], spring: crowns[0] - HALF, rise: semicircle(HALF), top: 17.4 };
    if (fine) {
      arches(p, { ...portal, seg: 8, color: IVORY, low: shade(IVORY, 0.82), ring: "#c9b68c", collar: 1 });
      for (const s of [-1, 1]) {
        p.quad([s * P, 0, -6.6], [s * P, 0, 6.6], [s * P, 17.4, 6.6], [s * P, 17.4, -6.6], shade(IVORY, 0.85));
        box(p, [-P - 0.7, P + 0.7], [16.8, 18], s > 0 ? [deep[1], 7.4] : [-7.4, -deep[1]], "#f3e8cd", { top: "#d9c9a6" });
      }
    } else for (const z of [-6.6, 6.6]) for (const s of [-1, 1]) p.quad([s * HALF, 0, z], [s * P, 0, z], [s * P, 17.4, z], [s * HALF, 17.4, z], IVORY);
  });
  // la strada, che entra da sud e gira nella valle
  const bend = z => 0.007 * z * Math.abs(z), n = fine ? 16 : 4;
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(v => -41 + 82 * v / n), strip = (from, to, y, c) => p.quad([bend(a) + from, y, a], [bend(b) + from, y, b], [bend(b) + to, y, b], [bend(a) + to, y, a], c);
    strip(-3, 3, G + 0.2, "#8f8b84");
    if (fine) for (const [q, r] of [[-2.8, -2.5], [2.5, 2.8], ...(k % 2 ? [[-0.2, 0.2]] : [])]) strip(q, r, G + 0.32, "#f0ead9");
  }
  if (fine) for (let k = 0; k < 74; k++) {
    const s = k % 2 ? 1 : -1, x = (jitter(k * 3 + 1) - 0.5) * 146, z = s * (16.5 + jitter(k * 5 + 1) * 21);
    if (Math.abs(x - bend(z)) < 8 || (x / 78) ** 2 + (z / 41) ** 2 > 0.92 || s > 0 && Math.abs(x) < 42 && k % 4 === 1) continue;
    if (k % 5 === 0) poplar(p, [x, G, z], 13 + jitter(k) * 4, 2.2, true); else broadleaf(p, [x, G - 0.4, z], 2.4 + jitter(k * 7) * 1.7, k);
  }
}, { turned: true });
