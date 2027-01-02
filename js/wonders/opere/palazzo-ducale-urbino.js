// palazzo-ducale-urbino: la facciata dei Torricini, due torri sottili con la guglia ai lati di tre logge bianche sovrapposte,
// fra le grandi ali di mattoni col cortile in mezzo.
import { arched } from "../parts-chiese.js";
import { drum, line, pane, plate, shade, work } from "../parts.js";

const BRICK = "#c0936b", PALE = "#d0a87e", TILE = "#956852", MARBLE = "#efe9da", DARK = "#49372a", COURT = "#b9a78c";

export default work("palazzo-ducale-urbino", {
  larghezza_m: 160, profondita_m: 90, altezza_m: 53, ali_m: 30, torricini: 2, logge: 3,
}, (p, fine, m) => {
  const H = m.ali_m;
  // [est, nord] dal contorno sulla mappa → modello: girato di 66° perché la facciata dei Torricini guardi +z, e centrato
  const c = Math.cos(-66 * Math.PI / 180), s = Math.sin(-66 * Math.PI / 180);
  const P = ([e, n]) => [e * c + n * s - 2.3, e * s - n * c + 1.85];

  // le finestre su un fronte, in file: piccole in basso, con la cornice di marmo ai due piani nobili
  const windows = (f, top) => {
    const k = Math.floor(f.span / (fine ? 6.5 : 11));
    for (let i = 0; i < k; i++) {
      const u = (i + 0.5) * f.span / k;
      if (!fine) { pane(p, f, u, 1.1, top - 12, top - 8.5, DARK); continue; }
      for (const [y, half, h, frame] of [[6, 0.55, 1.6, false], [13.5, 1, 2.9, true], [21, 1, 2.9, true], [top - 3.4, 0.5, 1.1, false]]) {
        if (frame) pane(p, f, u, half + 0.35, y - 0.35, y + h + 0.35, MARBLE, 0.05);
        pane(p, f, u, half, y, y + h, DARK, 0.1);
      }
    }
  };
  // un corpo di fabbrica: muri sul contorno, tetto di coppi basso
  const block = (en, h, { blind = [] } = {}) => {
    let q = en.map(P);
    if (q.reduce((n, a, k) => n + a[0] * q[(k + 1) % q.length][1] - q[(k + 1) % q.length][0] * a[1], 0) > 0) q = q.reverse();
    const mid = [0, 1].map(i => q.reduce((d, v) => d + v[i], 0) / q.length);
    const top = q.map(v => v.map((w, i) => mid[i] + (w - mid[i]) * 0.6));
    q.forEach((a, k) => {
      const j = (k + 1) % q.length, b = q[j], f = line(a, b);
      p.quad(f(0, 0), f(f.span, 0), f(f.span, h), f(0, h), [shade(BRICK, 0.72), shade(BRICK, 0.72), BRICK, BRICK]);
      p.quad([a[0], h, a[1]], [b[0], h, b[1]], [top[j][0], h + 3, top[j][1]], [top[k][0], h + 3, top[k][1]], [shade(TILE, 0.86), shade(TILE, 0.86), TILE, TILE]);
      if (f.span > 12 && !blind.includes(k)) windows(f, h);
    });
    plate(p, top, h + 3, TILE);
  };
  block([[-38, 23.5], [-22.2, 75.3], [9.6, 64.7], [4.9, 46], [4.9, 26.5], [-16, 26.5]], H);
  block([[-38, 23.5], [-28, 1], [-16.2, -3.3], [-16, 26.5]], H + 3);
  block([[-16.2, -3.3], [3, -3.3], [3, 26.5], [-16, 26.5]], H);
  block([[3, 2.8], [23.4, 2.8], [23.4, 26.5], [3, 26.5]], H - 0.4);
  block([[-15.2, -72.1], [3, -72.1], [3, -3.3], [-16.2, -3.3], [-16.1, -16.2], [-24.4, -16.2], [-24.4, -25.4], [-15.9, -25.3]], H - 1);
  block([[3, -72], [23.4, -72], [23.4, -22.5], [3, -22.5]], H - 1.4);
  block([[23.4, -72], [40.8, -72], [39.5, 26.6], [23.4, 26.6]], H - 0.8);

  // il cortile d'onore col suo portico
  const yard = [[3, -22.5], [23.4, -22.5], [23.4, 2.8], [3, 2.8]].map(P);
  plate(p, yard, 0.1, COURT);
  if (fine) yard.forEach((a, k) => {
    const f = line(a, yard[(k + 1) % 4]), n = Math.round(f.span / 4);
    for (let i = 0; i < n; i++) arched(p, f, (i + 0.5) * f.span / n, 1.4, 0.2, 5.5, { seg: 4, color: DARK, w: 0.15 });
    pane(p, f, f.span / 2, f.span / 2, 7.8, 8.8, MARBLE, 0.15);
  });

  // la facciata alta e stretta fra i torricini, con le tre logge sovrapposte
  const [a, b] = [P([-38, 23.5]), P([-28, 1])], front = line(a, b), u = front.span / 2;
  const seg = fine ? 8 : 3;
  pane(p, front, u, 3.4, 5.4, 32.7, MARBLE, 0.13);
  for (const [y0, spring] of [[6, 11], [16, 21], [26, 29.5]]) {
    pane(p, front, u, 3.4, spring + 2.6, spring + 3.4, "#c9c0ac", 0.2);
    arched(p, front, u, 2.2, y0 + 0.4, spring, { seg, color: DARK, w: 0.25 });
    if (fine) for (const s of [-1, 1]) pane(p, front, u + s * 2.75, 0.25, y0, spring + 2.4, "#c9c0ac", 0.25);
    if (fine) pane(p, front, u, 2.6, y0 + 0.4, y0 + 1.4, "#c9c0ac", 0.35);
  }
  p.tri(front(u - 2.4, H + 3, 0.2), front(u + 2.4, H + 3, 0.2), front(u, H + 6, 0.2), MARBLE);
  if (fine) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) pane(p, front, u + s * 7, 0.6, 6 + i * 6, 8.4 + i * 6, MARBLE, 0.1);

  // i due torricini: fusto a scarpa, corona di beccatelli, tamburo più stretto e guglia
  const n = fine ? 14 : 8;
  for (const [x, z] of [a, b]) {
    const part = (r0, r1, y0, y1, color) => drum(p, { x, z, n, r0, r1, y0, y1, color, low: shade(color, 0.76), top: null });
    part(5, 4.2, 0, 8, BRICK);
    part(4.2, 4.2, 8, 35, PALE);
    part(4.2, 5, 35, 36.5, MARBLE);
    part(5, 5, 36.5, 37.5, MARBLE);
    part(3.2, 3.2, 37.5, 43, PALE);
    part(3.9, 3.9, 43, 44, MARBLE);
    part(3.4, 0.25, 44, 51.5, "#b07050");
    part(0.3, 0.3, 51.5, m.altezza_m, "#6a6a5a");
    if (!fine) continue;
    for (let i = 0; i < 6; i++) pane(p, line([x - 0.6, z + 4.2], [x + 0.6, z + 4.2]), 0.6, 0.55, 10 + i * 4, 11.6 + i * 4, MARBLE, 0.08);
  }
}, { turned: true });
