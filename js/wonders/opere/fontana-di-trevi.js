// fontana-di-trevi: Palazzo Poli chiaro con l'arco di trionfo a quattro colonne, Oceano nella grande nicchia sopra la
// scogliera coi cavalli, lo stemma in cima e la vasca d'acqua turchese. Le regole di WORKS (works.js). I pezzi comuni
// sono in parts.js.
import { moved, arcade, ball, band, box, crag, disc, drum, ghiera, jitter, light, line, pane, plate, prism, shade, wall, work } from "../parts.js";

export default work("fontana-di-trevi", {
  larghezza_m: 49.15, vasca_m: 28.5, profondita_m: 33.5, attico_m: 26.3, altezza_m: 31.5, colonne: 4, nicchie: 3,
}, (p, fine, m) => p.within(moved(0, 0, 7.1), () => {
  const STONE = "#eee4cf", TRIM = "#f8f1df", COLUMN = "#f6ecd8", FIGURE = "#fbf7ee", ROCK = "#d8c7a4", NICHE = "#8f806a", GLASS = "#6f7a68",
    AQUA = "#4fb4b0", FOAM = "#cfeeea", DARK = "#4a4136";
  const W = m.larghezza_m / 2, back = -m.profondita_m / 2, zF = m.profondita_m / 2 - m.vasca_m, zC = zF + 1.2, front = m.profondita_m / 2,
    TOP = 22, ATTIC = m.attico_m, H = m.altezza_m, C = 12;

  // --- il palazzo: due ali di tre finestre per piano fra le lesene ---
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? C : -W, x1 = s > 0 ? W : -C;
    const f = line([x0, zF], [x1, zF]), u = x => x - x0;
    wall(p, f, { y0: 0, y1: TOP, color: STONE, low: shade(STONE, 0.82) });
    for (const x of [12.7, 17, 21.3]) {
      const c = u(s * x);
      pane(p, f, c, 0.9, 7, 10.4, GLASS, 0.12); pane(p, f, c, 0.9, 13.8, 17.2, GLASS, 0.12);
      if (!fine) continue;
      pane(p, f, c, 1.35, 6.2, 7, TRIM, 0.3); pane(p, f, c, 1.35, 13, 13.8, TRIM, 0.3);
      p.tri(f(c - 1.45, 10.8, 0.25), f(c + 1.45, 10.8, 0.25), f(c, 12, 0.25), TRIM);
      ghiera(p, f, c, 0.9, 17.2, { rise: 0.55, seg: 4, edge: 0.4, color: TRIM, w: 0.25 });
      pane(p, f, c, 0.07, 7, 10.4, TRIM, 0.2); pane(p, f, c, 0.07, 13.8, 17.2, TRIM, 0.2);
      pane(p, f, c, 0.55, 20.3, 21.2, GLASS, 0.15);
      pane(p, f, c, 0.7, 1.2, 3.4, DARK, 0.12);
    }
    for (const x of [14.85, 19.15, 23.7]) {
      const c = u(s * x);
      pane(p, f, c, 0.6, 5.4, 18.6, TRIM, 0.4);
      if (fine) pane(p, f, c, 0.85, 17.7, 18.6, TRIM, 0.5);
    }
    band(p, f, { y0: 4.8, y1: 5.5, out: 0.5, color: TRIM });
    band(p, f, { y0: 18.8, y1: 19.8, out: 0.9, color: TRIM });
    band(p, f, { y0: TOP - 0.5, y1: TOP, out: 0.5, color: TRIM });
  }
  // il retro e i fianchi del corpo, con le finestre
  if (fine) for (const [a, b, n] of [[[W, back], [-W, back], 11], [[W, zF], [W, back], 1], [[-W, back], [-W, zF], 1]]) {
    const f = line(a, b);
    for (let k = 0; k < n; k++) for (const y of [2, 7.5, 13.5]) pane(p, f, (k + 0.5) * f.span / n, 0.8, y, y + 3, GLASS, 0.1);
  }
  box(p, [-W, -C], [0, TOP], [back, zF - 0.01], shade(STONE, 0.92), { top: "#c9b99c" });
  box(p, [C, W], [0, TOP], [back, zF - 0.01], shade(STONE, 0.92), { top: "#c9b99c" });
  box(p, [-C, C], [0, TOP], [back, zF - 3.2], shade(STONE, 0.9), { top: "#c9b99c" });
  plate(p, [[-C, zF - 3.2], [C, zF - 3.2], [C, zC], [-C, zC]], 18, STONE);

  // --- l'arco di trionfo: la nicchia grande con l'arco, le due laterali, quattro colonne, attico e stemma ---
  const mid = line([-C, zC], [C, zC]), depth = 2.6;
  arcade(p, mid, { u0: C - 4.4, u1: C + 4.4, n: 1, y0: 0, y1: 18, open: 0.82, sill: 5, spring: 13.2, rise: 3.6, seg: fine ? 10 : 4, depth, color: STONE,
    low: shade(STONE, 0.86), dark: NICHE, jamb: shade(STONE, 0.7) });
  for (const [a, b] of [[0, C - 4.4], [C + 4.4, 2 * C]]) {
    const s = a ? 1 : -1, c = C + s * 7.8;
    arcade(p, mid, { u0: c - 1.8, u1: c + 1.8, n: 1, y0: 0, y1: 18, open: 0.82, sill: 6, spring: 11.8, depth: 1.4, color: STONE, low: shade(STONE, 0.86),
      dark: NICHE });
    wall(p, mid, { u0: a, u1: c - 1.8, y0: 0, y1: 18, color: STONE, low: shade(STONE, 0.86) });
    wall(p, mid, { u0: c + 1.8, u1: b, y0: 0, y1: 18, color: STONE, low: shade(STONE, 0.86) });
    // le figure delle nicchie laterali e il rilievo sopra
    const [x] = mid(c, 0);
    drum(p, { x, z: zC - 0.7, n: fine ? 6 : 3, r0: 0.9, r1: 0.45, y0: 6, y1: 10, color: FIGURE, top: null });
    if (fine) ball(p, [x, 10.4, zC - 0.7], 0.45, FIGURE, 6);
    pane(p, mid, c, 1.7, 13.4, 16.6, shade(STONE, 0.78), 0.15);
    if (fine) { disc(p, mid, c - 0.5, 14.9, 0.7, FIGURE, 0.3, 6, 1.4); disc(p, mid, c + 0.6, 14.6, 0.55, TRIM, 0.3, 6, 1.6); }
    p.quad(mid(a ? 2 * C : 0, 0, 0), mid(a ? 2 * C : 0, 0, -1.2), mid(a ? 2 * C : 0, TOP, -1.2), mid(a ? 2 * C : 0, TOP, 0), shade(STONE, 0.86));
  }
  if (fine) {
    ghiera(p, mid, C, 3.6, 13.2, { rise: 3.6, seg: 10, edge: 0.7, color: TRIM, w: 0.2 });
    // il catino a cassettoni e le colonnine della nicchia
    for (let j = 1; j < 4; j++) for (let i = 0; i < 7; i++) {
      const a = Math.PI * (i + 0.5) / 7, r = j * 0.9;
      disc(p, mid, C - r * Math.cos(a), 13.3 + r * Math.sin(a), 0.28, TRIM, 0.08 - depth, 4);
    }
    for (const x of [-2.9, 2.9]) drum(p, { x, z: zC - 0.8, n: 6, r0: 0.34, y0: 5.4, y1: 13, color: COLUMN, top: null });
    for (const x of [-2.9, 2.9]) box(p, [x - 0.55, x + 0.55], [13, 13.5], [zC - depth, zC - 0.3], TRIM);
  }
  wall(p, mid, { y0: 18, y1: ATTIC - 1.2, color: STONE, low: STONE });
  band(p, mid, { y0: 17.6, y1: 18.6, out: 0.7, color: TRIM });
  band(p, mid, { y0: 20.6, y1: 21.6, out: 1, color: TRIM });
  box(p, [-C, C], [TOP, ATTIC - 1.2], [zF - 3.2, zC - 0.02], shade(STONE, 0.95));
  // balaustra dell'attico: pilastrini e corrimano
  box(p, [-C, C], [ATTIC - 0.3, ATTIC], [zC - 0.5, zC], TRIM);
  for (let k = 0; k <= (fine ? 20 : 4); k++) { const x = -C + 0.2 + k * (2 * C - 0.4) / (fine ? 20 : 4); pane(p, mid, x + C, 0.18, ATTIC - 1.2, ATTIC - 0.3, TRIM, -0.05); }
  // l'iscrizione
  pane(p, mid, C, 4.6, 21.9, 24.6, TRIM, 0.15);
  if (fine) for (let k = 0; k < 4; k++) pane(p, mid, C, 3.9 - k * 0.3, 22.3 + k * 0.55, 22.5 + k * 0.55, "#8c8270", 0.25);
  // le quattro colonne coi capitelli, e sopra ognuna una statua
  for (const x of [-10.6, -5.2, 5.2, 10.6].slice(0, m.colonne)) {
    const z = zC + 0.85;
    box(p, [x - 1.1, x + 1.1], [0, 5.5], [zC, z + 1.05], STONE, { low: shade(STONE, 0.8) });
    drum(p, { x, z, n: fine ? 8 : 4, r0: 0.95, r1: 0.82, y0: 5.5, y1: 16.6, color: COLUMN, low: shade(COLUMN, 0.86), top: null });
    drum(p, { x, z, n: fine ? 8 : 4, r0: 0.82, r1: 1.25, y0: 16.6, y1: 17.8, color: COLUMN, top: COLUMN });
    box(p, [x - 1.1, x + 1.1], [17.8, 21.6], [zC, z + 0.9], STONE);
    drum(p, { x, z: zC + 0.6, n: fine ? 6 : 3, r0: 0.75, r1: 0.35, y0: 21.6, y1: 24.6, color: FIGURE, top: null });
    if (fine) ball(p, [x, 24.9, zC + 0.6], 0.4, FIGURE, 6);
  }
  // lo stemma: scudo, i due angeli e la tiara
  const arms = line([-6, zC - 0.2], [6, zC - 0.2]);
  disc(p, arms, 6, ATTIC + 2.1, 1.9, TRIM, 0, fine ? 12 : 6, 1.15);
  disc(p, arms, 6, ATTIC + 2.1, 1.2, shade(STONE, 0.8), 0.15, fine ? 10 : 5, 1.2);
  for (const s of [-1, 1]) {
    drum(p, { x: s * 2.6, z: zC - 0.3, n: fine ? 6 : 3, r0: 0.8, r1: 0.3, y0: ATTIC, y1: ATTIC + 2.6, color: FIGURE, top: null });
    if (fine) ball(p, [s * 2.5, ATTIC + 2.9, zC - 0.3], 0.38, FIGURE, 6);
    p.tri(arms(6 + s * 2.6, ATTIC + 1.6, 0.05), arms(6 + s * 4.6, ATTIC + 3.4, 0.05), arms(6 + s * 2.4, ATTIC + 2.6, 0.05), FIGURE);
  }
  drum(p, { x: 0, z: zC - 0.2, n: fine ? 8 : 4, r0: 0.8, r1: 0.55, y0: ATTIC + 3.8, y1: H - 0.8, color: TRIM, top: null });
  drum(p, { x: 0, z: zC - 0.2, n: fine ? 8 : 4, r0: 0.55, r1: 0, y0: H - 0.8, y1: H, color: TRIM });

  // --- la vasca ---
  const half = [[0, 23.5], [6, 22.6], [20, 20.5], [23.5, 18.5], [26, 14], [27.5, 9], [28.5, 3.5]];
  const rim = [...half.map(([d, x]) => [x, zF + d]), ...[...half].reverse().map(([d, x]) => [-x, zF + d])];
  p.land(() => {
    plate(p, rim, 0.7, AQUA);
    for (let k = 0; k + 1 < rim.length; k++) {
      const [a, b] = [rim[k], rim[k + 1]], inner = ([x, z]) => [x * 0.95, z - 0.8];
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 1.2, b[1]], [a[0], 1.2, a[1]], shade(STONE, 0.86));
      p.quad([a[0], 1.2, a[1]], [b[0], 1.2, b[1]], [inner(b)[0], 1.2, inner(b)[1]], [inner(a)[0], 1.2, inner(a)[1]], TRIM);
    }
  });

  // --- la scogliera: rocce spezzate ai piedi del palazzo, più alte al centro, e le punte sui lati ---
  const n = fine ? 22 : 8, xs = Array.from({ length: n + 1 }, (_, k) => -22 + 44 * k / n);
  const reach = x => 5.5 + 4.5 * Math.cos(x / 22 * Math.PI / 2) + 1.6 * Math.sin(x * 0.7);
  const crest = x => Math.abs(x) < 8 ? 5.4 : 2.6 + 1.8 * Math.abs(Math.sin(x * 0.45));
  const rows = [
    { y: 0.5, pts: xs.map(x => [x, zF + reach(x) + 2]) },
    { y: k => crest(xs[k]) * 0.45, pts: xs.map(x => [x, zF + reach(x)]) },
    { y: k => crest(xs[k]) * 0.6, pts: xs.map(x => [x, zF + reach(x) * 0.55]) },
    { y: k => crest(xs[k]), pts: xs.map(x => [x, zF + 2.6]) },
    { y: k => crest(xs[k]) * 0.9, pts: xs.map(x => [x, zF + 0.2]) },
  ];
  crag(p, { rows: fine ? rows : [rows[0], rows[1], rows[4]], rough: fine ? 0.65 : 0.3, seed: 7, color: (y, k) => shade(ROCK, 0.82 + 0.28 * jitter(k) + y * 0.012) });
  if (fine) for (const [x, d, r, h] of [[-19, 4, 2.2, 7], [-13, 10, 2, 3.4], [15, 9, 2.4, 3.8], [19.5, 4, 2, 6], [-7, 11, 1.6, 2.4], [8, 11.5, 1.8, 2.6]]) {
    drum(p, { x, z: zF + d, n: 5, r0: r, r1: r * 0.3, y0: 0.5, y1: h, turn: x, color: shade(ROCK, 1.05), low: shade(ROCK, 0.75), top: ROCK });
  }
  // le tre vaschette a scalini sotto Oceano, con l'acqua che cade
  [[3, 6.6, 7.6, 3.6], [4.4, 9.4, 10.2, 2.4], [6, 12, 12.6, 1.4]].forEach(([w, , d, y]) => {
    prism(p, [[-w, zF + d], [w, zF + d], [w, zF + 3], [-w, zF + 3]], 0.5, y, { color: ROCK, low: shade(ROCK, 0.8), top: AQUA });
    p.quad([-w * 0.8, 0.75, zF + d + 0.05], [w * 0.8, 0.75, zF + d + 0.05], [w * 0.7, y, zF + d + 0.05], [-w * 0.7, y, zF + d + 0.05], FOAM);
  });
  // Oceano sul cocchio di conchiglia, i due cavalli e i tritoni
  const zO = zC - 0.1;
  // un quarto più grandi del vero, per leggerle da lontano
  const big = draw => p.within(([x, y, z]) => [x * 1.25, 4.6 + (y - 4.6) * 1.25, z], draw);
  big(() => {
  disc(p, line([-4, zC + 0.9], [4, zC + 0.9]), 4, 6.1, 2.4, TRIM, 0, fine ? 12 : 6, 0.55);
  drum(p, { x: 0, z: zO, n: fine ? 7 : 3, r0: 1.15, r1: 0.75, y0: 6.2, y1: 10, color: FIGURE, top: null });
  drum(p, { x: 0, z: zO, n: fine ? 7 : 3, r0: 0.75, r1: 0.9, y0: 10, y1: 11.2, color: FIGURE, top: FIGURE });
  ball(p, [0, 11.9, zO], 0.62, FIGURE, fine ? 7 : 4);
  if (fine) p.quad([0.7, 10.9, zO], [2.1, 9.7, zO + 0.5], [2, 9.2, zO + 0.5], [0.6, 10.2, zO], FIGURE);
  for (const s of [-1, 1]) {
    const x = s * 5.2, z = zF + 6;
    // cavallo impennato: corpo in salita, collo, testa e zampe
    const q = (a, b, c, d) => p.quad(a, b, c, d, FIGURE);
    for (const dz of [-0.45, 0.45]) q([x - s * 1.3, 4.6, z + dz], [x + s * 1.1, 5.6, z + dz], [x + s * 1.1, 7, z + dz], [x - s * 1.3, 5.8, z + dz]);
    q([x - s * 1.3, 5.8, z - 0.45], [x + s * 1.1, 7, z - 0.45], [x + s * 1.1, 7, z + 0.45], [x - s * 1.3, 5.8, z + 0.45]);
    q([x + s * 0.5, 6.4, z], [x + s * 1.3, 6.8, z], [x + s * 2.1, 8.6, z], [x + s * 1.5, 8.7, z]);
    q([x + s * 1.5, 8.7, z], [x + s * 2.1, 8.6, z], [x + s * 2.8, 7.8, z + 0.1], [x + s * 2.6, 7.5, z + 0.1]);
    for (const dz of [-0.35, 0.35]) {
      q([x - s * 1.2, 3, z + dz], [x - s * 0.8, 3, z + dz], [x - s * 0.6, 4.9, z + dz], [x - s * 1.2, 4.8, z + dz]);
      q([x + s * 0.8, 5.6, z + dz], [x + s * 1.9, 5, z + dz], [x + s * 1.95, 5.35, z + dz], [x + s * 0.9, 6.1, z + dz]);
    }
    // il tritone che lo guida
    drum(p, { x: s * 2.7, z: z + 0.6, n: fine ? 6 : 3, r0: 0.65, r1: 0.4, y0: 4.6, y1: 7, color: FIGURE, top: null });
    if (fine) { ball(p, [s * 2.7, 7.4, z + 0.6], 0.38, FIGURE, 6); p.tri([s * 2.8, 6.8, z + 0.6], [s * 4.2, 7.8, z + 0.4], [s * 3, 6.4, z + 0.6], FIGURE); }
  }
  });
}), { turned: true });
