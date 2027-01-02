// palazzo-reale-torino: la lunga facciata chiara fra due padiglioni più alti, i tetti di coppi, la corte dietro e davanti la
// cancellata coi due cavalieri di bronzo. Le regole di WORKS (works.js). Sta come nel mondo (la facciata verso sud-sud-ovest); la
// cappella della Sindone, dietro a sinistra, la disegna il Duomo. I pezzi comuni sono in parts.js.
import { ball, box, drum, light, line, moved, pane, plate, prism, roof, shade, wall, band, work } from "../parts.js";

export default work("palazzo-reale-torino", {
  larghezza_m: 110, lunghezza_m: 127.5, altezza_m: 38, facciata_m: 107, facciata_alta_m: 30, padiglioni: 2, finestre_centrali: 11,
}, (p, fine, m) => p.within(moved(-44, 0, -51.3, -26 * Math.PI / 180), () => {
  const WHITE = "#e9e3d3", TRIM = "#f7f3e8", SHUT = "#8d8b80", GLASS = "#4a4540", TILE = "#9c5a43", BRONZE = "#3f5a4e", IRON = "#5d7460", GOLD = "#b39b55",
    PAVE = "#b29a86", PIETRA = "#d9d3c4";
  // x verso est, z verso sud: la facciata a z = S, lunga facciata_m fra X0 e X1
  const X0 = 9, X1 = X0 + m.facciata_m, S = 46, NORTH = -36, side = 24, C0 = X0 + side, C1 = X1 - side, H = 27.5, HP = 34;
  const tiled = (x, z, y, rise, opts) => roof(p, [x[0] - 0.8, x[1] + 0.8], [z[0] - 0.8, z[1] + 0.8], [y, y + rise], { color: TILE, wall: WHITE, ...opts });
  const block = (x, z, y) => box(p, x, [0, y], z, WHITE, { low: shade(WHITE, 0.82), top: null });

  // --- le ali attorno alla corte (a ovest resta il vano della cappella) ---------------------------------------------------
  block([C0, C1], [24, S - 1.4], H);
  tiled([C0, C1], [24, S - 1.4], H, 3.5, { axis: "x" });
  for (const [x, z] of [[[X0, 27], [16, 26]], [[X0, 27], [NORTH, -11]], [[X1 - 18, X1], [NORTH, 26]]]) {
    block(x, z, H - 2);
    tiled(x, z, H - 2, 3.5, { axis: "z", hip: 0 });
  }
  block([27, X1 - 18], [NORTH, -20], H - 2);
  tiled([27, X1 - 18], [NORTH, -20], H - 2, 3.5, { axis: "x" });
  // i due padiglioni
  for (const x of [[X0, C0], [C1, X1]].slice(0, m.padiglioni)) {
    block(x, [26, S], HP);
    tiled(x, [26, S], HP, m.altezza_m - HP, { axis: "x", hip: 7 });
    if (fine) for (const dx of [3, 9, 15, 21]) box(p, [x[0] + dx - 0.5, x[0] + dx + 0.5], [HP + 1, HP + 3.6], [35, 36], "#b98a6a", { top: TRIM });
  }

  // --- le finestre ---------------------------------------------------------------------------------------------------------
  const rows = [[2.2, 5, false], [9, 13.6, true], [17, 22, true], [24, 26.2, false]];
  const front = (x0, x1, z, n, high) => {
    const f = line([x0, z], [x1, z]), step = f.span / n;
    if (fine) {
      for (const [y0, y1, arched] of high ? [...rows, [28.8, 32.4, false]] : rows) for (let k = 0; k < n; k++) {
        const u = (k + 0.5) * step;
        pane(p, f, u, 1.35, y0 - 0.4, y1 + (arched ? 1.1 : 0.4), TRIM, 0.1);
        pane(p, f, u, 0.9, y0, y1, arched ? GLASS : SHUT, 0.2);
        if (arched) p.tri(f(u - 1.5, y1 + 1.2, 0.35), f(u + 1.5, y1 + 1.2, 0.35), f(u, y1 + 2.2, 0.35), TRIM);
      }
    } else for (const [y0, y1] of high ? [...rows, [28.8, 32.4]] : rows) for (let k = 0; k < 3; k++) pane(p, f, (k + 0.5) * f.span / 3, f.span / 8, y0, y1, SHUT, 0.1);
    for (const y of high ? [7, 27, HP - 0.8] : [7, H - 0.9]) band(p, f, { y0: y, y1: y + 0.8, out: 0.6, color: TRIM });
  };
  front(C0, C1, S - 1.4, m.finestre_centrali, false);
  front(X0, C0, S, 5, true);
  front(C1, X1, S, 5, true);
  if (fine) {
    pane(p, line([C0, S - 1.4], [C1, S - 1.4]), (C1 - C0) / 2, 2.4, 0, 6.4, "#332c26", 0.4);
    for (const y of [[2.2, 5], [9, 13.6], [17, 22]]) {
      for (const f of [line([X1, NORTH], [X0, NORTH]), line([27, -20], [X1 - 18, -20]), line([C0, 24], [C1, 24])].slice(0, y[0] > 10 ? 3 : 2)) {
        const n = Math.round(f.span / 7);
        for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, 0.9, ...y, SHUT, 0.15);
      }
    }
    for (const [x, z0, z1] of [[X1, NORTH, S], [X0, 26, S], [X0, NORTH, -11]]) {
      const f = x === X1 ? line([x, z1], [x, z0]) : line([x, z0], [x, z1]), n = Math.round(f.span / 6);
      for (const [y0, y1] of rows) for (let k = 0; k < n; k++) pane(p, f, (k + 0.5) * f.span / n, 0.9, y0, y1, SHUT, 0.15);
    }
  }
  // la bandiera
  const mid = (C0 + C1) / 2;
  box(p, [mid - 0.25, mid + 0.25], [H + 3, m.altezza_m], [34.4, 34.9], "#9a948a");
  for (const [k, c] of ["#3f8a55", "#f2efe6", "#c04a40"].entries()) p.quad([mid + 0.25 + k * 1.3, 34, 34.7], [mid + 1.55 + k * 1.3, 34, 34.7], [mid + 1.55 + k * 1.3, 37, 34.7], [mid + 0.25 + k * 1.3, 37, 34.7], c);

  // --- la piazzetta e la cancellata coi due Dioscuri ------------------------------------------------------------------------
  const G = 89;
  p.land(() => plate(p, [[7, G], [117, G], [117, S - 1.4], [7, S - 1.4]], 0.15, PAVE));
  const gate = line([7, G], [117, G]), C = 55;
  for (const [a, b] of [[0, C - 13], [C - 7, C - 4], [C + 4, C + 7], [C + 13, 110]]) {
    for (const [y0, y1, c] of [[0.6, 1.3, IRON], [4.6, 5.2, GOLD]]) band(p, gate, { u0: a, u1: b, y0, y1, out: 0.35, color: c });
    const n = Math.max(1, Math.round((b - a) / (fine ? 1.6 : 9)));
    for (let k = 0; k <= n; k++) pane(p, gate, a + (b - a) * k / n, fine ? 0.22 : 0.8, 0, 5.8, IRON, 0.1);
  }
  for (const u of fine ? [0.8, 15, 29, C + 26, C + 40, 109.2] : [0.8, 109.2]) box(p, [7 + u - 0.8, 7 + u + 0.8], [0, 6.4], [G - 0.8, G + 0.8], PIETRA);
  for (const s of [-1, 1]) {
    const x = 7 + C + s * 10;
    box(p, [x - 2.6, x + 2.6], [0, 6], [G - 2.2, G + 2.2], PIETRA, { low: shade(PIETRA, 0.8) });
    // cavallo impennato e cavaliere, accentuati
    const d = -s, q = (a, b, c) => [x + d * a, b, G + c];
    box(p, [x - 2.1, x + 2.1], [7.4, 9.4], [G - 0.9, G + 0.9], BRONZE);
    for (const a of [-1.6, 1.2]) box(p, [x + a - 0.35, x + a + 0.35], [6, 7.5], [G - 0.5, G + 0.5], BRONZE);
    for (const c of [-0.5, 0.5]) {
      p.quad(q(1.4, 8, c), q(2.6, 9.6, c), q(3, 11.4, c), q(1.2, 9.4, c), BRONZE);
      p.quad(q(2.5, 10.4, c), q(4, 11.6, c), q(3.6, 12.6, c), q(2.4, 11.6, c), BRONZE);
    }
    box(p, [x - 0.7, x + 0.7], [9.4, 11.6], [G - 0.6, G + 0.6], BRONZE);
    if (fine) ball(p, [x, 12.2, G], 0.7, BRONZE);
  }
}), { giro: 65 });
