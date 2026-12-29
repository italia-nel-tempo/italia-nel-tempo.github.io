// Modelli dei tipi condivisi, per le opere lunghe che non hanno una forma sola: TIPI[tipo](fine) → [parti]; wonders.js li usa per
// le opere che non sono in WORKS (works.js). Ogni tipo serve opere di secoli diversi, quindi mostra solo ciò che tutte hanno; le
// strade ne hanno due, strada fino all'Ottocento e autostrada dal Novecento (typeOf in wonders.js). Sono forme generiche, senza
// misure vere. fine = false è la stessa sagoma con meno parti. mouth = per i trafori, il contorno convesso in metri di ciò che resta
// fuori dal versante quando il monte del modello ci entra (placing.js).
import {
  arcade, arches, band, box, drum, GRASS, jitter, line, meadow, mix, model, moved, pine, poplar, prism, roof, shade, slope, smooth, TAU, TILE,
  tree, WATER, WINDOW, WOOD, woodland,
} from "./parts.js";

const STONE = "#d9c69c";

// --- Pezzi ----------------------------------------------------------------------------------------------------------
// Striscia di campagna che segue un asse z = axis(x) da −rx a rx: piana a quota level(x) entro half dall'asse, poi scende
// dolce fino a 0 sul bordo, che dista wide(x) dall'asse. nx = tratti lungo l'asse, nz = tratti di ogni scarpata.
function country(p, { rx, axis, level, half, wide, nx, nz, color = meadow }) {
  const off = [...Array.from({ length: nz }, (_, j) => -1 + j / nz), -0, 0, ...Array.from({ length: nz }, (_, j) => (j + 1) / nz)];
  slope(p, { nx, nz: off.length - 1, color, at: (i, j) => {
    const x = -rx + 2 * rx * i / nx, t = Math.abs(off[j]), s = j <= nz ? -1 : 1;
    return [x, level(x) * (1 - smooth(t)), axis(x) + s * (half + (wide(x) - half) * t)];
  } });
}
// Ruscello lungo z fra −rz e rz alla quota y, che serpeggia fuori dal passaggio dell'opera: winding sposta allo stesso modo la valle.
const winding = (rx, sway) => ([x, y, z]) => [x + sway * Math.sin(z / 9) * smooth((Math.abs(z) - 13) / 14) * smooth((rx - Math.abs(x)) / 45), y, z];
function brook(p, { half, rz, y, n }) {
  for (let k = 0; k < n; k++) {
    const [a, b] = [k, k + 1].map(i => -rz + 2 * rz * i / n);
    p.quad([-half, y, a], [half, y, a], [half, y, b], [-half, y, b], WATER);
  }
}
// Contorno a mandorla per wide: larga rz al centro, end alle estremità.
const almond = (rx, rz, end) => x => end + (rz - end) * Math.sqrt(Math.max(0, 1 - (x / rx) ** 4));
// Nastro lungo l'asse da x0 a x1, fra le distanze a e b, alla quota level(x) + up; con side scende di tanto ai due bordi.
function ribbon(p, { x0, x1, n, axis, level, a, b, up, color, side = 0 }) {
  for (let k = 0; k < n; k++) {
    const [u, v] = [k, k + 1].map(i => x0 + (x1 - x0) * i / n), at = (x, d, y = up) => [x, level(x) + y, axis(x) + d];
    p.quad(at(u, a), at(v, a), at(v, b), at(u, b), typeof color === "function" ? color(k) : color);
    if (side) for (const d of [a, b]) p.quad(at(u, d, up - side), at(v, d, up - side), at(v, d), at(u, d), shade(typeof color === "function" ? color(k) : color, 0.7));
  }
}
// Casa di campagna col tetto a due falde: centro, larghezza, profondità, gronda.
function house(p, [x, y, z], w, d, h, color, fine) {
  box(p, [x - w / 2, x + w / 2], [y, y + h], [z - d / 2, z + d / 2], color, { top: null });
  roof(p, [x - w / 2 - 0.8, x + w / 2 + 0.8], [z - d / 2 - 0.8, z + d / 2 + 0.8], [y + h - 0.3, y + h + d * 0.36], { color: TILE, wall: shade(color, 0.95) });
  if (!fine) return;
  const f = line([x - w / 2, z + d / 2], [x + w / 2, z + d / 2]);
  for (const [u, half, y0, y1] of [[0.5, 0.09, 0, 0.5], [0.2, 0.07, 0.35, 0.65], [0.8, 0.07, 0.35, 0.65]]) {
    p.quad(...[[-1, y0], [1, y0], [1, y1], [-1, y1]].map(([s, v]) => f((u + s * half) * w, y + v * h, 0.1)), WINDOW);
  }
}

