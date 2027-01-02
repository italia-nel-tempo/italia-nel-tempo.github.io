// Pezzi dell'antichità: tempio, arco di trionfo, cavea di teatro o anfiteatro, torre nuragica. Ogni pezzo ha la base a quota
// 0, il centro in x = z = 0, il fronte verso +z e misure in metri: w larghezza (x), h altezza, d profondità (z). fine = false
// dà la forma semplice con lo stesso ingombro.
import { TAU, bow, box, column, disc, drum, frame, jitter, line, moved, pane, plate, shade, wall } from "./parts.js";
import { DOOR, arched, mass, rake } from "./parts-chiese.js";

const MARBLE = "#e8dfcc", TUFF = "#cdb28a", BASALT = "#9d8f7e";

// --- Tempio ---------------------------------------------------------------------------------------------------------
// Tempio w × d (gradini compresi), alto h al vertice del frontone: nx × nz colonne di ordine "dorico", "ionico" o "corinzio",
// cella e tetto; ruin = senza tetto, con le colonne dei fianchi mozze e la trabeazione solo sul fronte (alta h).
export function temple(p, { w, d, h, order = "dorico", nx = 6, nz = Math.round((nx - 1) * d / w) + 1, ruin = false, color = MARBLE, trim = "#f3ecdc",
  tile = "#b5735a", fine = true }) {
  const step = h * 0.028, tread = Math.min(w * 0.025, step * 1.4), S = 3 * step, beam = h * 0.13;
  for (let k = fine ? 0 : 2; k < 3; k++) {
    const e = fine ? k * tread : 0, top = fine ? (k + 1) * step : S;
    box(p, [-w / 2 + e, w / 2 - e], [fine ? k * step : 0, top], [-d / 2 + e, d / 2 - e], shade(color, 0.84 + 0.04 * k), { top: shade(color, 0.93) });
  }
  const gap = (w - 6 * tread) / nx, r = gap * (order === "dorico" ? 0.23 : 0.18), X = w / 2 - 2 * tread - r * 1.4, Z = d / 2 - 2 * tread - r * 1.4;
  const T = ruin ? h - beam : S + h * 0.55, y3 = T + beam;
  const spots = [];
  for (let i = 0; i < nx; i++) for (const s of [1, -1]) spots.push([-X + 2 * X * i / (nx - 1), s * Z, s > 0]);
  for (let i = 1; i + 1 < nz; i++) for (const s of [-1, 1]) spots.push([s * X, -Z + 2 * Z * i / (nz - 1), false]);
  const flutes = spots.length > 24 ? 6 : 10, tall = T - S;
  if (fine) spots.forEach(([x, z, front], k) => {
    const c = shade(color, 0.94 + jitter(k * 7 + nx) * 0.1);
    if (ruin && !front) {
      const cut = jitter(k * 13 + 5);
      if (cut > 0.12) column(p, x, z, { y0: S, y1: S + tall * (0.18 + cut * 0.62), r0: r, r1: r * 0.9, n: flutes, color: c });
      return;
    }
    const base = order === "dorico" || spots.length > 24 ? 0 : h * 0.018;
    if (base) box(p, [x - r * 1.3, x + r * 1.3], [S, S + base], [z - r * 1.3, z + r * 1.3], c);
    const y0 = S + base, ab = T - h * 0.015;
    if (order === "dorico") column(p, x, z, { y0, y1: T, r0: r, r1: r * 0.8, n: flutes, flute: 0.76, cap: [r * 1.2, h * 0.025, h * 0.018], color: c });
    else {
      const capital = order === "ionico" ? h * 0.022 : h * 0.06;
      column(p, x, z, { y0, y1: ab - capital, r0: r, r1: r * 0.84, n: Math.min(flutes, 8), flute: 0.8, color: c });
      if (order === "corinzio") drum(p, { x, z, n: 6, r0: r * 0.82, r1: r * 1.4, y0: ab - capital, y1: ab, color: shade(c, 1.04), low: shade(c, 0.62), top: null });
      else {
        // le due volute, sulla faccia che guarda fuori
        const along = Math.abs(Math.abs(z) - Z) < 1e-6, s = Math.sign(along ? z : x);
        const f = along ? line([x - s * r, z + s * r], [x + s * r, z + s * r]) : line([x + s * r, z + s * r], [x + s * r, z - s * r]);
        for (const u of [0, 2 * r]) disc(p, f, u, ab - capital * 0.6, r * 0.45, shade(c, 0.86), 0.02, 6);
        p.quad(f(0, ab - capital * 0.6), f(2 * r, ab - capital * 0.6), f(2 * r, ab), f(0, ab), c);
      }
      box(p, [x - r * 1.3, x + r * 1.3], [ab, T], [z - r * 1.3, z + r * 1.3], shade(c, 1.04));
    }
  });
  else {
    const m = Math.min(nx, 4);
    for (let i = 0; i < m; i++) for (const s of ruin ? [1] : [1, -1]) column(p, -X + 2 * X * i / (m - 1), s * Z, { y0: S, y1: T, r0: r * 1.2, n: 4, color });
    if (ruin) for (let i = 1; i <= 3; i++) for (const s of [-1, 1]) column(p, s * X, Z - 2 * Z * i / 3, { y0: S, y1: S + tall * (0.3 + 0.15 * i), r0: r * 1.2, n: 4, color });
  }
  const [ex, ez] = [X + r, Z + r], lip = r * 0.35;
  if (ruin) {
    box(p, [-ex - lip, ex + lip], [T, y3], [ez - r * 2, ez + lip], color, { low: shade(color, 0.85) });
    if (fine) {
      box(p, [-ex - lip * 1.5, ex + lip * 1.5], [y3 - beam * 0.25, y3 - 0.02], [ez - r * 2.1, ez + lip * 1.6], trim, { low: shade(trim, 0.7) });
      const f = line([-ex, ez + lip], [ex, ez + lip]);
      for (let k = 0; k <= 2 * (nx - 1); k++) pane(p, f, 2 * r + (2 * ex - 4 * r) * k / (2 * (nx - 1)), r * 0.35, T + beam * 0.38, T + beam * 0.7, shade(color, 0.6), 0.06);
      // la cella, ridotta a tratti di muro
      for (const [k, x, z0, z1] of [[0, -X * 0.5, -Z * 0.7, -Z * 0.1], [1, X * 0.5, -Z * 0.5, Z * 0.35], [2, -X * 0.5, Z * 0.15, Z * 0.55]]) {
        box(p, [x - r * 0.6, x + r * 0.6], [S, S + tall * (0.14 + 0.1 * jitter(k))], [z0, z1], shade(color, 0.88));
      }
    }
    return;
  }
  // cella con la porta
  const cx = fine ? X * 0.56 : X * 0.85, cz = Z - (fine ? Math.min(2 * Z / (nz - 1), d * 0.2) : r * 3);
  box(p, [-cx, cx], [S, T], [-cz, cz], shade(color, 0.86), { low: shade(color, 0.6), top: null });
  if (fine) pane(p, line([-cx, cz], [cx, cz]), cx, cx * 0.3, S, S + tall * 0.68, DOOR);
  if (fine) {
    frame(p, [-ex, ex], [-ez, ez], [T, y3 - beam * 0.25], r * 2, color);
    frame(p, [-ex - lip, ex + lip], [-ez - lip, ez + lip], [y3 - beam * 0.25, y3], r * 2 + lip, trim, { low: shade(trim, 0.7) });
    for (const f of [line([-ex, ez], [ex, ez]), line([ex, -ez], [-ex, -ez])]) {
      for (let k = 0; k <= 2 * (nx - 1); k++) pane(p, f, r + (2 * ex - 2 * r) * k / (2 * (nx - 1)), r * 0.35, T + beam * 0.36, T + beam * 0.68, shade(color, 0.6), 0.06);
    }
  } else box(p, [-ex, ex], [T, y3], [-ez, ez], color);
  const gx = ex + lip;
  mass(p, [[-gx, y3], [gx, y3], [0, h - 0.06]], [-ez, ez], shade(color, 0.92), { fade: y3 });
  for (const s of [-1, 1]) {
    const dim = shade(tile, 0.8), z = ez + lip;
    p.quad([s * gx, y3 + 0.05, -z], [s * gx, y3 + 0.05, z], [0, h, z], [0, h, -z], [dim, dim, tile, tile]);
  }
  for (const turn of [0, Math.PI]) p.within(moved(0, 0, 0, turn), () => {
    rake(p, [-gx, y3 + h * 0.022], [0, h], h * 0.022, [ez, ez + lip], trim, fine);
    rake(p, [0, h], [gx, y3 + h * 0.022], h * 0.022, [ez, ez + lip], trim, fine);
  });
}

