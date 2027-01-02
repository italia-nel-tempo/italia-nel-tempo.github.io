// chiesa-di-santa-maria-della-spina: la chiesetta di marmo a fasce piena di cuspidi, edicole e guglie, le tre cuspidi in
// facciata e la galleria di tabernacoli sul fianco, in riva all'Arno. Fronte verso +z, l'Arno a sinistra.
import { WATER, box, drum, ghiera, light, line, pane, plate, rose, shade, wall, work } from "../parts.js";

const MARBLE = "#e6e0d4", PALE = "#f5f0e4", GREY = "#969a9e", PINK = "#c59085", DOOR = "#48302a", DARK = "#332d2c", ROOF = "#8a6d62", PAVE = "#8f877c";

export default work("chiesa-di-santa-maria-della-spina", {
  lunghezza_m: 18.2, larghezza_m: 9.1, altezza_m: 13, cuspidi_facciata: 3, portali: 2, tabernacoli_fianco: 17,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2 - 0.4, Z = m.lunghezza_m / 2 - 0.25, H = 5.4, EAVE = 7;
  const south = line([X, Z], [X, -Z]), north = line([-X, -Z], [-X, Z]), west = line([-X, Z], [X, Z]), east = line([X, -Z], [-X, -Z]);

  // l'Arno col muraglione da una parte, il selciato dall'altra
  p.land(() => {
    plate(p, [[-7.8, 10], [-5.6, 10], [-5.6, -10], [-7.8, -10]], 0.06, WATER);
    box(p, [-5.6, -5], [0, 0.9], [-10, 10], "#9b7d68", { top: PAVE });
    plate(p, [[-5, 10], [7.2, 10], [7.2, -10], [-5, -10]], 0.04, PAVE);
  });

  // muri di marmo a fasce grigie, col tetto a capanna dietro le cuspidi
  for (const f of [south, north, west, east]) {
    wall(p, f, { y0: 0, y1: f === south ? H : EAVE, color: MARBLE, low: shade(MARBLE, 0.86) });
    for (let y = 0.7; y < (f === south ? H : EAVE) - 0.4; y += fine ? 0.9 : 2.6) pane(p, f, f.span / 2, f.span / 2, y, y + (fine ? 0.22 : 0.4), GREY, 0.02);
  }
  for (const s of [-1, 1]) p.quad([s * X, EAVE, Z - 0.3], [s * X, EAVE, -Z + 0.3], [0, 8.8, -Z + 0.3], [0, 8.8, Z - 0.3], [shade(ROOF, 0.85), shade(ROOF, 0.85), ROOF, ROOF]);

  // guglia: fusto e punta; edicola: quattro colonnine, la statua e la cuspide
  const pinnacle = (x, z, y0, y1, r = 0.2) => {
    const neck = y0 + (y1 - y0) * 0.45;
    if (fine) drum(p, { x, z, n: 4, r0: r, y0, y1: neck, color: PALE, top: null });
    drum(p, { x, z, n: 4, r0: fine ? r * 1.5 : r, r1: 0, y0: fine ? neck : y0, y1, color: PALE });
  };
  const shrine = (x, z, y0, top, half) => {
    const roofAt = y0 + (top - y0) * 0.55;
    box(p, [x - half, x + half], [y0, y0 + 0.3], [z - half, z + half], PALE);
    if (fine) {
      for (const a of [-1, 1]) for (const b of [-1, 1]) {
        box(p, [x + a * half * 0.8 - 0.09, x + a * half * 0.8 + 0.09], [y0 + 0.3, roofAt], [z + b * half * 0.8 - 0.09, z + b * half * 0.8 + 0.09], PALE);
        pinnacle(x + a * half * 0.95, z + b * half * 0.95, roofAt, roofAt + (top - roofAt) * 0.6, 0.09);
      }
      drum(p, { x, z, n: 5, r0: 0.22, r1: 0.08, y0: y0 + 0.3, y1: roofAt - 0.2, color: "#cfc8ba" });
    } else box(p, [x - half * 0.4, x + half * 0.4], [y0, roofAt], [z - half * 0.4, z + half * 0.4], PALE);
    drum(p, { x, z, n: 4, turn: Math.PI / 4, r0: half * 1.35, r1: 0, y0: roofAt, y1: top, color: shade(PALE, 0.94) });
  };
  // cuspide piana sul fronte f: triangolo di marmo con le due cornici chiare
  const gable = (f, u, half, y0, y1, w = 0.1) => {
    p.tri(f(u - half, y0, w), f(u + half, y0, w), f(u, y1, w), MARBLE);
    const edge = Math.min(0.3, half * 0.25);
    for (const s of [-1, 1]) p.quad(f(u + s * half, y0, w + 0.06), f(u + s * (half - edge), y0, w + 0.06), f(u, y1 - edge * 1.6, w + 0.06), f(u, y1, w + 0.06), PALE);
  };

  // --- facciata: due portali, tre cuspidi coi due rosoni, tre edicole in cima e due agli spigoli ---
  const U = X;
  for (const s of [-1, 1].slice(0, m.portali)) {
    const u = U + s * 2.15;
    light(p, west, u, 1.75, 0, 3.1, { color: PINK, seg: fine ? 8 : 3, w: 0.08 });
    if (fine) {
      ghiera(p, west, u, 1.4, 3.1, { edge: 0.4, color: GREY, w: 0.12, seg: 8 });
      ghiera(p, west, u, 1.05, 3.1, { edge: 0.25, color: PALE, w: 0.15, seg: 8 });
    }
    pane(p, west, u, 0.75, 0, 2.9, DOOR, 0.2);
  }
  const front = [[U - 2.5, 2.1, 9], [U + 2.5, 2.1, 9], [U, 2.2, 10.2]].slice(0, m.cuspidi_facciata);
  front.forEach(([u, half, top], k) => {
    gable(west, u, half, H, top, k === 2 ? 0.08 : 0.16);
    if (k < 2) {
      if (fine) rose(p, west, u, 6.7, 0.65, { n: 8, stone: PALE, dark: DARK, seg: 10, w: 0.28 });
      else pane(p, west, u, 0.5, 6.2, 7.2, DARK, 0.28);
    }
  });
  if (fine) {
    wall(p, west, { y0: H - 0.25, y1: H, w: 0.2, color: PALE, low: PALE });
    light(p, west, U, 0.4, 7, 7.8, { keen: true, color: DARK, w: 0.28, seg: 3 });
  }
  shrine(0, Z - 0.3, 10, m.altezza_m, 0.6);
  for (const s of [-1, 1]) shrine(s * 2.5, Z - 0.3, 8.8, 11.9, 0.52);
  for (const s of [-1, 1]) shrine(s * (X - 0.25), Z - 0.25, 7, 10, 0.5);
  shrine(0, Z - 0.05, 4.7, 7.4, 0.45);

  // --- fianco verso la strada: tre polifore e la porta, poi la galleria dei tabernacoli ---
  const L = south.span;
  [[2.4, 4], [11.4, 4], [7, 0]].forEach(([u, lights]) => {
    if (fine) ghiera(p, south, u, 1.8, 2.4, { rise: 1.4, edge: 0.3, color: GREY, w: 0.08, seg: 8 });
    if (!lights) return pane(p, south, u, 0.75, 0, 2.9, DOOR, 0.1);
    if (!fine) return pane(p, south, u, 1.6, 1.2, 3.1, DARK, 0.1);
    for (let k = 0; k < lights; k++) light(p, south, u + (k - 1.5) * 0.85, 0.32, 1.2, 2.8, { keen: true, color: DARK, w: 0.1, seg: 2 });
  });
  light(p, south, 15.5, 0.8, 0, 2.8, { color: DOOR, frame: PINK, edge: 0.4, seg: fine ? 5 : 2 });
  gable(south, 15.5, 1.6, H, 8.8, 0.2);
  // il fondo in ombra della galleria, le colonnine e le cuspidi
  wall(p, south, { y0: H, y1: EAVE, color: "#8d8478", low: "#8d8478", w: -0.25 });
  box(p, [X - 0.3, X + 0.22], [H - 0.35, H], [-Z, Z], PALE);
  const n = m.tabernacoli_fianco, step = L / n;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * step;
    if (!fine) { if (k % 3 === 1) gable(south, u, step * 1.5, H + 1.5, H + 2.9, 0.12); continue; }
    gable(south, u, step * 0.52, H + 1.5, H + 2.7 + (k % 2) * 0.25, 0.12);
    const [x, , z] = south(k * step + 0.06, 0, 0.08);
    box(p, [x - 0.07, x + 0.07], [H, H + 1.6], [z - 0.07, z + 0.07], PALE);
    pane(p, south, u, 0.16, H + 0.15, H + 1.15, PALE, -0.1);
    pinnacle(x, z, H + 1.6, H + 3.4 + (k % 3 ? 0 : 0.5), 0.1);
  }
  if (!fine) for (let k = 0; k < 6; k++) { const [x, , z] = south(0.15 + k * (L - 0.3) / 5, 0, 0.05); box(p, [x - 0.08, x + 0.08], [H, H + 1.6], [z - 0.08, z + 0.08], PALE); }
  // --- fianco sull'Arno: finestre semplici ---
  for (const u of [3.4, 9, 14.6]) light(p, north, u, 0.6, 2, 3.6, { color: DARK, frame: fine ? PALE : null, edge: 0.25, seg: fine ? 4 : 1 });
  // --- fondo: tre archi acuti, tre timpani e le alte cuspidi a piramide del presbiterio ---
  for (const s of [-1, 0, 1]) {
    const u = X + s * 2.75;
    light(p, east, u, 0.95, 1.4, 3.6, { keen: true, rise: 1.2, color: DARK, frame: PALE, edge: 0.25, seg: fine ? 4 : 1 });
    gable(east, u, 1.4, EAVE - 0.9, 9.2 + (s ? 0 : 0.5));
    shrine(s * 2.6, -Z + 2.2, 7.4, s ? 11 : 12.4, 0.75);
  }
  for (const s of [-1, 1]) for (const z of [-Z + 0.2, -1.5, 2.6]) pinnacle(s * (X - 0.1), z, EAVE - 0.4, EAVE + 2.6, 0.2);
}, { turned: true });
