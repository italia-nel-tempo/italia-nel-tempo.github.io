// villa-romana-del-casale: la pianta a ventaglio di muri antichi coi pavimenti a mosaico, il grande peristilio con la vasca, la sala absidata e le coperture moderne a capanna. Orientata come la pianta, col sud verso +z.
import { box, drum, jitter, line, moved, pane, plate, prism, shade, tree, work, TAU, WATER } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#b7a181", LIGHT = "#cbb796", GRASS = "#78874a", EARTH = "#b5a078", ROOF = "#707275", WOOD = "#8a5a3a", WHITE = "#ddd7c8", MARBLE = "#e6dfcf";
const MOSAIC = ["#c99a6a", "#d8c7a0", "#b9785a", "#c8b184", "#a98f6c"];

// i punti sono pixel della pianta di Commons (6,5 per metro, nord in alto)
const at = ([u, v]) => [(u - 453) / 6.5, (v - 339) / 6.5];
const R = pts => pts.map(at);
// arco di pianta: centro, raggio e angoli in gradi (0 = est, 90 = sud)
const bend = ([u, v], r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [u + r * Math.cos(a), v + r * Math.sin(a)]; });

export default work("villa-romana-del-casale", { larghezza_m: 125, profondita_m: 98, altezza_m: 14, colonne: 32 }, (p, fine, m) => {
  // il terreno attorno, a prato, coi cipressi del parco
  p.land(() => {
    const W = m.larghezza_m / 2, Z = m.profondita_m / 2;
    plate(p, [[-W, -Z * 0.55], [-W, Z * 0.35], [-W * 0.45, Z], [W * 0.62, Z], [W, Z * 0.4], [W, -Z * 0.6], [W * 0.5, -Z], [-W * 0.45, -Z]], 0, GRASS);
    for (let k = 0; k < (fine ? 20 : 4); k++) {
      const [x, z] = [[-52, 30], [-44, 38], [-55, -25], [-40, -40], [52, 27], [46, 36], [-22, -42], [55, -30], [-57, 20], [-36, 43]][k % 10];
      tree(p, [x + (k > 9 ? 4 : 0), 0, z + (k > 9 ? 2 : 0)], 7 + jitter(k) * 4, 1.9 + jitter(k * 3), shade("#3e5a36", 0.9 + jitter(k * 7) * 0.25), fine ? 6 : 4);
    }
  });
  const floor = (pts, k, y = 0.35) => plate(p, R(pts), y, MOSAIC[k % MOSAIC.length]);
  // un muro antico lungo i punti della pianta: due facce e la cresta, alto diverso da un tratto all'altro
  const walls = (pts, h, closed = true, seed = 0) => {
    const q = R(pts), n = closed ? q.length : q.length - 1;
    for (let i = 0; i < n; i++) {
      const f = line(q[i], q[(i + 1) % q.length]), y = h * (0.82 + jitter(seed + i * 3) * 0.3), tone = shade(STONE, 0.9 + jitter(seed + i) * 0.2);
      // nella forma semplice ogni muro è una sola parete
      if (!fine) { p.quad(f(0, 0), f(f.span, 0), f(f.span, y), f(0, y), [shade(tone, 0.8), shade(tone, 0.8), LIGHT, LIGHT]); continue; }
      for (const w of [0.6, -0.6]) p.quad(f(0, 0, w), f(f.span, 0, w), f(f.span, y, w), f(0, y, w), [shade(tone, 0.75), shade(tone, 0.75), tone, tone]);
      p.quad(f(0, y, 0.6), f(f.span, y, 0.6), f(f.span, y, -0.6), f(0, y, -0.6), LIGHT);
    }
  };
  // copertura moderna a capanna su un rettangolo in pianta a, b, c, d (a-b un lato lungo): falde, timpani chiari e pilastrini di legno
  const cover = (pts, eave, ridge, { color = ROOF, posts = 3 } = {}) => {
    const [a, b, c, d] = R(pts), mid = (q, r) => [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], [e, f] = [mid(a, d), mid(b, c)];
    const up = (q, y) => [q[0], y, q[1]];
    for (const [g, h, k] of [[a, b, 1], [d, c, 0.86]]) {
      p.quad(up(g, eave), up(h, eave), up(f, ridge), up(e, ridge), shade(color, k));
      if (!fine) continue;
      p.quad(up(g, eave - 0.6), up(h, eave - 0.6), up(h, eave), up(g, eave), shade(WOOD, k));
      for (let i = 0; posts && i <= posts; i++) {
        const [x, z] = [g[0] + (h[0] - g[0]) * i / posts, g[1] + (h[1] - g[1]) * i / posts];
        box(p, [x - 0.3, x + 0.3], [0, eave - 0.5], [z - 0.3, z + 0.3], WOOD);
      }
    }
    for (const [g, h, q] of [[a, d, e], [b, c, f]]) p.tri(up(g, eave), up(h, eave), up(q, ridge), WHITE);
  };
  // colonna: nella forma semplice una sola lastra verso +z
  const column = (u, v, h, r = 0.55) => {
    const [x, z] = at([u, v]);
    if (!fine) { p.quad([x - r, 0.35, z], [x + r, 0.35, z], [x + r, h, z], [x - r, h, z], MARBLE); return; }
    drum(p, { x, z, n: 6, r0: r, r1: r * 0.85, y0: 0.35, y1: h, color: MARBLE, top: null });
    box(p, [x - r * 1.4, x + r * 1.4], [h, h + 0.6], [z - r * 1.4, z + r * 1.4], shade(MARBLE, 0.9));
  };

  // il peristilio quadrangolare: cortile, vasca, 32 colonne e il portico
  const PERI = [[350, 217], [596, 117], [661, 308], [437, 401]];
  floor(PERI, 1);
  const mix2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const inside = (s, t) => mix2(mix2(PERI[0], PERI[1], s), mix2(PERI[3], PERI[2], s), t);
  plate(p, R([inside(0.2, 0.22), inside(0.8, 0.22), inside(0.8, 0.78), inside(0.2, 0.78)]), 0.45, "#9fa76a");
  const pool = [[452, 272], [470, 262], [490, 255], [497, 238], [518, 230], [537, 240], [552, 222], [570, 214], [582, 250], [560, 252], [541, 256], [535, 275], [514, 283], [496, 274], [476, 282], [470, 300]];
  plate(p, R(pool), 0.6, WATER);
  if (fine) walls(pool, 0.9, true, 5);
  const spots = [];
  for (let i = 0; i < 10; i++) for (const t of [0.14, 0.86]) spots.push(inside(0.1 + 0.8 * i / 9, t));
  for (let j = 1; j < 7; j++) for (const s of [0.1, 0.9]) spots.push(inside(s, 0.14 + 0.72 * j / 7));
  spots.slice(0, m.colonne).forEach(([u, v]) => column(u, v, 5, fine ? 0.6 : 0.75));
  walls(PERI, 4.2, true, 7);

  // il corridoio della Grande Caccia, coperto
  const HALL = [[576, 31], [606, 24], [731, 417], [703, 428]];
  floor(HALL, 2); walls(HALL, 4, true, 11);
  cover([HALL[0], HALL[3], HALL[2], HALL[1]], 6.2, 8.4, { posts: 10 });

  // la basilica: sala alta e chiara col tetto a capanna, le finestre ad arco e l'abside
  const NAVE = [[648, 151], [796, 101], [822, 185], [678, 236]];
  floor(NAVE, 0, 0.6);
  prism(p, R(NAVE), 0, 10.5, { color: WHITE, low: STONE, top: null });
  cover([NAVE[0], NAVE[1], NAVE[2], NAVE[3]], 10.5, m.altezza_m, { color: shade(ROOF, 1.1), posts: 0 });
  const apse = [NAVE[1], ...bend([807, 142], 42, -108, 72, fine ? 7 : 3), NAVE[2]];
  prism(p, R(apse), 0, 8.5, { color: WHITE, low: STONE, top: shade(ROOF, 0.95) });
  if (fine) for (const [a, b] of [[NAVE[1], NAVE[0]], [NAVE[3], NAVE[2]]]) {
    const f = line(at(a), at(b));
    for (let i = 0; i < 5; i++) arched(p, f, f.span * (i + 0.5) / 5, 1.1, 6, 8.2, { color: "#55504a", w: 0.2 });
  }

  // le stanze a nord del peristilio, a fasce coperte
  const north = [[[356, 128], [397, 112], [429, 187], [387, 206]], [[419, 100], [488, 72], [520, 153], [451, 183]], [[500, 92], [537, 78], [562, 136], [524, 152]], [[531, 60], [571, 47], [594, 115], [560, 128]]];
  north.forEach((q, k) => { floor(q, k + 3); walls(q, 4.4, true, 20 + k * 5); });
  walls([[353, 51], [389, 37], [413, 104], [377, 118]], 3.5, true, 43);
  cover([[356, 128], [488, 72], [522, 158], [390, 214]], 5.6, 8.2, { posts: 5 });
  cover([[492, 91], [571, 47], [594, 117], [525, 150]], 5.4, 7.6, { posts: 3 });
  // le due piccole sale fra peristilio e corridoio, a sud
  walls([[619, 321], [663, 301], [688, 376], [645, 394]], 4.6, true, 47);
  cover([[619, 321], [663, 301], [688, 376], [645, 394]], 5.4, 7.2, { posts: 2 });

  // gli appartamenti a est: muri, absidi e coperture
  const east = [[[603, 40], [636, 27], [672, 118], [641, 131]], [[632, 88], [697, 66], [708, 99], [644, 121]], [[688, 260], [789, 226], [798, 252], [697, 286]],
    [[730, 292], [822, 268], [838, 308], [742, 336]], [[727, 367], [815, 341], [822, 368], [734, 394]]];
  east.forEach((q, k) => { floor(q, k); walls(q, 4, true, 60 + k * 5); });
  walls(bend([712, 84], 16, -100, 80, fine ? 6 : 3), 3.6, false, 88);
  walls(bend([732, 325], 40, -95, 100, fine ? 8 : 4), 3.8, false, 90);
  walls(bend([815, 290], 22, -100, 85, fine ? 6 : 3), 3.6, false, 93);
  walls(bend([808, 355], 15, -100, 85, fine ? 5 : 3), 3.4, false, 95);
  cover([[601, 44], [636, 27], [676, 118], [640, 134]], 5.2, 7.4, { posts: 2 });
  cover([[730, 292], [822, 268], [838, 310], [744, 338]], 5.2, 7.6, { posts: 3 });

  // il peristilio ovale e la sala a tre absidi, a sud
  const oval = Array.from({ length: fine ? 20 : 10 }, (_, i) => { const a = i / (fine ? 20 : 10) * TAU; return [524 + 101 * Math.cos(a), 528 + 72 * Math.sin(a)]; });
  floor(oval, 3); walls(oval, 3.8, true, 101);
  for (let k = 0; k < (fine ? 16 : 6); k++) { const a = (k + 0.5) / (fine ? 16 : 6) * TAU; column(524 + 72 * Math.cos(a), 528 + 47 * Math.sin(a), 4.6, fine ? 0.5 : 0.8); }
  const TRI = [[622, 472], [692, 452], [712, 548], [640, 566]];
  floor(TRI, 0); walls(TRI, 5, true, 130);
  for (const [c, r, a0, a1] of [[[655, 450], 30, 165, 345], [[715, 498], 30, -80, 80], [[671, 562], 30, -10, 180]]) walls(bend(c, r, a0, a1, fine ? 6 : 3), 5, false, 140);
  cover([[622, 472], [695, 452], [716, 546], [640, 568]], 6.4, 9.4, { posts: 2 });
  for (const [k, q] of [[0, [[478, 425], [570, 417], [573, 447], [482, 457]]], [1, [[500, 605], [596, 598], [603, 628], [508, 640]]]]) { floor(q, k + 2); walls(q, 3.4, true, 150 + k); }
  walls([[440, 402], [553, 352], [575, 400], [625, 380]], 3.6, false, 160);

  // il cortile a ferro di cavallo dell'ingresso, col portico, la fontana quadrata e i pilastri dell'arco
  const ATRIO = [[205, 455], [208, 372], [230, 335], [266, 318], [330, 322], [378, 432]];
  floor(ATRIO, 1); walls(ATRIO, 3.8, false, 170);
  for (const [u, v] of [[227, 437], [227, 405], [233, 372], [250, 345], [280, 338], [311, 345], [335, 370], [348, 396], [357, 425]]) column(u, v, 4.2, fine ? 0.45 : 0.6);
  box(p, ...[[at([272, 0])[0], at([290, 0])[0]], [0.35, 1.1], [at([0, 383])[1], at([0, 399])[1]]], MARBLE);
  for (const [u, v] of [[218, 464], [262, 458], [320, 450], [364, 443]]) { const [x, z] = at([u, v]); box(p, [x - 2, x + 2], [0, 5], [z - 2, z + 2], STONE); }
  floor([[322, 345], [400, 312], [425, 362], [345, 400]], 4);

  // le terme a ovest: vani absidati, la sala ottagonale e le tettoie
  const FRIG = [[306, 158], [345, 150], [332, 290], [297, 288]];
  floor(FRIG, 2); walls(FRIG, 4.6, true, 180);
  const OCTA = bend([258, 208], 40, 0, 360, 8).slice(0, 8);
  floor(OCTA, 4); walls(OCTA, 5.5, true, 190);
  const TEPID = [[141, 143], [177, 148], [163, 250], [128, 244]];
  floor(TEPID, 0); walls(TEPID, 4.2, true, 200);
  walls([[90, 141], [141, 146], [130, 243], [78, 232]], 3, true, 210);
  walls([[60, 148], [90, 141], [80, 228], [52, 222]], 1.8, false, 215);
  walls([[255, 112], [272, 114], [258, 172], [242, 170]], 3.2, true, 218);
  cover([[298, 158], [348, 148], [340, 292], [290, 286]], 6, 8.4, { color: shade(ROOF, 0.9), posts: 4 });
  cover([[226, 176], [294, 184], [288, 244], [220, 236]], 6.8, 9.6, { color: shade(ROOF, 0.9), posts: 2 });
  cover([[132, 142], [184, 150], [170, 252], [118, 242]], 5.4, 7.8, { color: shade(ROOF, 0.9), posts: 3 });
}, { turned: true });
