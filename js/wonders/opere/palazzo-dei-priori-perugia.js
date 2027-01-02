// palazzo-dei-priori-perugia: il lungo palazzo di pietra chiara merlato, con le file di trifore, il lato corto sulla piazza
// col portale, il grifo e il leone, la scalea a ventaglio e la loggia, e la torre campanaria dietro. I pezzi sono in parts.js.
import { box, faces, light, line, pane, plate, prism, roof, shade, wall, band, work } from "../parts.js";
import { crenels } from "../parts-castelli.js";

export default work("palazzo-dei-priori-perugia", {
  larghezza_m: 30.5, profondita_m: 100, palazzo_lungo_m: 89, facciata_alta_m: 26, altezza_m: 40, trifore_facciata: 5, trifore_corso: 19,
}, (p, fine, m) => {
  const STONE = "#d8cfc0", PALE = "#e8e0d2", ROSE = "#c7a293", DARK = "#4a3b33", TILE = "#a56a52", BRICK = "#c0825a", BRONZE = "#4f7363";
  // in pianta: il palazzo dietro, la scalea davanti
  const X = m.larghezza_m / 2 - 0.5, Z1 = m.profondita_m / 2 - (m.profondita_m - m.palazzo_lungo_m), Z0 = Z1 - m.palazzo_lungo_m;
  const H = m.facciata_alta_m, WALL = H - 1.6, body = faces([-X, X], [Z0, Z1]);

  for (const f of body) wall(p, f, { y0: 0, y1: WALL, color: STONE, low: shade(STONE, 0.78) });
  plate(p, [[-X, Z1], [X, Z1], [X, Z0], [-X, Z0]], WALL, shade(TILE, 0.9));
  roof(p, [-X + 2.5, X - 2.5], [Z0 + 2.5, Z1 - 2.5], [WALL, WALL + 1.4], { axis: "z", hip: 4, color: TILE });
  // cornici, fregio di archetti e merli
  for (const f of body) {
    const n = Math.round(f.span / 2.4);
    band(p, f, { y0: 10.4, y1: 10.8, out: 0.25, color: PALE });
    band(p, f, { y0: 16.2, y1: 16.6, out: 0.25, color: PALE });
    band(p, f, { y0: WALL - 1.3, y1: WALL, out: 0.45, color: shade(ROSE, 1.08) });
    if (fine) for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, f.span / n * 0.32, WALL - 2.1, WALL - 1.35, shade(ROSE, 0.9), 0.06);
    crenels("guelfi", p, f, { n: fine ? n : Math.round(n / 2.5), y: WALL, h: H - WALL, w: 0.45, color: PALE, plain: !fine });
  }

  // trifora: cornice a cuspide, vetro a sesto acuto, due colonnine
  const trifora = (f, u, half, sill, spring, cusp = true) => {
    light(p, f, u, half, sill, spring, { rise: half * 1.15, keen: true, color: DARK, frame: fine ? ROSE : null, edge: 0.38, seg: fine ? 4 : 2, lift: 0.4 });
    if (!fine) return;
    if (cusp) {
      const top = spring + half * 1.15;
      for (const s of [-1, 1]) p.quad(f(u + s * (half + 0.45), spring + 0.5, 0.24), f(u, top + 1.25, 0.24), f(u, top + 0.85, 0.24), f(u + s * (half + 0.15), spring + 0.45, 0.24), PALE);
    }
    for (const d of [-1, 1]) pane(p, f, u + d * half / 3, 0.08, sill, spring + half * 0.35, PALE, 0.28);
  };
  const { s, w } = body;
  // facciata sulla piazza: cinque trifore grandi e due finestrelle, il portale fra due finestre, il grifo e il leone
  [-10.8, -6.3, -1.8, 5.6, 10.4].slice(0, m.trifore_facciata).forEach(x => trifora(s, x + X, 1.5, 17.1, 20.4));
  for (const x of [2, 13.2]) light(p, s, x + X, 0.55, 20.6, 21.8, { color: DARK, frame: PALE, edge: 0.2 });
  light(p, s, X - 4.5, 1.9, 5.2, 9.3, { rise: 2.6, keen: true, color: "#6b4a33", frame: PALE, edge: 1, seg: 6 });
  for (const x of [-10.2, 1.4]) trifora(s, x + X, 1.15, 6.6, 8.8, false);
  light(p, s, X + 9.6, 0.9, 7.4, 9.4, { color: DARK, frame: PALE });
  for (const [x, k] of [[-7, 1], [-2, 0.85]]) {
    box(p, [x - 0.25, x + 0.25], [11.6, 12.1], [Z1, Z1 + 1.1], PALE);
    box(p, [x - 0.9, x + 0.9], [12.1, 13.1 + k * 0.3], [Z1 + 0.4, Z1 + 1], BRONZE, { top: BRONZE });
    box(p, [x - 0.9, x - 0.35], [13.1, 14.4 * k + 2], [Z1 + 0.4, Z1 + 0.9], shade(BRONZE, 1.1));
  }

  // lato del corso (a sinistra di chi guarda la facciata): 19 trifore in alto, dieci finestre al primo piano, botteghe
  const n = m.trifore_corso, step = w.span / (n + 0.4);
  for (let k = 0; k < n; k++) trifora(w, (k + 0.7) * step, 1.4, 17.1, 20.4);
  for (let k = 0; k < 10; k++) {
    trifora(w, (k + 0.5) * w.span / 10, 1.65, 11.5, 14.1, false);
    light(p, w, (k + 0.5) * w.span / 10, 1.5, 0, 3.2, { rise: 1.4, color: DARK, frame: fine ? PALE : null, edge: 0.4, seg: fine ? 4 : 2 });
    if (fine) light(p, w, (k + 0.5) * w.span / 10, 0.8, 6.4, 8.6, { color: DARK, frame: PALE, edge: 0.2 });
  }
  // le finestre degli altri due lati
  for (const [f, count] of [[body.e, 12], [body.n, 5]]) for (let k = 0; k < count; k++) {
    const u = (k + 0.5) * f.span / count;
    light(p, f, u, 0.9, 17.6, 19.8, { color: DARK, seg: 2 });
    if (fine) light(p, f, u, 0.7, 11.8, 13.6, { color: DARK, seg: 2 });
  }

  // scalea a ventaglio sotto il portale
  const cx = -3.8, steps = fine ? 8 : 4, reach = m.profondita_m / 2 - Z1;
  for (let k = 0; k < steps; k++) {
    const r = reach * (1 - 0.62 * k / steps), y = 4.8 * (k + 1) / steps, pts = [];
    for (let i = 0; i <= (fine ? 10 : 6); i++) { const a = -Math.PI / 2 + Math.PI * i / (fine ? 10 : 6); pts.push([cx + r * 1.06 * Math.sin(a), Z1 + r * Math.cos(a)]); }
    prism(p, pts, y - 4.8 / steps, y, { color: shade(STONE, 0.9), low: shade(STONE, 0.74), top: shade(PALE, 0.98) });
  }
  // loggia a tre arcate a destra, col terrazzo e il parapetto rosato
  const D = 4.6, front = line([1.6, Z1 + D], [X - 0.3, Z1 + D]);
  for (let k = 0; k < 3; k++) light(p, front, (k + 0.5) * front.span / 3, 1.75, 0, 2.9, { rise: 1.75, color: "#3b2d26", frame: ROSE, edge: 0.35, seg: fine ? 6 : 3 });
  box(p, [1.6, X - 0.3], [0, 5.3], [Z1, Z1 + D - 0.02], STONE, { low: shade(STONE, 0.75), top: shade(STONE, 0.95) });
  box(p, [1.6, X - 0.3], [5.3, 6.4], [Z1 + D - 0.5, Z1 + D], shade(ROSE, 1.1), { top: PALE });

  // torre campanaria sul retro, con la cella aperta
  const tx = X - 6, tz = Z0 + 27, T = 2.9;
  box(p, [tx - T, tx + T], [WALL, 32.5], [tz - T, tz + T], STONE, { top: PALE });
  box(p, [tx - T - 0.25, tx + T + 0.25], [32.5, 33.1], [tz - T - 0.25, tz + T + 0.25], PALE);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    box(p, [tx + dx * (T - 0.7) - 0.55, tx + dx * (T - 0.7) + 0.55], [33.1, 38.2], [tz + dz * (T - 0.7) - 0.55, tz + dz * (T - 0.7) + 0.55], BRICK, { top: null });
  }
  box(p, [tx - 0.9, tx + 0.9], [34.4, 36.4], [tz - 0.9, tz + 0.9], "#5b4a3a");
  box(p, [tx - T, tx + T], [38.2, 38.8], [tz - T, tz + T], shade(BRICK, 0.9), { top: TILE });
  roof(p, [tx - T, tx + T], [tz - T, tz + T], [38.8, m.altezza_m], { axis: "z", hip: T * 0.99, color: TILE });
}, { turned: true });