// --- Arco di trionfo ------------------------------------------------------------------------------------------------
// Arco w × d alto h con 1 o 3 fornici passanti, colonne sui piedistalli, medaglioni, trabeazione e attico.
export function triumphalArch(p, { w, h, d, fornici = 3, color = MARBLE, trim = "#f4eee0", fine = true }) {
  const r = Math.min(w * 0.022, d * 0.065), out = r * 2.8, X = w / 2 - out, Z = d / 2 - out, yc = h * 0.66, seg = fine ? 8 : 2;
  const openings = (fornici === 3 ? [[-0.56, 0.16, 0.24], [0, 0.27, 0.36], [0.56, 0.16, 0.24]] : [[0, 0.46, 0.38]])
    .map(([x, half, spring]) => ({ x: x * X * (fornici === 3 ? 1.04 : 1), half: half * X, spring: h * spring, rise: Math.min(half * X, yc - h * spring - h * 0.04) }));
  const dark = shade(color, 0.5), mid = shade(color, 0.72);
  for (const f of [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])]) {
    const quad = (a, ya, b, yb, top = yc) => p.quad(f(a, ya), f(b, yb), f(b, top), f(a, top), [shade(color, ya ? 1 : 0.76), shade(color, yb ? 1 : 0.76), color, color]);
    let from = 0;
    for (const o of openings) {
      const u = X + o.x, edge = bow(u, o.half, o.spring, o.rise, seg);
      quad(from, 0, u - o.half, 0);
      for (let i = 0; i + 1 < edge.length; i++) quad(...edge[i], ...edge[i + 1]);
      from = u + o.half;
      if (!fine) continue;
      for (let i = 0; i + 1 < edge.length; i++) {
        const up = ([a, b]) => f(u + (a - u) * (1 + h * 0.022 / o.half), o.spring + (b - o.spring) * (1 + h * 0.022 / o.rise), 0.1);
        p.quad(f(...edge[i], 0.1), f(...edge[i + 1], 0.1), up(edge[i + 1]), up(edge[i]), trim);
      }
      for (const s of [-1, 1]) pane(p, f, u + s * (o.half + r * 0.5), r * 0.8, o.spring - h * 0.02, o.spring, trim, 0.14);
    }
    quad(from, 0, f.span, 0);
    if (!fine) continue;
    for (const o of openings) if (fornici === 3 && o.x) for (const s of [-1, 1]) {
      const u = X + o.x + s * o.half * 0.55, y = yc - h * 0.14;
      disc(p, f, u, y, h * 0.058, trim, 0.08, 10);
      disc(p, f, u, y, h * 0.043, mid, 0.14, 10);
      pane(p, f, u, o.half * 0.42, yc - h * 0.07, yc - h * 0.02, mid);
    }
  }
  for (const o of openings) {
    const edge = bow(o.x, o.half, o.spring, o.rise, seg), l = o.x - o.half, rr = o.x + o.half;
    p.quad([l, 0, Z], [l, 0, -Z], [l, o.spring, -Z], [l, o.spring, Z], [dark, dark, mid, mid]);
    p.quad([rr, 0, -Z], [rr, 0, Z], [rr, o.spring, Z], [rr, o.spring, -Z], [dark, dark, mid, mid]);
    for (let i = 0; i + 1 < edge.length; i++) p.quad([...edge[i], Z], [...edge[i], -Z], [...edge[i + 1], -Z], [...edge[i + 1], Z], dark);
  }
  for (const f of [line([X, Z], [X, -Z]), line([-X, -Z], [-X, Z])]) wall(p, f, { y0: 0, y1: yc, color });
  const ledge = (x, z, y0, y1, c = trim) => box(p, [-x, x], [y0, y1], [-z, z], c, { low: shade(c, 0.7) });
  ledge(w / 2, d / 2, yc, h * 0.71);
  ledge(X, Z, h * 0.71, h * 0.95, shade(color, 1.02));
  ledge(w / 2 - out * 0.4, d / 2 - out * 0.4, h * 0.95, h);
  // colonne fra un fornice e l'altro, davanti e dietro
  const posts = fornici === 3 ? [-0.9, -0.31, 0.31, 0.9] : [-0.76, 0.76];
  for (const x of posts) for (const s of [1, -1]) {
    const cx = x * X, z = s * (Z + r * 1.4), e = r * 1.4;
    if (!fine) continue;
    box(p, [cx - e, cx + e], [0, h * 0.15], [z - e, z + e], color, { low: shade(color, 0.7), top: trim });
    column(p, cx, z, { y0: h * 0.15, y1: yc, r0: r, r1: r * 0.86, n: 7, cap: [e, h * 0.025, h * 0.012], color: shade(color, 0.93) });
    box(p, [cx - e * 0.6, cx + e * 0.6], [h * 0.71, h * 0.83], [s > 0 ? Z : -Z - e, s > 0 ? Z + e : -Z], shade(color, 0.8));
  }
  if (fine) for (const f of [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])]) {
    pane(p, f, X, X * 0.27, h * 0.75, h * 0.91, trim);
    pane(p, f, X, X * 0.24, h * 0.77, h * 0.89, shade(color, 0.82), 0.14);
    for (let k = 0; k < 3; k++) pane(p, f, X, X * 0.2, h * (0.79 + k * 0.033), h * (0.802 + k * 0.033), mid, 0.18);
    for (const s of [-1, 1]) pane(p, f, X + s * X * 0.6, X * 0.14, h * 0.76, h * 0.9, mid);
  }
}

