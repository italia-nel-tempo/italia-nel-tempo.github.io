// Castelli, torri e palazzi col modello proprio: TORRI[q](fine) → [parti], con le regole di WORKS (works.js).
import {
  arcade, ball, band, box, columns, disc, dome, drum, faces, GRASS, inside, jitter, leaning, light as arched, line, mix, moved, pane, plate,
  prism, ring, roof, round, shade, sides, slope, sweep, TAU, tree, wall, WINDOW, woodland, work,
} from "./parts.js";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
// Fronte tondo di raggio r attorno al punto (x, z): u in giri, 0 a sud, 0,25 a est.
function ringAt(x, z, r) {
  const f = ring(r);
  return Object.assign((u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + x, b, c + z]; }, { span: 1 });
}
// n file per rows.length ordini di finestre rettangolari fra u0 e u1, larghe 2 × half; rows = [[y0, y1], …]; frame = colore della
// cornice, larga edge.
function windows(p, f, { u0 = 0, u1 = f.span, n, half, rows, color = WINDOW, w = 0.1, frame = null, edge = 0.35 }) {
  for (let k = 0; k < n; k++) for (const [a, b] of rows) {
    const u = u0 + (u1 - u0) * (k + 0.5) / n;
    if (frame) pane(p, f, u, half + edge, a - edge, b + edge, frame, w);
    pane(p, f, u, half, a, b, color, w + (frame ? 0.1 : 0));
  }
}
// Finestra o porta ad arco come light di parts.js, con la cornice che scende anche sotto la soglia.
const light = (p, f, u, half, sill, spring, o = {}) => arched(p, f, u, half, sill, spring, { foot: Math.max(0, sill - (o.edge ?? 0.35) * 0.5), ...o });
// n merli fra u0 e u1, alti h sopra la quota y, larghi share del passo e spessi deep verso l'interno; plain = la sola faccia esterna.
function merlons(p, f, { u0 = 0, u1 = f.span, n, y, h, share = 0.56, deep = 0.8, w = 0, color, plain = false }) {
  const step = (u1 - u0) / n, low = shade(color, 0.92), side = shade(color, 0.78);
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, [a, b] = [m - step * share / 2, m + step * share / 2];
    p.quad(f(a, y, w), f(b, y, w), f(b, y + h, w), f(a, y + h, w), [low, low, color, color]);
    if (plain) continue;
    p.quad(f(a, y + h, w), f(b, y + h, w), f(b, y + h, w - deep), f(a, y + h, w - deep), shade(color, 1.1));
    p.quad(f(a, y, w - deep), f(b, y, w - deep), f(b, y + h, w - deep), f(a, y + h, w - deep), side);
    for (const u of [a, b]) p.quad(f(u, y, w), f(u, y, w - deep), f(u, y + h, w - deep), f(u, y + h, w), side);
  }
}
// Sporto su mensole: dal filo del muro a y0 si allarga di out fino a y1, con n archetti scuri fra le mensole; poi una fascia
// diritta alta lip.
function corbels(p, f, { u0 = 0, u1 = f.span, n, y0, y1, out, lip = 0, w = 0, color, dark = "#3a3029", cut = 1, seg = 1 }) {
  sweep(p, f, { u0, u1, n: cut, profile: [[w, y0], [w + out, y1], ...(lip ? [[w + out, y1 + lip]] : [])], colors: [[shade(color, 0.8), color], color].slice(0, lip ? 2 : 1) });
  const step = (u1 - u0) / n, at = (u, v) => f(u, y0 + (y1 - y0) * v, w + out * v + 0.08);
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, h = step * 0.3;
    if (seg > 1) p.tri(at(m - h, 0.7), at(m + h, 0.7), at(m, 0.97), dark);
    p.quad(at(m - h, 0.12), at(m + h, 0.12), at(m + h, seg > 1 ? 0.7 : 0.9), at(m - h, seg > 1 ? 0.7 : 0.9), dark);
  }
}
// Tetto di un corpo rettangolare chiuso da un parapetto o da merli: piano di tegole alla quota y, dentro il filo di t metri.
const flat = (p, [x0, x1], [z0, z1], y, color, t = 0.8) => plate(p, [[x0 + t, z1 - t], [x1 - t, z1 - t], [x1 - t, z0 + t], [x0 + t, z0 + t]], y, color);
// Raggio ai vertici di un quadrato di mezzo lato h, per drum e dome con n = 4 (lati verso i punti cardinali).
const square = h => h * Math.SQRT2;
// Ala a pianta spezzata: muri dalla quota y0 alla y1 a half metri dalla linea path = [[x, z], …], coi cantoni ad angolo vivo, e tetto a
// due falde alto rise che sporge di over; hip = metri di cui il colmo rientra dai due capi; closed = anello. Restituisce i fronti:
// quelli a destra di chi percorre la linea, quelli a sinistra e i due capi.
function wing(p, path, half, { y0, y1, rise, hip = 0, over = 0.6, color, low = shade(color, 0.8), tile, closed = false }) {
  const n = path.length, legs = closed ? n : n - 1, at = k => path[(k + n) % n];
  const out = k => { const [a, b] = [at(k), at(k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const corner = path.map((_, k) => {
    const [a, b] = [out(closed || k ? k - 1 : 0), out(closed || k < n - 1 ? k : n - 2)], c = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / c, (a[1] + b[1]) / c];
  });
  const side = (k, d) => { const i = (k + n) % n; return [path[i][0] + corner[i][0] * d, path[i][1] + corner[i][1] * d]; };
  const ridge = path.map(([x, z], k) => {
    if (closed || (k && k < n - 1)) return [x, y1 + rise, z];
    const [a, b] = out(k ? n - 2 : 0), s = k ? -1 : 1;             // lungo la linea, verso l'interno
    return [x + b * hip * s, y1 + rise, z - a * hip * s];
  });
  const right = [], left = [], dim = shade(tile, 0.8), up = ([x, z]) => [x, y1, z];
  for (let k = 0; k < legs; k++) {
    right.push(line(side(k, half), side(k + 1, half)));
    left.push(line(side(k + 1, -half), side(k, -half)));
    for (const d of [half + over, -half - over]) p.quad(up(side(k, d)), up(side(k + 1, d)), ridge[(k + 1) % n], ridge[k], [dim, dim, tile, tile]);
  }
  const ends = closed ? [] : [line(side(0, -half), side(0, half)), line(side(n - 1, half), side(n - 1, -half))];
  if (!closed && rise) for (const k of [0, n - 1]) p.tri(up(side(k, half + over)), up(side(k, -half - over)), ridge[k], hip ? [dim, dim, tile] : color);
  for (const f of [...right, ...left, ...ends]) wall(p, f, { y0, y1, color, low });
  return { right, left, ends };
}

export const TORRI = {
  // Torre di Pisa: piano terreno ad arcate cieche, sei loggiati, cella campanaria più stretta. La torre vera pende verso
  // sud; il modello è girato di un quarto e pende verso destra nella vista predefinita.
  Q39054: work("torre-di-pisa", {
    altezza_m: 55.86, diametro_base_m: 15.484, inclinazione_gradi: 3.97, loggiati: 6, altezza_loggiato_m: 5.82,
    colonne_per_loggiato: 30, arcate_cieche: 15, diametro_cella_m: 12.85, altezza_cella_m: 8.57,
  }, (p, fine, m) => {
    const MARBLE = "#f4eee0", GREY = "#b9b6ae", SHADE = "#8f887c", R = m.diametro_base_m / 2, H = m.altezza_m;
    const h = m.altezza_loggiato_m, G = H - m.altezza_cella_m - m.loggiati * h, CORE = R - 1.75, LEDGE = R + 0.42, n = fine ? 30 : 12;
    // prato e catino di marmo attorno alla base
    plate(p, round(14, 14, fine ? 24 : 12), 0.2, GRASS);
    drum(p, { n: fine ? 24 : 12, r0: 11, y0: 0.2, y1: 0.7, color: "#d9d0bd", top: "#e3dbc9" });
    const aside = moved(0, 0, 0, TAU / 4), lean = leaning(m.inclinazione_gradi);
    // il piede della torre sprofonda nel catino dal lato verso cui pende: lì si ferma al fondo
    p.within(at => { const [x, y, z] = aside(lean(at)); return [x, Math.max(0, y), z]; }, () => {
      const base = ring(R - 0.7), tier = ring(R);
      drum(p, { n: fine ? 30 : 12, r0: R + 0.5, r1: R + 0.3, y0: 0, y1: 1.6, color: "#d5ccba" });
      if (fine) {
        arcade(p, base, { n: m.arcate_cieche, y0: 1.6, y1: G - 0.6, open: 0.8, spring: G * 0.63, rise: 1.25, seg: 6, depth: 0.4, color: MARBLE,
          dark: "#aaa08f", jamb: GREY });
        columns(p, base, { n: m.arcate_cieche, y0: 1.6, y1: G * 0.64, r: 0.5, w: 0.15, sides: 5, color: MARBLE, low: "#cfc7b8" });
        for (let k = 0; k < m.arcate_cieche; k++) {   // losanghe grigie negli archi
          const u = (k + 0.5) / m.arcate_cieche, y = G * 0.61;
          p.quad(base(u - 0.009, y, -0.3), base(u, y - 0.8, -0.3), base(u + 0.009, y, -0.3), base(u, y + 0.8, -0.3), "#7f8486");
        }
      } else wall(p, base, { n, y0: 1.6, y1: G - 0.6, color: "#e6dfd0" });
      const floor = y => sweep(p, ring(0), { n, profile: [[LEDGE, y - 0.62], [LEDGE, y], [CORE, y]], colors: [MARBLE, "#dcd4c4"] });
      floor(G);
      for (let k = 0; k < m.loggiati; k++) {
        const y = G + k * h;
        if (!fine) { sweep(p, ring(R - 0.35), { n, profile: [[0, y], [0, y + h - 0.62]], colors: [["#d6cebf", "#aaa294"]] }); floor(y + h); continue; }
        wall(p, ring(CORE), { n: 15, y0: y, y1: y + h - 0.6, color: "#a39b8d", low: "#dad2c3" });
        columns(p, tier, { n: m.colonne_per_loggiato, y0: y, y1: y + 3.75, r: 0.3, w: -0.32, sides: 4, color: "#fffaf0", low: "#e4dccd" });
        arcade(p, tier, { n: m.colonne_per_loggiato, y0: y + 3.6, y1: y + h - 0.6, open: 0.7, spring: y + 3.6, rise: 0.75, w: -0.05, color: MARBLE, low: MARBLE, dark: SHADE });
        floor(y + h);
      }
      // cella campanaria: sei fornici con le campane fra lesene, aperta in cima
      const y = G + m.loggiati * h, cell = ring(m.diametro_cella_m / 2);
      if (fine) {
        arcade(p, cell, { n: 6, y0: y, y1: H - 0.9, open: 0.4, sill: y + 0.4, spring: y + 4.6, rise: 1.35, seg: 6, depth: 1.5, color: MARBLE, dark: "#4b443c" });
        arcade(p, cell, { u0: 1 / 12, u1: 13 / 12, n: 6, y0: y + 4.6, y1: H - 0.9, open: 0.16,
          sill: y + 4.6, spring: y + 5.8, rise: 0.5, w: 0.04, color: MARBLE, low: MARBLE, dark: SHADE });
        columns(p, cell, { u0: 1 / 24, u1: 25 / 24, n: 12, y0: y, y1: H - 0.9, r: 0.42, sides: 4, color: "#fffaf0" });
        band(p, ring(m.diametro_cella_m / 2), { n: 24, y0: H - 0.9, y1: H, out: 0.5, color: MARBLE });
        for (let k = 0; k < 6; k++) {
          const [x, , z] = cell((k + 0.5) / 6, 0, -0.4);
          drum(p, { x, z, n: 6, r0: 0.95, r1: 0.45, y0: y + 2.3, y1: y + 4.1, color: "#6d8272", top: "#6d8272" });
        }
      } else arcade(p, cell, { n: 12, y0: y, y1: H, open: 0.7, sill: y + 0.6, spring: y + 5.4, color: MARBLE, dark: SHADE, skip: k => k % 2 });
      sweep(p, cell, { n: fine ? 24 : 12, profile: [[0, H], [-1.5, H], [-1.5, H - 2.4]], colors: ["#e9e1d1", [SHADE, "#5c554b"]] });
      plate(p, round(m.diametro_cella_m / 2 - 1.5, m.diametro_cella_m / 2 - 1.5, 12), H - 2.4, "#a79d8c");
    });
  }, { turned: true }),

  // Castel del Monte: ottagono con una torre ottagonale a ogni spigolo, il cortile ottagonale scoperto, le bifore e, a
  // est, il portale di breccia corallina.
  Q215897: work("castel-del-monte", {
    lati: 8, torri: 8, lato_fra_le_torri_m: 10.3, diametro_torre_m: 7.9, lato_cortile_m: 7.36, altezza_muri_m: 22, altezza_torri_m: 23,
    diametro_m: 56,
  }, (p, fine, m) => {
    const LIME = "#f2dca6", WARM = "#dcbf88", CORAL = "#c08a72", n = m.lati, half = Math.sin(Math.PI / n);
    const r = (m.lato_fra_le_torri_m + m.diametro_torre_m) / 2 / half, court = m.lato_cortile_m / 2 / half, t = m.diametro_torre_m / 2;
    const H = m.altezza_muri_m, T = m.altezza_torri_m, SILL = 12.4, TERRACE = H - 1.5;
    plate(p, round(m.diametro_m / 2 + 3.4, m.diametro_m / 2 + 3.4, 24), 0.2, GRASS);
    drum(p, { n: 24, r0: m.diametro_m / 2 + 1.5, y0: 0.2, y1: 0.7, color: "#cbb98f", top: "#d8c9a2" });
    const inner = sides(n, court), walk = sides(n, r - 1.5), edge = sides(n, court + 0.9), rows = fine ? 6 : 1, cols = fine ? 4 : 1;
    sides(n, r).forEach((f, k) => {
      // muro a corsi di conci dal colore appena diverso
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = j / rows, c = fine ? shade(mix(LIME, WARM, jitter(k * 41 + j * 7 + i)), 0.86 + a * 0.16) : LIME;
        sweep(p, f, { u0: f.span * i / cols, u1: f.span * (i + 1) / cols, profile: [[0, a * H], [0, (j + 1) / rows * H]], colors: [fine ? c : [shade(LIME, 0.78), LIME]] });
      }
      const g = inner[k], L = f.span, l = g.span, back = walk[k], rim = edge[k], B = back.span, e = rim.span;
      // parapetto, terrazza verso il cortile e parete del cortile, buia in basso
      p.quad(f(0, H), f(L, H), back(B, H), back(0, H), "#f3e6c4");
      p.quad(back(0, H), back(B, H), back(B, TERRACE), back(0, TERRACE), shade(WARM, 0.75));
      p.quad(back(0, TERRACE), back(B, TERRACE), rim(e, TERRACE), rim(0, TERRACE), ["#cdbb92", "#cdbb92", "#e3d3a9", "#e3d3a9"]);
      p.quad(rim(0, TERRACE), rim(e, TERRACE), rim(e, TERRACE + 0.9), rim(0, TERRACE + 0.9), WARM);
      p.quad(rim(0, TERRACE + 0.9), rim(e, TERRACE + 0.9), g(l, TERRACE + 0.9), g(0, TERRACE + 0.9), "#f3e6c4");
      p.quad(g(0, TERRACE + 0.9), g(l, TERRACE + 0.9), g(l, 0.4), g(0, 0.4), [WARM, WARM, "#6f5c42", "#6f5c42"]);
      const yard = inside(g, 0);
      if (fine) {
        const one = { u0: L / 2 - 6, u1: L / 2 + 6, n: 1, w: 0.05, dark: WINDOW };
        arcade(p, f, { ...one, y0: 13.2, y1: 19, open: 0.15, sill: 14, spring: 16, rise: 1.2, color: shade(LIME, 1.02), low: shade(LIME, 0.98) });
        arcade(p, f, { ...one, y0: 4, y1: 9.6, open: 0.07, sill: 5.6, spring: 7.6, rise: 0.5, color: shade(LIME, 0.94), low: shade(LIME, 0.9) });
        band(p, f, { y0: SILL, y1: SILL + 0.7, out: 0.6, color: "#f6ebcc" });
        band(p, f, { y0: 0.5, y1: 2.2, out: 0.8, color: WARM });
        arcade(p, yard, { n: 1, y0: 10, y1: 19.6, w: 0.05, open: 0.2, sill: 13.4, spring: 16.4, rise: 0.8, color: shade(WARM, 0.8), low: shade(WARM, 0.6), dark: "#3a2e22" });
      } else pane(p, f, L / 2, 1.2, 13.8, 17.4, WINDOW);
    });
    plate(p, inner.map(f => { const [x, , z] = f(0, 0); return [x, z]; }), 0.5, "#8d7a5a");
    for (let k = 0; k < m.torri; k++) {
      const a = (k - 0.5) * TAU / n, x = r * Math.sin(a), z = r * Math.cos(a), tone = fine ? shade(LIME, 0.94 + jitter(k * 9) * 0.1) : LIME;
      const at = ring(t), tower = { x, z, n: 8, turn: a };
      if (fine) {
        drum(p, { ...tower, r0: t + 0.75, r1: t + 0.1, y0: 0, y1: 2.4, color: WARM, top: null });
        for (let j = 0; j < 4; j++) {
          const [q, s] = [2.4 + (T - 2.4) * j / 4, 2.4 + (T - 2.4) * (j + 1) / 4], c = mix(tone, WARM, jitter(k * 17 + j) * 0.5);
          drum(p, { ...tower, r0: t, y0: q, y1: s, color: shade(c, 0.93 + j * 0.03), low: shade(c, 0.86 + j * 0.03), top: null });
        }
        p.within(moved(x, 0, z, a), () => {
          const about = { u0: 1 / 16, u1: 17 / 16, n: 8 };
          sweep(p, at, { ...about, profile: [[0, SILL - 0.1], [0.55, SILL], [0.55, SILL + 0.7], [0, SILL + 1.1]], colors: ["#d9c598", "#f6ebcc", "#f6ebcc"] });
          sweep(p, at, { ...about, profile: [[0, T], [-0.9, T], [-0.9, T - 0.8]], colors: ["#f8edd0", shade(WARM, 0.7)] });
          for (const y of [6, 16]) pane(p, at, 0, 0.012, y, y + 2.4, WINDOW, 0);
        });
        drum(p, { ...tower, r0: t - 0.85, y0: T - 0.9, y1: T - 0.8, color: "#bfae85", top: "#cbb98f" });
      } else drum(p, { ...tower, r0: t, y0: 0, y1: T, color: tone, low: shade(tone, 0.76), top: "#d8c79c" });
    }
    // portale verso est: stipiti e timpano di breccia corallina, porta buia, scala a due rampe
    p.within(moved(0, 0, 0, TAU / 4), () => {
      const z = r * Math.cos(Math.PI / n);
      if (!fine) { box(p, [-2.6, 2.6], [0, 11.5], [z - 0.5, z + 0.9], CORAL); return; }
      box(p, [-3, 3], [2.6, 10.4], [z - 0.5, z + 0.9], CORAL, { low: shade(CORAL, 0.85) });
      roof(p, [-3.5, 3.5], [z - 0.5, z + 1.3], [10.4, 12.8], { axis: "z", color: shade(CORAL, 1.1), wall: shade(CORAL, 1.15) });
      arcade(p, line([-3, z + 0.95], [3, z + 0.95]), { n: 1, y0: 2.6, y1: 9.6, open: 0.42, sill: 2.8, spring: 6.4, rise: 1.7, color: CORAL, dark: "#2c2018" });
      for (const s of [-1, 1]) {
        p.quad([s * 2.4, 2.6, z + 0.9], [s * 2.4, 2.6, z + 3], [s * 6, 0.7, z + 3], [s * 6, 0.7, z + 0.9], "#e2d3ab");
        p.tri([s * 2.4, 2.6, z + 3], [s * 6, 0.7, z + 3], [s * 2.4, 0.7, z + 3], "#bda981");
      }
      box(p, [-2.4, 2.4], [0.7, 2.6], [z + 0.9, z + 3], "#cbb88f", { top: "#e2d3ab" });
    });
  }),

  // Grattacielo Pirelli: lastra sottile dalle due punte smussate e cieche, tre campi di finestre a nastro per facciata divisi da due
  // piloni che si assottigliano salendo, il tetto staccato in cima.
  Q920809: work("grattacielo-pirelli", {
    altezza_m: 127.1, altezza_tetto_m: 124.1, lunghezza_m: 70.5, larghezza_m: 18.5, piani: 31, piloni_per_facciata: 2,
    pilone_base_m: 2, pilone_cima_m: 0.5,
  }, (p, fine, m) => {
    const PANEL = "#cfcdc4", STRIP = "#e4e2d8", GLASS = "#5d6f79", PYLON = "#f1eee4", L = m.lunghezza_m / 2, W = m.larghezza_m / 2, H = m.altezza_m, T = m.altezza_tetto_m;
    const FLAT = 25.6, TIP = 1.7, SLIT = 1.2, hull = d => [[-FLAT, W + d], [FLAT, W + d], [L + d, TIP + d], [L + d, -TIP - d], [FLAT, -W - d], [-FLAT, -W - d], [-L - d, -TIP - d], [-L - d, TIP + d]];
    const ground = 5.2, crown = 7.4, floors = m.piani - 2, tall = (T - ground - crown) / floors, u = [-12.3, 12.3], P = 1.2;
    p.within(moved(0, 0, 0, -0.55), () => {
      prism(p, hull(4), 0, 0.5, { color: "#b9b3a4", top: "#c9c3b4" });
      const pts = hull(0);
      for (const s of [0, 1]) {
        // punte cieche: lastre lisce oblique e, in testa, la fessura coi balconi
        for (const [a, b] of [[pts[4 * s + 7 & 7], pts[4 * s]], [pts[4 * s + 1], pts[4 * s + 2]]]) {
          const f = line(a, b);
          wall(p, f, { y0: 0.5, y1: T, color: PANEL, low: shade(PANEL, 0.8) });
          if (fine) for (let k = 1; k < 10; k++) pane(p, f, f.span / 2, f.span / 2, k * T / 10 - 0.12, k * T / 10 + 0.12, shade(PANEL, 0.86), 0.06);
        }
        const end = line(pts[4 * s + 2], pts[4 * s + 3 & 7]);
        wall(p, end, { y0: 0.5, y1: T, color: PANEL, low: shade(PANEL, 0.78) });
        pane(p, end, end.span / 2, SLIT, 2, T - 1, "#4a5055", 0.05);
        if (fine) for (let k = 1; k < m.piani; k++) pane(p, end, end.span / 2, SLIT, ground + (k - 1) * tall, ground + (k - 1) * tall + 0.9, STRIP, 0.1);
        // facciata: un nastro di vetro per piano, il piano terreno e l'ultimo tutti di vetro
        const f = line(pts[4 * s], pts[4 * s + 1]), mid = f.span / 2;
        wall(p, f, { y0: 0.5, y1: T, color: STRIP, low: shade(STRIP, 0.84) });
        const bays = [[0.4, mid + u[0] - P - 1.5, 7], [mid + u[0] + P + 1.5, mid + u[1] - P - 1.5, 14], [mid + u[1] + P + 1.5, f.span - 0.4, 7]];
        for (const [a, b, n] of bays) {
          pane(p, f, (a + b) / 2, (b - a) / 2, 0.8, ground - 0.9, GLASS);
          pane(p, f, (a + b) / 2, (b - a) / 2, T - crown + 0.5, T - 0.4, shade(GLASS, 0.85));
          for (let k = 0; k < floors; k += fine ? 1 : 3) {
            const y0 = ground + k * tall, y1 = y0 + tall * (fine ? 0.52 : 1.7);
            pane(p, f, (a + b) / 2, (b - a) / 2, y0, y1, GLASS);
            if (fine) for (let i = 1; i < n; i += 2) {   // tende e riflessi: un vetro ogni tanto è più chiaro
              const v = jitter(k * 13 + i * 7 + a + s * 91), c = (b - a) / n;
              if (v < 0.36) pane(p, f, a + (i + 0.5) * c, c * 0.46, y0, y1, v < 0.14 ? "#8c9a9f" : "#46565f", 0.14);
            }
          }
        }
        for (const at of u) {
          pane(p, f, mid + at, P + 1.3, 0.8, T - 0.4, shade(GLASS, 0.8), 0.12);
          const [b, t] = [m.pilone_base_m / 2, m.pilone_cima_m / 2], q = (e, y, w) => f(mid + at + e, y, w);
          p.quad(q(-b, 0.5, 0.6), q(b, 0.5, 0.6), q(t, T, 0.6), q(-t, T, 0.6), [shade(PYLON, 0.88), shade(PYLON, 0.88), PYLON, PYLON]);
          if (fine) for (const e of [-1, 1]) p.quad(q(e * b, 0.5, 0.6), q(e * b, 0.5, 0.1), q(e * t, T, 0.1), q(e * t, T, 0.6), shade(PYLON, 0.7));
        }
      }
      // in cima: il piano arretrato e la lastra del tetto, scura, che sporge staccata
      prism(p, hull(-1.6), T, H - 0.9, { color: "#565a58", top: null });
      plate(p, pts, T, "#a7a398");
      prism(p, hull(1), H - 0.9, H, { color: "#6d6f6b", low: "#565854", top: "#a9a89e" });
    });
  }, { turned: true }),

  // Mole Antonelliana: il corpo col pronao e, sul retro, il braccio più largo, due tamburi rientranti, la grande volta a padiglione
  // coi costoloni, il tempietto a due ordini, la lanterna e la guglia coi terrazzini tondi, con la stella in cima.
  Q201902: work("mole-antonelliana", {
    altezza_m: 167.5, lato_base_m: 50, larghezza_corpo_m: 39.6, profondita_base_m: 44, colonne_pronao: 6, larghezza_cupola_m: 30.6, quota_cupola_m: 80, quota_terrazza_m: 85, colonne_tempietto: 6,
    ordini_tempietto: 2, quota_guglia_m: 113, terrazzini: 10, punte_stella: 12, stella_m: 2.4,
  }, (p, fine, m) => {
    const STONE = "#e6dac3", PINK = "#d8ad92", COLUMN = "#f4ecdc", SLATE = "#8c938d", RIB = "#d5d3c4", H = m.altezza_m;
    const four = h => faces([-h, h], [-h, h]);
    p.within(moved(0, 0, 0, 0.5), () => {
      const cornice = (list, y0, y1, out) => list.forEach(f => band(p, f, { u0: -out, u1: f.span + out, y0, y1, out, color: STONE }));
      // pianta: il corpo largo A per parte, dietro il braccio trasversale largo B per parte, davanti il pronao; la cupola sta in (0, 0)
      const A = m.larghezza_corpo_m / 2, B = m.lato_base_m / 2, BACK = -20.6, NECK = -7.5, FRONT = 18.5, END = BACK + m.profondita_base_m;
      const fronts = [[[-A, FRONT], [A, FRONT]], [[A, FRONT], [A, NECK]], [[A, NECK], [B, NECK]], [[B, NECK], [B, BACK]], [[B, BACK], [-B, BACK]], [[-B, BACK], [-B, NECK]],
        [[-B, NECK], [-A, NECK]], [[-A, NECK], [-A, FRONT]]].map(([a, b]) => line(a, b));
      // corpo: tre ordini di finestroni fra le lesene, zoccolo, cornicione e tetto d'ardesia
      fronts.forEach((f, k) => {
        const L = f.span, n = Math.max(1, Math.round(L / (fine ? 5.4 : 11)));
        wall(p, f, { y0: 0, y1: 23, color: fine ? PINK : mix(PINK, STONE, 0.4), low: shade(PINK, 0.72) });
        if (!fine) { windows(p, f, { n, half: 1.7, rows: [[2.5, 7], [10, 19]] }); return; }
        pane(p, f, L / 2, L / 2, 0, 1.6, shade(STONE, 0.8));
        for (const [a, b] of [[7.4, 8.4], [15.2, 16]]) pane(p, f, L / 2, L / 2, a, b, STONE, 0.35);
        columns(p, f, { u0: 0.7, u1: L - 0.7, n, last: true, y0: 0, y1: 22, r: 0.85, sides: 4, half: true, color: COLUMN });
        for (let i = 0; i < n; i++) {
          const u = 0.7 + (i + 0.5) * (L - 1.4) / n;
          if (!k && Math.abs(u - L / 2) < 14) continue;         // dietro il pronao
          light(p, f, u, 1.25, 1.8, 5.2, { rise: 0.9, frame: COLUMN });
          pane(p, f, u, 1.7, 9, 14.4, COLUMN, 0.12); pane(p, f, u, 1.2, 9.4, 13.8, WINDOW, 0.2);
          pane(p, f, u, 1.5, 16.9, 20.6, COLUMN, 0.12); pane(p, f, u, 1.05, 17.2, 20.2, WINDOW, 0.2);
        }
      });
      cornice(fronts, 22, 23.4, fine ? 1.3 : 0.8);
      const T1 = 17.85, T2 = 15.75;
      const eave = [[-A - 0.6, FRONT + 0.6], [A + 0.6, FRONT + 0.6], [A + 0.6, BACK - 0.6], [-A - 0.6, BACK - 0.6]], ridge = [[-T1, T1], [T1, T1], [T1, -T1], [-T1, -T1]], dim = shade(SLATE, 0.7);
      eave.forEach((a, k) => { const b = eave[(k + 1) % 4], [c, d] = [ridge[k], ridge[(k + 1) % 4]];
        p.quad([a[0], 23.4, a[1]], [b[0], 23.4, b[1]], [d[0], 27.8, d[1]], [c[0], 27.8, c[1]], [dim, dim, SLATE, SLATE]); });
      roof(p, [-B - 0.6, B + 0.6], [BACK - 0.6, NECK + 0.6], [23.4, 27.4], { axis: "x", hip: 7, color: SLATE, low: dim });
      // primo tamburo, con la loggia di colonne sotto la gronda d'ardesia
      four(T1).forEach(f => {
        wall(p, f, { y0: 23, y1: 36, color: STONE, low: shade(PINK, 0.8) });
        if (fine) {
          windows(p, f, { u0: 1, u1: f.span - 1, n: 8, half: 0.8, rows: [[28.4, 30]], frame: COLUMN });
          arcade(p, f, { u0: 0.6, u1: f.span - 0.6, n: 12, y0: 31, y1: 36, w: 0.05, open: 0.66, sill: 31.6, spring: 35.2, color: COLUMN, low: COLUMN });
          columns(p, f, { u0: 0.6, u1: f.span - 0.6, n: 12, last: true, y0: 31, y1: 35.6, r: 0.42, w: 0.35, sides: 4, color: COLUMN });
        } else windows(p, f, { n: 5, half: 1.2, rows: [[31.4, 35]] });
      });
      drum(p, { n: 4, r0: square(T1 + 1.9), r1: square(T2), y0: 35.8, y1: 39.2, color: SLATE, low: shade(SLATE, 0.66), top: null });
      // secondo tamburo: cinque lunette per lato
      four(T2).forEach(f => {
        wall(p, f, { y0: 38, y1: 45.5, color: STONE, low: shade(STONE, 0.74) });
        const n = 5;
        for (let i = 0; i < (fine ? n : 3); i++) light(p, f, f.span * (i + 0.5) / (fine ? n : 3), fine ? 2.3 : 3, 40.4, 41.4, { rise: 2.3, seg: fine ? 6 : 3, frame: fine ? COLUMN : null });
      });
      cornice(four(T2), 44.6, 45.6, fine ? 1 : 0.6);
      // volta: quattro vele curve in alto e piane in orizzontale, coi costoloni verticali e i correnti
      const top = m.quota_cupola_m, h0 = m.larghezza_cupola_m / 2;
      const curve = [[45.5, 1], [51.5, 0.965], [57.6, 0.908], [62, 0.828], [66, 0.725], [70, 0.606], [74, 0.487], [77.2, 0.37], [top, 0.29]].map(([y, v]) => [v * h0, y]);
      const profile = fine ? curve : [0, 2, 4, 6, 8].map(k => curve[k]);
      dome(p, { n: 4, profile: profile.map(([h, y]) => [square(h), y]), panel: SLATE, low: shade(SLATE, 0.72), rib: RIB, width: fine ? 1.1 : 1.3, out: 0.5, flat: true });
      if (fine) for (let q = 0; q < 4; q++) p.within(moved(0, 0, 0, q * TAU / 4), () => {
        for (let i = 0; i + 1 < profile.length; i++) {
          const [a, b] = [profile[i], profile[i + 1]], on = (s, [h, y], e, d) => [s * h + e, y, h + d];
          for (let k = 1; k < 10; k++) {
            const s = k / 5 - 1;
            if (Math.abs(s) * b[0] > b[0] - 0.3 || (k % 2 && i > 5)) continue;
            p.quad(on(s, a, -0.16, 0.22), on(s, a, 0.16, 0.22), on(s, b, 0.16, 0.22), on(s, b, -0.16, 0.22), RIB);
          }
          p.quad(on(-1, a, 0, 0.12), on(1, a, 0, 0.12), [a[0], a[1] + 0.35, a[0] + 0.1], [-a[0], a[1] + 0.35, a[0] + 0.1], shade(SLATE, 0.72));
          for (const s of i === 1 ? [-0.7, -0.3, 0.3, 0.7] : i === 3 ? [-0.5, 0.5] : i === 5 ? [0] : []) {
            const q = on(s, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 0, 0.3);
            box(p, [q[0] - 0.6, q[0] + 0.6], [q[1] - 0.9, q[1] + 0.9], [q[2] - 1.2, q[2] + 0.4], "#4a4a44", { top: RIB });
          }
        }
      });
      // tempietto: mensole, terrazza con la balaustra, due ordini di sei colonne per lato, un timpano per lato
      const terrace = m.quota_terrazza_m, s0 = 0.29 * h0, cell = 4.3, orders = [[terrace, 92.6], [93.6, 100.2]];
      drum(p, { n: 4, r0: square(s0), r1: square(6.5), y0: top, y1: terrace, color: STONE, low: shade(SLATE, 0.72), top: "#a9a596" });
      if (fine) four(5.6).forEach(f => windows(p, f, { u0: 0.4, u1: f.span - 0.4, n: 7, half: 0.45, rows: [[81.8, 83.8]], w: 0.15 }));
      four(6.4).forEach(f => pane(p, f, f.span / 2, f.span / 2, terrace, terrace + 1.1, fine ? "#c9c4b2" : STONE, 0));
      for (const [y0, y1] of orders.slice(0, m.ordini_tempietto)) {
        four(cell - 1.3).forEach(f => wall(p, f, { y0, y1, color: "#6e6a5c", low: "#4d493f" }));
        four(cell).forEach(f => {
          if (fine) columns(p, f, { n: m.colonne_tempietto - 1, y0, y1, r: 0.36, sides: 5, color: COLUMN });
          else windows(p, f, { n: 4, half: 0.45, rows: [[y0, y1]], color: COLUMN, w: 0 });
        });
        drum(p, { n: 4, r0: square(cell + 0.6), r1: square(cell + 0.8), y0: y1, y1: y1 + 1, color: STONE, top: "#b4b0a0" });
      }
      const y2 = orders[1][1] + 1;
      for (const axis of ["x", "z"]) roof(p, [-cell - 0.8, cell + 0.8], [-cell - 0.8, cell + 0.8], [y2, y2 + 2.6], { axis, color: SLATE, wall: COLUMN });
      // lanterna: due giri di colonnine, poi la guglia ottagona coi terrazzini
      const spire = m.quota_guglia_m, k = fine ? 12 : 6;
      for (const [a, b, r] of [[y2 + 1.4, 107.6, 3.5], [107.6, spire, 2.9]]) {
        drum(p, { n: k, r0: r - 0.7, y0: a, y1: b, color: "#7b7768", low: "#55513f", top: null });
        if (fine) columns(p, ring(r), { n: 10, y0: a, y1: b - 0.7, r: 0.3, sides: 3, color: COLUMN });
        drum(p, { n: k, r0: r + 0.2, r1: r + 0.5, y0: b - 0.8, y1: b, color: STONE, top: "#a9a596" });
      }
      const foot = H - m.stella_m, wide = y => 2.35 - 2.05 * ((y - spire) / (foot - spire)) ** 0.8;
      const steps = Array.from({ length: m.terrazzini }, (_, k) => spire + (foot - spire) * (1 - (1 - (k + 0.6) / m.terrazzini) ** 1.2));
      [spire, ...steps.filter((_, k) => fine || k % 2), foot].forEach((y, j, all) => {
        if (j + 1 === all.length) return;
        drum(p, { n: fine ? 8 : 4, r0: wide(y), r1: Math.max(0.12, wide(all[j + 1]) * 0.96), y0: y, y1: all[j + 1], color: SLATE, low: shade(SLATE, 0.85), top: null });
        if (j) drum(p, { n: fine ? 10 : 4, r0: wide(y) + 0.35, r1: wide(y) + 0.6, y0: y - 0.55, y1: y + 0.35, color: RIB, top: fine ? shade(RIB, 0.85) : null });
      });
      // stella: dodici punte in un piano verticale, dorata
      const r = m.stella_m / 2, c = H - r;
      for (let i = 0; i < m.punte_stella; i++) {
        const a = i / m.punte_stella * TAU, e = TAU / m.punte_stella / 2;
        const at = (t, d) => [d * Math.sin(t), c + d * Math.cos(t), 0];
        p.tri(at(a, r), at(a + e, r * 0.4), at(a - e, r * 0.4), "#e8b53c");
        p.tri(at(a + e, r * 0.4), at(a - e, r * 0.4), [0, c, 0.15], "#e8b53c");
      }
      // pronao: sei colonne giganti sulla scalinata, trabeazione e timpano
      const half = 14.4, z = END - 1.2;
      for (let k = 0; k < (fine ? 4 : 1); k++) box(p, [-half - 1.6 + k * 0.3, half + 1.6 - k * 0.3], [k * 0.45, fine ? (k + 1) * 0.45 : 1.8], [FRONT, z + 2.4 - k * 0.5], "#cbbfa8");
      columns(p, line([-half + 1.2, z], [half - 1.2, z]), { n: m.colonne_pronao - 1, last: true, y0: 1.8, y1: 22.4, r: 1.15, sides: fine ? 10 : 4, color: COLUMN });
      box(p, [-half, half], [22.4, 25], [FRONT - 0.5, END], STONE, { low: STONE });
      roof(p, [-half - 0.6, half + 0.6], [FRONT - 1.5, END + 0.6], [25, 30], { axis: "z", color: SLATE, wall: COLUMN });
      if (fine) {
        const f = line([-half, FRONT], [half, FRONT]);
        for (let i = 0; i < 5; i++) for (const [a, b] of [[2, 6], [9.4, 14], [16.8, 20.4]]) pane(p, f, 2.6 + i * 5.75, 1.2, a, b, WINDOW, 0.4);
        p.tri([-8.4, 25.6, END + 0.65], [8.4, 25.6, END + 0.65], [0, 28.6, END + 0.65], shade(STONE, 0.78));
      }
    });
  }, { turned: true }),

  // Torre del Mangia: fusto di mattoni altissimo, corona bianca a sbalzo, cella campanaria; ai piedi la Cappella di Piazza e il
  // Palazzo Pubblico, che piega appena seguendo la piazza del Campo. La fronte sulla piazza, vera a nord, qui guarda a sud.
  Q2472396: work("torre-del-mangia", {
    altezza_m: 88, larghezza_torre_m: 7, quota_corona_m: 68, larghezza_corona_m: 10.3, archi_corona_per_lato: 4, larghezza_palazzo_m: 60,
    altezza_palazzo_m: 42, altezza_cappella_m: 16,
  }, (p, fine, m) => {
    const BRICK = "#bd8468", PALE = "#d9ccb0", WHITE = "#f3eee0", ROOF = "#a27a62", H = m.altezza_m, t = m.larghezza_torre_m / 2;
    p.within(moved(0, 0, 0, 0.3), () => p.within(moved(-m.larghezza_palazzo_m / 2 + 4, 0, 6), () => {
      const W = m.larghezza_palazzo_m, BACK = -24, stone = 10.7, C0 = 23.3, C1 = 44.4;      // da C0 a C1 il corpo di mezzo
      // fronte del palazzo: tre corpi, piano terreno di travertino e sopra mattoni; ogni bifora ha la ghiera bianca
      const piece = (a, b, y1, n, floors, back, x0, x1) => {
        const f = line(a, b), L = f.span;
        prism(p, [a, b, [x1, back], [x0, back]], 0, y1, { color: BRICK, low: shade(BRICK, 0.74), top: null });
        plate(p, [[a[0] + 0.8, a[1] - 0.8], [b[0] - 0.8, b[1] - 0.8], [x1 - 0.8, back + 0.8], [x0 + 0.8, back + 0.8]], y1 - 1, shade(ROOF, 0.8));
        roof(p, [x0 + 1.6, x1 - 1.6], [back + 1.6, -2], [y1 - 0.9, y1 + 1.6], { axis: "z", hip: 5, color: ROOF });
        pane(p, f, L / 2, L / 2, 0, stone, fine ? PALE : shade(PALE, 0.95));
        for (let k = 0; k < n; k++) {
          const u = L * (k + 0.5) / n, h = L / n;
          light(p, f, u, h * 0.27, 0, 4.6, { rise: 2.2, keen: true, frame: fine ? "#efe5cd" : null, edge: 0.5, w: 0.14, seg: fine ? 6 : 2 });
          for (const y of floors) {
            light(p, f, u, h * 0.3, y, y + 2.9, { rise: 2, keen: true, color: fine ? WHITE : "#7d6553", w: 0.14, seg: fine ? 6 : 2 });
            if (fine) for (const e of [-1, 0, 1]) pane(p, f, u + e * h * 0.18, h * 0.065, y + 0.2, y + 2.8, WINDOW, 0.24);
          }
        }
        if (fine) band(p, f, { y0: stone, y1: stone + 0.6, out: 0.4, color: "#efe5cd" });
        for (const y of floors.slice(1)) if (fine) band(p, f, { y0: y - 1.4, y1: y - 0.9, out: 0.3, color: "#efe5cd" });
        corbels(p, f, { n: Math.round(L / (fine ? 1.4 : 4)), y0: y1 - 2, y1: y1 - 0.9, out: 0.5, lip: 0.9, color: BRICK });
        const edges = [f, line(b, [x1, back]), line([x1, back], [x0, back]), line([x0, back], a)];
        if (fine) for (const g of edges.slice(1)) windows(p, g, { n: Math.round(g.span / 4.6), half: 0.75, rows: [[4, 6.4], [14, 16.8], [21.4, 23.6]], frame: PALE, edge: 0.25 });
        edges.forEach((g, i) => merlons(p, g, { n: Math.round(g.span / (fine ? 2 : 5)), y: y1, h: 1.7, w: i ? 0 : 0.5, color: BRICK, plain: !fine }));
      };
      const mid = m.altezza_palazzo_m - 6;
      piece([2 * t, 1.6], [C0, 0], 27.4, 4, [13, 20.4], BACK, 2 * t, C0);
      piece([C1, 0], [W, 2], 24.6, 3, [13, 19], BACK + 2, C1, W);
      box(p, [13, C0 + 0.2], [26, 33.6], [BACK + 3, -8], BRICK, { top: null });
      flat(p, [13, C0 + 0.2], [BACK + 3, -8], 33, shade(ROOF, 0.8));
      roof(p, [14.4, C0 - 1.2], [BACK + 4.4, -9.4], [33.1, 35], { axis: "z", hip: 3.4, color: ROOF });
      faces([13, C0 + 0.2], [BACK + 3, -8]).forEach(f => merlons(p, f, { n: fine ? Math.round(f.span / 2) : 2, y: 33.6, h: 1.6, color: BRICK, plain: !fine }));
      piece([C0, 0], [C1, 0], mid, 4, [13, 20.4], BACK, C0, C1);
      const front = line([C0, 0], [C1, 0]), half = front.span / 2;
      disc(p, front, half, 30.6, 2.7, WHITE, 0.16, fine ? 14 : 6);
      if (fine) {
        disc(p, front, half, 30.6, 1.9, "#4f6a80", 0.24, 12);
        disc(p, front, half, 30.6, 0.9, "#e0ad3c", 0.32, 8);
        for (const u of [3.6, 17.5]) light(p, front, u, 0.9, 28.6, 31.4, { keen: true, frame: WHITE });
      }
      // le due torrette campanarie ai capi del corpo di mezzo
      for (const x of [C0, C1 - 3.6]) {
        box(p, [x, x + 3.6], [mid - 1, m.altezza_palazzo_m - 1.3], [-3.4, 0.5], BRICK, { top: ROOF });
        light(p, line([x, 0.5], [x + 3.6, 0.5]), 1.8, 0.7, mid + 0.6, mid + 1.7, {});
        faces([x, x + 3.6], [-3.4, 0.5]).forEach(f => merlons(p, f, { n: 2, y: m.altezza_palazzo_m - 1.3, h: 1.3, deep: 0.6, color: BRICK, plain: !fine }));
      }
      // la torre
      const c = m.quota_corona_m, at = faces([0, 2 * t], [1.6 - 2 * t, 1.6]);
      const courses = fine ? 6 : 1;
      at.forEach((f, k) => {
        for (let j = 0; j < courses; j++) {
          const y0 = j / courses * c, y1 = (j + 1) / courses * c, q = shade(BRICK, 0.94 + jitter(j * 3 + 2) * 0.12);
          wall(p, f, { y0, y1, color: q, low: fine && !j ? shade(q, 0.76) : q });
        }
        if (fine) {
          for (const y of [40, 50]) pane(p, f, t, 0.35, y, y + 1.6, WINDOW);
          light(p, f, t, 0.55, 62.6, 64.8, { keen: true });
        }
        if (k === 0) {
          disc(p, f, t, 33, 2.3, WHITE, 0.14, fine ? 16 : 6);
          if (fine) { pane(p, f, t, 0.14, 31.4, 34.8, "#5b4a3c", 0.22); disc(p, f, t, 33, 0.5, "#5b4a3c", 0.24, 6); }
        }
      });
      // corona di travertino: quattro archi a sbalzo per lato, ballatoio merlato, cella con le campane
      const out = (m.larghezza_corona_m - 2 * t) / 2, cx = t, cz = 1.6 - t;
      at.forEach(f => {
        const g = Object.assign((u, y, w = 0) => { const v = Math.max(0, Math.min(1, (y - c) / 7)); return f(t + (u - t) * (1 + out / t * v), y, w + out * v); }, { span: 2 * t });
        sweep(p, g, { n: 1, profile: [[0, c], [0, c + 7]], colors: [[shade(WHITE, 0.72), WHITE]] });
        for (let k = 0; k < m.archi_corona_per_lato; k++) light(p, g, 2 * t * (k + 0.5) / 4, 0.55, c + 1.8, c + 5,
          { rise: 0.8, keen: true, color: fine ? "#5a4a3d" : "#6d5c4c", seg: fine ? 6 : 2, w: 0.14 });
      });
      const ledge = t + out, deck = c + 9, box4 = h => [[cx - h, cx + h], [cz - h, cz + h]];
      faces(...box4(ledge)).forEach(f => {
        wall(p, f, { y0: c + 7, y1: deck, color: WHITE, low: shade(WHITE, 0.88) });
        if (fine) { band(p, f, { y0: c + 7.2, y1: c + 7.9, out: 0.35, color: WHITE }); windows(p, f, { n: 9, half: 0.28, rows: [[c + 6.5, c + 7]], color: "#6d5c4c" }); }
        merlons(p, f, { n: 5, y: deck, h: 1.8, color: WHITE, plain: !fine });
      });
      flat(p, ...box4(ledge), deck - 0.6, "#c9bda4", 0);
      const b = 3.2, bell = H - 2.8;
      faces(...box4(b)).forEach(f => {
        arcade(p, f, { n: 1, y0: deck - 0.6, y1: bell - 2.2, open: 0.34, sill: deck + 0.4, spring: 81.3, rise: 1.1, depth: fine ? 1.4 : 0, color: WHITE, dark: "#3a3029" });
        corbels(p, f, { u0: -0.7, u1: f.span + 0.7, n: fine ? 6 : 3, y0: bell - 2.2, y1: bell - 1.1, out: 0.7, lip: 1.1, color: WHITE, dark: "#8d7f6b" });
      });
      flat(p, ...box4(b + 0.7), bell - 0.3, "#c9bda4", 0);
      faces(...box4(b + 0.7)).forEach(f => merlons(p, f, { n: 4, y: bell, h: 1.4, deep: 0.7, color: WHITE, plain: !fine }));
      // campanone nel suo castello di ferro, la banderuola in cima
      drum(p, { x: cx, z: cz, n: fine ? 8 : 4, r0: 1, r1: 0.5, y0: bell + 0.6, y1: bell + 2, color: "#5d6a5c" });
      if (fine) for (let k = 0; k < 4; k++) p.within(moved(cx, 0, cz, k * TAU / 4), () => {
        const arch = [[2, bell - 0.3], [1.9, bell + 1.2], [1.2, bell + 2], [0, bell + 2.4]];
        for (let i = 0; i < 3; i++) p.quad([arch[i][0], arch[i][1], -0.15], [arch[i][0], arch[i][1], 0.15], [arch[i + 1][0], arch[i + 1][1], 0.15], [arch[i + 1][0], arch[i + 1][1], -0.15], "#4a453f");
      });
      box(p, [cx - 0.12, cx + 0.12], [bell + 2, H], [cz - 0.12, cz + 0.12], "#4a453f");
      // Cappella di Piazza: loggia di marmo ai piedi della torre
      const [x0, x1, z0, z1] = [t - 4.7, t + 4.7, 1.6, 8.6], top = m.altezza_cappella_m;
      box(p, [x0, x1], [0, 1.1], [z0, z1], "#d9d0bd");
      faces([x0, x1], [z0, z1]).forEach((f, k) => {
        if (k === 2) return;
        arcade(p, f, { n: 1, y0: 1.1, y1: 12.4, open: k ? 0.6 : 0.62, sill: k ? 2.4 : 1.25, spring: 8, rise: 2.7, seg: fine ? 8 : 3, depth: fine ? 3 : 0,
          color: WHITE, dark: "#574a3e", jamb: "#cfc5b2" });
        if (fine) {
          band(p, f, { u0: -0.4, u1: f.span + 0.4, y0: 12.4, y1: 13.6, out: 0.4, color: WHITE });
          columns(p, f, { u0: 0.9, u1: f.span - 0.9, n: 1, last: true, y0: 1.1, y1: 12.4, r: 0.65, sides: 5, half: true, color: WHITE });
        }
      });
      if (!fine) box(p, [x0 - 0.4, x1 + 0.4], [12.4, 13.6], [z0, z1 + 0.4], WHITE);
      roof(p, [x0 - 0.6, x1 + 0.6], [z0, z1 + 0.6], [13.6, top], { axis: "x", hip: 3.8, color: "#b9b2a4" });
    }));
  }, { turned: true }),

  // Lanterna di Genova: due tronchi quadrati di pietra uno sull'altro, ognuno col suo terrazzo su beccatelli, lo stemma della città
  // sul tronco di sotto e in cima la lanterna di vetro; ai piedi il bastione.
  Q776666: work("lanterna-di-genova", {
    altezza_m: 77, tronchi: 2, lato_inferiore_m: 9, lato_superiore_m: 7, quota_terrazzo_inferiore_m: 36, quota_terrazzo_superiore_m: 69.95,
    diametro_lanterna_m: 4, bastione_m: 9,
  }, (p, fine, m) => {
    const STONE = "#c9b79c", ROCK = "#a39a88", PALE = "#d3c4b0", base = m.bastione_m, H = base + m.altezza_m, dark = "#4b4138";
    p.within(moved(0, 0, 0, -0.5), () => {
      // bastione a scarpa con la garitta tonda, il piano e la casa del guardiano
      const foot = [[-15, 12], [9, 14], [16, 4], [13, -13], [-12, -14], [-17, -2]], top = foot.map(([x, z]) => [x * 0.76, z * 0.76]);
      foot.forEach((a, k) => {
        const b = foot[(k + 1) % 6], [c, d] = [top[k], top[(k + 1) % 6]], rows = fine ? 4 : 1;
        for (let j = 0; j < rows; j++) {
          const g = (q, r, v) => [q[0] + (r[0] - q[0]) * v, base * v, q[1] + (r[1] - q[1]) * v], [s, t] = [j / rows, (j + 1) / rows], tone = shade(ROCK, 0.8 + 0.2 * s + jitter(k * 7 + j) * 0.08);
          p.quad(g(a, c, s), g(b, d, s), g(b, d, t), g(a, c, t), [shade(tone, 0.92), shade(tone, 0.92), tone, tone]);
        }
        if (fine) { const f = line(c, d); pane(p, f, f.span / 2, f.span / 2, base, base + 1, PALE, 0); }
      });
      plate(p, top, base, "#b8ad97");
      drum(p, { x: -8.4, z: 7.6, n: fine ? 14 : 8, r0: 4.6, r1: 4, y0: 0, y1: base + 5, color: ROCK, top: "#b8ad97" });
      if (fine) { drum(p, { x: -8.4, z: 7.6, n: 14, r0: 4.3, y0: base + 4.6, y1: base + 5.2, color: PALE }); pane(p, line([-10.4, 11.75], [-6.4, 11.75]), 2, 0.7, base + 2.4, base + 3.6, WINDOW); }
      box(p, [2, 9.4], [base, base + 4.4], [-9, -3], PALE, { top: null });
      roof(p, [1.6, 9.8], [-9.4, -2.6], [base + 4.4, base + 6], { axis: "x", hip: 2.6, color: "#9a6a55" });
      // i due tronchi: feritoie, beccatelli su due file, parapetto
      const trunk = (h, y0, y1, crown, out, n) => {
        const f4 = faces([-h, h], [-h, h]), wide = faces([-h - out, h + out], [-h - out, h + out]), rows = fine ? 5 : 1;
        f4.forEach((f, k) => {
          for (let j = 0; j < rows; j++) {
            const [a, b] = [j, j + 1].map(v => y0 + (y1 - crown - y0) * v / rows), q = shade(STONE, 0.94 + jitter(j * 5 + h) * 0.1);
            wall(p, f, { y0: a, y1: b, color: q, low: j ? q : shade(q, 0.82) });
          }
          for (let j = 0; j < 2; j++) corbels(p, f,
            { u0: -out * (j + 0.5) / 2, u1: f.span + out * (j + 0.5) / 2, n: fine ? n : 4, y0: y1 - crown + j * crown * 0.4,
            y1: y1 - crown + (j + 1) * crown * 0.4,
            w: out * j / 2, out: out / 2, color: PALE, dark });
          if (fine) for (const [v, e] of [[0.12, 0.3], [0.3, -0.2], [0.76, 0.1]]) pane(p, f, h + e * h, 0.32, y0 + (y1 - y0) * v + k * 0.8, y0 + (y1 - y0) * v + 1.2 + k * 0.8, WINDOW);
        });
        wide.forEach(f => {
          wall(p, f, { y0: y1 - crown * 0.2, y1, color: PALE, low: PALE });
          if (fine) { pane(p, f, f.span / 2, f.span / 2, y1, y1 + 0.9, shade(PALE, 0.9), 0);
            windows(p, f, { n: 7, half: f.span / 7 * 0.36, rows: [[y1 + 0.15, y1 + 0.72]], color: "#8a7b6a", w: 0.06 }); }
        });
        plate(p, [[-h - out, h + out], [h + out, h + out], [h + out, -h - out], [-h - out, -h - out]], y1, "#b3a48f");
      };
      const y1 = base + m.quota_terrazzo_inferiore_m, y2 = base + m.quota_terrazzo_superiore_m;
      trunk(m.lato_inferiore_m / 2, base, y1, 6, 1.5, 9);
      trunk(m.lato_superiore_m / 2, y1, y2, 4.2, 1.1, 7);
      // stemma di Genova: croce rossa in un ovale bianco, cornice d'oro, corona
      const f = line([-m.lato_inferiore_m / 2, m.lato_inferiore_m / 2], [m.lato_inferiore_m / 2, m.lato_inferiore_m / 2]), mid = m.lato_inferiore_m / 2, y = base + 21;
      disc(p, f, mid, y, 3.3, "#dcae45", 0.14, fine ? 14 : 6, 1.42);
      disc(p, f, mid, y, 2.1, "#fbf7ec", 0.24, fine ? 14 : 6, 1.42);
      pane(p, f, mid, 0.42, y - 2.8, y + 2.8, "#c2322d", 0.34); pane(p, f, mid, 1.95, y - 0.45, y + 0.45, "#c2322d", 0.34);
      p.quad(f(mid - 1.5, y + 3.9, 0.3), f(mid + 1.5, y + 3.9, 0.3), f(mid + 1.9, y + 5.4, 0.3), f(mid - 1.9, y + 5.4, 0.3), "#b8352f");
      if (fine) for (const e of [-1.5, 0, 1.5]) p.tri(f(mid + e * 0.85 - 0.62, y + 5.3, 0.34), f(mid + e * 0.85 + 0.62, y + 5.3, 0.34), f(mid + e, y + 6.5, 0.34), "#dcae45");
      // la lanterna: basamento, vetri, cupolino a spicchi bianchi e rossi
      const r = m.diametro_lanterna_m / 2, n = fine ? 12 : 6;
      drum(p, { n, r0: r + 0.5, y0: y2, y1: y2 + 1, color: "#d9cfc0", top: "#8d8478" });
      drum(p, { n, r0: r, y0: y2 + 1, y1: y2 + 4.44, color: "#8fb0b4", low: "#5d7f86", top: null });
      if (fine) {
        columns(p, ring(r + 0.05), { n: 12, y0: y2 + 1, y1: y2 + 4.44, r: 0.11, sides: 3, color: "#4c5a56" });
        for (const v of [1, 2.7, 4.35]) drum(p, { n, r0: r + 0.12, y0: y2 + v, y1: y2 + v + 0.18, color: "#4c5a56", top: null });
      }
      const cap = [[r + 0.3, 4.44], [r * 0.86, 5.4], [r * 0.45, 6.05], [0.25, 6.3]], spin = (k, [q, v]) => [q * Math.sin((k - 0.5) * TAU / n), y2 + v, q * Math.cos((k - 0.5) * TAU / n)];
      for (let k = 0; k < n; k++) for (let i = 0; i < 3; i++) p.quad(spin(k, cap[i]), spin(k + 1, cap[i]), spin(k + 1, cap[i + 1]), spin(k, cap[i + 1]),
        k % (fine ? 4 : 2) < (fine ? 2 : 1) ? "#c93a31" : "#f6f1e6");
      drum(p, { n: 4, r0: 0.22, r1: 0.08, y0: y2 + 6.3, y1: H, color: "#5a5650" });
    });
  }, { turned: true }),

  // Torre dell'Elefante: tre muri di calcare bianco e il quarto lato aperto, coi solai di legno a vista; sotto, il fornice della porta;
  // sul lato opposto i due corpi sfalsati, la saracinesca e l'elefantino sulla sua mensola. Il lato aperto guarda a sud.
  Q3995469: work("torre-dell-elefante", {
    altezza_m: 30, altezza_torrino_m: 35, piani: 4, lati_in_pietra: 3, larghezza_m: 16.2, profondita_m: 14,
  }, (p, fine, m) => {
    const LIME = "#efe3c6", WARM = "#d3bd94", WOOD = "#7d4d3a", DECK = "#a07355", H = m.altezza_m, X = m.larghezza_m / 2, Z = m.profondita_m / 2, T = 3.4, OPEN = 9.4;
    p.within(moved(0, 0, 0, 0.42), () => {
      plate(p, Array.from({ length: fine ? 20 : 10 }, (_, k, n = fine ? 20 : 10) => [12 * Math.sin(k / n * TAU), 12 * Math.cos(k / n * TAU)]), 0, "#c4b594");
      // muro a corsi di conci dal colore appena diverso
      const ashlar = (f, y0, y1, seed) => {
        const rows = fine ? Math.max(1, Math.round((y1 - y0) / 1.7)) : 1, cols = fine ? Math.max(1, Math.round(f.span / 2.2)) : 1;
        for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
          const [a, b] = [j, j + 1].map(v => y0 + (y1 - y0) * v / rows), v = jitter(seed * 31 + j * 7 + i * 3), c = fine ? shade(mix(LIME, WARM, v * 0.5), 0.84 + 0.16 * Math.min(1, a / 14)) : LIME;
          sweep(p, f, { u0: f.span * i / cols, u1: f.span * (i + 1) / cols, profile: [[0, a], [0, b]], colors: [fine ? c : [y0 ? LIME : shade(LIME, 0.8), LIME]] });
        }
      };
      const STEP = 3.1, SPLIT = X - 7.7;       // il corpo a est sporge di STEP verso nord
      const plan = [[-X, Z], [-X, -Z + STEP], [SPLIT, -Z + STEP], [SPLIT, -Z], [X, -Z], [X, Z]];
      const outer = [line(plan[5], plan[4]), line(plan[4], plan[3]), line(plan[3], plan[2]), line(plan[2], plan[1]), line(plan[1], plan[0])];
      outer.forEach((f, k) => ashlar(f, 0, H, k + 1));
      // lato aperto: il fornice in basso, sopra le testate dei due muri e i piani di legno
      const south = line([-X, Z], [X, Z]), gate = { y0: 0, y1: OPEN, open: 0.27, sill: 0.15, spring: 4.4, rise: 2.2, seg: fine ? 8 : 4, depth: 6, color: LIME, low: shade(LIME, 0.8) };
      arcade(p, south, { n: 1, ...gate });
      for (const [a, b] of [[-X, -X + T], [X - T, X]]) ashlar(line([a, Z], [b, Z]), OPEN, H, a + 40);
      const inX = X - T, back = -Z + STEP + T, room = [line([-inX, Z], [-inX, back]), line([inX, back], [-inX, back]), line([inX, Z], [inX, back])];
      const storey = (H - 0.8 - OPEN) / m.piani;
      room.forEach((f, k) => wall(p, f, { y0: OPEN, y1: H, color: shade(WARM, k === 1 ? 0.86 : 0.78), low: shade(WARM, 0.62) }));
      const deck = (y, z) => p.quad([-inX, y, z], [inX, y, z], [inX, y, back], [-inX, y, back], [DECK, DECK, shade(DECK, 0.5), shade(DECK, 0.5)]);
      deck(OPEN, Z);
      for (let k = 0; k < m.piani; k++) {
        const y = OPEN + k * storey, up = y + storey;
        // il solaio sopra: tavolato, travetti in vista e la trave di bordo
        if (k + 1 < m.piani) deck(up, Z - 0.5); else plate(p, [[-inX, Z - 0.5], [inX, Z - 0.5], [inX, back], [-inX, back]], up, DECK);
        box(p, [-inX, inX], [up - 0.55, up], [Z - 0.9, Z - 0.4], WOOD);
        if (!fine) continue;
        p.quad([-inX, up - 0.5, back + 0.05], [inX, up - 0.5, back + 0.05], [inX, up - 1.6, back + 0.05], [-inX, up - 1.6, back + 0.05], "#5b3a2c");
        for (let i = 0; i < 7; i++) { const x = -inX + (i + 0.5) * 2 * inX / 7; box(p, [x - 0.14, x + 0.14], [up - 0.9, up - 0.5], [back, Z - 0.6], shade(WOOD, 0.8)); }
        for (const x of [-inX + 0.2, 0.3, inX - 0.2]) box(p, [x - 0.2, x + 0.2], [y, up - 0.5], [Z - 0.85, Z - 0.45], WOOD);
        for (const v of [0.6, 1.1]) box(p, [-inX, inX], [y + v - 0.07, y + v + 0.07], [Z - 0.35, Z - 0.22], shade(WOOD, 1.25));
        for (let i = 0; i < 9; i++) { const x = -inX + (i + 0.5) * 2 * inX / 9; box(p, [x - 0.06, x + 0.06], [y, y + 1.1], [Z - 0.35, Z - 0.22], shade(WOOD, 1.1)); }
        p.quad([1.2, y, 1.6], [1.2, y, 2.6], [4.2, up, 2.6], [4.2, up, 1.6], shade(WOOD, 1.15));      // la scala
        pane(p, room[1], 2.4 + (k % 2) * 3, 0.35, y + 1.4, y + 3, "#efe6d0");
      }
      // coronamento: il piano dei muri, le mensole rimaste, il torrino
      const rim = [[-X, Z], [-X, -Z + STEP], [SPLIT, -Z + STEP], [SPLIT, -Z], [X, -Z], [X, Z], [inX, Z], [inX, back], [-inX, back], [-inX, Z]];
      plate(p, rim, H, "#f6ecd3");
      if (fine) {
        outer.forEach((f, k) => {
          const n = [8, 4, 1, 5, 6][k];
          for (let i = 0; i <= n; i++) { const u = 0.4 + (f.span - 0.8) * i / n; for (const [d, a] of [[1.1, H - 0.9], [0.6, H - 1.6]]) {
            p.quad(f(u - 0.24, a, d), f(u + 0.24, a, d), f(u + 0.24, a + 0.7, d), f(u - 0.24, a + 0.7, d), WARM);
            p.quad(f(u - 0.24, a + 0.7, d), f(u + 0.24, a + 0.7, d), f(u + 0.24, a + 0.7, 0), f(u - 0.24, a + 0.7, 0), LIME);
            for (const e of [-0.24, 0.24]) p.quad(f(u + e, a, d), f(u + e, a + 0.7, d), f(u + e, a + 0.7, 0), f(u + e, a, 0), shade(WARM, 0.75));
          } }
          for (const [u, y] of [[0.3, 9], [0.62, 15], [0.4, 22]]) if (k !== 2) pane(p, f, f.span * u, 0.11, y, y + 2, WINDOW);
        });
        for (const y of [H + 0.55, H + 1.05]) for (const f of [line([-inX, Z - 0.3], [inX, Z - 0.3])]) pane(p, f, f.span / 2, f.span / 2, y - 0.07, y + 0.07, WOOD, 0);
        for (let i = 0; i <= 6; i++) { const x = -inX + 0.1 + i * (2 * inX - 0.2) / 6; box(p, [x - 0.07, x + 0.07], [H - 0.8, H + 1.1], [Z - 0.37, Z - 0.23], WOOD); }
        for (const f of faces([X - 5.2, X - 1.9], [-Z + 0.5, -Z + 3.9])) band(p, f,
          { u0: -0.25, u1: f.span + 0.25, y0: m.altezza_torrino_m - 0.7, y1: m.altezza_torrino_m - 0.3, out: 0.25, color: LIME });
      }
      box(p, [X - 5.2, X - 1.9], [H, m.altezza_torrino_m], [-Z + 0.5, -Z + 3.9], LIME, { low: shade(LIME, 0.86), top: "#e4d6b4" });
      if (fine) { const f = line([X - 5.2, -Z + 3.9], [X - 1.9, -Z + 3.9]); light(p, f, 1.6, 0.55, H, H + 2, {}); }
      // lato verso il borgo: il fornice altissimo con la saracinesca, l'elefantino
      const north = outer[3], u = 1.6 + 0.6;
      light(p, north, u, 1.7, 0, 11.4, { seg: fine ? 6 : 3, color: shade(WARM, 0.62) });
      light(p, north, u, 1.6, 0, 4.4, { seg: fine ? 6 : 3, w: 0.2 });
      pane(p, north, u, 1.6, 6.2, 11, "#7a4a3f", 0.24);
      if (fine) {
        const f = outer[1], [ex, , ez] = f(f.span - 1.2, 0, 0.8);
        p.within(moved(ex, 9, ez, TAU / 2), () => {
          box(p, [-0.9, 0.9], [-0.6, 0], [-0.7, 0.7], WARM);
          box(p, [-0.75, 0.6], [0.45, 1.25], [-0.36, 0.36], "#fbf4e2");
          for (const x of [-0.65, 0.3]) for (const z of [-0.32, 0.1]) box(p, [x, x + 0.25], [0, 0.5], [z, z + 0.22], "#e6dcc4");
          box(p, [0.55, 1.05], [0.7, 1.4], [-0.26, 0.26], "#fbf4e2");
          box(p, [1, 1.2], [0.1, 1], [-0.1, 0.1], "#e6dcc4");
        });
      }
    });
  }, { turned: true }),

  // Maschio Angioino: cinque torri tonde coi beccatelli e i merli sopra il basamento a scarpa, quattro di piperno scuro e una di tufo;
  // fra le due torri d'ingresso l'arco di trionfo di marmo. La fronte verso terra, vera a ponente, qui guarda a sud.
  Q781219: work("maschio-angioino", {
    torri: 5, torri_verso_terra: 3, torri_di_piperno: 4, altezza_arco_m: 35, archi_sovrapposti: 2, diametro_torri_m: 18.4, distanza_torri_di_facciata_m: 54.2,
    sala_dei_baroni_larga_m: 26, sala_dei_baroni_lunga_m: 28,
  }, (p, fine, m) => {
    // il diametro è alla corona, che sporge di OUT dal fusto
    const PIPERNO = "#857a6e", TUFF = "#d9bd88", MARBLE = "#f6f1e6", ROOF = "#a96c55", base = 9, OUT = 0.95, r = m.diametro_torri_m / 2 - OUT;
    const left = -31.6, TOWERS = [[left, 42.7, 43], [left + 30.2, 42.7, 43], [left + m.distanza_torri_di_facciata_m, 42.7, 43], [-40, -48.7, 47], [46.1, -24.6, 41]];
    p.within(moved(-3, 0, 3, 0.1), () => {
      // basamento a scarpa coi bastioni tondi sotto le torri, il camminamento coi merli bassi
      const terrace = [[-43, 47], [31, 50], [54, -16], [44, -58], [26, -68], [-44, -60]], foot = terrace.map(([x, z]) => [x * 1.05, z * 1.05]);
      terrace.forEach((a, k) => {
        const b = terrace[(k + 1) % 6], [c, d] = [foot[k], foot[(k + 1) % 6]], f = line(a, b);
        p.quad([c[0], 0, c[1]], [d[0], 0, d[1]], [b[0], base, b[1]], [a[0], base, a[1]], [shade(PIPERNO, 0.8), shade(PIPERNO, 0.8), shade(PIPERNO, 1.05), shade(PIPERNO, 1.05)]);
        if (fine) merlons(p, f, { n: Math.round(f.span / 5), y: base, h: 1.5, share: 0.7, color: "#a3988a", plain: true });
      });
      plate(p, terrace, base, "#c0b193");
      TOWERS.forEach(([x, z, top], k) => {
        const tuff = k >= m.torri_di_piperno, color = tuff ? TUFF : PIPERNO, n = fine ? 16 : 7, f = ringAt(x, z, r);
        drum(p, { x, z, n, r0: r + 8.2, r1: r + 3.2, y0: 0, y1: base + 0.15, color: tuff ? "#a89a80" : PIPERNO, low: shade(PIPERNO, 0.72), top: fine ? "#b5a88f" : null });
        const rows = fine ? 5 : 1, neck = top - 6;
        for (let j = 0; j < rows; j++) {
          const [a, b] = [j, j + 1].map(v => base + (neck - base) * v / rows), c = shade(color, 0.93 + jitter(k * 9 + j) * 0.13);
          sweep(p, f, { n, profile: [[0, a], [0, b]], colors: [fine ? [shade(c, 0.95), c] : [shade(color, 0.8), color]] });
        }
        corbels(p, f, { n: fine ? 24 : 0, cut: n, y0: neck, y1: neck + 3.6, out: OUT, lip: 2.4, color: shade(color, 1.06), dark: tuff ? "#7b6748" : "#3f3831" });
        merlons(p, f, { n: fine ? 18 : 7, y: top, h: 2, w: OUT, deep: 1.1, color: shade(color, 1.06), plain: !fine });
        plate(p, Array.from({ length: n }, (_, i) => { const [a, , b] = f(i / n, 0, OUT); return [a, b]; }), top - 0.6, "#b8ab91");
        if (fine) for (const [a, ys] of [[0.04, [14, 21, 28]], [0.12, [18, 27]], [-0.13, [16, 25]]]) for (const y of ys) {
          pane(p, f, a, 0.021, y - 0.3, y + 2.5, "#cfc4ae", 0.06); pane(p, f, a, 0.013, y, y + 2.1, WINDOW, 0.16);
        }
      });
      // cortine: le ali attorno al cortile, la sala dei Baroni con la volta ottagona, la cappella col tetto
      const block = (xs, zs, y1, color, { merlon = true, top = "#c9b993", n = 0, rows = [] } = {}) => {
        box(p, xs, [base, y1], zs, color, { top: null });
        flat(p, xs, zs, y1 - (merlon ? 0.8 : 0), top, 0);
        faces(xs, zs).forEach(f => {
          if (merlon) merlons(p, f, { n: Math.max(2, Math.round(f.span / (fine ? 3 : 30))), y: y1, h: 1.7, color, plain: true });
          if (fine && n) windows(p, f, { n: Math.max(1, Math.round(f.span / n)), half: 0.8, rows, frame: "#efe4c8" });
        });
      };
      const sala = [-31.3, -31.3 + m.sala_dei_baroni_lunga_m + 3], deep = [-26 - m.sala_dei_baroni_larga_m - 3, -26], slant = -0.311;
      block([-38, -20], [-27, 40], 30, TUFF, { n: 9, rows: [[20, 23]] });
      block([-30, 28], [26, 43.8], 30, TUFF, { n: 9, rows: [[20, 23]] });
      p.within(moved(0, 0, 0, slant), () => block([21.5, 41], [-28, 24], 28, TUFF, { n: 9, rows: [[13, 16], [20, 23]], top: ROOF }));      // l'ala obliqua a destra
      block(sala, deep, 43, TUFF, { n: 9, rows: [[17, 21], [30, 33.6]] });
      block([13.5, 38], [-50, -22], 33, mix(TUFF, PIPERNO, 0.25), { n: 7, rows: [[14, 17], [22, 25]] });
      block([0, 13.5], [-60, -24], 39, TUFF, { merlon: false });
      roof(p, [-0.2, 14.1], [-60.6, -23.4], [39, 43.4], { axis: "z", color: ROOF, wall: TUFF });
      roof(p, [14.9, 36.6], [-48.6, -23.4], [32.4, 36], { axis: "z", hip: 10, color: ROOF });
      drum(p, { x: (sala[0] + sala[1]) / 2, z: (deep[0] + deep[1]) / 2, n: 8, r0: 14, r1: 6, y0: 42.4, y1: 46.4, color: "#ddd5c4", low: "#b8ae9b", top: null });
      drum(p, { x: (sala[0] + sala[1]) / 2, z: (deep[0] + deep[1]) / 2, n: 8, r0: 6, r1: 0, y0: 46.4, y1: 48, color: "#e8e1d2" });
      plate(p, [[-20, 26], [14.5, 26], [29.5, -22], [-20, -27]], base + 0.3, "#d6c9ab");
      if (fine) {
        // il cortile: il portico a levante, lo scalone che sale alla sala dei Baroni, la vera del pozzo
        for (const f of [line([-20, 26], [-20, -26]), line([29.2, -21], [14.5, 25.6])]) for (let k = 0; k < 7; k++) light(p, f, f.span * (k + 0.5) / 7, 2.4,
          base + 0.4, base + 4, { rise: 2, color: "#7a654a", w: 0.15 });
        for (let k = 0; k < 9; k++) box(p, [-19.6 + k * 1.6, -18 + k * 1.6], [base, base + 9 - k], [-26, -22.4], "#b8a88b", { top: "#ddd0b4" });
        drum(p, { x: 2, z: 4, n: 8, r0: 1.8, y0: base, y1: base + 1.6, color: "#b8a88b", top: "#4b4138" });
      }
      // la cappella sul cortile: portale e rosone
      const nave = line([0, -23.95], [13.5, -23.95]);
      disc(p, nave, 6.75, 29, 2.4, MARBLE, 0.1, fine ? 12 : 6); disc(p, nave, 6.75, 29, 1.7, WINDOW, 0.2, fine ? 12 : 6);
      if (fine) light(p, nave, 6.75, 1.5, base, 14.4, { frame: MARBLE, edge: 0.8 });
      // cortina fra le torri di sinistra: gli archetti sotto i merli
      if (fine) corbels(p, line([-23.4, 43.8], [-9.6, 43.8]), { n: 9, y0: 25.6, y1: 28.2, out: 0.9, lip: 1.9, color: TUFF, dark: "#8a7450", seg: 2 });
      // arco di trionfo di Alfonso: due archi sovrapposti, attico con le nicchie, timpano curvo e la statua
      const [x0, x1] = [5.6, 15.5], z = 47, f = line([x0, z], [x1, z]), L = f.span, mid = L / 2, up = v => base + v, top = up(m.altezza_arco_m);
      const arch = (y0, y1, spring, half, open) => arcade(p, f,
        { n: 1, y0, y1, open, sill: y0, spring, rise: half, seg: fine ? 10 : 4, depth: fine ? 3 : 0, color: MARBLE, low: shade(MARBLE, 0.92),
        dark: "#3f362d", jamb: "#c9bfab" });
      const TIERS = [[up(0), up(10), up(5.4), 2.5, 0.49], [up(17), up(23.4), up(19.6), 2.7, 0.53]];
      for (const [y0, y1, spring, half, open] of TIERS.slice(0, m.archi_sovrapposti)) {
        arch(y0, y1, spring, half, open);
        columns(p, f, { u0: 0.7, u1: L - 0.7, n: 1, last: true, y0, y1, r: 0.55, w: 0.5, sides: fine ? 6 : 3, color: "#fffaf0" });
        if (fine) columns(p, f, { u0: 2, u1: L - 2, n: 1, last: true, y0, y1, r: 0.5, w: 0.4, sides: 6, color: "#fffaf0" });
      }
      const cornice = (y0, y1, out) => { band(p, f, { y0, y1, out, color: MARBLE }); };
      wall(p, f, { y0: up(10), y1: up(17), color: MARBLE, low: MARBLE });
      if (fine) {
        // il fregio del trionfo: figure in rilievo fra due cornici
        pane(p, f, mid, mid - 0.6, up(12), up(16), "#cdc3af", 0.15);
        for (let k = 0; k < 13; k++) { const u = 1.2 + k * (L - 2.4) / 12, h = 2.4 + jitter(k * 3) * 1; pane(p, f, u, 0.24, up(12.1), up(12.1 + h), "#fffaf0", 0.32); }
      }
      cornice(up(10), up(11.4), 1.1); cornice(up(16.2), up(17.2), 1.3); cornice(up(23.4), up(24.6), 1.2);
      wall(p, f, { y0: up(24.6), y1: up(28.6), color: MARBLE, low: shade(MARBLE, 0.94) });
      for (let k = 0; k < 4; k++) light(p, f, L * (k + 0.5) / 4, 0.7, up(25), up(26.8), { color: "#8f8473", seg: fine ? 4 : 2 });
      cornice(up(28.4), up(29.2), 0.9);
      const bow = fine ? 10 : 3, curve = k => [mid - mid * Math.cos(Math.PI * k / bow), up(29.2) + 3 * Math.sin(Math.PI * k / bow)];
      for (let k = 0; k < bow; k++) {
        const [a, b] = [curve(k), curve(k + 1)];
        p.tri(f(mid, up(29.2)), f(...a), f(...b), MARBLE);
        p.quad(f(...a, 0.4), f(...b, 0.4), f(...b, -2), f(...a, -2), "#fffaf0");
      }
      const core = fine ? 3.1 : 0.02;
      if (fine) for (const x of [x0, x1]) p.quad([x, base, z], [x, base, z - core], [x, up(29), z - core], [x, up(29), z], shade(MARBLE, 0.8));
      prism(p, [[x0, z - core], [x1, z - core], [x1, z - 7], [x0, z - 7]], base, up(29), { color: "#d8cdb8", top: "#e3dac7" });
      drum(p, { x: (x0 + x1) / 2, z: z - 0.8, n: 5, r0: 0.75, r1: 0.35, y0: up(32), y1: fine ? top - 0.5 : top, color: "#fffaf0" });
      if (fine) ball(p, [(x0 + x1) / 2, top - 0.35, z - 0.8], 0.35, "#fffaf0", 4);
      // il ponte d'ingresso sul fossato
      box(p, [8, 13.1], [0, base + 0.4], [z + 0.6, 61], "#a3988a", { top: "#cdbfa2" });
    });
  }, { turned: true }),

  // Forte di Bard: la rocca nella gola della Dora, coi corpi di fabbrica a gradoni uno sopra l'altro, dalla tenaglia di Ferdinando in
  // basso all'opera Carlo Alberto in cima. In pianta è a poco più di sette decimi del vero, le opere basse ancora più vicine a quella alta.
  // Nel modello le opere basse guardano a sud, dove si vedono i gradoni; sul posto stanno a nord.
  Q2255867: work("forte-di-bard", {
    opere: 5, opere_a_tenaglia: 2, altezza_sulla_gola_m: 80, altezza_forte_m: 60,
  }, (p, fine, m) => {
    const STONE = "#cfc3a9", SLATE = "#9c9788", ROCK = "#ab9d88", PINE = "#557347", HIGH = m.altezza_sulla_gola_m, BASE = 112, C = [4, -42], FOOT = HIGH + 24 - m.altezza_forte_m;
    // la rocca: dal piano in cima (raggio FLAT attorno a C) scende al bordo; dalla parte delle opere basse il dorso è più dolce
    const edge = a => 104 + 5 * Math.sin(3 * a + 1) - 5 * Math.cos(2 * a);
    const rim = a => {                                              // distanza da C al bordo del cerchio di base nella direzione a
      const [s, c] = [Math.sin(a), Math.cos(a)], b = C[0] * s + C[1] * c, R = edge(a) * BASE / 109;
      return -b + Math.sqrt(b * b - (C[0] ** 2 + C[1] ** 2) + R * R);
    };
    const FLAT = 46, steep = a => 1.3 - 0.25 * Math.exp(-(((a - 0.2 + Math.PI) % TAU - Math.PI) ** 2) / 0.35);
    const drop = (d, a) => HIGH * (1 - Math.max(0, Math.min(1, (d - FLAT) / (rim(a) - FLAT)))) ** steep(a);
    const ground = (x, z) => { const [dx, dz] = [x - C[0], z - C[1]]; return drop(Math.hypot(dx, dz), Math.atan2(dx, dz)); };
    const nx = fine ? 44 : 16, nz = fine ? 11 : 5;
    const at = (i, j) => {
      const a = i / nx * TAU, d = rim(a) + (FLAT * 0.95 - rim(a)) * j / nz, bump = j && j < nz ? (jitter(i % nx * 7 + j * 31) - 0.5) * (fine ? 5 : 2) : 0;
      return [C[0] + d * Math.sin(a), Math.max(0, drop(d, a) + bump), C[1] + d * Math.cos(a)];
    };
    // un'opera: terrapieno con la scarpa di pietra, corpo di fabbrica col tetto di lose, file di cannoniere
    const work = (path, half, y0, y1, rise, { bays = 4, rows, hip = 5, apron = 3 }) => {
      const deep = Math.max(0, Math.min(...path.map(([x, z]) => ground(x, z + half + apron))) - 6);
      const slab = wing(p, path, half + apron, { y0: deep, y1: y0, rise: 0, over: 0, color: shade(STONE, 0.92), low: shade(STONE, 0.7), tile: "#bdb294" });
      if (fine) for (const f of [...slab.right, ...slab.ends]) pane(p, f, f.span / 2, f.span / 2, y0 - 0.5, y0 + 0.5, "#e2d8bf", 0.1);
      const body = wing(p, path, half, { y0, y1, rise, hip, over: 0.9, color: STONE, low: shade(STONE, 0.84), tile: SLATE });
      for (const f of [...body.right, ...body.ends, ...body.left]) {
        const n = Math.max(1, Math.round(f.span / (fine ? bays : bays * 2.6)));
        for (const [a, b] of fine ? rows : rows.slice(0, 1)) for (let k = 0; k < n; k++) light(p, f, f.span * (k + 0.5) / n, fine ? 0.62 : 1.2, y0 + a, y0 + b, { rise: 0.5, seg: 2 });
        if (fine) pane(p, f, f.span / 2, f.span / 2, y1 - 0.9, y1 - 0.3, "#e2d8bf", 0.12);
      }
      return body;
    };
    // dal basso: Ferdinando (a tenaglia), Mortai (a tenaglia), Vittorio, Gola, Carlo Alberto attorno alla sua corte
    const WORKS5 = [
      () => work([[0, 50], [24, 64], [44, 54]], 6, FOOT, FOOT + 12, 3.4, { rows: [[2.4, 4], [6.8, 8.6]] }),
      () => work([[4, 27], [24, 37], [41, 29]], 5, 54, 64, 3, { rows: [[2.4, 4], [6, 7.6]] }),
      () => work([[-1, 11], [51, 13]], 5.6, 64, 75, 3.4, { rows: [[2.2, 3.8], [6.6, 8.4]], bays: 3.6 }),
      () => work([[-42, -21], [-17, 5]], 5, 74, 84, 3, { rows: [[2.2, 3.8], [6, 7.8]] }),
      () => {
        const path = [[-8, 34], [22, 33], [42, 18], [36, 0], [8, -24], [-35, -28], [-33, 8]].map(([x, z]) => [C[0] + x, C[1] + z]);
        const body = wing(p, path, 7, { y0: HIGH - 24, y1: HIGH + 19, rise: 5, over: 1, closed: true, color: STONE, low: shade(STONE, 0.74), tile: SLATE });
        for (const f of [...body.right, ...body.left]) {
          const n = Math.max(1, Math.round(f.span / (fine ? 4.2 : 13)));
          for (const [a, b] of fine ? [[4, 5.6], [8.6, 10.8], [13.4, 15.4]] : [[8.6, 11]]) for (let k = 0; k < n; k++) light(p, f, f.span * (k + 0.5) / n,
            fine ? 0.7 : 1.6, HIGH + a, HIGH + b, { rise: 0.6, seg: 2 });
          if (fine) for (const y of [1.6, 17.4]) pane(p, f, f.span / 2, f.span / 2, HIGH + y, HIGH + y + 0.7, "#e2d8bf", 0.12);
        }
        // gli avancorpi ai due cantoni della fronte
        for (const [x, z] of [[-10, -3], [31, -5]]) {
          box(p, [x - 5, x + 5], [HIGH - 16, HIGH + 20], [z - 5, z + 5], STONE, { low: shade(STONE, 0.7), top: null });
          roof(p, [x - 6, x + 6], [z - 6, z + 6], [HIGH + 20, HIGH + 24], { axis: "x", hip: 5.9, color: SLATE });
          if (fine) for (const f of faces([x - 5, x + 5], [z - 5, z + 5])) windows(p, f, { n: 2, half: 0.7, rows: [[HIGH + 4, HIGH + 6], [HIGH + 9, HIGH + 11.4], [HIGH + 14, HIGH + 16]] });
        }
      },
    ];
    slope(p, { nx, nz, at, color: (x, y, z) => {
      const v = Math.sin(x / 9 + z / 14) * Math.sin(y / 11 + x / 17 + 1) + (x > 20 ? 0.35 : 0);
      return v > 0.12 && y > 6 ? mix(ROCK, "#8d8272", 0.5 + 0.5 * Math.sin(x / 5 + y / 7)) : woodland(x, y, z);
    } });
    plate(p, Array.from({ length: nx }, (_, i) => { const [x, , z] = at(i, nz); return [x, z]; }), HIGH, "#979b74");
    WORKS5.slice(0, m.opere).forEach(draw => draw());
    // la strada coi muraglioni, che sale a tornanti di fianco alle opere
    const road = [[26, 92], [54, 78], [64, 60], [56, 44], [68, 30], [62, 14], [66, -4], [52, -14]], step = fine ? 4 : 1;
    for (let k = 0; k + 1 < road.length; k++) for (let i = 0; i < step; i++) {
      const on = t => road[k].map((v, q) => v + (road[k + 1][q] - v) * t), [a, b] = [on(i / step), on((i + 1) / step)], [ya, yb] = [ground(...a), ground(...b)];
      p.quad([a[0], ya - 4, a[1] + 1], [b[0], yb - 4, b[1] + 1], [b[0], yb + 2.4, b[1]], [a[0], ya + 2.4, a[1]], shade(STONE, 0.74));
      p.quad([a[0], ya + 2.4, a[1]], [b[0], yb + 2.4, b[1]], [b[0], yb + 2, b[1] - 3], [a[0], ya + 2, a[1] - 3], shade(STONE, 0.86));
    }
    if (fine) for (let k = 0; k < 90; k++) {
      const a = jitter(k * 3) * TAU, d = FLAT + 8 + (rim(a) - FLAT - 12) * jitter(k * 5 + 1), [x, z] = [C[0] + d * Math.sin(a), C[1] + d * Math.cos(a)];
      if (x > -52 && x < 72 && z > -34 && z < 88) continue;         // davanti alle opere la rocca resta scoperta
      tree(p, [x, drop(d, a) - 2, z], 8 + jitter(k) * 5, 3.4, shade(PINE, 0.85 + jitter(k * 11) * 0.35));
    }
  }, { turned: true }),

  // Castello di Miramare: la villa merlata di pietra bianca sul suo sperone a picco, la torre quadrata con le quattro torrette, la
  // terrazza e la scalinata del giardino. Il lato del giardino qui guarda a sud.
  Q165069: work("castello-di-miramare", {
    altezza_torre_sulla_terrazza_m: 29, altezza_corpo_m: 19.5, larghezza_fronte_m: 60.6, torrette_sulla_torre: 4,
  }, (p, fine, m) => {
    const WHITE = "#f4efe4", TRIM = "#fffaf0", ROCK = "#b5a88f", ROOF = "#8d9196", SEAT = 5, UP = 11, LAWN = shade(GRASS, 0.92), PINE = "#4f6f45";
    p.within(moved(2, 0, -1, -0.32), () => {
      // lo sperone: scogliera e muraglione, il prato in basso a destra e la terrazza in alto a sinistra
      const shore = [[-43, 10], [-36, 29], [-12, 38], [16, 37], [37, 25], [43, 3], [37, -23], [15, -35], [-16, -32], [-38, -19]];
      const jag = shore.flatMap(([x, z], k) => { const [u, v] = shore[(k + 1) % shore.length];
        return [[x, z], [(x + u) / 2 * (1 + 0.05 * (jitter(k) - 0.3)), (z + v) / 2 * (1 + 0.05 * (jitter(k + 7) - 0.3))]]; });
      const pts = fine ? jag : shore;
      pts.forEach((a, k) => {
        const b = pts[(k + 1) % pts.length], low = shade(ROCK, 0.62 + jitter(k * 3) * 0.2);
        if (!fine) { p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0] * 0.95, SEAT, b[1] * 0.95], [a[0] * 0.95, SEAT, a[1] * 0.95], [low, low, ROCK, ROCK]); return; }
        // scogli: la parete spezzata a mezza altezza e i massi al piede
        const mid = (q, i) => { const e = 0.93 + jitter(i * 5 + 1) * 0.06; return [q[0] * e, 1.8 + jitter(i * 7) * 1.6, q[1] * e]; }, [c, d] = [mid(a, k), mid(b, (k + 1) % pts.length)];
        const up = q => [q[0] * 0.92, SEAT, q[1] * 0.92], rock = shade(ROCK, 0.86 + jitter(k * 11) * 0.2);
        p.tri([a[0], 0, a[1]], [b[0], 0, b[1]], d, [low, low, rock]); p.tri([a[0], 0, a[1]], d, c, [low, rock, rock]);
        p.tri(c, d, up(b), rock); p.tri(c, up(b), up(a), shade(rock, 1.1));
        const e = 0.95, [x, z] = [(a[0] + b[0]) / 2 * e, (a[1] + b[1]) / 2 * e];
        if (k % 3) drum(p, { x, z, n: 5, r0: 2.1, r1: 1, y0: 0, y1: 1.3 + jitter(k) * 1.6, turn: k, color: shade(ROCK, 0.95), low: shade(ROCK, 0.6) });
      });
      plate(p, pts.map(q => q.map(v => v * (fine ? 0.92 : 0.95))), SEAT, "#c9bfa6");
      plate(p, [[9, 13], [32, 13], [33, 21], [15, 31], [9, 31]], SEAT + 0.15, LAWN);
      if (fine) plate(p, [[-3, 28], [5, 25], [5, 32], [-8, 32.5]], SEAT + 0.15, LAWN);
      const upper = [[-39, 8], [-34, 22], [-9, 27], [-2, 12], [7.8, 12], [7.8, -22], [-14, -26], [-32, -17]];
      prism(p, upper, SEAT, UP, { color: "#ddd4c0", low: shade(ROCK, 0.9), top: "#e6decb" });
      if (fine) {
        upper.slice(0, 5).forEach((a, k) => { if (k < 4) { const f = line(a, upper[k + 1]); pane(p, f, f.span / 2, f.span / 2, UP, UP + 1, TRIM, 0); } });
        // l'aiuola tonda con la vasca, la scalinata fra la terrazza e il prato
        drum(p, { x: -23, z: 18, n: 14, r0: 4.2, y0: UP, y1: UP + 0.3, color: LAWN, top: LAWN });
        drum(p, { x: -23, z: 18, n: 14, r0: 2.4, y0: UP + 0.3, y1: UP + 0.6, color: TRIM, top: "#7fa08c" });
        for (let k = 0; k < 8; k++) box(p, [-4.6 + k * 1.3, -3.2 + k * 1.3], [SEAT, UP - k * 0.72], [14, 19], "#e6decb");
      } else p.quad([-4, UP, 14], [-4, UP, 19], [6, SEAT, 19], [6, SEAT, 14], "#e6decb");
      // corpi merlati: finestre ad arco a coppie, archetti sotto i merli, torrette ottagone ai cantoni
      const crown = (f, y, n) => {
        if (fine) corbels(p, f, { n: Math.round(f.span / 0.9), y0: y - 1.7, y1: y - 0.7, out: 0.4, lip: 0.7, color: WHITE, dark: "#a59b88" });
        merlons(p, f, { n, y, h: 1.1, deep: 0.5, w: fine ? 0.4 : 0, color: TRIM, plain: true });
      };
      const turret = (x, z, y0, y1, r = 0.95) => {
        if (fine) drum(p, { x, z, n: 8, r0: r * 0.7, r1: r, y0: y0 - 1.6, y1: y0, color: WHITE, top: null });
        drum(p, { x, z, n: fine ? 8 : 4, r0: r, y0, y1, color: WHITE, top: "#d8d1c2" });
        if (fine) { drum(p, { x, z, n: 8, r0: r, r1: r + 0.35, y0: y1 - 0.9, y1: y1 - 0.3, color: TRIM, top: null });
          merlons(p, ringAt(x, z, r + 0.3), { n: 6, y: y1 - 0.3, h: 0.8, deep: 0.35, color: TRIM, plain: true }); }
      };
      const pairs = (f, us, rows, half = 0.5) => {
        for (const u of us) for (const [a, b] of rows) {
          if (!fine) { pane(p, f, u, half * 2.2, a, b + 0.5, "#5a4a3d"); continue; }
          pane(p, f, u, half * 2 + 0.7, a - 0.3, b + 1, TRIM, 0.06);
          for (const e of [-1, 1]) light(p, f, u + e * half * 1.12, half, a, b, { seg: 4, w: 0.14 });
          pane(p, f, u, half * 2 + 0.9, a - 0.6, a - 0.3, "#d6cdb9", 0.16);
        }
      };
      const block = (xs, zs, y0, y1, { rows = [], gap = 4.4, corners = [], skip = [] } = {}) => {
        box(p, xs, [y0, y1], zs, WHITE, { low: shade(WHITE, 0.84), top: null });
        flat(p, xs, zs, y1 - 0.4, ROOF, 0);
        faces(xs, zs).forEach((f, k) => {
          crown(f, y1, Math.max(2, Math.round(f.span / (fine ? 1.3 : 9))));
          const n = Math.max(1, Math.round(f.span / (fine ? gap : gap * 2)));
          if (!skip.includes(k)) pairs(f, Array.from({ length: n }, (_, i) => f.span * (i + 0.5) / n), fine ? rows : rows.filter((_, i) => i !== 1));
        });
        const at = [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]];
        for (const k of fine ? corners : corners.slice(0, 2)) turret(...at[k], y1 - 0.6, y1 + 2.6);
      };
      // le altezze delle opere sono alla cima dei merli, alti 1,1
      const W = m.larghezza_fronte_m / 2, T = UP + m.altezza_corpo_m - 1.1, ROWS = [[UP + 1.8, UP + 4], [UP + 7.4, UP + 9.8], [UP + 13, UP + 14.8]], EAST = [7.8, 27.2], LOW = UP + 15.8;
      block([-9.5, 0], [-17, 6], UP, T, { rows: ROWS, corners: [0, 3], skip: [3] });
      block([0, 7.8], [-18, 3.5], UP, T - 2, { rows: ROWS.map(([a, b]) => [a - 0.4, b + 0.2]), gap: 4, skip: [1, 3] });
      block(EAST, [-17.5, 8.8], SEAT, T, { rows: ROWS, gap: 6, corners: [0, 1, 2] });
      block([-5, 15], [-14, -7], T - 3, T + 2.6, { rows: [[T, T + 1]], corners: [0, 3] });
      // l'ala obliqua, più bassa: avancorpo a destra della fronte e portico d'ingresso a sinistra
      p.within(moved(-16.8, 0, 4.4, -0.329), () => {
        const low = [ROWS[0], [UP + 7, UP + 9.4], [UP + 11.8, UP + 13.2]];
        block([-10.65, 10.65], [-9, 9], UP, LOW, { rows: low, corners: [0, 3], skip: fine ? [] : [1] });
        block([3.5, 10], [9, 11.5], UP, LOW + 1, { rows: low.slice(1), gap: 6, corners: [0, 1], skip: [1, 2, 3] });
        box(p, [-10.2, -5], [UP, UP + 5.6], [9, 12.6], WHITE, { top: "#d8d1c2" });
        const porch = line([-10.2, 12.6], [-5, 12.6]);
        light(p, porch, porch.span / 2, 1.5, UP, UP + 2.6, { frame: TRIM });
        if (fine) {
          for (const f of faces([-10.2, -5], [9, 12.6])) crown(f, UP + 5.6, 5);
          band(p, line([-4.9, 9], [3.4, 9]), { y0: UP + 5.6, y1: UP + 6, out: 0.25, color: TRIM });
        }
      });
      // torretta poligonale nell'angolo
      const bay = [-3, 6.5], n = 8, R = 4.1;
      drum(p, { x: bay[0], z: bay[1], n, r0: R, y0: UP, y1: T + 0.6, color: WHITE, low: shade(WHITE, 0.84), top: ROOF });
      sides(n, R).forEach((g, k) => {
        const f = Object.assign((u, y, w = 0) => { const [a, b, c] = g(u, y, w); return [a + bay[0], b, c + bay[1]]; }, { span: g.span });
        if (![6, 7, 0, 1, 2].includes(k)) return;
        crown(f, T + 0.6, 2);
        if (k === 0 || k === 7 || k === 1) for (const [a, b] of [[UP + 1.6, UP + 4], [UP + 7.4, UP + 11]]) light(p, f, f.span / 2, 0.8, a, b, { frame: fine ? TRIM : null, seg: fine ? 4 : 2 });
      });
      // loggia terrena ad archi sul prato, cordoni ai piani, veranda verso il mare
      const right = line([EAST[0], 8.8], [EAST[1], 8.8]);
      arcade(p, right, { u0: 1, u1: 18.4, n: 5, y0: SEAT, y1: UP - 0.6, w: 0.05, open: 0.62, spring: SEAT + 2.8, rise: 1, seg: fine ? 6 : 2, color: WHITE });
      if (fine) {
        columns(p, right, { u0: 1, u1: 18.4, n: 5, last: true, y0: SEAT, y1: SEAT + 3.6, r: 0.3, sides: 5, half: true, color: TRIM });
        for (const f of faces(EAST, [-17.5, 8.8])) band(p, f, { y0: UP - 0.6, y1: UP + 0.3, out: 0.5, color: TRIM });
        band(p, right, { y0: UP + 5.8, y1: UP + 6.2, out: 0.25, color: TRIM });
      }
      box(p, [EAST[1], W], [SEAT, UP + 6], [-3, 6], WHITE, { top: "#d8d1c2" });
      const sea = line([W, 6], [W, -3]);
      windows(p, sea, { n: 3, half: 0.95, rows: [[UP + 1.2, UP + 4.8]] });
      crown(sea, UP + 6, fine ? 7 : 3); crown(line([EAST[1], 6], [W, 6]), UP + 6, fine ? 3 : 2);
      // la torre: quadrante, sporto merlato e, due metri sopra i merli, quattro torrette
      const top = UP + m.altezza_torre_sulla_terrazza_m, tx = [19.2, 26.5], tz = [-22, -15], deck = top - 1.4;
      box(p, tx, [SEAT, deck], tz, WHITE, { low: shade(WHITE, 0.8), top: null });
      faces(tx, tz).forEach(f => {
        corbels(p, f, { u0: -0.9, u1: f.span + 0.9, n: fine ? 9 : 4, y0: deck - 2.6, y1: deck - 1.2, out: 0.9, lip: 1.2, color: WHITE, dark: "#8f8575" });
        disc(p, f, f.span / 2, deck - 4.3, 1.4, "#d6cdb9", 0.1, fine ? 14 : 4); disc(p, f, f.span / 2, deck - 4.3, 1.05, "#58605f", 0.2, fine ? 14 : 4);
        if (fine) {
          for (const y of [UP + 13, UP + 17.6]) light(p, f, f.span / 2, 0.5, y, y + 1.6, { frame: TRIM });
          for (const y of [UP + 11, UP + 20.6]) band(p, f, { y0: y, y1: y + 0.4, out: 0.25, color: TRIM });
        }
        merlons(p, f, { u0: 0.6, u1: f.span - 0.6, n: fine ? 5 : 3, y: deck, h: 1.4, deep: 0.6, w: 0.9, color: TRIM, plain: !fine });
      });
      flat(p, [tx[0] - 0.9, tx[1] + 0.9], [tz[0] - 0.9, tz[1] + 0.9], deck - 0.1, "#cfc8b8", 0);
      const four = [[tx[0], tz[1]], [tx[1], tz[1]], [tx[1], tz[0]], [tx[0], tz[0]]].map(([x, z]) => [x + Math.sign(x - 22) * 0.4, z + Math.sign(z + 18.5) * 0.4]);
      for (const [x, z] of four.slice(0, m.torrette_sulla_torre)) turret(x, z, deck - 1.4, top + (fine ? 1.5 : 2), 1.25);
      if (fine) {
        // i pini e i lecci del parco, gli scalini verso il mare
        for (const [x, z, h] of [[33, 11, 9], [35, 16, 8], [34, -5, 10], [36, 4, 8], [-36, 3, 8], [-33, -8, 9], [-29, -14, 8], [30, 17, 7]]) {
          const y = x < 0 ? UP : SEAT;
          drum(p, { x, z, n: 5, r0: 0.35, y0: y, y1: y + 2, color: "#6b523c", top: null });
          tree(p, [x, y + 1.4, z], h * 0.75, 3, shade(PINE, 0.9 + jitter(x * z) * 0.3), 7);
          tree(p, [x + 0.4, y + h * 0.42, z - 0.3], h * 0.55, 2.2, shade(PINE, 1 + jitter(x) * 0.3), 7);
        }
      }
    });
  }, { turned: true, soil: "#a08f74" }),

  // Palazzo Te: la villa bassa, quasi quadrata, attorno al cortile, la loggia a tre arcate col timpano sul giardino, le peschiere col ponte e,
  // in fondo al prato, l'esedra. Le altezze sono esagerate di TALL volte: l'edificio ha un piano solo e il giardino è lungo.
  Q1261544: work("palazzo-te", {
    piani: 1, archi_della_loggia: 3, arcate_esedra: 15, fronte_palazzo_m: 70.5, profondita_palazzo_m: 65.5, altezza_timpano_m: 11.5, lunghezza_complesso_m: 200,
  }, (p, fine, m) => {
    const CREAM = "#f1e4c8", STONE = "#fbf3e0", ROOF = "#a9684f", GRAVEL = "#d8ccb0", LAWN = GRASS, POND = "#6f9590", TALL = 1.6;
    const S = m.fronte_palazzo_m / 2, FAR = m.lunghezza_complesso_m / 2, z1 = FAR - 0.4, z0 = z1 - m.profondita_palazzo_m, EAVES = 8.5 * m.piani;
    // disegnato col giardino verso −z, poi girato com'è davvero: il giardino a est, 21 gradi verso sud
    p.within(([x, y, z]) => moved(0, 0, 0, -111.4 * TAU / 360)([x, y * TALL, z]), () => {
      const exedra = Object.assign((u, y, w = 0) => { const a = (u - 0.5) * Math.PI; return [(25.8 + w) * -Math.sin(a), y, -76 - (23.4 + w) * Math.cos(a)]; }, { span: 1 });
      const curve = (w, n = fine ? 15 : 7) => Array.from({ length: n + 1 }, (_, k) => { const [x, , z] = exedra(k / n, 0, w); return [x, z]; });
      const ground = [[-S - 2, z1], [S + 2, z1], [47, 35], [59.4, 15], [59.4, -76], [31.5, -78.6], ...curve(0), [-31.5, -78.6], [-57.4, -76.6], [-57.4, -60], [-46, -58], [-46, 35]];
      prism(p, ground, 0, 0.3, { color: GRAVEL, low: shade(GRAVEL, 0.8) });
      // prati fra i viali, peschiere e ponte
      for (const s of [-1, 1]) {
        for (const [a, b] of [[-73, -34], [-30, 9]]) plate(p, [[s * 2.6, a], [s * 42, a], [s * 42, b], [s * 2.6, b]], 0.4, LAWN);
        plate(p, [[s * 4, 14], [s * (S - 1.4), 14], [s * (S - 1.4), z0 - 1.6], [s * 4, z0 - 1.6]], 0.45, POND);
        if (fine) for (const [a, b, c, d] of [[4, 4.5, 13.6, z0], [S - 1.4, S - 1, 13.6, z0], [4, S - 1, 13.5, 14]]) box(p,
          [Math.min(s * a, s * b), Math.max(s * a, s * b)], [0.3, 1.2], [c, d], STONE);
      }
      // la villa: quattro ali attorno al cortile, lesene, nicchie e finestre, cornicione
      const half = 6.9, q = S - half, zq = [z0 + half, z1 - half];
      const ring4 = wing(p, [[-q, zq[1]], [q, zq[1]], [q, zq[0]], [-q, zq[0]]], half, { y0: 0.3, y1: EAVES, rise: 2.4, over: 0.8, closed: true, color: CREAM, tile: ROOF });
      const outer = ring4.left.concat(ring4.right).filter(f => f.span > 60), court = ring4.left.concat(ring4.right).filter(f => f.span < 60);
      for (const f of [...outer, ...court]) {
        const garden = Math.abs(f(0, 0)[2] - z0) < 0.1 && Math.abs(f(f.span, 0)[2] - z0) < 0.1, n = fine ? Math.round(f.span / 5.6) : Math.round(f.span / 13);
        if (fine) { pane(p, f, f.span / 2, f.span / 2, EAVES - 1.5, EAVES, STONE, 0.12); pane(p, f, f.span / 2, f.span / 2, 0.3, 1.2, shade(STONE, 0.86), 0.12); }
        if (garden) {
          // fronte sul giardino: arcate su colonne binate ai lati della loggia
          for (const s of [-1, 1]) for (let k = 0; k < (fine ? 4 : 2); k++) {
            const step = (S - 10) / (fine ? 4 : 2), u = S + s * (10 + (k + 0.5) * step);
            light(p, f, u, fine ? 1.4 : 2.2, 1.3, 4.4, { seg: fine ? 6 : 2, frame: fine ? STONE : null });
            if (fine) for (const e of [-2.2, 2.2]) columns(p, f, { u0: u + e, u1: u + e + 1, n: 1, y0: 1.2, y1: 4.6, r: 0.3, w: 0.2, sides: 4, half: true, color: STONE });
          }
          continue;
        }
        for (let k = 0; k < n; k++) {
          const u = f.span * (k + 0.5) / n, gate = k === (n - 1) / 2;
          if (gate) light(p, f, u, 1.5, 0.3, 3.6, { seg: fine ? 6 : 2, frame: fine ? STONE : null, edge: 0.7 });
          else pane(p, f, u, fine ? 0.75 : 1.4, 1.9, 4.6, WINDOW, 0.14);
          if (!fine) continue;
          if (!gate) { p.tri(f(u - 1.2, 4.8, 0.14), f(u + 1.2, 4.8, 0.14), f(u, 5.7, 0.14), STONE); pane(p, f, u, 0.6, 6, 6.7, WINDOW, 0.14); }
          columns(p, f, { u0: u + f.span / n / 2, u1: u + f.span / n, n: 1, y0: 0.3, y1: EAVES - 1.4, r: 0.42, sides: 4, half: true, color: STONE });
        }
      }
      plate(p, [[-q + half, zq[0] + half], [q - half, zq[0] + half], [q - half, zq[1] - half], [-q + half, zq[1] - half]], 0.4, LAWN);
      if (fine) for (const [a, b] of [[[-1.6, 1.6], [zq[0] + half, zq[1] - half]],
        [[-q + half, q - half], [(zq[0] + zq[1]) / 2 - 1.6, (zq[0] + zq[1]) / 2 + 1.6]]]) plate(p, [[a[0], b[0]], [a[1], b[0]], [a[1], b[1]], [a[0], b[1]]],
        0.5, GRAVEL);
      // loggia grande: tre arcate, le colonne in gruppi, il timpano
      const L = 9.3, front = line([L, z0 - 1.2], [-L, z0 - 1.2]);
      arcade(p, front, { u0: 0.6, u1: 2 * L - 0.6, n: m.archi_della_loggia, y0: 0.3, y1: EAVES, open: 0.66, spring: 4.4, rise: 1.95, seg: fine ? 10 : 4,
        depth: fine ? 1.1 : 0, color: STONE, low: shade(STONE, 0.94), dark: "#4a3a2c", jamb: "#dccdb0" });
      for (const x of [-L, L]) p.quad([x, 0.3, z0 - 1.2], [x, 0.3, z0], [x, EAVES, z0], [x, EAVES, z0 - 1.2], STONE);
      if (fine) for (let k = 0; k <= 3; k++) for (const e of k % 3 ? [-0.55, 0.55] : [k ? -0.5 : 0.5]) columns(p, front,
        { u0: 0.6 + k * (2 * L - 1.2) / 3 + e, u1: 99, n: 1, y0: 0.3, y1: 4.5, r: 0.36, w: 0.5, sides: 6, color: STONE });
      for (const e of [0, 2 * L - 0.6]) pane(p, front, e + 0.3, 0.3, 0.3, EAVES, STONE, 0.05);
      roof(p, [-L - 0.7, L + 0.7], [z0 - 2, z0 + half], [EAVES, m.altezza_timpano_m], { axis: "z", color: ROOF, wall: STONE });
      if (fine) p.tri([-L + 1.6, EAVES + 0.4, z0 - 2.1], [L - 1.6, EAVES + 0.4, z0 - 2.1], [0, m.altezza_timpano_m - 0.7, z0 - 2.1], shade(CREAM, 0.86));
      // il ponte fra le peschiere
      box(p, [-3.6, 3.6], [0.3, 1.3], [13, z0 - 1.2], STONE, { top: GRAVEL });
      if (fine) for (const s of [-3.6, 3.2]) box(p, [s, s + 0.4], [1.3, 2.3], [13, z0 - 1.2], STONE);
      // corpi bassi ai lati, muri del giardino, fruttiera e appartamento del giardino segreto
      const low = (xs, zs, y1, axis, gap = 7) => {
        box(p, xs, [0.3, y1], zs, CREAM, { top: null });
        roof(p, [xs[0] - 0.6, xs[1] + 0.6], [zs[0] - 0.6, zs[1] + 0.6], [y1, y1 + 2], { axis, hip: 3, color: ROOF });
        if (fine) for (const f of faces(xs, zs)) windows(p, f, { n: Math.max(1, Math.round(f.span / gap)), half: 0.7, rows: [[1.8, 3.9]] });
      };
      for (const s of [-1, 1]) {
        low(s > 0 ? [S - 0.6, 45] : [-45, -S + 0.6], [13, 33], 5.4, "z");
        if (s < 0) box(p, [-45, -44.4], [0.3, 3.6], [-62, 13], CREAM, { top: ROOF });
      }
      low([44.6, 58.4], [-75, 13], 7, "z", 9);
      low([-56.4, -45], [-75.6, -61.4], 5.4, "z"); low([-45, -28.6], [-75.6, -68], 5.4, "x");
      // esedra: muro ad arcate sulla curva, una più grande in testa ai due capi, cornice e coppi
      const T = 3.2, TOP = 9, inner = inside(exedra, T),
        arch = { n: m.arcate_esedra, y0: 0.3, y1: TOP - 1, open: 0.5, spring: 4.6, rise: 1.2, seg: fine ? 6 : 1, depth: fine ? 1.5 : 0, color: CREAM,
        dark: "#6a5744", jamb: "#cdb994" };
      for (const f of [exedra, inner]) {
        if (fine) arcade(p, f, arch); else arcade(p, f, { ...arch, n: 7, spring: 5.4, rise: 0 });
        if (fine) { columns(p, f, { n: m.arcate_esedra, last: true, y0: 0.3, y1: TOP - 1, r: 0.5, sides: 4, half: true, color: STONE });
          band(p, f, { n: 15, y0: TOP - 1, y1: TOP, out: 0.6, color: STONE }); }
      }
      sweep(p, exedra, { n: fine ? 15 : 7, profile: [[0.6, TOP], [-T / 2, TOP + 0.9], [-T - 0.6, TOP]], colors: [[shade(ROOF, 0.8), ROOF], [ROOF, shade(ROOF, 0.8)]] });
      for (const s of [-1, 1]) {
        const xs = s > 0 ? [22.6, 31] : [-31, -22.6];
        box(p, xs, [0.3, TOP + 0.2], [-78, -74.8], CREAM, { top: ROOF });
        for (const f of [line([xs[0], -74.8], [xs[1], -74.8]), line([xs[1], -78], [xs[0], -78])]) light(p, f, f.span / 2, 1.8, 0.3, 4.6,
          { seg: fine ? 6 : 2, color: "#6a5744", frame: fine ? STONE : null });
      }
    });
  }),

  // Reggia di Venaria Reale: la corte d'onore con la Galleria Grande fra i due padiglioni di mattoni dai tetti a mansarda, la Reggia di
  // Diana bianca in fondo, la torre del belvedere, la porta con l'orologio e la fontana. Il lato della corte qui guarda a sud.
  Q19838: work("reggia-di-venaria-reale", {
    galleria_lunga_m: 76, galleria_larga_m: 15.3, galleria_alta_m: 20, padiglioni: 2, padiglione_largo_m: 21.5, padiglione_lungo_m: 33.4, padiglione_alto_m: 34,
    reggia_di_diana_larga_m: 77.7,
  }, (p, fine, m) => {
    const BRICK = "#c99c7f", PALE = "#f0e4cc", WHITE = "#f6f0e2", SCALE = "#66705c", SLATE = "#7e7a72", ROOF = "#9c5f4b", COURT = "#d8ccb2";
    p.within(moved(0, 0, 0, -0.6), () => p.within(moved(-13, 0, 0), () => {
      const GX = -31, PX = [GX - m.padiglione_largo_m / 2, GX + m.padiglione_largo_m / 2], G = [-46, -46 + m.galleria_lunga_m], TOP = m.padiglione_alto_m, EAVE = TOP - 8;
      prism(p, [[-45, -83], [-21, -103], [61, -104], [61, 78], [-10, 78], [-22, 103], [-40, 105], [-45, 90]], 0, 0.3, { color: COURT, low: shade(COURT, 0.8) });
      // finestre alte dalla cornice chiara, a file; balaustra bianca in cima
      const front = (f, y1, gap, rows, { half = 0.95, arch = false, rail = 1.4 } = {}) => {
        const n = Math.max(1, Math.round(f.span / (fine ? gap : gap * 2.2)));
        for (let k = 0; k < n; k++) for (const [a, b] of fine ? rows : rows.slice(0, 1)) {
          const u = f.span * (k + 0.5) / n;
          if (arch) light(p, f, u, half, a, b, { seg: fine ? 4 : 2, frame: fine ? PALE : null });
          else windows(p, f, { u0: u - 1, u1: u + 1, n: 1, half: fine ? half : half * 1.5, rows: [[a, b]], frame: fine ? PALE : null });
          if (fine) columns(p, f, { u0: f.span * k / n + 0.02, u1: 999, n: 1, y0: 0.3, y1: y1 - 0.9, r: 0.45, sides: 4, half: true, color: shade(BRICK, 1.08) });
        }
        if (fine) band(p, f, { u0: -0.4, u1: f.span + 0.4, y0: y1 - 0.9, y1, out: 0.5, color: PALE });
        if (rail) pane(p, f, f.span / 2, f.span / 2, y1, y1 + rail, PALE, 0);
        if (rail && fine) windows(p, f, { n: Math.round(f.span / 1.5), half: 0.4, rows: [[y1 + 0.25, y1 + 1.05]], color: "#b9ab92", w: 0.04 });
      };
      // Galleria Grande
      const gx = [GX - m.galleria_larga_m / 2, GX + m.galleria_larga_m / 2], H = m.galleria_alta_m;
      box(p, gx, [0.3, H], G, BRICK, { top: null });
      for (const k of [1, 3]) front(faces(gx, G)[k], H, 5.6, [[2.2, 9.4], [13, 15.4]], { half: 1.5, arch: true, rail: 0 });
      roof(p, [gx[0] - 0.4, gx[1] + 0.4], G, [H, H + 2], { axis: "z", color: "#8c8375" });
      // un padiglione: muri di mattoni, balaustra, mansarda di scaglie verdi con gli abbaini, tetto, comignoli
      const pavilion = zs => {
        box(p, PX, [0.3, EAVE], zs, BRICK, { top: null });
        faces(PX, zs).forEach(f => front(f, EAVE, 4.6, [[1.8, 6.8], [10.7, 16.2], [19.8, 23]]));
        flat(p, PX, zs, EAVE, COURT, 0);
        const [x0, x1, a, b] = [PX[0] + 1.4, PX[1] - 1.4, zs[0] + 1.4, zs[1] - 1.4], step = 2.6;
        const low = [[x0, b], [x1, b], [x1, a], [x0, a]], high = [[x0 + step, b - step], [x1 - step, b - step], [x1 - step, a + step], [x0 + step, a + step]];
        low.forEach((q, k) => {
          const r = low[(k + 1) % 4], [s, t] = [high[k], high[(k + 1) % 4]], rows = fine ? 4 : 1;
          for (let j = 0; j < rows; j++) {
            const on = (u, v, e) => [u[0] + (v[0] - u[0]) * e, EAVE + 5.4 * e, u[1] + (v[1] - u[1]) * e], tint = shade(SCALE, j % 2 ? 1.12 : 0.9);
            p.quad(on(q, s, j / rows), on(r, t, j / rows), on(r, t, (j + 1) / rows), on(q, s, (j + 1) / rows), tint);
          }
          const f = line(q, r), n = Math.round(f.span / (fine ? 4.2 : 9));
          for (let i = 0; i < n; i++) {
            const u = f.span * (i + 0.5) / n, [c, , d] = f(u, 0, -1);
            const at = (e, y, w) => f(u + e, EAVE - 21 + y, w), W = fine ? 0.95 : 1.4;
            p.quad(at(-W, 22, 0.1), at(W, 22, 0.1), at(W, 25, 0.1), at(-W, 25, 0.1), PALE);
            if (!fine) continue;
            p.quad(at(-W, 25, 0.1), at(W, 25, 0.1), at(W, 25.4, -2), at(-W, 25.4, -2), shade(PALE, 0.9));
            for (const e of [-W, W]) p.quad(at(e, 22, 0.1), at(e, 25, 0.1), at(e, 25.4, -2), at(e, 22, -0.6), shade(PALE, 0.75));
            pane(p, f, u, 0.5, EAVE + 1.5, EAVE + 3.4, WINDOW, 0.2);
          }
        });
        roof(p, [x0 + step - 0.4, x1 - step + 0.4], [a + step - 0.4, b - step + 0.4], [EAVE + 5.4, TOP], { axis: "z", hip: 6.4, color: SLATE });
        if (fine) for (const [x, z] of [[-4, 8], [4, 8], [-4, -8], [4, -8]]) box(p, [GX + x - 0.7, GX + x + 0.7], [TOP - 2.6, TOP + 1], [(a + b) / 2 + z - 0.7, (a + b) / 2 + z + 0.7], PALE);
      };
      const long = m.padiglione_lungo_m;
      for (const zs of [[G[1], G[1] + long], [G[0] - long, G[0]]].slice(0, m.padiglioni)) pavilion(zs);
      // Reggia di Diana: intonaco bianco, il corpo di mezzo più alto, i padiglioni ai cantoni coi tetti rossi
      const D0 = -17.8, D1 = D0 + m.reggia_di_diana_larga_m, white = (xs, zs, y1, rise, axis, rows) => {
        box(p, xs, [0.3, y1], zs, WHITE, { low: shade(WHITE, 0.84), top: null });
        faces(xs, zs).forEach(f => {
          const n = Math.max(1, Math.round(f.span / (fine ? 4.6 : 9)));
          windows(p, f, { n, half: fine ? 0.8 : 1.4, rows: fine ? rows : rows.slice(0, 1), color: "#5b4c3e", frame: fine ? "#dfcfae" : null });
          if (fine) band(p, f, { u0: -0.5, u1: f.span + 0.5, y0: y1 - 0.8, y1, out: 0.6, color: WHITE });
        });
        roof(p, [xs[0] - 0.8, xs[1] + 0.8], [zs[0] - 0.8, zs[1] + 0.8], [y1, y1 + rise], { axis, hip: Math.min(xs[1] - xs[0], zs[1] - zs[0]) / 2, color: ROOF });
      };
      const TWO = [[8.6, 12.4], [2, 5.6]], THREE = [[9.4, 13.4], [2, 6], [17.4, 20.4]];
      white([D0, 4], [-100, -74], 16.5, 4, "x", TWO); white([38, D1], [-100, -74], 16.5, 4, "x", TWO);
      white([D0, D0 + 11], [-78, -69], 18.5, 3.4, "x", TWO); white([D1 - 11, D1], [-78, -69], 18.5, 3.4, "x", TWO);
      white([4, 38], [-103, -72], 24, 5, "x", THREE);
      box(p, [PX[1], D0 + 4], [0.3, 19], [-81, -64], BRICK, { low: shade(BRICK, 0.8), top: "#8c8375" });
      if (fine) front(line([PX[1], -64], [D0 + 4, -64]), 19, 4, [[2, 6.8], [10, 14.6]], { rail: 0 });
      // ala verso il belvedere e la torre dai cantoni smussati e dalle grandi finestre
      const wx = [PX[0], PX[1] - 6], wz = [G[1] + long, 90];
      box(p, wx, [0.3, H - 1.4], wz, BRICK, { top: "#8c8375" });
      for (const k of [1, 3]) front(faces(wx, wz)[k], H - 1.4, 4.4, [[2, 7.4], [10.6, 15.6]]);
      const [tx, tz] = [GX + 1.9, 94.4], plan = h => { const [x, z, c] = [h, h + 0.8, 0.42 * h];
        return [[-x + c, z], [x - c, z], [x, z - c], [x, -z + c], [x - c, -z], [-x + c, -z], [-x, -z + c], [-x, z - c]].map(([u, v]) => [tx + u, tz + v]); };
      // da un ottagono all'altro, dal mezzo lato h0 a quota y0 al mezzo lato h1 a quota y1
      const taper = (h0, y0, h1, y1, color, low = shade(color, 0.8)) => {
        const [q, r] = [plan(h0), plan(h1)];
        q.forEach((a, k) => { const n = (k + 1) % 8; p.quad([a[0], y0, a[1]], [q[n][0], y0, q[n][1]], [r[n][0], y1, r[n][1]], [r[k][0], y1, r[k][1]], [low, low, color, color]); });
      };
      taper(5.3, 0.3, 5.3, 18, BRICK);
      taper(5.9, 17.4, 5.9, 18.6, PALE); plate(p, plan(5.9), 18.6, PALE);
      taper(5, 18.6, 5, 27, BRICK);
      taper(5.9, 27, 3.8, 29.4, SLATE, PALE);
      taper(3.4, 29, 3.1, 31.4, BRICK); taper(3.7, 31.4, 0.4, 33.2, SLATE);
      plan(5).forEach((a, k, all) => {
        const f = line(a, all[(k + 1) % 8]), wide = k % 2 ? 0.7 : 1.7;
        light(p, f, f.span / 2, wide, 19.8, 23.6, { seg: fine ? 6 : 2, color: "#5b5348", frame: PALE, edge: k % 2 ? 0.3 : 0.6 });
        if (fine && k % 2 === 0) light(p, f, f.span / 2, 1, 2.4, 8, { frame: PALE, w: 0.5 });
      });
      // la porta con la torre dell'orologio, il palazzo Vecchio, la fontana della corte
      const row = (xs, zs, y1, axis, color) => {
        box(p, xs, [0.3, y1], zs, color, { top: null });
        roof(p, [xs[0] - 0.7, xs[1] + 0.7], [zs[0] - 0.7, zs[1] + 0.7], [y1, y1 + 3], { axis, hip: 3, color: ROOF });
        faces(xs, zs).forEach(f => windows(p, f, { n: Math.max(1, Math.round(f.span / (fine ? 4.4 : 12))), half: fine ? 0.75 : 1.5, rows: fine && y1 > 10 ? [[1.6, 4.2], [7.4, 10]] : [[2.4, 5]] }));
      };
      row([-9, 44], [69.6, 76], 8, "x", "#e2cda8"); row([44, 59], [34, 76], 13, "z", "#e2cda8");
      box(p, [17.4, 24], [0.3, 19], [69, 76.6], BRICK, { top: null });
      drum(p, { x: 20.7, z: 72.8, n: 4, r0: 5.6, r1: 2.2, y0: 19, y1: 22, color: SLATE, top: null });
      box(p, [19.3, 22.1], [21.6, 25], [71.4, 74.2], PALE, { top: null });
      drum(p, { x: 20.7, z: 72.8, n: 4, r0: 2.6, r1: 0, y0: 25, y1: 28.6, color: SLATE });
      for (const f of [line([17.4, 76.6], [24, 76.6]), line([24, 69], [17.4, 69])]) {
        disc(p, f, 3.3, 15.4, 2, "#fbf7ec", 0.14, fine ? 14 : 6); if (fine) { pane(p, f, 3.3, 0.14, 15.4, 16.9, WINDOW, 0.24); pane(p, f, 3.8, 0.5, 15.3, 15.5, WINDOW, 0.24); }
        light(p, f, 3.3, 1.6, 0.3, 4.6, { seg: fine ? 6 : 2, frame: PALE });
      }
      const tub = Array.from({ length: fine ? 24 : 10 }, (_, k, n = fine ? 24 : 10) => [16 + 9 * Math.sin(k / n * TAU), 8 + 9 * Math.cos(k / n * TAU)]);
      plate(p, tub, 0.45, "#7fa0a0");
      if (fine) {
        const f = ringAt(16, 8, 9);
        band(p, f, { n: 24, y0: 0.3, y1: 1.1, out: 0.9, color: PALE });
        drum(p, { x: 16, z: 8, n: 10, r0: 2, r1: 1.2, y0: 0.4, y1: 2.6, color: PALE });
        for (const [a, b] of [[-19, -9], [41, 58]]) plate(p, [[a, -58], [b, -58], [b, 28], [a, 28]], 0.4, GRASS);
      }
    }));
  }, { turned: true }),

  // Reggia di Caserta: un blocco rettangolare enorme, quattro cortili dagli angoli smussati divisi dai bracci a croce, basamento a bugne,
  // un ordine gigante sulle quattro fronti, avancorpi ai capi e al centro col timpano; all'incrocio la lanterna.
  Q327983: work("reggia-di-caserta", {
    lunghezza_m: 247, larghezza_m: 190, altezza_m: 41, cortili: 4, cortile_lungo_m: 74, cortile_largo_m: 52, piani: 5, ingressi: 3,
  }, (p, fine, m) => {
    const STONE = "#efe2c6", PLAIN = "#d9a788", DARK = "#4a3d31", ROOF = "#c08a6b", H = m.altezza_m, X = m.lunghezza_m / 2, Z = m.larghezza_m / 2, smooth = 7;
    const armX = (m.lunghezza_m - 2 * m.cortile_lungo_m) / 3, armZ = (m.larghezza_m - 2 * m.cortile_largo_m) / 3, BASE = 15, TOP = 33, CORNICE = 38;
    // i cinque piani: terreno e mezzanino nel basamento, piano nobile e secondo nell'ordine gigante, l'attico nella trabeazione
    const FLOORS = [[2, 6.6], [10, 12.6], [17.6, 22.8], [26.4, 30.4], [34.2, 36.2]].slice(0, m.piani);
    const bays = (f, n, { rich = true, w = 0, u0 = 0, u1 = f.span, columnar = false, skip = [] } = {}) => {
      const step = (u1 - u0) / n, at = (u, y, d = 0) => f(u, y, w + d), face = Object.assign(at, { span: f.span });
      wall(p, f, { u0, u1, y0: 0, y1: BASE, w, color: STONE, low: shade(STONE, 0.78) });
      wall(p, f, { u0, u1, y0: BASE, y1: TOP, w, color: columnar || !fine ? STONE : PLAIN, low: shade(columnar || !fine ? STONE : PLAIN, 0.92) });
      wall(p, f, { u0, u1, y0: TOP, y1: H, w, color: STONE, low: STONE });
      if (fine) {
        for (const y of rich ? [2.6, 5.2, 7.8, 10.4] : []) pane(p, face, (u0 + u1) / 2, (u1 - u0) / 2, y, y + 0.35, shade(STONE, 0.8), 0.05);
        band(p, face, { u0, u1, y0: BASE - 1, y1: BASE, out: 0.8, color: STONE });
        band(p, face, { u0, u1, y0: CORNICE - 1, y1: CORNICE, out: 1.4, color: STONE });
        pane(p, face, (u0 + u1) / 2, (u1 - u0) / 2, CORNICE + 0.8, H - 0.8, shade(STONE, 0.84), 0.06);
      }
      for (let k = 0; k < n; k++) {
        const u = u0 + (k + 0.5) * step;
        FLOORS.forEach(([a, b], j) => {
          if (skip.includes(k) && j < 2) return;
          if (!fine && (j === 1 || j === 4)) return;
          pane(p, face, u, fine ? 0.95 : 1.9, a, b, DARK, 0.2);
          if (fine && rich && (j === 2 || j === 3)) pane(p, face, u, 1.45, a - 0.5, b + 0.8, STONE, 0.12);
        });
        if (fine && rich) columns(p, face, { u0: u0 + k * step, u1: 9999, n: 1, y0: BASE, y1: TOP, r: columnar ? 0.95 : 0.7, sides: 4, half: true, color: STONE });
      }
    };
    // portone ad arco nel basamento
    const gate = (f, u, w) => light(p, (a, y, d) => f(a, y, w + d), u, 2.7, 0, 8, { rise: 2.7, seg: fine ? 8 : 3, frame: fine ? STONE : null, edge: 0.9, w: 0.3 });
    faces([-X, X], [-Z, Z]).forEach((f, k) => {
      const long = k % 2 === 0, L = f.span, end = long ? 25 : 22, mid = long ? 26 : 0, out = 2.4, n = fine ? (long ? 13 : 23) : (long ? 3 : 4);
      const box3 = (a, b, count, tall) => {               // avancorpo: sporge, con le semicolonne
        bays(f, count, { u0: a, u1: b, w: 0, columnar: true, skip: tall ? [1] : [] });
        for (const u of [a, b]) p.quad(f(u, 0, 0), f(u, 0, -out), f(u, H, -out), f(u, H, 0), shade(STONE, 0.86));
        p.quad(f(a, H, 0), f(b, H, 0), f(b, H, -out), f(a, H, -out), STONE);
      };
      box3(0, end, fine ? 4 : 2); box3(L - end, L, fine ? 4 : 2);
      if (!long) { bays(f, n, { u0: end, u1: L - end, w: -out }); return; }
      const c = L / 2;
      bays(f, n, { u0: end, u1: c - mid / 2, w: -out, skip: fine ? [6] : [1] }); bays(f, n, { u0: c + mid / 2, u1: L - end, w: -out, skip: fine ? [6] : [1] });
      box3(c - mid / 2, c + mid / 2, 3, true);
      gate(f, c, 0);
      const side = (end + c - mid / 2) / 2;
      for (const u of [side, L - side].slice(0, m.ingressi - 1)) gate(f, u, -out);
      // timpano e, dietro, l'edicola dell'orologio
      p.tri(f(c - mid / 2 - 0.6, TOP + 0.4, 1), f(c + mid / 2 + 0.6, TOP + 0.4, 1), f(c, H + 1, 1), "#fbf2dc");
      p.quad(f(c - mid / 2 - 0.6, TOP + 0.4, 1), f(c, H + 1, 1), f(c, H + 1, -2), f(c - mid / 2 - 0.6, TOP + 0.4, -2), STONE);
      p.quad(f(c + mid / 2 + 0.6, TOP + 0.4, 1), f(c, H + 1, 1), f(c, H + 1, -2), f(c + mid / 2 + 0.6, TOP + 0.4, -2), STONE);
      const niche = line(f(c - 4.6, 0, -2.6).filter((_, i) => i !== 1), f(c + 4.6, 0, -2.6).filter((_, i) => i !== 1));
      wall(p, niche, { y0: H - 1, y1: H + 6, color: STONE, low: STONE });
      const [q0, , q1] = f(c - 4.6, 0, -2.6), [q2, , q3] = f(c + 4.6, 0, -5.6);
      box(p, [Math.min(q0, q2), Math.max(q0, q2)], [H - 1, H + 6], [Math.min(q1, q3), Math.max(q1, q3)], STONE);
      disc(p, niche, 4.6, H + 3, 1.9, "#fffaf0", 0.2, fine ? 14 : 4); if (fine) disc(p, niche, 4.6, H + 3, 1.4, "#5d6a70", 0.3, 12);
    });
    // i cortili: quattro pareti e gli angoli smussati
    const signs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].slice(0, m.cortili), a = m.cortile_lungo_m / 2, b = m.cortile_largo_m / 2;
    for (const [sx, sz] of signs) {
      const [cx, cz] = [sx * (armX / 2 + a), sz * (armZ / 2 + b)], t = smooth;
      const pts = [[-a + t, b], [-a, b - t], [-a, -b + t], [-a + t, -b], [a - t, -b], [a, -b + t], [a, b - t], [a - t, b]].map(([x, z]) => [cx + x, cz + z]);
      pts.forEach((q, k) => {
        const f = line(q, pts[(k + 1) % 8]);
        if (!fine) { wall(p, f, { y0: 0.2, y1: H, color: STONE, low: shade(STONE, 0.66) }); if (k % 2) windows(p, f, { n: 2, half: 3, rows: [[17.6, 22.8]] }); return; }
        wall(p, f, { y0: 0.2, y1: BASE, color: STONE, low: shade(STONE, 0.6) });
        wall(p, f, { y0: BASE, y1: TOP, color: mix(STONE, PLAIN, 0.35), low: shade(STONE, 0.84) }); wall(p, f, { y0: TOP, y1: H, color: STONE, low: STONE });
        windows(p, f, { n: Math.max(1, Math.round(f.span / 7.4)), half: 1, rows: FLOORS.slice(1) });
        light(p, f, f.span / 2, k % 2 ? 2.2 : 1.6, 0.3, 5.6, { frame: STONE });
        if (k % 2) for (const e of [-0.25, 0.25]) light(p, f, f.span * (0.5 + e), 1.8, 0.3, 4.4, {});
        band(p, f, { y0: CORNICE - 1, y1: CORNICE, out: 1, color: STONE });
      });
      plate(p, pts, 0.3, "#d3c6aa");
      if (fine) for (const [ux, uz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) plate(p,
        [[cx + ux * 3, cz + uz * 3], [cx + ux * 26, cz + uz * 3], [cx + ux * 26, cz + uz * 17], [cx + ux * 3, cz + uz * 17]], 0.5, GRASS);
    }
    // i tetti dei bracci dietro la balaustra: tre lungo la fronte, tre di traverso
    const lid = (pts, y) => plate(p, pts, y, "#cdbf9f"), hx = armX / 2, hz = armZ / 2, xs = [-X + hx, 0, X - hx], zs = [-Z + hz, 0, Z - hz];
    for (const z of zs) lid([[-X + 2.4, z + hz - 0.1], [X - 2.4, z + hz - 0.1], [X - 2.4, z - hz + 0.1],
      [-X + 2.4, z - hz + 0.1]].map(([x, w]) => [x, Math.max(-Z + 2.4, Math.min(Z - 2.4, w))]), H - 1.4);
    for (const x of xs) lid([[x - hx, Z - 2.4], [x + hx, Z - 2.4], [x + hx, -Z + 2.4], [x - hx, -Z + 2.4]].map(([v, z]) => [Math.max(-X + 2.4, Math.min(X - 2.4, v)), z]), H - 1.3);
    for (const [sx, sz] of signs) for (const [ux, uz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const [cx, cz] = [sx * (hx + a) + ux * a, sz * (hz + b) + uz * b];
      p.tri([cx, H - 0.1, cz], [cx - ux * smooth, H - 0.1, cz], [cx, H - 0.1, cz - uz * smooth], "#cdbf9f");
    }
    for (const z of zs) roof(p, [-X + 5, X - 5], [z - hz + 4, z + hz - 4], [H - 1.4, H + 2.4], { axis: "x", hip: 9, color: ROOF });
    for (const x of xs) roof(p, [x - hx + 4.4, x + hx - 4.4], [-Z + 5, Z - 5], [H - 1.4, H + 2.4], { axis: "z", hip: 9, color: ROOF });
    // la lanterna sull'incrocio dei bracci
    drum(p, { n: 8, r0: 9, y0: H - 1, y1: H + 6, color: STONE, top: null });
    if (fine) sides(8, 9).forEach(f => light(p, f, f.span / 2, 1.2, H + 1.6, H + 3.6, { frame: "#fffaf0" }));
    drum(p, { n: 8, r0: 9.8, r1: 0, y0: H + 6, y1: H + 9.4, color: ROOF });
  }),
};
