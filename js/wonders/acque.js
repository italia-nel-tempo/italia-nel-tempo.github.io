// Acquedotti, dighe e porti col modello proprio: ACQUE[q](fine) → [parti], con le regole di WORKS (works.js): misure
// vere in metri, forma piena e forma semplice con la stessa sagoma, .id, .form, .turned.
import {
  arc, arcade, arches, ball, band, bow, box, columns, crag, drum, jitter, lerp, line, meadow, mix, moved, pane, pine, plate, poplar, prism, roof, round,
  shade, slab, slope, smooth, TAU, TILE, tree, WATER, WINDOW, woodland, work,
} from "./parts.js";

// Alzata di un arco a tutto sesto di mezza luce half, un millimetro in più perché l'arrotondamento non lo renda ribassato.
const semicircle = half => half + 0.001;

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
// Punto (u, v) di una maglia grid[j][i], fra i vertici: u e v da 0 a 1.
function onGrid(grid, u, v) {
  const a = u * (grid[0].length - 1), b = v * (grid.length - 1), i = Math.min(grid[0].length - 2, Math.floor(a)), j = Math.min(grid.length - 2, Math.floor(b));
  return [0, 1, 2].map(k => lerp(lerp(grid[j][i][k], grid[j][i + 1][k], a - i), lerp(grid[j + 1][i][k], grid[j + 1][i + 1][k], a - i), b - j));
}
// Monti attorno a una valle che si apre a sud: line = [[x, y], …] è il profilo del versante, dal fondo della valle (quota 0) fuori
// fino al bordo (quota 0), uguale nei due lati; l'impronta è l'ellisse di semiassi line.at(-1)[0] e rz, con la bocca larga ± wide.
// La valle comincia a z = z0. lake = { y, rim, rows, shore }: dietro z0 il versante gira attorno a un lago alla quota y; rim = indice del punto
// della linea che fa da sponda, shore(t) = [x, z] della sponda, t da 0 (est) a 1 (ovest). Senza lake la valle è aperta anche a nord.
// Le quote calano fino a zero nell'ultimo tratto (da open a 1) verso la bocca. Restituisce le maglie disegnate: [est, ovest] senza
// lago, [tutto] col lago.
function hills(p, { line: profile, rz, wide, z0 = 0, n, open = 0.4, lake = null, rough = 0, swell = 0.06, color }) {
  const RX = profile.at(-1)[0], x0 = profile[0][0], end = Math.asin(wide / RX), start = Math.acos(z0 / rz);
  const share = profile.map(([x]) => (x - x0) / (RX - x0));
  // sezione della valle: v da 0 (z0) a 1 (la bocca), s = lato, way = 1 verso sud, −1 verso nord
  const section = (v, s, way = 1) => {
    const a = lerp(start, end, v), edge = [RX * Math.sin(a), rz * Math.cos(a)], foot = [lerp(x0, wide, v ** 4), lerp(z0, rz * Math.cos(end), v)];
    const k = 1 - smooth((v - open) / (1 - open));
    return profile.map(([, y], j) => {
      const off = rough * jitter(j * 7 + v * 91 + s * 3 + way) * Math.min(1, v * 8) * k * (j && j < profile.length - 1 ? 1 : 0);
      return [s * (lerp(foot[0], edge[0], share[j]) + off), y * k, way * lerp(foot[1], edge[1], share[j])];
    });
  };
  const steps = Array.from({ length: n + 1 }, (_, k) => k / n), inward = [...steps].reverse(), grids = [];
  const draw = sections => { const grid = profile.map((_, j) => sections.map(q => q[j])); p.sheet(grid, color); grids.push(grid); };
  if (!lake) for (const s of [1, -1]) draw([...inward.map(v => section(v, s, -1)), ...steps.slice(1).map(v => section(v, s))]);
  else draw([...inward.map(v => section(v, 1)), ...Array.from({ length: lake.rows - 1 }, (_, k) => {
    const t = (k + 1) / lake.rows, a = start + (TAU - 2 * start) * t, shore = lake.shore(t), edge = [RX * Math.sin(a), rz * Math.cos(a)];
    return profile.map(([, y], j) => {
      const u = j <= lake.rim ? 0 : (share[j] - share[lake.rim]) / (1 - share[lake.rim]);
      return [lerp(shore[0], edge[0], u), j <= lake.rim ? lake.y - 1.5 : y * (1 + (j < profile.length - 1 ? swell * Math.sin(t * 19 + j) : 0)), lerp(shore[1], edge[1], u)];
    });
  }), ...steps.map(v => section(v, -1))]);
  return grids;
}
// Nave oneraria romana lunga L, con la vela quadra: posizione, giro attorno alla verticale; high = quante volte è più alta del vero.
function ship(p, [x, y, z], L, ry, fine, high = 1) {
  p.within(moved(x, y, z, ry), () => {
    const W = L * 0.15, H = L * 0.13 * high, mast = L * 0.62 * high, hull = "#7d5537";
    const deck = [[-L / 2, 0], [-L * 0.34, W], [L * 0.24, W], [L / 2, 0], [L * 0.24, -W], [-L * 0.34, -W]];
    const keel = deck.map(([a, b]) => [a * 0.8, b * 0.55]), lift = k => (k === 0 ? H * 1.7 : k === 3 ? H * 1.35 : H);
    deck.forEach((a, k) => {
      const b = deck[(k + 1) % 6], [c, d] = [keel[k], keel[(k + 1) % 6]], q = (k + 1) % 6;
      p.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [b[0], lift(q), b[1]], [a[0], lift(k), a[1]], [shade(hull, 0.6), shade(hull, 0.6), hull, hull]);
    });
    plate(p, deck.map(([a, b]) => [a * 0.96, b * 0.92]), H * 0.8, "#c79f6b");
    if (fine) box(p, [-L * 0.36, -L * 0.2], [H * 0.8, H * 1.7], [-W * 0.6, W * 0.6], "#b98a56", { top: TILE });
    if (fine) box(p, [-L * 0.012, L * 0.012], [H * 0.8, mast], [-L * 0.012, L * 0.012], "#5b4330");
    const belly = L * 0.1, s = L * 0.24, rows = [[H * 1.8, 0], [(H * 1.8 + mast) / 2, belly], [mast, 0]];
    for (const [k, [a, b]] of [[rows[0], rows[1]], [rows[1], rows[2]]].entries()) p.quad([a[1], a[0], -s], [a[1], a[0], s], [b[1], b[0], s], [b[1], b[0], -s], k ? "#f3ead2" : "#e2d3ae");
  });
}
// Fascia di costa lungo l'ellisse rx × rz, dall'angolo a0 ad a1 (0 a sud, poi verso est): dal bordo, a quota zero, sale in dentro fino a y
// sulla stessa ellisse ridotta di k; restituisce il contorno interno.
function coast(p, { rx, rz, k, a0, a1, n, y, color }) {
  const at = (i, q) => { const a = lerp(a0, a1, i / n); return [rx * q * Math.sin(a), rz * q * Math.cos(a)]; };
  slope(p, { nx: n, nz: 2, color, at: (i, j) => { const [x, z] = at(i, [1, (1 + k) / 2, k][j]); return [x, [0, y * 0.8, y][j], z]; } });
  return Array.from({ length: n + 1 }, (_, i) => at(i, k));
}
// Mare piatto alla quota y sull'ellisse rx × rz.
function sea(p, rx, rz, y, fine) {
  coast(p, { rx, rz, k: 0.985, a0: 0, a1: TAU, n: fine ? 48 : 14, y, color: () => WATER });
  plate(p, round(rx * 0.985, rz * 0.985, fine ? 48 : 14), y, WATER);
}
// Magazzino romano lungo il fronte f da u0 a u1, profondo deep e alto tall in gronda: arcate verso la banchina, tetto a due falde
// affiancate.
function horreum(p, f, { u0, u1, w = 0, deep, tall, y, n, fine }) {
  const WALL = "#d9b48c", at = (u, h, d) => f(u, h, w - d), roofs = 2;
  if (fine) arcade(p, f, { u0, u1, n, y0: y, y1: y + tall, w, open: 0.56, spring: y + tall * 0.42, rise: tall * 0.2, seg: 3, depth: deep * 0.12, color: WALL, low: shade(WALL, 0.82) });
  else arcade(p, f, { u0, u1, n: 2, y0: y, y1: y + tall, w, open: 0.6, spring: y + tall * 0.6, seg: 1, color: WALL, low: shade(WALL, 0.82) });
  for (const [a, b] of [[[u1, 0], [u1, deep]], [[u1, deep], [u0, deep]], [[u0, deep], [u0, 0]]]) p.quad(at(a[0], y, a[1]), at(b[0], y, b[1]),
    at(b[0], y + tall, b[1]), at(a[0], y + tall, a[1]), [shade(WALL, 0.65), shade(WALL, 0.65), shade(WALL, 0.9), shade(WALL, 0.9)]);
  for (let k = 0; k < roofs; k++) {
    const [a, b] = [k, k + 1].map(v => deep * v / roofs), m = (a + b) / 2, up = y + tall * 1.42, low = shade(TILE, 0.82);
    p.quad(at(u0, y + tall, a), at(u1, y + tall, a), at(u1, up, m), at(u0, up, m), [low, low, "#c07a5e", "#c07a5e"]);
    p.quad(at(u0, y + tall, b), at(u1, y + tall, b), at(u1, up, m), at(u0, up, m), [low, low, "#b06f55", "#b06f55"]);
    for (const u of [u0, u1]) p.tri(at(u, y + tall, a), at(u, y + tall, b), at(u, up, m), shade(WALL, 0.92));
  }
  if (fine) band(p, f, { u0, u1, y0: y + tall * 0.72, y1: y + tall * 0.79, w, out: deep * 0.03, color: "#efdcb4" });
}
// Gli edifici del Porto di Traiano, sul piano y: x lungo la banchina, z = 0 il fronte verso l'acqua, che guarda a z negative.
// Palazzo imperiale: tre piani di arcate attorno a un cortile.
function palace(p, [x0, x1], [z0, z1], y, fine) {
  const WALL = "#ecd2a4", W = 25, H = 48, ROOF = [y + H, y + H + 9], [a, b, c, d] = [x0 + W, x1 - W, z0 + W, z1 - W], front = line([x1, z0], [x0, z0]);
  if (fine) for (let j = 0; j < 3; j++) {
    const s = y + j * H / 3;
    arcade(p, front, { n: 9, y0: s, y1: s + H / 3, open: 0.56, sill: s + (j ? 2.5 : 0), spring: s + 8.6, rise: 3.6, seg: 3, depth: 3, color: WALL });
    if (j) band(p, front, { y0: s - 1, y1: s + 0.8, out: 1.4, color: "#f7e8c8" });
  } else arcade(p, front, { n: 3, y0: y, y1: y + H, open: 0.5, spring: y + H * 0.7, seg: 1, color: WALL });
  const wall = ([q, r], [t, v], k) => p.quad([q, y, r], [t, y, v], [t, y + H, v], [q, y + H, r], [shade(WALL, k * 0.75), shade(WALL, k * 0.75), shade(WALL, k), shade(WALL, k)]);
  wall([x0, z0], [x0, z1], 0.9); wall([x1, z0], [x1, z1], 0.9); wall([x0, z1], [x1, z1], 0.95);
  for (const [q, t] of [[[a, c], [b, c]], [[b, c], [b, d]], [[b, d], [a, d]], [[a, d], [a, c]]]) wall(q, t, 0.72);
  p.quad([a, y + 0.8, c], [b, y + 0.8, c], [b, y + 0.8, d], [a, y + 0.8, d], "#8f9d5e");
  // tetto a quattro falde fuori e quattro dentro, col colmo in mezzo alle ali
  const ring = k => [[lerp(x0, a, k), lerp(z0, c, k)], [lerp(x1, b, k), lerp(z0, c, k)], [lerp(x1, b, k), lerp(z1, d, k)], [lerp(x0, a, k), lerp(z1, d, k)]];
  const [out, top, court] = [ring(-0.06), ring(0.5), ring(1.04)];
  for (const [edge, tone] of [[out, "#c07a5e"], [court, "#a9674f"]]) edge.forEach((q, k) => {
    const n = (k + 1) % 4;
    p.quad([q[0], ROOF[0], q[1]], [edge[n][0], ROOF[0], edge[n][1]], [top[n][0], ROOF[1], top[n][1]], [top[k][0], ROOF[1], top[k][1]], [shade(tone, 0.8), shade(tone, 0.8), tone, tone]);
  });
}
// Navalia: una fila di campate a botte, aperte sull'acqua da un capo e chiuse dall'altro.
function navalia(p, [x0, x1], [z0, z1], y, fine) {
  const n = fine ? 7 : 4, WALL = "#dcb78a", bay = (x1 - x0) / n, half = bay * 0.36, spring = y + 24, top = y + 42, seg = fine ? 6 : 2;
  const front = line([x1, z0], [x0, z0]);
  arcade(p, front, { n, y0: y, y1: top, open: 0.72, spring, rise: half, seg, depth: fine ? 16 : 0, color: WALL, low: shade(WALL, 0.8) });
  for (const x of [x0, x1]) p.quad([x, y, z0], [x, y, z1], [x, top, z1], [x, top, z0], shade(WALL, 0.85));
  p.quad([x0, y, z1], [x1, y, z1], [x1, top, z1], [x0, top, z1], shade(WALL, 0.9));
  for (let k = 0; k < n; k++) {
    const curve = bow(x0 + (k + 0.5) * bay, bay / 2, top, 11.6, seg);
    for (let i = 0; i < seg; i++) {
      const [q, t] = [curve[i], curve[i + 1]], tone = shade("#d9c3a0", 0.78 + 0.26 * Math.sin(Math.PI * (i + 0.5) / seg));
      p.quad([...q, z0 - 1], [...t, z0 - 1], [...t, z1], [...q, z1], tone);
      for (const z of [z0 - 1, z1]) p.tri([...q, z], [...t, z], [x0 + (k + 0.5) * bay, top, z], shade(WALL, 1.04));
    }
  }
}
// Tempio in fondo a una piazza porticata, con la statua di Traiano davanti, in riva all'acqua: x = 0 è l'asse, z = 0 il ciglio.
function shrine(p, y, fine) {
  const STONE = "#f3ead6", [X, Z0, Z1] = [32, 44, 132], DEEP = 9;
  p.quad([-X, y + 1, Z0 - 10], [X, y + 1, Z0 - 10], [X, y + 1, Z1], [-X, y + 1, Z1], "#efe3c6");
  // il portico: muro di fondo e tetto sui due fianchi e in testa, colonne verso la piazza
  for (const s of [-1, 1]) {
    p.quad([s * X, y, Z0], [s * X, y, Z1], [s * X, y + 17, Z1], [s * X, y + 17, Z0], shade("#d9b48c", 0.9));
    p.quad([s * (X + 1), y + 21, Z0], [s * (X + 1), y + 21, Z1], [s * (X - DEEP), y + 16, Z1], [s * (X - DEEP), y + 16, Z0], ["#c07a5e", "#c07a5e", "#a9674f", "#a9674f"]);
    if (fine) p.quad([s * X, y, Z0], [s * (X - DEEP), y, Z0], [s * (X - DEEP), y + 16, Z0], [s * X, y + 21, Z0], shade("#d9b48c", 1.05));
    if (fine) columns(p, line([s * (X - DEEP + 1), Z0 + 2], [s * (X - DEEP + 1), Z1 - 4]), { n: 9, last: true, y0: y, y1: y + 16, r: 1.3, sides: 4, color: STONE });
  }
  p.quad([-X, y, Z1], [X, y, Z1], [X, y + 21, Z1], [-X, y + 21, Z1], shade("#d9b48c", 0.8));
  // il tempio rettangolare sul podio, con le colonne e il timpano verso l'acqua
  const [w, z0, z1] = [13, 88, 120], base = y + 9, eave = y + 34;
  box(p, [-w - 1.5, w + 1.5], [y, base], [z0 - 1.5, z1 + 1.5], STONE, { low: "#b9ad95" });
  if (fine) for (let k = 0; k < 4; k++) box(p, [-8, 8], [y, base * (1 - k / 4) + y * k / 4], [z0 - 4 - k * 2.4, z0 - 1.5 - k * 2.4], shade(STONE, 0.97));
  box(p, [-w + 1, w - 1], [base, eave - 3], [z0 + 9, z1 - 1], "#e4d3b0", { low: "#a8977a" });
  if (fine) columns(p, line([w - 1.6, z0 + 1.6], [1.6 - w, z0 + 1.6]), { n: 3, last: true, y0: base, y1: eave - 3, r: 1.6, sides: 6, color: "#fbf4e4", low: "#d3c6ac" });
  if (fine) pane(p, line([w, z0 + 9], [-w, z0 + 9]), w, 3.4, base, base + 15, WINDOW, 0.2);
  box(p, [-w, w], [eave - 3, eave], [z0, z1], STONE);
  roof(p, [-w - 1, w + 1], [z0 - 1, z1 + 1], [eave, eave + 8], { axis: "z", color: "#c07a5e", wall: STONE });
  // la statua colossale sul piedistallo
  if (!fine) return;
  box(p, [-4.5, 4.5], [y, y + 8], [15.5, 24.5], STONE, { low: "#b9ad95" });
  drum(p, { x: 0, z: 20, n: 6, r0: 3.4, r1: 2.6, y0: y + 8, y1: y + 21, color: "#fffaf0", low: "#cfc3aa" });
  ball(p, [0, y + 23, 20], 2.3, "#fffaf0", 5);
}
// Alberi sparsi sulla maglia grid: count punti con v fra v0 e v1 dove ok(x, y, z) è vero; draw(punto, k) li disegna.
function scatter(grid, { count, v: [v0, v1], u: [u0, u1] = [0, 1], seed = 0, ok = () => true }, draw) {
  for (let k = 0; k < count; k++) {
    const q = onGrid(grid, lerp(u0, u1, jitter(k * 3 + seed)), lerp(v0, v1, jitter(k * 5 + seed + 1)));
    if (ok(...q)) draw(q, k);
  }
}
const PINE = "#50734a", LEAF = "#6c9148";
const conifer = (p, [x, y, z], h, k) => tree(p, [x, y - h * 0.08, z], h, h * 0.27, shade(PINE, 0.82 + jitter(k * 11) * 0.4));
function broadleaf(p, [x, y, z], r, k) { ball(p, [x, y + r * 0.7, z], r, shade(LEAF, 0.78 + jitter(k * 13) * 0.4), 5); }
// Prato quasi piano: una lastra alta y sull'ellisse rx × rz, col bordo che scende a zero.
function lawn(p, rx, rz, y, fine, color = meadow) {
  const n = fine ? 48 : 18, edge = round(rx, rz, n, 0.8);
  slope(p, { nx: n, nz: 3, color, at: (i, j) => {
    const [x, z] = edge[i % n], k = [1, 0.93, 0.5, 0][j];
    return [x * k, j ? y : 0, z * k];
  } });
}

