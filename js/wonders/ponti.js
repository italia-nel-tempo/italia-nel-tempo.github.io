// Ponti e viadotti col modello proprio: PONTI[q](fine) → [parti], con le regole di WORKS (works.js): misure vere in
// metri, forma piena e forma semplice con la stessa sagoma, .id, .form, .turned. Il ponte corre lungo x, l'acqua lungo z.
// Le opere lunghissime sono un tratto in proporzioni vere: quanto è lungo sta in .form e nella nota di forme.csv.
import {
  arc, arches, band, box, crag, drum, GRASS, jitter, lerp, line, mix, moved, pane, plate, prism, roof, shade, slab, slope, smooth, TAU,
  TILE, tree, wall, WATER, WINDOW, woodland, work,
} from "./parts.js";

const NEAR = "#335873", DARK = "#20333f";

// --- Pezzi generali -------------------------------------------------------------------------------------------------
const at = (v, x) => (typeof v === "function" ? v(x) : v);
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, k) => lerp(a, b, k / n));
// Valore in x della linea spezzata che passa per i punti [[x, valore], …], costante oltre i due capi.
function along(points, x) {
  if (x <= points[0][0]) return points[0][1];
  const k = points.findIndex(q => q[0] >= x);
  if (k < 0) return points.at(-1)[1];
  const [[a, u], [b, v]] = [points[k - 1], points[k]];
  return lerp(u, v, (x - a) / (b - a));
}
// Vano ad arco fra le ascisse a e b: punti [x, y] dal piede sinistro (quota base) al destro, imposte a spring, arco alto rise in
// seg tratti; pointed = a sesto acuto, due archi di cerchio che si incontrano in chiave.
function archway(a, b, { base, spring, rise, seg = 10, pointed = false }) {
  const feet = c => [[a, base], ...(spring > base + 0.01 ? c : c.slice(1, -1)), [b, base]];
  if (!pointed) return feet(arc(a, b, spring, rise, seg));
  const half = (b - a) / 2, R = (half * half + rise * rise) / (2 * half), end = Math.asin(Math.min(1, rise / R)), n = Math.ceil(seg / 2);
  const left = Array.from({ length: n + 1 }, (_, i) => { const t = end * i / n; return [a + R - R * Math.cos(t), spring + R * Math.sin(t)]; });
  return feet([...left, ...left.slice(0, -1).reverse().map(([x, y]) => [a + b - x, y])]);
}
// Contorno di un ponte da from a to: sopra la linea top(x) in n tratti, sotto i vani openings (archway) fra le pile a quota base.
function profile({ from, to, base = 0, top, openings, n = 8 }) {
  return [[from, base], ...openings.flat(), [to, base], ...steps(to, from, n).map(x => [x, at(top, x)])];
}
// Ghiera di un arco: conci larghi wide attorno ai punti pts dell'arco, a quota z, alternando i colori di colors.
function voussoirs(p, pts, z, wide, colors) {
  const out = pts.map((q, k) => {
    const [a, b] = [pts[Math.max(0, k - 1)], pts[Math.min(pts.length - 1, k + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [q[0] - (b[1] - a[1]) / d * wide, q[1] + (b[0] - a[0]) / d * wide];
  });
  for (let k = 0; k + 1 < pts.length; k++) p.quad([...pts[k], z], [...pts[k + 1], z], [...out[k + 1], z], [...out[k], z], colors[k % colors.length]);
}
// Trave lungo x da from a to in n tratti, fra z0 e z1 e fra le quote y0(x) e y1(x) (numeri o funzioni): fianchi, faccia di sopra e
// testate. z può essere anche una funzione di x.
function beam(p, { from, to, n = 1, z, y0, y1, color, low = shade(color, 0.82), top = shade(color, 1.08), ends = true }) {
  const xs = steps(from, to, n), cut = xs.map(x => { const [a, b] = at(z, x); return [[x, at(y0, x), a], [x, at(y1, x), a], [x, at(y1, x), b], [x, at(y0, x), b]]; });
  for (let k = 0; k < n; k++) {
    const [a, b] = [cut[k], cut[k + 1]];
    p.quad(a[0], b[0], b[1], a[1], [low, low, color, color]);
    p.quad(a[3], b[3], b[2], a[2], [low, low, color, color]);
    if (top) p.quad(a[1], b[1], b[2], a[2], top);
  }
  if (ends) for (const c of [cut[0], cut[n]]) p.quad(...c, [low, color, color, low]);
}
// Pilastro o gamba fra i rettangoli orizzontali a (in basso) e b (in alto), [x, y, z, mezza larghezza lungo x, mezza lungo z]: dritto,
// inclinato o rastremato. Quattro facce, chiuso in cima.
function strut(p, a, b, color, { low = shade(color, 0.75), top = color } = {}) {
  const ringOf = ([x, y, z, w, d]) => [[x - w, y, z + d], [x + w, y, z + d], [x + w, y, z - d], [x - w, y, z - d]], [q, t] = [ringOf(a), ringOf(b)];
  for (let k = 0; k < 4; k++) p.quad(q[k], q[(k + 1) % 4], t[(k + 1) % 4], t[k], [low, low, color, color]);
  if (top) p.quad(...t, top);
}
// Tirante o corrimano fra due punti: nastro a croce largo wide, visto da ogni lato.
function cable(p, a, b, wide, color) {
  const h = wide / 2;
  for (const [x, y, z] of [[0, h, 0], [0, 0, h]]) {
    p.quad([a[0] - x, a[1] - y, a[2] - z], [b[0] - x, b[1] - y, b[2] - z], [b[0] + x, b[1] + y, b[2] + z], [a[0] + x, a[1] + y, a[2] + z], color);
  }
}
// Mezza profondità alla coordinata x di uno zoccolo ovale lungo da −end a end e profondo 2 × deep: i capi sono larghi blunt volte il
// centro.
const oval = (end, deep, blunt = 0.5) => x => deep * (blunt + (1 - blunt) * Math.sqrt(Math.max(0, 1 - (x / end) ** 2)));
// Fiume fra due rive: acqua fra le ascisse water, in ombra sotto il ponte largo 2 × shadow; di qua e di là i terrapieni fino a ±end,
// alti high (uno o due valori), col muro a filo dell'acqua. deep(x) = mezza profondità dello zoccolo.
function river(p, { water: [x0, x1], end, deep, shadow, high, n = 8, level = 0.3, quay, quayLow = shade(quay, 0.7), ground }) {
  const rows = x => { const d = deep(x), s = Math.min(shadow + 3, d * 0.9); return [[-d, WATER], [-s, NEAR], [0, DARK], [s, NEAR], [d, WATER]]; };
  const xs = steps(x0, x1, n);
  for (let k = 0; k < n; k++) {
    const [a, b] = [xs[k], xs[k + 1]], [ra, rb] = [rows(a), rows(b)];
    for (let j = 0; j < 4; j++) p.quad([a, level, ra[j][0]], [b, level, rb[j][0]], [b, level, rb[j + 1][0]], [a, level, ra[j + 1][0]], [ra[j][1], ra[j][1], ra[j + 1][1], ra[j + 1][1]]);
  }
  [[x0, -end], [x1, end]].forEach(([x, e], k) => {
    const edge = steps(x, e, Math.max(2, Math.round(n / 2)));
    prism(p, [...edge.map(v => [v, deep(v)]), ...edge.reverse().map(v => [v, -deep(v)])], 0, Array.isArray(high) ? high[k] : high, { color: quay, low: quayLow, top: ground });
  });
}
// Rilievo sotto un ponte: superficie sulle ascisse xs e su nz file da −deep(x) a deep(x), alta y(x, v) con v da −1 a 1 lungo z; al bordo
// scende a zero con una falda larga fall (frazione di v). color(x, y, z) = colore del vertice.
function relief(p, { xs, nz, deep, y, fall = 0.4, color }) {
  const down = v => Math.min(1, Math.max(0, (1 - Math.abs(v)) / fall));
  slope(p, { nx: xs.length - 1, nz, at: (i, j) => { const x = xs[i], v = -1 + 2 * j / nz; return [x, y(x, v) * smooth(down(v)), v * deep(x)]; }, color });
}
// Merli a coda di rondine: n fra u0 e u1 sul fronte f, dalla quota y(u) in su, alti h, larghi share del passo e spessi deep verso
// l'interno; plain = la sola lastra, senza spessore.
function swallowtails(p, f, { u0 = 0, u1 = f.span, n, y, h, share = 0.62, deep = 0.7, color, plain = false }) {
  const step = (u1 - u0) / n, dim = shade(color, 0.8);
  for (let k = 0; k < n; k++) {
    const m = u0 + (k + 0.5) * step, [a, b] = [m - step * share / 2, m + step * share / 2], foot = at(y, m), tip = [[a, h], [m, h * 0.68], [b, h]];
    for (const w of plain ? [0] : [0, -deep]) {
      p.quad(f(a, foot, w), f(m, foot, w), f(m, foot + h * 0.68, w), f(a, foot + h, w), color);
      p.quad(f(m, foot, w), f(b, foot, w), f(b, foot + h, w), f(m, foot + h * 0.68, w), color);
    }
    if (plain) continue;
    for (const [q, t] of [[tip[0], tip[1]], [tip[1], tip[2]]]) p.quad(f(q[0], foot + q[1], 0), f(t[0], foot + t[1], 0), f(t[0], foot + t[1], -deep), f(q[0], foot + q[1], -deep), shade(color, 1.15));
    for (const u of [a, b]) p.quad(f(u, foot, 0), f(u, foot, -deep), f(u, foot + h, -deep), f(u, foot + h, 0), dim);
  }
}
// Torre merlata su una pianta qualsiasi pts = [[x, z], …], percorsa in modo che da fuori ogni lato corra da sinistra a destra: muri da y0
// a y1, i merli alti h (uno ogni gap metri) e il piano dentro, sotto di sink.
function keep(p, pts, { y0, y1, h, gap = 2.6, sink = 1.2, color, low = shade(color, 0.8), floor = "#a8917a", plain = false }) {
  pts.forEach((a, k) => {
    const f = line(a, pts[(k + 1) % pts.length]);
    wall(p, f, { y0, y1, color, low });
    swallowtails(p, f, { n: Math.max(1, Math.round(f.span / gap)), y: y1, h, color, plain });
  });
  plate(p, pts, y1 - sink, floor);
}

export const PONTI = {
  // Ponte di Tiberio: cinque arcate di pietra bianca coi piloni larghi, un'edicola cieca col timpano su ogni pila, la cornice sulle
  // mensole e il parapetto a lastroni, più alto al centro dove sta l'iscrizione.
  Q2063557: work("ponte-di-tiberio", {
    lunghezza_m: 62.6, larghezza_m: 8.6, arcate: 5, luci_centrali_m: 8.77, luci_laterali_m: 7.54, edicole_per_lato: 4,
  }, (p, fine, m) => {
    const STONE = "#f1ecdf", LOW = "#b9b19f", BRICK = "#b98a6c", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, SPRING = 2.6, END = 40;
    const spans = Array.from({ length: m.arcate }, (_, k) => (k === 0 || k === m.arcate - 1 ? m.luci_laterali_m : m.luci_centrali_m));
    const pier = (m.lunghezza_m - spans.reduce((s, v) => s + v)) / (m.arcate - 1), top = x => 8.6 - 1.3 * Math.max(0, (Math.abs(x) - 17) / (L - 17)) ** 1.3;
    let x = -L;
    const bays = spans.map(w => { const bay = [x, x + w]; x += w + pier; return bay; });
    const n = fine ? 10 : 6;
    p.within(moved(0, 0, 0, -0.2), () => {
      river(p, { water: [-L, L], end: END, deep: oval(END, 19, 0.7), shadow: Z, high: 6.9, n: fine ? 12 : 2, quay: BRICK, ground: "#b3a88d" });
      const openings = bays.map(([a, b]) => archway(a, b, { base: 0, spring: SPRING, rise: (b - a) / 2, seg: fine ? 14 : 6 }));
      slab(p, { outline: profile({ from: -L - 2, to: L + 2, top, openings, n }), z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 4)), reveal: "#8d8472",
        cut: (a, b) => Math.max(a[1], b[1]) < 7.2 && Math.abs(a[0]) <= L + 0.01 && Math.abs(b[0]) <= L + 0.01 && (a[1] > 0 || b[1] > 0) });
      for (const s of [-1, 1]) {
        const out = (d, lift) => (s > 0 ? [Z - lift, Z + d] : [-Z - d, -Z + lift]);
        beam(p, { from: -L - 2, to: L + 2, n, z: out(0.7, 0.4), y0: v => top(v) - 0.05, y1: v => top(v) + 0.4, color: STONE });
        beam(p, { from: -L - 2, to: L + 2, n, z: out(0.35, 0.35), y0: v => top(v) + 0.4, y1: v => top(v) + 1.4, color: "#d9d1bd" });
        beam(p, { from: -4.6, to: 4.6, z: out(0.4, 0.4), y0: top(0) + 0.4, y1: top(0) + 1.95, color: STONE });
        for (const pts of openings) if (fine) voussoirs(p, pts.slice(1, -1), s * (Z + 0.06), 1.05, ["#f1ebdb", "#dcd4c0"]);
        if (fine) for (let v = -L; v <= L; v += 1.05) p.quad([v - 0.2, top(v) - 0.65, s * (Z + 0.05)], [v + 0.2, top(v) - 0.65, s * (Z + 0.05)],
          [v + 0.2, top(v), s * (Z + 0.65)], [v - 0.2, top(v), s * (Z + 0.65)], "#8f8673");
        // edicole: due lesene, il fondo in ombra e il timpano
        for (let k = 0; k < m.edicole_per_lato; k++) {
          const c = (bays[k][1] + bays[k + 1][0]) / 2, w = 1.15, f = s * (Z + 0.1), g = s * (Z + 0.3);
          p.quad([c - w, 2.9, f], [c + w, 2.9, f], [c + w, 5.7, f], [c - w, 5.7, f], "#766c5a");
          if (fine) for (const e of [-1, 1]) p.quad([c + e * w, 2.7, g], [c + e * (w + 0.45), 2.7, g], [c + e * (w + 0.45), 5.7, g], [c + e * w, 5.7, g], "#f4eee0");
          beam(p, { from: c - w - 0.6, to: c + w + 0.6, z: s > 0 ? [Z, Z + 0.4] : [-Z - 0.4, -Z], y0: 5.7, y1: 6.15, color: "#f4eee0" });
          p.tri([c - w - 0.6, 6.15, g], [c + w + 0.6, 6.15, g], [c, 7.1, g], "#efe8d8");
        }
      }
      beam(p, { from: -END + 0.5, to: END - 0.5, n: fine ? 14 : 6, z: [-Z + 0.3, Z - 0.3], y0: 6.9, y1: v => Math.max(7.05, top(v) + 0.25), color: "#b7ae9b", top: "#aaa18e", ends: false });
      if (fine) for (const [a, z, h] of [[-36, 9, 3], [-35.4, -10, 3.2], [36, 10, 3], [35.5, -9, 3.2]]) tree(p, [a, 6.9, z], h, 1.9, "#5d7d46", 6);
    });
  }, { turned: true }),

  // Ponte dell'Ammiraglio: schiena d'asino di conci dorati, sette arcate a sesto acuto e, fra l'una e l'altra, cinque aperture strette;
  // sotto non passa più il fiume ma un prato con le agavi. Le altezze sono esagerate di TALL volte, perché dall'alto gli archi si leggano.
  Q1262976: work("ponte-dell-ammiraglio", {
    arcate: 12, arcate_grandi: 7, aperture_strette: 5, lunghezza_m: 76, larghezza_m: 6, altezza_m: 10.5,
  }, (p, fine, m) => {
    const STONE = "#e6b574", LOW = "#b98850", TALL = 1.4, L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, END = 43, deep = oval(END, 17, 0.6), n = fine ? 20 : 8;
    // da sinistra: [larghezza, altezza in chiave] di ogni vano; il più alto sta sotto il colmo
    const list = [[2, 1.6], [1.2, 2.2], [3.8, 3.2], [1.4, 3.4], [6.2, 5.4], [1.4, 3.8], [9.6, 8.3], [1.7, 4], [9.4, 6.7], [1.7, 3.2], [9.2, 5], [4.6, 2.2]];
    const gap = (m.lunghezza_m - 6 - list.reduce((t, [w]) => t + w, 0)) / (list.length - 1);
    let x = -L + 2;
    const openings = list.map(([w, tall]) => {
      const slit = w < 1.8, half = w / 2, rise = slit ? half : Math.min(tall - 0.2, half * 1.4), a = x;
      x += w + gap;
      return archway(a, a + w, { base: 0.4, spring: Math.max(0.4, tall - rise), rise, pointed: !slit, seg: slit ? (fine ? 6 : 2) : fine ? 12 : 4 });
    });
    const peak = openings[6].reduce((q, t) => (t[1] > q[1] ? t : q))[0], top = v => along([[-L, 2.6], [peak, m.altezza_m - 0.9], [peak + 1, m.altezza_m - 0.9], [L, 3.2]], v);
    const aside = moved(0, 0, 0, -0.22);
    p.within(([x, y, z]) => aside([x, y * TALL, z]), () => {
      prism(p, [...steps(-END, END, n).map(v => [v, deep(v)]), ...steps(END, -END, n).map(v => [v, -deep(v)])], 0, 0.4, { color: "#8f8a6a", top: GRASS });
      for (const s of [-1, 1]) p.quad([-L, 0.45, 0], [L, 0.45, 0], [L, 0.45, s * (Z + 2.5)], [-L, 0.45, s * (Z + 2.5)], ["#2b3420", "#2b3420", GRASS, GRASS]);
      const outline = [[-L, 0.4], ...openings.flat(), [L, 0.4], [L, top(L)], [peak + 1, top(peak)], [peak, top(peak)], [-L, top(-L)]];
      slab(p, { outline, z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 4)), reveal: "#6b4d2c",
        cut: (a, b) => b[0] > a[0] && (a[1] > 0.4 || b[1] > 0.4) && Math.max(a[1], b[1]) < 8.5 && a[0] > -L && b[0] < L || (a[0] === b[0] && Math.abs(a[0]) === L) });
      for (const [a, b] of [[-L, peak], [peak, peak + 1], [peak + 1, L]]) {
        beam(p, { from: a, to: b, z: [-Z, Z], y0: v => top(v) - 0.1, y1: top, color: STONE, top: "#c0a67c", ends: false });
        for (const s of [-1, 1]) beam(p, { from: a, to: b, z: s > 0 ? [Z - 0.5, Z + 0.08] : [-Z - 0.08, -Z + 0.5], y0: v => top(v) - 0.1, y1: v => top(v) + 0.9, color: "#dfae6c", top: "#efcf98" });
      }
      for (const [k, pts] of openings.entries()) for (const s of [-1, 1]) {
        const arch = pts.slice(1, -1), wide = list[k][0] < 1.8 ? 0.5 : 0.95;
        if (fine) voussoirs(p, arch, s * (Z + 0.07), wide, ["#f6d59c", "#d0a062"]);
      }
      // i pilastri tondi alle testate
      for (const [a, z] of [[L + 1, Z], [-L - 0.6, Z], [L + 1, -Z], [-L - 0.6, -Z]]) drum(p, { x: a, z, n: fine ? 10 : 6, r0: 1.35, y0: 0.4, y1: a > 0 ? 7 : 5.5, color: "#dcab68", low: LOW });
      if (fine) for (const [a, z, r] of [[-20, 10, 1.9], [-6, 12, 2.3], [9, 12, 2], [22, 11.5, 2.4], [-30, -10, 2], [2, -12, 2.2], [27, -11, 2]]) {
        for (let k = 0; k < 9; k++) { const t = k * 2.4, c = Math.cos(t), q = Math.sin(t), up = 0.6 + 0.5 * jitter(k + a);
          p.tri([a - q * 0.3, 0.4, z + c * 0.3], [a + q * 0.3, 0.4, z - c * 0.3], [a + c * r, 0.4 + r * up, z + q * r], k % 2 ? "#7f9f8e" : "#5f8272"); }
      }
    });
  }, { turned: true }),

  // Ponte Vecchio: tre archi ribassati, le botteghe a sbalzo sui due lati, la piazzetta aperta al centro e il corridoio
  // vasariano sopra le botteghe a monte. A sud del modello sta il lato a valle.
  Q208633: work("ponte-vecchio", {
    lunghezza_m: 95, larghezza_m: 20, arcate: 3, luce_centrale_m: 30, luci_laterali_m: 27, freccia_m: 4.4,
  }, (p, fine, m) => {
    const STONE = "#c3aa80", half = m.lunghezza_m / 2, pier = (m.lunghezza_m - m.luce_centrale_m - 2 * m.luci_laterali_m) / 2;
    const Z = m.larghezza_m / 2, R = 54, SPRING = 5.2, mid = m.luce_centrale_m / 2, gap = 8.5, seg = fine ? 14 : 6;
    const top = x => SPRING + m.freccia_m + 1.5 - 0.9 * (x / half) ** 2, openings = [[-half, -mid - pier], [-mid, mid], [mid + pier, half]];
    // Il ponte è girato di TURN: attraversa di sbieco l'Arno, che sulla plancia corre da est a ovest, e dalla vista
    // predefinita mostra gli archi e le botteghe a valle.
    const TURN = TAU / 10;
    p.within(moved(0, 0, 0, -TURN), () => {
      // il fiume fra le due rive, dentro un tondo di raggio R: verso ovest a valle e verso est a monte si allunga fino al
      // bordo, dove continua il fiume della plancia; sotto il ponte è in ombra
      const cut = (x, z) => { const s = Math.sign(z), most = 26 - s * 6 * x / half; return [x, s * Math.min(most, Math.abs(z))]; };
      const bank = Math.acos(half / R);
      const slice = (a0, a1, n) => Array.from({ length: n + 1 }, (_, k) => {
        const a = a0 + (a1 - a0) * k / n;
        return cut(R * Math.cos(a), R * Math.sin(a));
      });
      const NEAR = "#335873", DARK = "#20333f", bend = fine ? 10 : 4;
      for (const s of [-1, 1]) {
        const shore = slice(s * bank, s * (Math.PI - bank), bend);
        for (let k = 0; k < bend; k++) {
          const [a, b] = [shore[k], shore[k + 1]], z = s * (Z + 3);
          p.quad([a[0], 0.3, a[1]], [b[0], 0.3, b[1]], [b[0], 0.3, z], [a[0], 0.3, z], [WATER, WATER, NEAR, NEAR]);
        }
        p.quad([-half, 0.3, s * (Z + 3)], [half, 0.3, s * (Z + 3)], [half, 0.3, 0], [-half, 0.3, 0], [NEAR, NEAR, DARK, DARK]);
        // le rive: muri d'argine e lungarno
        const quay = s > 0 ? slice(-bank, bank, fine ? 6 : 3) : slice(Math.PI - bank, Math.PI + bank, fine ? 6 : 3);
        prism(p, quay, 0, 9, { color: "#b59c74", low: "#7f6e54", top: "#c9b894" });
        if (fine) for (const q of [-1, 1]) {
          const x = s * half, z = [q * Z, cut(x, q * R * Math.sin(bank))[1]];
          box(p, [Math.min(x, x + s * 0.6), Math.max(x, x + s * 0.6)], [9, 10.1], [Math.min(...z), Math.max(...z)], "#cdb78f");
        }
      }
      arches(p, { from: -R + 1.2, to: R - 1.2, z: [-Z, Z], base: 0, openings, spring: SPRING, rise: m.freccia_m, top, seg,
        color: STONE, low: "#8d7a5c", ring: fine ? "#dccaa2" : null, collar: 0.9 });
      // rostri delle pile
      for (const s of [-1, 1]) for (const q of [-1, 1]) {
        const [a, b] = [s * mid, s * (mid + pier)];
        prism(p, [[a, q * Z], [(a + b) / 2, q * (Z + 4.2)], [b, q * Z]], 0, top(a) - 1.2, { color: STONE, low: "#83714f", top: "#cdb68c" });
      }
      // la strada fra le botteghe
      const road = fine ? 8 : 2;
      for (let k = 0; k < road; k++) {
        const [a, b] = [k, k + 1].map(v => -R + 1.2 + v / road * 2 * (R - 1.2));
        p.quad([a, top(a), -Z], [b, top(b), -Z], [b, top(b), Z], [a, top(a), Z], "#a39480");
      }
      // Botteghe: s = 1 a valle, −1 a monte; ognuna [larghezza, sbalzo, altezza della gronda, colore]
      const PAINT = ["#e9bd62", "#db8d66", "#efd9a3", "#dba648", "#cf7a58", "#f0dfb4", "#e2b878", "#e6c25f", "#d99a72", "#ead2a0"];
      const GREEN = "#4f6f4c", STREET = 4;
      function shop(s, a, b, out, tall, color, k) {
        const y = top((a + b) / 2) - 0.5, z = s * (Z + out * 0.8), eave = y + tall, high = eave + 2;
        const [z0, z1] = [Math.min(z, s * STREET), Math.max(z, s * STREET)], tile = shade(TILE, 0.88 + jitter(k * 3) * 0.3);
        prism(p, [[a, z1], [b, z1], [b, z0], [a, z0]], y, eave, { color, low: shade(color, 0.86), top: null });
        const lip = z + s * 0.5;
        p.quad([a, eave, s * STREET], [b, eave, s * STREET], [b, high, s * STREET], [a, high, s * STREET], color);
        p.quad([a, eave - 0.1, lip], [b, eave - 0.1, lip], [b, high, s * STREET], [a, high, s * STREET], [shade(tile, 0.8), shade(tile, 0.8), tile, tile]);
        for (const x of [a, b]) p.tri([x, eave, z], [x, eave, s * STREET], [x, high, s * STREET], shade(color, 0.85));
        if (!fine) return;
        // finestre con le persiane, ombra dello sporto sul ponte e saettoni di legno che lo reggono
        const front = line([a, z], [b, z]), off = s * 0.08, count = Math.max(1, Math.round((b - a) / 2.6));
        for (let row = 0; row < (tall > 7.4 ? 2 : 1) + 1; row++) for (let i = 0; i < count; i++) {
          const u = (i + 0.5) / count * (b - a), w = 0.55, y0 = y + 1.1 + row * 2.9, y1 = y0 + 1.5;
          if (y1 > eave - 0.3) continue;
          pane(p, front, u, w, y0, y1, jitter(k * 5 + i + row * 9) < 0.45 ? GREEN : WINDOW, off);
          if (jitter(k + i * 3 + row) < 0.6) for (const e of [-1, 1]) pane(p, front, u + e * (w + 0.22), 0.22, y0, y1, GREEN, off);
        }
        const under = s * (Z + 0.1);
        p.quad([a, y - 2.2, under], [b, y - 2.2, under], [b, y, under], [a, y, under], [STONE, STONE, "#4d4030", "#4d4030"]);
        for (let i = 0; i < count; i++) {
          const x = a + (i + 0.5) / count * (b - a);
          p.quad([x - 0.2, y - 2.1, under], [x + 0.2, y - 2.1, under], [x + 0.2, y, z - s * 0.3], [x - 0.2, y, z - s * 0.3], "#5b3d28");
        }
      }
      const row = (s, a, b, list, seed) => {
        const total = list.reduce((t, v) => t + v[0], 0);
        let x = a;
        list.forEach(([w, out, tall], k) => { const next = x + w / total * (b - a); shop(s, x, next, out, tall, PAINT[(seed + k) % PAINT.length], seed * 10 + k); x = next; });
      };
      const END = R - 3.6;
      if (fine) {
        row(1, -END, -gap, [[6, 1.6, 11.2], [5, 2.6, 8.4], [4.4, 3.2, 6.6], [5, 2.4, 7.2], [4.4, 3.4, 5.8], [5.4, 2.8, 6.8], [5, 3.6, 6.2], [4.6, 2.2, 7.6]], 0);
        row(1, gap, END, [[4.6, 2.4, 7.4], [5.2, 3.6, 6.2], [4.4, 2.8, 8.8], [5, 3.4, 6.6], [4.2, 2.4, 5.8], [5.4, 3.2, 7], [5, 2.6, 8], [6, 1.8, 10.4]], 4);
        row(-1, -END, -gap, [[5, 2.2, 5.6], [5.4, 3.2, 5], [4.6, 2.4, 5.8], [5, 3.4, 5.2], [4.8, 2.8, 5.8], [5.2, 3.6, 5], [4.6, 2.4, 5.6]], 7);
        row(-1, gap, END, [[4.8, 3.4, 5.4], [5.2, 2.6, 5.8], [4.6, 3.4, 5], [5.2, 2.4, 5.8], [5, 3.2, 5.2], [4.6, 2.6, 5.6], [5, 2.2, 5.2]], 2);
      } else {
        row(1, -END, -gap, [[6, 1.6, 11.2], [10, 2.9, 7.6], [10, 2.9, 6.4], [9.6, 2.9, 6.9]], 0);
        row(1, gap, END, [[9.8, 3, 6.8], [9.4, 3, 7.7], [9.6, 2.8, 6.4], [6, 1.8, 10.4]], 4);
        row(-1, -END, -gap, [[17, 2.8, 5.4], [17, 2.8, 5.4]], 7);
        row(-1, gap, END, [[17, 2.8, 5.4], [17, 2.8, 5.4]], 2);
      }
      // corridoio vasariano: diritto sopra le botteghe a monte, su tre arcate nel tratto aperto
      const [c0, c1] = [-Z - 0.4, -Z + 3.8], y0 = top(0) + 4.9, y1 = y0 + 4.9, CREAM = "#f1e2bd";
      box(p, [-R + 1.6, R - 1.6], [y0, y1], [c0, c1], CREAM, { low: shade(CREAM, 0.88), top: null });
      roof(p, [-R + 1, R - 1], [c0 - 0.6, c1 + 0.6], [y1, y1 + 1.5], { axis: "x", color: shade(TILE, 1.02), wall: CREAM });
      if (fine) {
        for (let k = 0; k < 20; k++) for (const [z, s] of [[c0, -1], [c1, 1]]) {
          const x = -R + 5 + k * (2 * R - 10) / 19;
          pane(p, line([-R, z], [R, z]), x + R, 0.55, y0 + 2, y0 + 3.6, WINDOW, s * 0.08);
        }
      }
      const third = 2 * gap / 3, bays = [0, 1, 2].map(k => [-gap + k * third + 0.6, -gap + (k + 1) * third - 0.6]);
      arches(p, { from: -gap, to: gap, z: [c0, c1], base: top(0), openings: bays, spring: top(0) + 2.3, rise: (third - 1.2) / 2, top: y0, seg: fine ? 8 : 3, color: CREAM });
      if (fine) {
        // parapetti della piazzetta e il busto di Cellini
        for (const [a, b] of [[Z - 0.5, Z], [-Z, -Z + 0.5]]) box(p, [-gap, gap], [top(0), top(0) + 1.1], [a, b], "#d9c59b");
        box(p, [-0.9, 0.9], [top(0), top(0) + 2.4], [Z - 3.4, Z - 1.6], "#f2ecdf");
        drum(p, { z: Z - 2.5, n: 6, r0: 0.6, r1: 0.35, y0: top(0) + 2.4, y1: top(0) + 4, color: "#5d6f5f" });
      }
      // torre dei Mannelli, sulla riva in capo al ponte a monte
      const [t0, t1] = [half + 0.7, half + 5.5], tz = [-Z - 8.6, -Z - 3.2];
      box(p, [t0, t1], [0, 26], tz, "#b89f78", { low: "#8a7658" });
      roof(p, [t0 - 0.6, t1 + 0.6], [tz[0] - 0.6, tz[1] + 0.6], [26, 27.8], { axis: "x", hip: 3, color: TILE });
      if (fine) for (const y of [15, 20.5]) for (const u of [1.5, t1 - t0 - 1.5]) pane(p, line([t0, tz[1]], [t1, tz[1]]), u, 0.5, y, y + 1.9, WINDOW);
    });
  }, { turned: true }),

  // Ponte di Castelvecchio: tre arcate ribassate che calano dal castello alla riva di fronte, ghiere di pietra bianca e muri di mattoni coi
  // merli a coda di rondine, le due pile alzate a torrione e il mastio alla testa verso la città. A sud del modello sta il lato a valle.
  Q1809027: work("ponte-di-castelvecchio", {
    arcate: 3, luce_maggiore_m: 48.7, luce_media_m: 29.15, luce_minore_m: 24.11, pila_maggiore_larga_m: 12.1, pila_maggiore_lunga_m: 19.4,
    pila_minore_larga_m: 6.3, pila_minore_lunga_m: 17.3, larghezza_m: 6,
  }, (p, fine, m) => {
    const BRICK = "#c67d5c", LOW = "#a05e45", STONE = "#e8ddc6", T = 0.8, Z = m.larghezza_m / 2 + T, END = 72;
    const total = m.luce_maggiore_m + m.pila_maggiore_larga_m + m.luce_media_m + m.pila_minore_larga_m + m.luce_minore_m, X0 = -total / 2 + 4;
    const xs = [m.luce_maggiore_m, m.pila_maggiore_larga_m, m.luce_media_m, m.pila_minore_larga_m, m.luce_minore_m].reduce((l, v) => [...l, l.at(-1) + v], [X0]);
    const crest = x => along([[X0, 16.6], [X0 + 26, 18], [xs[2], 17.4], [xs[4], 15.4], [xs[5], 13.6]], x), road = x => crest(x) - 1.5;
    p.within(moved(0, 0, 0, -0.24), () => {
      p.land(() => river(p, { water: [xs[0], xs[5]], end: END, deep: oval(END, 30, 0.6), shadow: Z, high: [8, 7], n: fine ? 12 : 3, quay: "#a9785c", ground: "#9aa06a" }));
      const spans = [[xs[0], xs[1], 2.4, 12.2], [xs[2], xs[3], 2.2, 8.6], [xs[4], xs[5], 2.2, 6.6]];
      const openings = spans.map(([a, b, spring, rise]) => archway(a, b, { base: 0, spring, rise, seg: fine ? 16 : 5 }));
      slab(p, { outline: profile({ from: xs[0] - 9, to: xs[5] + 7, top: road, openings, n: fine ? 10 : 5 }), z: [-Z, Z], color: y => mix(LOW, BRICK, Math.min(1, y / 12)), reveal: "#9d8f78",
        cut: (a, b) => b[0] >= a[0] && a[0] >= xs[0] && b[0] <= xs[5] && (a[1] > 0 || b[1] > 0) });
      beam(p, { from: xs[0] - 9, to: xs[5] + 7, n: fine ? 10 : 5, z: [-Z, Z], y0: x => road(x) - 0.1, y1: road, color: BRICK, top: "#b5a48c" });
      const f = { [-1]: line([xs[5] + 7, -Z], [xs[0] - 9, -Z]), 1: line([xs[0] - 9, Z], [xs[5] + 7, Z]) };
      for (const s of [-1, 1]) {
        for (const pts of openings) voussoirs(p, pts.slice(1, -1), s * (Z + 0.08), 1.6, fine ? ["#f4ebd8", "#dccfb4"] : [STONE]);
        beam(p, { from: xs[0] - 9, to: xs[5] + 7, n: fine ? 10 : 5, z: s > 0 ? [Z - T, Z] : [-Z, -Z + T], y0: road, y1: crest, color: BRICK });
        // merli fra una torre e l'altra
        for (const [a, b] of [[xs[0] + 1, xs[1]], [xs[2], xs[3]], [xs[4], xs[5]]]) {
          const u = x => (s > 0 ? x - xs[0] + 9 : xs[5] + 7 - x), [u0, u1] = [u(a), u(b)].sort((q, t) => q - t);
          swallowtails(p, f[s], { u0, u1, n: Math.round((b - a) / (fine ? 2.7 : 9)), y: v => crest(s > 0 ? v + xs[0] - 9 : xs[5] + 7 - v) - 0.1, h: 2.3, deep: T, color: "#d68c69", plain: !fine });
        }
      }
      // pile: la fronte piatta a valle, il rostro a monte; pietra in basso, mattoni fin sopra il camminamento, coi merli
      const piers = [[xs[1], m.pila_maggiore_larga_m, m.pila_maggiore_lunga_m], [xs[3], m.pila_minore_larga_m, m.pila_minore_lunga_m]];
      for (const [a, w, long] of piers) {
        const front = Z + 3, tip = front - long, side = tip + w * 0.42, c = a + w / 2, up = crest(c) + 0.8;
        const plan = d => [[a - d, front + d], [a + w + d, front + d], [a + w + d, side], [c, tip - d], [a - d, side]];
        prism(p, plan(0).map(([x, z]) => [x, z]), 0, 4.6, { color: STONE, low: "#a59a84", top: STONE });
        // i due mezzi torrioni ai lati del camminamento
        const [u, v] = [a + 0.35, a + w - 0.35];
        keep(p, [[u, front - 0.35], [v, front - 0.35], [v, Z - T], [u, Z - T]], { y0: 4.6, y1: up, h: 2.4, color: BRICK, low: LOW, plain: !fine, gap: fine ? 2.6 : 5 });
        keep(p, [[u, -Z + T], [v, -Z + T], [v, side], [c, tip + 0.4], [u, side]], { y0: 4.6, y1: up, h: 2.4, color: BRICK, low: LOW, plain: !fine, gap: fine ? 2.6 : 5 });
        if (fine) for (const x of [c - w * 0.22, c + w * 0.22]) pane(p, line([a, front - 0.35], [a + w, front - 0.35]), x - a, 0.25, up - 4, up - 2.4, WINDOW);
      }
      // il mastio alla testa verso la città e il torrione mozzato sull'altra riva
      const tower = (x0, x1, z0, z1, y1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
      const tall = 43, [t0, t1] = [xs[0] - 11.5, xs[0] - 0.5];
      keep(p, tower(t0, t1, -6.5, 5.5), { y0: 7.9, y1: tall, h: 2.6, color: BRICK, low: LOW, plain: !fine, gap: fine ? 2.6 : 4 });
      for (const g of [line([t0, 5.5], [t1, 5.5]), line([t1, 5.5], [t1, -6.5]), line([t1, -6.5], [t0, -6.5])]) {
        if (fine) { band(p, g, { y0: tall - 2.6, y1: tall - 2, out: 0.35, color: STONE }); for (const y of [22, 29, 36]) pane(p, g, g.span / 2, 0.55, y, y + 2, WINDOW); }
      }
      keep(p, tower(xs[5] + 0.5, xs[5] + 7.5, -5, 5), { y0: 6.9, y1: 16.5, h: 2.1, color: BRICK, low: LOW, plain: !fine, gap: fine ? 2.6 : 4 });
      const gate = line([xs[5] + 7.5, 5], [xs[5] + 7.5, -5]);
      pane(p, gate, 5, 1.7, 7, 11.5, WINDOW);
    });
  }, { turned: true }),

  // Ponte di Rialto: un arco ribassato solo, tre rampe di gradini e, fra l'una e l'altra, due file di botteghe ad arcate che salgono verso
  // il portico al centro col suo timpano; tutto di pietra d'Istria, sull'acqua del Canal Grande.
  Q52505: work("ponte-di-rialto", {
    luce_m: 28, altezza_arco_m: 7.5, lunghezza_m: 48, larghezza_m: 22, botteghe: 24, botteghe_per_fila: 12, rampe: 3,
  }, (p, fine, m) => {
    const STONE = "#efe9dc", LOW = "#b3ab9a", LEAD = "#b9b5a8", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2, W = m.luce_m / 2, END = 30, QUAY = 1.7;
    const flat = 3.6, floor = x => along([[flat, 8.6], [L, 2.2]], Math.abs(x)), ROW = [Z - 7.2, Z - 3];   // z delle botteghe: facciata interna ed esterna
    p.within(moved(0, 0, 0, -0.3), () => {
      river(p, { water: [-W - 2, W + 2], end: END, deep: oval(END, 21, 0.72), shadow: Z, high: QUAY, n: fine ? 10 : 4, quay: "#c9bda6", ground: "#c8bca4" });
      const pts = archway(-W, W, { base: 0, spring: 0.9, rise: m.altezza_arco_m - 0.9, seg: fine ? 20 : 8 });
      slab(p, { outline: [[-L, 0], ...pts, [L, 0], [L, floor(L)], [flat, floor(0)], [-flat, floor(0)], [-L, floor(L)]], z: [-Z, Z],
        color: y => mix(LOW, STONE, Math.min(1, y / 5)), reveal: "#8b8372", cut: (a, b) => (b[0] >= a[0] && Math.abs(a[0]) <= W && Math.abs(b[0]) <= W) || (a[0] === b[0] && Math.abs(a[0]) === L) });
      const legs = [[-L, -flat], [-flat, flat], [flat, L]];
      for (const s of [-1, 1]) {
        const side = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
        if (fine) voussoirs(p, pts.slice(1, -1), s * (Z + 0.08), 1.1, ["#f8f3e8", "#dfd7c5"]);
        for (const [a, b] of legs) {
          beam(p, { from: a, to: b, z: side(Z - 0.1, Z + 0.5), y0: x => floor(x) - 0.35, y1: x => floor(x) + 0.05, color: "#f7f2e6" });
          // balaustrata: corrimano pieno da lontano, colonnine da vicino
          if (!fine) { beam(p, { from: a, to: b, z: side(Z - 0.05, Z + 0.3), y0: floor, y1: x => floor(x) + 1.2, color: STONE }); continue; }
          beam(p, { from: a, to: b, z: side(Z - 0.05, Z + 0.35), y0: x => floor(x) + 0.9, y1: x => floor(x) + 1.2, color: "#f7f2e6" });
          const count = Math.round((b - a) / 0.8);
          for (let k = 0; k < count; k++) {
            const x = a + (k + 0.5) / count * (b - a), big = k % 6 === 0 ? 0.3 : 0.13;
            p.quad([x - big, floor(x), s * (Z + 0.2)], [x + big, floor(x), s * (Z + 0.2)], [x + big, floor(x) + 1, s * (Z + 0.2)], [x - big, floor(x) + 1, s * (Z + 0.2)], STONE);
          }
        }
      }
      // tre rampe di gradini, una fra le botteghe e due lungo i parapetti
      for (const [z0, z1] of [[-Z, -ROW[1]], [-ROW[0], ROW[0]], [ROW[1], Z]]) {
        p.quad([-flat, floor(0), z0], [flat, floor(0), z0], [flat, floor(0), z1], [-flat, floor(0), z1], "#d5ccb9");
        for (const s of [-1, 1]) {
          const n = fine ? 16 : 1, x = k => s * (L + (flat - L) * k / n), y = k => floor(x(k));
          for (let k = 0; k < n; k++) {
            const lift = n > 1 ? 0.02 : 0;
            if (n === 1) { p.quad([x(0), y(0) + lift, z0], [x(1), y(1), z0], [x(1), y(1), z1], [x(0), y(0) + lift, z1], "#cfc6b2"); continue; }
            p.quad([x(k), y(k), z0], [x(k), y(k), z1], [x(k), y(k + 1), z1], [x(k), y(k + 1), z0], "#a39a87");
            p.quad([x(k), y(k + 1), z0], [x(k + 1), y(k + 1), z0], [x(k + 1), y(k + 1), z1], [x(k), y(k + 1), z1], "#d9d1be");
          }
        }
      }
      // le due file di botteghe: sei arcate per parte, che salgono di gradino in gradino sotto un tetto inclinato
      const each = m.botteghe_per_fila / 2, wide = 2.9, start = flat + 0.5, TALL = 4.7;
      for (const s of [-1, 1]) {
        const [zi, zo] = [s * ROW[0], s * ROW[1]];
        for (const q of [-1, 1]) {
          const a = start, b = start + each * wide, eave = x => floor(x) + TALL + 0.9;
          for (const [z, out] of [[zo, s], [zi, -s]]) {
            const f = out > 0 ? line([Math.min(q * a, q * b), z], [Math.max(q * a, q * b), z]) : line([Math.max(q * a, q * b), z], [Math.min(q * a, q * b), z]);
            const X = u => f(u, 0, 0)[0];
            p.quad(f(0, floor(X(0)) - 0.4), f(f.span, floor(X(f.span)) - 0.4), f(f.span, eave(X(f.span))), f(0, eave(X(0))), STONE);
            for (let k = 0; k < each; k++) {
              const u = (k + 0.5) * wide, y = floor(X(u)), half = 0.95;
              pane(p, f, u, half, y + 0.35, y + 2.7, "#4b3f36", 0.06);
              const cap = arc(u - half, u + half, y + 2.7, half, fine ? 6 : 2);
              for (let i = 1; i + 1 < cap.length; i++) p.tri(f(cap[0][0], cap[0][1], 0.06), f(cap[i][0], cap[i][1], 0.06), f(cap[i + 1][0], cap[i + 1][1], 0.06), "#4b3f36");
              if (fine) {
                pane(p, f, u, 0.45, y + 0.35, y + 2.1, jitter(k * 3 + s + q) < 0.5 ? "#8c5a3c" : "#6d6a5c", 0.1);
                pane(p, f, k * wide + 0.14, 0.24, y + 0.2, y + 4.3, "#fbf7ec", 0.12);
              }
            }
          }
          const [zo2, zi2, zm] = [zo + s * 0.45, zi - s * 0.45, (zo + zi) / 2];
          for (const z of [zo2, zi2]) p.quad([q * a, eave(a), z], [q * b, eave(b), z], [q * b, eave(b) + 1, zm], [q * a, eave(a) + 1, zm], [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD, LEAD]);
          p.quad([q * b, floor(b) - 0.4, zo], [q * b, floor(b) - 0.4, zi], [q * b, eave(b), zi], [q * b, eave(b), zo], shade(STONE, 0.93));
          p.tri([q * b, eave(b), zo], [q * b, eave(b), zi], [q * b, eave(b) + 1, zm], shade(STONE, 0.93));
        }
      }
      // il portico al centro: quattro arconi, due per fila, col timpano sulle due facce lunghe
      const y0 = floor(0), spring = y0 + 3.4, half = 2.4, up = spring + half + 1.3, out = flat + 0.5;
      for (const s of [-1, 1]) {
        const [z0, z1] = s > 0 ? ROW : [-ROW[1], -ROW[0]];
        slab(p, { outline: [[-out, y0], ...archway(-half, half, { base: y0, spring, rise: half, seg: fine ? 12 : 4 }), [out, y0], [out, up], [-out, up]], z: [z0, z1],
          color: STONE, reveal: "#a59c8a", cut: (a, b) => b[0] >= a[0] && Math.abs(a[0]) <= half && Math.abs(b[0]) <= half });
        beam(p, { from: -out - 0.4, to: out + 0.4, z: [z0 - 0.4, z1 + 0.4], y0: up, y1: up + 0.5, color: "#f8f4ea" });
        roof(p, [-out - 0.4, out + 0.4], [z0 - 0.4, z1 + 0.4], [up + 0.5, up + 2.3], { axis: "z", color: LEAD, wall: "#f4efe3" });
        for (const x of [-out, out]) p.quad([x, y0, z0], [x, y0, z1], [x, up, z1], [x, up, z0], shade(STONE, 0.92));
        if (fine) for (const [z, o] of [[z0, -0.12], [z1, 0.12]]) for (const x of [-out + 0.55, out - 0.55]) p.quad([x - 0.4, y0, z + o],
          [x + 0.4, y0, z + o], [x + 0.4, up, z + o], [x - 0.4, up, z + o], "#fdfaf0");
      }
      // gondole e pali d'ormeggio
      if (fine) {
        for (const [x, z, a] of [[-5, 15.5, 1.2], [4.5, 17, 1.75], [6, -15, 1.4]]) p.within(moved(x, 0.3, z, a), () => {
          const hull = [[-5, 0], [-2.6, 0.62], [2.6, 0.62], [5, 0], [2.6, -0.62], [-2.6, -0.62]], y = [1.5, 0.55, 0.5, 1.2, 0.5, 0.55];
          hull.forEach(([u, v], k) => { const j = (k + 1) % 6, [c, d] = hull[j]; p.quad([u * 0.8, 0, v * 0.6], [c * 0.8, 0, d * 0.6], [c, y[j], d], [u, y[k], v], "#1f1d1c"); });
          p.quad([-2.6, 0.5, 0.6], [2.6, 0.45, 0.6], [2.6, 0.45, -0.6], [-2.6, 0.5, -0.6], "#6d2f2a");
        });
        for (const [x, z] of [[-14.6, 14.5], [-14.8, 16.8], [14.6, 15.5], [14.8, 13.2], [-14.6, -14], [14.7, -16]]) drum(p,
          { x, z, n: 5, r0: 0.22, y0: 0.3, y1: 4.2, color: "#e8e1d0", low: "#38618c" });
      }
    });
  }, { turned: true }),

  // Viadotto Polcevera com'era prima del 2018: la pila 9, la più vicina al torrente, fino a metà delle travi tampone che la uniscono alle
  // vicine. Due antenne ad A ai lati della strada, il cavalletto che si apre a V sotto l'impalcato e quattro grossi stralli di cemento.
  Q3907993: work("viadotto-polcevera", {
    pile_strallate_disegnate: 1, stralli_per_pila: 4, altezza_antenne_m: 90.2, altezza_strada_m: 45, larghezza_m: 18, luce_m: 207.9,
    appoggi_cavalletto_m: 41, travi_tampone_m: 36, spessore_stralli_m: 1.2,
  }, (p, fine, m) => {
    const CONCRETE = "#efeade", DIM = "#b9b3a4", LIGHT = "#fbf7ec", ROAD = "#6f6d69", D = m.altezza_strada_m, H = m.altezza_antenne_m, Z = m.larghezza_m / 2;
    const END = 108, deep = oval(END, 38, 0.62), n = fine ? 20 : 8, reach = m.luce_m / 2, half = reach - m.travi_tampone_m / 2;   // half = metà dell'impalcato strallato
    p.within(moved(0, 0, 0, -0.18), () => {
      p.land(() => {
        // il fondovalle: prato, il torrente a ovest, i binari a est, due file di case
        prism(p, [...steps(-END, END, n).map(v => [v, deep(v)]), ...steps(END, -END, n).map(v => [v, -deep(v)])], 0, 1, { color: "#6f6a50", top: GRASS });
        const strip = (a, b, y, color) => p.quad([a, y, deep(a)], [b, y, deep(b)], [b, y, -deep(b)], [a, y, -deep(a)], color);
        strip(-78, -42, 1.3, "#b5ab8f"); strip(-75, -45, 1.6, WATER);
        strip(34, 62, 1.4, "#8d8375");
        for (const x of fine ? [38, 40.6, 46, 48.6, 54, 56.6] : [40, 48, 56]) strip(x - 0.4, x + 0.4, 1.8, "#544d48");
        const block = (x, z, w, d, h, c) => {
          box(p, [x - w / 2, x + w / 2], [1, h], [z - d / 2, z + d / 2], c, { top: null });
          roof(p, [x - w / 2 - 0.6, x + w / 2 + 0.6], [z - d / 2 - 0.6, z + d / 2 + 0.6], [h, h + 3], { axis: w > d ? "x" : "z", hip: 3, color: "#b06c52" });
          if (!fine) return;
          const f = line([x - w / 2, z + d / 2], [x + w / 2, z + d / 2]), cols = Math.round(w / 4.5), rows = Math.floor((h - 2) / 4);
          for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) pane(p, f, (i + 0.5) / cols * w, 0.9, 3 + j * 4, 5.4 + j * 4, WINDOW, 0.15);
        };
        for (const [x, z, w, d, h, c] of [[80, 20, 22, 10, 14, "#ecca84"], [80, -22, 24, 11, 17, "#e2a580"], [-91, 18, 14, 10, 11, "#ead9b0"]]) block(x, z, w, d, h, c);
      });
      // la strada: l'impalcato a cassone, più alto sugli appoggi, e mezza trave tampone per parte
      const rest = m.appoggi_cavalletto_m / 2, under = x => D - along([[rest, 5], [half, 2.6]], Math.abs(x));
      const deck = (a, b, low, k) => {
        beam(p, { from: a, to: b, n: k, z: [-Z + 2, Z - 2], y0: low, y1: D - 0.9, color: CONCRETE, low: DIM, top: null });
        beam(p, { from: a, to: b, z: [-Z, Z], y0: D - 1.2, y1: D, color: LIGHT, low: CONCRETE, top: ROAD });
      };
      deck(-half, half, under, fine ? 10 : 6);
      for (const [a, b] of [[-reach, -half], [half, reach]]) deck(a, b, D - 2.4, 1);
      for (const s of fine ? [-1, 0, 1] : [-1, 1]) beam(p, { from: -reach, to: reach, z: [s * (Z - 0.4) - 0.4, s * (Z - 0.4) + 0.4], y0: D, y1: D + 1.3, color: "#dedace", low: "#aba69a" });
      // cavalletto: quattro telai affiancati a forma di H, coi piedi corti, il traverso e le gambe che si aprono a V fino agli appoggi
      box(p, [-14, 14], [1, 3], [-Z - 1, Z + 1], DIM);
      const KNEE = 13, frames = fine ? [-6.6, -2.2, 2.2, 6.6] : [-6.6, 6.6], thick = 1;
      for (const z of frames) for (const q of [-1, 1]) {
        strut(p, [q * 10.5, 2, z, 1.9, thick], [q * 8, KNEE, z, 2.3, thick], CONCRETE, { low: DIM, top: null });
        strut(p, [q * 8, KNEE - 1, z, 2.6, thick], [q * rest, D - 4.8, z, 2.1, thick], LIGHT, { low: CONCRETE, top: null });
      }
      box(p, [-9.5, 9.5], [KNEE - 2.2, KNEE + 1.2], [-7.8, 7.8], CONCRETE, { low: DIM });
      if (fine) for (const q of [-1, 1]) {
        beam(p, { from: q * rest - 2.1, to: q * rest + 2.1, z: [-7.6, 7.6], y0: D - 7, y1: D - 4.8, color: CONCRETE, low: DIM });
        // i setti fra un telaio e l'altro, a metà delle gambe
        const x = q * lerp(8, rest, 0.45), y = lerp(KNEE, D - 4.8, 0.45);
        box(p, [x - 1.4, x + 1.4], [y - 1.2, y + 1.2], [-7.4, 7.4], DIM);
      }
      // antenne: due A ai lati della strada, unite in cima dal traverso
      for (const s of [-1, 1]) {
        for (const q of [-1, 1]) strut(p, [q * 12.5, 1, s * 12.6, 2.9, 2], [q * 1.6, H, s * 10.8, 1.8, 1.8], LIGHT, { low: "#d3cdbe", top: LIGHT });
        // stralli tre volte più grossi del vero, perché si vedano da lontano: wide = mezza sezione orizzontale secondo la pendenza
        const STAY = 3 * m.spessore_stralli_m, end = [75, D + 0.4], foot = [1.5, H - 2.5], wide = STAY / 2 * Math.hypot(end[0] - foot[0], foot[1] - end[1]) / (foot[1] - end[1]);
        for (const q of [-1, 1]) strut(p, [q * end[0], end[1], s * (Z - 0.6), wide, 1.3], [q * foot[0], foot[1], s * 10.8, wide, 1.3], "#f4efe3", { low: "#f4efe3", top: null });
      }
      box(p, [-2.4, 2.4], [H - 6.5, H - 1], [-9.2, 9.2], LIGHT, { low: CONCRETE });
    });
  }, { turned: true }),

  // Viadotto Italia: la trave a cassone d'acciaio, più alta sulle due pile centrali, sopra la forra del Lao; le pile di cemento sono lame
  // dritte che si assottigliano salendo.
  Q15228912: work("viadotto-italia", {
    altezza_m: 260, luce_centrale_m: 175, luci_laterali_m: 125, altezza_pila_maggiore_m: 155.3, larghezza_m: 21.6, larghezza_cassone_m: 12, altezza_cassone_m: 8.5,
    pile_disegnate: 4,
  }, (p, fine, m) => {
    const CONCRETE = "#d9d4c6", DIM = "#8f8a7c", STEEL = "#b5654c", H = m.altezza_m, A = m.luce_centrale_m / 2, B = A + m.luci_laterali_m, END = 278, OUT = 236;
    const ground = [[-END, 0], [-262, 70], [-244, 126], [-B, 154], [-150, 146], [-A, 136], [-58, 128], [-40, 118], [-27, 70], [-14, 12], [-8, 0], [10, 0],
      [17, 14], [30, 62], [46, 90], [A, H - m.altezza_cassone_m - m.altezza_pila_maggiore_m + 4],
      [140, 128], [B, 158], [240, 134], [262, 72], [END, 0]];
    const deep = oval(END, 150, 0.45), GREY = "#b3aa97", xs = ground.map(q => q[0]), many = xs.flatMap((x, k) => (k + 1 < xs.length && xs[k + 1] - x > 26 && fine ? [x, (x + xs[k + 1]) / 2] : [x]));
    const few = [-END, -250, -B, -A, -40, -14, -8, 10, 17, 46, A, B, 250, END];
    const swing = (x, v) => (Math.abs(x) < 47 ? 9 * Math.sin(v * 3.2) * (1 - Math.abs(x) / 47) : 0);             // la forra serpeggia
    p.within(moved(0, 0, 0, -0.16), () => {
      relief(p, { xs: fine ? many : few, nz: fine ? 22 : 10, deep, fall: 0.62,
        y: (x, v) => along(ground, x) * (1 + (Math.abs(x) > 50 && Math.abs(x) < 260 ? 0.05 * Math.sin(x / 17 + v * 5) * Math.abs(v) : 0)),
        color: (x, y, z) => {
          const steep = Math.abs(along(ground, x + 5) - along(ground, x - 5)) / 10;
          if (y < 1.5 && Math.abs(x) < 12) return WATER;
          return steep > 1.2 && Math.abs(x) < 50 ? shade(GREY, (0.6 + 0.42 * Math.min(1, y / 110)) * (0.82 + 0.3 * (0.5 + 0.5 * Math.sin(y / 5 + z / 19 + Math.sin(z / 9))))) : woodland(x, y, z);
        } });
      p.quad([-8, 1, deep(0)], [10, 1, deep(0)], [10, 1, -deep(0)], [-8, 1, -deep(0)], WATER);
      if (fine) for (let k = 0; k < 90; k++) {
        const x = (jitter(k * 3 + 1) - 0.5) * 2 * 238, v = (jitter(k * 7 + 2) - 0.5) * 1.5, z = v * deep(x), y = along(ground, x) * smooth((1 - Math.abs(v)) / 0.62);
        if (Math.abs(x) < 52 || Math.abs(z) < 24 || y < 12) continue;
        tree(p, [x, y - 3, z], 13 + 7 * jitter(k), 5.5, shade("#557347", 0.85 + jitter(k * 11) * 0.35));
      }
      // la trave: cassone alto 8,5 m sulle pile centrali, che cala verso le altre, e la soletta larga
      const box0 = x => { const u = Math.abs(x); return H - 1.2 - (u < A ? along([[0, 5], [A, m.altezza_cassone_m - 1.2]], u) : along([[A, m.altezza_cassone_m - 1.2], [B, 4], [OUT, 3]], u)); };
      const W = m.larghezza_m / 2, C = m.larghezza_cassone_m / 2;
      const cuts = [-OUT, -B, -A, 0, A, B, OUT];
      for (let k = 0; k + 1 < cuts.length; k++) beam(p,
        { from: cuts[k], to: cuts[k + 1], n: fine ? 3 : 1, z: [-C, C], y0: box0, y1: H - 1.2, color: STEEL, low: shade(STEEL, 0.7), top: null,
        ends: k === 0 || k === 5 });
      beam(p, { from: -OUT, to: OUT, z: [-W, W], y0: H - 1.4, y1: H, color: "#c98a70", top: "#74716c" });
      if (fine) for (let x = -OUT + 6; x < OUT; x += 12) for (const s of [-1, 1]) p.tri([x, H - 1.4, s * (W - 0.4)], [x, H - 1.4, s * C], [x, H - 5, s * C], shade(STEEL, 0.8));
      for (const s of [-1, 0, 1]) beam(p, { from: -OUT, to: OUT, z: [s * (W - 0.5) - 0.4, s * (W - 0.5) + 0.4], y0: H, y1: H + 1.4, color: "#dcd9d0", low: "#a9a69c" });
      // le pile
      for (const x of [-B, -A, A, B]) {
        const y0 = along(ground, x), y1 = box0(x) - 1.8, tall = y1 - y0, k = 1 + tall / 170;
        strut(p, [x, y0 - 4, 0, 3.1 * k, 7.5 * k], [x, y1, 0, 3.1, 7.5], CONCRETE, { low: DIM });
        box(p, [x - 3.6, x + 3.6], [y1, y1 + 1.8], [-8, 8], "#e6e2d6");
        if (fine) for (const s of [-1, 1]) for (const f of [0.25, 0.5, 0.75]) {
          const w = lerp(3.1 * k, 3.1, f), d = lerp(7.5 * k, 7.5, f) + 0.15;
          p.quad([x - w, lerp(y0, y1, f), s * d], [x + w, lerp(y0, y1, f), s * d], [x + w, lerp(y0, y1, f) + 1.2, s * d], [x - w, lerp(y0, y1, f) + 1.2, s * d], "#b5b0a2"); }
      }
    });
  }, { turned: true }),

  // Viadotto Sfalassà: la strada d'acciaio posa su due coppie di gambe inclinate, che partono dal piede delle pile di cemento e la
  // raggiungono a un terzo della luce; sotto, la valle verde e profonda.
  Q7459703: work("viadotto-sfalassa", {
    altezza_m: 253.78, luce_m: 376, luce_fra_le_gambe_m: 156, luci_laterali_m: 110, gambe_inclinate: 4, pile_verticali: 2,
  }, (p, fine, m) => {
    const CONCRETE = "#e6e1d3", DIM = "#9c978a", STEEL = "#7e8d99", H = m.altezza_m, B = m.luce_m / 2, A = m.luce_fra_le_gambe_m / 2, FOOT = H - 132, END = 258, OUT = 222, W = 9.5;
    const ground = [[-END, 0], [-244, 66], [-226, 118], [-206, 134], [-B, FOOT], [-168, 112], [-120, 70], [-70, 30], [-26, 5], [-10, 0], [10, 0], [30, 7],
      [76, 36], [124, 78], [168, 110], [B, FOOT], [206, 130], [226, 112], [244, 62], [END, 0]];
    const deep = oval(END, 140, 0.45), few = [-END, -232, -B, -120, -10, 10, 124, B, 232, END];
    const xs = fine ? ground.flatMap(([x], k) => (k + 1 < ground.length && ground[k + 1][0] - x > 28 ? [x, (x + ground[k + 1][0]) / 2] : [x])) : few;
    p.within(moved(0, 0, 0, 0.16), () => {
      relief(p, { xs, nz: fine ? 20 : 10, deep, fall: 0.68, y: (x, v) => along(ground, x) * (1 + 0.07 * Math.sin(x / 23 + v * 4) * Math.abs(v)),
        color: (x, y, z) => { const dry = Math.sin(x / 15 + z / 11) * Math.sin(z / 21 - x / 37 + 1); return dry > 0.55 ? "#a59a68"
          : mix("#567a40", "#83a052", 0.5 + 0.5 * Math.sin(x / 27 + z / 33)); } });
      const wet = fine ? 8 : 2;
      for (let k = 0; k < wet; k++) {
        const [a, b] = [k, k + 1].map(v => -1 + 2 * v / wet), q = v => 3 * Math.sin(v * 5);
        p.quad([q(a) - 5, 0.8, a * deep(0)], [q(a) + 5, 0.8, a * deep(0)], [q(b) + 5, 0.8, b * deep(0)], [q(b) - 5, 0.8, b * deep(0)], WATER);
      }
      if (fine) for (let k = 0; k < 110; k++) {
        const x = (jitter(k * 3 + 5) - 0.5) * 2 * 226, v = (jitter(k * 7 + 4) - 0.5) * 1.6, z = v * deep(x), y = along(ground, x) * smooth((1 - Math.abs(v)) / 0.68);
        if (Math.abs(x) < 16 || (Math.abs(z) < 24 && Math.abs(x) > 60) || y < 4) continue;
        drum(p, { x, z, n: 5, r0: 5.5, r1: 2.6, y0: y - 2, y1: y + 6 + 4 * jitter(k), color: shade("#5f8145", 0.8 + jitter(k * 11) * 0.4), low: "#3d5a30" });
      }
      // la strada: cassone d'acciaio e soletta
      beam(p, { from: -OUT, to: OUT, z: [-5.5, 5.5], y0: H - 7, y1: H - 1.4, color: STEEL, low: shade(STEEL, 0.72), top: null });
      beam(p, { from: -OUT, to: OUT, z: [-W, W], y0: H - 1.6, y1: H, color: "#a5b0b8", top: "#74716c" });
      if (fine) for (let x = -OUT + 5; x < OUT; x += 11) for (const s of [-1, 1]) p.quad([x - 0.5, H - 7, s * 5.65], [x + 0.5, H - 7, s * 5.65],
        [x + 0.5, H - 1.6, s * 5.65], [x - 0.5, H - 1.6, s * 5.65], shade(STEEL, 0.78));
      for (const s of [-1, 0, 1]) beam(p, { from: -OUT, to: OUT, z: [s * (W - 0.4) - 0.4, s * (W - 0.4) + 0.4], y0: H, y1: H + 1.4, color: "#dcd9d0", low: "#a9a69c" });
      for (const q of [-1, 1]) {
        // la pila di cemento, col blocco da cui parte la gamba
        strut(p, [q * B, FOOT - 6, 0, 5, 9], [q * B, H - 7, 0, 3.6, 7.5], CONCRETE, { low: DIM });
        prism(p, [[q * B - 9, 12], [q * B + 9, 12], [q * B + 9, -12], [q * B - 9, -12]], FOOT - 14, FOOT + 1.5, { color: "#d8d2c2", low: DIM });
        for (const s of [-1, 1]) strut(p, [q * (B - 6), FOOT, s * 11, 2.6, 1.7], [q * A, H - 6.5, s * 4.4, 3.4, 1.4], "#efeae0", { low: "#c3bcad", top: null });
        // il traliccio a zig-zag fra le due gambe
        const on = (t, s) => [q * lerp(B - 6, A, t), lerp(FOOT, H - 6.5, t), s * lerp(11, 4.4, t)], knots = fine ? [0.06, 0.24, 0.42, 0.58, 0.72, 0.84, 0.94] : [0.2, 0.55, 0.85];
        knots.forEach((t, k) => { if (k) cable(p, on(knots[k - 1], k % 2 ? 1 : -1), on(t, k % 2 ? -1 : 1), 1.5, "#d8d1c2"); });
      }
    });
  }, { turned: true }),

  // Ponte visconteo di Valeggio: il tratto della diga attorno al Mincio. Il terrapieno coi muri a scarpa e i contrafforti, la rocca
  // centrale vuota, più alta verso valle, la campata di ferro al posto di quella saltata e, di là dal fiume, il moncone coperto d'edera.
  Q2103742: work("ponte-visconteo-di-valeggio", {
    altezza_m: 9, larghezza_base_m: 25, larghezza_cima_m: 22, rocche_disegnate: 1, campate_di_ferro: 1,
  }, (p, fine, m) => {
    const WALL = "#d9b48f", LOW = "#a68a6c", BRICK = "#e2b18a", IVY = "#7c9a4a", ROAD = "#8d8a84", BANK = 1.2, TOP = 0.3 + m.altezza_m, END = 64, L = 61;
    const B = m.larghezza_base_m / 2, Z = m.larghezza_cima_m / 2, RIVER = [3, 21], CREST = TOP + 2.2, deep = oval(END, 27, 0.72);
    p.within(moved(0, 0, 0, -0.14), () => {
      river(p, { water: RIVER, end: END, deep, shadow: 3, high: BANK, n: fine ? 8 : 3, quay: "#87805f", ground: "#7f9a52" });
      // il canale lungo la diga e la briglia che increspa l'acqua a valle
      if (fine) p.quad([RIVER[0], 0.45, 18], [RIVER[1], 0.45, 22], [RIVER[1], 0.45, 23.4], [RIVER[0], 0.45, 19.6], "#cfdde0");
      // il terrapieno: muri a scarpa, parapetti sbrecciati, la strada in mezzo
      const dams = [[-L, 1.5], [22.5, L]];
      for (const [a, b] of dams) {
        for (const s of [-1, 1]) {
          p.quad([a, 0.3, s * B], [b, 0.3, s * B], [b, TOP, s * Z], [a, TOP, s * Z], [LOW, LOW, WALL, WALL]);
          beam(p, { from: a, to: b, z: s > 0 ? [Z - 1, Z] : [-Z, -Z + 1], y0: TOP, y1: CREST - 0.9, color: WALL });
          const f = s > 0 ? line([a, Z], [b, Z]) : line([b, -Z], [a, -Z]), n = Math.round((b - a) / (fine ? 2.3 : 5.5));
          for (let k = 0; k < n; k++) {                                                                       // merli in rovina, alti diversi
            const u = (k + 0.5) / n * f.span, h = 0.7 + 1.7 * jitter(k * 5 + s + a), w = f.span / n * 0.3, y = CREST - 0.9, c = shade(WALL, 0.9 + 0.2 * jitter(k * 3));
            p.quad(f(u - w, y), f(u + w, y), f(u + w * 0.8, y + h), f(u - w * 0.7, y + h * 0.85), c);
            if (fine) { p.quad(f(u - w, y, -1), f(u + w, y, -1), f(u + w * 0.8, y + h, -1), f(u - w * 0.7, y + h * 0.85, -1), c);
              p.quad(f(u + w * 0.8, y + h), f(u - w * 0.7, y + h * 0.85), f(u - w * 0.7, y + h * 0.85, -1), f(u + w * 0.8, y + h, -1), shade(c, 1.15));
              for (const [e, v] of [[-w, -w * 0.7], [w, w * 0.8]]) p.quad(f(u + e, y), f(u + v, y + h * 0.85), f(u + v, y + h * 0.85, -1), f(u + e, y, -1), shade(c, 0.8)); }
          }
          if (fine) for (let x = a + 1.2; x < b - 0.5; x += 2.4) {                                             // contrafforti
            const q = (y, w, out) => { const z = s * (lerp(B, Z, (y - 0.3) / m.altezza_m) + out); return [x + w, y, z]; };
            p.quad(q(0.3, -0.4, 0.45), q(0.3, 0.4, 0.45), q(TOP - 0.6, 0.4, 0.4), q(TOP - 0.6, -0.4, 0.4), ["#c29d78", "#c29d78", "#efcda8", "#efcda8"]);
            for (const w of [-0.4, 0.4]) p.quad(q(0.3, w, 0), q(0.3, w, 0.45), q(TOP - 0.6, w, 0.4), q(TOP - 0.6, w, 0), "#7d6048");
          }
        }
        for (const x of [a, b]) p.quad([x, 0.3, B], [x, 0.3, -B], [x, TOP, -Z], [x, TOP, Z], [LOW, LOW, "#a88a68", "#a88a68"]);
        p.quad([a, TOP, Z], [b, TOP, Z], [b, TOP, -Z], [a, TOP, -Z], "#93a05c");
        p.quad([a, TOP + 0.08, 4], [b, TOP + 0.08, 4], [b, TOP + 0.08, -4], [a, TOP + 0.08, -4], ROAD);
      }
      // la campata di ferro: due travi reticolari sotto la strada
      const [x0, x1] = [1.5, 22.5], IRON = "#4d5a57";
      box(p, [x0, x1], [TOP - 0.5, TOP + 0.08], [-4.3, 4.3], IRON, { top: ROAD });
      for (const s of [-1, 1]) {
        const z = s * 4.2, n = fine ? 8 : 4, w = (x1 - x0) / n;
        beam(p, { from: x0, to: x1, z: [z - 0.15, z + 0.15], y0: TOP - 2.8, y1: TOP - 2.4, color: IRON });
        beam(p, { from: x0, to: x1, z: [z - 0.1, z + 0.1], y0: TOP + 1, y1: TOP + 1.25, color: "#6d7a77" });
        for (let k = 0; k < n; k++) for (const [u, v] of [[0, 1], [1, 0]])
          p.quad([x0 + (k + u) * w - 0.14, TOP - 2.6, z], [x0 + (k + u) * w + 0.14, TOP - 2.6, z], [x0 + (k + v) * w + 0.14, TOP - 0.4, z], [x0 + (k + v) * w - 0.14, TOP - 0.4, z], IRON);
      }
      // la rocca centrale: quattro muri attorno al vuoto, quello verso valle più alto e coronato di beccatelli; la strada passa dentro
      const [r0, r1, S, N] = [-21, -1, B + 1.5, -B - 0.5], TALL = 27, SIDE = 19.5, T = 1.8;
      const ruin = (x, k) => (jitter(Math.round(x) * 7 + k) - 0.5) * 1.6;
      for (const [z, tall, k] of [[S, TALL - 4, 1], [N + T, SIDE, 2]]) {
        const jag = fine ? steps(r1, r0, 10).map(x => [x, tall + (k === 2 ? ruin(x, 3) : 0)]) : [[r1, tall], [r0, tall]];
        const hole = (x, y, w, h) => [[x - w, y], [x - w, y + h], [x + w, y + h], [x + w, y]];
        const holes = k === 1 ? (fine ? [hole(-15.5, 17.2, 0.75, 2.6), hole(-7.5, 17.2, 0.75, 2.6), hole(-6.3, 10.6, 1.5, 3.2), hole(-14.8, 11, 0.8, 2.2)] : [hole(-6.3, 10.6, 1.5, 3.2)]) : [];
        slab(p, { outline: [[r0, 0.3], [r1, 0.3], ...jag], holes, z: [z - T, z], color: y => mix(LOW, BRICK, Math.min(1, y / 10)), reveal: "#6d5240",
          cut: (a, b) => a[1] > 5 && b[1] > 5 && a[0] !== b[0] });
      }
      for (const x of [r0, r1 - T]) {                                                                          // i fianchi con la porta per la strada
        p.within((s => ([a, y, b]) => [s + b, y, a])(x), () => {
          const gate = archway(-3.6, 3.6, { base: TOP, spring: TOP + 3.4, rise: 3.6, seg: fine ? 10 : 4 }), top = fine
            ? steps(S, N, 9).map((z, k) => [z, (k ? SIDE : TALL - 4) + ruin(z, x)]) : [[S, SIDE], [N, SIDE]];
          slab(p, { outline: [[N, 0.3], [-7, 0.3], [-7, TOP], ...gate, [7, TOP], [7, 0.3], [S, 0.3], ...top], z: [0, T],
            color: y => mix(LOW, BRICK, Math.min(1, y / 10)), reveal: "#7a5c46", cut: (a, b) => a[1] > TOP - 0.1 && b[1] > TOP - 0.1 });
        });
      }
      // il coronamento sporgente a beccatelli, coi vani scuri fra l'uno e l'altro
      const out = 1.1, C0 = TALL - 4.2;
      const crown = [line([r0, S], [r1, S]), line([r1, S], [r1, S - 5]), line([r0, S - 5], [r0, S])];
      for (const [k, f] of crown.entries()) {
        const n = Math.round(f.span / (fine ? 1.7 : 4)), e = k ? 0 : out;
        p.quad(f(-e, C0 + 2.4, out), f(f.span + e, C0 + 2.4, out), f(f.span + e, TALL, out), f(-e, TALL, out), "#efc29a");
        p.quad(f(0, C0, 0.02), f(f.span, C0, 0.02), f(f.span + e, C0 + 2.4, out), f(-e, C0 + 2.4, out), "#4d392c");
        p.quad(f(-e, C0 - 0.4, -T), f(f.span + e, C0 - 0.4, -T), f(f.span + e, TALL, -T), f(-e, TALL, -T), "#a87857");
        p.quad(f(-e, TALL, out), f(f.span + e, TALL, out), f(f.span + e, TALL, -T), f(-e, TALL, -T), "#b7a06d");
        for (let i = 0; i <= n; i++) { const u = i / n * f.span, w = fine ? 0.33 : 0.9;
          p.quad(f(u - w, C0, 0.1), f(u + w, C0, 0.1), f(u + w, C0 + 2.4, out + 0.05), f(u - w, C0 + 2.4, out + 0.05), "#efc29a"); }
      }
      for (const x of [r0, r1]) p.quad([x, 14, S], [x, 14, S - 5], [x, TALL, S - 5], [x, TALL, S], BRICK);
      p.quad([r0, 14, S - 5], [r1, 14, S - 5], [r1, 14, S - T], [r0, 14, S - T], "#8a6b52");
      // il moncone di là dal fiume, coperto d'edera, e i muri dell'arco crollato
      const stub = (a, b, z0, z1, y1, k) => crag(p, { rows: [0.3, 6, 12, k => y1 + 2.6 * (jitter(k * 3 + z1) - 0.6)].map((y, j) => ({
        y, pts: [[a, z1], [(a + b) / 2, z1 + 0.6], [b, z1], [b, z0], [(a + b) / 2, z0 - 0.4], [a, z0], [a, z1]]
        .map(([x, z]) => [x + (j < 2 && x === a ? -0.8 * (2 - j) : 0), z]) })), rough: fine ? 0.45 : 0, seed: k,
        color: (y, s) => (jitter(s) < 0.78 ? shade(IVY, 0.75 + 0.5 * jitter(s + 1)) : shade(WALL, 0.75 + 0.3 * jitter(s + 2))) });
      stub(23, 36, 5.5, S - 0.5, 18.5, 5);
      stub(24, 35, -S + 1.5, -5.5, 16.5, 60);
      plate(p, [[23, 5.5], [36, 5.5], [36, S - 0.5], [23, S - 0.5]], 16.4, shade(IVY, 0.8));
      plate(p, [[24, -S + 1.5], [35, -S + 1.5], [35, -5.5], [24, -5.5]], 14.4, shade(IVY, 0.8));
      // cespugli sulle rive e cipressi
      const green = fine ? [[-24, 17, 4.5, 3], [-18, 17.5, 3.6, 3.2], [-11, 17.8, 3, 2.6], [-3, 17.3, 6, 3.2], [-0.5, 16, 5, 2.2], [38, 16.5, 5, 3.4],
        [44, 17.5, 4, 3], [-30, -17, 5, 3], [-6, -17, 5, 3], [27, -17, 5, 3], [-46, 18, 4, 3]]
        : [[-3, 17.3, 6, 3.2], [38, 16.5, 5, 3.4], [-24, 17, 4.5, 3]];
      for (const [k, [x, z, h, r]] of green.entries()) drum(p, { x, z, n: 6, r0: r, r1: r * 0.45, y0: BANK, y1: BANK + h, color: shade("#6d8f45", 0.85 + 0.3 * jitter(k)), low: "#40592f" });
      if (fine) for (const [x, z, h] of [[-52, 18, 13], [-48.5, 19.5, 11], [50, 18, 14], [53, 17, 11], [-50, -18, 13], [48, -19, 12], [57, -15.5, 12]]) tree(p, [x, BANK, z], h, 1.5, "#4d6a40", 6);
    });
  }, { turned: true }),

  // Ponte del Diavolo a Cividale: due arcate disuguali di pietra grigia sulla gola del Natisone, la pila su un macigno in mezzo all'acqua
  // verde; in cima il parapetto pieno coi lampioni e, alle teste, le case.
  Q3908079: work("ponte-del-diavolo-a-cividale", {
    altezza_m: 22.5, lunghezza_m: 48, arcate: 2, luce_maggiore_m: 22, luce_minore_m: 19, larghezza_m: 3.6,
  }, (p, fine, m) => {
    const STONE = "#d6cfbf", LOW = "#8f8878", LIGHT = "#ece6d8", W = "#2f8d86", L = m.lunghezza_m / 2, Z = m.larghezza_m / 2 + 0.7, LEVEL = 0.4, ROAD = LEVEL + m.altezza_m - 1.1, END = 36;
    const edge = (m.lunghezza_m - m.luce_maggiore_m - m.luce_minore_m) / 4, a0 = -L + edge, a1 = a0 + m.luce_maggiore_m, b0 = a1 + 2 * edge, b1 = b0 + m.luce_minore_m, pier = (a1 + b0) / 2;
    const deep = oval(END, 24, 0.62), bend = v => 2.2 * Math.sin(v * 3 + 0.4);
    // la gola: due rive a picco, con un gradino di roccia al piede
    const bank = [[-END, 0], [-34, 17], [-31, ROAD - 0.4], [a0 - 0.6, ROAD - 0.6], [a0, 8.8], [a0 + 0.8, 7.6], [a0 + 2.6, 5], [a0 + 5.5, 1.6], [a0 + 7, 0],
      [b1 - 5.5, 0], [b1 - 4, 2], [b1 - 1.8, 6.5], [b1 - 0.8, 8.8], [b1, 10], [b1 + 0.6, ROAD - 0.6], [31, ROAD - 0.4], [34, 17], [END, 0]];
    const lay = (x, v) => { const c = Math.abs(x) < 25 ? bend(v) * Math.min(1, Math.abs(v) * 1.6) : 0; return along(bank, x - c); };
    p.within(moved(0, 0, 0, -0.26), () => {
      const xs = fine ? [...bank.map(q => q[0]), -28, 28, a0 + 1.6, a0 + 4, b1 - 2.9, -5, 5].sort((q, t) => q - t)
        : [-END, -34, -31, a0 - 0.6, a0, a0 + 2.6, a0 + 7, b1 - 5.5, b1 - 1.8, b1, b1 + 0.6, 31, 34, END];
      p.land(() => {
        relief(p, { xs, nz: fine ? 18 : 8, deep, fall: 0.16,
          y: (x, v) => lay(x, v) * (1 - 0.12 * Math.abs(v) + (fine ? 0.09 * Math.sin(x * 1.7 + v * 13) * (Math.abs(x) < 26 && Math.abs(v) > 0.12 ? 1 : 0) : 0)),
          color: (x, y, z) => {
            if (y < 0.3 && Math.abs(x) < 20) return "#c9c4b2";
            if (y > ROAD - 5 && Math.abs(x) > 22) return Math.abs(z) < 5 ? "#b7ad9c" : mix("#7f9a55", "#6b8549", 0.5 + 0.5 * Math.sin(x + z));
            return Math.sin(x * 0.9 + z * 0.55) + Math.sin(z * 0.8 - y * 0.5) > 0.35 ? mix("#4f6b3a", "#6d8749", 0.5 + 0.5 * Math.sin(z)) : shade("#b9b09b", 0.7 + 0.35 * Math.min(1, y / 16));
          } });
        // il Natisone, più scuro sotto il ponte, con un banco di ghiaia
        const rows = fine ? 12 : 4;
        for (let k = 0; k < rows; k++) {
          const [u, v] = [k, k + 1].map(q => -1 + 2 * q / rows), tint = q => (Math.abs(q) < 0.2 ? "#1f655f" : W),
            [ea, eb] = [u, v].map(q => [a0 + 5.6, b1 - 4.4].map(x => x + bend(q) * Math.min(1, Math.abs(q) * 1.6)));
          p.quad([ea[0], LEVEL, u * deep(ea[0])], [ea[1], LEVEL, u * deep(ea[1])], [eb[1], LEVEL, v * deep(eb[1])], [eb[0], LEVEL, v * deep(eb[0])], [tint(u), tint(u), tint(v), tint(v)]);
        }
        if (fine) plate(p, [[-3, -20], [0, -21], [2.5, -16], [3, -11], [1, -9.5], [-1.5, -14]], LEVEL + 0.12, "#d8d4c6");
        // il macigno sotto la pila e i massi nell'acqua
        const rock = (x, z, rx, rz, h, n, seed) => {
          const ringAt = k => Array.from({ length: n + 1 }, (_, i) => { const t = (i % n) / n * TAU; return [x + Math.cos(t) * rx * k, z + Math.sin(t) * rz * k]; });
          const pt = [[0, 1], [0.45, 0.92], [0.85, 0.7], [1, 0.3]].map(([y, k]) => ({ y: y * h, pts: ringAt(k) }));
          const grid = pt.map(({ y, pts }, j) => pts.map(([u, w], i) => { const s = seed + j * 57 + (i % n) * 13, o = j ? (jitter(s) - 0.5) * rx * 0.22 : 0;
            return [u + o, y + (j ? o * 0.4 : 0), w + (j ? (jitter(s + 2) - 0.5) * rz * 0.22 : 0)]; }));
          for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) p.quad(grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i],
            shade("#c2baa6", 0.72 + 0.12 * j + 0.2 * jitter(seed + i * 5 + j)));
          plate(p, grid[3].slice(0, n).map(q => [q[0], q[2]]), h, "#d3ccb9");
        };
        rock(pier, 0, 4.6, 6.4, 5.4, fine ? 11 : 6, 3);
        if (fine) for (const [x, z, r, h, s] of [[-7, 8, 2.1, 1.8, 20], [-9.5, 10.5, 1.7, 1.5, 31], [-5.5, 11, 1.3, 1.2, 42], [2.8, 12, 1.4, 1.5, 53],
          [1.6, 19, 1.5, 1.4, 64]]) rock(x, z, r, r * 0.8, h, 6, s);
      });
      // le due arcate
      const spring = r => ROAD - 1.5 - r, openings = [[a0, a1], [b0, b1]].map(([a, b]) => archway(a, b, { base: 3, spring: spring((b - a) / 2), rise: (b - a) / 2, seg: fine ? 18 : 8 }));
      slab(p, { outline: profile({ from: -L, to: L, base: 3, top: ROAD, openings, n: 1 }), z: [-Z, Z], color: y => mix(LOW, STONE, Math.min(1, y / 13)), reveal: "#a39b88",
        cut: (a, b) => b[0] >= a[0] && a[0] >= a0 && b[0] <= b1 && (a[1] > 3 || b[1] > 3) });
      for (const s of [-1, 1]) {
        for (const pts of openings) voussoirs(p, pts.slice(1, -1), s * (Z + 0.07), 0.95, fine ? [LIGHT, "#c5bdab"] : [LIGHT]);
        // la lesena della pila, dal rostro fino alla piazzola sul parapetto
        const out = d => (s > 0 ? [Z - 0.2, Z + d] : [-Z - d, -Z + 0.2]);
        prism(p, [[pier - 1.6, s * Z], [pier, s * (Z + 2.2)], [pier + 1.6, s * Z]], 4.6, 9, { color: STONE, low: LOW, top: LIGHT });
        beam(p, { from: pier - 1.25, to: pier + 1.25, z: out(0.8), y0: 6, y1: ROAD - 0.4, color: LIGHT, low: LOW });
        beam(p, { from: -31, to: 31, z: out(0.35), y0: ROAD - 0.45, y1: ROAD, color: LIGHT });
        beam(p, { from: -L, to: L, z: s > 0 ? [Z - 0.7, Z] : [-Z, -Z + 0.7], y0: ROAD, y1: ROAD + 1.1, color: "#dcd5c6", top: "#f3eee2" });
        beam(p, { from: pier - 1.5, to: pier + 1.5, z: out(0.95), y0: ROAD, y1: ROAD + 1.1, color: LIGHT });
        if (fine) for (const x of [-20, -9, 13, 22]) { drum(p, { x, z: s * (Z - 0.35), n: 4, r0: 0.13, y0: ROAD + 1.1, y1: ROAD + 4.6, color: "#3c4642", top: null });
          drum(p, { x, z: s * (Z - 0.35), n: 6, r0: 0.3, r1: 0.42, y0: ROAD + 4.5, y1: ROAD + 5.2, color: "#fbf6e6" }); }
      }
      p.quad([-31, ROAD + 0.05, Z - 0.7], [31, ROAD + 0.05, Z - 0.7], [31, ROAD + 0.05, -Z + 0.7], [-31, ROAD + 0.05, -Z + 0.7], "#a8a094");
      p.land(() => {
        // le case alle due teste
        const house = (x, z, w, d, h, paint, axis) => {
          const y = ROAD - 1.5;
          box(p, [x - w / 2, x + w / 2], [y, ROAD + h], [z - d / 2, z + d / 2], paint, { top: null });
          roof(p, [x - w / 2 - 0.4, x + w / 2 + 0.4], [z - d / 2 - 0.4, z + d / 2 + 0.4], [ROAD + h, ROAD + h + 1.6], { axis, hip: 1.6, color: "#c0714f", wall: paint });
          if (!fine) return;
          for (const f of [line([x - w / 2, z + d / 2], [x + w / 2, z + d / 2]), line([x - w / 2, z - d / 2], [x - w / 2, z + d / 2])]) {
            const n = Math.max(1, Math.round(f.span / 2.6));
            for (let i = 0; i < n; i++) for (const up of [0.8, 3.6]) if (up + 1.6 < h) pane(p, f, (i + 0.5) / n * f.span, 0.42, ROAD + up, ROAD + up + 1.5, WINDOW);
          }
        };
        house(29.6, 11, 5.4, 6, 5, "#e9c48a", "z"); house(28.2, -7, 6, 7, 6.6, "#dd9f7c", "z");
        if (fine) house(27.6, -13.4, 5, 5, 5.2, "#ecd9b2", "z");
        house(-28.5, -8, 5.5, 8, 6, "#e4b285", "z");
        if (fine) for (const [x, z, h] of [[-28, 8, 4], [-26.5, 11, 3.4], [-30, 11.5, 4.2], [25.6, 14.8, 3.2], [-26, -14, 3.6]]) drum(p,
          { x, z, n: 6, r0: 1.9, r1: 0.9, y0: ROAD - 2.6, y1: ROAD - 2.4 + h, color: "#6f8d4a", low: "#40592f" });
      });
    });
  }, { turned: true }),

  // Ponte sul Basento: una membrana sola di cemento che scende a terra sulle punte e sale in dita a reggere la strada. Il tratto è una campata
  // intera coi suoi due appoggi, sopra il fiume e i binari. Le altezze sono esagerate di TALL volte, se no dall'alto la strada copre la membrana.
  Q17651437: work("ponte-sul-basento", {
    interasse_m: 69.2, luce_libera_m: 58.8, lato_appoggio_m: 10.38, passo_sostegni_m: 17.3, larghezza_m: 16, spessore_impalcato_m: 1.3,
      arretramento_sostegni_m: 2, piedi_disegnati: 8, altezza_strada_m: 16,
  }, (p, fine, m) => {
    const CONCRETE = "#fff6e2", DIM = "#c4b79f", TALL = 1.6, TOP = m.altezza_strada_m, UNDER = TOP - m.spessore_impalcato_m, BASE = 0.6,
      H = m.interasse_m / 2, F = m.lato_appoggio_m / 2, ZT = m.larghezza_m / 2 - m.arretramento_sostegni_m;
    const s1 = m.passo_sostegni_m / 2, s2 = s1 + m.passo_sostegni_m, FIN = 0.55, CROWN = UNDER - 4.4, SADDLE = 7.7;
    const piers = [-H, H], D = piers.at(-1) + s1 + FIN + 1.6, END = D + 4, deep = oval(END, 19, 0.66);
    // t = distanza dall'asse dell'appoggio: bordo inferiore, fondo della volta e bordo superiore del guscio
    const low = t => BASE + (CROWN - BASE) * (1 - ((H - t) / (H - F)) ** 2), floor = t => lerp(SADDLE, low(t) - 0.4, smooth((t - F) / 11));
    const inner = t => lerp(BASE, UNDER, (t - F) / (s1 - FIN - F));
    const upper = t => {
      if (t < s1 - FIN) return inner(t);
      const v = t > s2 ? 2 * H - 2 * s2 : m.passo_sostegni_m, from = t > s2 ? s2 : s1, u = (t - from - FIN) / (v - 2 * FIN), base = low(from + v / 2) + (t > s2 ? 0.9 : 1.3);
      return u <= 0 || u >= 1 ? UNDER : base + (UNDER - base) * Math.abs(2 * u - 1) ** 2.6;
    };
    const near = t => lerp(F, 4.4, Math.min(1, (t - F) / 10)), far = t => lerp(near(t), ZT, Math.min(1, Math.max(0, (upper(t) - low(t)) / (UNDER - low(t)))));
    p.within(([x, y, z]) => moved(0, 0, 0, -0.2)([x, y * TALL, z]), () => {
      const n = fine ? 16 : 6;
      prism(p, [...steps(-END, END, n).map(v => [v, deep(v)]), ...steps(END, -END, n).map(v => [v, -deep(v)])], 0, 0.5, { color: "#7e7a5e", top: "#7d9a55" });
      const strip = (a, b, y, colors) => p.quad([a, y, deep(a)], [b, y, deep(b)], [b, y, -deep(b)], [a, y, -deep(a)], colors);
      strip(-22, -10, 0.58, "#c2b896"); strip(-20.5, -11.5, 0.64, WATER);
      strip(6, 20, 0.6, "#9d9484");
      for (const x of fine ? [8, 9.5, 12, 13.5, 16, 17.5] : [9, 13, 17]) strip(x - 0.22, x + 0.22, 0.75, "#5d5049");
      // l'ombra della strada sul prato
      p.quad([-D, 0.56, 6], [D, 0.56, 6], [D, 0.56, -9], [-D, 0.56, -9], "#56703f");
      const tone = (y, k = 1) => mix(DIM, CONCRETE, Math.min(1, y / 9)).map(v => v * k);
      for (const c of piers) {
        // il guscio al centro dell'appoggio: quattro archi fra i quattro piedi
        const q = fine ? 8 : 2, lift = u => 1 - (u / F) ** 2, cap = (x, z) => BASE + (SADDLE - BASE) * (1 - (1 - lift(x)) * (1 - lift(z)));
        slope(p, { nx: q, nz: q, at: (i, j) => { const x = -F + 2 * F * i / q, z = -F + 2 * F * j / q;
          return [c + x, cap(x, z) - 0.4 * (1 - Math.abs(x) / F) * lift(z), z]; }, color: (x, y) => tone(y, 0.26) });
        for (const s of [-1, 1]) {
          // la fascia sopra l'arco fra i due piedi
          const m2 = fine ? 10 : 2, arch = steps(-F, F, m2).map(x => [x, BASE + 5.3 * lift(x)]), wide = F + (s1 - FIN - F) * (SADDLE + 0.2 - BASE) / (UNDER - BASE);
          for (let k = 0; k < m2; k++) {
            const [a, b] = [arch[k], arch[k + 1]], up = x => [c + x * wide / F, SADDLE + 0.2 - 0.7 * lift(x), s * (F + 0.45)];
            p.quad([c + a[0], a[1], s * F], [c + b[0], b[1], s * F], up(b[0]), up(a[0]), [tone(a[1]), tone(b[1]), tone(8), tone(8)]);
          }
        }
        for (const d of [-1, 1]) {
          const reach = piers.some(q => Math.abs(q - c - d * 2 * H) < 1) ? H : s1 + FIN, step = fine ? 1.05 : 4.5;
          const ts = [...new Set([F, s1 - FIN, s1 + FIN, s2 - FIN, s2 + FIN, H].filter(t => t <= reach + 0.01))],
            list = ts.flatMap((t, k) => (k + 1 < ts.length ? steps(t, ts[k + 1], Math.max(1, Math.round((ts[k + 1] - t) / step))).slice(0, -1) : [t]));
          const rows = fine ? 6 : 2;
          slope(p, { nx: list.length - 1, nz: rows,
            at: (i, j) => { const t = list[i], w = near(t), z = -w + 2 * w * j / rows;
            return [c + d * t, floor(t) + (low(t) - floor(t)) * Math.abs(z / w) ** 2, z]; }, color: (x, y) => tone(y, 0.26) });
          for (const s of [-1, 1]) {
            const cuts = list.map(t => [[c + d * t, low(t), s * near(t)], [c + d * t, lerp(low(t), upper(t), 0.5), s * lerp(near(t), far(t), 0.4)], [c + d * t, upper(t), s * far(t)]]);
            p.sheet(fine ? cuts : cuts.map(([a, , b]) => [a, b]), (x, y) => tone(y, s > 0 ? 1.1 : 1));
            // l'orlo del guscio, un po' più spesso
            if (fine) for (let k = 0; k + 1 < cuts.length; k++) { const [a, b] = [cuts[k][2], cuts[k + 1][2]]; p.quad(a, b, [b[0], b[1], b[2] - s * 0.55], [a[0], a[1], a[2] - s * 0.55], "#f0e7d4"); }
          }
        }
      }
      // la strada: un nastro sottile e diritto
      const W = m.larghezza_m / 2;
      beam(p, { from: -D, to: D, z: [-W, W], y0: TOP - 0.55, y1: TOP, color: "#c9c2b4", low: "#a49c8d", top: "#625f5b" });
      beam(p, { from: -D, to: D, z: [-ZT - 0.6, ZT + 0.6], y0: UNDER, y1: TOP - 0.5, color: "#8d8474", top: null });
      for (const s of [-1, 1]) beam(p, { from: -D, to: D, z: s > 0 ? [W - 0.35, W] : [-W, -W + 0.35], y0: TOP, y1: TOP + 0.6, color: "#bdb7aa" });
      p.quad([-D, TOP + 0.05, 0.25], [D, TOP + 0.05, 0.25], [D, TOP + 0.05, -0.25], [-D, TOP + 0.05, -0.25], "#d9d6cc");
      // alberi lungo il fiume, alti h metri veri
      const wood = fine ? [[-24, 13, 5], [-7.5, 14.5, 5], [-25, -14, 7], [-7, -15, 6], [-22, -17, 6], [24, 14, 4], [42, 13, 4], [-42, 14, 4.5],
        [40, -13, 6], [24, -15, 5], [-40, -14, 6]] : [[-24, 13, 5], [-7, -15, 6], [40, -13, 6]];
      for (const [k, [x, z, h]] of wood.entries()) {
        const y = h / TALL * 0.45, top = h / TALL;
        drum(p, { x, z, n: fine ? 7 : 5, r0: 1.5, r1: 2.3, y0: 0.5, y1: 0.5 + y, color: "#5f8142", low: "#3b552b", top: null });
        drum(p, { x, z, n: fine ? 7 : 5, r0: 2.3, r1: 0.6, y0: 0.5 + y, y1: 0.5 + top, color: shade("#7a9c50", 0.85 + 0.3 * jitter(k)), low: "#5f8142" });
      }
    });
  }, { turned: true }),
};