// --- Cavea ----------------------------------------------------------------------------------------------------------
// Cavea w × d alta h: anfiteatro ad anello ellittico o, con half, teatro a semicerchio aperto verso +z con la scena; rows =
// ordini di gradoni, arches = arcate del muro esterno nel giro intero (0 = muro liscio).
export function cavea(p, { w, d, h, half = false, rows = 6, arches = 32, color = TUFF, stone = "#ddcba9", sand = "#d6b984", fine = true }) {
  const a = w / 2, zc = half ? d * 0.28 : 0, b = half ? d * 0.78 : d / 2, thick = a * 0.07, inner = a * 0.42, podium = h * 0.12;
  const n = fine ? 32 : 12, [from, turns] = half ? [0.25, 0.5] : [0, 1], seg = Math.round(n * turns);
  const at = (u, s, y) => [(a - s) * Math.sin(u * TAU), y, zc + (b - s) * Math.cos(u * TAU)];
  const us = Array.from({ length: seg + 1 }, (_, k) => from + turns * k / seg);
  const ringQuad = (s0, y0, s1, y1, c) => {
    for (let k = 0; k < seg; k++) p.quad(at(us[k + 1], s0, y0), at(us[k], s0, y0), at(us[k], s1, y1), at(us[k + 1], s1, y1), c);
  };
  for (let k = 0; k < seg; k++) {
    const [q, t] = [at(us[k], 0, 0), at(us[k + 1], 0, 0)], f = line([q[0], q[2]], [t[0], t[2]]);
    wall(p, f, { y0: 0, y1: h, color, low: shade(color, 0.68) });
    if (!fine) continue;
    for (const [y, c] of h > 8 ? [[h * 0.47, stone], [h - h * 0.07, stone]] : [[h - h * 0.08, stone]]) {
      p.quad(f(0, y, 0.12), f(f.span, y, 0.12), f(f.span, y + h * 0.05, 0.12), f(0, y + h * 0.05, 0.12), c);
    }
  }
  if (fine && arches) {
    const m = Math.round(arches * turns), orders = h > 8 ? 2 : 1;
    for (let k = 0; k < m; k++) {
      const u = from + turns * (k + 0.5) / m, j = Math.min(seg - 1, Math.floor((u - from) / turns * seg));
      const [q, t] = [at(us[j], 0, 0), at(us[j + 1], 0, 0)], f = line([q[0], q[2]], [t[0], t[2]]), s = f.span * ((u - us[j]) / (us[j + 1] - us[j]));
      const r = Math.min(f.span * seg / m * 0.28, h / orders * 0.22);
      for (let o = 0; o < orders; o++) {
        const y = o * h * 0.5;
        arched(p, f, s, r, y + h * (o ? 0.04 : 0), y + h * (orders > 1 ? 0.27 : 0.5), { seg: 3, color: "#5d4636", w: 0.2 });
      }
    }
  }
  ringQuad(0, h, thick, h, shade(stone, 1.04));
  const top = h * 0.93;
  ringQuad(thick, top, thick, h, shade(color, 0.7));
  if (fine) for (let k = 0; k < rows; k++) {
    const s = i => a - inner - (a - inner - thick) * i / rows, y = i => podium + (top - podium) * i / rows;
    const c = k % 3 === 2 ? shade(stone, 0.9) : stone;
    ringQuad(s(k), y(k), s(k), y(k + 1), shade(c, 0.66));
    ringQuad(s(k), y(k + 1), s(k + 1), y(k + 1), c);
  } else ringQuad(a - inner, podium, thick, top, [shade(stone, 0.7), shade(stone, 0.7), stone, stone]);
  if (fine) ringQuad(a - inner, 0, a - inner, podium, shade(color, 0.8));
  const floor = us.slice(0, half ? seg + 1 : seg).map(u => { const [x, , z] = at(u, a - inner, 0); return [x, z]; });
  plate(p, floor, h * 0.03, sand);
  if (!half) return;
  // testate dei gradoni, palco e muro di scena con tre porte
  const section = [[inner, 0], [a, 0], [a, h], [a - thick, h], [inner, podium]];
  mass(p, section, [zc - 0.6, zc], color);
  mass(p, section.map(([x, y]) => [-x, y]).reverse(), [zc - 0.6, zc], color);
  box(p, [-a * 0.8, a * 0.8], [0, h * 0.08], [zc, d / 2], shade(stone, 0.9), { top: stone });
  const z = d / 2 - (d / 2 - zc) * 0.3, f = line([-a * 0.76, d / 2 - 0.1], [a * 0.76, d / 2 - 0.1]);
  box(p, [-a * 0.76, a * 0.76], [h * 0.08, h * 0.34], [z, d / 2 - 0.1], color, { top: stone });
  for (const k of [-1, 0, 1]) arched(p, f, f.span / 2 + k * a * 0.44, a * (k ? 0.06 : 0.09), h * 0.08, h * 0.2, { seg: fine ? 4 : 2, color: "#4f3c2e" });
}

