// stazione-di-roma-termini: la pensilina ondulata (il «dinosauro») che sporge col suo lungo fregio chiaro sopra le vetrate, e
// dietro il lunghissimo palazzo degli uffici a fasce orizzontali. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { box, faces, lerp, pane, shade, smooth, wall, work } from "../parts.js";

export default work("stazione-di-roma-termini", {
  lunghezza_m: 230, profondita_m: 90, atrio_lunghezza_m: 128, atrio_larghezza_m: 32, altezza_m: 30, fasce: 9,
}, (p, fine, m) => {
  const STONE = "#e6ddc6", BAND = "#45413a", ROOF = "#a9b0b0", FRIEZE = "#d6d6cd", GLASS = "#2f373d", MULLION = "#8b8f8c", PIAZZA = "#8f8a82";
  const W = m.lunghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m;
  // il palazzo degli uffici, col coronamento leggero in cima
  const back = -D + 26.4, front = back + 13;
  box(p, [-W, W], [0, H - 1.2], [back, front], STONE, { low: shade(STONE, 0.75), top: shade(STONE, 0.9) });
  box(p, [-W + 3, W - 3], [H - 1.2, H], [back + 2, front - 2], "#b4b6b0", { top: "#c6c7c0" });
  const f = faces([-W, W], [back, front]), step = (H - 4) / m.fasce;
  for (let k = 0; k < m.fasce; k++) {
    const y = 2.6 + k * step;
    for (const [side, w] of [[f.s, 2 * W], [f.n, 2 * W], [f.e, 13], [f.w, 13]]) if (fine || side === f.s) pane(p, side, w / 2, w / 2 - 0.8, y, y + 1.15, BAND, 0.15);
  }
  // la galleria di testa, bassa, dietro il palazzo
  box(p, [-W + 6, W - 6], [0, 9], [-D, back], shade(STONE, 0.8), { top: ROOF });
  // il corpo del ristorante, a sinistra di chi entra
  box(p, [-W, -59], [0, 8], [front, 25], GLASS, { top: ROOF });
  box(p, [-W, -59], [8, 9.5], [front, 26], FRIEZE, { top: ROOF });

  // --- il «dinosauro»: il tetto parte basso dal palazzo, fa la gobba, scende sulle vetrate e risale a sbalzo ---
  const x0 = -28, x1 = x0 + m.atrio_lunghezza_m, zGlass = D - 24.5, zCrest = zGlass - 17, TOP = 12.5;
  const knots = [[front, 10], [zCrest, 16], [zGlass, 9.4], [D, TOP]];
  const curve = [];
  for (let s = 0; s + 1 < knots.length; s++) {
    const [[za, ya], [zb, yb]] = [knots[s], knots[s + 1]], n = fine ? (s === 2 ? 3 : 5) : s === 2 ? 1 : 2;
    for (let i = 0; i < n; i++) curve.push([lerp(za, zb, i / n), lerp(ya, yb, s === 2 ? i / n : smooth(i / n))]);
  }
  curve.push([D, TOP]);
  const strips = fine ? 32 : 1, dx = (x1 - x0) / strips;
  for (let i = 0; i < strips; i++) {
    const a = x0 + i * dx;
    for (const [part, from, k] of fine ? [[a, 0, 1], [a + dx * 0.68, 1, 1.22]] : [[a, 0, 1.05]]) {
      const to = fine ? (from ? a + dx : a + dx * 0.68) : a + dx;
      for (let j = 0; j + 1 < curve.length; j++) {
        const [[za, ya], [zb, yb]] = [curve[j], curve[j + 1]], c = shade(ROOF, k * (yb > ya ? 0.9 : 1.04));
        p.quad([part, ya, za], [to, ya, za], [to, yb, zb], [part, yb, zb], c);
      }
    }
  }
  // lo spessore del tetto sui fianchi e i fianchi di vetro dell'atrio
  for (const x of [x0, x1]) for (let j = 0; j + 1 < curve.length; j++) {
    const [[za, ya], [zb, yb]] = [curve[j], curve[j + 1]];
    p.quad([x, ya - 2, za], [x, yb - 2, zb], [x, yb, zb], [x, ya, za], shade(FRIEZE, 0.85));
    if (za < zGlass - 0.1) p.quad([x, 0, za], [x, 0, zb], [x, yb - 2, zb], [x, ya - 2, za], GLASS);
  }
  // il fregio chiaro sul bordo a sbalzo
  const edge = { s: ([u, y, w = 0]) => [u, y, D + w] };
  const lip = Object.assign((u, y, w = 0) => edge.s([x0 + u, y, w]), { span: x1 - x0 });
  wall(p, lip, { y0: TOP - 3.4, y1: TOP, color: FRIEZE, low: shade(FRIEZE, 0.88) });
  if (fine) for (let k = 0; k < 44; k++) pane(p, lip, (k + 0.5) * lip.span / 44, 0.55, TOP - 2.9 + (k % 3) * 0.3, TOP - 0.8 + (k % 2) * 0.3, shade(FRIEZE, 0.82), 0.05);
  // la vetrata d'ingresso coi montanti
  const glass = Object.assign((u, y, w = 0) => [x0 + u, y, zGlass + w], { span: x1 - x0 });
  wall(p, glass, { y0: 0, y1: 9.2, color: GLASS, low: shade(GLASS, 0.75) });
  if (fine) {
    for (let k = 0; k <= 24; k++) pane(p, glass, Math.max(0.4, Math.min(glass.span - 0.4, k * glass.span / 24)), 0.35, 0, 9.2, MULLION, 0.1);
    pane(p, glass, glass.span / 2, glass.span / 2, 3.6, 4.2, MULLION, 0.15);
  }
  // il marciapiede davanti, sotto lo sbalzo
  p.land(() => p.quad([x0, 0.15, D], [x1, 0.15, D], [x1, 0.15, front], [x0, 0.15, front], PIAZZA));
}, { turned: true });
