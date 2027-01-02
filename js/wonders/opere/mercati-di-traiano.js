// Mercati di Traiano: il grande emiciclo di mattoni, botteghe ad arco sotto e una fila fitta di finestre sopra, con le terrazze e
// il corpo alto a finestre dietro.
import { arc, arcade, box, pane, roof, shade, work } from "../parts.js";

const BRICK = "#c98b68", OLD = "#bd9278", PALE = "#d9a079", STONE = "#dbd0b9", DARK = "#3b2b22", PAVE = "#9b9184", RED = "#a4624b";
// centro del giro dell'emiciclo
const ZC = 24;

export default work("mercati-di-traiano", {
  diametro_m: 61, larghezza_m: 78, profondita_m: 52, altezza_m: 30, arcate_terra: 11, finestre_emiciclo: 25,
}, (p, fine, m) => {
  const R = m.diametro_m / 2, W = m.larghezza_m / 2, H = m.altezza_m, BACK = ZC + 2 - m.profondita_m;
  const G = 6.6, TOP = 12.6, n = fine ? 22 : 8;
  // punto del giro di raggio r all'angolo a (0 = il fondo dell'esedra); w verso il centro
  const spot = (r, a, y) => [r * Math.sin(a), y, ZC - r * Math.cos(a)];
  const curve = (r, from = -Math.PI / 2, to = Math.PI / 2) =>
    Object.assign((u, y, w = 0) => spot(r - w, from + u / r, y), { span: r * (to - from) });
  const strip = (r0, r1, from, to, y, color, steps) => {
    for (let k = 0; k < steps; k++) {
      const [a, b] = [from + (to - from) * k / steps, from + (to - from) * (k + 1) / steps];
      p.quad(spot(r0, a, y), spot(r0, b, y), spot(r1, b, y), spot(r1, a, y), color);
    }
  };
  const cornice = (f, y0, y1, out, color, steps) => {
    for (let k = 0; k < steps; k++) {
      const [a, b] = [f.span * k / steps, f.span * (k + 1) / steps];
      p.quad(f(a, y0, out), f(b, y0, out), f(b, y1, out), f(a, y1, out), color);
      p.quad(f(a, y1, out), f(b, y1, out), f(b, y1, 0), f(a, y1, 0), shade(color, 1.1));
    }
  };
  // l'emiciclo: botteghe al piano terra, finestre al primo piano
  const front = curve(R), bay = front.span / m.arcate_terra;
  if (fine) {
    arcade(p, front, { n: m.arcate_terra, y0: 0, y1: G, open: 0.5, spring: 3.4, rise: 1.5, seg: 6, depth: 1.4, color: BRICK, low: shade(BRICK, 0.74) });
    for (let k = 0; k < m.arcate_terra; k++) {
      const u = (k + 0.5) * bay;
      for (const d of [-1, 1]) pane(p, front, u + d * bay * 0.29, 0.28, 0, 3.4, STONE, 0.07);
      pane(p, front, u, bay * 0.32, 3.15, 3.55, STONE, 0.09);
    }
  } else arcade(p, front, { n: m.arcate_terra, y0: 0, y1: G, open: 0.5, spring: 4, color: BRICK, low: shade(BRICK, 0.74) });
  cornice(front, G - 0.1, G + 0.55, 0.6, STONE, n);
  const win = m.finestre_emiciclo, step = front.span / win;
  arcade(p, front, { n: win, y0: G + 0.55, y1: TOP - 0.5, open: 0.5, sill: G + 1.1, spring: G + 3.6, rise: fine ? 0.95 : 0, seg: 4, depth: fine ? 0.7 : 0,
    color: PALE, low: shade(PALE, 0.86) });
  if (fine) for (let k = 0; k <= win; k++) {
    // lesene fra le finestre e i frontoncini, a punta e tondi, a gruppi
    const u = Math.min(front.span - 0.2, Math.max(0.2, k * step));
    pane(p, front, u, 0.22, G + 0.9, G + 4.6, shade(BRICK, 0.82), 0.12);
    pane(p, front, u, 0.32, G + 4.4, G + 4.75, STONE, 0.15);
    if (k < win && k % 3 !== 2) {
      const c = u + step / 2 - (k ? 0 : 0.2), y = G + 4.7;
      if (k % 3) for (let i = 0; i < 4; i++) {
        const q = arc(c - 1.25, c + 1.25, y, 0.75, 4);
        p.tri(front(c, y, 0.14), front(...q[i], 0.14), front(...q[i + 1], 0.14), STONE);
      } else p.tri(front(c - 1.3, y, 0.14), front(c + 1.3, y, 0.14), front(c, y + 0.85, 0.14), STONE);
    }
  }
  cornice(front, TOP - 0.5, TOP + 0.2, 0.55, shade(STONE, 0.94), n);
  // la terrazza sopra l'emiciclo e la via Biberatica
  strip(R - 0.5, R + 4, -Math.PI / 2, Math.PI / 2, TOP + 0.2, RED, n);
  strip(R + 4, R + 6, -Math.PI / 2, Math.PI / 2, TOP + 0.2, PAVE, n);
  if (fine) cornice(curve(R + 4), TOP + 0.2, TOP + 0.9, 0, shade(OLD, 0.9), n);
  // dietro, la via fino al muro curvo che scende a terra
  strip(R + 6, R + 8.6, -Math.PI / 2, Math.PI / 2, TOP + 0.2, PAVE, n);
  const out = curve(R + 8.6), seen = (u, y, w = 0) => out(u, y, -w), parts = fine ? 16 : 6;
  for (let k = 0; k < parts; k++) {
    const [a, b] = [out.span * k / parts, out.span * (k + 1) / parts];
    p.quad(out(a, 0), out(b, 0), out(b, TOP + 0.2), out(a, TOP + 0.2), [shade(OLD, 0.7), shade(OLD, 0.7), OLD, OLD]);
    if (k % 2 === 0) for (const y of fine ? [2.5, 8] : [8]) pane(p, seen, (a + b) / 2, 0.8, y, y + 2, DARK, 0.06);
  }
  // sui due lati, le botteghe sulla via
  for (const [from, to, tall] of [[-Math.PI / 2, -0.72, 18.4], [0.66, Math.PI / 2, 20]]) {
    const f = curve(R + 6, from, to), bays = fine ? 5 : 3;
    arcade(p, f, { n: bays, y0: TOP + 0.2, y1: tall, open: 0.5, spring: TOP + 3.2, rise: 1.1, seg: fine ? 4 : 2, depth: fine ? 0.8 : 0, color: OLD });
    strip(R + 6, R + 8.6, from, to, tall, shade(RED, 0.95), bays);
    const back = curve(R + 8.6, from, to);
    for (let k = 0; k < bays; k++) {
      const [a, b] = [back.span * k / bays, back.span * (k + 1) / bays];
      p.quad(back(a, TOP + 0.2), back(b, TOP + 0.2), back(b, tall), back(a, tall), OLD);
    }
    for (const u of [0, f.span]) p.quad(f(u, 0, 0), f(u, 0, -3), f(u, tall, -3), f(u, tall, 0), shade(OLD, 0.85));
  }
  // il corpo centrale: alto, con le finestre a file, e a fianco l'ala più vecchia e più chiara
  const storeys = (x0, x1, z0, z1, y1, color, cols, rows) => {
    box(p, [x0, x1], [0, y1], [z0, z1], color, { low: shade(color, 0.72), top: null });
    roof(p, [x0, x1], [z0, z1], [y1, y1 + 1.8], { hip: 1.5, color: "#a87a62", wall: color });
    const faces = [[(u, y, w = 0) => [x0 + u, y, z1 + w], x1 - x0, cols], [(u, y, w = 0) => [x1 - u, y, z0 - w], x1 - x0, cols],
      [(u, y, w = 0) => [x1 + w, y, z1 - u], z1 - z0, 2], [(u, y, w = 0) => [x0 - w, y, z0 + u], z1 - z0, 2]];
    for (const [f, span, count] of faces) for (const [i, y] of rows.entries()) for (let k = 0; k < (fine ? count : Math.ceil(count / 2)); k++) {
      const u = span * (k + 0.5) / (fine ? count : Math.ceil(count / 2));
      if (fine) pane(p, f, u, 0.85, y - 0.25, y + 2.15, STONE, 0.05);
      pane(p, f, u, fine ? 0.62 : 0.9, y, y + (fine ? 1.9 : 2), i ? DARK : shade(DARK, 1.2), 0.1);
    }
  };
  const FACE = ZC - R - 8;
  storeys(-14, 7, BACK, FACE + 1, H - 1.8, BRICK, 6, [18.4, 22.6, 25.3]);
  storeys(7, 19, BACK + 1.5, FACE, H - 4, OLD, 4, [18.4, 22.4]);
  // le botteghe al piede del corpo alto, la loro cornice e i due corpi più bassi a gradoni ai fianchi
  const street = (u, y, w = 0) => [-14 + u, y, FACE + 1 + w];
  arcade(p, Object.assign(street, { span: 33 }), { n: fine ? 7 : 4, y0: TOP + 0.2, y1: 17.4, w: 0.12, open: 0.55, spring: 15.3, rise: fine ? 1.1 : 0, seg: 4,
    color: PALE });
  if (fine) cornice(street, 17.4, 17.9, 0.6, STONE, 1);
  storeys(-23, -14, BACK + 4, FACE + 2, 20.5, PALE, 3, [14.6, 17.6]);
  storeys(19, 25, BACK + 5, FACE + 3, 18, BRICK, 2, [14.6]);
  // le due sale ai capi dell'emiciclo
  for (const [s, tall] of [[-1, 13.8], [1, 15.6]]) {
    const [x0, x1] = s < 0 ? [-W, -R - 1.4] : [R + 1.4, W], z1 = ZC + 2, z0 = ZC - 12;
    box(p, [x0, x1], [0, tall], [z0, z1], BRICK, { low: shade(BRICK, 0.72), top: shade(RED, 0.9) });
    if (fine) box(p, [x0, x1], [tall - 0.6, tall + 0.3], [z1 - 0.7, z1], shade(STONE, 0.9), { low: shade(STONE, 0.65) });
    // il pilone che chiude il capo dell'emiciclo
    box(p, s < 0 ? [x1, -R + 0.2] : [R - 0.2, x0], [0, TOP + 0.2], [ZC - 1, ZC + 0.4], BRICK, { low: shade(BRICK, 0.72) });
    const south = (u, y, w = 0) => [x0 + u, y, z1 + w], side = (u, y, w = 0) => [s * W + s * w, y, s > 0 ? z1 - u : z0 + u];
    for (const [f, span, count] of [[south, x1 - x0, 2], [side, z1 - z0, 3]]) for (let k = 0; k < count; k++) for (const [y0, y1] of [[0, 4.2], [6.6, 10.4]]) {
      pane(p, f, span * (k + 0.5) / count, span / count * 0.27, y0, y1, DARK, 0.06);
      if (fine) pane(p, f, span * (k + 0.5) / count, span / count * 0.34, y1, y1 + 0.45, STONE, 0.08);
    }
  }
}, { turned: true });