export const ACQUE = {
  // Pont d'Aël: un muro lungo e sottile di pietra grigia che scavalca con un arco solo la gola del torrente; la cornice alla quota del
  // passaggio coperto, le file di aperture che gli danno luce, il parapetto. Attorno, i due versanti di bosco e di roccia.
  Q844246: work("pont-d-ael", {
    lunghezza_m: 60.46, larghezza_m: 2.26, archi: 1, luce_arco_m: 14.24, profondita_gola_m: 66, larghezza_gola_m: 12,
  }, (p, fine, m) => {
    const FLOOR = 0.4, DECK = FLOOR + m.profondita_gola_m, W = m.larghezza_m / 2, L = m.lunghezza_m / 2, HALF = m.luce_arco_m / 2, SPRING = DECK - 13.8, STONE = "#bdb6a4";
    const edge = m.larghezza_gola_m / 2, RZ = 35;
    const ground = (x, y, z) => {
      const bare = Math.max(smooth((50 - y) / 5) * smooth((26 - Math.abs(x)) / 8), 0.75 * smooth(Math.sin(x / 5 + z / 7 + y / 9) * 3 - 1.7));
      return mix(woodland(x * 1.6, y, z * 1.6), mix("#8b8578", "#b9b19f", 0.5 + 0.5 * Math.sin(x * 1.3 + z / 2.6 + y / 4)), bare);
    };
    const [east, west] = hills(p, { rz: RZ, wide: 15, n: fine ? 11 : 4, open: 0.34, rough: fine ? 2.4 : 0, color: ground,
      line: fine ? [[edge, 0], [6.3, 12], [6.6, 25], [7, 37], [7.6, 47.6], [15, 53.5], [23, 60], [L + 0.4, DECK - 0.1], [36, DECK + 0.3], [43, 58], [49, 34], [54, 0]]
        : [[edge, 0], [7.6, 47.6], [L + 0.4, DECK - 0.1], [37, DECK + 0.3], [49, 34], [54, 0]] });
    plate(p, [[-16, -33], [16, -33], [16, 33], [-16, 33]], 0, "#8a8474");
    p.quad([-14, FLOOR, -33], [14, FLOOR, -33], [14, FLOOR, 33], [-14, FLOOR, 33], "#4f7f9b");
    // il muro, con la ghiera di grandi conci
    arches(p, { from: -L, to: L, z: [-W, W], base: 46.5, openings: [[-HALF, HALF]], spring: SPRING, rise: semicircle(HALF), top: DECK, seg: fine ? 16 : 8, color: STONE, low: shade(STONE, 0.72) });
    const rings = fine ? 15 : 5;
    for (const s of [-1, 1]) {
      const z = s * (W + 0.05);
      for (let k = 0; k < rings; k++) {
        const [a, b] = [k, k + 1].map(v => Math.PI * v / rings);
        p.quad(...[[a, HALF], [b, HALF], [b, HALF + 1.5], [a, HALF + 1.5]].map(([t, r]) => [-r * Math.cos(t), SPRING + r * Math.sin(t), z]), fine ? (k % 2 ? "#a1886d" : "#cfc3aa") : "#bda88c");
      }
      const f = s > 0 ? line([-L, W], [L, W]) : line([L, -W], [-L, -W]);
      band(p, f, { y0: DECK - 5.5, y1: DECK - 4.9, out: 0.45, color: "#e0d8c4" });
      box(p, [-L, L], [DECK, DECK + 1], s > 0 ? [W - 0.38, W] : [-W, 0.38 - W], "#d2cab6", { top: "#e6dfcc" });
      // due file di aperture del passaggio coperto e i fori delle impalcature
      if (fine) for (const [y, n, half] of [[DECK - 4, 11, 0.36], [DECK - 1.9, 15, 0.26], [DECK - 6.6, 9, 0.2]]) for (let k = 0; k < n; k++) {
        const u = m.lunghezza_m * (k + 0.5 + 0.12 * (jitter(k + y) - 0.5)) / n;
        if (y > DECK - 6 || Math.abs(u - L) > 4) pane(p, f, u, half, y - half * 1.2, y + half * 1.2, WINDOW);
      }
    }
    p.quad([-L, DECK + 0.02, -W + 0.38], [L, DECK + 0.02, -W + 0.38], [L, DECK + 0.02, W - 0.38], [-L, DECK + 0.02, W - 0.38], "#cdbf9f");
    for (const s of [-1, 1]) p.quad([s * L, DECK + 0.15, -1], [s * L, DECK + 0.15, 1], [s * 36, DECK + 0.45, 4.5], [s * 36, DECK + 0.45, 2.2], "#cdbf9f");
    if (fine) for (const [k, grid] of [east, west].entries()) scatter(grid,
      { count: 85, v: [0.42, 0.93], seed: 40 + k * 300, ok: (x, y, z) => y > 8 && Math.abs(z) > (Math.abs(x) < 38 ? 5 : 1) }, (q, i) => (
      i % 3 && q[1] < 57 ? conifer(p, q, 6 + jitter(i) * 4, i) : broadleaf(p, q, q[1] < 57 ? 1.9 + jitter(i) : 1.6, i)));
  }),

  // Acquedotto Claudio: un tratto di arcate nella campagna, rotto a un capo; pile a grandi blocchi, sopra gli archi i due condotti uno
  // sull'altro, quello di sopra di mattoni. Dove il muro è spezzato i condotti si vedono in sezione; oltre la rottura una pila col
  // suo pezzo d'arco e un moncone.
  Q622930: work("acquedotto-claudio", {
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
  }, { turned: true }),

  // Acquedotto Carolino: i Ponti della Valle, nel tratto centrale; tre ordini di arcate alte e strette una sull'altra, coi contrafforti
  // larghi e sottili alternati e il condotto in cima. Sotto l'arco di mezzo, inquadrato di pietra chiara, passa la strada.
  Q841554: work("acquedotto-carolino", {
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
  }, { turned: true }),

  // Diga di Santa Chiara com'era in esercizio: diciassette contrafforti di pietra che scendono a valle allargandosi, le volte inclinate che
  // reggono il lago, gli archi sotto la strada e quelli a mezza altezza; la centrale fra gli speroni di mezzo.
  Q21793980: work("diga-di-santa-chiara", {
    altezza_m: 70, coronamento_m: 260, contrafforti: 17, interasse_m: 15, contrafforte_base_m: 10, contrafforte_cima_m: 2.5, serie_di_archi: 2,
  }, (p, fine, m) => {
    const G = 0.4, H = m.altezza_m, X = m.coronamento_m / 2, STONE = "#c7a583", CONCRETE = "#d6cdb8", LAKE = H - 5.5;
    const back = y => -3.4 - 0.62 * (H - y), front = y => 3.4 + 0.42 * (H - y), thick = y => lerp(m.contrafforte_cima_m, m.contrafforte_base_m, (H - y) / H);
    const foot = x => H * (Math.max(0, Math.abs(x) - 20) / (X - 20)) ** 2.8;                 // il fondo della valle sotto la diga
    const xs = fine ? [20, 60, 85, 100, 112, 122, X] : [20, 85, 112, X];
    const profile = [...xs.map(x => [x, foot(x)]), [138, 79], [150, 80], ...(fine ? [[159, 64], [167, 36]] : [[165, 42]]), [174, 0]];
    profile[xs.length - 1] = [fine ? X : X + 3, H - 0.6];                                   // il ciglio sta sotto la strada fino ai suoi capi
    const shore = t => [Math.cos(Math.PI * t) * X * (1 + 0.04 * Math.sin(Math.PI * t)), -48 - 32 * Math.sin(Math.PI * t) ** 0.8];
    const [land] = hills(p, { line: profile, rz: 112, wide: 30, z0: -48, n: fine ? 14 : 5, open: 0.42, rough: fine ? 3 : 0, lake: { y: LAKE, rim: xs.length - 1, rows: fine ? 26 : 10, shore },
      color: (x, y, z) => mix(woodland(x, y, z), "#a39a83", (z > 0 && Math.abs(x) < 132 ? 0.55 : 0.2) * smooth(Math.sin(x / 7 + z / 11 + y / 9) * 2)) });
    plate(p, [[-34, -50], [34, -50], [29, 104], [-29, 104]], G, "#7d9150");
    p.quad([-7, G + 0.3, 8], [7, G + 0.3, 8], [12, G + 0.3, 106], [-12, G + 0.3, 106], WATER);
    plate(p, [[X, -3], ...Array.from({ length: 19 }, (_, k) => shore((k + 0.5) / 19)), [-X, -3]], LAKE, "#47748f");
    p.within(moved(0, G, 0), () => {
      for (let k = 0; k < m.contrafforti; k++) {
        const x = (k - 8) * m.interasse_m, y0 = Math.max(0, foot(x) - 8), rows = fine ? (y0 > 30 ? 2 : 5) : 1;
        for (let j = 0; j < rows; j++) {
          const [a, b] = [j, j + 1].map(v => lerp(y0, H - 2, v / rows)), c = shade(STONE, fine ? 0.92 + jitter(k * 7 + j) * 0.14 : 1), low = shade(c, 0.72 + 0.28 * j / rows);
          p.quad(...[[-1, a], [1, a], [1, b], [-1, b]].map(([s, y]) => [x + s * thick(y) / 2, y, front(y)]), [low, low, c, c]);
          for (const s of [-1, 1]) p.quad(...[[0, a], [1, a], [1, b], [0, b]].map(([d, y]) => [x + s * thick(y) / 2, y, d ? front(y) : back(y)]),
            ["#4c4034", shade(low, 0.8), shade(c, 0.8), "#6d5d4b"]);
        }
      }
      // volte inclinate fra un contrafforte e l'altro: a valle in ombra, a monte affiorano dal lago
      for (let k = 0; k < m.contrafforti - 1; k++) {
        const x = (k - 7.5) * m.interasse_m, nx = fine ? 6 : 2, y0 = Math.max(0, foot(x) - 8);
        slope(p, { nx, nz: fine ? 3 : 1, color: (a, y) => (y > H - 14 ? "#aaa08d" : mix("#4b4137", "#8a7f6e", y / H)), at: (i, j) => {
          const u = -1 + 2 * i / nx, y = lerp(y0, H - 1.6, j / (fine ? 3 : 1));
          return [x + u * (m.interasse_m - 2.4) / 2, y, back(y) - 5.4 * Math.sqrt(1 - (u * 0.98) ** 2)];
        } });
        if (fine) p.quad(...[[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([s, d]) => [x + s * (m.interasse_m - 2.4) / 2, H - 1.5, d ? 0 : back(H) - 4]), "#b9af9b");
      }
      // la serie di archi sotto la strada e quella a mezza altezza, dove il vano è libero
      const mids = Array.from({ length: m.contrafforti - 1 }, (_, k) => (k - 7.5) * m.interasse_m), bay = m.interasse_m;
      const top = { from: -X, to: X, z: [2.4, 3.6], spring: H - 10.6, rise: 5.6, color: STONE };
      if (fine) arches(p, { ...top, base: H - 11, openings: mids.map(x => [x - 5.6, x + 5.6]), top: H - 2, seg: 8, low: shade(STONE, 0.9), ring: "#e3c9a4", collar: 1.2 });
      else mids.forEach(x => [-1, 1].forEach(s => p.quad([x + s * 5.6, H - 10.6, 3.6], [x + s * 7.5, H - 10.6, 3.6], [x + s * 7.5, H - 2, 3.6], [x, H - 5, 3.6], STONE)));
      if (!fine) p.quad([-X, H - 5, 3.6], [X, H - 5, 3.6], [X, H - 2, 3.6], [-X, H - 2, 3.6], STONE);
      for (const x of mids.filter(x => Math.abs(x) > 30 && foot(x) < 26)) p.within(([a, y, z]) => [a, y, z + front(y) - 2.2], () => {
        const w = bay / 2 - thick(35) / 2 + 0.2;
        if (fine) arches(p, { from: x - w, to: x + w, z: [-1.6, 1.6], base: 31, openings: [[x - w + 0.1, x + w - 0.1]], spring: 32, rise: 4.4, top: 40,
          seg: 6, color: CONCRETE, low: shade(CONCRETE, 0.85) });
        else for (const s of [-1, 1]) p.quad([x + s * w, 32, 1.6], [x, 36.4, 1.6], [x, 40, 1.6], [x + s * w, 40, 1.6], CONCRETE);
        p.quad([x - w, 40, -1.6], [x + w, 40, -1.6], [x + w, 40, 1.6], [x - w, 40, 1.6], "#ebe2cb");
      });
      // la centrale a gradoni nei quattro vani di mezzo
      for (const x of mids.filter(x => Math.abs(x) < 30)) for (const [y0, y1, z0, z1] of fine
        ? [[0, 13, 4, 26], [13, 26, 0, 20], [26, 38, -2, 14], [38, 47, -4, 9]] : [[0, 26, 0, 20], [26, 44, -4, 10]]) {
        const w = bay / 2 - thick(y0) / 2 + 0.3;
        box(p, [x - w, x + w], [y0, y1], [z0, z1], "#dccfb2", { low: "#b8a98a", top: "#b98c6d" });
        if (!fine) continue;
        const f = line([x - w, z1], [x + w, z1]);
        for (let i = 0; i < 3; i++) pane(p, f, 2 * w * (i + 0.5) / 3, w * 0.2, y0 + (y1 - y0) * 0.35, y1 - 2.4, WINDOW, 0.12);
        band(p, f, { y0: y1 - 1.3, y1, out: 0.7, color: "#eee3c8" });
      }
      // la strada col parapetto a pilastrini
      box(p, [-X, X], [H - 2, H], [-4.4, 4.4], "#dccfb0", { low: "#b9a988", top: "#b3aa99" });
      for (const s of [-1, 1]) {
        if (fine) for (let k = 0; k <= 26; k++) box(p, [-X + k * 10 - 0.8 * (k ? 1 : 0), -X + k * 10 + 0.8 * (k < 26 ? 1 : 0)], [H, H + 1.9], s > 0 ? [3.7, 4.5] : [-4.5, -3.7], "#e9dcbf");
        for (const y of fine ? [H + 0.6, H + 1.2] : [H + 1.9]) p.quad([-X, y - (fine ? 0.25 : 1.9), s * 4.1], [X, y - (fine ? 0.25 : 1.9), s * 4.1], [X, y, s * 4.1], [-X, y, s * 4.1], "#cabb98");
      }
      // le due luci di scarico verso la sponda di destra, con le paratoie
      if (fine) for (const k of [15, 16]) {
        const x = (k - 8 - 0.5) * m.interasse_m;
        box(p, [x - 3.5, x + 3.5], [H - 9.5, H - 2.6], [back(H) - 7.6, back(H) - 5.4], "#6b5a4c", { top: "#8b7a66" });
      }
    });
    if (fine) {
      scatter(land, { count: 190, v: [0.42, 0.93], seed: 9, ok: (x, y, z) => y > 14 && y < 78 && !(Math.abs(z) < 9 && Math.abs(x) < 140)
        && !(z < 0 && y < LAKE + 1) }, (q, i) => broadleaf(p, q, 3 + jitter(i) * 2.2, i));
      box(p, [139, 151], [74, 82], [-9, 3], "#ead9b4"); roof(p, [138, 152], [-10, 4], [81.8, 85], { hip: 6, color: "#b5674a" });
    }
  }),

  // Diga di Santa Giustina: la lastra ad arco che chiude una forra stretta dalle pareti a picco, coi camminamenti orizzontali uno sopra
  // l'altro; ai lati l'altopiano coi frutteti, dietro il lago pieno.
  Q126681064: work("diga-di-santa-giustina", {
    altezza_m: 102.5, coronamento_m: 124.2, corda_m: 95, passerelle: 8, lago_sotto_il_ciglio_m: 2.5,
  }, (p, fine, m) => {
    const G = 0.5, H = m.altezza_m, CONCRETE = "#f0eadb", LAKE = G + H - m.lago_sotto_il_ciglio_m;
    // mezzo angolo dell'arco del coronamento, dal rapporto fra la corda e lo sviluppo; il paramento a monte è un cilindro verticale
    let half = 1;
    for (let k = 0; k < 30; k++) half -= (Math.sin(half) / half - m.corda_m / m.coronamento_m) / ((half * Math.cos(half) - Math.sin(half)) / half ** 2);
    const R = m.coronamento_m / 2 / half, CROWN = -34, gorge = y => 10.5 + (m.corda_m / 2 - 10.5) * Math.max(0, y / H) ** 4.2;       // mezza larghezza della forra
    const face = (s, y, d) => { const a = s * Math.asin(Math.min(Math.sin(half), (gorge(y) + (y > H - 2 ? 0 : 6.5)) / R)); return [(R - d) * Math.sin(a), G + y, CROWN + R - (R - d) * Math.cos(a)]; };
    const thick = y => lerp(16.5, 3.5, (y / H) ** 0.8), cols = fine ? 20 : 6, rows = fine ? 16 : 3;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), [y0, y1] = [j, j + 1].map(v => v / rows * H);
      const c = y => shade(CONCRETE, (fine ? 0.94 + jitter(i * 3) * 0.08 : 1) * (0.66 + 0.36 * Math.min(1, y / H * 1.4)));
      p.quad(face(a, y0, thick(y0)), face(b, y0, thick(y0)), face(b, y1, thick(y1)), face(a, y1, thick(y1)), [c(y0), c(y0), c(y1), c(y1)]);
    }
    for (let i = 0; i < cols; i++) {
      const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols);
      p.quad(face(a, H, 0), face(b, H, 0), face(b, H, 4.6), face(a, H, 4.6), "#d8d0be");                                  // il ciglio, con la strada
      p.quad(face(a, H - 1, 4.6), face(b, H - 1, 4.6), face(b, H, 4.6), face(a, H, 4.6), "#8f887b");
      p.quad(face(a, H - 6, 0), face(b, H - 6, 0), face(b, H, 0), face(a, H, 0), "#b5ad9d");
      for (let k = 0; k < m.passerelle; k++) {
        const y = H - 6.5 - 10.7 * k, d = thick(y) + 1.7, tall = fine ? 1.5 : 2;
        p.quad(face(a, y, d), face(b, y, d), face(b, y + tall, d), face(a, y + tall, d), "#5f584d");
        if (fine) p.quad(face(a, y + tall, d), face(b, y + tall, d), face(b, y + tall, thick(y) - 0.5), face(a, y + tall, thick(y) - 0.5), "#a59d8e");
      }
    }
    // la forra e l'altopiano
    const near = fine ? [0, 0.17, 0.34, 0.5, 0.64, 0.78, 0.9, 1] : [0, 0.5, 0.85, 1], wall = near.map(v => [gorge(v * H), v * H]);
    const line = [...wall, [57, 106], [80, 108], ...(fine ? [[97, 103], [106, 80], [113, 49], [119, 19]] : [[99, 101], [112, 52]]), [123, 0]];
    const shore = t => { const a = Math.PI * t; return [Math.cos(a) * (m.corda_m / 2 + 1 + 30 * Math.sin(a) ** 0.7), -38 - 58 * Math.sin(a) ** 0.9]; };
    const rock = (x, y, z) => mix("#968d7d", "#c9c0ad", 0.5 + 0.3 * Math.sin(y / 4.5 + x / 9) + 0.2 * Math.sin(z / 5 + y / 13));
    const [land] = hills(p, { line, rz: 116, wide: 36, z0: -38, n: fine ? 14 : 5, open: 0.5, rough: fine ? 5 : 0, swell: 0.025, lake: { y: LAKE, rim: near.length - 1, rows: fine ? 24 : 8, shore },
      color: (x, y, z) => mix(rock(x, y, z), y > 100 ? meadow(x, y, z) : woodland(x, y, z),
        Math.max(smooth((y - 97) / 5), smooth((Math.abs(x) - 62) / 14), smooth((-z - 60) / 10), 0.75 * smooth(Math.sin(x / 8 + z / 9 + y / 17) * 3 - 1.2))) });
    plate(p, [[-15, -36], [15, -36], [37, 109], [-37, 109]], 0.2, "#8d9168");
    p.quad([-6, G, -20], [6, G, -20], [8, G, 110], [-8, G, 110], WATER);
    // il lago: dal paramento a monte alla sponda
    const n = fine ? 10 : 4, bank = [...Array.from({ length: 2 * n + 1 }, (_, k) => { const [x, , z] = face(-1 + k / n, H, 0); return [x, z]; }),
      ...Array.from({ length: 15 }, (_, k) => shore(k / 14))];
    plate(p, bank, LAKE, "#417391");
    if (fine) {
      // filari di meli sull'altopiano, boschi sui fianchi
      for (const s of [-1, 1]) for (let r = 0; r < 5; r++) for (let k = 0; k < 9; k++) {
        const x = s * (59 + r * 5.6), z = -34 + k * 8.5;
        if (z < 34 - r * 2) broadleaf(p, [x, 105.8 + r * 0.45, z], 2.1, k + r * 9);
      }
      scatter(land, { count: 230, v: [0.52, 0.95], seed: 3, ok: (x, y, z) => y > 12 && Math.hypot(x, z) > 90 && y < 99 || z < -88 && y > LAKE },
        (q, i) => conifer(p, q, Math.min(112.6 - q[1], 11 + jitter(i) * 6), i));
      scatter(land, { count: 90, v: [0.1, 0.5], seed: 71, ok: (x, y, z) => y > 20 && z > 8 }, (q, i) => broadleaf(p, q, 2.6 + jitter(i) * 2, i));
      box(p, [60, 70], [105, 109.4], [-51, -43], "#ead9b4"); roof(p, [59, 71], [-52, -42], [109, 112.2], { color: TILE });
    }
  }, { turned: true }),

  // Diga del Vajont: lastra ad arco sottile e altissima nella gola, con le passerelle orizzontali e il coronamento; alle
  // spalle, al posto del lago, la frana del monte Toc coperta dal bosco. A sud del modello sta la valle.
  Q22335: work("diga-del-vajont", {
    altezza_m: 261.6, coronamento_m: 190, corda_m: 160, spessore_base_m: 22.11, spessore_cima_m: 3.4,
  }, (p, fine, m) => {
    const CONCRETE = "#f2ecde", ROCK = "#a9a294", PINE = "#557347", MEADOW = "#6b8a50", H = m.altezza_m, EDGE = 141;
    // mezzo angolo dell'arco del coronamento, dal rapporto fra la corda e lo sviluppo
    let half = 1;
    for (let k = 0; k < 20; k++) half -= (Math.sin(half) / half - m.corda_m / m.coronamento_m) / ((half * Math.cos(half) - Math.sin(half)) / half ** 2);
    const RADIUS = m.coronamento_m / 2 / half, gorge = y => 12 + (m.corda_m / 2 - 12) * Math.max(0, y / H) ** 1.12;   // mezza larghezza della gola
    // punto della diga: s da −1 a 1 da una sponda all'altra, alla quota y, d metri verso valle dal paramento a monte
    const face = (s, y, d) => {
      const v = y / H, R = 46 + (RADIUS - 46) * v, a = s * Math.asin(Math.min(1, gorge(y) / R)), crown = -46 - 9 * Math.sin(Math.PI * v * 0.8);
      return [(R - d) * Math.sin(a), y, crown + R - (R - d) * Math.cos(a)];
    };
    const thick = y => m.spessore_base_m + (m.spessore_cima_m - m.spessore_base_m) * (y / H) ** 0.8;
    const cols = fine ? 18 : 6, rows = fine ? 14 : 4;
    for (const back of [false, true]) for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), [y0, y1] = [j, j + 1].map(v => v / rows * H), d = back ? () => 0 : thick;
      const stain = fine ? 0.93 + jitter(i * 3 + (back ? 90 : 0)) * 0.1 : 1, c = y => shade(CONCRETE, stain * (0.62 + 0.4 * Math.min(1, y / H * 1.5)) * (back ? 0.75 : 1));
      p.quad(face(a, y0, d(y0)), face(b, y0, d(y0)), face(b, y1, d(y1)), face(a, y1, d(y1)), [c(y0), c(y0), c(y1), c(y1)]);
    }
    // passerelle sul paramento, coronamento con le mensole
    const rail = (y, tall, out, color, top) => {
      for (let i = 0; i < cols; i++) {
        const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), d = thick(y) + out;
        p.quad(face(a, y, d), face(b, y, d), face(b, y + tall, d), face(a, y + tall, d), color);
        p.quad(face(a, y + tall, d), face(b, y + tall, d), face(b, y + tall, thick(y) - 0.5), face(a, y + tall, thick(y) - 0.5), top);
      }
    };
    for (const y of fine ? [38, 74, 110, 146, 182, 218] : [74, 146, 218]) rail(y, fine ? 2 : 3, 1.6, "#6f675b", "#a79f90");
    for (let i = 0; i < cols; i++) {
      const [a, b] = [i, i + 1].map(v => -1 + 2 * v / cols), y = H + 2.4;
      const q = [face(a, H, m.spessore_cima_m + 2.6), face(b, H, m.spessore_cima_m + 2.6), face(b, H, -2.2), face(a, H, -2.2)], up = q.map(([x, , z]) => [x, y, z]);
      p.quad(q[0], q[1], up[1], up[0], "#a59d8f"); p.quad(q[2], q[3], up[3], up[2], "#8f887b"); p.quad(...up, "#cfc8ba");
      if (fine) for (const s of [a, (a + b) / 2]) {
        const [d0, d1] = [m.spessore_cima_m + 0.2, m.spessore_cima_m + 2.5], e = 0.012;
        p.quad(face(s - e, H - 7, d0), face(s + e, H - 7, d0), face(s + e, H, d1), face(s - e, H, d1), "#8f887b");
      }
    }
    // la gola: due pareti di roccia che si aprono verso valle; dietro ognuna il monte, che dal bordo sale largo e dolce
    const stone = seed => (y, k) => {
      const v = jitter(k * 1.7 + seed);
      return shade(v < 0.2 ? "#948c7f" : v > 0.8 ? "#bdb5a3" : ROCK, (0.6 + 0.42 * Math.min(1, y / 190)) * (0.9 + v * 0.18));
    };
    const heights = fine ? [0, 26, 58, 92, 128, 162, 196, 228, 254] : [0, 80, 170, 254], along = fine ? 9 : 4, split = fine ? 3 : 2;
    const between = (a, b, t) => a.map((v, q) => v + (b[q] - v) * t);
    const spread = h => 0.8 * h ** 0.75 + 0.2 * (1 - Math.sqrt(1 - h));     // quota di un versante (0 piede, 1 cima) -> strada fatta in piano: piede largo, cima tonda
    const middle = (list, t) => { const k = Math.min(list.length - 2, Math.floor(t)); return between(list[k], list[k + 1], t - k); };
    for (const s of [-1, 1]) {
      const wall = crag(p, { rough: fine ? 4 : 0, color: stone(s > 0 ? 11 : 47), seed: s > 0 ? 300 : 900, rows: heights.map((y, j) => {
        const v = y / 254, back = spread(v), shrink = 1 - 0.5 * back;       // rientra salendo come il monte che la copre
        return { y: j < heights.length - 1 ? y : k => (k === along - 1 ? 240 : 258) + 12 * jitter(k * 5 + (s > 0 ? 3 : 41)), pts: Array.from({ length: along }, (_, i) => {
          const z = 112 - i / (along - 1) * 222, open = Math.max(0, z + 20) ** 2 / 132 * (0.34 + 0.22 * v);       // da valle a monte
          return [s * Math.min(gorge(y) + open - 1.5, Math.max(gorge(y) + 6, (fine ? 118 : 113) - 68 * back)), z * (z > 0 ? shrink : 1 - 0.36 * back)];
        }) };
      }) });
      // il ciglio: un gradino d'erba in cima alla parete, che copre gli attacchi del coronamento; il monte scende dal suo bordo
      const top = wall.at(-1), brink = top.map(([x, y, z]) => [x + s * 12, y - 3, z]);
      p.sheet([top, brink], woodland);
      const nx = (along - 1) * split, nz = (heights.length - 1) * (fine ? 2 : 1), ends = [0, along - 1].map(k => [...wall.slice(0, -1), brink].map(row => row[k]));
      p.tri(ends[0].at(-2), top[0], brink[0], stone(5)(230, 0));
      p.tri(ends[1].at(-2), top.at(-1), brink.at(-1), woodland(...brink.at(-1)));
      const turn = ends.map(([[x, , z]]) => Math.atan2(Math.abs(x), z)), reach = ends.map(([[x, , z]]) => Math.hypot(x, z));
      // il punto del monte: i da valle a monte girando dietro la parete, j dal piede al ciglio della gola
      const hill = (i, j) => {
        const u = i / nx, up = j / nz * (heights.length - 1), edge = middle(ends[u < 0.5 ? 0 : 1], up), rim = middle(brink, u * (along - 1));
        const share = Math.min(1, middle(heights.map(y => [y]), up)[0] / 254);
        const side = smooth(Math.min(1, Math.min(u, 1 - u) * 8)), a = turn[0] + (turn[1] - turn[0]) * u;
        const r = (reach[u < 0.5 ? 0 : 1] * (1 - side) + EDGE * side) * (1 + 0.05 * Math.sin(a * 13 + s) * Math.sin(Math.PI * share));
        const [x, , z] = between([s * r * Math.sin(a), 0, r * Math.cos(a)], rim, spread(share));
        return between(edge, [x, rim[1] * share, z], j === nz ? 1 : side);
      };
      slope(p, { nx, nz, at: hill, color: woodland });
      if (fine) for (let k = 0; k < 26; k++) {
        const [x, y, z] = hill(4 + Math.floor(jitter(k * 3 + s) * (nx - 7)), nz - 1 - Math.floor(jitter(k * 7 + s * 5) * 3));
        tree(p, [x, y - 2, z], 15 + jitter(k) * 7, 5, shade(PINE, 0.85 + jitter(k * 11) * 0.35));
      }
    }
    // la frana dietro la diga: dal paramento a monte sale fin sopra il coronamento, poi scende dolce coi versanti ai lati
    const nx = fine ? 20 : 4, up = fine ? 4 : 1, down = fine ? 14 : 3;
    slope(p, { nx, nz: up + down, at: (i, j) => {
      const u = -1 + 2 * i / nx, v = Math.min(1, j / up), high = 1 - Math.max(0, j - up) / down;
      const near = -58 - 26 * (1 - u * u), top = 0.64 + 0.08 * u * u;
      const away = 1 - spread(high), back = EDGE * (top + (0.995 - top) * away) * (1 + 0.04 * Math.sin(u * 11 + 1) * Math.sin(Math.PI * high));
      const x = u * (96 - 16 * v + 16 * away), far = -Math.sqrt(back ** 2 - x ** 2);
      return [x, (208 + 50 * v ** 0.8) * high, near + (far - near) * v];
    }, color: woodland });
    if (fine) for (let k = 0; k < 26; k++) {
      const at = [(jitter(k * 3) - 0.5) * 130, 224 + jitter(k * 5) * 20, -88 - jitter(k * 5) * 12];
      tree(p, at, 15 + jitter(k * 7) * 7, 5, shade(PINE, 0.85 + jitter(k * 13) * 0.35));
    }
    // il fondo della gola col torrente
    plate(p, [[-13, -40], [13, -40], [56, 116.5], [-56, 116.5]], 1, shade(MEADOW, 0.75));
    plate(p, [[-5, -40], [5, -40], [9, 117], [-9, 117]], 1.8, WATER);
  }, { turned: true, foot: p => {
    // il monte sotto la gola: un pendio di bosco che si allarga verso il fondovalle, col torrente che ne scende
    const n = 48, TALL = 118, LEVELS = [1.3, 1.15, 1, 0.8, 0.6, 0.4, 0.25, 0.12, 0], out = d => 62 * d;
    const at = (k, d) => {
      const a = (k / n - 0.5) * TAU, t = Math.max(0, Math.min(1, (Math.abs(a) - 0.15) / 0.5)), r = 116 / Math.max(0.8, Math.cos(a)) * (1 - t) + 139 * t + out(d);
      return [r * Math.sin(a), -d * TALL, r * Math.cos(a)];
    };
    p.within(([x, y, z]) => [x, y / TALL, z], () => {
      slope(p, { nx: n, nz: LEVELS.length - 1, at: (i, j) => at(i, LEVELS[j]), color: woodland });
      plate(p, Array.from({ length: n }, (_, k) => { const [x, , z] = at(k, 0); return [x, z]; }), 0, "#64824f");
      LEVELS.slice(1).forEach((d, j) => {
        const [low, high] = [LEVELS[j], d].map(d => [-d * TALL, 116 + out(d) + 0.8]);
        p.quad([-9, high[0], high[1]], [9, high[0], high[1]], [9, low[0], low[1]], [-9, low[0], low[1]], "#7197b5");
      });
    });
  } }),

  // Porto di Civitavecchia, com'era quello di Traiano: il bacino tondo fra un molo ad arco e uno diritto su arcate, l'isola artificiale davanti
  // alla bocca, quattro torri tonde sulle punte, la darsena scavata nella riva. Le altezze sono circa tre volte il vero rispetto alla pianta.
  Q3909229: work("porto-di-civitavecchia", {
    bacino_diametro_m: 500, moli: 2, molo_levante_m: 350, molo_ponente_m: 250, torri: 4, isola: 1, antemurale_m: 350,
  }, (p, fine, m) => {
    const R = m.bacino_diametro_m / 2, MID = R + 15, SEA = 3, QUAY = 12, RX = 484, RZ = 482, [CX, CZ] = [60, -25], SHORE = 1.6, STONE = "#e0cfa8", n = fine ? 40 : 12;
    // punto attorno al centro del bacino: angolo da sud verso est e distanza, oppure scarto [x, z]
    const on = (a, r) => [CX + r * Math.sin(a), CZ + r * Math.cos(a)], off = ([x, z]) => [CX + x, CZ + z];
    const fields = (x, y, z) => mix(meadow(x / 5, y, z / 5), "#c9b888", 0.75 * smooth((330 - Math.hypot(x - CX, z - CZ)) / 60));
    sea(p, RX * 0.985, RZ * 0.985, SEA, fine);
    // la terra: la riva tonda del bacino e, a nord-ovest, la darsena a trapezio col suo canale
    const outer = coast(p, { rx: RX, rz: RZ, k: 0.93, a0: SHORE, a1: TAU - SHORE, n: fine ? 36 : 9, y: QUAY, color: fields });
    const GATE = 3.7, HALF = 0.048, [D, C, B, A] = [[-150, -330], [-280, -335], [-440, -160], [-272, -75]].map(off);
    const side = t => [lerp(D[0], A[0], t), lerp(D[1], A[1], t)], dock = [side(0.157), D, C, B, A, side(0.243)];
    const basin = Array.from({ length: n + 1 }, (_, k) => lerp(SHORE, TAU - SHORE, k / n)), around = [...basin.filter(a => a < GATE - HALF - 0.02), GATE - HALF].map(a => on(a, R));
    const inner = [...around, ...dock, ...[GATE + HALF, ...basin.filter(a => a > GATE + HALF + 0.02)].map(a => on(a, R))];
    prism(p, [...inner, ...[...outer].reverse()], 0, QUAY, { color: "#d6c49b", low: "#8f8062", top: "#a7ad6c" });
    // banchine chiare lungo il bacino e la darsena
    const kerb = (a0, a1, k) => { for (let j = 0; j < k; j++) { const [a, b] = [j, j + 1].map(v => lerp(a0, a1, v / k)),
      q = [on(a, R), on(b, R), on(b, R + 26), on(a, R + 26)]; p.quad(...q.map(([x, z]) => [x, QUAY + 0.6, z]), "#e6d8b4"); } };
    kerb(SHORE, GATE - HALF, fine ? 24 : 9); kerb(GATE + HALF, TAU - SHORE, fine ? 10 : 3);
    for (const [q, t] of [[C, D], [B, C], [A, B]]) { const f = line(q, t); p.quad(f(0, QUAY + 0.5, 0), f(f.span, QUAY + 0.5, 0), f(f.span, QUAY + 0.5, 15), f(0, QUAY + 0.5, 15), "#e6d8b4"); }
    // diga lungo la linea spezzata path: larga da d0 a d1 metri a sinistra di chi la percorre, alta y1
    const dike = (path, d0, d1, y1, color) => {
      const edge = path.map((q, k) => {
        const [a, b] = [path[Math.max(0, k - 1)], path[Math.min(path.length - 1, k + 1)]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [d0, d1].map(d => [q[0] + (b[1] - a[1]) / L * d, q[1] - (b[0] - a[0]) / L * d]);
      });
      const wall = (q, t, c) => p.quad([q[0], 0, q[1]], [t[0], 0, t[1]], [t[0], y1, t[1]], [q[0], y1, q[1]], [shade(c, 0.6), shade(c, 0.6), c, c]);
      edge.slice(1).forEach((b, k) => {
        const a = edge[k];
        for (const i of [0, 1]) wall(a[i], b[i], color);
        p.quad(...[a[0], b[0], b[1], a[1]].map(([x, z]) => [x, y1, z]), shade(color, 1.08));
      });
      for (const e of [edge[0], edge.at(-1)]) wall(...e, shade(color, 0.85));
    };
    // torre tonda sul suo basamento
    const tower = ([x, z]) => {
      const t = { x, z, n: fine ? 14 : 5 };
      drum(p, { ...t, r0: 34, r1: 32, y0: 0, y1: QUAY + 4, color: STONE, low: shade(STONE, 0.6) });
      drum(p, { ...t, r0: 23, r1: 20.5, y0: QUAY + 4, y1: 72, color: "#ead9b0", low: "#bda67c", top: "#cdb98e" });
      if (fine) drum(p, { ...t, r0: 24, y0: 72, y1: 79, color: "#f3e6c4", low: "#d9c69c", top: "#cdb98e" });
      drum(p, { ...t, r0: 13, r1: 12, y0: 72, y1: 98, color: "#ead9b0", low: "#c4ae84", top: null });
      drum(p, { ...t, r0: 15.5, r1: 0, y0: 98, y1: 109, color: "#c07a5e", low: TILE });
      if (fine) for (const y of [36, 54]) for (let j = 0; j < 6; j++) {
        const a = (j + 0.5) / 6 * TAU, w = 1.9, out = 22.7 - (y - 16) * 0.035, at = (d, h) => [x + out * Math.sin(a) + d * Math.cos(a), h, z + out * Math.cos(a) - d * Math.sin(a)];
        p.quad(at(-w, y - 4), at(w, y - 4), at(w, y + 4), at(-w, y + 4), WINDOW);
      }
    };
    // il molo di levante, detto del Bicchiere: un arco di cerchio pieno, col muro verso il largo
    const steps = (k, f) => Array.from({ length: k + 1 }, (_, j) => f(j / k));
    const east = steps(fine ? 16 : 5, t => on(SHORE - m.molo_levante_m / MID * t, MID));
    dike(east, -15, 15, QUAY, STONE); dike(east, -15, -6, QUAY + 13, "#d4bf94");
    // il molo di ponente, detto del Lazzaretto: diritto e più corto, su arcate aperte all'acqua
    const root = off([-MID, 0]), lean = 0.1, west = [root, [root[0] + m.molo_ponente_m * Math.sin(lean), root[1] + m.molo_ponente_m * Math.cos(lean)]];
    dike(west, -15, 15, QUAY, STONE); dike(west, 6, 15, QUAY + 13, "#d4bf94");
    for (const [f, s] of [[line(...west), 15], [line(west[1], west[0]), 15]]) arcade(p, f,
      { u0: 6, u1: f.span - 34, n: fine ? 11 : 4, y0: 0, y1: QUAY, w: s + 0.3, open: 0.62, sill: SEA, spring: 6, rise: 4, seg: fine ? 4 : 1, color: STONE,
      low: shade(STONE, 0.7), dark: "#2f3f46" });
    // l'isola artificiale: una scogliera ad arco, il muro sul lato del largo, una torre a ogni capo
    const BEND = 0.9, r = m.antemurale_m / BEND, back = 435 - r, isle = steps(fine ? 14 : 3, t => off([-110 + r * Math.sin(BEND * (t - 0.5)), back + 25 + r * Math.cos(BEND * (t - 0.5))]));
    dike(isle, -20, 18, QUAY - 1, "#b9ab8e"); dike(isle, -14, -2, QUAY + 11, STONE);
    for (const q of [east.at(-1), west[1], isle[0], isle.at(-1)]) tower(q);
    if (fine) for (let j = 0; j < 40; j++) {
      const a = BEND * (lerp(0.06, 0.94, jitter(j * 3)) - 0.5), d = r + 21 + jitter(j * 5) * 6, [x, z] = off([-110 + d * Math.sin(a), back + 25 + d * Math.cos(a)]), s = 4 + jitter(j * 7) * 5;
      p.within(moved(x, 0, z, j), () => box(p, [-s, s], [0, s * 1.3], [-s * 0.8, s * 0.8], shade("#a39a86", 0.85 + jitter(j) * 0.3)));
    }
    // magazzini attorno al bacino
    for (const a of [2, 2.46, 2.92, 3.38]) {
      const [x, z] = on(a, R + 40), c = Math.cos(a), q = Math.sin(a), L = 52;
      horreum(p, line([x - L * c, z + L * q], [x + L * c, z - L * q]), { u0: 2 * L, u1: 0, deep: -40, tall: 24, y: QUAY, n: 8, fine });
    }
    const near = [[-60, 90, 0.5, 74], [96, -40, 2.4, 66]], ships = fine
      ? [...near, [-90, -90, -0.4, 58], [-265, -200, 1.1, 62], [-85, 300, 1.75, 66], [170, 335, 2.6, 66], [-375, 170, 0.6, 62]] : near;
    for (const [x, z, a, L] of ships) { const [u, v] = off([x, z]); ship(p, [u, SEA, v], L, a, fine, 1.15); }
    for (let j = 0; j < (fine ? 60 : 0); j++) {
      const a = lerp(1.95, 3.6, jitter(j * 3 + 2)), [x, z] = on(a, 325 + jitter(j * 5 + 2) * 90);
      if (Math.hypot(x / RX, z / RZ) > 0.9) continue;
      if (j % 3) broadleaf(p, [x, QUAY - 1, z], 7 + jitter(j) * 4, j); else pine(p, [x, QUAY, z], 32 + jitter(j) * 8, 13, true);
    }
  }, { turned: true }),

  // Porto di Traiano: il bacino a esagono regolare chiuso fra le banchine e i magazzini, aperto da un canale verso il porto di Claudio; a
  // sud la Fossa Traiana. Le altezze sono circa tre volte il vero rispetto alla pianta.
  Q2037271: work("porto-di-traiano", {
    lati: 6, lato_m: 357.77, diametro_m: 715.54, palazzi: 1, templi: 1,
  }, (p, fine, m) => {
    const C = m.lato_m, SEA = 3, QUAY = 12, RX = 516, RZ = 492, PALE = "#e6d8b4", apothem = C * Math.sqrt(3) / 2;
    const corner = a => [C * Math.sin(a * TAU / 360), C * Math.cos(a * TAU / 360)], WEST = corner(270), SOUTH = corner(330);
    const along = t => [lerp(WEST[0], SOUTH[0], t), lerp(WEST[1], SOUTH[1], t)], [A, B] = [along(0.07), along(0.45)], rad = v => v * TAU / 360;
    sea(p, RX * 0.985, RZ * 0.985, SEA, fine);
    const outer = coast(p, { rx: RX, rz: RZ, k: 0.94, a0: rad(-62), a1: rad(280), n: fine ? 48 : 15, y: QUAY, color: (x, y, z) => meadow(x / 5, y, z / 5) });
    prism(p, [B, ...[330, 30, 90, 150, 210, 270].map(corner), A, ...[...outer].reverse()], 0, QUAY, { color: "#d9c79d", low: "#8f8062", top: "#a9b070" });
    // la banchina lastricata e gli edifici: due magazzini per lato; a nord-est il recinto del tempio in mezzo, a nord-ovest il palazzo e i navalia
    for (let k = 0; k < 5; k++) {
      const f = line(corner(k * 60 + 30), corner(k * 60 - 30)), off = 58;                 // da est a ovest, guardato dall'acqua
      p.quad(f(0, QUAY + 0.6, 0), f(C, QUAY + 0.6, 0), f(C + off, QUAY + 0.6, -off * 1.732), f(-off, QUAY + 0.6, -off * 1.732), PALE);
      const gap = k === 2 ? 38 : 9;
      if (k < 4) for (const [u0, u1] of [[8, C / 2 - gap], [C / 2 + gap, C - 8]]) horreum(p, f, { u0, u1, w: -34, deep: 54, tall: 27, y: QUAY, n: k === 2 ? 7 : 9, fine });
      // assi del lato: x lungo la banchina, z dall'acqua verso terra
      if (k === 2) p.within(([x, y, z]) => f(C / 2 + x, y, -z), () => shrine(p, QUAY, fine));
      if (k === 4) p.within(([x, y, z]) => f(x, y, -34 - z), () => { palace(p, [8, 138], [0, 92], QUAY, fine); navalia(p, [152, C - 8], [0, 62], QUAY, fine); });
      if (fine) for (let j = 0; j < 12; j++) { const [x, , z] = f(C * (j + 0.5) / 12, 0, -5); drum(p, { x, z, n: 5, r0: 2.6, r1: 2, y0: QUAY, y1: QUAY + 7, color: "#f3e6c4" }); }
    }
    // il quinto lato, oltre il canale
    const g = line(SOUTH, B);
    p.quad(g(0, QUAY + 0.6, 0), g(g.span, QUAY + 0.6, 0), g(g.span, QUAY + 0.6, -84), g(0, QUAY + 0.6, -84), PALE);
    horreum(p, g, { u0: 10, u1: g.span - 14, w: -34, deep: 44, tall: 27, y: QUAY, n: 8, fine });
    // la Fossa Traiana
    const n = fine ? 22 : 6, bed = x => 440 - (x / 90) ** 2 * 1.6;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k, k + 1].map(v => lerp(-262, 262, v / n)), strip = (d0, d1, y, c) => p.quad([a, y, bed(a) + d0], [b, y, bed(b) + d0], [b, y, bed(b) + d1], [a, y, bed(a) + d1], c);
      strip(-20, 16, QUAY + 0.4, PALE); strip(-14, 11, QUAY + 0.8, WATER);
    }
    for (const [x, z, a, L] of fine ? [[40, 60, 0.5, 84], [-120, -60, 2.5, 78], [130, -130, -0.3, 70], [-30, -205, 0.1, 72], [200, 90, 1.1, 66],
      [-70, 215, 3.0, 70], [-385, 120, 2.65, 74], [95, 262, 0, 56], [-150, 120, 0.9, 62], [255, -60, 1.5, 58]]
      : [[40, 60, 0.5, 84], [-120, -60, 2.5, 78], [130, -130, -0.3, 70], [-385, 120, 2.65, 74]]) ship(p, [x, SEA, z], L, a, fine, 1.15);
    for (let j = 0; j < (fine ? 90 : 0); j++) {
      const a = rad(lerp(-50, 268, jitter(j * 3 + 7))), r = 0.93 - jitter(j * 5 + 7) * 0.05, [x, z] = [RX * r * Math.sin(a), RZ * r * Math.cos(a)];
      if (z > 385 && Math.abs(x) < 290 || Math.max(...[0, 60, 120, 180, 240, 300].map(d => x * Math.sin(rad(d)) + z * Math.cos(rad(d)))) < apothem + 98 || Math.abs(x + z) < 62 && x > 0) continue;
      if (j % 3) broadleaf(p, [x, QUAY - 1, z], 8 + jitter(j) * 4, j); else pine(p, [x, QUAY, z], 34 + jitter(j) * 8, 14, true);
    }
  }),
};
