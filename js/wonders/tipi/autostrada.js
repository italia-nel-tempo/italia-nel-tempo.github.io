// autostrada: il modello condiviso del tipo, le regole di TIPI (tipi.js). I pezzi comuni sono in parts.js.
import { almond, at, box, brook, country, jitter, model, ribbon, shade, smooth, tree, winding } from "../parts.js";


// autostrada: sulla collina di strada, due carreggiate d'asfalto con le strisce, lo spartitraffico verde e i guardrail, che passano
// il ruscello su un viadotto di cemento a travi; cinque auto e un camion, ognuno nel suo senso di marcia
export default model((p, fine) => {
  const RX = 76, TOP = 15, HALF = 28, INNER = 1.5, OUTER = 10.3, EDGE = 11.6, CONCRETE = "#cfcabd", WHITE = "#f4f2ea";
  const bend = x => Math.sign(x) * (Math.max(0, Math.abs(x) - HALF) / (RX - 24)) ** 2;
  const axis = x => -17 * bend(x), run = x => TOP * (1 - smooth((Math.abs(x) - 38) / 38));
  const ground = x => run(x) * smooth((Math.abs(x) - 7) / 19), wide = almond(RX, 47, 13);
  p.land(() => p.within(winding(RX, 6), () => {
    country(p, { rx: RX, axis, level: ground, half: 12, wide, nx: fine ? 40 : 14, nz: fine ? 9 : 3 });
    brook(p, { half: 5, rz: 46, y: 0.7, n: fine ? 24 : 7 });
  }));
  // il viadotto: soletta, travi in ombra, due pile a lama col pulvino che si allarga
  box(p, [-HALF, HALF], [TOP - 2.2, TOP + 0.3], [-EDGE - 0.5, EDGE + 0.5], CONCRETE, { low: shade(CONCRETE, 0.85) });
  box(p, [-HALF, HALF], [TOP - 4.8, TOP - 2.2], [-EDGE + 2, EDGE - 2], shade(CONCRETE, 0.62), { top: null });
  for (const x of [-8.5, 8.5]) {
    box(p, [x - 1.4, x + 1.4], [0, TOP - 7.6], [-5.5, 5.5], CONCRETE, { low: shade(CONCRETE, 0.75), top: null });
    const cap = [[-5.5, TOP - 7.6], [5.5, TOP - 7.6], [EDGE - 1.6, TOP - 4.8], [1.6 - EDGE, TOP - 4.8]];
    for (const s of [-1, 1]) p.quad(...cap.map(([z, y]) => [x + s * 1.4, y, z]), shade(CONCRETE, 1.05));
    if (fine) for (const s of [-1, 1]) p.quad([x - 1.4, TOP - 7.6, s * 5.5], [x + 1.4, TOP - 7.6, s * 5.5], [x + 1.4, TOP - 4.8, s * (EDGE - 1.6)],
      [x - 1.4, TOP - 4.8, s * (EDGE - 1.6)], shade(CONCRETE, 0.8));
  }
  // banchine, asfalto, spartitraffico
  const n = fine ? 40 : 14, strip = o => ribbon(p, { x0: -RX, x1: RX, n, axis, level: run, ...o });
  strip({ a: INNER, b: -INNER, up: 1.1, color: "#7d9550", side: fine ? 0.6 : 0 });
  for (const s of [-1, 1]) {
    strip({ a: s * INNER, b: s * OUTER, up: 0.5, color: k => shade("#55575b", fine ? 0.96 + jitter(k * 7 + s) * 0.08 : 1) });
    strip({ a: s * OUTER, b: s * EDGE, up: 0.6, color: "#bdb7a6", side: fine ? 0.6 : 0 });
    // strisce: continue ai bordi, a tratti fra le due corsie
    for (const d of [2.2, 9.6]) strip({ a: s * (d - 0.3), b: s * (d + 0.3), up: 0.75, color: WHITE });
    const dash = fine ? 5 : 9, step = fine ? 10 : 25, count = Math.floor((2 * RX - 8) / step);
    for (let k = 0; k < count; k++) {
      const x = (k - (count - 1) / 2) * step;
      ribbon(p, { x0: x - dash / 2, x1: x + dash / 2, n: 1, axis, level: run, a: s * 5.4, b: s * 6.1, up: 0.75, color: WHITE });
    }
    // guardrail: la lama di lamiera e, da vicino, i paletti
    for (const d of fine ? [0.9, 11] : [11]) for (let k = 0; k < n; k++) {
      const [u, v] = [k, k + 1].map(i => -RX + 2 * RX * i / n), at = (x, h) => [x, run(x) + h, axis(x) + s * d];
      p.quad(at(u, 1.5), at(v, 1.5), at(v, 2.5), at(u, 2.5), "#d3d8dc");
      if (fine && d > 1) p.quad(at(u, 0.6), at(u + 0.6, 0.6), at(u + 0.6, 1.5), at(u, 1.5), "#83888c");
    }
  }
  // veicoli: a = distanza lungo la strada, y sull'asfalto, z di traverso; seguono curva e pendenza. A destra (sud) si va verso est
  const drive = (x, d, draw) => p.within(([a, y, z]) => { const s = Math.sign(d), at = x + s * a; return [at, run(at) + 0.5 + y, axis(at) + d + s * z]; }, draw);
  const car = (x, d, color) => drive(x, d, () => {
    if (fine) box(p, [-2.9, 2.9], [0, 0.6], [-1.25, 1.25], "#25272a", { top: null });
    box(p, [-3.2, 3.2], [fine ? 0.6 : 0, 1.8], [-1.45, 1.45], color);
    box(p, [-2.4, 1.2], [1.8, 2.9], [-1.2, 1.2], "#2f3b45", { top: shade(color, 1.05) });
  });
  for (const [x, d, color] of [[24, 3.6, "#c23b2e"], [-27, 3.6, "#e8e6df"], [15, 7.9, "#3f6fa3"], [13, -3.6, "#d9a62e"], [-21, -7.9, "#e8e6df"]]) car(x, d, color);
  if (fine) for (const [x, d, color] of [[56, 7.9, "#8c9096"], [-52, -3.6, "#3f6fa3"], [48, -7.9, "#c23b2e"], [-58, 7.9, "#d9a62e"]]) car(x, d, color);
  drive(-10, 7.9, () => {
    if (fine) box(p, [-8, 7.6], [0, 1.2], [-1.35, 1.35], "#25272a", { top: null });
    box(p, [-8.4, 3.8], [fine ? 1.2 : 0, 5.8], [-1.65, 1.65], "#efeadd", { low: "#d8d2c2" });
    box(p, [4.4, 7.8], [fine ? 0.8 : 0, 4.7], [-1.55, 1.55], "#b5402f");
    if (fine) p.quad([7.9, 2.7, -1.3], [7.9, 2.7, 1.3], [7.9, 4.2, 1.3], [7.9, 4.2, -1.3], "#2f3b45");
  });
  // cespugli bassi sulle scarpate
  if (fine) p.land(() => {
    for (let k = 0; k < 34; k++) {
      const s = k % 2 ? 1 : -1, side = k % 4 < 2 ? 1 : -1, x = s * (20 + jitter(k * 3) * 40), t = 0.2 + jitter(k * 5) * 0.5;
      tree(p, [x, Math.max(0, ground(x) * (1 - smooth(t)) - 0.5), axis(x) + side * (12 + (wide(x) - 12) * t)], 4 + jitter(k * 7) * 3, 2.5, shade("#5f8347", 0.85 + jitter(k * 11) * 0.3));
    }
  });
});
