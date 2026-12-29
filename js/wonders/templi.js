// Templi, chiese e anfiteatri col modello proprio: TEMPLI[q](fine) → [parti], con le regole di WORKS (works.js).
import {
  arcade, ball, band, bow, box, columns, disc, dome, drum, faces, GRASS, inside, jitter, light, line, mix, moved, pane, plate, pointed,
  prism, ring, roof, round, shade, sides, sweep, TAU, TILE, wall, WINDOW, work,
} from "./parts.js";

const LEAD = "#a3aaad", GOLD = "#e0ad3c";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
// Ghiera: striscia larga edge lungo l'arco impostato a spring; con foot scende diritta fino a quella quota.
function ghiera(p, f, u, half, spring, { rise = half, seg = 6, keen = false, edge = 0.4, lift = edge, foot = null, color, w = 0.12 }) {
  const a = bow(u, half, spring, rise, seg, keen), b = bow(u, half + edge, spring, rise + lift, seg, keen);
  if (foot !== null) { a.unshift([u - half, foot]); a.push([u + half, foot]); b.unshift([u - half - edge, foot]); b.push([u + half + edge, foot]); }
  for (let i = 0; i + 1 < a.length; i++) p.quad(f(...a[i], w), f(...a[i + 1], w), f(...b[i + 1], w), f(...b[i], w), color);
}
// Rosone: ghiera di pietra, vetro scuro, n colonnine a raggi e la rotellina al centro.
function rose(p, f, u, y, r, { n = 12, stone, dark = WINDOW, w = 0.12, seg = 16 }) {
  disc(p, f, u, y, r, stone, w, seg);
  disc(p, f, u, y, r * 0.8, dark, w + 0.08, seg);
  for (let k = 0; k < n; k++) {
    const a = k / n * TAU, [c, s] = [Math.cos(a), Math.sin(a)], e = r * 0.035, at = (q, d) => f(u + c * q - s * d, y + s * q + c * d, w + 0.16);
    p.quad(at(r * 0.2, -e), at(r * 0.82, -e * 1.6), at(r * 0.82, e * 1.6), at(r * 0.2, e), stone);
  }
  disc(p, f, u, y, r * 0.24, stone, w + 0.18, 8);
}
// Muro traforato: come arcade, ma i vani passano da parte a parte. thick = spessore; keen = archi acuti;
// back = quanto è scura la faccia interna.
function openwork(p, f, { u0 = 0, u1 = f.span, n, y0, y1, w = 0, open = 0.6, sill = y0, spring, rise = 0, seg = 4, keen = false, thick, color, back = 0.85,
  low = shade(color, 0.85), jamb = shade(color, 0.6), top = shade(color, 1.05) }) {
  const step = (u1 - u0) / n, half = step * open / 2;
  for (let k = 0; k < n; k++) {
    const a = u0 + k * step, b = a + step, uc = (a + b) / 2, l = uc - half, r = uc + half;
    const edge = rise ? bow(uc, half, spring, rise, seg, keen) : [[l, spring], [r, spring]];
    for (const d of [0, -thick]) {
      const at = (u, y) => f(u, y, w + d), c = d ? shade(color, back) : color, q = d ? shade(low, back) : low;
      for (const [s, t] of [[a, l], [r, b]]) p.quad(at(s, y0), at(t, y0), at(t, y1), at(s, y1), [q, q, c, c]);
      if (sill > y0) p.quad(at(l, y0), at(r, y0), at(r, sill), at(l, sill), q);
      for (let i = 0; i + 1 < edge.length; i++) p.quad(at(...edge[i]), at(...edge[i + 1]), at(edge[i + 1][0], y1), at(edge[i][0], y1), c);
    }
    const rim = [[l, sill], ...edge, [r, sill]];
    for (let i = 0; i + 1 < rim.length; i++) p.quad(f(...rim[i], w), f(...rim[i + 1], w), f(...rim[i + 1], w - thick), f(...rim[i], w - thick), jamb);
    if (sill > y0) p.quad(f(l, sill, w), f(r, sill, w), f(r, sill, w - thick), f(l, sill, w - thick), shade(color, 0.8));
    if (top) p.quad(f(a, y1, w), f(b, y1, w), f(b, y1, w - thick), f(a, y1, w - thick), top);
  }
}
// Trave ad anello su un rettangolo: fronte esterno, faccia superiore e fronte interno, spessa t.
function frame(p, [x0, x1], [z0, z1], [y0, y1], t, color, { top = shade(color, 1.08), low = shade(color, 0.9), inner = shade(color, 0.75) } = {}) {
  const out = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], inn = [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]];
  for (let k = 0; k < 4; k++) {
    const [a, b, c, d] = [out[k], out[(k + 1) % 4], inn[(k + 1) % 4], inn[k]], at = ([x, z], y) => [x, y, z];
    p.quad(at(a, y0), at(b, y0), at(b, y1), at(a, y1), [low, low, color, color]);
    p.quad(at(a, y1), at(b, y1), at(c, y1), at(d, y1), top);
    if (inner) p.quad(at(d, y0), at(c, y0), at(c, y1), at(d, y1), inner);
  }
}
// Colonna rastremata nel punto (x, z), con le scanalature date da facce alterne chiare e scure e il capitello: cap =
// [raggio, altezza dell'echino, altezza dell'abaco], null = senza.
function column(p, x, z, { y0, y1, r0, r1 = r0, n = 6, flute = 0.8, cap = null, color }) {
  const top = y1 - (cap ? cap[1] + cap[2] : 0), at = (k, r, y) => [x + r * Math.sin((k + 0.5) / n * TAU), y, z + r * Math.cos((k + 0.5) / n * TAU)];
  for (let k = 0; k < n; k++) {
    const c = k % 2 ? shade(color, flute) : color, low = shade(c, 0.85);
    p.quad(at(k, r0, y0), at(k + 1, r0, y0), at(k + 1, r1, top), at(k, r1, top), [low, low, c, c]);
  }
  if (!cap) return;
  const m = Math.max(4, n >> 1), ab = y1 - cap[2];
  if (cap[1]) drum(p, { x, z, n: m, r0: r1, r1: cap[0], y0: top, y1: ab, color, low: shade(color, 0.7), top: null });
  box(p, [x - cap[0], x + cap[0]], [ab, y1], [z - cap[0], z + cap[0]], shade(color, 1.04), { low: shade(color, 0.95) });
}
// Falda di tegole: dalla gronda a → b al colmo d → c, in n strisce di tinta appena diversa.
function tiled(p, a, b, c, d, n, color) {
  const at = (q, w, t) => q.map((v, i) => v + (w[i] - v) * t);
  for (let k = 0; k < n; k++) {
    const [s, t] = [k / n, (k + 1) / n], tone = shade(color, n > 1 ? 0.95 + jitter(k * 3 + n) * 0.1 : 1), low = shade(tone, 0.82);
    p.quad(at(a, b, s), at(a, b, t), at(d, c, t), at(d, c, s), [low, low, tone, tone]);
  }
}
// Corpo di fabbrica col tetto a due falde: muri dalla base y0 alla gronda y1, colmo a y2 lungo axis, sporto over; strips =
// strisce di tegole per falda, eave = altezza della fascia d'ombra sotto la gronda.
function hall(p, [x0, x1], [z0, z1], [y0, y1, y2], { axis = "x", over = 0.6, color, low = shade(color, 0.72), tile = "#b07a5e", hip = 0, strips = 0, eave = 0 }) {
  box(p, [x0, x1], [y0, y1], [z0, z1], color, { low, top: null });
  const drop = (y2 - y1) * over / ((axis === "x" ? z1 - z0 : x1 - x0) / 2), f = faces([x0, x1], [z0, z1]);
  if (eave) for (const g of axis === "x" ? [f.s, f.n] : [f.e, f.w]) wall(p, g, { y0: y1 - drop - eave, y1: y1 - drop, w: 0.06, color: shade(color, 0.6),
    low: shade(color, 0.8) });
  if (strips) {
    const [e, t] = [y1 - drop, axis === "x" ? (z0 + z1) / 2 : (x0 + x1) / 2], at = (a, y, b) => (axis === "x" ? [a, y, b] : [b, y, a]);
    const [a0, a1, b0, b1] = axis === "x" ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
    for (const b of [b0 - over, b1 + over]) tiled(p, at(a0 - over, e, b), at(a1 + over, e, b), at(a1 + over, y2, t), at(a0 - over, y2, t), strips, tile);
    for (const a of [a0 - over, a1 + over]) p.tri(at(a, e, b0 - over), at(a, e, b1 + over), at(a, y2, t), color);
  } else roof(p, [x0 - over, x1 + over], [z0 - over, z1 + over], [y1 - drop, y2], { axis, hip, color: tile, wall: color });
}
// Timpano sul fronte f fra u0 e u1, dalla quota y alto h: fondo rientrato e le due cornici inclinate, spesse edge, sporgenti out;
// back = profondità della falda dietro (0 = nessuna).
function pediment(p, f, u0, u1, y, h, { color, edge = 0.6, out = 0.5, back = 0, field = shade(color, 0.86), top = shade(color, 1.06) }) {
  const m = (u0 + u1) / 2, slope = h / (m - u0), run = edge / slope;
  p.tri(f(u0, y, 0), f(u1, y, 0), f(m, y + h - edge * 0.5, 0), field);
  for (const [a, s] of [[u0, 1], [u1, -1]]) {
    p.quad(f(a, y, out), f(a + s * run, y, out), f(m, y + h - edge, out), f(m, y + h, out), color);
    p.quad(f(a + s * run, y, out), f(m, y + h - edge, out), f(m, y + h - edge, 0), f(a + s * run, y, 0), shade(color, 0.6));
    p.quad(f(a, y, out), f(m, y + h, out), f(m, y + h, -back), f(a, y, -back), top);
  }
  if (back) p.tri(f(u0, y, -back), f(u1, y, -back), f(m, y + h, -back), shade(color, 0.72));
}
// Tetto a mezzo cono sopra un fronte curvo di raggio r: dalla gronda, sporgente out alla quota y, alla punta sull'asse, alta tip.
function hood(p, f, { u0, u1, n, r, out, y, tip, color, low = shade(color, 0.85) }) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(v => u0 + (u1 - u0) * v / n);
    p.tri(f(a, y, out), f(b, y, out), f(a, tip, -r), [low, low, color]);
  }
}
// Volta a botte dietro il fronte f, larga 2 × half attorno a u: lunetta davanti, estradosso profondo depth, lunetta in fondo.
function vault(p, f, u, half, y, rise, depth, { seg = 8, color, face }) {
  const e = bow(u, half, y, rise, seg);
  for (let i = 0; i < seg; i++) {
    const tone = q => shade(color, 0.72 + 0.33 * (q[1] - y) / rise);
    p.quad(f(...e[i], 0), f(...e[i + 1], 0), f(...e[i + 1], -depth), f(...e[i], -depth), [tone(e[i]), tone(e[i + 1]), tone(e[i + 1]), tone(e[i])]);
    if (i) for (const d of [0, -depth]) p.tri(f(...e[0], d), f(...e[i], d), f(...e[i + 1], d), face);
  }
}
// Coronamento inflesso (a chiglia): arco tondo che in cima si rialza in punta, col bordo chiaro e lo spessore depth.
function crest(p, f, u, half, y, rise, depth, { seg = 10, color, edge }) {
  const e = Array.from({ length: seg + 1 }, (_, i) => {
    const t = 2 * i / seg - 1, q = 1 - Math.abs(t);
    return [u + half * t, y + rise * (0.66 * Math.sqrt(1 - t * t) + 0.34 * q ** 3)];
  });
  for (let i = 0; i < seg; i++) {
    for (const [k, c, d] of seg > 4 ? [[1, edge, 0], [0.88, color, 0.08], [1, shade(color, 0.85), -depth]] : [[1, color, 0]]) {
      const at = ([a, b]) => f(u + (a - u) * k, y + (b - y) * k, d);
      p.tri(f(u, y, d), at(e[i]), at(e[i + 1]), c);
    }
    p.quad(f(...e[i], 0), f(...e[i + 1], 0), f(...e[i + 1], -depth), f(...e[i], -depth), shade(edge, 0.9));
  }
}
// Archi acuti intrecciati: n + 1 colonnine e, da ognuna, un arco che ne scavalca una e finisce su quella dopo.
function laced(p, f, { u0 = 0, u1 = f.span, n, y0, spring, rise, edge, color, w }) {
  const step = (u1 - u0) / n;
  for (let k = 0; k <= n; k++) {
    const u = u0 + k * step;
    pane(p, f, u, edge * 0.8, y0, spring, color, w);
    if (k === 0 || k === n) continue;
    const a = bow(u, step - edge, spring, rise, 6, true), b = bow(u, step + edge, spring, rise + 0.35, 6, true);
    for (let i = 0; i < 6; i++) p.quad(f(...a[i], w), f(...a[i + 1], w), f(...b[i + 1], w), f(...b[i], w), color);
  }
}
// Balaustrata sul fronte f: n vani dipinti fra lo zoccolo e il corrimano.
function rail(p, f, { u0 = 0, u1 = f.span, y, h = 1.3, n, w = 0, color, dark = "#8f8778" }) {
  wall(p, f, { u0, u1, y0: y, y1: y + h, w, color, low: color });
  p.quad(f(u0, y + h, w), f(u1, y + h, w), f(u1, y + h, w - 0.5), f(u0, y + h, w - 0.5), shade(color, 1.05));
  for (let k = 0; k < n; k++) { const u = u0 + (k + 0.5) * (u1 - u0) / n; pane(p, f, u, (u1 - u0) / n * 0.3, y + h * 0.25, y + h * 0.8, dark, w + 0.07); }
}
// Croce o punta: asta sottile da y0 a y1, con la traversa se arm > 0.
function cross(p, [x, z], y0, y1, color, arm = 0, e = 0.14) {
  box(p, [x - e, x + e], [y0, y1], [z - e, z + e], color);
  if (arm) { const y = y1 - (y1 - y0) * 0.35; box(p, [x - arm, x + arm], [y, y + 2 * e], [z - e, z + e], color); }
}

// --- Tempio dorico ----------------------------------------------------------------------------------------------------
// Peristasi di nx × nz colonne sullo stilobate L × W, coi gradini, la trabeazione [architrave, fregio, cornice] e i due
// frontoni, senza tetto. torn = sui fianchi fregio e cornice restano solo vicino ai capi. Restituisce la quota dello stilobate.
function doric(p, fine, { L, W, nx, nz, steps, step, tread, h, r0, r1, beam: [a, b, c], gable, stone, flutes, torn = false }) {
  for (let k = 0; k < steps; k++) {
    const e = (steps - 1 - k) * tread, tone = shade(stone, 0.84 + 0.04 * k);
    box(p, [-L / 2 - e, L / 2 + e], [k * step, (k + 1) * step], [-W / 2 - e, W / 2 + e], tone, { low: shade(tone, 0.72), top: k + 1 < steps ? shade(tone,
      1.1) : shade(stone, 0.78) });
  }
  const S = steps * step, X = L / 2 - r0 - 0.1, Z = W / 2 - r0 - 0.1, T = S + h, t = r1 * 2;
  const post = (x, z, k) => column(p, x, z, { y0: S, y1: T, r0, r1, n: fine ? flutes : 4, flute: fine ? 0.76 : 1, cap: fine ? [r0 * 1.2, h * 0.055, h * 0.045] : null,
    color: shade(stone, 0.95 + jitter(k * 7 + nx) * 0.13) });
  for (let i = 0; i < nx; i++) for (const s of [-1, 1]) post(-X + 2 * X * i / (nx - 1), s * Z, i + 40 * s);
  for (let i = 1; i + 1 < nz; i++) for (const s of [-1, 1]) post(s * X, -Z + 2 * Z * i / (nz - 1), i + 90 * s);
  const [ox, oz] = [X + r1, Z + r1], out = r1 * 0.75;
  frame(p, [-ox, ox], [-oz, oz], [T, T + a], t, shade(stone, 1.02));
  // fregio coi triglifi, due per intercolumnio, e cornice sporgente
  const y1 = T + a, y2 = y1 + b, y3 = y2 + c, bay = 2 * X / (nx - 1), keep = bay * 1.15;
  const frieze = (x0, x1, color) => {
    frame(p, [x0, x1], [-oz, oz], [y1, y2], t, color);
    frame(p, [x0 - out, x1 + out], [-oz - out, oz + out], [y2, y3], t + out, shade(color, 1.05), { low: shade(color, 0.7) });
  };
  if (!torn) frieze(-ox, ox, shade(stone, 0.97));
  else for (const s of [-1, 1]) {
    const [i0, i1] = s < 0 ? [-ox, -ox + keep] : [ox - keep, ox];
    box(p, [i0, i1], [y1, y2], [oz - t, oz], shade(stone, 0.97)); box(p, [i0, i1], [y1, y2], [-oz, -oz + t], shade(stone, 0.97));
    box(p, [s * ox - (s > 0 ? t : 0), s * ox + (s > 0 ? 0 : t)], [y1, y2], [-oz, oz], shade(stone, 0.97));
    for (const q of [-1, 1]) box(p, [i0 - (s < 0 ? out : 0), i1 + (s > 0 ? out : 0)], [y2, y3], q > 0 ? [oz - t, oz + out] : [-oz - out, -oz + t], shade(stone, 1.02), {
      low: shade(stone, 0.7) });
    box(p, s > 0 ? [ox - t, ox + out] : [-ox - out, -ox + t], [y2, y3], [-oz - out, oz + out], shade(stone, 1.02), { low: shade(stone, 0.7) });
  }
  if (fine) {
    const f = faces([-ox, ox], [-oz, oz]), mark = shade(stone, 0.55);
    for (const [g, n] of [[f.s, nx], [f.n, nx], [f.e, nz], [f.w, nz]]) for (let k = 0; k <= 2 * (n - 1); k++) {
      const u = 0.55 + (g.span - 1.1) * k / (2 * (n - 1)), along = g === f.s || g === f.n;
      if (torn && along && u > keep && u < g.span - keep) continue;
      for (const e of [-0.24, 0.24]) pane(p, g, u + e, 0.13, y1 + 0.1, y2 - 0.1, mark, 0.06);
      pane(p, g, u, 0.5, y1 - 0.2, y1, shade(stone, 1.12), 0.08);
    }
  }
  for (const f of [line([ox, oz + out], [ox, -oz - out]), line([-ox, -oz - out], [-ox, oz + out])]) pediment(p, f, 0, f.span, y3, gable, { color: shade(stone, 1.03),
    edge: 0.75, out, back: t });
  return S;
}

