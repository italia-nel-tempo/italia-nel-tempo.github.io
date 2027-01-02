// abbazia-di-montecassino: il grande recinto di pietra chiara a quattro piani di finestre, i tetti di coppi attorno ai
// chiostri e, in fondo a destra, la basilica con la cupola verde e il campanile. Le regole di WORKS (works.js).
import { TILE, box, cross, drum, faces, hall, light, line, pane, plate, prism, shade, work } from "../parts.js";
import { apse, cloister, drumDome } from "../parts-chiese.js";

export default work("abbazia-di-montecassino", {
  lunghezza_m: 134, larghezza_m: 213, altezza_facciata_m: 22, altezza_m: 36, chiostri: 3, cupole: 1,
}, (p, fine, m) => {
  const STONE = "#e4ded0", TRIM = "#f5f1e6", DARK = "#4a4038", GREEN = "#5f9a86", PAVE = "#cfc4ac";
  const H = m.altezza_facciata_m, X = m.larghezza_m / 2, Z = m.lunghezza_m / 2;
  const tile = "#c58a69";
  // corpo di fabbrica [x0, x1] × [z0, z1] alto h, col colmo lungo il lato maggiore
  const wing = (x0, x1, z0, z1, h, tone = STONE) => hall(p, [x0, x1], [z0, z1], [0, h, h + Math.min(3.5, Math.min(x1 - x0, z1 - z0) * 0.22)],
    { axis: x1 - x0 >= z1 - z0 ? "x" : "z", color: tone, low: shade(tone, 0.76), tile, over: 0 });

  // --- il fronte a sud e il corpo dell'ingresso -----------------------------------------------------------------------
  wing(-X, -62, 28, Z, H + 2);
  wing(-62, 72, 30, 45, H);
  // il lato ovest, quello nord e i corpi fra i chiostri
  wing(-X + 1, -85, -31, 28, 17);
  wing(-98, -37, -Z + 1, -53, 19);
  wing(-37, 0, -Z, -50, 19);
  wing(0, 46, -55, -42, 15);
  wing(-98, -82, -53, -29, 17);
  wing(-58, -34, -53, -29, 16);
  wing(-27, -17, -50, -30, 15);
  wing(-17, -1, -50, -42, 15);
  wing(-89, 6, -29, -24, 16);
  wing(-43, -30, -24, -4, 17);
  wing(-1, 6, -50, 2, 18);
  wing(-85, 4, -4, 2, 15);
  wing(-60, -43, 2, 30, 17);
  wing(-43, 4, 2, 30, 12, shade(STONE, 0.95));
  wing(-89, -85, 2, 28, 14);
  wing(4, 38, 0, 11, 17);
  wing(38, 52, 0, 30, 17);
  // il piazzale a est, chiuso dal corpo di sbieco
  prism(p, [[66, 45], [72, 45], [X, -36], [84, -36]], 0, 10, { color: STONE, top: PAVE });
  prism(p, [[46, -43], [84, -36], [X, -36], [46, -55]], 0, 10, { color: STONE, top: PAVE });

  // --- i chiostri -----------------------------------------------------------------------------------------------------
  const courts = [[-85, -60, 2, 28], [-89, -43, -24, -4], [-30, -1, -24, -4]].slice(0, m.chiostri);
  courts.push([-82, -58, -53, -29], [4, 38, 11, 30]);
  courts.forEach(([x0, x1, z0, z1], k) => {
    if (!fine) { plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], 1, k < 3 ? "#78934f" : PAVE); return; }
    p.within(([a, b, c]) => [a + (x0 + x1) / 2, b, c + (z0 + z1) / 2], () => cloister(p, { w: x1 - x0, d: z1 - z0, h: 10, bays: k === 1 ? 7 : 4, color: STONE, trim: TRIM, tile, fine }));
  });
  plate(p, [[52, 30], [66, 30], [66, -4], [52, -4]], 0.3, PAVE);

  // --- le finestre sui fronti -------------------------------------------------------------------------------------------
  const rows = (f, n, ys, half = 0.9) => { for (let k = 0; k < n; k++) for (const y of ys) {
    const u = (k + 0.5) * f.span / n;
    if (fine) pane(p, f, u, half + 0.4, y - 0.4, y + 2.7, TRIM, 0.1);
    pane(p, f, u, half, y, y + 2.3, DARK, 0.2);
  } };
  const south = line([-62, 45], [72, 45]), gate = line([-X, Z], [-62, Z]);
  rows(south, fine ? 24 : 8, fine ? [9, 13.6, 18] : [13.6]);
  rows(gate, fine ? 7 : 3, fine ? [11, 15.6, 20] : [15.6]);
  rows(line([-X, 28], [-X, Z]), fine ? 6 : 2, fine ? [11, 15.6, 20] : [15.6]);
  // lo zoccolo col marcapiano, le aperture basse e il portale con la scritta
  for (const [f, y] of [[south, 7], [gate, 8.6]]) {
    box(p, [f(0, 0)[0], f(f.span, 0)[0]], [y - 0.5, y], [f(0, 0)[2] - 0.3, f(0, 0)[2] + 0.35], TRIM, { low: shade(TRIM, 0.7) });
    if (fine) for (let k = 2; k < (f === gate ? 7 : 24); k++) light(p, f, (k + 0.5) * f.span / (f === gate ? 7 : 24), 0.9, 2, 4.4, { color: "#6a5c4c", seg: 3 });
  }
  light(p, gate, 7, 2.6, 0, 3.6, { color: "#5b636b", frame: TRIM, edge: 1.2, seg: fine ? 8 : 3, w: 0.15 });
  for (const [a, b, n] of [[[-X + 1, -31], [-X + 1, 28], 10], [[-98, -Z + 1], [-98, -53], 2], [[-37, -Z], [-98, -Z + 1], 10], [[0, -Z], [-37, -Z], 6], [[72, 45], [X, -36], 14]]) {
    rows(line(a, b), fine ? n : Math.ceil(n / 4), n === 14 ? [4] : fine ? [6, 11] : [11]);
  }

  // --- la basilica: facciata a ovest, navata, transetto, cupola, abside e campanile ---------------------------------------
  const zc = -20;
  hall(p, [6, 66], [zc - 9, zc + 9], [0, 24, 28], { color: STONE, tile, over: 0.3 });
  for (const s of [-1, 1]) {
    hall(p, [6, 46], s < 0 ? [zc - 16, zc - 9] : [zc + 9, zc + 20], [0, 18.5, 20.5], { color: shade(STONE, 0.97), tile: shade(tile, 0.92), over: 0 });
    if (fine) {
      const f = s > 0 ? line([6, zc + 9], [46, zc + 9]) : line([46, zc - 9], [6, zc - 9]);
      for (let k = 0; k < 6; k++) light(p, f, (k + 0.5) * f.span / 6, 1.2, 20.6, 22.6, { color: DARK, seg: 3 });
    }
  }
  hall(p, [46, 62], [-43, 0], [0, 24, 28], { axis: "z", color: STONE, tile, over: 0.3 });
  p.within(([a, b, c]) => [70 + c, b, zc - a], () => apse(p, { w: 16, d: 8, h: 23, color: STONE, trim: TRIM, tile, fine }));
  const west = line([6, zc - 9], [6, zc + 9]);
  light(p, west, 9, 2, 15, 18.5, { color: DARK, frame: fine ? TRIM : null, edge: 0.6, seg: fine ? 6 : 2 });
  for (let k = 0; k < m.cupole; k++) {
    p.within(([a, b, c]) => [a + 54, b + 24, c + zc], () => drumDome(p, { w: 19, h: m.altezza_m - 24, color: STONE, trim: TRIM, panel: GREEN, rib: "#a9c5b8", fine, lantern: fine }));
    if (!fine) drum(p, { x: 54, z: zc, n: 4, r0: 1.4, r1: 0, y0: 31, y1: m.altezza_m, color: GREEN });
  }
  // il campanile, accanto all'abside
  const tx = 70, tz = -34, R = 3.6;
  box(p, [tx - R, tx + R], [0, 30], [tz - R, tz + R], STONE, { low: shade(STONE, 0.78) });
  box(p, [tx - R - 0.4, tx + R + 0.4], [23, 23.7], [tz - R - 0.4, tz + R + 0.4], TRIM);
  for (const f of faces([tx - R, tx + R], [tz - R, tz + R])) light(p, f, f.span / 2, 1.4, 24.8, 27.6, { color: DARK, seg: fine ? 5 : 2 });
  drum(p, { x: tx, z: tz, n: 4, r0: (R + 0.4) * Math.SQRT2, r1: 0, y0: 30, y1: 33.5, color: tile });
  cross(p, [tx, tz], 33, 35, "#6e6a60", fine ? 0.7 : 0, 0.15);
}, { turned: true });
