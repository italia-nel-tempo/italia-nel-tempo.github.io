// ponte-di-castelvecchio: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  STONE, WINDOW, along, archway, at, band, beam, line, mix, moved, oval, pane, plate, prism, profile, river, round,
  shade, slab, voussoirs, wall, work,
} from "../parts.js";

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


// Ponte di Castelvecchio: tre arcate ribassate che calano dal castello alla riva di fronte, ghiere di pietra bianca e muri di mattoni coi
// merli a coda di rondine, le due pile alzate a torrione e il mastio alla testa verso la città. A sud del modello sta il lato a valle.
export default work("ponte-di-castelvecchio", {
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
}, { turned: true });
