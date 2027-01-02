// castello-di-venere: le cortine merlate in rovina sull'orlo della rupe chiara a strapiombo, la torre d'ingresso con la bifora e accanto, più in là, le torri del Balio. Vista da nord (+z): a destra il Balio.
import { box, jitter, line, merlons, mix, pane, plate, prism, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#bda77f", LIGHT = "#d3c19b", ROCK = "#d2cab8", OCHRE = "#ac9470", IVY = "#5f7c3c", EARTH = "#bcae8a", DARK = "#3b2f22", WOODS = "#4c6a35";
// contorno del castello dalla mappa: metri est, nord dal punto dell'opera
const WALL = [[-38, -23], [-47, -32], [-49, -37], [-39, -44], [-27, -48], [-17, -51], [-9, -48], [-3, -43], [6, -42], [12, -36], [25, -21], [38, -11], [33, 0], [34, 1], [27, 6],
  [16, 4], [3, 1], [-4, 8], [-12, 11], [-7, 17], [-14, 18], [-22, 24], [-31, 18], [-37, 13], [-47, 1], [-52, -2], [-57, -8], [-48, -21]];
// torri del Balio: pianta ristretta e avvicinata al castello
const BALIO = [[-64, 6], [-80, -9], [-104, 0], [-106, 24], [-88, 36], [-72, 22]];

const at = ([e, n]) => [-(e + 31.54), n + 8.77];
const grow = (pts, k) => { const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]); return pts.map(q => [c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k]); };

