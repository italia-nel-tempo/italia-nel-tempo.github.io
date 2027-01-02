// viadotto-polcevera: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, WATER, WINDOW, along, beam, box, lerp, line, moved, oval, pane, prism, roof, round, steps, strut, work,
} from "../parts.js";


// Viadotto Polcevera com'era prima del 2018: la pila 9, la più vicina al torrente, fino a metà delle travi tampone che la uniscono alle
// vicine. Due antenne ad A ai lati della strada, il cavalletto che si apre a V sotto l'impalcato e quattro grossi stralli di cemento.
export default work("viadotto-polcevera", {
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
}, { turned: true });