// --- Torre nuragica -------------------------------------------------------------------------------------------------
// Tholos: torre a tronco di cono di massi a filari, larga w alla base e alta h, con la porta sul fronte; ruin = cima diroccata.
export function tholos(p, { w, h, color = BASALT, ruin = false, fine = true }) {
  const R = w / 2, n = fine ? 16 : 8, rows = fine ? 9 : 1, H = h / rows, taper = 0.3;
  const radius = y => R * (1 - taper * y / h);
  const at = (k, r, y) => [r * Math.sin(k / n * TAU), y, r * Math.cos(k / n * TAU)];
  // filari di ogni settore, su nove: quelli attorno alla porta arrivano sempre a h
  const count = Array.from({ length: n }, (_, k) => {
    if (!ruin || k === 0 || k === n - 1) return 9;
    return Math.max(1, Math.round(9 * (0.55 + 0.45 * jitter(k * (fine ? 5 : 11) + 2))));
  });
  for (let k = 0; k < n; k++) {
    const high = fine ? count[k] : 1;
    for (let j = 0; j < high; j++) {
      const y0 = j * H, y1 = fine ? y0 + H : h * count[k] / 9, shift = fine && j % 2 ? 0.5 : 0;
      const tone = shade(color, 0.82 + 0.34 * jitter(k * 11 + j * 3) - (j ? 0 : 0.1));
      const [r0, r1] = [radius(y0), radius(y1) * (fine ? 0.975 : 1)];
      if (shift) {                                             // filari alterni: il masso è piegato a metà settore
        const s0 = r0 * Math.cos(Math.PI / n), s1 = r1 * Math.cos(Math.PI / n), m = k + 0.5;
        p.quad(at(k, r0, y0), at(m, s0 * 1.005, y0), at(m, s1 * 1.005, y1), at(k, r1, y1), tone);
        p.quad(at(m, s0 * 1.005, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(m, s1 * 1.005, y1), shade(tone, 1.1));
      } else p.quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, y1), at(k, r1, y1), [shade(tone, 0.88), shade(tone, 0.88), tone, tone]);
      const last = j === high - 1, next = last ? R * 0.5 : radius(y1);
      if (fine) p.quad(at(k, r1, y1 - (last ? 0.02 : 0)), at(k + 1, r1, y1 - (last ? 0.02 : 0)), at(k + 1, next, y1), at(k, next, y1), shade(color, last ? 1.05 : 0.62));
    }
  }
  const low = Math.min(...count) * h / 9;
  if (fine || !ruin) {
    const r = fine ? R * 0.5 : radius(h);
    if (fine) drum(p, { n, turn: Math.PI / n, r0: r * 0.96, y0: 0, y1: low - H * 0.2, color: shade(color, 0.5), top: shade(color, 0.6) });
    else plate(p, Array.from({ length: n }, (_, k) => { const q = at(k, r, 0); return [q[0], q[2]]; }), low - 0.02, shade(color, 0.7));
  }
  // porta a fronte, con l'architrave di un masso solo
  const door = Math.min(w * 0.09, h * 0.12), tall = Math.min(h * 0.24, door * 2.6);
  const q = (x, y) => [x, y, radius(y) + R * 0.015];
  p.quad(q(-door, 0), q(door, 0), q(door * 0.7, tall), q(-door * 0.7, tall), "#2c241d");
  p.quad(q(-door * 1.3, tall), q(door * 1.3, tall), q(door * 1.2, tall * 1.3), q(-door * 1.2, tall * 1.3), shade(color, 1.22));
  if (fine) for (const [x, y] of [[-w * 0.06, h * 0.58], [w * 0.09, h * 0.4]]) p.quad(q(x - door * 0.2, y), q(x + door * 0.2, y), q(x + door * 0.2, y + door), q(x - door * 0.2, y + door), "#342a22");
}