export default work("castello-di-venere", { larghezza_m: 155.4, profondita_m: 96.8, altezza_m: 56, torri: 4, rupe_m: 30 }, (p, fine, m) => {
  const G = m.rupe_m, wall = WALL.map(at), balio = BALIO.map(at);
  // la rupe: pareti quasi a piombo, a fasce di calcare chiaro e ocra, con l'edera
  const cliff = (top, y1, seed) => {
    const levels = fine ? [[0, 1.16], [y1 * 0.22, 1.09], [y1 * 0.5, 1.07], [y1 * 0.74, 1.0], [y1, 1]] : [[0, 1.16], [y1 * 0.5, 1.07], [y1, 1]];
    const rings = levels.map(([y, k], j) => grow(top, k).map((q, i) => {
      const dent = j && j < levels.length - 1 ? 1 - jitter(seed + i * 13 + j * 5) * 0.07 : 1, c = grow(top, 0)[0];
      return [c[0] + (q[0] - c[0]) * dent, y, c[1] + (q[1] - c[1]) * dent];
    }));
    for (let j = 0; j + 1 < rings.length; j++) top.forEach((_, i) => {
      const n = (i + 1) % top.length, k = jitter(seed + i * 7 + j * 29);
      const tone = k < (j ? 0.05 : 0.4) ? mix(IVY, WOODS, jitter(i + j)) : mix(ROCK, OCHRE, jitter(seed + i * 3 + j) * 0.55);
      p.quad(rings[j][i], rings[j][n], rings[j + 1][n], rings[j + 1][i], [shade(tone, 0.72), shade(tone, 0.72), tone, tone]);
    });
  };
  p.land(() => {
    cliff(wall, G, 3);
    plate(p, wall, G, EARTH);
    cliff(balio, G - 4, 41);
    plate(p, balio, G - 4, "#8c9560");
    // la sella boscosa fra la rupe e il Balio, e gli alberi al piede
    const saddle = [[-34, -12], [-70, -14], [-70, 24], [-34, 16]].map(at);
    prism(p, saddle, 0, G * 0.5, { color: "#5b7040", low: "#3f5230" });
    for (let k = 0; k < (fine ? 70 : 12); k++) {
      const e = -40 - (k % (fine ? 7 : 3)) * (fine ? 4.6 : 12) - jitter(k) * 3, n = -9 + Math.floor(k / (fine ? 7 : 3)) * (fine ? 3.2 : 9) + jitter(k * 3) * 2;
      const [x, z] = at([e, n]);
      tree(p, [x, G * 0.5 - 1, z], 7 + jitter(k * 5) * 6, fine ? 3 : 5, shade(WOODS, 0.85 + jitter(k * 7) * 0.35), fine ? 5 : 3);
    }
    if (fine) for (let k = 0; k < 40; k++) {
      const a = jitter(k * 11) * Math.PI * 2, [x, z] = at([-9 + Math.sin(a) * 46, -12 + Math.cos(a) * 34]);
      tree(p, [x, jitter(k * 3) * 6, z], 6 + jitter(k) * 5, 3, shade(WOODS, 0.8 + jitter(k * 5) * 0.4), 5);
    }
  });
  // le cortine sull'orlo, alte diverse e rotte
  wall.forEach((a, i) => {
    const b = wall[(i + 1) % wall.length], f = line(b, a), h = G + 4 + jitter(i * 5 + 2) * 5;
    p.quad(f(0, G), f(f.span, G), f(f.span, h), f(0, h), [shade(STONE, 0.78), shade(STONE, 0.78), LIGHT, LIGHT]);
    p.quad(f(f.span, G, -1.8), f(0, G, -1.8), f(0, h, -1.8), f(f.span, h, -1.8), shade(STONE, 0.8));
    p.quad(f(0, h), f(f.span, h), f(f.span, h, -1.8), f(0, h, -1.8), shade(LIGHT, 1.06));
    if (fine && i % 3) merlons(p, f, { n: Math.max(2, Math.round(f.span / 3.4)), y: h, h: 1.4, color: LIGHT, plain: true });
  });
  // un torrione del castello: corpo, corona di merli, finestre
  const tower = ([e0, e1], [n0, n1], y0, y1) => {
    const [x0, z0] = at([e1, n0]), [x1, z1] = at([e0, n1]);
    box(p, [x0, x1], [y0, y1], [z0, z1], LIGHT, { low: shade(STONE, 0.78), top: shade(STONE, 0.9) });
    const sides = [line([x0, z1], [x1, z1]), line([x1, z1], [x1, z0]), line([x1, z0], [x0, z0]), line([x0, z0], [x0, z1])];
    for (const f of sides) {
      merlons(p, f, { n: fine ? 4 : 3, y: y1, h: 2, color: LIGHT, plain: true });
      if (fine) pane(p, f, f.span * 0.5, 0.7, y1 - 5, y1 - 2.5, DARK, 0.12);
    }
    return sides;
  };
  // la torre d'ingresso a ponente, con la porta ad arco, lo stemma, la bifora e il balcone a mensole
  const sides = tower([-57, -43], [-17, -4], G, G + 22);
  const door = sides[1];
  arched(p, door, door.span / 2, 2, G, G + 3.6, { color: DARK, w: 0.2 });
  if (fine) for (const s of [-1, 1]) arched(p, door, door.span / 2 + s * 1.3, 1, G + 11, G + 13.6, { color: DARK, w: 0.2 });
  else pane(p, door, door.span / 2, 2.2, G + 11, G + 14.6, DARK, 0.2);
  pane(p, door, door.span / 2, 3, G + 19, G + 21, shade(STONE, 0.6), 0.25);
  // la torre rotta sul lato di mezzogiorno
  tower([-34, -26], [-47, -39], G, G + 12);
  // l'edera sul fianco della torre d'ingresso e i muri bassi degli scavi
  if (fine) {
    const f = sides[0];
    p.quad(f(0, G, 0.2), f(4, G, 0.2), f(3, G + 17, 0.2), f(0, G + 14, 0.2), IVY);
    for (const [a, b] of [[[-30, -2], [-4, -24]], [[-4, -24], [14, -14]], [[-20, -30], [-6, -20]]]) {
      const g = line(at(a), at(b));
      for (const w of [0, -1.2]) p.quad(g(0, G, w), g(g.span, G, w), g(g.span, G + 1.6, w), g(0, G + 1.6, w), STONE);
      p.quad(g(0, G + 1.6), g(g.span, G + 1.6), g(g.span, G + 1.6, -1.2), g(0, G + 1.6, -1.2), LIGHT);
    }
  }
  // le torri del Balio: la più alta ha un secondo corpo più stretto
  const B = G - 4;
  const keep = (E, N, y1) => tower(E, N, B, y1);
  keep([-101, -89], [10, 22], B + 19);
  keep([-99, -91], [12, 20], G + 24);
  keep([-80, -70], [20, 30], B + 14);
  keep([-82, -72], [-5, 5], B + 13);
  for (const [a, b] of [[[-89, 14], [-78, 25]], [[-77, 20], [-77, 5]], [[-91, 10], [-80, 0]]]) {
    const g = line(at(a), at(b));
    for (const w of [0.7, -0.7]) p.quad(g(0, B, w), g(g.span, B, w), g(g.span, B + 7, w), g(0, B + 7, w), STONE);
    p.quad(g(0, B + 7, 0.7), g(g.span, B + 7, 0.7), g(g.span, B + 7, -0.7), g(0, B + 7, -0.7), LIGHT);
    if (fine) merlons(p, g, { n: 5, y: B + 7, h: 1.3, w: 0.7, color: LIGHT, plain: true });
  }
}, { turned: true });
