// diga-di-santa-chiara: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, WATER, WINDOW, arches, at, band, box, broadleaf, hills, jitter, lerp, line, mix, moved, pane, plate, profile,
  ring, roof, scatter, shade, slope, smooth, woodland, work,
} from "../parts.js";


// Diga di Santa Chiara com'era in esercizio: diciassette contrafforti di pietra che scendono a valle allargandosi, le volte inclinate che
// reggono il lago, gli archi sotto la strada e quelli a mezza altezza; la centrale fra gli speroni di mezzo.
export default work("diga-di-santa-chiara", {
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
});
