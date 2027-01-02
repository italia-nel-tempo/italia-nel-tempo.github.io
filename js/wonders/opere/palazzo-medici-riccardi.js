// palazzo-medici-riccardi: il blocco di pietraforte dorata col bugnato che si alleggerisce salendo (bugne grosse, poi righe,
// poi muro liscio), il grande cornicione sporgente a mensole, le 17 bifore e il cortile quadrato. La facciata su via Cavour
// guarda +z. I pezzi comuni sono in parts.js.
import { arcade, box, disc, faces, light, line, pane, plate, shade, wall, work } from "../parts.js";

export default work("palazzo-medici-riccardi", {
  larghezza_m: 72.6, profondita_m: 54.2, altezza_m: 24, cortile_m: 9.7, finestre: 17,
}, (p, fine, m) => {
  const ROUGH = "#9f875c", NOBLE = "#b29765", TOP = "#c8ae7a", TRIM = "#d3bd8c", GLASS = "#382d24", TILE = "#9c6248", DARK = "#4d3e2c";
  const out = 2.2, X = m.larghezza_m / 2 - out, Z = m.profondita_m / 2 - out, H = 28, eave = H - 2.8;
  // le quote sono disegnate su 28 e portate tutte insieme all'altezza vera
  p.within(([x, y, z]) => [x, y * m.altezza_m / H, z], () => {
  const band = (f, y0, y1, w, color) => {
    p.quad(f(-w, y0, w), f(f.span + w, y0, w), f(f.span + w, y1, w), f(-w, y1, w), color);
    p.quad(f(-w, y1, w), f(f.span + w, y1, w), f(f.span, y1), f(0, y1), shade(color, 1.1));
  };
  faces([-X, X], [-Z, Z]).forEach((f, side) => {
    const n = side % 2 ? 11 : m.finestre, step = f.span / n;
    wall(p, f, { y0: 0, y1: 9.8, color: ROUGH, low: shade(ROUGH, 0.76) });
    wall(p, f, { y0: 9.8, y1: 17.7, color: NOBLE, low: shade(NOBLE, 0.96) });
    wall(p, f, { y0: 17.7, y1: eave, color: TOP, low: TOP });
    // le due cornici marcapiano e il cornicione: fregio, ombra delle mensole, lastra sporgente con l'orlo in luce
    band(f, 9.4, 10.2, 0.5, TRIM); band(f, 17.3, 18.1, 0.5, TRIM);
    band(f, eave, eave + 0.6, 0.5, TRIM);
    band(f, eave + 0.6, eave + 1.7, 0.4, shade(TOP, 0.42));
    band(f, eave + 1.5, H - 0.05, out, "#e4d3a6");
    if (fine) {
      // le mensole
      const k = Math.round(f.span / 2.1);
      for (let i = 0; i <= k; i++) {
        const u = i * f.span / k;
        p.quad(f(u - 0.4, eave + 0.6, 0.6), f(u + 0.4, eave + 0.6, 0.6), f(u + 0.4, eave + 1.7, 1.8), f(u - 0.4, eave + 1.7, 1.8), TRIM);
      }
      // il bugnato rustico del piano terra: conci sporgenti di tinte diverse
      for (let row = 0; row < 7; row++) {
        const y = 0.25 + row * 1.3, cols = Math.round(f.span / 3), wide = f.span / cols, shift = row % 2 ? 0.5 : 0;
        for (let i = 0; i < cols; i++) {
          const u = (i + 0.5 + shift) * wide, half = Math.min(wide * 0.42, f.span - u - 0.1);
          if (half > 0.4) pane(p, f, u, half, y, y + 1, shade(ROUGH, [1.2, 0.98, 1.12, 0.9, 1.06][(i * 3 + row) % 5] * (0.8 + row * 0.035)), 0.14);
        }
      }
      // le righe lisce del piano nobile
      for (let y = 11.2; y < 17; y += 1.15) pane(p, f, f.span / 2, f.span / 2 - 0.1, y, y + 0.14, shade(NOBLE, 0.74), 0.06);
    }
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      if (!fine) {
        if (side % 2 === 0 || k % 2 === 0) for (const y of [10.8, 18.8]) pane(p, f, u, 1.05, y, y + 4, GLASS, 0.2);
        continue;
      }
      for (const [y, spring] of [[10.4, 13.9], [18.4, 21.6]]) {
        light(p, f, u, 1.05, y, spring, { frame: TRIM, edge: y < 18 ? 0.55 : 0.3, color: GLASS, seg: 4, w: 0.18 });
        pane(p, f, u, 0.13, y, spring, TRIM, 0.34);
      }
    }
    if (fine) {
      // al piano terra le finestre «inginocchiate» col timpano, dentro arconi di conci; il canto di sinistra della facciata
      // e il canto del fianco sono la loggia murata
      const arches = side === 0 ? [4.2, 13, 22, f.span - 22, f.span - 8] : side === 3 ? [f.span - 4.2, f.span - 16] : [];
      for (const u of arches) {
        light(p, f, u, 2.4, 0, 5.4, { frame: shade(TRIM, 0.95), edge: 1.1, color: shade(NOBLE, 0.9), seg: 6, w: 0.3 });
        pane(p, f, u, 1.25, 2, 5, DARK, 0.52); pane(p, f, u, 1.65, 1.5, 2, TRIM, 0.6);
        p.tri(f(u - 1.8, 5.2, 0.62), f(u + 1.8, 5.2, 0.62), f(u, 6.5, 0.62), TRIM);
      }
    }
  });
  const front = line([-X, Z], [X, Z]), c = front.span / 2;
  // il portone su via Cavour e lo stemma con le palle sul canto
  light(p, front, c, 2.1, 0, 5.6, { frame: shade(TRIM, 0.95), edge: 1.3, color: "#2f261e", seg: fine ? 6 : 2, w: 0.6 });
  disc(p, front, 1.5, 16, 1.5, "#e8dcb8", 0.7, fine ? 8 : 4, 1.4);
  if (fine) for (const [u, y] of [[1.5, 17], [0.9, 16.1], [2.1, 16.1], [1.1, 15.1], [1.9, 15.1], [1.5, 14.3]]) disc(p, front, u, y, 0.32, "#a8503a", 0.8, 6);

  // --- il cortile quadrato, verso il fianco sinistro: portico ad archi e due piani di bifore -------------------------
  const C = m.cortile_m * 1.35 / 2, cx = -18, cz = -3;
  const yard = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + a * C, cz + b * C]);
  yard.forEach((a, k) => {
    const f = line(a, yard[(k + 1) % 4]);
    if (fine) arcade(p, f, { n: 3, y0: 0, y1: 9.8, open: 0.74, spring: 5.6, rise: 1.6, seg: 4, color: TRIM, dark: DARK });
    else wall(p, f, { y0: 0, y1: 9.8, color: shade(TRIM, 0.7) });
    wall(p, f, { y0: 9.8, y1: eave + 1, color: shade(TOP, 1.05), low: shade(TOP, 0.86) });
    if (!fine) return;
    pane(p, f, f.span / 2, f.span / 2, 9.6, 12, "#6f6a58", 0.08);
    for (let i = 0; i < 3; i++) for (const y of [13, 19]) light(p, f, (i + 0.5) * f.span / 3, 0.9, y, y + 3, { frame: TRIM, edge: 0.4, color: GLASS, seg: 3 });
  });
  plate(p, yard, 0.1, "#b9a886");

  // --- il tetto basso di coppi: le falde attorno e il piano in cima, aperto sul cortile -------------------------------
  const ring = (a, b, y) => [[-a, y, b], [a, y, b], [a, y, -b], [-a, y, -b]];
  const eaves = ring(X + 0.2, Z + 0.2, H - 0.02), ridge = ring(X - 6, Z - 6, H);
  [TILE, shade(TILE, 0.9), shade(TILE, 0.78), shade(TILE, 0.86)].forEach((color, k) => p.quad(eaves[k], eaves[(k + 1) % 4], ridge[(k + 1) % 4], ridge[k], color));
  const flat = ([x0, x1], [z0, z1]) => p.quad([x0, H, z1], [x1, H, z1], [x1, H, z0], [x0, H, z0], shade(TILE, 0.94));
  const a = X - 6, b = Z - 6;
  flat([-a, cx - C], [-b, b]); flat([cx + C, a], [-b, b]); flat([cx - C, cx + C], [-b, cz - C]); flat([cx - C, cx + C], [cz + C, b]);
  });
}, { turned: true });
