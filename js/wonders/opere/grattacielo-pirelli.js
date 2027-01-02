// grattacielo-pirelli: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { at, jitter, line, moved, pane, plate, prism, shade, wall, work } from "../parts.js";


// Grattacielo Pirelli: lastra sottile dalle due punte smussate e cieche, tre campi di finestre a nastro per facciata divisi da due
// piloni che si assottigliano salendo, il tetto staccato in cima.
export default work("grattacielo-pirelli", {
  altezza_m: 127.1, altezza_tetto_m: 124.1, lunghezza_m: 70.5, larghezza_m: 18.5, piani: 31, piloni_per_facciata: 2,
  pilone_base_m: 2, pilone_cima_m: 0.5,
}, (p, fine, m) => {
  const PANEL = "#cfcdc4", STRIP = "#e4e2d8", GLASS = "#5d6f79", PYLON = "#f1eee4", L = m.lunghezza_m / 2, W = m.larghezza_m / 2, H = m.altezza_m, T = m.altezza_tetto_m;
  const FLAT = 25.6, TIP = 1.7, SLIT = 1.2, hull = d => [[-FLAT, W + d], [FLAT, W + d], [L + d, TIP + d], [L + d, -TIP - d], [FLAT, -W - d], [-FLAT, -W - d], [-L - d, -TIP - d], [-L - d, TIP + d]];
  const ground = 5.2, crown = 7.4, floors = m.piani - 2, tall = (T - ground - crown) / floors, u = [-12.3, 12.3], P = 1.2;
  p.within(moved(0, 0, 0, -0.55), () => {
    prism(p, hull(4), 0, 0.5, { color: "#b9b3a4", top: "#c9c3b4" });
    const pts = hull(0);
    for (const s of [0, 1]) {
      // punte cieche: lastre lisce oblique e, in testa, la fessura coi balconi
      for (const [a, b] of [[pts[4 * s + 7 & 7], pts[4 * s]], [pts[4 * s + 1], pts[4 * s + 2]]]) {
        const f = line(a, b);
        wall(p, f, { y0: 0.5, y1: T, color: PANEL, low: shade(PANEL, 0.8) });
        if (fine) for (let k = 1; k < 10; k++) pane(p, f, f.span / 2, f.span / 2, k * T / 10 - 0.12, k * T / 10 + 0.12, shade(PANEL, 0.86), 0.06);
      }
      const end = line(pts[4 * s + 2], pts[4 * s + 3 & 7]);
      wall(p, end, { y0: 0.5, y1: T, color: PANEL, low: shade(PANEL, 0.78) });
      pane(p, end, end.span / 2, SLIT, 2, T - 1, "#4a5055", 0.05);
      if (fine) for (let k = 1; k < m.piani; k++) pane(p, end, end.span / 2, SLIT, ground + (k - 1) * tall, ground + (k - 1) * tall + 0.9, STRIP, 0.1);
      // facciata: un nastro di vetro per piano, il piano terreno e l'ultimo tutti di vetro
      const f = line(pts[4 * s], pts[4 * s + 1]), mid = f.span / 2;
      wall(p, f, { y0: 0.5, y1: T, color: STRIP, low: shade(STRIP, 0.84) });
      const bays = [[0.4, mid + u[0] - P - 1.5, 7], [mid + u[0] + P + 1.5, mid + u[1] - P - 1.5, 14], [mid + u[1] + P + 1.5, f.span - 0.4, 7]];
      for (const [a, b, n] of bays) {
        pane(p, f, (a + b) / 2, (b - a) / 2, 0.8, ground - 0.9, GLASS);
        pane(p, f, (a + b) / 2, (b - a) / 2, T - crown + 0.5, T - 0.4, shade(GLASS, 0.85));
        for (let k = 0; k < floors; k += fine ? 1 : 3) {
          const y0 = ground + k * tall, y1 = y0 + tall * (fine ? 0.52 : 1.7);
          pane(p, f, (a + b) / 2, (b - a) / 2, y0, y1, GLASS);
          if (fine) for (let i = 1; i < n; i += 2) {   // tende e riflessi: un vetro ogni tanto è più chiaro
            const v = jitter(k * 13 + i * 7 + a + s * 91), c = (b - a) / n;
            if (v < 0.36) pane(p, f, a + (i + 0.5) * c, c * 0.46, y0, y1, v < 0.14 ? "#8c9a9f" : "#46565f", 0.14);
          }
        }
      }
      for (const at of u) {
        pane(p, f, mid + at, P + 1.3, 0.8, T - 0.4, shade(GLASS, 0.8), 0.12);
        const [b, t] = [m.pilone_base_m / 2, m.pilone_cima_m / 2], q = (e, y, w) => f(mid + at + e, y, w);
        p.quad(q(-b, 0.5, 0.6), q(b, 0.5, 0.6), q(t, T, 0.6), q(-t, T, 0.6), [shade(PYLON, 0.88), shade(PYLON, 0.88), PYLON, PYLON]);
        if (fine) for (const e of [-1, 1]) p.quad(q(e * b, 0.5, 0.6), q(e * b, 0.5, 0.1), q(e * t, T, 0.1), q(e * t, T, 0.6), shade(PYLON, 0.7));
      }
    }
    // in cima: il piano arretrato e la lastra del tetto, scura, che sporge staccata
    prism(p, hull(-1.6), T, H - 0.9, { color: "#565a58", top: null });
    plate(p, pts, T, "#a7a398");
    prism(p, hull(1), H - 0.9, H, { color: "#6d6f6b", low: "#565854", top: "#a9a89e" });
  });
}, { turned: true });
