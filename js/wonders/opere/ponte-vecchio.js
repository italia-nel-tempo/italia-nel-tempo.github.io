// ponte-vecchio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  DARK, NEAR, STONE, TAU, TILE, WATER, WINDOW, arches, box, drum, jitter, line, moved, pane, prism, ring, roof, round,
  shade, wall, work,
} from "../parts.js";


// Ponte Vecchio: tre archi ribassati, le botteghe a sbalzo sui due lati, la piazzetta aperta al centro e il corridoio
// vasariano sopra le botteghe a monte. A sud del modello sta il lato a valle.
export default work("ponte-vecchio", {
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
}, { turned: true });