export const TIPI = {
  // strada: un piano grigio e liscio fra due cordoli chiari, che attraversa la campagna e passa un ruscello su un ponte di
  // pietra a tre arcate; pini a ombrello sul lato a monte, cippi delle miglia su quello a valle
  strada: model((p, fine) => {
    const RX = 76, ROAD = 8, TOP = 15, HALF = 24;                       // HALF = mezza luce del ponte
    const bend = x => Math.sign(x) * (Math.max(0, Math.abs(x) - HALF - 4) / (RX - HALF)) ** 2;
    const axis = x => -17 * bend(x), run = x => TOP * (1 - smooth((Math.abs(x) - 38) / 38));
    const ground = x => run(x) * smooth((Math.abs(x) - 7) / 19);
    p.land(() => p.within(winding(RX, 6), () => {
      country(p, { rx: RX, axis, level: ground, half: ROAD + 3, wide: almond(RX, 47, ROAD + 5), nx: fine ? 40 : 14, nz: fine ? 9 : 3 });
      brook(p, { half: 5, rz: 46, y: 0.7, n: fine ? 24 : 7 });
    }));
    arches(p, { from: -HALF - 4, to: HALF + 4, z: [-ROAD - 1.6, ROAD + 1.6], openings: [[-HALF + 1, -9.5], [-7, 7], [9.5, HALF - 1]], spring: 4, rise: [5.6, 7, 5.6],
      top: run(0), seg: fine ? 12 : 5, color: STONE, ring: fine ? "#efe0b8" : null, collar: 1.4 });
    if (fine) for (const s of [-1, 1]) for (const z of [-1, 1]) {
      prism(p, [[s * 7, z * (ROAD + 1.6)], [s * 8.25, z * (ROAD + 4.6)], [s * 9.5, z * (ROAD + 1.6)]], 0, 8, { color: STONE, top: "#e6d6ae" });
    }
    // il piano
    const n = fine ? 40 : 14, level = x => run(x);
    ribbon(p, { x0: -RX, x1: RX, n, axis, level, a: -ROAD, b: ROAD, up: 0.5, color: k => shade("#aca79e", fine ? 0.97 + jitter(k * 7) * 0.05 : 1) });
    for (const s of [-1, 1]) {
      ribbon(p, { x0: -RX, x1: RX, n, axis, level, a: s * ROAD, b: s * (ROAD + 1.4), up: 1.1, color: "#e8dcbd", side: fine ? 1.1 : 0 });
      box(p, [-HALF - 4, HALF + 4], [run(0), run(0) + 3.6], s > 0 ? [ROAD + 0.3, ROAD + 1.6] : [-ROAD - 1.6, -ROAD - 0.3], "#e2d2a8");
    }
    p.land(() => { for (const x of [-66, -54, -42, -31, 32, 43, 55, 67]) pine(p, [x, ground(x) * 0.9, axis(x) - ROAD - 6], 25 + jitter(x) * 5, 7.6, fine); });
    for (const x of [-46, 38]) {
      const z = axis(x) + ROAD + 4.5, y = Math.max(0, ground(x) - 0.6);
      box(p, [x - 2, x + 2], [y, y + 1.8], [z - 2, z + 2], "#cfc3a4");
      drum(p, { x, z, n: fine ? 10 : 5, r0: 1.5, r1: 1.35, y0: y + 1.8, y1: y + 10, color: "#f2ead4" });
    }
    if (fine) p.land(() => {
      for (let k = 0; k < 18; k++) {
        const s = k % 2 ? 1 : -1, x = s * (20 + jitter(k * 3) * 38), d = 20 + jitter(k * 5) * 11;
        tree(p, [x, Math.max(0, ground(x) * (1 - smooth((d - ROAD - 3) / 34)) - 0.5), axis(x) + d], 5 + jitter(k * 7) * 4, 2.6, shade("#5f8347", 0.85 + jitter(k * 11) * 0.3));
      }
    });
  }),

  // autostrada: sulla collina di strada, due carreggiate d'asfalto con le strisce, lo spartitraffico verde e i guardrail, che passano
  // il ruscello su un viadotto di cemento a travi; cinque auto e un camion, ognuno nel suo senso di marcia
  autostrada: model((p, fine) => {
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
  }),

  // galleria: un monte di roccia e bosco e, nel suo piede verso sud, il portale di pietra: l'arco buio coi conci, i pilastri, la
  // cornice, i muri d'ala; ne esce una pista di ghiaia fra due cordoli
  galleria: Object.assign(model((p, fine) => {
    const R = 100, FRONT = 46, W = 15, SPRING = 17, PORTAL = "#e0d2ad";
    // quota del monte nel punto (x, z): due cime e i contrafforti; davanti al portale resta la trincea della pista
    const peak = (x, z, cx, cz, h, r) => h * Math.exp(-(((x - cx) / r) ** 2 + ((z - cz) / (r * 0.86)) ** 2));
    const tall = (x, z) => {
      const d = Math.hypot(x, z) / R, ridge = 9 * Math.sin(Math.atan2(x, -z + 8) * 7) * smooth(d * 2.4);
      return Math.max(0, (peak(x, z, -12, -22, 122, 41) + peak(x, z, 38, -6, 62, 30) + peak(x, z, -52, 4, 40, 28) + peak(x, z, 0, 26, 24, 20) + ridge * (1 - d) + 12) * smooth((1 - d) * 3.2));
    };
    const cut = (x, z) => tall(x, z) * (z > FRONT - 11 ? smooth((Math.abs(x) - W - 5 - Math.max(0, z - FRONT) * 0.25) / 16) : 1);
    const rock = (x, y, z) => {
      const bare = smooth((y - 44 + 12 * Math.sin(x / 11 + z / 7)) / 26);
      return mix(woodland(x, y, z), mix("#a39a88", "#cfc6b2", 0.5 + 0.5 * Math.sin(x / 6 - z / 8 + y / 10)), bare);
    };
    const nx = fine ? 60 : 24, nz = fine ? 20 : 7;
    p.land(() => slope(p, { nx, nz, color: rock, at: (i, j) => {
      const a = i / nx * TAU, r = R * (1 - j / nz), x = r * Math.sin(a) - 12 * j / nz, z = r * Math.cos(a) - 22 * j / nz;
      return [x, j ? cut(x, z) : 0, z];
    } }));
    // il portale; dietro la fronte il tetto e i fianchi entrano nel monte
    const wide = W + 10, top = 42;
    p.quad([-wide, top, FRONT - 17], [wide, top, FRONT - 17], [wide, top, FRONT], [-wide, top, FRONT], "#6b8a50");
    for (const s of [-1, 1]) p.quad([s * wide, 0, FRONT - 17], [s * wide, 0, FRONT], [s * wide, top, FRONT], [s * wide, top, FRONT - 17], shade(PORTAL, 0.8));
    arcade(p, line([-wide, FRONT], [wide, FRONT]),
      { n: 1, y0: 0, y1: top, open: W / wide, spring: SPRING, rise: W, seg: fine ? 14 : 7, depth: 3.5, color: PORTAL, low: shade(PORTAL, 0.86),
      dark: "#15110d", floor: "#6d6456" });
    if (fine) {
      const f = line([0, FRONT], [1, FRONT]), n = 13;
      for (let k = 0; k < n; k++) {
        const [a, b] = [k + 0.06, k + 0.94].map(v => Math.PI * v / n), out = k === (n - 1) / 2 ? 6.5 : 4.4, w = k % 2 ? 0.5 : 0.8;
        p.quad(...[[a, W], [b, W], [b, W + out], [a, W + out]].map(([t, r]) => f(-r * Math.cos(t), SPRING + r * Math.sin(t), w)), k % 2 ? "#cbbb91" : "#f1e6c6");
      }
      for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
        box(p, [s * (W + 7) - 2.6, s * (W + 7) + 2.6], [j * 7, j * 7 + 6.5], [FRONT, FRONT + (j % 2 ? 1.6 : 2.1)], j % 2 ? "#d3c49c" : "#ece0bd");
      }
    }
    band(p, line([-wide - 1, FRONT], [wide + 1, FRONT]), { y0: 35, y1: 38, out: 2.6, color: "#efe4c4" });
    box(p, [-wide - 1.5, wide + 1.5], [top, top + 3], [FRONT - 5, FRONT + 2], "#efe4c4");
    for (const s of [-1, 1]) {
      // muro d'ala: si apre verso valle e scende a gradoni
      const steps = fine ? 4 : 2;
      for (let k = 0; k < steps; k++) {
        const [a, b] = [k, k + 1].map(v => v / steps), at = t => [s * (wide - 1 + 13 * t), FRONT - 1 + 27 * t], [q, r] = [at(a), at(b)], h = 30 - 24 * a;
        prism(p, [[q[0], q[1]], [r[0], r[1]], [r[0] + s * 3, r[1]], [q[0] + s * 3, q[1]]], 0, h, { color: shade(PORTAL, 0.94), top: "#efe4c4" });
      }
    }
    // la pista
    const end = 98, road = z => W - 5 + Math.max(0, z - FRONT) * 0.03, edge = [FRONT - 11, end];
    p.quad([-road(edge[0]), 0.9, edge[0]], [road(edge[0]), 0.9, edge[0]], [road(end), 0.9, end], [-road(end), 0.9, end], ["#4e473d", "#4e473d", "#b8ad98", "#b8ad98"]);
    for (const s of [-1, 1]) box(p, s > 0 ? [road(end) - 0.2, road(end) + 1.8] : [-road(end) - 1.8, -road(end) + 0.2], [0, 1.9], [FRONT - 4, end - 1], "#e8dcbd");
    if (fine) p.land(() => {
      for (let k = 0; k < 95; k++) {
        const a = (k * 0.618 % 1) * TAU, r = 62 + jitter(k * 3) * 31, x = r * Math.sin(a), z = r * Math.cos(a), y = cut(x, z);
        if (Math.abs(x) < 42 && z > 0 || y > 52) continue;
        tree(p, [x, y - 1, z], 9 + jitter(k * 5) * 5, 3.4, shade("#4d6e40", 0.85 + jitter(k * 7) * 0.35));
      }
    });
    // il portale, i muri d'ala e la pista: ciò che resta fuori dal versante
  }), { mouth: [[-26, 40], [26, 40], [38, 73], [18, 98], [-18, 98], [-38, 73]] }),

  // canale: acqua ferma fra due sponde murate e la strada alzaia, un ponte di mattoni a schiena d'asino, la casa del
  // guardiano; dalla sponda a valle due bocche con la paratoia mandano l'acqua ai campi, su quella a monte i pioppi
  canale: model((p, fine) => {
    const RX = 84, CUT = 11, BANK = 14, TOP = 7, BRICK = "#b9785a";
    const axis = x => 9 * Math.sin(x / 58), wide = almond(RX, 54, BANK + 14), nx = fine ? 36 : 11;
    const flat = 0.42;                                                    // quota dei campi, in frazioni di quella dell'argine
    // campagna: dall'argine ai campi, poi al bordo
    const rows = fine ? [0, 0.12, 0.24, 0.9, 1] : [0, 0.2, 0.9, 1], fall = [1, fine ? 0.6 : flat, flat, flat, 0].filter((_, k) => fine || k !== 2);
    p.land(() => { for (const s of [-1, 1]) slope(p, { nx, nz: rows.length - 1, color: meadow, at: (i, j) => {
      const x = -RX + 2 * RX * i / nx, d = BANK + 6 + (wide(x) - BANK - 6) * rows[j];
      return [x, TOP * fall[j], axis(x) + s * d];
    } }); });
    const strip = o => ribbon(p, { x0: -RX, x1: RX, n: nx, axis, level: () => 0, ...o });
    strip({ a: -CUT, b: CUT, up: 3.4, color: WATER });
    for (const s of [-1, 1]) {
      const at = (x, d, y) => [x, y, axis(x) + s * d];
      for (let k = 0; k < nx; k++) {
        const [u, v] = [k, k + 1].map(i => -RX + 2 * RX * i / nx);
        p.quad(at(u, CUT, 0), at(v, CUT, 0), at(v, CUT, TOP + 0.6), at(u, CUT, TOP + 0.6), ["#8d7b5e", "#8d7b5e", "#cdbb92", "#cdbb92"]);
      }
      strip({ a: s * CUT, b: s * (CUT + 1.8), up: TOP + 0.6, color: "#e4d6b0" });
      strip({ a: s * (CUT + 1.8), b: s * (BANK + 6), up: TOP + 0.05, color: s > 0 ? "#c9b994" : GRASS });
    }
    // testate del modello: l'argine tagliato
    for (const x of [-RX, RX]) for (const s of [-1, 1]) p.quad([x, 0, axis(x) + s * CUT], [x, 0, axis(x) + s * (BANK + 6)], [x, TOP, axis(x) + s * (BANK + 6)], [x, TOP, axis(x) + s * CUT], "#7d8f55");
    for (const x of [-RX, RX]) p.quad([x, 0, axis(x) - CUT], [x, 0, axis(x) + CUT], [x, 3.4, axis(x) + CUT], [x, 3.4, axis(x) - CUT], shade(WATER, 0.8));
    // campi a strisce: verde, giallo del grano, risaia
    const FIELDS = ["#a9b05a", "#7fa04c", "#c2b463", "#6f97a0", "#8fa851"];
    for (const [s, list] of [[1, [-70, -50, -32, -2, 26, 48, 70]], [-1, [-68, -40, -10, 18, 46, 70]]]) for (let k = 0; k + 1 < list.length; k++) {
      if (s > 0 && (k === 2 || k === 3)) continue;                        // qui passano la strada del ponte e la casa
      const [a, b] = [list[k] + 1.6, list[k + 1] - 1.6], inner = BANK + 6 + 14, outer = x => BANK + 6 + (wide(x) - BANK - 6) * 0.86, y = TOP * flat + 0.35;
      const hue = FIELDS[(k * 2 + (s > 0 ? 3 : 0)) % 5], rowsOf = fine ? 5 : 1;
      for (let j = 0; j < rowsOf; j++) {
        const [u, v] = [j, j + 1].map(i => a + (b - a) * i / rowsOf), near = x => axis(x) + s * inner, far = x => axis(x) + s * Math.max(inner + 1, outer(x));
        p.land(() => p.quad([u, y, near(u)], [v, y, near(v)], [v, y, far(v)], [u, y, far(u)], shade(hue, j % 2 ? 0.9 : 1.02)));
      }
    }
    // bocche irrigue: due spalle, la paratoia di legno con la vite e il fosso verso il bordo
    for (const x of [-50, 26, 48]) {
      const z = axis(x), end = axis(x) + BANK + 6 + (wide(x) - BANK - 6) * 0.9;
      p.quad([x - 1.3, TOP * flat + 0.6, z + BANK + 12], [x + 1.3, TOP * flat + 0.6, z + BANK + 12], [x + 1.3, TOP * flat + 0.6, end], [x - 1.3, TOP * flat + 0.6, end], WATER);
      for (const s of [-1, 1]) box(p, [x + s * 3.4 - 1, x + s * 3.4 + 1], [2, TOP + 7], [z + CUT - 1.4, z + CUT + 1.6], "#d8c79e");
      box(p, [x - 4.8, x + 4.8], [TOP + 7, TOP + 8.4], [z + CUT - 1.8, z + CUT + 2], "#efe2bd");
      p.quad([x - 2.4, 3, z + CUT - 0.6], [x + 2.4, 3, z + CUT - 0.6], [x + 2.4, TOP + 3, z + CUT - 0.6], [x - 2.4, TOP + 3, z + CUT - 0.6], WOOD);
      if (fine) box(p, [x - 0.4, x + 0.4], [TOP + 2, TOP + 11], [z + CUT - 1, z + CUT - 0.2], "#4b4038");
    }
    // il ponte: un arco solo, il piano a schiena d'asino, i parapetti chiari
    p.within(moved(-17, 0, axis(-17), Math.PI / 2 - 0.15), () => {
      const L = 27, W = 6, hump = x => TOP + 8.5 * (1 - smooth(Math.abs(x) / L)) + 0.4, n = fine ? 14 : 6, stop = L - 0.5;
      arches(p, { from: -stop, to: stop, z: [-W, W], base: 0, openings: [[-CUT + 0.5, CUT - 0.5]], spring: 4.2, rise: 8.4, top: hump, seg: fine ? 14 : 6,
        color: BRICK, low: shade(BRICK, 0.7), ring: fine ? "#ecdcb4" : null, collar: 1.3 });
      for (let k = 0; k < n; k++) {
        const [a, b] = [k, k + 1].map(v => -stop + 2 * stop * v / n);
        p.quad([a, hump(a), -W], [b, hump(b), -W], [b, hump(b), W], [a, hump(a), W], "#c4b794");
        for (const s of [-1, 1]) for (const [z, c] of [[s * W, BRICK], [s * (W - 1.2), shade(BRICK, 0.8)]]) p.quad([a, hump(a) - 1.4, z],
          [b, hump(b) - 1.4, z], [b, hump(b) + 3, z], [a, hump(a) + 3, z], c);
        for (const s of [-1, 1]) p.quad([a, hump(a) + 3, s * W], [b, hump(b) + 3, s * W], [b, hump(b) + 3, s * (W - 1.2)], [a, hump(a) + 3, s * (W - 1.2)], "#ecdcb4");
      }
    });
    p.quad(...[[-24, 26], [-14, 26], [-10, 50], [-19, 50]].map(([x, d]) => [x, TOP * flat + 0.4, axis(x) + d]), "#c4b794");
    p.land(() => {
      house(p, [12, TOP * flat, axis(12) + 33], 19, 12, 10, "#e3bd7c", fine);
      for (let k = 0; k < (fine ? 12 : 6); k++) {
        const x = -76 + (k + 0.5) * 152 / (fine ? 12 : 6);
        if (Math.abs(x + 17) > 10) poplar(p, [x, TOP - 0.4, axis(x) - BANK - 3], 25 + jitter(k * 3) * 7, 4.2, fine);
      }
    });
  }),

  // ferrovia: il binario sulla massicciata, che passa una valle su un viadotto di pietra a sei arcate; sopra, tre carrozze;
  // accanto al viadotto il casello
  ferrovia: model((p, fine) => {
    const RX = 86, DEEP = 36, TOP = 34, HALF = 48, BED = 6.5, bays = 6, pier = 3.2;
    const axis = x => -14 * Math.sign(x) * (Math.max(0, Math.abs(x) - HALF - 6) / (RX - HALF)) ** 2;
    const run = x => TOP - 13 * smooth((Math.abs(x) - 52) / 38);
    const ground = x => run(x) * smooth((Math.abs(x) - 10) / 42) ** 1.3 * smooth((RX - Math.abs(x)) / 24 + 0.001);
    p.land(() => p.within(winding(RX, 7), () => {
      country(p, { rx: RX, axis, level: ground, half: BED + 3, wide: almond(RX, DEEP, BED + 8), nx: fine ? 44 : 14, nz: fine ? 8 : 3, color: woodland });
      brook(p, { half: 5, rz: DEEP - 1, y: 0.8, n: fine ? 24 : 6 });
    }));
    const bay = 2 * HALF / bays, openings = Array.from({ length: bays }, (_, k) => [-HALF + k * bay + pier / 2, -HALF + (k + 1) * bay - pier / 2]);
    const stop = RX - 6;
    arches(p, { from: -HALF - 8, to: HALF + 8, z: [-BED, BED], openings, spring: 21, rise: (bay - pier) / 2, top: TOP, seg: fine ? 12 : 4, color: STONE, ring: fine ? "#efe0b8" : null, collar: 1.3 });
    for (const s of [-1, 1]) {
      const f = s > 0 ? line([-HALF - 8, BED], [HALF + 8, BED]) : line([HALF + 8, -BED], [-HALF - 8, -BED]);
      band(p, f, { y0: TOP - 1.6, y1: TOP + 0.2, out: 1.1, color: "#efe0b8" });
      if (fine) for (let k = 0; k <= bays; k++) {                         // lesene delle pile e fascia dell'imposta
        const x = -HALF + k * bay, z = s > 0 ? [BED, BED + 1.2] : [-BED - 1.2, -BED];
        box(p, [x - pier / 2, x + pier / 2], [0, 20.4], z, shade(STONE, 0.95), { low: shade(STONE, 0.65), top: "#efe0b8" });
      }
    }
    // rilevato di pietrisco, tratti d'argine fuori dal viadotto, traverse e rotaie
    const along = { x0: -stop, x1: stop, axis, level: run };
    ribbon(p, { ...along, n: fine ? 44 : 16, a: -BED, b: BED, up: 0.2, color: "#a3998a" });
    for (const s of [-1, 1]) for (let k = 0; k < (fine ? 6 : 3); k++) for (const d of [-1, 1]) {
      const [u, v] = [k, k + 1].map(i => s * (HALF + 8 + (stop - HALF - 8) * i / (fine ? 6 : 3))),
        foot = x => [x, Math.max(0, Math.min(run(x), ground(x)) - 0.5), axis(x) + d * (BED + 3)], rim = x => [x, run(x) + 0.2, axis(x) + d * BED];
      p.quad(foot(u), foot(v), rim(v), rim(u), "#7f8d58");
    }
    for (const s of [-1, 1]) p.quad(...[[-BED - 3, 0], [BED + 3, 0], [BED, 1], [-BED, 1]].map(([d, h]) => [s * stop, h ? run(stop) + 0.2 : 0, axis(s * stop) + d]), "#7f8d58");
    const ties = fine ? 72 : 30;
    for (let k = 0; k < ties; k++) {
      const x = -stop + (k + 0.5) * 2 * stop / ties, y = run(x), z = axis(x), w = fine ? 0.62 : 1.1;
      p.quad([x - w, y + 0.55, z - 4.6], [x + w, y + 0.55, z - 4.6], [x + w, y + 0.55, z + 4.6], [x - w, y + 0.55, z + 4.6], "#574434");
      if (fine) p.quad([x - w, y, z + 4.6], [x + w, y, z + 4.6], [x + w, y + 0.55, z + 4.6], [x - w, y + 0.55, z + 4.6], "#43352a");
    }
    for (const d of [-2.6, 2.6]) ribbon(p, { ...along, n: fine ? 44 : 16, a: d - 0.42, b: d + 0.42, up: 1.3, color: "#c3c6cb", side: fine ? 0.8 : 0 });
    // tre carrozze uguali, senza motrice in vista: vanno bene per ogni epoca
    for (let k = 0; k < 3; k++) {
      const [a, b] = [-34 + k * 23.4, -34 + k * 23.4 + 22], y = TOP + 1.3, red = "#93392c", z = 3.9;
      if (fine) for (const x of [a + 4, a + 7, b - 7, b - 4]) for (const s of [-1, 1]) drum2(p, x, y + 1.3, s * 2.9, 1.3);
      box(p, [a + 0.6, b - 0.6], [y + 1.4, y + 2.6], [-z + 0.6, z - 0.6], "#3a3532");
      box(p, [a, b], [y + 2.6, y + 9], [-z, z], red, { top: null });
      for (const s of [-1, 1]) {
        p.quad([a, y + 5, s * (z + 0.08)], [b, y + 5, s * (z + 0.08)], [b, y + 7.9, s * (z + 0.08)], [a, y + 7.9, s * (z + 0.08)], "#eadfba");
        for (let j = 0; j < (fine ? 7 : 3); j++) {
          const n = fine ? 7 : 3, x = a + (j + 0.5) * 22 / n, w = 22 / n * 0.33;
          p.quad([x - w, y + 5.4, s * (z + 0.16)], [x + w, y + 5.4, s * (z + 0.16)], [x + w, y + 7.6, s * (z + 0.16)], [x - w, y + 7.6, s * (z + 0.16)], "#2f3a40");
        }
      }
      // tetto bombato
      const arcOf = [[-z - 0.4, 9], [-z * 0.6, 10.5], [z * 0.6, 10.5], [z + 0.4, 9]];
      for (let j = 0; j < 3; j++) p.quad([a - 0.3, y + arcOf[j][1], arcOf[j][0]], [b + 0.3, y + arcOf[j][1], arcOf[j][0]],
        [b + 0.3, y + arcOf[j + 1][1], arcOf[j + 1][0]], [a - 0.3, y + arcOf[j + 1][1], arcOf[j + 1][0]], j === 1 ? "#8b8880" : "#77746d");
      for (const x of [a, b]) p.quad(...arcOf.map(([d, h]) => [x, y + h, d]), red);
    }
    p.land(() => {
      house(p, [64, ground(64) - 1.5, axis(64) + 19], 13, 9, 10, "#d9a56e", fine);
      if (fine) for (let k = 0; k < 40; k++) {
        const s = k % 2 ? 1 : -1, x = s * (16 + jitter(k * 3) * 56), side = k % 4 < 2 ? 1 : -1, w = almond(RX, DEEP, BED + 8)(x), t = 0.2 + jitter(k * 5) * 0.55;
        if (side > 0 && Math.abs(x - 64) < 14) continue;
        tree(p, [x, Math.max(0, ground(x) * (1 - smooth(t)) - 0.6), axis(x) + side * (BED + 3 + (w - BED - 3) * t)], 7 + jitter(k * 7) * 4, 3, shade("#54764a", 0.85 + jitter(k * 11) * 0.35));
      }
    });
  }),
};

// Ruota con l'asse lungo z: un disco scuro da una parte e dall'altra del centro (x, y, z).
function drum2(p, x, y, z, r) {
  const at = k => [x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3), z + Math.sign(z) * 0.2];
  for (let k = 1; k < 5; k++) p.tri(at(0), at(k), at(k + 1), "#2d2a29");
}
