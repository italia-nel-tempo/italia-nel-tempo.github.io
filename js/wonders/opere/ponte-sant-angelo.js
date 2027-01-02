// ponte-sant-angelo: il ponte di travertino a cinque arcate tonde coi dieci angeli bianchi sui piedistalli dei due parapetti.
// Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { arc, ball, box, drum, line, plate, prism, shade, strut, wall, band, work, WATER } from "../parts.js";

export default work("ponte-sant-angelo", {
  lunghezza_m: 126.3, larghezza_m: 24, impalcato_m: 9.5, altezza_m: 18, arcate: 5, angeli: 10,
}, (p, fine, m) => {
  const STONE = "#dccfb2", RING = "#efe4c8", TRIM = "#f0e8d5", UNDER = "#8f8067", PAVE = "#b3a996", GRILLE = "#5a5348", ANGEL = "#fbf9f2",
    SAINT = "#d9d6cc", MOSS = "#71804e";
  const L = m.lunghezza_m / 2, D = m.impalcato_m / 2, R = m.larghezza_m / 2;
  const deck = x => 11.2 - 1.6 * (x / L) ** 2;
  // le luci: quella di mezzo, le due grandi ai lati e le due minori verso le sponde
  const spans = [[-57.5, -42.5], [-34.5, -17], [-9, 9], [17, 34.5], [42.5, 57.5]], seg = fine ? 12 : 6;
  const vault = ([a, b]) => arc(a, b, 0.9, Math.min((b - a) / 2, 8.4), seg);
  const ends = [-L, ...spans.flat(), L];

  p.land(() => plate(p, [[-57.5, R], [57.5, R], [57.5, -R], [-57.5, -R]], 0.15, WATER));

  // le due fronti: pile, spalle, archi con la ghiera chiara, e sotto ogni arco la volta
  for (const [z, s] of [[D, 1], [-D, -1]]) {
    for (let k = 0; k < ends.length; k += 2) {
      const [a, b] = [ends[k], ends[k + 1]];
      p.quad([a, 0, z], [b, 0, z], [b, deck(b), z], [a, deck(a), z], [shade(STONE, 0.7), shade(STONE, 0.7), STONE, STONE]);
    }
    for (const span of spans) {
      const pts = vault(span), mid = (span[0] + span[1]) / 2;
      for (let i = 0; i < seg; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        p.quad([...a, z], [...b, z], [b[0], deck(b[0]), z], [a[0], deck(a[0]), z], STONE);
        if (!fine) continue;
        const up = ([x, y]) => [x + (x - mid) * 0.13, y + 1.25, z + s * 0.25];
        p.quad([...a, z + s * 0.25], [...b, z + s * 0.25], up(b), up(a), i % 2 ? shade(RING, 0.92) : RING);
      }
    }
    // cornice e parapetto coi riquadri di ferro
    const n = fine ? 12 : 3;
    for (let k = 0; k < n; k++) {
      const [x0, x1] = [-L + 2 * L * k / n, -L + 2 * L * (k + 1) / n];
      const face = (y0, y1, out, color) => p.quad([x0, deck(x0) + y0, z + s * out], [x1, deck(x1) + y0, z + s * out], [x1, deck(x1) + y1, z + s * out], [x0, deck(x0) + y1, z + s * out], color);
      face(-0.6, 0.1, 0.45, TRIM);
      face(0.1, 1.4, 0, TRIM);
      p.quad([x0, deck(x0) + 1.4, z], [x1, deck(x1) + 1.4, z], [x1, deck(x1) + 1.4, z - s * 0.5], [x0, deck(x0) + 1.4, z - s * 0.5], shade(TRIM, 1.05));
      if (!fine) continue;
      for (let j = 0; j < 4; j++) {
        const [a, b] = [x0 + (x1 - x0) * (j + 0.18) / 4, x0 + (x1 - x0) * (j + 0.82) / 4];
        p.quad([a, deck(a) + 0.35, z + s * 0.06], [b, deck(b) + 0.35, z + s * 0.06], [b, deck(b) + 1.15, z + s * 0.06], [a, deck(a) + 1.15, z + s * 0.06], GRILLE);
      }
    }
  }
  for (const span of spans) {
    const pts = vault(span);
    for (let i = 0; i < seg; i++) {
      const [a, b] = [pts[i], pts[i + 1]];
      p.quad([...a, D], [...b, D], [...b, -D], [...a, -D], UNDER);
    }
    for (const x of span) p.quad([x, 0, D], [x, 0, -D], [x, 0.9, -D], [x, 0.9, D], UNDER);
  }
  // il piano e le testate
  const N = fine ? 12 : 3;
  for (let k = 0; k < N; k++) {
    const [x0, x1] = [-L + 2 * L * k / N, -L + 2 * L * (k + 1) / N];
    p.quad([x0, deck(x0) + 0.1, D], [x1, deck(x1) + 0.1, D], [x1, deck(x1) + 0.1, -D], [x0, deck(x0) + 0.1, -D], PAVE);
  }
  for (const x of [-L, L]) p.quad([x, 0, D], [x, 0, -D], [x, deck(x), -D], [x, deck(x), D], shade(STONE, 0.86));
  // i rostri a punta col verde sopra, e le lesene fino al parapetto
  for (const x of [-38.5, -13, 13, 38.5]) for (const s of [-1, 1]) {
    const pts = [[x - 4.2, s * D], [x + 4.2, s * D], [x + 3.2, s * (R - 3.5)], [x, s * R], [x - 3.2, s * (R - 3.5)]];
    prism(p, pts, 0, 2.4, { color: STONE, low: shade(STONE, 0.6), top: MOSS });
    if (!fine) continue;
    box(p, [x - 2.5, x + 2.5], [2.4, 4], s > 0 ? [D, D + 2.2] : [-D - 2.2, -D], TRIM);
    box(p, [x - 1.8, x + 1.8], [4, deck(x) - 0.4], s > 0 ? [D, D + 1] : [-D - 1, -D], STONE, { low: shade(STONE, 0.8), top: null });
  }

  // --- gli angeli sui piedistalli, e i due santi alla testa del ponte ---
  const statue = (x, s, color, winged, kind) => p.within(([u, y, w]) => [u * 1.4 + x, y + deck(x), w * 1.2 * s + s * (D - 0.1)], () => {
    box(p, [-1, 1], [-0.4, 2.4], [-0.8, 0.8], TRIM, { low: shade(TRIM, 0.8), ...(!fine && { top: null }) });
    const top = m.altezza_m - deck(x), foot = 2.4, h = Math.min(top - foot, 5);
    if (!fine) {
      // nella forma semplice: la figura a punta e le ali
      drum(p, { n: 4, r0: 0.9, r1: 0, y0: foot, y1: foot + h * 0.95, color });
      if (winged) for (const e of [-1, 1]) p.tri([e * 0.3, foot + h * 0.68, -0.2], [e * 1.9, foot + h, -0.4], [e * 1.5, foot + h * 0.5, -0.35], color);
      return;
    }
    // la nuvola, la veste che si stringe, il busto e la testa
    drum(p, { n: 7, r0: 0.6, r1: 0.9, y0: foot, y1: foot + 0.5, color: shade(color, 0.86) });
    drum(p, { n: 7, r0: 0.78, r1: 0.42, y0: foot + 0.5, y1: foot + h * 0.56, color, top: null });
    drum(p, { n: 7, r0: 0.42, r1: 0.5, y0: foot + h * 0.56, y1: foot + h * 0.72, color });
    ball(p, [0, foot + h * 0.81, 0], 0.4, color, 6);
    if (winged) for (const e of [-1, 1]) {
      // le ali alzate
      p.tri([e * 0.3, foot + h * 0.68, -0.2], [e * 1.9, foot + h, -0.4], [e * 1.5, foot + h * 0.62, -0.35], color);
      p.tri([e * 0.3, foot + h * 0.68, -0.2], [e * 1.5, foot + h * 0.62, -0.35], [e * 0.8, foot + h * 0.24, -0.3], shade(color, 0.9));
    }
    // il braccio con lo strumento della Passione: asta, croce o corona
    strut(p, [0.3, foot + h * 0.66, 0.1, 0.13, 0.13], [0.9, foot + h * 0.58, 0.6, 0.1, 0.1], color);
    if (kind % 2 === 0) {
      box(p, [0.85, 1.02], [foot + h * 0.2, foot + h * 0.88], [0.55, 0.72], "#a59a82");
      box(p, [0.5, 1.37], [foot + h * 0.72, foot + h * 0.76], [0.55, 0.72], "#a59a82");
    } else drum(p, { x: 0.95, z: 0.65, n: 7, r0: 0.34, y0: foot + h * 0.56, y1: foot + h * 0.62, color: "#a59a82" });
  });
  const posts = [-38.5, -13, 13, 38.5, 56];
  for (const [i, x] of posts.entries()) for (const s of [-1, 1]) statue(x, s, ANGEL, true, i + (s > 0 ? 0 : 1));
  for (const s of [-1, 1]) statue(-57.5, s, SAINT, false, s);
}, { turned: true });
