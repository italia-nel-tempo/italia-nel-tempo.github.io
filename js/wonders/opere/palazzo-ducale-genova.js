// La facciata bianca a colonne binate con le statue in cima, fra le due ali sulla piazza, la torre Grimaldina e il fianco dipinto.
import { band, box, columns, faces, line, pane, roof, shade, wall, work, WINDOW } from "../parts.js";
import { arched, casement } from "../parts-chiese.js";

const WHITE = "#e9e5da", GREY = "#b9b7ae", CREAM = "#e6dcc3", YELLOW = "#e7cf98", PINK = "#d79483", ROOF = "#a8917a";
const STONE = "#ada594", BRICK = "#95604c", SHUTTER = "#4c5d4a";

export default work("palazzo-ducale-genova", {
  larghezza_m: 112.4, profondita_m: 75.6, altezza_m: 40, coppie_colonne: 8, facciata_m: 48.5,
}, (p, fine, form) => {
  const lip = 0.7, X = form.larghezza_m / 2, Z = form.profondita_m / 2, H = form.altezza_m;
  const x1 = X - lip, z0 = -Z + lip, z1 = Z - lip, court = -4.7;
  const low = c => ({ low: shade(c, 0.74), top: null });
  // corpo del palazzo: gronda con cornice e tetto a padiglione
  const block = (a, b, c, d, h, color, axis) => {
    box(p, [a, b], [0, h], [c, d], color, low(color));
    box(p, [a - lip, b + lip], [h - 0.8, h], [c - lip, d + lip], shade(color, 1.05), { low: shade(color, 0.7), top: shade(ROOF, 0.9) });
    roof(p, [a, b], [c, d], [h + 0.05, h + 3.6], { axis, hip: Math.min(8, (axis === "x" ? d - c : b - a) / 2), color: ROOF });
  };
  block(-x1, x1, z0, court - lip, 25, CREAM, "x");
  block(-x1, -28, court - lip, 16, 21, CREAM, "x");
  block(-27.4, -10.7, court, z1, 22, CREAM, "z");
  block(39.2, x1, court, z1, 22, CREAM, "z");

  // finestre delle ali e dei fianchi, con le persiane
  const rows = (f, n, ys, color = SHUTTER) => { for (let k = 0; k < n; k++) for (const y of ys) casement(p, f, (k + 0.5) * f.span / n, 0.75, y, y + 2.6, { color, frame: WHITE }); };
  const inner = [line([-10.7, z1], [-10.7, court]), line([39.2, court], [39.2, z1])];
  if (fine) {
    for (const f of inner) rows(f, 9, [2.5, 9, 16]);
    rows(line([-x1, z0], [-x1, 16]), 10, [10, 16.5], WINDOW);
    rows(line([x1, z0], [-x1, z0]), 20, [7, 13, 19], WINDOW);
  } else for (const f of inner) rows(f, 4, [9]);
  // loggia medievale a sesto acuto sul fianco di ponente
  const west = line([-x1, z0], [-x1, 16]);
  for (let k = 0; k < (fine ? 7 : 2); k++) arched(p, west, (k + 0.5) * west.span / (fine ? 7 : 2), 2.6, 1, 4.6, { rise: 2.8, keen: true, color: "#3a3028", seg: fine ? 5 : 2 });

  // fianco su piazza De Ferrari: due ordini dipinti a lesene rosa e grigie, tre porte
  const side = line([x1, z1], [x1, z0]), bays = fine ? 17 : 7, step = side.span / bays;
  wall(p, side, { y0: 0, y1: 24.2, w: 0.05, color: YELLOW, low: shade(YELLOW, 0.82) });
  wall(p, side, { y0: 11.6, y1: 12.8, w: 0.12, color: CREAM });
  for (let k = 0; k <= bays; k++) {
    const u = Math.max(0.6, Math.min(side.span - 0.6, k * step));
    for (const [y0, y1] of [[1, 11.4], [13, 22.6]]) {
      pane(p, side, u, 0.55, y0, y1, PINK, 0.14);
      if (fine && k < bays) pane(p, side, u + step / 2, step * 0.22, y0 + 0.4, y1 - 0.4, "#cfc9bd", 0.1);
    }
  }
  for (let k = 0; k < bays; k++) {
    const u = (k + 0.5) * step, door = Math.abs(k - (bays - 1) / 2) <= 1;
    if (door) pane(p, side, u, 1.2, 0, 5, "#3b332b", 0.2); else pane(p, side, u, 0.8, 3, 6.8, WINDOW, 0.18);
    pane(p, side, u, 0.8, 14.5, 18.8, WINDOW, 0.18);
    if (fine) { pane(p, side, u, 0.7, 8.4, 9.9, WINDOW, 0.18); pane(p, side, u, 0.7, 20.4, 21.8, WINDOW, 0.18); }
  }

  // facciata neoclassica in fondo alla piazza: due ordini di colonne binate, balaustre, attico con le statue
  const a = -10.7, b = a + form.facciata_m + 1.4, mid = (a + b) / 2, front = court + 0.4;
  box(p, [a, b], [0, 31], [court - 9, front], GREY, { low: shade(GREY, 0.78), top: shade(ROOF, 0.9) });
  box(p, [a + 7, b - 7], [31, 32.6], [court - 5, front], WHITE, { low: shade(WHITE, 0.72) });
  const f = line([a, front], [b, front]), half = form.facciata_m / 2, pairs = [-21.6, -15.6, -9.3, -3.2, 3.2, 9.3, 15.6, 21.6];
  const u = x => f.span / 2 + x * half / 24.25;
  for (const [y0, y1] of [[12.6, 14.2], [24.4, 25.8], [30.4, 31.4]]) {
    band(p, f, { y0, y1, out: 2, color: WHITE });
    if (fine) for (let x = -23.4; x <= 23.5; x += 1.3) pane(p, f, u(x), 0.25, y0 + 0.5, y1 - 0.15, GREY, 2.02);
  }
  for (const x of pairs.slice(0, form.coppie_colonne)) for (const s of fine ? [-1.15, 1.15] : [0]) {
    columns(p, f, { u0: u(x + s), u1: u(x + s) + 1, n: 1, y0: 0, y1: 12.6, r: fine ? 0.72 : 1.6, w: 1.1, sides: fine ? 7 : 3, color: WHITE });
    columns(p, f, { u0: u(x + s), u1: u(x + s) + 1, n: 1, y0: 14.2, y1: 24.4, r: fine ? 0.62 : 1.5, w: 1, sides: fine ? 7 : 3, color: WHITE });
  }
  for (const x of pairs) {
    if (!fine) { pane(p, f, u(x), 1.1, 25.8, 30.4, WHITE, 0.3); continue; }
    pane(p, f, u(x), 1.2, 25.8, 30.4, WHITE, 0.2);
    pane(p, f, u(x), 0.45, 26.6, 29.4, "#fbf8ef", 0.35);
    box(p, [mid + x - 1, mid + x + 1], [31.4, 32.4], [front - 0.4, front + 1.2], WHITE);
  }
  // sei finestre per piano fra le coppie, il portone ad arco
  for (const x of [-18.6, -12.4, -6.2, 6.2, 12.4, 18.6]) {
    casement(p, f, u(x), 1.15, 16, 21.2, { frame: WHITE, color: "#57616a", w: 0.2 });
    if (fine) casement(p, f, u(x), 1.15, 3.2, 8.2, { frame: WHITE, color: "#4a453f", w: 0.2 });
    if (fine) { pane(p, f, u(x), 1, 9.4, 11.2, "#4a453f", 0.2); pane(p, f, u(x), 0.9, 27, 29.6, "#57616a", 0.2); }
  }
  casement(p, f, u(0), 1.15, 16, 21.2, { frame: WHITE, color: "#57616a", w: 0.2 });
  arched(p, f, u(0), 2.6, 0, 7.6, { color: "#2f2822", seg: fine ? 7 : 3, w: 0.2 });
  // trofei e stemma in cima
  for (const x of fine ? [-21.6, -15.6, -9.3, -3.2, 3.2, 9.3, 15.6, 21.6] : [-15.6, 15.6]) {
    const cx = mid + x;
    p.tri([cx - 1.4, 32.4, front + 0.4], [cx + 1.4, 32.4, front + 0.4], [cx, 34.8, front + 0.4], WHITE);
  }
  p.tri([mid - 3.4, 32.6, front], [mid + 3.4, 32.6, front], [mid, 37, front], WHITE);

  // testate delle ali, a imitazione della facciata: due ordini di colonne
  for (const [l, r] of [[-27.4, -10.7], [39.2, x1]]) {
    const g = line([l, z1], [r, z1]);
    band(p, g, { y0: 11.4, y1: 12.8, out: lip, color: WHITE });
    for (const t of fine ? [0.07, 0.17, 0.45, 0.55, 0.83, 0.93] : [0.1, 0.9]) for (const [y0, y1] of [[0, 11.4], [12.8, 21.2]]) {
      columns(p, g, { u0: t * g.span, u1: t * g.span + 1, n: 1, y0, y1, r: 0.5, w: 0.18, sides: fine ? 5 : 3, half: false, color: WHITE });
    }
    for (const t of [0.31, 0.69]) for (const y of [3, 15]) casement(p, g, t * g.span, 1.1, y, y + 4.6, { frame: WHITE });
  }

  // torre Grimaldina: pietra sotto gli archetti, mattoni sopra, terrazza con la balaustra
  const tx = -37.3, tz = 9.8, R = 4;
  box(p, [tx - R, tx + R], [0, 31.6], [tz - R, tz + R], STONE, low(STONE));
  box(p, [tx - R - 0.5, tx + R + 0.5], [31.6, 33], [tz - R - 0.5, tz + R + 0.5], shade(STONE, 1.08), { low: shade(STONE, 0.55) });
  box(p, [tx - R + 0.15, tx + R - 0.15], [33, 38.4], [tz - R + 0.15, tz + R - 0.15], BRICK, low(BRICK));
  box(p, [tx - R - 0.6, tx + R + 0.6], [38.4, 39], [tz - R - 0.6, tz + R + 0.6], WHITE, { low: shade(WHITE, 0.65) });
  for (const g of faces([tx - R, tx + R], [tz - R, tz + R])) {
    arched(p, g, R, 1.15, 33.8, 36.2, { color: "#2b211b", seg: fine ? 5 : 2, w: 0.1 });
    for (const s of fine ? [-1, 1] : [0]) arched(p, g, R + s * 0.75, fine ? 0.5 : 1, 25, 27.8, { color: "#2b211b", seg: fine ? 3 : 2 });
    for (let k = 0; k < (fine ? 5 : 2); k++) {
      const v = (k + 0.5) * 2 * R / (fine ? 5 : 2);
      pane(p, g, v, 0.35, 39, H - 0.25, WHITE, 0.4);
      if (fine) arched(p, g, v, 0.45, 30.4, 31.1, { color: shade(STONE, 0.6), seg: 3, w: 0.06 });
    }
    band(p, g, { y0: H - 0.3, y1: H, out: 0.55, color: WHITE });
  }
}, { turned: true });
