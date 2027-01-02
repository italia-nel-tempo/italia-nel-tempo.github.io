// ponte-sul-basento: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  WATER, at, beam, drum, jitter, lerp, mix, moved, oval, prism, round, shade, slope, smooth, steps, work,
} from "../parts.js";


// Ponte sul Basento: una membrana sola di cemento che scende a terra sulle punte e sale in dita a reggere la strada. Il tratto è una campata
// intera coi suoi due appoggi, sopra il fiume e i binari. Le altezze sono esagerate di TALL volte, se no dall'alto la strada copre la membrana.
export default work("ponte-sul-basento", {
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
}, { turned: true });
