// palazzo-del-quirinale: il torrino con l'orologio e le bandiere sopra i tetti bruni, il palazzo chiaro attorno al cortile d'onore,
// il portale col balcone sulla piazza, il torrione rotondo e il primo tratto della Manica Lunga, che parte dritta dal fondo. Le regole di
// WORKS (works.js). La facciata sulla piazza guarda +z. I pezzi comuni sono in parts.js.
import { box, disc, drum, faces, hall, light, line, pane, plate, roof, shade, wall, wing, work } from "../parts.js";

export default work("palazzo-del-quirinale", {
  larghezza_m: 198, lunghezza_m: 204, altezza_m: 45, facciata_m: 22, cortile_m: 92, torrini: 1,
}, (p, fine, m) => p.within(([x, y, z]) => [x + 11.5, y, z - 110], () => {
  const WALL = "#ece4d0", LOW = "#cfc5ae", TRIM = "#f7f2e6", TILE = "#a5806a", SHUT = "#78897a", DARK = "#3d342c", BRICK = "#c89668";
  const H = m.facciata_m;
  const body = (f, y1) => {
    wall(p, f, { y0: 0, y1: 4, color: LOW, low: shade(LOW, 0.8) });
    wall(p, f, { y0: 4, y1, color: WALL, low: shade(WALL, 0.93) });
    p.quad(f(0, y1 - 0.9, 0.5), f(f.span, y1 - 0.9, 0.5), f(f.span, y1, 0.5), f(0, y1, 0.5), TRIM);
  };
  // file di finestre con le persiane verdi; crown = col timpano bianco sul piano nobile
  const windows = (f, n, rows, { u0 = 0, u1 = f.span, crown = false } = {}) => {
    const step = (u1 - u0) / n;
    for (let k = 0; k < n; k++) {
      const u = u0 + (k + 0.5) * step, half = Math.min(1.25, step * 0.24);
      rows.forEach(([a, b], row) => {
        if (!fine) return;
        pane(p, f, u, half * 1.4, a - 0.35, b + 0.35, TRIM, 0.12);
        pane(p, f, u, half, a, b, SHUT, 0.2);
        if (crown && row === 1) p.tri(f(u - half * 1.7, b + 0.4, 0.25), f(u + half * 1.7, b + 0.4, 0.25), f(u, b + 1.7, 0.25), TRIM);
      });
      if (!fine && k % 3 === 1) pane(p, f, u, half * 2.2, rows[0][0], rows.at(-1)[1], "#a9a493", 0.1);
    }
  };
  const ROWS = [[1.4, 3], [6.5, 10], [13, 16], [18, 19.8]];
  // un braccio del palazzo: muri, finestre e tetto a due falde
  const arm = (path, half, y1, rise, n, { rows = ROWS.slice(0, 3), crown = false } = {}) => {
    const sides = wing(p, path, half, { y0: 0, y1, rise, hip: fine ? half * 0.6 : 0, over: 0.5, color: WALL, low: shade(LOW, 0.85), tile: TILE });
    if (fine) for (const f of [...sides.right ?? [], ...sides.left ?? []]) windows(f, Math.max(1, Math.round(f.span / 6.5)), rows, { crown });
  };

  // --- il corpo attorno al cortile d'onore ---------------------------------------------------------------------------
  const C = [-40, 52], CZ = [86, 120], X = [-62, 86], Z = [62, 145];
  const walls = faces(X, Z), yard = faces(C, CZ);
  walls.forEach((f, side) => {
    body(f, H);
    windows(f, Math.round(f.span / 6.2), ROWS, { crown: side !== 2 });
  });
  for (const f of yard) {
    const g = line([f(f.span, 0)[0], f(f.span, 0)[2]], [f(0, 0)[0], f(0, 0)[2]]);   // il muro visto da dentro il cortile
    body(g, H);
    if (fine) windows(g, Math.round(g.span / 6), ROWS.slice(0, 3));
  }
  plate(p, [[C[0], CZ[1]], [C[1], CZ[1]], [C[1], CZ[0]], [C[0], CZ[0]]], 0.1, "#b9ad96");
  // i tetti: quattro falde doppie che girano attorno al cortile
  const ridge = H + 4;
  roof(p, [X[0] - 0.6, X[1] + 0.6], [CZ[1], Z[1] + 0.6], [H, ridge], { axis: "x", hip: 9, color: TILE, wall: WALL });
  roof(p, [X[0] - 0.6, X[1] + 0.6], [Z[0] - 0.6, CZ[0]], [H, ridge], { axis: "x", hip: 9, color: TILE, wall: WALL });
  roof(p, [X[0] - 0.6, C[0]], [CZ[0] - 11, CZ[1] + 11], [H, ridge - 0.1], { axis: "z", hip: 7, color: TILE, wall: WALL });
  roof(p, [C[1], X[1] + 0.6], [CZ[0] - 11, CZ[1] + 11], [H, ridge - 0.1], { axis: "z", hip: 7, color: TILE, wall: WALL });

  // la parte rialzata all'angolo destro, dove comincia la Manica Lunga
  const high = faces([56, 87], [70, 143]);
  high.forEach(f => {
    wall(p, f, { y0: H, y1: 31, color: WALL });
    if (fine) { windows(f, Math.round(f.span / 5.5), [[24, 26], [27.6, 29.4]]); p.quad(f(0, 30.1, 0.5), f(f.span, 30.1, 0.5), f(f.span, 31, 0.5), f(0, 31, 0.5), TRIM); }
  });
  roof(p, [55.4, 87.6], [69.4, 143.6], [31, 34.5], { axis: "z", hip: 12, color: TILE });

  // --- il portale col balcone e la loggia delle benedizioni ----------------------------------------------------------
  const front = walls[0], u = 54 - X[0];
  pane(p, front, u, 5, 0, 12.5, TRIM, 0.3);
  light(p, front, u, 2.6, 0, 6.6, { color: DARK, w: 0.45, seg: fine ? 5 : 2 });
  box(p, [49, 59], [10.6, 11.6], [145, 147.6], TRIM);
  light(p, front, u, 1.9, 11.6, 16.5, { color: DARK, frame: TRIM, edge: 1.2, w: 0.35, seg: fine ? 5 : 2 });
  if (fine) {
    for (const s of [-3.8, 3.8]) drum(p, { x: 54 + s, z: 145.9, n: 6, r0: 0.7, y0: 0, y1: 10.6, color: TRIM });
    p.tri(front(u - 4, 19.6, 0.4), front(u + 4, 19.6, 0.4), front(u, 22, 0.4), TRIM);
    ["#3f7f55", "#f4f0e4", "#b8433a"].forEach((color, k) => p.quad([51 + k * 1.1, 17, 147.8], [52.1 + k * 1.1, 17, 147.8], [52.1 + k * 1.1, 12.6, 148], [51 + k * 1.1, 12.6, 148], color));
  }
  // il torrione rotondo di mattoni sulla piazza
  drum(p, { x: 13, z: 148, n: fine ? 14 : 7, r0: 7.6, r1: 7, y0: 0, y1: 10, color: BRICK });
  if (fine) drum(p, { x: 13, z: 148, n: 14, r0: 7.9, y0: 10, y1: 11, color: TRIM, top: "#b59a82" });

  // --- il primo tratto della Manica Lunga ---------------------------------------------------------------------------------
  arm([[76, 66], [80, 8]], 11.5 * 0.8, 20, 3.5, 8, { crown: true });

  // --- le ali basse verso la piazza, a sinistra ----------------------------------------------------------------------
  arm([[-101.5, 199.5], [-42, 163], [-14, 146]], 14, 15, 3.5, 12, { rows: ROWS.slice(0, 3) });
  hall(p, [-86, -62], [70, 127], [0, 11, 14], { axis: "z", color: WALL, tile: TILE, hip: 6 });
  hall(p, [-100, -86], [92, 124], [0, 6, 8], { axis: "z", color: WALL, tile: TILE, hip: 3 });

  // --- il torrino ----------------------------------------------------------------------------------------------------
  const tx = -52, tz = 100, top = 39;
  p.within(([x, y, z]) => [tx + (x - tx) * 1.3, y, tz + (z - tz) * 1.3], () => {
  box(p, [tx - 8, tx + 8], [H, top], [tz - 7, tz + 7], WALL, { low: shade(WALL, 0.9) });
  box(p, [tx - 8.8, tx + 8.8], [top - 1, top], [tz - 7.8, tz + 7.8], TRIM);
  faces([tx - 8, tx + 8], [tz - 7, tz + 7]).forEach((f, side) => {
    for (let k = 0; k < 3; k++) pane(p, f, f.span * (k + 0.5) / 3, 1.1, 28.5, 32, DARK, 0.15);
    if (side === 0 || side === 1) disc(p, f, f.span / 2, 35.4, 2, "#46688a", 0.2, fine ? 10 : 5);
  });
  // la cella della campana, a vela, col suo timpano
  box(p, [tx - 3, tx + 3], [top, 43], [tz + 3, tz + 6.5], WALL);
  const bell = line([tx - 3, tz + 6.5], [tx + 3, tz + 6.5]);
  light(p, bell, 3, 1.3, 39.6, 41.4, { color: DARK, seg: 3 });
  p.tri([tx - 3.6, 43, tz + 6.6], [tx + 3.6, 43, tz + 6.6], [tx, m.altezza_m, tz + 6.6], TRIM);
  p.tri([tx - 3.6, 43, tz + 3], [tx + 3.6, 43, tz + 3], [tx, m.altezza_m, tz + 3], TRIM);
  p.quad([tx - 3.6, 43, tz + 3], [tx - 3.6, 43, tz + 6.6], [tx, m.altezza_m, tz + 6.6], [tx, m.altezza_m, tz + 3], TILE);
  p.quad([tx + 3.6, 43, tz + 3], [tx + 3.6, 43, tz + 6.6], [tx, m.altezza_m, tz + 6.6], [tx, m.altezza_m, tz + 3], TILE);
  // le tre bandiere, ingrandite
  [[-6, ["#3f7f55", "#f4f0e4", "#b8433a"]], [0, ["#2f4f93", "#2f4f93", "#2f4f93"]], [6, ["#2f4f93", "#f4f0e4", "#b8433a"]]].forEach(([dx, colors]) => {
    drum(p, { x: tx + dx, z: tz - 4, n: 3, r0: 0.3, y0: top, y1: 44.6, color: "#6d6a5a", top: null });
    colors.forEach((color, k) => p.quad([tx + dx + k * 1.5, 44.6, tz - 4], [tx + dx + (k + 1) * 1.5, 44.4, tz - 4], [tx + dx + (k + 1) * 1.5, 41.4, tz - 4], [tx + dx + k * 1.5, 41.6, tz - 4], color));
  });
  });
}), { turned: true });
