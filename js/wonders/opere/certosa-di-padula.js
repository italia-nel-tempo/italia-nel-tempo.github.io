// Certosa di Padula: la graticola dei corpi dai tetti rossi, l'enorme chiostro rettangolare porticato, la facciata ornata sulla corte e la torre ottagonale.
import { TAU, arcade, box, drum, hall, jitter, line, pane, plate, shade, slope, wall, windows, work } from "../parts.js";

const OCHRE = "#d8b583", PALE = "#e8d9bb", FRONT = "#dca679", TILE = "#b0664a", LAWN = "#7f9a4e", PATH = "#d8ccaa", DARK = "#52402f";

export default work("certosa-di-padula", {
  larghezza_m: 180, profondita_m: 320, altezza_m: 26, chiostro_largo_m: 104, chiostro_lungo_m: 150, pilastri_chiostro: 84,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, cw = m.chiostro_largo_m / 2, cl = m.chiostro_lungo_m;
  const z0 = -D + 7, z1 = z0 + cl, zc = (z0 + z1) / 2;               // il chiostro grande, in fondo
  const ground = (x0, x1, a, b, color, y = 0.3) => plate(p, [[x0, b], [x1, b], [x1, a], [x0, a]], y, color);
  p.land(() => {
    ground(-W, W, -D, D, "#93a05f", 0);
    ground(-cw + 9, cw - 9, z0 + 9, z1 - 9, LAWN);
    ground(-cw + 10, cw - 10, z1 + 55, D - 14, "#b9ab8d");
  });
  // i vialetti a raggiera e la fontana
  for (let k = 0; k < 4; k++) {
    const a = k * TAU / 8, [s, c] = [Math.sin(a), Math.cos(a)];
    const r = Math.min(Math.abs(s) > 0.01 ? (cw - 10) / Math.abs(s) : 1e9, Math.abs(c) > 0.01 ? (cl / 2 - 10) / Math.abs(c) : 1e9);
    p.quad([s * r - c * 1.2, 0.5, zc + c * r + s * 1.2], [s * r + c * 1.2, 0.5, zc + c * r - s * 1.2], [-s * r + c * 1.2, 0.5, zc - c * r - s * 1.2],
      [-s * r - c * 1.2, 0.5, zc - c * r + s * 1.2], PATH);
  }
  drum(p, { x: 0, z: zc, n: fine ? 10 : 6, r0: 5, y0: 0, y1: 2, color: PALE });
  // le quattro ali del chiostro: due ordini di arcate verso il prato, finestre fuori
  const roofed = (x0, x1, a, b, y, axis, color = OCHRE) => hall(p, [x0, x1], [a, b], [0, y, y + 3.6], { axis, color, tile: TILE, over: 0.8 });
  roofed(-cw, cw, z0, z0 + 9, 11, "x");
  roofed(-cw, cw, z1 - 9, z1, 11, "x");
  roofed(-cw, -cw + 9, z0 + 9, z1 - 9, 11, "z");
  roofed(cw - 9, cw, z0 + 9, z1 - 9, 11, "z");
  const inner = [line([-cw + 9, z0 + 9], [cw - 9, z0 + 9]), line([cw - 9, z1 - 9], [-cw + 9, z1 - 9]),
    line([-cw + 9, z1 - 9], [-cw + 9, z0 + 9]), line([cw - 9, z0 + 9], [cw - 9, z1 - 9])];
  inner.forEach((f, k) => {
    const n = k < 2 ? 17 : 25;                                        // 84 pilastri in tutto
    for (const [y0, y1, spring] of [[0.3, 5.6, 3], [5.6, 10.6, 8]]) {
      arcade(p, f, { n: fine ? n : Math.round(n / 5), y0, y1, w: 0.2, open: 0.66, spring, rise: fine ? 1.7 : 2, seg: fine ? 3 : 1, color: PALE, dark: "#6d563d" });
    }
  });
  if (fine) for (const f of [line([cw, z1 - 9], [cw, z0]), line([-cw, z0], [-cw, z1 - 9]), line([cw, z0], [-cw, z0])]) {
    windows(p, f, { n: Math.round(f.span / 9), half: 0.9, rows: [[3, 5], [7.5, 9.5]], color: DARK });
  }
  // le celle coi giardini sul fianco
  for (let k = 0; k < (fine ? 8 : 4); k++) {
    const a = z0 + 4 + k * (fine ? 18 : 36);
    roofed(cw + 14, cw + 26, a, a + 10, 5, "z", PALE);
    if (fine) box(p, [cw, cw + 26], [0, 2.6], [a + 13, a + 14], OCHRE);
  }
  // la torre ottagonale dello scalone, dietro
  drum(p, { x: -cw + 5, z: z0 + 4, n: 8, r0: 10, y0: 0, y1: H - 6, color: PALE, top: null });
  drum(p, { x: -cw + 5, z: z0 + 4, n: 8, r0: 11.5, r1: 0, y0: H - 6, y1: H, color: TILE });
  if (fine) for (let k = -1; k <= 1; k++) {
    const a = k * TAU / 8, f = line([-cw + 5 + 9.25 * Math.sin(a) - 3 * Math.cos(a), z0 + 4 + 9.25 * Math.cos(a) + 3 * Math.sin(a)],
      [-cw + 5 + 9.25 * Math.sin(a) + 3 * Math.cos(a), z0 + 4 + 9.25 * Math.cos(a) - 3 * Math.sin(a)]);
    pane(p, f, 3, 1.3, 12.5, 17, DARK, 0.2);
  }
  // la chiesa, i chiostri minori e i loro corpi
  const a = z1, b = z1 + 55;
  roofed(-60, 40, a, a + 10, 12, "x");
  roofed(-60, -50, a + 10, b - 9, 10, "z");
  roofed(-34, -24, a + 10, b - 9, 10, "z");
  roofed(-8, 10, a + 10, b - 9, 16, "z", PALE);                       // la chiesa di San Lorenzo
  roofed(30, 40, a + 10, b - 9, 10, "z");
  roofed(40, 56, a + 4, a + 30, 9, "z", PALE);
  roofed(-60, -24, a + 26, a + 34, 9, "x");
  box(p, [12, 19], [0, 21], [a + 14, a + 21], PALE, { low: shade(PALE, 0.8) });
  drum(p, { x: 15.5, z: a + 17.5, n: 4, r0: 5.6, r1: 0, y0: 21, y1: 24, turn: TAU / 8, color: TILE });
  // la facciata sulla corte: due ordini, balaustrata con pinnacoli e l'edicola in cima
  box(p, [-31, 31], [0, 16], [b - 9, b], FRONT, { low: shade(FRONT, 0.8), top: TILE });
  const face = line([-31, b], [31, b]);
  for (const [y0, y1] of [[8, 9], [15.2, 16.4]]) box(p, [-31.8, 31.8], [y0, y1], [b - 0.5, b + 0.9], PALE, { low: shade(PALE, 0.7) });
  for (let k = 0; k < 9; k++) {
    const u = 3 + k * 7;
    if (k === 4) pane(p, face, u, 2.2, 0.3, 6.4, DARK, 0.12);
    else pane(p, face, u, 1.4, k % 2 ? 3 : 1.5, 6, k % 2 ? DARK : "#9a6c4c", 0.12);
    pane(p, face, u, 1.2, 10, 13.5, DARK, 0.12);
    if (fine) for (const du of [-3.5, 3.5]) { pane(p, face, u + du, 0.55, 0.3, 8, PALE, 0.25); pane(p, face, u + du, 0.4, 9, 15.2, PALE, 0.25); }
  }
  box(p, [-31, 31], [16.4, 18.4], [b - 1.2, b - 0.2], PALE, { low: shade(PALE, 0.75) });
  if (fine) for (let k = 0; k < 10; k++) drum(p, { x: -30 + k * 20 / 3, z: b - 0.7, n: 5, r0: 0.9, r1: 0, y0: 18.4, y1: 21, color: PALE });
  box(p, [-4.5, 4.5], [18.4, 21.5], [b - 1.5, b - 0.3], PALE);
  drum(p, { x: 0, z: b - 0.9, n: 4, r0: 4.6, r1: 0, y0: 21.5, y1: 23.5, turn: TAU / 8, color: PALE });
  pane(p, face, 31, 1.4, 18.6, 21, DARK, 0.3);
  // la corte d'ingresso: le ali basse e il portone sul davanti
  roofed(-W + 0.8, -W + 10, b, D - 4, 6, "z");
  roofed(-36, -26, b, D - 10, 7, "z");
  roofed(26, 36, b, D - 10, 7, "z");
  roofed(W - 38, W - 28, b, D - 10, 5, "z");
  roofed(-W + 0.8, W - 28, D - 11, D - 1, 6, "x");
  const gate = line([-W, D - 1], [W - 28, D - 1]);
  pane(p, gate, W, 3, 0.2, 5, DARK, 0.15);
  if (fine) windows(p, gate, { n: 18, half: 0.9, rows: [[2.2, 4.4]], color: DARK });
  box(p, [-W, -W + 1], [0, 3], [-D, -D + 1], OCHRE);
  box(p, [W - 1, W], [0, 3], [D - 1, D], OCHRE);
}, { turned: true });
