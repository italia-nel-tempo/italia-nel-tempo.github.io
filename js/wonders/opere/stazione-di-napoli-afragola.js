// stazione-di-napoli-afragola: il lungo ponte bianco che si snoda a esse sopra i binari, con la striscia di vetro sul dorso.
// Sotto, i quattro binari in diagonale con le pensiline. Le regole di WORKS (works.js).
import { box, line, moved, pane, prism, shade, work } from "../parts.js";

export default work("stazione-di-napoli-afragola", {
  larghezza_m: 439, lunghezza_m: 94, altezza_m: 25, binari: 4,
}, (p, fine, m) => {
  const WHITE = "#eeede8", SHELL = "#d5d6d2", GLASS = "#3f6a8c", DARK = "#454c52", CONCRETE = "#b9b6ae", BALLAST = "#8b8276", RAIL = "#4e4a46";
  // stazioni del contorno sulla mappa: [x, bordo davanti, bordo dietro, colmo] (x verso est-nord-est, z verso chi guarda)
  const S = [[-222, 36, 36, 12], [-205, 49, 30, 15], [-157, 33, 8, 19], [-96, 9, -17, 21], [-57, -1, -36, 23], [-30, 4, -43, m.altezza_m - 1], [0, 16, -36, m.altezza_m - 1],
    [30, 26, -25, 23], [60, 36, -13, 22], [99, 49, -2, 21], [135, 46, 5, 21], [170, 14, -20, 19], [203, -16, -38, 16], [217, -26, -30, 12]];
  const mx = (222 - 217) / 2, mz = (49 - 43) / 2;
  p.within(moved(mx, 0, -mz + 3), () => {
    // --- i binari in diagonale, con massicciata e banchine ---------------------------------------------------------------
    p.land(() => p.within(moved(0, 0, 0, 40 * Math.PI / 180), () => {
      box(p, [-72, 72], [0, 0.6], [-30, 30], BALLAST);
      for (let k = 0; k < m.binari; k++) {
        const z = -21 + 14 * k;
        for (const d of [-1.2, 1.2]) box(p, [-72, 72], [0.6, 1], [z + d - 0.35, z + d + 0.35], RAIL);
      }
      for (const z of [-14, 14]) {
        box(p, [-72, 72], [0.6, 1.6], [z - 4, z + 4], CONCRETE);
        box(p, [-68, 68], [7.4, 8.2], [z - 4.5, z + 4.5], WHITE);
        if (fine) for (let x = -63; x <= 63; x += 18) box(p, [x - 0.6, x + 0.6], [1.6, 7.4], [z - 0.6, z + 0.6], SHELL);
      }
    }));
    // --- il corpo bianco: fianchi, dorso a due falde e vetrata --------------------------------------------------------------
    const base = x => (x < -160 || x > 160 ? 0 : 8.5);
    const at = (i, t, y) => { const [x, a, b] = S[i]; return [x, y, b + (a - b) * t]; };
    for (let i = 0; i + 1 < S.length; i++) {
      const j = i + 1, [xi, , , hi] = S[i], [xj, , , hj] = S[j];
      const yi = base(xi), yj = base(xj);
      for (const t of [0, 1]) {
        p.quad(at(i, t, yi), at(j, t, yj), at(j, t, hj - 4), at(i, t, hi - 4), [shade(SHELL, 0.8), shade(SHELL, 0.8), SHELL, SHELL]);
        // la feritoia scura dei finestroni sul fianco
        const o = t ? 0.012 : -0.012;
        if (xi > -170 && xj < 180) p.quad(at(i, t + o, hi - 10), at(j, t + o, hj - 10), at(j, t + o, hj - 6.5), at(i, t + o, hi - 6.5), DARK);
      }
      // dorso: due fasce bianche salgono alla vetrata
      p.quad(at(i, 1, hi - 4), at(j, 1, hj - 4), at(j, 0.66, hj), at(i, 0.66, hi), WHITE);
      p.quad(at(i, 0, hi - 4), at(j, 0, hj - 4), at(j, 0.34, hj), at(i, 0.34, hi), shade(WHITE, 0.95));
      p.quad(at(i, 0.34, hi), at(j, 0.34, hj), at(j, 0.5, hj + 1), at(i, 0.5, hi + 1), GLASS);
      p.quad(at(i, 0.66, hi), at(j, 0.66, hj), at(j, 0.5, hj + 1), at(i, 0.5, hi + 1), shade(GLASS, 1.2));
      if (fine) for (let k = 1; k < 4; k++) {
        const u = k / 4, cut = (t, y0, y1) => { const a = at(i, t, y0), b = at(j, t, y1); return a.map((v, n) => v + (b[n] - v) * u); };
        const q = cut(0.34, hi + 0.15, hj + 0.15), r = cut(0.5, hi + 1.15, hj + 1.15), s = cut(0.66, hi + 0.15, hj + 0.15);
        for (const [a, b] of [[q, r], [r, s]]) p.quad(a, b, [b[0] + 0.8, b[1], b[2]], [a[0] + 0.8, a[1], a[2]], WHITE);
      }
      // l'intradosso visibile ai capi
      if (i === 0 || j === S.length - 1) { const e = i === 0 ? i : j, h = S[e][3]; p.quad(at(e, 0, 0), at(e, 1, 0), at(e, 1, h - 4), at(e, 0, h - 4), GLASS); }
    }
    // --- i sostegni a Y sotto il ponte --------------------------------------------------------------------------------------
    for (const i of [2, 3, 5, 7, 9, 11]) for (const t of [0.2, 0.8]) {
      const [x, , z] = at(i, t, 0);
      box(p, [x - 2.5, x + 2.5], [0, 8.5], [z - 1.5, z + 1.5], shade(WHITE, 0.85), { top: null });
    }
  });
}, { turned: true });
