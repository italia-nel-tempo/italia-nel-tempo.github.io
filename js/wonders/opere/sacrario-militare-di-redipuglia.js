// sacrario-militare-di-redipuglia: i ventidue gradoni bianchi che salgono il colle, la tomba isolata del duca d'Aosta ai piedi
// e le tre croci scure in cima, fra due file di cipressi. La gradinata guarda +z. Colle e cipressi sono paesaggio. I pezzi
// comuni sono in parts.js.
import { box, drum, jitter, line, moved, pane, plate, prism, shade, slope, tree, woodland, work } from "../parts.js";

const STONE = "#dcd9d0", TREAD = "#a9a8a2", PAVE = "#bdbab1", WORDS = "#77756f", DARK = "#2e2c2b", CROSS = "#33312f", RED = "#8f857c", GREEN = "#3f5c38";

export default work("sacrario-militare-di-redipuglia", {
  larghezza_m: 119, larghezza_cima_m: 87, lunghezza_m: 234, altezza_m: 62, gradoni: 22, croci: 3,
}, (p, fine, m) => p.within(moved(0, 0, 8), () => {
  const END = m.lunghezza_m / 2, FOOT = END - 58, TOP = -END + 18, N = m.gradoni, RISE = 2, DEEP = (FOOT - TOP) / N;
  const wide = z => (m.larghezza_cima_m + (m.larghezza_m - m.larghezza_cima_m) * (z - TOP) / (FOOT - TOP)) / 2;
  // il piazzale lastricato con la via di pietra scura nel mezzo
  box(p, [-m.larghezza_m / 2, m.larghezza_m / 2], [0, 0.6], [FOOT, END], PAVE);
  plate(p, [[-6, END], [6, END], [6, FOOT], [-6, FOOT]], 0.65, RED);
  // le targhe di bronzo lungo la via
  if (fine) for (let k = 0; k < 9; k++) for (const s of [-1, 1]) box(p, [s * 8 - 1, s * 8 + 1], [0.6, 2], [FOOT + 24 + k * 3.6, FOOT + 25.2 + k * 3.6], CROSS);
  // i gradoni: la fronte bianca con la scritta ripetuta, il ripiano grigio, i fianchi fino a terra
  for (let k = 0; k < N; k++) {
    const z0 = FOOT - k * DEEP, z1 = z0 - DEEP, y = 0.6 + (k + 1) * RISE, a = wide(z0), b = wide(z1);
    p.quad([-a, y - RISE, z0], [a, y - RISE, z0], [a, y + 0.5, z0], [-a, y + 0.5, z0], [shade(STONE, 0.86), shade(STONE, 0.86), STONE, STONE]);
    p.quad([-a, y + 0.5, z0], [a, y + 0.5, z0], [a, y + 0.5, z0 - 0.9], [-a, y + 0.5, z0 - 0.9], shade(STONE, 1.06));
    p.quad([-a, y, z0 - 0.9], [a, y, z0 - 0.9], [b, y, z1], [-b, y, z1], TREAD);
    for (const s of [-1, 1]) p.quad([s * a, 0, z0], [s * b, 0, z1], [s * b, y, z1], [s * a, y, z0], [shade(STONE, 0.62), shade(STONE, 0.62), shade(STONE, 0.86), shade(STONE, 0.86)]);
    const f = line([-a, z0], [a, z0]);
    if (fine) for (let i = 0; i < 12; i++) pane(p, f, f.span * (i + 0.5) / 12, f.span / 40, y - 0.75, y - 0.25, WORDS, 0.08);
  }
  // la cappella in cima e le tre croci
  const crest = 0.6 + N * RISE, cz = TOP - 7;
  box(p, [-wide(TOP), wide(TOP)], [0, crest + 0.5], [-END, TOP], shade(STONE, 0.9), { top: PAVE });
  box(p, [-22, 22], [crest + 0.5, crest + 6], [cz - 6, cz + 6], STONE);
  pane(p, line([-22, cz + 6], [22, cz + 6]), 22, 3, crest + 0.5, crest + 4.2, DARK, 0.1);
  for (const [x, short] of [[-14, 2.5], [0, 0], [14, 2.5]]) {
    const h = m.altezza_m - crest - 6 - short;
    box(p, [x - 1, x + 1], [crest + 6, crest + 6 + h], [cz - 1, cz + 1], CROSS);
    box(p, [x - 4.5, x + 4.5], [crest + 6 + h * 0.62, crest + 8 + h * 0.62], [cz - 1, cz + 1], CROSS);
  }
  // la tomba del duca davanti alla gradinata, e quelle dei suoi generali ai lati
  const tz = FOOT + 14;
  box(p, [-8, 8], [0.6, 2], [tz - 7, tz + 7], PAVE);
  prism(p, [[-6, tz + 4.5], [6, tz + 4.5], [6, tz - 4.5], [-6, tz - 4.5]], 2, 7.5, { color: "#b4a59c", low: "#8f837c", top: "#c7bab1" });
  pane(p, line([-6, tz + 4.5], [6, tz + 4.5]), 6, 3.6, 4, 5.4, DARK, 0.1);
  for (const x of [-34, -21, 21, 34]) box(p, [x - 2.6, x + 2.6], [0.6, 4], [tz - 5, tz - 1], "#b4a59c", { top: "#c7bab1" });

  p.land(() => {
    // il colle scende dietro la cima, con lo stesso profilo dei due fianchi
    const inner = wide(TOP) + 0.5, side = [3, 2, 1, 0].map(i => [inner + (82 - inner) * i / 3, (crest - 5) * (1 - (i / 3) ** 2)]);
    const back = [...side.map(([x, y]) => [-x, y]), [-wide(TOP), crest], [wide(TOP), crest], ...side.map(([x, y]) => [x, y]).reverse()];
    for (let k = 0; k + 1 < back.length; k++) {
      const [x0, y0] = back[k], [x1, y1] = back[k + 1], col = woodland(5 + k, 20, 9);
      const a = [x0, y0, -END], b = [x1, y1, -END], c = [x1, 0, -END - 16], d = [x0, 0, -END - 16];
      if (y0 === 0) p.tri(a, b, c, col); else if (y1 === 0) p.tri(a, b, d, col); else p.quad(a, b, c, d, col);
    }
    // il pendio di bosco che sale ai due lati e le file di cipressi lungo la gradinata
    for (const s of [-1, 1]) slope(p, { nx: 3, nz: fine ? 10 : 3, color: woodland, at: (i, j) => {
      const z = FOOT + 12 - (FOOT + 12 + END) * j / (fine ? 10 : 3), up = Math.max(0, Math.min(1, (FOOT - z) / (FOOT - TOP)));
      const inner = wide(Math.max(TOP, Math.min(FOOT, z))) + 0.5, x = inner + (82 - inner) * i / 3;
      return [s * x, up * (crest - 5) * (1 - (i / 3) ** 2), z];
    } });
    const n = fine ? 34 : 7;
    for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
      const z = FOOT - (FOOT - TOP) * (k + 0.5) / n, y = (FOOT - z) / (FOOT - TOP) * (crest - 5) * 0.97;
      tree(p, [s * (wide(z) + 4), Math.max(0, y - 1.5), z], 11 + jitter(k + s) * 3, fine ? 2.4 : 4.5, shade(GREEN, 0.9 + jitter(k * 3 + s) * 0.25), fine ? 5 : 3);
    }
  });
}), { turned: true });