export const TEMPLI = {
  // Colosseo: a nord l'anello esterno superstite, tre ordini di arcate e l'attico con le finestrelle, chiuso ai due capi
  // dagli speroni di mattoni; altrove l'anello interno, più basso; dentro, le gradinate in rovina e i sotterranei dell'arena.
  Q10285: work("colosseo", {
    asse_maggiore_m: 187.5, asse_minore_m: 156.5, altezza_m: 48.5, arcate: 80, ordini_di_arcate: 3,
    arena_lunga_m: 86, arena_larga_m: 54,
  }, (p, fine, m) => {
    const TRAVERTINE = "#ead3a4", BRICK = "#c08e63", INNER = "#d9ba86", RUBBLE = "#b99c74", H = m.altezza_m, N = m.arcate;
    const LEVELS = [0, 0.217, 0.46, 0.7, 1].map(v => v * H), INSET = 9, BAY = 1 / N;
    const outer = ring(m.asse_maggiore_m / 2, m.asse_minore_m / 2), inner = ring(m.asse_maggiore_m / 2 - INSET, m.asse_minore_m / 2 - INSET);
    const from = 23, kept = 34, u0 = from * BAY, u1 = (from + kept) * BAY, far = 2;    // arcate superstiti dell'anello esterno
    p.within(moved(0, 0, 0, 1.95), () => {
      plate(p, round(m.asse_maggiore_m / 2 + 4, m.asse_minore_m / 2 + 4, fine ? 48 : 16), 0.4, "#cdbd9a");
      const order = (f, a, b, k, color) => {
        const y0 = LEVELS[k], y1 = LEVELS[k + 1], tall = y1 - y0, n = Math.round((b - a) / BAY);
        arcade(p, f, fine
          ? { u0: a, u1: b, n, y0, y1, open: 0.64, sill: k ? y0 + 1.2 : y0, spring: y0 + tall * 0.52, rise: 2.1, depth: 4.5, color }
          : { u0: a, u1: b, n: n / far, y0, y1, open: 0.6, sill: y0 + 1, spring: y0 + tall * 0.68, color, dark: "#4a3929" });
        if (!fine) return;
        columns(p, f, { u0: a, u1: b, n, y0, y1, r: 0.95, sides: 3, half: true, color: shade(color, 1.06) });
        band(p, f, { u0: a, u1: b, n, y0: y1 - 1.5, y1, out: 1.3, color: shade(color, 1.05) });
      };
      for (let k = 0; k < m.ordini_di_arcate; k++) order(outer, u0, u1, k, TRAVERTINE);
      // attico: una finestrella ogni due campate, mensole e cornice
      const [y3, y4] = LEVELS.slice(3), n = fine ? kept : kept / far;
      arcade(p, outer, { u0, u1, n, y0: y3, y1: y4, open: 0.26, sill: y3 + 4.6, spring: y3 + 7.4, color: TRAVERTINE, skip: k => !fine || k % 2 });
      if (fine) {
        columns(p, outer, { u0, u1, n, y0: y3, y1: y4 - 1.4, r: 0.6, sides: 3, half: true, color: shade(TRAVERTINE, 1.05) });
        band(p, outer, { u0, u1, n, y0: y4 - 1.4, y1: y4, out: 1.2, color: TRAVERTINE });
      }
      // dietro: la faccia interna dell'attico, di mattoni, e il piano sopra i corridoi
      sweep(p, outer, { u0, u1, n: fine ? kept : 9, profile: [[0, y4], [-2.6, y4], [-2.6, y3], [-INSET, y3 - 1], [-INSET, 26]],
        colors: [TRAVERTINE, [BRICK, shade(BRICK, 0.8)], shade(RUBBLE, 0.9), [shade(BRICK, 0.9), shade(BRICK, 0.6)]] });
      if (fine) {
        const back = inside(outer, 2.6), low = inside(outer, INSET);
        arcade(p, back, { u0, u1, n: kept, y0: y3, y1: y4, open: 0.24, sill: y3 + 4.6, spring: y3 + 7.4, color: BRICK, skip: k => k % 2 });
        arcade(p, low, { u0, u1, n: kept, y0: 26, y1: y3 - 1, open: 0.55, sill: 26, spring: 28.6, rise: 1.7, seg: 3, color: BRICK, dark: "#4a3626" });
      }
      // speroni: dai due capi scendono lungo l'anello scomparso
      for (const [u, s] of [[u0, -1], [u1, 1]]) {
        const steps = fine ? 5 : 2, at = t => u + s * t * 2.8 * BAY, tall = t => y4 - (y4 - 9) * t;
        for (let k = 0; k < steps; k++) {
          const [a, b] = [k / steps, (k + 1) / steps], [ha, hb] = [tall(a), tall(b)], low = shade(BRICK, 0.85);
          for (const w of [0, -INSET]) p.quad(outer(at(a), 0, w), outer(at(b), 0, w), outer(at(b), hb, w), outer(at(a), ha, w), [low, low, "#d3a679", "#d3a679"]);
          p.quad(outer(at(a), ha, 0), outer(at(b), hb, 0), outer(at(b), hb, -INSET), outer(at(a), ha, -INSET), "#ddb48a");
        }
        p.quad(outer(at(1), 0, 0), outer(at(1), 0, -INSET), outer(at(1), 9, -INSET), outer(at(1), 9, 0), BRICK);
      }
      // anello interno: due ordini e il muro di mattoni che li sormonta
      const v0 = u1, v1 = u0 + 1, rest = N - kept;
      for (let k = 0; k < 2; k++) order(inner, v0, v1, k, INNER);
      const jag = k => (k <= 0 || k >= rest ? 29 : 27 + jitter(k * 3) * 4), pace = fine ? 1 : 4.6;
      for (let k = 0; k < rest; k += pace) {
        const [a, b] = [v0 + k * BAY, v0 + (k + pace) * BAY], [ya, yb] = [jag(k), jag(k + pace)], low = shade(BRICK, 0.85);
        p.quad(inner(a, LEVELS[2]), inner(b, LEVELS[2]), inner(b, yb), inner(a, ya), [low, low, BRICK, BRICK]);
        p.quad(inner(a, ya), inner(b, yb), inner(b, yb, -2.6), inner(a, ya, -2.6), "#d9b48c");
        if (fine) p.quad(inner(a, ya, -2.6), inner(b, yb, -2.6), inner(b, 26.8, -2.6), inner(a, 26.8, -2.6), shade(BRICK, 0.75));
        if (fine && k % 3 === 1) pane(p, inner, (a + b) / 2, BAY * 0.12, 23.8, 25.8, WINDOW, 0.15);
      }
      // gradinate: dal podio dell'arena all'anello interno, a fasce rotte dai muri radiali
      const arena = ring(m.arena_lunga_m / 2, m.arena_larga_m / 2), c = fine ? 36 : 10;
      const seats = [[0, 0], [0, 4.5], [12, 9.5], [12, 14], [25, 20], [25, 24.5], [41.7, 27]];
      sweep(p, arena, { n: c, profile: fine ? seats : [[0, 0], [0, 4.5], [12, 9.5], [12, 14], [41.7, 27]],
        colors: [["#6b543e", "#c2a67f"], ["#a88b67", "#c9ae86"], ["#4f3d2d", "#a5845f"],
          ...(fine ? [["#ae906b", "#ccb088"], ["#5a4533", "#b08c64"]] : []), ["#a98a66", "#c4a67d"]] });
      if (fine) {
        for (let k = 0; k < 80; k++) {
          const u = (k + 0.5) / 80, d = 0.0032, y = [24.9, 27.4];
          p.quad(arena(u - d, y[0], 26.5), arena(u + d, y[0], 26.5), arena(u + d, y[1], 37.5), arena(u - d, y[1], 37.5), "#5b4634");
        }
        for (let k = 0; k < 36; k++) {
          const u = k / 36 + 0.004, d = 0.0022, [a, b] = [13, 24], [ya, yb] = [16.5 + jitter(k) * 2.5, 21.6 + jitter(k + 50) * 1.5];
          p.quad(arena(u - d, ya, a), arena(u + d, ya, a), arena(u + d, yb, b), arena(u - d, yb, b), "#d8bd94");
          for (const e of [-d, d]) p.quad(arena(u + e, 14, a), arena(u + e, ya, a), arena(u + e, yb, b), arena(u + e, 19.6, b), "#94775a");
        }
      }
      // arena: i muri dei sotterranei scoperti e, a est, il tratto di tavolato rifatto
      const [a, b] = [m.arena_lunga_m / 2, m.arena_larga_m / 2];
      plate(p, round(a, b, fine ? 32 : 12), 0.6, "#5f4b38");
      for (const z of fine ? [-19, -14.5, -10, -5.5, -2, 2, 5.5, 10, 14.5, 19] : [-9, 9]) {
        const x = a * Math.sqrt(1 - (z / b) ** 2) - 3;
        box(p, [-x, Math.min(x, 24)], [0.6, 3.4], [z - (fine ? 0.6 : 2), z + (fine ? 0.6 : 2)], "#b89a73");
      }
      plate(p, [...Array.from({ length: 9 }, (_, k) => { const t = (0.09 + k / 8 * 0.32) * TAU; return [a * Math.sin(t), b * Math.cos(t)]; })], 4, "#dcc79c");
    });
  }, { turned: true }),

  // Cupola del Brunelleschi: otto vele di cotto fra otto costoloni bianchi, la lanterna con la palla dorata, il tamburo con
  // gli occhi; sotto, le tre tribune del Duomo con le loro mezze cupole e l'attacco della navata, verso ovest.
  Q3699556: work("cupola-del-brunelleschi", {
    altezza_m: 116, diametro_m: 54.8, imposta_m: 55, altezza_cupola_m: 34, altezza_lanterna_m: 21, altezza_tamburo_m: 13,
    vele: 8, occhi: 8, tribune_distanza_m: 95, larghezza_navata_m: 43,
  }, (p, fine, m) => {
    const WHITE = "#f3ecdc", GREEN = "#6b8172", PINK = "#dfb9a4", RAW = "#b0926c", r = m.diametro_m / 2, n = m.vele;
    const y0 = m.imposta_m - m.altezza_tamburo_m, y1 = m.imposta_m, y2 = y1 + m.altezza_cupola_m, y3 = y2 + m.altezza_lanterna_m, H = m.altezza_m;
    // specchiatura: riquadro bianco dal bordo verde, sul fronte f
    const inlay = (f, a, b, c, d, w = 0) => {
      const g = 0.5;
      p.quad(f(a, c, w + 0.08), f(b, c, w + 0.08), f(b, d, w + 0.08), f(a, d, w + 0.08), GREEN);
      p.quad(f(a + g, c + g, w + 0.16), f(b - g, c + g, w + 0.16), f(b - g, d - g, w + 0.16), f(a + g, d - g, w + 0.16), WHITE);
    };
    const inlays = (f, a, b, c, d, count) => { for (let k = 0; k < count; k++) inlay(f, a + (b - a) * k / count + 0.3, a + (b - a) * (k + 1) / count - 0.3, c, d); };
    const seg = fine ? 10 : 5;      // lati degli occhi
    // tamburo: specchiature e un occhio per lato, poi la fascia di pietra rimasta grezza; il ballatoio sul solo lato di sud-est
    sides(n, r).forEach((f, k) => {
      const L = f.span, mid = y0 + 5.2, raw = y1 - 4.4;
      wall(p, f, { y0: fine ? 24 : 26, y1: raw, color: WHITE, low: shade(WHITE, 0.72) });
      wall(p, f, { y0: raw, y1, color: RAW, low: shade(RAW, 0.8) });
      if (fine) {
        inlays(f, 1.2, L / 2 - 4, y0 + 0.8, raw - 0.6, 2);
        inlays(f, L / 2 + 4, L - 1.2, y0 + 0.8, raw - 0.6, 2);
        disc(p, f, L / 2, mid, 3.4, "#d8c6a6", 0.25, seg);
        band(p, f, { y0: y0 - 0.9, y1: y0, out: 1, color: WHITE });
        band(p, f, { y0: raw - 0.4, y1: raw, out: 0.7, color: "#e6dcc6" });
        if (k === 1) {
          arcade(p, f, { n: 9, y0: raw, y1: y1 - 0.2, w: 1.1, open: 0.6, sill: raw + 1, spring: raw + 2.6, rise: 0.7, color: WHITE, dark: "#6b5a48" });
          band(p, f, { y0: y1 - 0.5, y1: y1 + 0.2, out: 1.9, color: WHITE });
        }
      }
      disc(p, f, L / 2, mid, fine ? 2.4 : 2.9, WINDOW, 0.35, seg);
      const [x, , z] = f(0, 0);
      if (fine) drum(p, { x, z, n: 4, r0: 1.7, y0: 26, y1: y1 + 1, turn: (k - 0.5) * TAU / n, color: WHITE, low: shade(WHITE, 0.72) });
    });
    const profile = pointed(r, 5.6, m.altezza_cupola_m, 0.5, fine ? 9 : 4);
    dome(p, { y: y1, n, profile, panel: "#b56d53", low: "#875040", rib: "#fbf5e8", width: fine ? 2.3 : 2.8, out: fine ? 0.8 : 0.5, flat: !fine,
      eyes: fine ? i => (i === 2 ? [[0.3, 0.5, 0.55], [0.7, 0.5, 0.55]] : i === 4 ? [[0.28, 0.5, 0.5], [0.72, 0.5, 0.5]] : i === 6 ? [[0.5, 0.5, 0.45]] : []) : null });
    // lanterna: corpo ottagono con le finestre, contrafforti a voluta, cono, palla e croce
    drum(p, { n, r0: 6.6, y0: y2 - 0.8, y1: y2 + 0.5, color: "#e9e0cd", top: "#cfc4ae" });
    const body = y2 + 12.6;
    sides(n, 3.3).forEach((f, k) => {
      arcade(p, f, { n: 1, y0: y2 + 0.5, y1: body, open: 0.44, sill: y2 + 1.4, spring: y2 + 9.6, rise: fine ? 0.55 : 0, color: WHITE, dark: "#4d443a" });
      if (!fine) return;
      const a = (k - 0.5) * TAU / n, [s, c] = [Math.sin(a), Math.cos(a)], at = (q, y, e) => [q * s + e * c, y, q * c - e * s];
      const edge = [[5.9, y2 + 0.5], [5.9, y2 + 5.2], [4.9, y2 + 6.6], [3.5, y2 + 9.4]];
      for (const e of [-0.45, 0.45]) {
        p.quad(at(3, y2 + 0.5, e), at(...edge[0], e), at(...edge[1], e), at(3, y2 + 9.4, e), "#d9d0bd");
        p.quad(at(3, y2 + 9.4, e), at(...edge[1], e), at(...edge[2], e), at(...edge[3], e), "#d9d0bd");
      }
      for (let i = 0; i < 3; i++) p.quad(at(...edge[i], -0.45), at(...edge[i], 0.45), at(...edge[i + 1], 0.45), at(...edge[i + 1], -0.45), "#fffaf0");
      drum(p, { x: 3.5 * s, z: 3.5 * c, n: 4, r0: 0.5, r1: 0, y0: body + 1.2, y1: body + 3.4, color: WHITE });
    });
    drum(p, { n, r0: 4.3, y0: body, y1: body + 1.2, color: WHITE, top: "#e2d8c4" });
    drum(p, { n, r0: 3, r1: 0.5, y0: body + 1.2, y1: y3, color: "#e8e6d8", low: "#cfc9b8" });
    ball(p, [0, y3 + 1.2, 0], 1.45, "#e8b53c", fine ? 8 : 5);
    for (const q of [[[-0.2, 0.2], [y3 + 2.4, H]], [[-1, 1], [H - 1.6, H - 1.2]]]) box(p, ...q, [-0.2, 0.2], "#e8b53c");
    // tribune a sud, est e nord: corona di cappelle, tetto, tamburo e mezza cupola
    const reach = m.tribune_distanza_m / 2, c = 18.3, at = reach - c, big = c / Math.cos(TAU / 16);
    for (const turn of [0, 1, 2]) p.within(moved(0, 0, 0, turn * TAU / 4), () => {
      const five = [6, 7, 0, 1, 2].map(k => k % 8), lower = sides(8, big), upper = sides(8, 11.4);
      p.within(moved(0, 0, at), () => {
        for (const k of five) {
          const f = lower[k], g = upper[k], L = f.span;
          wall(p, f, { y0: 0, y1: 21, color: WHITE, low: shade(WHITE, 0.66) });
          band(p, f, { y0: 20, y1: 21.4, out: fine ? 0.9 : 0.5, color: "#e9dfca" });
          p.quad(f(0, 21.4), f(L, 21.4), g(g.span, 25.6), g(0, 25.6), [shade(TILE, 0.72), shade(TILE, 0.72), TILE, TILE]);
          wall(p, g, { y0: 25.6, y1: 32.6, color: WHITE, low: shade(WHITE, 0.8) });
          if (!fine) continue;
          for (const [y, d] of [[1.4, 7.4], [8.2, 18.8]]) { inlays(f, 0.6, L / 2 - 2, y, d, 2); inlays(f, L / 2 + 2, L - 0.6, y, d, 2); }
          p.quad(f(0, 7.4, 0.2), f(L, 7.4, 0.2), f(L, 8.2, 0.2), f(0, 8.2, 0.2), PINK);
          arcade(p, f, { u0: L / 2 - 2, u1: L / 2 + 2, n: 1, y0: 8, y1: 19.4, w: 0.05, open: 0.45,
            sill: 9, spring: 15.6, rise: 1.6, color: WHITE, low: WHITE, dark: WINDOW });
          arcade(p, g, { n: 1, y0: 25.6, y1: 31.6, open: 0.24, sill: 26.8, spring: 29.6, rise: 0.9, color: WHITE, dark: WINDOW });
          band(p, g, { y0: 31.6, y1: 32.6, out: 0.7, color: "#e9dfca" });
          const rise = (u, y, w) => f(u, y, w);    // contrafforti spioventi fra le cappelle
          for (const s of [-0.5, 0.5]) p.quad(rise(s, 21.4, 0), rise(s, 24.4, -1), g(s, 29.6), g(s, 25.6), "#d9d0bd");
          p.quad(rise(-0.5, 24.4, -1), rise(0.5, 24.4, -1), g(0.5, 29.6), g(-0.5, 29.6), "#b9714f");
        }
        dome(p, { y: 32.6, n: 8, profile: pointed(11.6, 0.6, 9.6, 0.15, fine ? 4 : 2), panel: "#b06c54", low: "#845040", faces: [-2, -1, 0, 1, 2] });
        // il braccio che lega la tribuna al tamburo
        for (const s of [-1, 1]) p.quad([s * 11.4, 25, 4], [s * 11.4, 25, -8], [s * 11.4, 34, -8], [s * 11.4, 34, 4], WHITE);
        p.quad([-11.4, 33, 4], [11.4, 33, 4], [11.4, 34, -8], [-11.4, 34, -8], TILE);
      });
    });
    // sagrestie sulle diagonali, col terrazzo, e sopra le tribunette semicircolari dal tetto a cono
    prism(p, round(35.4, 35.4, 8), 0, 24, { color: WHITE, low: shade(WHITE, 0.62), top: "#b7a48a" });
    if (fine) sides(8, 35.4).forEach((f, k) => {
      if (k % 2) for (const [y, d] of [[1.4, 7.4], [8.4, 14.6], [15.6, 21.6]]) inlays(f, 4, f.span - 4, y, d, 6);
      if (k % 2) band(p, f, { y0: 22.4, y1: 24, out: 0.9, color: "#e9dfca" });
    });
    for (const k of [1, 3, 5, 7]) p.within(moved(0, 0, 0, k * TAU / 8), () => {
      const f = Object.assign((u, y, w = 0) => { const a = (u - 0.5) * Math.PI; return [(6.4 + w) * Math.sin(a), y, 24.8 + (6.4 + w) * Math.cos(a)]; }, { span: 1 });
      const q = fine ? 10 : 4;
      arcade(p, f, { n: 5, y0: 24, y1: 33.4, open: fine ? 0.5 : 0.4, sill: 26.4, spring: 30, rise: fine ? 0.95 : 0, color: WHITE, dark: "#a3937c", skip: k => !fine && k % 2 });
      if (fine) band(p, f, { n: q, y0: 32.4, y1: 33.6, out: 0.8, color: "#e9dfca" });
      for (let i = 0; i < q; i++) p.tri(f(i / q, 33.5, 0.9), f((i + 1) / q, 33.5, 0.9), [0, 39.6, 24.6], [shade(TILE, 0.76), shade(TILE, 0.76), TILE]);
    });
    // attacco della navata: navate laterali col tetto a una falda, nave maggiore con gli occhi e il tetto a capanna
    const w = m.larghezza_navata_m / 2, x0 = -57.5, x1 = -21, v = 10.8;
    box(p, [x0, x1], [0, 23.4], [-w, w], WHITE, { low: shade(WHITE, 0.62), top: null });
    box(p, [x0, x1], [23.4, 37], [-v, v], WHITE, { low: shade(WHITE, 0.85), top: null });
    for (const s of [-1, 1]) {
      const f = s > 0 ? line([x0, w], [x1, w]) : line([x1, -w], [x0, -w]), g = s > 0 ? line([x0, v], [x1, v]) : line([x1, -v], [x0, -v]);
      p.quad([x0, 23.6, s * (w + 0.7)], [x1, 23.6, s * (w + 0.7)], [x1, 28, s * v], [x0, 28, s * v], [shade(TILE, 0.76), shade(TILE, 0.76), TILE, TILE]);
      p.tri([x0, 23.4, s * w], [x0, 23.4, s * v], [x0, 28, s * v], WHITE);
      for (const x of fine ? [-48.5, -31] : [-40]) { const u = s > 0 ? x - x0 : x1 - x; if (fine) disc(p, g, u, 32.8, 3, "#d8c6a6", 0.2, seg); disc(p, g, u, 32.8, 2.1, WINDOW, 0.3, seg); }
      if (!fine) continue;
      for (const [y, d] of [[1.4, 7.4], [8.4, 14.6], [15.6, 21.4]]) inlays(f, 0.5, f.span - 0.5, y, d, 12);
      p.quad(f(0, 7.5, 0.2), f(f.span, 7.5, 0.2), f(f.span, 8.3, 0.2), f(0, 8.3, 0.2), PINK);
      band(p, f, { y0: 22, y1: 23.5, out: 1, color: "#e9dfca" });
      band(p, g, { y0: 36, y1: 37.1, out: 0.9, color: "#e9dfca" });
      for (const x of [-52, -40]) {
        const u = s > 0 ? x - x0 : x1 - x;
        arcade(p, f, { u0: u - 2.4, u1: u + 2.4, n: 1, y0: 8, y1: 21, w: 0.2, open: 0.42, sill: 9, spring: 16.6, rise: 1.6,
          color: WHITE, low: WHITE, dark: WINDOW });
      }
    }
    if (fine) {
      const low = line([x0, -w], [x0, w]), high = line([x0, -v], [x0, v]);
      for (const [f, y, d, count] of [[low, 1.4, 11, 9], [low, 12.4, 22, 9], [high, 24.6, 35, 5]]) inlays(f, 0.6, f.span - 0.6, y, d, count);
    }
    roof(p, [x0, -16], [-v - 1, v + 1], [37, 43.2], { axis: "x", color: shade(TILE, 0.98), wall: WHITE });
  }),

  // Tempio di Nettuno a Paestum: lungo e basso sul prato, colonne grosse e fitte, trabeazione intera su tutti i lati, senza tetto;
  // dentro, senza muri, due file di sette colonne su due ordini. Girato per mostrare il fianco di quattordici colonne.
  Q453634: work("tempio-di-nettuno-a-paestum", {
    lunghezza_m: 59.9, larghezza_m: 24.3, colonne_fronte: 6, colonne_fianco: 14, altezza_colonne_m: 8.88, diametro_colonne_m: 2.09,
    gradini: 3, colonne_per_fila_interna: 7, ordini_interni: 2,
  }, (p, fine, m) => {
    const STONE = "#e6c89e", INNER = "#f2dab4";
    p.within(moved(0, 0, 0, 0.3), () => {
      const S = doric(p, fine, { L: m.lunghezza_m, W: m.larghezza_m, nx: m.colonne_fianco, nz: m.colonne_fronte, steps: m.gradini, step: 0.5, tread: 0.5,
        h: m.altezza_colonne_m, r0: m.diametro_colonne_m / 2, r1: 0.775, beam: [1.2, 1.7, 1], gable: 3.4, stone: STONE, flutes: 12 });
      // cella senza muri: ne resta il filo di base, scuro; in piedi le ante, le due colonne ai capi e le due file interne
      const [cx, cz] = [22.6, 6.7], n = m.colonne_per_fila_interna, y1 = S + 0.5 + 6.05, y2 = y1 + 0.9, y3 = y2 + 3.3, FLOOR = shade(STONE, 0.5);
      box(p, [-cx + 1, cx - 1], [S, S + 0.5], [-cz + 0.5, cz - 0.5], FLOOR, { top: FLOOR });
      if (fine) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
        const [a, b] = [k, k + 1].map(v => -cx + 2 * cx * v / 9);
        box(p, [a, b], [S, S + 0.55 + jitter(k * 5 + s) * 0.45], [s * cz - 0.55, s * cz + 0.55], shade(STONE, 0.82));
      }
      for (const s of [-1, 1]) {
        for (const q of [-1, 1]) box(p, [s * cx - 1, s * cx + 1], [S, S + 8.6], [q * cz - 0.6, q * cz + 0.6], STONE);
        for (const q of [-1, 1]) column(p, s * cx, q * 2.3, { y0: S, y1: S + 8.6, r0: 0.95, r1: 0.72, n: fine ? 10 : 4, flute: fine ? 0.78 : 1, cap: fine ? [1.15, 0.5,
          0.4] : null, color: STONE });
        box(p, [s * cx - 0.75, s * cx + 0.75], [S + 8.6, S + 10], [-cz - 0.6, cz + 0.6], STONE);
        box(p, [-15.5, 15.5], [y1, y2], [s * 2.6 - 0.55, s * 2.6 + 0.55], INNER);
        for (let k = 0; k < n; k++) {
          const x = -14.7 + 29.4 * k / (n - 1);
          column(p, x, s * 2.6, { y0: S + 0.5, y1, r0: 0.72, r1: 0.52, n: fine ? 10 : 3, flute: fine ? 0.8 : 1, cap: fine ? [0.85, 0.3, 0.3] : null, color: INNER });
          if (k > 0 && k < n - 1 && (fine || k % 2)) column(p, x, s * 2.6, { y0: y2, y1: y3, r0: 0.47, r1: 0.36, n: fine ? 8 : 3, flute: fine ? 0.8 : 1, cap: fine ? [0.55,
            0.2, 0.2] : null, color: INNER });
        }
        box(p, [-10.4, 10.4], [y3, y3 + 0.7], [s * 2.6 - 0.4, s * 2.6 + 0.4], INNER);
      }
    });
  }, { turned: true }),

  // Tempio della Concordia: più piccolo e dorato, alto sul ciglio di roccia; la cella è in piedi, forata da sei arcate per lato
  // quando diventò chiesa, e sui fianchi resta quasi solo l'architrave. Girato con la fronte verso la vista predefinita.
  Q3983202: work("tempio-della-concordia-ad-agrigento", {
    lunghezza_m: 39.42, larghezza_m: 16.92, colonne_fronte: 6, colonne_fianco: 13, altezza_colonne_m: 6.67, gradini: 4,
    cella_lunga_m: 28.36, cella_larga_m: 9.4, arcate_della_cella: 12, altezza_m: 13.48,
  }, (p, fine, m) => {
    const STONE = "#dc9a4c", ROCK = "#c08e5c", CRAG = 4.2;
    p.within(moved(0, CRAG, 0, -1.2), () => {
      const step = 0.55, beam = [1.05, 1.05, 0.5], gable = m.altezza_m - m.gradini * step - m.altezza_colonne_m - beam[0] - beam[1] - beam[2];
      const S = doric(p, fine, { L: m.lunghezza_m, W: m.larghezza_m, nx: m.colonne_fianco, nz: m.colonne_fronte, steps: m.gradini, step, tread: 0.55,
        h: m.altezza_colonne_m, r0: 0.71, r1: 0.55, beam, gable, stone: STONE, flutes: 10, torn: true });
      // il ciglio di roccia: balze irregolari dal prato al piede dei gradini, lette su ventiquattro punti del loro contorno
      const X = m.lunghezza_m / 2 + 1.65, Z = m.larghezza_m / 2 + 1.65;
      const foot = faces([-X, X], [-Z, Z]), rim = [[foot.s, 8], [foot.e, 4], [foot.n, 8], [foot.w, 4]].flatMap(([f, c]) => Array.from({ length: c }, (_, k) => {
        const [x, , z] = f(k / c * f.span, 0), [a, , b] = f(0, 0, 1), [u, , v] = f(0, 0);           // k = 0 è uno spigolo: là esce in diagonale
        return { x, z, dx: k ? a - u : Math.sign(x) * 0.6, dz: k ? b - v : Math.sign(z) * 0.6, mid: k > 0 };
      })).filter((_, k) => fine || k % 2 === 0), n = rim.length;
      const rows = fine ? [[4.4, 0], [3.6, 1.5], [2.7, 1.8], [2, 3.1], [1, 3.4], [0.5, CRAG], [-0.2, CRAG]] : [[4.4, 0], [2.7, 1.8], [-0.2, CRAG]];
      const tier = rows.map(([d, y], j) => rim.map((q, k) => {
        const i = fine ? k : 2 * k, out = d > 0.5 ? d * (q.mid ? 0.85 + jitter(i * 7) * 0.7 : 0.8) : d;
        return [q.x + q.dx * out, y - CRAG + (d > 0.5 && y ? (jitter(i * 5 + j) - 0.5) * 0.6 : 0), q.z + q.dz * out];
      }));
      for (let j = 0; j + 1 < tier.length; j++) for (let k = 0; k < n; k++) {
        const flat = fine && j % 2, tone = shade(ROCK, (flat ? 1.05 : 0.8) + jitter(k * 11 + j * 5) * 0.25), i = (k + 1) % n;
        p.quad(tier[j][k], tier[j][i], tier[j + 1][i], tier[j + 1][k], [shade(tone, 0.85), shade(tone, 0.85), tone, tone]);
      }
      const [cx, cz] = [m.cella_lunga_m / 2, m.cella_larga_m / 2], top = S + 7.6, WALL = shade(STONE, 1.08), half = m.arcate_della_cella / 2;
      const f = faces([-cx, cx], [-cz, cz]);
      plate(p, [[-cx, cz], [cx, cz], [cx, -cz], [-cx, -cz]], S + 0.05, shade(STONE, 0.5));
      for (const g of [f.s, f.n]) {
        if (fine) openwork(p, g, { u0: 4.4, u1: g.span - 4.4, n: half, y0: S, y1: top, open: 0.5, spring: S + 2.9, rise: 0.82, seg: 6, thick: 0.8, color: WALL });
        else arcade(p, g, { u0: 4.4, u1: g.span - 4.4, n: half, y0: S, y1: top, open: 0.5, spring: S + 3.6, color: WALL, dark: "#6b4a2a" });
        for (const [a, b] of [[0, 4.4], [g.span - 4.4, g.span]]) wall(p, g, { u0: a, u1: b, y0: S, y1: top, color: WALL });
      }
      for (const s of [-1, 1]) {
        // testate della cella: il muro col vano della porta e il suo frontoncino, più avanti due colonne fra le ante
        const x = s * (cx - 4.4), g = s > 0 ? line([x, cz], [x, -cz]) : line([x, -cz], [x, cz]);
        if (fine) openwork(p, g, { n: 1, y0: S, y1: top, open: 0.3, spring: S + 5.4, rise: 0, thick: 1, color: WALL });
        else arcade(p, g, { n: 1, y0: S, y1: top, open: 0.3, spring: S + 5.4, color: WALL, dark: "#6b4a2a" });
        p.tri(g(0, top), g(g.span, top), g(cz, top + 1.7), WALL);
        for (const q of [-1, 1]) {
          box(p, [s * (cx - 0.5) - 0.5, s * (cx - 0.5) + 0.5], [S, top], [q * (cz - 0.5) - 0.5, q * (cz - 0.5) + 0.5], shade(STONE, 1.02));
          column(p, s * (cx - 0.5), q * 1.6, { y0: S, y1: top - 1.4, r0: 0.62, r1: 0.48, n: fine ? 8 : 4, flute: fine ? 0.78 : 1, cap: fine ? [0.75, 0.35, 0.3] : null,
            color: STONE });
        }
        box(p, [s * (cx - 0.5) - 0.5, s * (cx - 0.5) + 0.5], [top - 1.4, top], [-cz, cz], STONE);
      }
    });
  }, { turned: true }),

  // Arena di Verona: anello di due ordini di arcate, la cavea intera a gradoni coi vomitori e, staccate davanti, le quattro
  // arcate su tre ordini dell'«Ala», unico resto dell'anello esterno. Girata perché l'Ala stia verso la vista predefinita.
  Q641556: work("arena-di-verona", {
    anello_lungo_m: 138, anello_largo_m: 109, altezza_anello_m: 19.5, asse_maggiore_m: 152.43, asse_minore_m: 123.23, altezza_ala_m: 32,
    arcate: 72, arcate_ala: 4, arena_lunga_m: 75.68, arena_larga_m: 44.43, vomitori: 64,
  }, (p, fine, m) => {
    const PINK = "#dfae90", PALE = "#f0d6bd", SEAT = "#ecd6be", BRICK = "#b98a6d", N = m.arcate, H = m.altezza_anello_m, BAY = 1 / N;
    const f = ring(m.anello_lungo_m / 2, m.anello_largo_m / 2), out = ring(m.asse_maggiore_m / 2, m.asse_minore_m / 2);
    // ordini dell'Ala: base, cima, soglia, altezza dell'arco; nell'anello il secondo finisce prima, sotto una fascia di mattoni
    const ORDERS = [[0, 10.2, 0, 7.1], [10.2, 20.5, 11.8, 6.3], [20.5, m.altezza_ala_m - 1.2, 21.8, 4.5]], TOP = H - 0.9;
    p.within(moved(0, 0, 0, 2.75), () => {
      for (const [y0, y1, sill, tall] of [ORDERS[0], [ORDERS[1][0], TOP, ...ORDERS[1].slice(2)]]) {
        if (fine) {
          arcade(p, f, { n: N, y0, y1, open: 0.6, sill, spring: sill + tall - 1.7, rise: 1.7, seg: 4, depth: y0 ? 1.9 : 4, color: y0 ? "#d3a88c" : PINK, low: shade(PINK, 0.8),
            dark: "#3a2a20" });
          band(p, f, { n: N, y0: y1 - (y0 ? 0.4 : 0.9), y1, out: 0.7, color: PALE });
        } else arcade(p, f, { n: N / 2, y0, y1, open: 0.5, sill, spring: sill + tall, color: y0 ? "#d3a88c" : PINK, dark: "#8a6650" });
      }
      const n = fine ? 48 : 18, top = 1.6;
      sweep(p, f, { n, profile: [[0, TOP], [0, H], [-top, H], [-top, H - 1.1]], colors: [[shade(BRICK, 0.95), PINK], PALE, shade(PINK, 0.8)] });
      // cavea: fasce di gradoni dal podio al parapetto; ogni fascia è scura al piede e chiara in cima
      const arena = [m.arena_lunga_m / 2, m.arena_larga_m / 2], rim = [m.anello_lungo_m / 2 - top, m.anello_largo_m / 2 - top], FOOT = 1.53;
      const at = (u, t, lift = 0) => {
        const [a, b] = arena.map((v, k) => v + (rim[k] - v) * t);
        return [a * Math.sin(u * TAU), FOOT + 0.4 + (H - 1.5 - FOOT) * t + lift, b * Math.cos(u * TAU)];
      };
      const rows = fine ? 15 : 3;
      for (let j = 0; j < rows; j++) for (let k = 0; k < n; k++) {
        const [a, b, u, v] = [j / rows, (j + 1) / rows, k / n, (k + 1) / n], walk = fine && j % 4 === 3, c = walk ? shade(SEAT, 0.92) : SEAT;
        p.quad(at(u, a), at(v, a), at(v, b), at(u, b), [shade(c, 0.62), shade(c, 0.62), c, c]);
      }
      if (fine) for (let r = 0; r < 4; r++) for (let k = 0; k < m.vomitori / 4; k++) {     // vomitori
        const u = (k + (r % 2 ? 0.5 : 0.25)) / (m.vomitori / 4), t = 0.2 + r * 0.22, d = 0.0035;
        p.quad(at(u - d, t, 0.25), at(u + d, t, 0.25), at(u + d, t + 0.05, 0.35), at(u - d, t + 0.05, 0.35), "#46362b");
      }
      sweep(p, ring(...arena), { n, profile: [[0, 0.4], [0, FOOT + 0.4]], colors: [["#8d7763", SEAT]] });
      plate(p, round(...arena, n), 0.5, "#d9bb8c");
      // l'Ala
      const c = 0.635, [u0, u1] = [c - m.arcate_ala / 2 * BAY, c + m.arcate_ala / 2 * BAY], WING = "#ecccb4";
      for (const [y0, y1, sill, tall] of ORDERS) {
        if (!fine) { arcade(p, out, { u0, u1, n: m.arcate_ala, y0, y1, open: 0.5, sill, spring: sill + tall, color: WING, dark: "#5a4334" });
          wall(p, out, { u0, u1, y0, y1, w: -2.6, color: WING }); }
        else openwork(p, out, { u0, u1, n: m.arcate_ala, y0, y1, open: 0.6, sill, spring: sill + tall - 1.8, rise: 1.8, seg: 8, thick: 2.6, color: y0 ? WING : shade(WING,
          0.95), low: shade(WING, 0.86) });
        for (const u of [u0, u1]) p.quad(out(u, y0), out(u, y1), out(u, y1, -2.6), out(u, y0, -2.6), shade(WING, 0.88));
        if (!fine) continue;
        for (let k = 0; k <= m.arcate_ala; k++) { const u = u0 + k * BAY, d = 0.0011; pane(p, out, u + (k ? (k === m.arcate_ala ? -d : 0) : d), d, y0, y1 - 1, PALE, 0.35); }
        band(p, out, { u0, u1, n: m.arcate_ala, y0: y1 - 1, y1, out: 1, color: PALE });
      }
      sweep(p, out, { u0, u1, n: m.arcate_ala, profile: [[0.6, m.altezza_ala_m - 1.2], [0.6, m.altezza_ala_m], [-2.6, m.altezza_ala_m], [-2.6, m.altezza_ala_m - 1.2]],
        colors: [PALE, "#f6e8d8", shade(WING, 0.8)] });
      // il muro che la lega all'anello, al primo ordine
      for (const u of [u0 + BAY * 0.12, u1 - BAY * 0.12]) p.quad(out(u, 0, -2), out(u, 10, -2), f(u, 10, -0.5), f(u, 0, -0.5), shade(BRICK, 0.95));
    });
  }, { turned: true }),

  // Pantheon: rotonda di mattoni con tre cornici, calotta bassa a gradoni con l'occhio aperto, e davanti il pronao di otto
  // colonne col frontone. Quello vero guarda a nord: il modello è girato verso la vista predefinita.
  Q99309: work("pantheon", {
    altezza_m: 45.6, diametro_m: 54.5, lunghezza_m: 84, altezza_rotonda_m: 30.12, anelli_della_cupola: 7, occhio_m: 9,
    colonne_fronte: 8, colonne: 16, altezza_ordine_m: 14.15, pronao_largo_m: 34.2, pronao_profondo_m: 15.62,
  }, (p, fine, m) => {
    const BRICK = "#b98263", MARBLE = "#e6dbc4", GREY = "#b4b1aa", ROSE = "#c99c86", SHELL = "#bdb8ac", R = m.diametro_m / 2, D = m.altezza_rotonda_m, n = fine ? 40 : 14;
    const cz = R - m.lunghezza_m / 2, front = m.lunghezza_m / 2, back = front - m.pronao_profondo_m, half = m.pronao_largo_m / 2, FLOOR = 1.32;
    p.within(moved(0, 0, 0, 0.42), () => {
      p.within(moved(0, 0, cz), () => {
        const f = ring(R - 0.7), zones = [0, 12.9, 21.7, D];
        zones.slice(1).forEach((y1, k) => {
          const y0 = zones[k], c = shade(BRICK, 0.94 + k * 0.05);
          wall(p, f, { n, y0, y1: y1 - 0.9, color: c, low: shade(c, k ? 0.86 : 0.72) });
          band(p, f, { n, y0: y1 - 0.9, y1, out: fine ? 0.7 : 0.5, color: "#dccbb0" });
          if (fine && k) for (let i = 0; i < 16; i++) ghiera(p, f, (i + 0.5) / 16, 0.019, y1 - 5.6, { rise: 3.2, edge: 0.0045, lift: 0.8, seg: 6, color: shade(BRICK, 0.66),
            w: 0.2 });
          if (fine && k) for (let i = 0; i < 8; i++) pane(p, f, (i + 0.5) / 8 + 0.0625, 0.0035, y1 - 5.4, y1 - 3.4, WINDOW, 0.12);
        });
        // calotta: gli anelli a gradoni, poi la sfera liscia fino all'occhio
        const eye = m.occhio_m / 2, steps = fine ? m.anelli_della_cupola : 2, Y = 21.72, S = Math.hypot(eye, m.altezza_m - Y), r1 = 17.6, y1 = Y + Math.sqrt(S * S - r1 * r1);
        const prof = [[R - 0.7, D]], tones = [shade(SHELL, 0.82)];
        for (let k = 0; k < steps; k++) {
          const r = 25.3 - (25.3 - r1) * k / steps, y = D + (y1 - D) * k / steps, up = D + (y1 - D) * (k + 1) / steps;
          prof.push([r, y], [r, up]); tones.push([shade(SHELL, 0.62), shade(SHELL, 0.8)], shade(SHELL, 1.04));
        }
        const cap = fine ? 5 : 2;
        for (let k = 0; k <= cap; k++) { const r = r1 + (eye - r1) * k / cap; prof.push([r, Y + Math.sqrt(S * S - r * r)]); tones.push(mix(SHELL, "#d6d2c6", k / cap)); }
        prof.push([eye, m.altezza_m - 1.8]);
        sweep(p, ring(0), { n, profile: prof, colors: [...tones.slice(0, prof.length - 2), "#5a5248"] });
        plate(p, round(eye, eye, 12), m.altezza_m - 1.8, "#241c16");
      });
      // avancorpo di mattoni, alto quanto la rotonda, col frontone che ripete quello del pronao
      const bx = half - 0.6, bz = [cz + 17, back], TOP = D + 0.6;
      box(p, [-bx, bx], [0, TOP - 0.9], bz, BRICK, { low: shade(BRICK, 0.72), top: null });
      frame(p, [-bx - 0.7, bx + 0.7], [bz[0] - 0.7, bz[1] + 0.7], [TOP - 0.9, TOP], 1.4, "#dccbb0", { inner: null });
      plate(p, [[-bx, bz[1]], [bx, bz[1]], [bx, bz[0]], [-bx, bz[0]]], TOP - 0.1, "#c2b49c");
      const g = faces([-bx, bx], bz);
      if (fine) for (const f of [g.e, g.w]) for (const y of [12, 20.8]) band(p, f, { y0: y, y1: y + 0.9, out: 0.7, color: "#dccbb0" });
      if (fine) for (const f of [g.e, g.w]) wall(p, f, { u0: f === g.e ? 0 : f.span - 5, u1: f === g.e ? 5 : f.span, y0: 0, y1: 12, w: 0.12, color: MARBLE });
      // pronao: gradini, sedici colonne, trabeazione con l'iscrizione, frontone e tetto
      const steps = fine ? 5 : 1;
      for (let k = 0; k < steps; k++) box(p, [-half, half], [k * FLOOR / steps, (k + 1) * FLOOR / steps], [back, front - 0.35 * k], "#d8cdb8", { low: "#a89d88" });
      const cy = FLOOR + m.altezza_ordine_m, r = 0.743, x0 = half - 1.2, z0 = front - 2.6;
      const post = (i, row, color) => {
        const x = -x0 + 2 * x0 * i / (m.colonne_fronte - 1), z = z0 - row * 4.5;
        if (!fine) { column(p, x, z, { y0: FLOOR, y1: cy, r0: r * 1.1, n: 4, flute: 1, color }); return; }
        drum(p, { x, z, n: 8, r0: r * 1.4, r1: r * 1.2, y0: FLOOR, y1: FLOOR + 0.6, color: MARBLE });
        column(p, x, z, { y0: FLOOR + 0.6, y1: cy - 1.7, r0: r, r1: r * 0.87, n: 8, flute: 0.94, color });
        drum(p, { x, z, n: 8, r0: r * 0.87, r1: r * 1.5, y0: cy - 1.7, y1: cy, color: MARBLE, low: shade(MARBLE, 0.8), top: null });
      };
      for (let i = 0; i < m.colonne_fronte; i++) post(i, 0, GREY);
      const rest = (m.colonne - m.colonne_fronte) / 2;
      for (const row of [1, 2]) for (let i = 0; i < rest; i++) post([0, 2, 5, 7][i], row, ROSE);
      const ez = [back, z0 + 0.8], ex = x0 + 0.8, E = cy + 3.2;
      box(p, [-ex, ex], [cy, E - 0.8], ez, MARBLE, { low: shade(MARBLE, 0.92), top: null });
      box(p, [-ex - 0.9, ex + 0.9], [E - 0.8, E], [ez[0], ez[1] + 0.9], shade(MARBLE, 1.04), { low: shade(MARBLE, 0.75) });
      const f = line([-ex - 0.9, ez[1]], [ex + 0.9, ez[1]]), rise = 8.4;
      pediment(p, f, 0, f.span, E, rise, { color: MARBLE, edge: 1.1, out: 0.9, field: "#cfc4ae" });
      for (const s of [-1, 1]) p.quad([s * (ex + 0.9), E - 0.15, ez[0]], [s * (ex + 0.9), E - 0.15, ez[1]], [0, E + rise - 0.15, ez[1]], [0, E + rise - 0.15, ez[0]],
        [shade("#c0a88c", 0.82), shade("#c0a88c", 0.82), "#c0a88c", "#c0a88c"]);
      if (fine) {
        // iscrizione di Agrippa sul fregio: una tacca per lettera
        [..."M AGRIPPA L F COS TERTIVM FECIT"].forEach((c, k, all) => { if (c !== " ") pane(p, f, f.span / 2 + (k - all.length / 2 + 0.5) * 0.84, c === "I" ? 0.12 : 0.27,
          cy + 0.9, cy + 1.95, "#4a3d2e", 0.1); });
        const upper = line([-bx, back], [bx, back]);
        pediment(p, upper, 0.6, upper.span - 0.6, E + 1.2, 9.4, { color: "#d2bda0", edge: 0.7, out: 0.35, field: BRICK });
      }
      // fondo del pronao: la porta di bronzo fra i due nicchioni
      const h = line([-bx, back], [bx, back]);
      wall(p, h, { y0: FLOOR, y1: cy, w: 0.1, color: "#9c8a76", low: "#7a6a59" });
      pane(p, h, h.span / 2, 2.9, FLOOR, 11.6, MARBLE, 0.2); pane(p, h, h.span / 2, 2.225, FLOOR, FLOOR + 7.53, "#3c4a3e", 0.3);
      if (fine) for (const s of [-1, 1]) light(p, h, h.span / 2 + s * 10.4, 2.7, FLOOR, 9.4, { color: "#5c4c3e", w: 0.2 });
    });
  }, { turned: true }),

  // Sant'Apollinare in Classe: lunga basilica di mattoni col nartece a ovest, dodici finestre per lato, l'abside a più lati fra
  // due cappelle a est e, a nord, il campanile rotondo con le finestre che salendo passano da una a tre luci. Girata con la
  // facciata verso la vista predefinita, perché il campanile stia libero di fianco alla navata; in capo al nartece, a nord, il
  // corpo a due piani col frontone.
  Q744552: work("basilica-di-sant-apollinare-in-classe", {
    lunghezza_m: 49.5, larghezza_m: 32, finestre_per_lato: 12, luci_della_trifora: 3, absidi: 3, altezza_campanile_m: 38.2,
    diametro_campanile_m: 9.6,
  }, (p, fine, m) => {
    const BRICK = "#dcb28c", PALE = "#f3e0c4", X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, nave = 8.1, EAVE = 19, RIDGE = 22, AISLE = 8.6, HIGH = 12,
      n = m.finestre_per_lato;
    const tile = "#b9714f", rows = fine ? 28 : 1, DARK = shade(BRICK, 0.6);
    p.within(moved(0, 0, 0, 1), () => p.within(moved(1, 0, 5), () => {
      // navate laterali, navata maggiore e le testate rialzate
      box(p, [-X, X], [0, AISLE], [-Z, Z], BRICK, { low: shade(BRICK, 0.68), top: null });
      hall(p, [-X, X], [-nave, nave], [AISLE, EAVE, RIDGE], { color: BRICK, low: shade(BRICK, 0.9), tile, strips: rows, eave: 0.7 });
      for (const s of [-1, 1]) {
        tiled(p, [-X - 0.3, AISLE - 0.2, s * (Z + 0.6)], [X + 0.3, AISLE - 0.2, s * (Z + 0.6)], [X + 0.3, HIGH, s * nave], [-X - 0.3, HIGH, s * nave], rows, tile);
        for (const x of [-X, X]) p.tri([x, AISLE, s * Z], [x, AISLE, s * nave], [x, HIGH, s * nave], BRICK);
        for (const x of [-X, X]) {
          const [a, b] = [x - 0.5, x + 0.5];
          box(p, [a, b], [EAVE - 0.4, EAVE + 1.4], [s * nave - 0.7, s * nave + 0.7], PALE);
        }
        const g = faces([-X, X], [-nave, nave]), f = faces([-X, X], [-Z, Z]), [up, low] = s > 0 ? [g.s, f.s] : [g.n, f.n];
        wall(p, low, { y0: AISLE - 0.9, y1: AISLE - 0.2, w: 0.06, color: DARK });
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5) / n * up.span;
          if (fine) {
            light(p, up, u, 0.95, 13.6, 15.9, { frame: PALE, edge: 0.5, w: 0.08 });
            light(p, low, u, 0.75, 3.8, 5.6, { frame: PALE, edge: 0.4, w: 0.08, seg: 3 });
          } else { pane(p, up, u, 1, 13.6, 16.7, WINDOW); if (k % 2) pane(p, low, u, 0.9, 3.8, 6.2, WINDOW); }
        }
      }
      for (const s of [-1, 1]) cross(p, [s * X, 0], RIDGE - 0.2, RIDGE + 2.4, "#6e6a60", 0.6);
      // facciata: la trifora e il nartece coi portici
      const w = line([-X, -nave], [-X, nave]);
      for (let k = 0; k < m.luci_della_trifora; k++) light(p, w, nave + (k - 1) * 2.5, fine ? 1.05 : 1, 12.9, 15.2, { frame: fine ? PALE : null, edge: 0.18,
        seg: fine ? 5 : 2, w: 0.12 });
      const [n0, n1] = [-X - 7.5, -X], nz = Z, NH = 7.4;
      box(p, [n0, n1], [0, NH], [-nz, nz], shade(BRICK, 1.03), { low: shade(BRICK, 0.7), top: null });
      p.quad([n0 - 0.5, NH - 0.2, -nz - 0.4], [n0 - 0.5, NH - 0.2, nz + 0.4], [n1, 9.6, nz + 0.4], [n1, 9.6, -nz - 0.4], [shade(tile, 0.82), shade(tile, 0.82), tile, tile]);
      for (const s of [-1, 1]) p.tri([n0, NH, s * nz], [n1, NH, s * nz], [n1, 9.6, s * nz], BRICK);
      const v = line([n0, -nz], [n0, nz]), mid = v.span / 2;
      light(p, v, mid, 1.9, 0, 3.6, { color: "#4d3526", frame: fine ? PALE : null });
      for (const s of [-1, 1]) {
        light(p, v, mid + s * 4.7, 0.8, 2.8, 5, { frame: fine ? PALE : null });
        if (fine) for (let k = 0; k < 3; k++) light(p, v, mid + s * (9.4 + k * 2.3), 0.95, 2.6, 4.6, { color: "#5a4030", frame: "#efe2cf", edge: 0.14 });
      }
      // corpo a due piani in capo al nartece: tre arcate chiuse e, sopra, la bifora
      const tall = [[n0 - 0.2, n0 + 9], [-nz - 10, -nz]], t = line([n0 - 0.2, -nz - 10], [n0 - 0.2, -nz]);
      hall(p, ...tall, [0, 12.4, 15.2], { color: BRICK, low: shade(BRICK, 0.7), tile, strips: fine ? 5 : 0, eave: 0.5 });
      for (const k of [-1, 0, 1]) light(p, t, 5 + k * 2.8, 0.95, 2.4, 5.2, { color: "#5a4030", frame: fine ? PALE : null, seg: fine ? 4 : 2 });
      for (const k of [-1, 1]) light(p, t, 5 + k * 0.8, 0.6, 8.9, 10.6, { frame: fine ? PALE : null, edge: 0.2, seg: fine ? 4 : 2 });
      // abside a più lati e le due cappelle con la loro absidiola
      const chapel = (cx, cz, r, high, tip, count, win) => {
        const lat = sides(10, r);
        p.within(moved(cx, 0, cz, TAU / 4), () => {
          for (const k of [8, 9, 0, 1, 2]) {
            const f = lat[k];
            wall(p, f, { y0: 0, y1: high, color: BRICK, low: shade(BRICK, 0.7) });
            if (fine) band(p, f, { y0: high - 0.5, y1: high, out: 0.35, color: PALE });
            p.tri(f(0, high, 0.4), f(f.span, high, 0.4), [0, tip, -1], [shade(tile, 0.8), shade(tile, 0.8), tile]);
            if (count) light(p, f, f.span / 2, win, high * 0.42, high * 0.62, { frame: fine ? PALE : null, seg: fine ? 4 : 2 });
          }
        });
      };
      chapel(X, 0, 7.3, 12.4, 15.4, 5, 0.85);
      for (const s of [-1, 1]) {
        hall(p, [X, X + 5.4], [s * 11.6 - 3.3, s * 11.6 + 3.3], [0, 5.8, 7.6], { color: BRICK, tile, over: 0.4 });
        chapel(X + 5.4, s * 11.6, 2.1, 4.4, 5.6, fine ? 1 : 0, 0.35);
      }
      // campanile rotondo: cornici fra un piano e l'altro, monofore, bifore, trifore
      const H = m.altezza_campanile_m, R = m.diametro_campanile_m / 2, tx = 13, tz = -Z - 10, q = fine ? 24 : 10;
      hall(p, [tx - 2.4, tx + 2.4], [tz + R - 0.4, -Z], [0, 4.6, 6], { axis: "z", color: BRICK, tile, low: shade(BRICK, 0.7), over: 0.3 });     // passaggio alla navata
      p.within(moved(tx, 0, tz), () => {
        const f = ring(R), levels = [[8.4, 1], [13.4, 1], [18.6, 2], [23.7, 3], [28.7, 3], [33.3, 3]], SHAFT = shade(BRICK, 1.04);
        drum(p, { n: q, r0: R + 1.2, r1: R, y0: 0, y1: 2.4, color: shade(BRICK, 0.92), top: null });
        sweep(p, f, { n: q, profile: [[0, 2.4], [0, 17], [0, H - 2.6]], colors: [[shade(BRICK, 0.85), SHAFT], [SHAFT, SHAFT]] });
        sweep(p, f, { n: q, profile: [[0, H - 2.6], [0.6, H - 2.4], [0.6, H - 1.9]], colors: PALE });
        drum(p, { n: q, r0: R + 0.95, r1: 0, y0: H - 1.9, y1: H - 0.5, color: tile });
        cross(p, [0, 0], H - 0.7, H, "#6e6a60");
        levels.forEach(([y, count], j) => {
          if (fine || j > 1) sweep(p, f, { n: q, profile: [[0, y - 1.3], [0.4, y - 1.2], [0.4, y - 0.7], [0, y - 0.6]].slice(0, fine ? 4 : 3),
            colors: [DARK, PALE, PALE].slice(0, fine ? 3 : 2) });
          for (let k = 0; k < (fine ? 6 : 5); k++) {
            const u = (k + 0.5) / (fine ? 6 : 5), step = 0.03;
            if (!fine) { if (j > 1) pane(p, f, u, 0.016 * count, y, y + 2.5, WINDOW, 0.4); continue; }
            pane(p, f, u, 0.015 * count + 0.0035, y - 0.2, y + 2.7, PALE, 0.1);
            for (let i = 0; i < count; i++) light(p, f, u + (i - (count - 1) / 2) * step, 0.0122, y, y + 1.9, { rise: 0.55, seg: 3, w: 0.2 });
          }
        });
      });
    }));
  }, { turned: true }),

  // Santa Maria Assunta ad Aquileia: basilica romanica di pietra chiara col transetto; a nord il campanile altissimo e isolato,
  // con la cella, il tamburo a otto lati e la cuspide di mattoni; davanti alla facciata il portico e il battistero. Girata perché
  // si vedano insieme la facciata e il fianco sud.
  Q810128: work("basilica-di-santa-maria-assunta-ad-aquileia", {
    lunghezza_m: 65.5, larghezza_m: 30, altezza_m: 23, altezza_campanile_m: 73, lati_del_battistero: 8, archi_per_lato_della_cella: 2,
    larghezza_transetto_m: 45, lato_campanile_m: 16.2,
  }, (p, fine, m) => {
    const STONE = "#e9dcc3", WHITE = "#f6efe0", X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, nave = 6.4, H = m.altezza_m;
    const tile = "#ae7059", LOW = shade(STONE, 0.78), DARK = shade(STONE, 0.6);
    const rows = fine ? 22 : 1, few = fine ? 14 : 0;
    p.within(moved(0, 0, 0, 0.5), () => p.within(moved(19, 0, 0), () => {
      // corpo delle navate, transetto e coro quadrato
      const t0 = 13, t1 = 24.5, E = 17.2, arm = m.larghezza_transetto_m / 2, f = faces([-X, t0], [-nave, nave]), g = faces([-X, t0], [-Z, Z]);
      hall(p, [-X, t0 + 5], [-nave, nave], [8, E, H], { color: STONE, tile, low: shade(STONE, 0.9), strips: rows, eave: 0.7 });
      box(p, [-X, t0], [0, 8], [-Z, Z], STONE, { low: LOW, top: null });
      for (const s of [-1, 1]) {
        tiled(p, [-X - 0.4, 7.7, s * (Z + 0.6)], [t0, 7.7, s * (Z + 0.6)], [t0, 12.2, s * nave], [-X - 0.4, 12.2, s * nave], rows, tile);
        p.tri([-X, 8, s * Z], [-X, 8, s * nave], [-X, 12.2, s * nave], STONE);
        const [up, low] = s > 0 ? [f.s, g.s] : [f.n, g.n], n = fine ? 9 : 5;
        wall(p, low, { y0: 7.1, y1: 7.7, w: 0.06, color: DARK });
        for (let k = 0; k < n; k++) {
          const u = (k + 0.5) / n * up.span;
          light(p, up, u, fine ? 0.65 : 0.9, 13.2, 15, { frame: fine ? WHITE : null, seg: fine ? 4 : 2, edge: 0.35 });
          light(p, low, u, fine ? 0.6 : 0.8, 3.4, 5.4, { frame: fine ? WHITE : null, edge: 0.3, seg: fine ? 3 : 2 });
          if (!fine) continue;
          for (let i = 0; i < 4; i++) light(p, up, (k + (i + 0.5) / 4) / n * up.span, 0.45, E - 1.75, E - 1.4, {     // archetti sotto la gronda
            seg: 3, rise: 0.4, color: shade(STONE, 0.72), w: 0.07 });
          const x = -X + (k + 1) / n * up.span - 0.5;                 // contrafforti della navata laterale
          if (k + 1 < n) { box(p, [x, x + 1], [0, 5.6], s > 0 ? [Z, Z + 1.7] : [-Z - 1.7, -Z], shade(STONE, 0.95), { low: LOW }); }
        }
      }
      hall(p, [t0, t1], [-arm, arm], [0, 15.6, 21], { axis: "z", color: STONE, tile, low: LOW, strips: few, eave: 0.7 });
      for (const f of [line([t0, arm], [t1, arm]), line([t1, -arm], [t0, -arm])]) {
        // sul timpano, che col tetto sporge di 0,6
        disc(p, f, f.span / 2, 16.8, 1.2, WINDOW, 0.75);
        for (const s of [-1, 1]) light(p, f, f.span / 2 + s * 2.6, fine ? 0.6 : 0.8, 8.6, 11.4, { frame: fine ? WHITE : null, edge: 0.3, seg: fine ? 4 : 2 });
        if (!fine) continue;
        disc(p, f, f.span / 2, 16.8, 1.7, WHITE, 0.68, 12);
        for (const u of [0.55, f.span - 0.55]) pane(p, f, u, 0.55, 0, 15.2, WHITE, 0.15);
      }
      hall(p, [t1, X], [-7.4, 7.4], [0, 14, 18.4], { color: STONE, tile, low: LOW, strips: few && 6, eave: 0.6 });
      for (const s of [-1, 1]) hall(p, [t1, X - 2.4], [s * 12.2 - 4.2, s * 12.2 + 4.2], [0, 8.4, 11], { color: shade(STONE, 0.97), tile, low: LOW, strips: few && 6 });
      if (fine) { const f = line([X, 7.4], [X, -7.4]); for (const k of [-1, 0, 1]) light(p, f, 7.4 + k * 3.8, 0.7, 5.5, 9, { frame: WHITE, edge: 0.3 }); }
      // facciata: l'oculo, la bifora, le lesene e i portali
      const w = line([-X, -nave], [-X, nave]);
      disc(p, w, nave, 18, fine ? 1.35 : 1.5, WINDOW, 0.78, fine ? 12 : 6);
      if (!fine) pane(p, w, nave, 1.5, 10.6, 13, WINDOW, 0.2);
      if (fine) {
        disc(p, w, nave, 18, 1.85, WHITE, 0.7, 14);
        light(p, w, nave, 2.1, 10.2, 12.6, { color: WHITE, w: 0.1 });
        for (const s of [-1, 1]) { light(p, w, nave + s * 0.85, 0.65, 10.6, 12.6, { w: 0.25 }); ghiera(p, w, nave + s * 4.4, 1.2, 12.4, { foot: 8.6, color: WHITE }); }
        for (const u of [0.45, w.span - 0.45]) pane(p, w, u, 0.45, 0, E, WHITE, 0.3);
        for (const s of [-1, 1]) light(p, line([-X, -Z], [-X, Z]), Z + s * 10.8, 0.6, 4.6, 6.6, { frame: WHITE, edge: 0.3 });
      }
      // portico di Massenzio, chiesa dei Pagani e battistero, in fila verso ovest
      hall(p, [-X - 9, -X], [-6, 6], [0, 6.4, 8.8], { axis: "z", color: WHITE, tile, low: shade(WHITE, 0.72) });
      const q = line([-X - 9, -6], [-X - 9, 6]);
      if (fine) for (const k of [-1, 1]) light(p, q, 6 + k * 4.3, 1.1, 0, 3, { color: "#5b4c3e" });
      for (const [f, u] of [[line([-X - 9, 6], [-X, 6]), 4.5], [line([-X, -6], [-X - 9, -6]), 4.5]]) light(p, f, u, 1.7, 0, 3.4, { color: "#5b4c3e" });
      hall(p, [-X - 22.6, -X - 9], [-2.75, 2.75], [0, 5.2, 7], { color: STONE, tile, low: LOW, over: 0.4 });
      const b = m.lati_del_battistero, br = 7.8, bx = -X - 30;
      drum(p, { x: bx, z: 0, n: b, r0: br, y0: 0, y1: 6.6, color: STONE, low: LOW, top: null });
      drum(p, { x: bx, z: 0, n: b, r0: br + 0.4, r1: 0, y0: 6.5, y1: 9.4, color: "#8d8a83", low: "#6f6d68" });
      if (fine) p.within(moved(bx, 0, 0), () => sides(b, br).forEach((f, k) => { if (k % 2) light(p, f, f.span / 2, 0.5, 3, 4.4, {}); }));
      // campanile: fusto rastremato di conci bianchi, cella con due archi per lato, tamburo e cuspide
      p.within(moved(-X + 26, 0, -39), () => {
        const T = m.altezza_campanile_m, A = 41.5, B = 51.4, C = 59.6, r2 = Math.SQRT2, foot = m.lato_campanile_m / 2 * r2, a = 7.5 * r2, c = 5.9 * r2;
        const rows = fine ? 9 : 1;
        drum(p, { n: 4, r0: foot, r1: foot - 0.4, y0: 0, y1: 2.6, color: WHITE });
        for (let j = 0; j < rows; j++) {
          const [s, t] = [j / rows, (j + 1) / rows], tone = shade(WHITE, 0.93 + jitter(j * 3) * 0.09);
          drum(p, { n: 4, r0: a + (c - a) * s, r1: a + (c - a) * t, y0: 2.6 + (A - 2.6) * s, y1: 2.6 + (A - 2.6) * t, color: tone, low: shade(tone, j ? 0.95 : 0.76),
            top: null });
        }
        faces([-5.9, 5.9], [-5.9, 5.9]).forEach((f, k) => {
          band(p, f, { u0: -0.6, u1: f.span + 0.6, y0: A - 0.6, y1: A + 0.4, out: 0.6, color: WHITE });
          if (fine) openwork(p, f, { u0: 1.1, u1: f.span - 1.1, n: m.archi_per_lato_della_cella, y0: A + 0.4, y1: B - 1, open: 0.66, sill: A + 1.4, spring: B - 4.4,
            rise: 1.6, seg: 6, thick: 1.2, color: WHITE, back: 0.4, top: null });
          else arcade(p, f, { u0: 1.1, u1: f.span - 1.1, n: m.archi_per_lato_della_cella, y0: A + 0.4, y1: B - 1, open: 0.6, sill: A + 1.6, spring: B - 3, color: WHITE,
            dark: "#4d4136" });
          for (const [u, v] of [[0, 1.1], [f.span - 1.1, f.span]]) wall(p, f, { u0: u, u1: v, y0: A + 0.4, y1: B - 1, color: WHITE });
          band(p, f, { u0: -0.8, u1: f.span + 0.8, y0: B - 1, y1: B, out: 0.8, color: "#f6f0e2" });
          if (!fine) return;
          for (const y of [12, 21, 30]) pane(p, f, f.span / 2, 0.28, y, y + 1.8, WINDOW, 1.95 - y * 0.041);
          if (k === 3) disc(p, f, f.span / 2, 37.4, 1.7, "#cfc3ac", 0.5, 12);
        });
        if (fine) { plate(p, [[-5, 5], [5, 5], [5, -5], [-5, -5]], A + 0.6, "#8d7f6b"); drum(p, { n: 6, r0: 1.4, r1: 0.6, y0: A + 4, y1: A + 6.4, color: "#6d7a66" }); }
        plate(p, [[-5.9, 5.9], [5.9, 5.9], [5.9, -5.9], [-5.9, -5.9]], B, "#d8ccb4");
        drum(p, { n: 8, r0: 5.6, y0: B, y1: C - 0.8, color: WHITE, low: shade(WHITE, 0.85), top: null });
        drum(p, { n: 8, r0: 6.1, y0: C - 0.8, y1: C, color: "#f6f0e2" });
        if (fine) sides(8, 5.6).forEach(f => ghiera(p, f, f.span / 2, 0.85, C - 3.4, { foot: B + 1, edge: 0.4, seg: 4, color: "#c3b79e" }));
        drum(p, { n: fine ? 16 : 8, r0: 5.7, r1: 0.25, y0: C, y1: T - 1.6, color: "#c0805f", low: "#9c6248" });
        cross(p, [0, 0], T - 1.8, T, "#6e6a60", 0.5);
      });
    }));
  }, { turned: true }),

  // San Marco: la facciata dai cinque portali e dalle cinque lunette d'oro, la terrazza coi cavalli, le guglie e, dietro, le
  // cinque cupole di piombo a croce greca con le lanterne a bulbo. Quella vera guarda a ovest: il modello è girato.
  Q172988: work("basilica-di-san-marco", {
    lunghezza_m: 76.5, larghezza_m: 62.6, altezza_m: 43, cupole: 5, finestre_per_cupola: 16, portali: 5, archi_superiori: 5,
  }, (p, fine, m) => {
    const STONE = "#eadfce", ROSE = "#d8b9a4", BRICK = "#b97f61", DOME = "#b9bcb6", F = m.lunghezza_m / 2, W = m.larghezza_m / 2, TER = 12.4, ROOF = 21;
    p.within(moved(0, 0, 0, 0.36), () => {
      // corpo a croce greca: atrio attorno ai due fianchi, bracci coi tetti di piombo, abside in fondo
      const half = 26, c0 = -5;
      box(p, [-half, half], [0, TER], [c0, F - 3.4], STONE, { low: shade(STONE, 0.78), top: shade(LEAD, 0.95) });
      box(p, [-W, W], [0, 17], [c0 - 11, c0 + 11], shade(STONE, 0.96), { low: shade(STONE, 0.72), top: LEAD });
      box(p, [-14, 14], [0, 17], [-31, c0], shade(BRICK, 1.05), { low: shade(BRICK, 0.75), top: LEAD });
      box(p, [-21, 21], [0, 11], [-29, c0 - 11], shade(BRICK, 1.05), { low: shade(BRICK, 0.75), top: LEAD });
      const seg = fine ? 8 : 3;
      vault(p, line([-9.4, F - 8.6], [9.4, F - 8.6]), 9.4, 9.4, 17, 5, F - 8.6 + 31, { seg, color: LEAD, face: BRICK });
      box(p, [-14, 14], [TER, 17], [c0, F - 8.6], BRICK, { top: LEAD });
      vault(p, line([W - 1, c0 + 9], [W - 1, c0 - 9]), 9, 9, 17, 5, 2 * W - 2, { seg, color: LEAD, face: BRICK });
      p.within(moved(0, 0, -31), () => {
        const f = ring(7.25), n = fine ? 10 : 4;
        wall(p, f, { u0: 0.25, u1: 0.75, n, y0: 0, y1: 15.5, color: BRICK });
        hood(p, f, { u0: 0.25, u1: 0.75, n, r: 7.25, out: 0.4, y: 15.5, tip: 18, color: LEAD });
        if (fine) for (let k = 0; k < 5; k++) light(p, f, 0.3 + k * 0.1, 0.022, 7, 10.6, { rise: 1.2, w: 0.1 });
      });
      if (fine) for (const s of [-1, 1]) {
        // fianchi: arcate dell'atrio e lunettoni dei bracci
        const g = s > 0 ? line([half, F - 3.4], [half, c0 + 11]) : line([-half, c0 + 11], [-half, F - 3.4]);
        for (let k = 0; k < 3; k++) { const u = (k + 0.5) / 3 * g.span; light(p, g, u, 2.8, 0, 6.6, { color: "#8d7058", frame: "#f6efe2", edge: 0.6, seg: 6 }); }
        const e = s > 0 ? line([W, c0 + 11], [W, c0 - 11]) : line([-W, c0 - 11], [-W, c0 + 11]);
        for (const k of [-1, 1]) light(p, e, 11 + k * 5, 2.9, 0, 7, { color: "#8d7058", frame: "#f6efe2", edge: 0.6, seg: 6 });
        const h = s > 0 ? line([W - 1, c0 + 9], [W - 1, c0 - 9]) : line([1 - W, c0 - 9], [1 - W, c0 + 9]);
        for (const k of [-1, 0, 1]) light(p, h, 9 + k * 3.6, 1.1, 17.3, 18.6 + (k ? 0 : 0.9), { frame: "#cf9b7c", edge: 0.4 });
      }
      // facciata, primo ordine: cinque nicchie profonde coi mosaici d'oro, due ordini di colonne di marmo, la terrazza
      const f = line([-half, F], [half, F]), bays = [[0, 9.4], [9.4, 19.6], [19.6, 32.4], [32.4, 42.6], [42.6, 52]], COL = ["#8f9a88", "#b58f86", "#e9e1d2", "#a59a92"];
      bays.slice(0, m.portali).forEach(([a, b], k) => {
        const u = (a + b) / 2, mid = k === 2, r = mid ? 4.4 : 3.45, open = 2 * r / (b - a), spring = mid ? 7.1 : 6.4;
        if (fine) {
          arcade(p, f, { u0: a, u1: b, n: 1, y0: 0, y1: TER - 0.8, open, spring, rise: r, seg: 10, depth: 3, color: STONE, low: shade(STONE, 0.86), dark: "#a98f74",
            jamb: ROSE });
          light(p, f, u, r * 0.9, spring - 0.4, spring + 0.2, { rise: r * 0.84, seg: 8, color: GOLD, w: -2.9 });
          disc(p, f, u, spring + r * 0.36, r * 0.3, mid ? "#a94f3a" : "#5b7f9b", -2.75, 8);
          light(p, f, u, r * 0.42, 0, 3.4, { rise: r * 0.4, color: "#3d4a3f", w: -2.85, frame: "#f2ead9", edge: 0.5 });
          ghiera(p, f, u, r, spring, { rise: r, seg: 10, edge: 0.75, color: "#f8f2e6", w: 0.25 });
          for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (const [y0, y1] of [[0.4, 3.6], [3.9, spring - 0.1]]) {
            const [x, , z] = f(u + s * (r - 0.15 - i * 0.15), 0, -0.4 - i * 0.95);
            drum(p, { x, z, n: 4, r0: 0.36, y0, y1, color: COL[(i + (y0 > 1 ? 1 : 0) + k) % 4], top: null });
          }
        } else {
          wall(p, f, { u0: a, u1: b, y0: 0, y1: TER, color: STONE });
          light(p, f, u, r, 0, spring, { rise: r, seg: 4, color: "#6b5440" }); light(p, f, u, r * 0.85, spring - 0.6, spring, { rise: r * 0.85, seg: 4, color: GOLD, w: 0.3 });
        }
      });
      band(p, f, { y0: TER - 0.8, y1: TER, out: 0.6, w: 0, color: "#f6efe2" });
      box(p, [-half, half], [TER - 0.4, TER], [F - 3.4, F], shade(STONE, 0.95));
      for (const s of [-1, 1]) wall(p, s > 0 ? line([half, F], [half, F - 3.4]) : line([-half, F - 3.4], [-half, F]), { y0: 0, y1: TER, color: STONE });
      if (fine) {
        rail(p, f, { y: TER, h: 1.2, n: 30, w: 0.2, color: "#f8f2e6" });
        for (const [k, s] of [-1.9, -0.75, 0.75, 1.9].entries()) {      // i quattro cavalli
          const c = "#a8843e", x = s * 1.7, z = F - 1.6;
          for (const [dx, dz] of [[-0.35, 0.8], [0.35, 0.8], [-0.35, -0.8], [0.35, -0.8]]) box(p, [x + dx - 0.13, x + dx + 0.13], [TER, TER + 1.5], [z + dz - 0.13,
            z + dz + 0.13], c);
          box(p, [x - 0.5, x + 0.5], [TER + 1.4, TER + 2.5], [z - 1.2, z + 1.2], c);
          box(p, [x - 0.25, x + 0.25], [TER + 2.3, TER + 3.7], [z + 0.8, z + 1.6], shade(c, 1.1));
          box(p, [x - 0.22 + (k % 2 ? 0.1 : -0.1), x + 0.22], [TER + 3.2, TER + 3.8], [z + 1.2, z + 2.2], c);
        }
      }
      // secondo ordine: il finestrone fra quattro lunette d'oro, coi coronamenti inflessi e le guglie
      const zu = F - 5, g = line([-half + 1.4, zu], [half - 1.4, zu]), span = g.span, cuts = [0, 9, 18.2, 31, 40.2, span];
      wall(p, g, { y0: TER, y1: 18, color: STONE, low: shade(STONE, 0.85) });
      box(p, [-half + 1.4, half - 1.4], [TER, 18], [zu - 3.6, zu - 0.05], STONE, { top: LEAD });
      for (let k = 0; k < m.archi_superiori; k++) {
        const [a, b] = [cuts[k], cuts[k + 1]], u = (a + b) / 2, mid = k === 2, h = (b - a) / 2, r = mid ? 4.6 : 3.3, y = mid ? 18.6 : 17;
        crest(p, g, u, h * 0.94, mid ? 18 : 17.6, mid ? 9.4 : 6.2, 3.6, { seg: fine ? 10 : 4, color: mid ? "#4f6b9a" : STONE, edge: "#f8f2e6" });
        light(p, g, u, r, mid ? TER + 1 : y - 0.2, y, { rise: r * (mid ? 1 : 0.95), seg: fine ? 10 : 4, color: mid ? "#3b332c" : GOLD, frame: fine ? "#f8f2e6" : null,
          edge: 0.6, w: 0.2 });
        if (!fine) continue;
        if (mid) {
          for (const x of [-2.7, -0.9, 0.9, 2.7]) pane(p, g, u + x, 0.16, TER + 1, 21.5, "#cbbda8", 0.4);
          pane(p, g, u, 4.5, 16.6, 17, "#cbbda8", 0.4);
          disc(p, g, u, 25.1, 0.95, GOLD, 0.3, 8); pane(p, g, u, 1.5, 24.4, 25.2, GOLD, 0.32);
        } else {
          disc(p, g, u, y + 1.1, 1, "#7f5a46", 0.42, 6); disc(p, g, u - 1.6, y + 0.8, 0.6, "#5b7f9b", 0.42, 6); disc(p, g, u + 1.6, y + 0.8, 0.6, "#a94f3a", 0.42, 6);
          light(p, g, u, 0.7, TER + 1.6, TER + 3, { frame: ROSE, edge: 0.4 });
          disc(p, g, u - 2.9, TER + 2.4, 0.6, "#9c8378", 0.12, 6); disc(p, g, u + 2.9, TER + 2.4, 0.6, "#9c8378", 0.12, 6);
        }
        const [x, , z] = g(u, 0);
        box(p, [x - 0.3, x + 0.3], [mid ? 27.2 : 23.6, mid ? 30 : 25.6], [z - 0.7, z - 0.1], "#f8f2e6");
      }
      for (const u of fine ? cuts : [cuts[0], cuts[2], cuts[3], cuts[5]]) {
        const [x, , z] = g(Math.max(0.6, Math.min(span - 0.6, u)), 0), w = 0.85;
        box(p, [x - w, x + w], [17.4, 20], [z - 1.4, z + 0.3], "#f3eadb");
        if (fine) { for (const [dx, dz] of [[-0.6, -1.15], [0.6, -1.15], [-0.6, 0.05], [0.6, 0.05]]) box(p, [x + dx - 0.16, x + dx + 0.16], [20, 22.4], [z + dz - 0.16,
          z + dz + 0.16], "#f3eadb"); box(p, [x - 0.3, x + 0.3], [20, 21.8], [z - 0.85, z - 0.25], "#cfae7c"); }
        drum(p, { x, z: z - 0.55, n: 4, r0: 1.35, r1: 0.05, y0: fine ? 22.4 : 20, y1: 27.4, color: "#ecdcc0", low: "#b9a78d" });
      }
      // cupole: tamburo di mattoni finestrato, calotta di piombo a spicchi, lanterna e bulbo dorato
      const spots = [[0, c0, 7.2, 1], [0, c0 + 20.5, 7.2, 0.96], [0, c0 - 19, 6.7, 0.86], [-20.2, c0, 6.7, 0.86], [20.2, c0, 6.7, 0.86]];
      spots.slice(0, m.cupole).forEach(([x, z, r, k]) => {
        const n = fine ? m.finestre_per_cupola : 6, y0 = ROOF - 0.6, y1 = 24, H = m.altezza_m, up = v => y1 + (H - y1) * v * k;
        drum(p, { x, z, n, r0: r, y0: 17.5, y1, color: BRICK, low: shade(BRICK, 0.8), top: null });
        if (fine) p.within(moved(x, 0, z), () => sides(n, r).forEach(s => light(p, s, s.span / 2, 0.55, y0 + 0.9, y0 + 2, { frame: "#d6a184", edge: 0.25, seg: 3 })));
        const prof = [[r + 0.45, 0], [r * 1.05, 0.13], [r * 0.99, 0.28], [r * 0.82, 0.43], [r * 0.52, 0.55], [r * 0.2, 0.61]].map(([q, h]) => [q, up(h) - y1]);
        for (let j = 0; j < n; j++) dome(p, { x, z, y: y1, n, profile: fine ? prof : prof.filter((_, i) => i % 2 === 0 || i === 5), panel: shade(DOME, j % 2 ? 0.93 : 1.05),
          low: shade(DOME, 0.72), faces: [j] });
        drum(p, { x, z, n: fine ? 8 : 4, r0: r * 0.2, y0: up(0.6), y1: up(0.7), color: "#7d776b", top: null });
        const b = r * 0.31, m8 = fine ? 8 : 4;
        for (const [a, c, r0, r1] of fine ? [[0.69, 0.75, b * 0.75, b], [0.75, 0.81, b, b * 0.7], [0.81, 0.89, b * 0.7, 0]] : [[0.69, 0.76, b * 0.75, b], [0.76, 0.89, b,
          0]]) drum(p, { x, z, n: m8, r0, r1, y0: up(a), y1: up(c), color: "#c8bd9e", low: "#a1977d", top: null });
        if (fine || x + z === c0) cross(p, [x, z], up(0.86), up(1), GOLD, fine ? 0.85 : 0, 0.13);
        if (fine) box(p, [x - 0.13, x + 0.13], [up(0.95), up(0.95) + 0.26], [z - 0.7, z + 0.7], GOLD);
      });
    });
  }, { turned: true }),

  // San Francesco ad Assisi: la chiesa superiore, bianca, coi contrafforti cilindrici e la facciata a capanna col rosone, sopra
  // la chiesa inferiore e le grandi arcate di sostegno; il campanile quadrato sul fianco sud. Girata di un angolo verso sud,
  // perché si vedano insieme la facciata, che guarda a est, e il fianco del campanile.
  Q207486: work("basilica-di-san-francesco-ad-assisi", {
    lunghezza_m: 80, basamento_largo_m: 50, altezza_campanile_m: 60, campate: 4, archi_per_lato_della_cella: 3,
  }, (p, fine, m) => {
    const WHITE = "#efe6d8", PINK = "#ddb9a2", WARM = "#d9bd95", TILES = "#b3917b", P = 12, U = P + 9, EAVE = U + 19.6, RIDGE = U + 24;
    const x0 = -44, x1 = 51, z1 = m.basamento_largo_m / 2, z0 = -z1, fx = 37, ax = fx - m.lunghezza_m, zc = -9, h = 8;
    const LOW = shade(WHITE, 0.76);
    p.within(moved(0, 0, 0, -0.62), () => p.within(moved(-3.5, 0, 0), () => {
      // sostruzioni: gli archi alti a sud e a ovest, la piazza inferiore, il prato davanti alla facciata
      const b = faces([x0, x1], [z0, z1]);
      for (const [f, n] of [[b.s, 22], [b.w, 11]]) {
        if (fine) arcade(p, f, { n, y0: 0, y1: P, open: 0.6, sill: 1, spring: 7.6, rise: 1.3, seg: 4, depth: 1.6, color: WARM, dark: "#6d543a" });
        else arcade(p, f, { n: n >> 1, y0: 0, y1: P, open: 0.5, sill: 1, spring: 9, color: WARM, dark: "#7a6046" });
        if (fine) band(p, f, { y0: P - 1, y1: P - 0.4, out: 0.4, color: shade(WARM, 1.1) });
      }
      for (const f of [b.n, b.e]) wall(p, f, { y0: 0, y1: P, color: WARM });
      plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], P, "#d8c6a8");
      box(p, [fx, x1], [P, U], [z0, 5], WARM, { top: GRASS });
      box(p, [fx, fx + 4.5], [U, U + 0.3], [zc - h - 2, 5], "#e2d6c0");
      p.quad([24, P, 10], [24, P, 5], [fx + 4, U, 5], [fx + 4, U, 10], "#e2d2b6");      // scala dalla piazza al prato
      for (const z of [5, 10]) p.tri([24, P, z], [fx + 4, P, z], [fx + 4, U, z], shade(WARM, 0.95));
      // portico basso lungo il bordo della piazza
      const porch = line([x1, z1 - 4], [12, z1 - 4]);
      if (fine) openwork(p, porch, { n: 14, y0: P, y1: P + 3.8, open: 0.72, spring: P + 2, rise: 1, seg: 3, thick: 0.5, color: WARM });
      else wall(p, porch, { y0: P, y1: P + 3.8, color: "#a88963" });
      box(p, [12, x1], [P, P + 3.4], [z1 - 0.5, z1], WARM);
      roof(p, [11.6, x1 + 0.4], [z1 - 4.6, z1 + 0.4], [P + 3.6, P + 5], { color: TILES });
      // convento a ovest, sul bordo
      hall(p, [x0 + 1, -17], [15.5, z1 - 0.6], [P, P + 6, P + 8], { color: WARM, tile: TILES });
      hall(p, [x0 + 0.8, x0 + 8.5], [z0 + 1, 15.5], [P, P + 5.6, P + 7.4], { axis: "z", color: WARM, tile: TILES });
      if (fine) { const f = line([x0 + 1, z1 - 0.6], [-17, z1 - 0.6]); for (let k = 0; k < 9; k++) light(p, f, 1.6 + k * 2.9, 0.6, P + 2, P + 4, { seg: 3 }); }
      // chiesa inferiore e superiore, transetto, abside a più lati
      const tx = [-35, -18];
      box(p, [tx[0], fx], [P, U], [zc - h - 2.6, zc + h + 2.6], shade(WHITE, 0.96), { low: LOW, top: "#c9b79c" });
      hall(p, [tx[1], fx - 0.8], [zc - h, zc + h], [U, EAVE, RIDGE], { color: WHITE, tile: TILES, low: shade(WHITE, 0.86) });
      hall(p, tx, [zc - 15.6, zc + 15.6], [P, U + 21.5, U + 27.7], { axis: "z", color: WHITE, tile: TILES, low: LOW });
      p.within(moved(tx[0], 0, zc, -TAU / 4), () => {
        const lat = sides(10, (tx[0] - ax) / Math.cos(Math.PI / 10));
        for (const k of [8, 9, 0, 1, 2]) {
          wall(p, lat[k], { y0: P, y1: EAVE - 2, color: WHITE, low: LOW });
          p.tri(lat[k](0, EAVE - 2, 0.3), lat[k](lat[k].span, EAVE - 2, 0.3), [0, RIDGE - 2, -2], TILES);
          if (fine) light(p, lat[k], lat[k].span / 2, 0.9, U + 3, U + 11, { keen: true, rise: 1.6, frame: PINK, edge: 0.3 });
        }
      });
      const ts = [line([tx[0], zc + 15.6], [tx[1], zc + 15.6]), line([tx[1], zc - 15.6], [tx[0], zc - 15.6])];
      for (const f of ts) light(p, f, f.span / 2, fine ? 2.3 : 2.4, U + 3, U + 8, { keen: true, rise: 3.4, frame: fine ? PINK : null, edge: 0.4, seg: fine ? 6 : 2 });
      if (fine) for (const f of ts) { for (const k of [-1, 0, 1]) pane(p, f, f.span / 2 + k * 1.15, 0.12, U + 3, U + 9.4, WHITE, 0.35);
        disc(p, f, f.span / 2, U + 9.4, 0.9, WHITE, 0.36, 8); }
      // campate: contrafforti cilindrici e, fra loro, le bifore acute
      const bay = (fx - 2 - tx[1]) / m.campate;
      for (const s of [-1, 1]) {
        const f = s > 0 ? line([tx[1], zc + h], [fx, zc + h]) : line([fx, zc - h], [tx[1], zc - h]);
        for (let k = 1; k <= m.campate; k++) {
          const x = tx[1] + k * bay - (k === m.campate ? 1 : 0), last = k === m.campate, z = zc + s * (h + 0.7);
          drum(p, { x, z, n: fine ? 10 : 5, r0: 2.1, y0: U, y1: EAVE + (last ? 6 : 0.4), color: last ? WHITE : PINK, low: shade(PINK, 0.8), top: null });
          drum(p, { x, z, n: fine ? 10 : 5, r0: 2.6, r1: 0, y0: EAVE + (last ? 6 : 0.4), y1: EAVE + (last ? 7.6 : 2), color: TILES });
          if (last || !fine || (s > 0 && x < -4)) continue;       // contrafforti inclinati della chiesa inferiore
          const [a, b] = [z + s * 1.8, z + s * 7];
          p.quad([x - 0.7, U + 6, a], [x + 0.7, U + 6, a], [x + 0.7, U - 1, b], [x - 0.7, U - 1, b], WHITE);
          p.quad([x - 0.7, P, b], [x + 0.7, P, b], [x + 0.7, U - 1, b], [x - 0.7, U - 1, b], LOW);
          for (const e of [-0.7, 0.7]) p.quad([x + e, P, a], [x + e, P, b], [x + e, U - 1, b], [x + e, U + 6, a], shade(WHITE, 0.86));
        }
        for (let k = 0; k < m.campate; k++) {
          const u = s > 0 ? (k + 0.5) * bay : f.span - (k + 0.5) * bay;
          light(p, f, u, fine ? 1.15 : 1.5, U + 4.6, U + 13, { keen: true, rise: 2.6, seg: fine ? 6 : 2, frame: fine ? PINK : null, edge: 0.35 });
          if (fine) pane(p, f, u, 0.14, U + 4.6, U + 13.6, WHITE, 0.35);
        }
      }
      // facciata a capanna: portale doppio, rosone, occhio
      const w = line([fx, zc + h + 1.6], [fx, zc - h - 1.6]), mid = w.span / 2, top = U + 28.5, eave = EAVE - 0.4;
      const face = [[0, U], [w.span, U], [w.span, eave], [mid, top], [0, eave]];
      for (const d of [0, -1.6]) for (let i = 1; i < 4; i++) p.tri(w(...face[0], d), w(...face[i], d), w(...face[i + 1], d), d ? shade(WHITE, 0.85) : WHITE);
      for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 0]]) p.quad(w(...face[i]), w(...face[j]), w(...face[j], -1.6), w(...face[i], -1.6),
        i === 2 || i === 3 ? shade(TILES, 1.1) : shade(WHITE, 0.9));
      if (fine) {
        for (const y of [U + 9.2, eave - 0.3]) band(p, w, { y0: y, y1: y + 0.6, out: 0.4, color: PINK });
        light(p, w, mid, 3, U, U + 3.9, { keen: true, rise: 3.6, seg: 8, color: "#dfc7b0", frame: PINK, edge: 0.8 });
        for (const s of [-1, 1]) light(p, w, mid + s * 1.35, 1, U, U + 3, { keen: true, rise: 1.4, color: "#5d3b2a", w: 0.35 });
        rose(p, w, mid, U + 14, 3.4, { n: 14, stone: "#f8f1e4" });
        for (const s of [-1, 1]) for (const v of [-1, 1]) disc(p, w, mid + s * 3.5, U + 14 + v * 3.3, 0.5, PINK, 0.12, 6);
        disc(p, w, mid, eave + 4.2, 1.35, PINK); disc(p, w, mid, eave + 4.2, 1, WINDOW, 0.2);
      } else { light(p, w, mid, 2.6, U, U + 5, { color: "#5d3b2a", rise: 2.6, seg: 2 }); disc(p, w, mid, U + 14, 2.8, "#8d7c6b", 0.12, 6);
        disc(p, w, mid, eave + 4.2, 1.1, WINDOW, 0.12, 5); }
      cross(p, [fx - 0.8, zc], top - 0.3, top + 2.6, "#6e6a60");
      // protiro della chiesa inferiore e loggia col campaniletto, all'angolo della facciata
      hall(p, [15.5, 25], [zc + h, zc + h + 10], [P, P + 8.6, P + 11], { axis: "z", color: PINK, tile: TILES });
      light(p, line([15.5, zc + h + 10], [25, zc + h + 10]), 4.75, 3.2, P, P + 4.4, { color: "#6d5242", seg: fine ? 8 : 3, frame: fine ? "#f4ece0" : null, edge: 0.7 });
      const lx = 31, lz = zc + h + 5.6;
      box(p, [lx - 3.6, fx], [P, U + 4], [zc + h, lz + 3.4], WHITE, { low: LOW, top: PINK });
      if (fine) {
        for (const f of faces([lx - 3, lx + 3], [lz - 3, lz + 3])) openwork(p, f, { n: 1, y0: U + 4, y1: U + 9, open: 0.5, spring: U + 6.4, rise: 1.4,
          seg: 5, thick: 0.8, color: PINK });
        openwork(p, line([lx + 3, lz + 1.6], [fx, lz + 1.6]), { n: 2, y0: U + 4, y1: U + 7.4, open: 0.64, spring: U + 5.8, rise: 0.8, seg: 4, thick: 0.6, color: PINK });
      } else box(p, [lx - 3, lx + 3], [U + 4, U + 9], [lz - 3, lz + 3], PINK);
      drum(p, { x: lx, z: lz, n: fine ? 10 : 6, r0: 2.9, y0: U + 9, y1: U + 10, color: PINK, top: null });
      dome(p, { x: lx, z: lz, y: U + 10, n: fine ? 10 : 6, profile: [[2.9, 0], [2.3, 1.9], [0, 3.2]], panel: "#80675b" });
      cross(p, [lx, lz], U + 13, U + 15.4, "#6e6a60");
      // campanile: quattro ripiani segnati da lesene e archetti, trifore, cella coi tre archi per lato
      const s = 6.1, cx = -6.4, cz = zc + h + s + 0.6, T = P + m.altezza_campanile_m, CAP = U + 44, B = CAP - 9;     // croce, gronda, piede della cella
      box(p, [cx - s, cx + s], [P, B], [cz - s, cz + s], WHITE, { low: LOW, top: "#a08d78" });
      for (const f of faces([cx - s, cx + s], [cz - s, cz + s])) {
        const n = m.archi_per_lato_della_cella;
        if (fine) {
          for (const y of [U + 11.6, U + 21.6, B]) band(p, f, { u0: -0.35, u1: f.span + 0.35, y0: y - 0.7, y1: y, out: 0.35, color: "#fbf5ea" });
          for (const u of [0.35, f.span / 3, f.span * 2 / 3, f.span - 0.35]) pane(p, f, u, 0.3, P, B, "#fbf5ea", 0.18);
          for (const i of [-1, 0, 1]) for (const j of i ? [-0.45, 0.45] : [-0.85, 0, 0.85]) light(p, f, f.span / 2 + i * 4 + j, 0.32, B - 6.6, B - 4, { seg: 3 });
          for (const y of [U + 5, U + 15.6]) for (const j of [-0.4, 0.4]) light(p, f, f.span / 2 + j, 0.26, y, y + 1.6, { seg: 2 });
          openwork(p, f, { n, y0: B, y1: CAP, open: 0.62, sill: B + 1.2, spring: B + 5.8, rise: 1.25, seg: 6, thick: 1.1, color: WHITE, back: 0.4 });
        } else arcade(p, f, { n, y0: B, y1: CAP, open: 0.6, sill: B + 1.2, spring: B + 6.8, color: WHITE, dark: "#5c5046" });
      }
      if (fine) for (const k of [-1, 1]) drum(p, { x: cx + k * 1.9, z: cz, n: 6, r0: 1.2, r1: 0.5, y0: B + 2.4, y1: B + 4.6, color: "#6d7a66" });
      drum(p, { x: cx, z: cz, n: 4, r0: (s + 0.9) * Math.SQRT2, r1: 0, y0: CAP, y1: T - 3.4, color: TILES, low: shade(TILES, 0.8) });
      cross(p, [cx, cz], T - 3.8, T, "#6e6a60");
    }));
  }, { turned: true }),

  // Duomo di Monreale: le tre absidi rivestite di archi intrecciati di lava e calcare, il transetto alto, le due torri diseguali
  // sulla facciata e, sul fianco sud, il chiostro quadrato. Girato di un angolo perché absidi e chiostro guardino a sud.
  Q1303856: work("duomo-di-monreale", {
    lunghezza_m: 102, larghezza_m: 40, altezza_m: 35, altezza_navata_m: 24, absidi: 3, torri: 2, arcate_del_portico: 3, chiostro_m: 56,
    arcate_per_lato: 26, cortile_m: 42,
  }, (p, fine, m) => {
    const STONE = "#e0c79c", OCHRE = "#ecd09b", LAVA = "#6b5040", WHITE = "#f0e9da", TILES = "#ad7358", LOW = shade(STONE, 0.72);
    const X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, N = m.altezza_navata_m, w0 = -X + 4, t0 = 17, t1 = 41;
    p.within(moved(0, 0, 0, -0.9), () => p.within(moved(5, 0, -26.5), () => {
      // navata, navate laterali e il presbiterio più alto, coi bracci del transetto
      const za = 15.5;
      box(p, [w0 + 6, t0], [0, 11.5], [-za, za], STONE, { low: LOW, top: null });
      hall(p, [w0 + 4, t0], [-7.6, 7.6], [11.5, N - 3.6, N], { color: STONE, tile: TILES, low: shade(STONE, 0.88) });
      for (const s of [-1, 1]) {
        p.quad([w0 + 6, 11.3, s * (za + 0.5)], [t0, 11.3, s * (za + 0.5)], [t0, 15, s * 7.6], [w0 + 6, 15, s * 7.6], [shade(TILES, 0.8), shade(TILES, 0.8), TILES, TILES]);
        const f = s > 0 ? line([w0 + 8, 7.6], [t0, 7.6]) : line([t0, -7.6], [w0 + 8, -7.6]), g = s > 0 ? line([w0 + 8, za], [t0, za]) : line([t0, -za], [w0 + 8, -za]),
          n = fine ? 9 : 5;
        for (let k = 0; k < n; k++) for (const [e, y] of [[f, 16.2], [g, 6]]) if (fine || e === f) light(p, e, (k + 0.5) / n * f.span, fine ? 0.75 : 1, y, y + 1.9, {
          keen: true, rise: 1.1, seg: fine ? 4 : 2, frame: fine ? LAVA : null, edge: 0.3 });
        if (fine) band(p, f, { y0: N - 4.6, y1: N - 4.1, out: 0.3, color: OCHRE });
      }
      hall(p, [t0 - 3, t0 + 11], [-7.8, 7.8], [15, N + 1, N + 4.6], { color: OCHRE, tile: TILES });
      hall(p, [t0, t0 + 13], [-Z, Z], [0, N - 5, N - 0.8], { axis: "z", color: STONE, tile: TILES, low: LOW });
      hall(p, [t0 + 11, t1], [-8.4, 8.4], [0, N - 1.5, N + 2], { color: STONE, tile: TILES, low: LOW });
      for (const s of [-1, 1]) hall(p, [t0 + 13, t1 - 2], [s * 14 - 5.6, s * 14 + 5.6], [0, N - 7.4, N - 4.6], { color: STONE, tile: TILES, low: LOW });
      if (fine) for (const f of [line([t0, Z], [t0 + 13, Z]), line([t0 + 13, -Z], [t0, -Z])]) {
        for (const u of [3.4, 6.5, 9.6]) light(p, f, u, 0.7, 11, 14, { keen: true, rise: 1.2, frame: LAVA, edge: 0.3 });
        disc(p, f, 6.5, 19.4, 1.3, LAVA); disc(p, f, 6.5, 19.4, 0.9, WINDOW, 0.2);
      }
      // absidi: fasce d'archi acuti intrecciati, scuri sul calcare
      const apses = [[t1, 0, X - t1, N - 1.8, 3], [t1 - 2, -14, 4.7, N - 8, 2], [t1 - 2, 14, 4.7, N - 8, 2]];
      apses.slice(0, m.absidi).forEach(([x, z, r, high, tiers]) => p.within(moved(x, 0, z), () => {
        const f = ring(r), n = fine ? (tiers > 2 ? 14 : 10) : 5, u0 = 0, u1 = 0.5;
        wall(p, f, { u0, u1, n, y0: 0, y1: high, color: OCHRE, low: shade(OCHRE, 0.8) });
        hood(p, f, { u0, u1, n, r, out: 0.6, y: high, tip: high + r * 0.42, color: TILES });
        band(p, f, { u0, u1, n, y0: high - 0.8, y1: high, out: 0.5, color: shade(OCHRE, 1.06) });
        const step = (high - 1.6) / tiers;
        for (let t = 0; t < tiers; t++) {
          const y = 1 + t * step, count = fine ? (tiers > 2 ? 12 : 8) : 4;
          if (fine) laced(p, f, { u0, u1, n: count, y0: y, spring: y + step * 0.5, rise: step * 0.4, edge: 0.0055 * 8 / r, color: LAVA, w: 0.14 });
          else sweep(p, f, { u0, u1, n, profile: [[0.15, y + step * 0.5], [0.15, y + step * 0.85]], colors: shade(LAVA, 1.45) });
          if (fine) for (let k = 0; k < count; k++) { const u = u0 + (k + 0.5) * (u1 - u0) / count;
            if (t < tiers - 1) disc(p, (a, b, c) => f(u + a / (TAU * r), b, c), 0, y + step * 0.3, 0.34, "#a4533c", 0.14, 6); }
        }
        light(p, f, 0.25, 0.85 / (TAU * r) * (tiers > 2 ? 1.4 : 1), high * 0.56, high * 0.7, { keen: true, rise: 1.6, w: 0.3 });
      }));
      // torri di facciata: a nord quella incompiuta con le campane e i merli, a sud quella col ripiano in più
      const S = 5.7, H1 = 27.4, H2 = 21.7, T = m.altezza_m;
      [[-14, H1], [14, H2]].slice(0, m.torri).forEach(([z, high], k) => {
        const x = w0 + 2.2, fs = faces([x - S, x + S], [z - S, z + S]);
        box(p, [x - S, x + S], [0, k ? high : high - 4], [z - S, z + S], STONE, { low: LOW, top: shade(STONE, 0.85) });
        if (fine) for (const f of fs) { band(p, f, { u0: -0.3, u1: f.span + 0.3, y0: 13.4, y1: 14, out: 0.3, color: OCHRE });
          light(p, f, S, 0.7, 16, 18.6, { keen: true, rise: 1.2, frame: OCHRE }); for (const y of [4, 8.6]) pane(p, f, S, 0.2, y, y + 2.4, WINDOW); }
        if (!k) {
          // muro campanario sul fronte ovest, coi merli
          const f = line([x - S, z - S], [x - S, z + S]);
          if (fine) { openwork(p, f, { n: 4, y0: high - 4, y1: high - 1, open: 0.55, sill: high - 3.4, spring: high - 2.4, rise: 0.8, seg: 4, thick: 1.4, color: STONE });
            for (let i = 0; i < 7; i++) { const a = z - S + 0.2 + i * 1.8; box(p, [x - S, x - S + 0.8], [high - 1, high], [a, a + 0.9], STONE);
            } box(p, [x - S, x - S + 1.6], [high - 1, high + 2], [z - S, z - S + 1.8], STONE); }
          else arcade(p, f, { n: 4, y0: high - 4, y1: high, open: 0.5, sill: high - 3.4, spring: high - 1.8, color: STONE });
        } else {
          const q = 4.2, gs = faces([x - q, x + q], [z - q, z + q]), up = T - 1.6, second = high + 6.2;
          box(p, [x - q, x + q], [high, up], [z - q, z + q], shade(STONE, 0.95), { top: shade(STONE, 0.8) });
          for (const f of gs) { light(p, f, q, 1.1, high + 0.8, high + 2.6, { keen: true, rise: 1.4, seg: fine ? 6 : 2, frame: fine ? OCHRE : null });
            if (fine) { light(p, f, q, 1.1, second, second + 1.6, { keen: true, rise: 1.2, seg: 6, frame: OCHRE }); pane(p, f, q, 0.12, second, second + 2.2, STONE, 0.3); } }
          for (const a of [-1, 1]) for (const b of [-1, 1]) box(p, [x + a * (q - 0.6) - 0.6, x + a * (q - 0.6) + 0.6], [up, T], [z + b * (q - 0.6) - 0.6,
            z + b * (q - 0.6) + 0.6], STONE);
        }
      });
      // portico di facciata a tre archi con la balaustra, frontone sopra
      const f = line([-X, -8.3], [-X, 8.3]), PH = 11.4;
      if (fine) { arcade(p, f, { u0: 1.6, u1: 15, n: m.arcate_del_portico, y0: 0, y1: PH, open: 0.78, spring: 6.4, rise: 1.8, seg: 7, depth: 4, color: WHITE,
        dark: "#5e5245" }); rail(p, f, { y: PH, h: 1.4, n: 14, color: "#f6f0e4" }); }
      else arcade(p, f, { u0: 1.6, u1: 15, n: m.arcate_del_portico, y0: 0, y1: PH, open: 0.7, spring: 7.4, color: WHITE, dark: "#5e5245" });
      for (const [a, b] of [[0, 1.6], [15, 16.6]]) wall(p, f, { u0: a, u1: b, y0: 0, y1: PH, color: WHITE });
      p.quad(f(0, PH), f(f.span, PH), f(f.span, PH, -9), f(0, PH, -9), shade(WHITE, 0.9));
      for (const u of [0, f.span]) p.quad(f(u, 0), f(u, PH), f(u, PH, -5), f(u, 0, -5), shade(WHITE, 0.8));
      if (fine) laced(p, line([w0 + 4, -7.6], [w0 + 4, 7.6]), { n: 7, y0: 15, spring: 16.4, rise: 2.4, edge: 0.22, color: LAVA, w: 0.12 });
      // portico rinascimentale sul fianco nord
      const g = line([t0 - 4, -za - 4.2], [w0 + 9, -za - 4.2]);
      if (fine) arcade(p, g, { n: 11, y0: 0, y1: 6.6, open: 0.74, spring: 3.6, rise: 1.6, seg: 4, depth: 3.6, color: WHITE, dark: "#6b5d4e" });
      else wall(p, g, { y0: 0, y1: 6.6, color: shade(WHITE, 0.8) });
      p.quad(g(-0.4, 6.4, 0.4), g(g.span + 0.4, 6.4, 0.4), g(g.span + 0.4, 8, -4.2), g(-0.4, 8, -4.2), TILES);
      // chiostro: muro esterno, tetti a uno spiovente verso il cortile, ventisei archi per lato, il giardino in croce
      const C = m.chiostro_m, cx0 = -X + 5, cz0 = 21.3, q = [[cx0, cx0 + C], [cz0, cz0 + C]], d = (C - m.cortile_m) / 2, n = fine ? m.arcate_per_lato : 9;
      const [xs, zs] = q, inn = [[xs[0] + d, xs[1] - d], [zs[0] + d, zs[1] - d]];
      for (const e of faces(xs, zs)) wall(p, e, { y0: 0, y1: 8.4, color: shade(STONE, 1.03), low: LOW });
      const out = [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], ins = [[inn[0][0], inn[1][1]], [inn[0][1], inn[1][1]], [inn[0][1], inn[1][0]],
        [inn[0][0], inn[1][0]]];
      for (let k = 0; k < 4; k++) {
        const j = (k + 1) % 4, at = ([x, z], y) => [x, y, z];
        p.quad(at(ins[k], 5.6), at(ins[j], 5.6), at(out[j], 8.6), at(out[k], 8.6), [shade(TILES, 0.88), shade(TILES, 0.88), TILES, TILES]);
        const e = line(ins[j], ins[k]);
        if (fine) arcade(p, e, { n, y0: 0, y1: 5.7, open: 0.72, sill: 0.8, spring: 3.4, rise: 0.95, seg: 2, depth: 1.2, color: "#ecd9b4", dark: "#5e4c3a" });
        else arcade(p, e, { n, y0: 0, y1: 5.7, open: 0.6, sill: 0.8, spring: 4, color: "#ecd9b4", dark: "#6d5a45" });
      }
      // cappelle basse fra la navata sud e il chiostro
      const strip = line([w0 + 8, cz0], [t0, cz0]);
      p.quad(strip(0, 5), strip(strip.span, 5), [t0, 5.8, za], [w0 + 8, 5.8, za], TILES);
      p.quad(strip(0, 0), strip(0, 5), [w0 + 8, 5.8, za], [w0 + 8, 0, za], shade(STONE, 0.9));
      const [gx, gz] = [(xs[0] + xs[1]) / 2, (zs[0] + zs[1]) / 2], h = C / 2 - d;
      plate(p, ins, 0.1, "#cdb98f");
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        const [x, z] = [gx + a * h * 0.52, gz + b * h * 0.52], e = h * 0.4;
        plate(p, [[x - e, z + e], [x + e, z + e], [x + e, z - e], [x - e, z - e]], 0.25, GRASS);
        if (fine) { drum(p, { x, z, n: 6, r0: 0.5, y0: 0, y1: 2, color: "#7a6248", top: null }); ball(p, [x, 3, z], 1.7, "#4f7040", 6); }
      }
      if (fine) { for (const e of faces([inn[0][0], inn[0][0] + 5], [inn[1][1] - 5, inn[1][1]]).slice(1, 3)) openwork(p, e, { n: 3, y0: 0, y1: 5, open: 0.7,
        sill: 0.8, spring: 3.2, rise: 0.7, seg: 3, thick: 0.4, color: "#ecd9b4" }); drum(p, { x: inn[0][0] + 2.5, z: inn[1][1] - 2.5, n: 8, r0: 1.3, y0: 0, y1: 0.9,
        color: WHITE }); }
    }));
  }, { turned: true }),

  // Santa Maria di Collemaggio: la facciata piana, più larga che alta, tessuta di croci bianche e rosa, coi tre portali, i tre
  // rosoni e la torre ottagona mozza all'angolo; dietro, le tre navate e, sul fianco sinistro, la Porta Santa e il campanile a
  // vela. Quella vera guarda a ovest: è girata.
  Q2034923: work("basilica-di-santa-maria-di-collemaggio", {
    facciata_larga_m: 29, facciata_larghezza_percento: 139, lunghezza_m: 100, portali: 3, rosoni: 3, lati_della_torre: 8, archi_del_campanile_a_vela: 2,
  }, (p, fine, m) => {
    const WHITE = "#f1e6d6", PINK = "#bf8479", PALE = "#fbf4e8", TORRE = "#e5d6be", TILES = "#ae745c", STONE = "#efe3cd";
    const W = m.facciata_larga_m, H = W * 100 / m.facciata_larghezza_percento, h = W / 2, F = m.lunghezza_m / 2;
    p.within(moved(0, 0, 0, 0.6), () => p.within(moved(-4, 0, -1.5), () => {
      // corpo delle navate, fino a 58 m dalla facciata
      const back = F - 58, LOW = shade(STONE, 0.78), DARK = shade(STONE, 0.58), strips = fine ? 28 : 1, side = h - 0.8, front = F - 1.4;
      box(p, [-side, side], [0, 8.6], [back, front], STONE, { low: LOW, top: null });
      hall(p, [-5.6, 5.6], [back, front], [8, 14.8, 18], { axis: "z", color: STONE, low: shade(STONE, 0.92), tile: TILES, strips, eave: 0.6 });
      for (const s of [-1, 1]) {
        tiled(p, [s * (side + 0.5), 8.3, back - 0.3], [s * (side + 0.5), 8.3, front], [s * 5.6, 11, front], [s * 5.6, 11, back - 0.3], strips, TILES);
        p.tri([s * side, 8.6, back], [s * 5.6, 8.6, back], [s * 5.6, 11, back], STONE);
        const f = s > 0 ? line([side, front], [side, back]) : line([-side, back], [-side, front]);
        wall(p, f, { y0: 7.5, y1: 8.3, w: 0.06, color: DARK });
        if (fine) wall(p, f, { y0: 0, y1: 1.1, w: 0.25, color: shade(STONE, 0.86) });
        // otto campate con le finestre a sesto acuto; a sinistra, nella quinta da est, la Porta Santa di pietra rosata
        const bay = f.span / 8, holy = 4.5 * bay;
        for (let k = 0; k < 8; k++) if (s > 0 || (k && k !== 4)) light(p, f, (k + 0.5) * bay, fine ? 0.65 : 0.9, 2.6, 5.4, { keen: true, rise: 1.2, seg: fine ? 4 : 2,
          frame: fine ? PALE : null, edge: 0.4 });
        if (fine) for (let k = 0; k <= 8; k++) pane(p, f, Math.max(0.5, Math.min(f.span - 0.5, k * bay)), 0.35, 1.1, 7.5, PALE, 0.12);
        if (s > 0) continue;
        for (const [q, tone, w] of fine ? [[2.5, PALE, 0.3], [2.1, PINK, 0.36], [1.7, PALE, 0.42], [1.35, "#8f6a55", 0.48]] : [[2.5, PINK, 0.3]]) light(p, f, holy, q, 0, 3.7, {
          rise: q, seg: fine ? 8 : 4, color: tone, w });
        pane(p, f, holy, fine ? 1.2 : 1.4, 0, 3.4, "#3a2b25", 0.55);
      }
      // transetto, coro profondo fra due corpi bassi (quello a sinistra sporge) e abside a più lati
      const c0 = F - 70, c1 = F - 94, ra = 7.6;
      hall(p, [-h, h], [c0, back], [0, 13.4, 16.6], { color: STONE, tile: TILES, low: LOW, strips: fine ? 14 : 0, eave: 0.6 });
      hall(p, [-7.7, 7.7], [c1, c0], [0, 12.6, 15.8], { axis: "z", color: STONE, tile: TILES, low: LOW, strips: fine ? 12 : 0, eave: 0.6 });
      hall(p, [-h - 5, -7.7], [F - 83.5, c0], [0, 8, 10.4], { color: STONE, tile: TILES, low: LOW });
      hall(p, [7.7, h], [c1, c0], [0, 8, 10.4], { axis: "z", color: STONE, tile: TILES, low: LOW });
      p.within(moved(0, 0, ra - F, TAU / 2), () => sides(8, ra / Math.cos(TAU / 16)).forEach((f, k) => {
        if (k > 2 && k < 6) return;
        wall(p, f, { y0: 0, y1: 11.6, color: STONE, low: LOW }); p.tri(f(0, 11.6, 0.3), f(f.span, 11.6, 0.3), [0, 14.6, -1], TILES);
        if (fine) light(p, f, f.span / 2, 0.6, 3.6, 8, { keen: true, rise: 1.2, frame: WHITE, edge: 0.3 });
      }));
      // campanile a vela: muro alto con due archi acuti, in capo al fianco sinistro, sopra un corpo basso
      const vela = line([-h - 6.2, back + 1.6], [-h + 0.8, back + 1.6]), n2 = m.archi_del_campanile_a_vela;
      box(p, [-h - 6.2, -side], [0, 6.4], [back - 2, back + 4], shade(STONE, 0.95), { low: LOW, top: null });
      tiled(p, [-h - 6.7, 6.2, back + 4.5], [-side, 6.2, back + 4.5], [-side, 7.6, back + 1], [-h - 6.7, 7.6, back + 1], fine ? 3 : 1, TILES);
      tiled(p, [-h - 6.7, 6.2, back - 2.4], [-side, 6.2, back - 2.4], [-side, 7.6, back + 1], [-h - 6.7, 7.6, back + 1], fine ? 3 : 1, TILES);
      wall(p, vela, { y0: 6, y1: 9.4, color: STONE, low: STONE });
      if (fine) openwork(p, vela, { n: n2, y0: 9.4, y1: 15, open: 0.52, spring: 12.4, rise: 1.6, keen: true, thick: 1.4, color: STONE, low: STONE, back: 0.9 });
      if (fine) for (let k = 0; k < n2; k++) drum(p, { x: -h - 6.2 + (k + 0.5) * vela.span / n2, z: back + 0.9, n: 6, r0: 0.75, r1: 0.4, y0: 11, y1: 12.5, color: "#5f5a4c" });
      else arcade(p, vela, { n: n2, y0: 9.4, y1: 15, open: 0.52, spring: 13.6, color: STONE, low: STONE, dark: "#4d4136" });
      box(p, [-h - 6.6, -h + 1.2], [15, 15.6], [back - 0.2, back + 2], PALE);
      for (const x of [-h - 6.2, -h + 0.8]) p.quad([x, 6, back + 1.6], [x, 6, back + 0.2], [x, 15, back + 0.2], [x, 15, back + 1.6], shade(STONE, 0.88));
      if (!fine) wall(p, line([-h + 0.8, back + 0.2], [-h - 6.2, back + 0.2]), { y0: 6, y1: 15, color: shade(STONE, 0.9) });
      else wall(p, line([-h + 0.8, back + 0.2], [-h - 6.2, back + 0.2]), { y0: 6, y1: 9.4, color: shade(STONE, 0.9) });
      // facciata: lastra col coronamento orizzontale
      box(p, [-h, h], [0, H - 0.8], [F - 1.6, F], WHITE, { low: shade(WHITE, 0.86), top: null });
      box(p, [-h - 0.6, h + 0.6], [H - 0.8, H], [F - 2.1, F + 0.6], PALE, { low: shade(PALE, 0.8) });
      const f = line([-h, F], [h, F]), Y1 = 8, Y2 = 12.4;
      const DOORS = [[-9.8, 2.05, 3.35, 1, 2.8], [-0.5, 3.75, 6.25, 1.4, 4.7], [8.9, 2.05, 3.35, 1, 2.8]].slice(0, m.portali);
        // [asse, raggio esterno, imposta, mezza porta, architrave]
      const ROSES = [[-9.8, 10.2, 1.4, 10], [-0.8, 16.4, 2.6, 18], [8.9, 10.2, 1.4, 10]].slice(0, m.rosoni);
      // croci rosa su fondo bianco, saltate dove ci sono portali, rosoni e cornici
      const pitch = fine ? 1.24 : 2.78, cols = Math.floor((W - 1.6) / pitch), a = pitch * 0.4, t = pitch * 0.15;
      const clear = (x, y) => DOORS.every(([c, r, s]) => Math.abs(x - c) > r + a || y > s + Math.sqrt(Math.max(0, r * r - (x - c) ** 2)) + a) && ROSES.every(([c, v,
        r]) => Math.hypot(x - c, y - v) > r + a * 0.9)
        && [Y1, Y2].every(v => Math.abs(y - v) > a + 0.25) && (y < Y2 || [-6.7, 4.9].every(v => Math.abs(x - v) > a + 0.2));
      for (const [lo, hi] of [[0.4, Y1 - 0.25], [Y1 + 0.25, Y2 - 0.3], [Y2 + 0.3, H - 0.8]]) {
        const rows = Math.floor((hi - lo) / pitch), py = (hi - lo) / rows;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const u = 0.8 + (i + 0.5) * (W - 1.6) / cols, y = lo + (j + 0.5) * py;
          if (!clear(u - h, y)) continue;
          pane(p, f, u, a, y - t, y + t, PINK, 0.07); if (fine) for (const s of [-1, 1]) pane(p, f, u, t, y + (s < 0 ? -a : t), y + (s < 0 ? -t : a), PINK, 0.07);
          else pane(p, f, u, t, y - a, y + a, PINK, 0.08);
        }
      }
      // cornici e lesene
      for (const u of [0.45, W - 0.45]) wall(p, f, { u0: u - 0.45, u1: u + 0.45, y0: 0, y1: H - 0.8, w: 0.3, color: PALE });
      for (const x of [-6.7, 4.9]) wall(p, f, { u0: h + x - 0.2, u1: h + x + 0.2, y0: Y2, y1: H - 0.8, w: 0.25, color: PALE });
      band(p, f, { u0: -0.4, u1: W + 0.4, y0: Y2 - 0.25, y1: Y2 + 0.25, out: 0.6, color: PALE });
      for (const [u0, u1] of [[0, h - 0.5 - 3.75], [h - 0.5 + 3.75, W]]) band(p, f, { u0, u1, y0: Y1 - 0.15, y1: Y1 + 0.15, out: 0.3, color: PALE });
      for (const [c, r, spring, door, lintel] of DOORS) {
        const u = h + c, steps = fine ? 4 : 2, big = r > 3;
        for (let k = 0; k < steps; k++) {                   // strombatura: archi concentrici, chiari e rosati
          const q = r - (r - door - 0.2) * k / steps;
          light(p, f, u, q, 0, spring - (big ? 0.9 * k / steps : 0.3 * k / steps), { rise: q, seg: fine ? 10 : 4, color: k % 2 ? "#d3a694" : shade(PALE, 1 - k * 0.06),
            w: 0.2 + 0.08 * k });
        }
        light(p, f, u, door, lintel + 0.35, lintel + 0.5, { rise: door, seg: fine ? 8 : 3, color: "#8f6a55", w: 0.62 });
        pane(p, f, u, door, 0, lintel, "#3a2b25", 0.62);
        if (big && fine) for (const s of [-1, 1]) for (const y of [0.9, 3]) for (let k = 0; k < 3; k++) light(p, f, u + s * (door + 0.55 + k * 0.62), 0.2, y, y + 1.2, {
          rise: 0.3, seg: 2, color: "#9b7a66", w: 0.6 });
      }
      for (const [c, y, r, n] of ROSES) {
        if (fine) { rose(p, f, h + c, y, r, { n, stone: "#eadbc4", w: 0.18, seg: 20 }); if (r > 2) for (let k = 0; k < n; k++) disc(p, f,
          h + c + Math.cos((k + 0.5) / n * TAU) * r * 0.56, y + Math.sin((k + 0.5) / n * TAU) * r * 0.56, 0.16, "#eadbc4", 0.4, 5); }
        else { disc(p, f, h + c, y, r, "#eadbc4", 0.2, 8); disc(p, f, h + c, y, r * 0.72, WINDOW, 0.3, 8); }
      }
      cross(p, [-0.8, F - 0.8], H, H + 2.4, "#6e6a60", 0.6);
      // torre ottagona mozza, col coronamento su beccatelli
      const R = 4.9, TX = h + 3.2, TZ = F - 3.5, n = m.lati_della_torre;
      drum(p, { x: TX, z: TZ, n, r0: R + 0.25, r1: R, y0: 0, y1: 11, color: TORRE, low: shade(TORRE, 0.8), top: null });
      drum(p, { x: TX, z: TZ, n, r0: R, r1: R + 0.7, y0: 11, y1: 11.8, color: shade(TORRE, 0.7), top: null });
      drum(p, { x: TX, z: TZ, n, r0: R + 0.7, y0: 11.8, y1: 13, color: PALE, top: shade(TORRE, 0.92) });
      if (fine) p.within(moved(TX, 0, TZ), () => sides(n, R + 0.35).forEach(s => { for (let k = 0; k < 4; k++) light(p, s, (k + 0.5) / 4 * s.span, 0.3, 10.7, 11.2, {
        seg: 3, color: "#a08a72", w: 0.3 }); }));
    }));
  }, { turned: true }),

  // Basilica di Superga: il corpo rotondo giallo e bianco con la grande cupola bruna a costoloni sul tamburo di otto finestre,
  // il pronao quadrato di otto colonne e i due campanili sulle ali del convento. Girata verso la vista predefinita.
  Q1145261: work("basilica-di-superga", {
    lunghezza_m: 51, larghezza_m: 36, altezza_m: 75, colonne: 8, colonne_fronte: 4, campanili: 2, finestre_del_tamburo: 8,
    pronao_largo_m: 16,
  }, (p, fine, m) => {
    const OCHRE = "#e2ab62", WHITE = "#f0e8da", DOME = "#85695c", GREY = "#8f8a86", R = m.larghezza_m / 2, B = 3.7, E = 21.4, n = fine ? 32 : 11;
    // z dal centro del corpo rotondo: fronte del pronao, terrazza davanti, piede della gradinata
    const PAD = shade(WHITE, 0.95), LOW = 3, F = m.lunghezza_m - R, YARD = 39.7, FOOT = 46, pw = m.pronao_largo_m / 2, sx = 33, sz = 31.6, tx = 15.5;
    p.within(moved(0, 0, 0, 0.45), () => p.within(moved(0, 0, -3), () => {
      // terrazza colla balaustra, gradinata fra due spallette e zoccolo del pronao
      const pad = { low: shade(PAD, 0.8), top: "#b4a98f" };
      box(p, [-sx, sx], [0, LOW], [-27, sz], PAD, pad);
      box(p, [-tx, tx], [0, LOW], [sz, YARD], PAD, pad);
      if (fine) {
        for (let k = 0; k < 6; k++) box(p, [-6.5, 6.5], [0, LOW * (k + 1) / 6], [YARD, FOOT - (FOOT - YARD) * k / 6], shade(WHITE, 0.9 + (k % 2) * 0.05),
          { low: shade(PAD, 0.72) });
        for (const s of [-1, 1]) box(p, s > 0 ? [6.5, 7.7] : [-7.7, -6.5], [0, LOW + 1], [YARD, FOOT], PAD, { low: shade(PAD, 0.8) });
      } else box(p, [-7.7, 7.7], [0, LOW * 0.6], [YARD, FOOT], WHITE, { low: shade(PAD, 0.72) });
      box(p, [-pw, pw], [LOW, B], [12, F], WHITE, { low: shade(WHITE, 0.82), top: "#d9ccb5" });
      if (fine) for (const [a, b, c] of [[[-tx, YARD], [-7.7, YARD], 5], [[7.7, YARD], [tx, YARD], 5], [[tx, YARD], [tx, sz], 5], [[-tx, sz], [-tx, YARD], 5],
        [[tx, sz], [sx, sz], 11], [[-sx, sz], [-tx, sz], 11], [[sx, sz], [sx, -3], 18], [[-sx, -3], [-sx, sz], 18]]) rail(p, line(a, b), { y: LOW, n: c, color: WHITE });
      // corpo rotondo
      {
        const f = ring(R - 0.8);
        wall(p, f, { n, y0: LOW, y1: E - 3, color: OCHRE, low: shade(OCHRE, 0.82) });
        if (fine) sweep(p, f, { n, profile: [[0.1, E - 3], [0.1, E - 1.2], [0.8, E - 1.2], [0.8, E - 0.4], [0, E - 0.4]], colors: [WHITE, shade(WHITE, 0.7), WHITE,
          shade(WHITE, 1.05)] });
        else wall(p, f, { n, y0: E - 3, y1: E - 0.3, w: 0.8, color: WHITE });
        plate(p, round(R - 0.8, R - 0.8, n), E - 0.3, "#c4b9a5");
        if (fine) {
          for (let k = 0; k < 24; k++) { const u = (k + 0.5) / 24; wall(p, f, { u0: u - 0.0085, u1: u + 0.0085, y0: LOW, y1: E - 3, w: 0.3, color: WHITE, low: shade(WHITE,
            0.88) }); }
          for (let k = 0; k < 24; k += 2) { pane(p, f, k / 24, 0.0105, B + 11.6, B + 14, WINDOW);
            light(p, f, k / 24, 0.0105, B + 4, B + 7.4, { rise: 1.1, color: shade(OCHRE, 0.72) }); }
          sweep(p, ring(R - 1.2), { n, profile: [[0, E - 0.4], [0, E + 3.3], [-0.6, E + 3.3]], colors: [WHITE, "#fbf5ea"] });
          for (let k = 0; k < 48; k++) pane(p, ring(R - 1.2), (k + 0.5) / 48, 0.0055, E + 1.6, E + 2.8, "#9b9384", 0.1);
        } else sweep(p, ring(R - 1.2), { n, profile: [[0, E - 0.4], [0, E + 3.3]], colors: WHITE });
        // tamburo: otto finestre fra coppie di colonne bianche, cornice, attico cogli occhi
        const r = 11.6, k8 = m.finestre_del_tamburo, D1 = 38.4, D2 = 42.2;
        drum(p, { n: fine ? 24 : k8, r0: r + 1.4, y0: E - 0.4, y1: E + 2.4, color: WHITE, top: shade(WHITE, 0.95) });
        const g = ring(r);
        wall(p, g, { n: fine ? 24 : 8, y0: E + 2.4, y1: D1, color: OCHRE, low: shade(OCHRE, 0.85) });
        for (let k = 0; k < k8; k++) {
          const u = (k + 0.5) / k8;
          light(p, g, u, 0.021, E + 5, D1 - 5, { rise: 1.5, seg: fine ? 6 : 3, color: "#4b5560", frame: fine ? WHITE : null, edge: 0.0065, lift: 0.45, w: 0.25 });
          if (!fine) { wall(p, g, { u0: k / k8 - 0.02, u1: k / k8 + 0.02, y0: E + 2.4, y1: D1, w: 0.7, color: WHITE }); continue; }
          pane(p, g, u, 0.0022, E + 5, D1 - 4, WHITE, 0.5);
          for (const s of [-1, 1]) { const [x, , z] = g(k / k8 + s * 0.0165, 0, 0.75);
            column(p, x, z, { y0: E + 2.4, y1: D1, r0: 0.62, r1: 0.54, n: 6, flute: 0.93, cap: [0.85, 0.7, 0.35], color: WHITE }); }
          band(p, g, { u0: k / k8 - 0.029, u1: k / k8 + 0.029, y0: D1, y1: D1 + 1.3, out: 1.5, color: WHITE });
        }
        const N = fine ? 24 : 8;
        if (fine) sweep(p, g, { n: N, profile: [[0.2, D1], [0.8, D1 + 0.3], [0.8, D1 + 1.3], [-0.2, D1 + 1.3]], colors: [shade(WHITE, 0.7), WHITE, WHITE] });
        wall(p, ring(r - 0.2), { n: N, y0: fine ? D1 + 1.3 : D1, y1: D2, color: OCHRE });
        if (fine) for (let k = 0; k < k8; k++) { const at = (u, y, w) => ring(r - 0.2)((k + 0.5) / k8 + u / (TAU * r), y, w);
          disc(p, at, 0, D1 + 2.5, 1.15, WHITE, 0.15, 8); disc(p, at, 0, D1 + 2.5, 0.8, "#4b5560", 0.25, 8); }
        band(p, ring(r - 0.2), { n: N, y0: D2 - 0.5, y1: D2, out: 0.7, color: WHITE });
        // cupola a costoloni cogli abbaini, lanterna, cuspide e croce
        const h = 13.6, prof = pointed(r + 0.1, 2.5, h, 0.12, fine ? 6 : 3), lan = D2 + h;
        dome(p, { y: D2, n: fine ? 16 : 8, profile: prof, panel: DOME, rib: fine ? shade(DOME, 1.3) : null, width: 0.7, out: 0.3, flat: true });
        if (fine) for (let k = 0; k < k8; k++) for (const [i, s] of [[1.5, 0.8], [3.2, 0.62]]) {
          const [q, t] = [prof[Math.floor(i)], prof[Math.floor(i) + 1]], rr = (q[0] + t[0]) / 2, y = D2 + (q[1] + t[1]) / 2, a = (k + 0.5) / k8 * TAU;
          const f1 = line([rr * Math.sin(a) - s * Math.cos(a), rr * Math.cos(a) + s * Math.sin(a)], [rr * Math.sin(a) + s * Math.cos(a), rr * Math.cos(a) - s * Math.sin(a)]);
          light(p, f1, s, s, y - s, y + s * 0.4, { rise: s, seg: 4, color: "#f0e8da", w: 0.25 });
            light(p, f1, s, s * 0.55, y - s * 0.6, y + s * 0.4, { rise: s * 0.5, seg: 3, w: 0.33 });
        }
        const L = fine ? 8 : 5;
        drum(p, { n: L, r0: 3.2, y0: lan - 0.3, y1: lan + 0.8, color: WHITE });
        drum(p, { n: L, r0: 1.7, y0: lan + 0.8, y1: lan + 6.2, color: "#5a5f63", top: null });
        if (fine) sides(8, 2.3).forEach(s => { const [x, , z] = s(0, 0); box(p, [x - 0.28, x + 0.28], [lan + 0.8, lan + 6.2], [z - 0.28, z + 0.28], WHITE); });
        drum(p, { n: L, r0: 2.8, y0: lan + 6.2, y1: lan + 7, color: WHITE });
        for (const [y0, y1, a, b] of fine ? [[7, 8.6, 2.4, 1.6], [8.6, 10.4, 1.6, 0.8], [10.4, 13.6, 0.8, 0.12]] : [[7, 13.6, 2.4, 0.12]]) drum(p, { n: L, r0: a, r1: b,
          y0: lan + y0, y1: lan + y1, color: GREY, top: null });
        if (fine) ball(p, [0, lan + 14, 0], 0.7, GOLD, 6);
        cross(p, [0, 0], lan + 14, m.altezza_m, GOLD, fine ? 0.95 : 0, 0.17);
      }
      // pronao: quattro colonne in fronte, più larghe al centro, e due per fianco dietro; muro di fondo colla porta, architrave,
      // frontone e, fra le due balaustre, il tetto di tegole
      const EB = 17.8, TOP = E - 0.4, z0 = F - 1.4, zb = 14.5, wide = pw - 0.6, xs = [-6.67, -2.98, 2.98, 6.67];
      const post = (cx, cz) => {
        column(p, cx, cz, { y0: B, y1: EB, r0: fine ? 0.65 : 0.75, r1: fine ? 0.57 : 0.65, n: fine ? 10 : 4, flute: fine ? 0.93 : 1, cap: fine ? [0.95, 1.3, 0.3] : null,
          color: WHITE });
        if (fine) box(p, [cx - 0.9, cx + 0.9], [B, B + 1.1], [cz - 0.9, cz + 0.9], WHITE);
      };
      for (const x of xs.slice(0, m.colonne_fronte)) post(x, z0);
      for (const z of [z0 - 3.7, z0 - 9.8].slice(0, (m.colonne - m.colonne_fronte) / 2)) for (const x of [xs[0], xs.at(-1)]) post(x, z);
      const back = line([-wide, 18.6], [wide, 18.6]);
      wall(p, back, { y0: B, y1: EB, color: OCHRE, low: shade(OCHRE, 0.82) });
      if (fine) for (const s of [-1, 1]) wall(p, line([s * wide, 18.6], [s * wide, zb]), { y0: B, y1: EB, color: OCHRE, low: shade(OCHRE, 0.82) });
      if (fine) pane(p, back, wide, 2, B, B + 7.4, WHITE, 0.1);
      pane(p, back, wide, 1.35, B, B + 6.2, "#46564a", 0.2);
      if (fine) for (const s of [-1, 1]) for (const y of [B + 2.6, B + 9.4]) light(p, back, wide + s * 4.9, 0.85, y, y + 3, {
        color: shade(OCHRE, 0.72), frame: WHITE, edge: 0.3 });
      box(p, [-wide, wide], [EB, TOP - 0.8], [zb, z0 + 0.8], WHITE, { low: shade(WHITE, 0.86), top: null });
      box(p, [-wide - 0.9, wide + 0.9], [TOP - 0.8, TOP], [zb, z0 + 1.5], "#fbf5ea", { low: shade(WHITE, 0.75), top: "#cfc3ae" });
      const pt = line([-wide - 0.9, z0 + 0.8], [wide + 0.9, z0 + 0.8]);
      pediment(p, pt, 0, pt.span, TOP, 4.3, { color: WHITE, edge: 0.8, out: 0.7, field: "#dccdb4", back: 1.6 });
      roof(p, [-wide + 0.7, wide - 0.7], [R - 1, z0 - 0.8], [TOP + 0.8, TOP + 4], { axis: "z", color: "#a8624a" });
      for (const s of [-1, 1]) {
        box(p, s > 0 ? [wide - 0.6, wide] : [-wide, 0.6 - wide], [TOP, TOP + (fine ? 1.7 : 3.7)], [R - 1, z0 - 0.8], WHITE, { low: shade(WHITE, 0.85) });
        if (fine) rail(p, s > 0 ? line([wide, z0 - 0.8], [wide, R - 1]) : line([-wide, R - 1], [-wide, z0 - 0.8]), { y: TOP + 1.7, h: 2, n: 9, color: WHITE });
      }
      if (fine) disc(p, pt, pt.span / 2, TOP + 1.6, 1, "#fbf5ea", 0.2, 8);
      // testata del convento e, davanti, le ali coi due campanili
      hall(p, [-32.4, 32.4], [-27, -17.5], [LOW, 16.6, 20.2], { color: OCHRE, tile: "#a8624a", over: 0.5 });
      if (fine) { const f = line([32.4, -27], [-32.4, -27]); for (let k = 0; k < 13; k++) for (const y of [7, 12.4]) pane(p, f, 3 + k * 4.9, 0.75, y, y + 2.4, WINDOW); }
      [-1, 1].slice(0, m.campanili).forEach(s => {
        const cx = s * 25, cz = -10.5, w = 7.4, fs = faces([cx - w, cx + w], [-17.5, cz + w - 0.6]);
        box(p, [cx - w, cx + w], [LOW, E - 2], [-17.5, cz + w - 0.6], OCHRE, { low: shade(OCHRE, 0.82), top: "#c4b9a5" });
        for (const f of [fs.s, s > 0 ? fs.e : fs.w]) {
          const wide = f.span;
          if (fine) band(p, f, { u0: -0.5, u1: wide + 0.5, y0: E - 3, y1: E - 1.6, out: 0.7, color: WHITE });
          for (const u of fine ? [0.7, wide * 0.3, wide * 0.7, wide - 0.7] : [0.7, wide - 0.7]) wall(p, f, { u0: u - 0.65, u1: u + 0.65, y0: LOW, y1: E - 3, w: 0.25,
            color: WHITE, low: shade(WHITE, 0.88) });
          for (const u of fine ? [wide * 0.17, wide / 2, wide * 0.83] : [wide / 2]) { pane(p, f, u, 0.75, B + 10.4, B + 13, WINDOW, 0.1);
            light(p, f, u, 0.75, B + 4, B + 6.6, { seg: fine ? 4 : 2 }); }
          if (fine) rail(p, f, { y: E - 1.6, h: 1.5, n: 7, w: -0.2, color: WHITE });
        }
        p.within(moved(cx, 0, cz), () => {
          const y = E - 1, q = 3.9, a = faces([-q, q], [-q, q]);
          box(p, [-q - 0.5, q + 0.5], [E - 2, y + 5.6], [-q - 0.5, q + 0.5], OCHRE);
          for (const f of a) {
            if (fine) band(p, f, { u0: -1, u1: f.span + 1, y0: y + 5, y1: y + 5.8, out: 1, color: WHITE });
            if (!fine) { arcade(p, f, { n: 1, y0: y + 5.6, y1: y + 17, open: 0.36, sill: y + 6.6, spring: y + 12, rise: 1.2, seg: 2, color: OCHRE, dark: "#4b3d33" });
              continue; }
            openwork(p, f, { n: 1, y0: y + 5.6, y1: y + 17, open: 0.4, sill: y + 6.6, spring: y + 12.4, rise: 1.5, seg: 6, thick: 1, color: OCHRE, back: 0.4, top: null });
            for (const u of [0.55, 1.8, f.span - 1.8, f.span - 0.55]) wall(p, f, { u0: u - 0.35, u1: u + 0.35, y0: y + 5.8, y1: y + 16, w: 0.35, color: WHITE });
            disc(p, f, f.span / 2, y + 2.8, 1.7, WHITE, 0.6, 12); disc(p, f, f.span / 2, y + 2.8, 1.35, "#f8f4ea", 0.68, 12);
              pane(p, f, f.span / 2, 0.1, y + 2.8, y + 3.9, "#40342a", 0.76);
          }
          box(p, [-q - 0.8, q + 0.8], [y + 16, y + 17.2], [-q - 0.8, q + 0.8], WHITE, { low: shade(WHITE, 0.8) });
          if (fine) drum(p, { n: 8, r0: 1.3, r1: 0.6, y0: y + 8, y1: y + 10.8, color: "#6d7a66" });
          const g8 = fine ? 8 : 4;
          drum(p, { n: g8, r0: fine ? 3.9 : 4.6, y0: y + 17.2, y1: y + 21, color: OCHRE, top: null });
          if (fine) sides(8, 3.9).forEach((f, k) => { if (k % 2 === 0) disc(p, f, f.span / 2, y + 19.1, 0.8, WINDOW, 0.12, 8); else { const [vx, , vz] = f(f.span / 2, 0,
            0.5); drum(p, { x: vx, z: vz, n: 4, r0: 0.5, r1: 0.2, y0: y + 17.2, y1: y + 22.6, color: WHITE }); } });
          drum(p, { n: g8, r0: 4.5, y0: y + 21, y1: y + 21.7, color: WHITE });
          for (const [y0, y1, r0, r1] of fine ? [[21.7, 23.4, 3.8, 2.6], [23.4, 25, 2.6, 1.5], [25, 27, 1.7, 1], [27, 31.4, 0.9, 0.1]] : [[21.7, 25, 3.8, 1.5], [25, 31.4,
            1.5, 0.1]]) drum(p, { n: g8, r0, r1, y0: y + y0, y1: y + y1, color: GREY, top: null });
          if (fine) { ball(p, [0, y + 31.8, 0], 0.5, GOLD, 4); cross(p, [0, 0], y + 31.8, y + 35, GOLD, 0.6); }
        });
      });
    }));
  }, { turned: true }),
};
