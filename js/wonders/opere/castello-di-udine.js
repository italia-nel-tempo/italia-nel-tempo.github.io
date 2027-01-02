// castello-di-udine: in cima al colle il palazzo rinascimentale lungo e severo, col portale a tre archi, il balcone e il
// finestrone del salone sopra la scalinata, la torretta con la bandiera, e accanto Santa Maria col campanile a cupola e l'angelo
// d'oro. La facciata del salone guarda +z. Il colle è paesaggio. I pezzi comuni sono in parts.js.
import { arcade, band, box, cross, disc, dome, drum, faces, hall, light, line, meadow, pane, pediment, plate, prism, rail, roof, round, shade, slope, tree, windows, woodland, work } from "../parts.js";

const WALL = "#e6deca", TRIM = "#aaa498", TILE = "#9c5b45", DARK = "#3a332e", GLASS = "#5d6a74", BRICK = "#b27a5c", WHITE = "#ece8dc", GOLD = "#e2b23c", LEAD = "#6d6a66";

export default work("castello-di-udine", {
  lunghezza_m: 103.5, palazzo_m: 71, tetto_m: 26.5, altezza_m: 39, colle_m: 9, archi_ingresso: 3,
}, (p, fine, m) => {
  const Y = m.colle_m, A = -m.lunghezza_m / 2, B = A + m.palazzo_m, ZF = 8, ZB = -20, EAVE = Y + 21, RIDGE = Y + m.tetto_m;
  // il palazzo: un blocco lungo col tetto a padiglione di coppi
  box(p, [A, B], [Y, EAVE], [ZB, ZF], WALL, { low: shade(WALL, 0.8), top: null });
  roof(p, [A - 0.8, B + 0.8], [ZB - 0.8, ZF + 0.8], [EAVE, RIDGE], { axis: "x", hip: 12, color: TILE, wall: TILE });
  const f = faces([A, B], [ZB, ZF]);
  for (const g of f) {
    band(p, g, { y0: EAVE - 1.2, y1: EAVE, out: 0.8, color: TRIM });
    band(p, g, { y0: Y + 8.6, y1: Y + 9.6, out: 0.4, color: TRIM });
    const n = Math.max(2, Math.round(g.span / (fine ? 5.6 : 14)));
    const skip = g === f.s, mid = g.span / 2 + 3;
    for (const [u0, u1, k] of skip ? [[0, mid - 10, Math.round(n * (mid - 10) / g.span)], [mid + 10, g.span, Math.round(n * (g.span - mid - 10) / g.span)]] : [[0, g.span, n]]) {
      windows(p, g, { u0, u1, n: Math.max(1, k), half: 0.85, rows: [[Y + 10.6, Y + 14]], color: GLASS, ...(fine && { frame: TRIM }) });
      windows(p, g, { u0, u1, n: Math.max(1, k), half: 0.75, rows: fine ? [[Y + 15.6, Y + 16.8], [Y + 18, Y + 19.2], [Y + 2.6, Y + 3.8], [Y + 5.8, Y + 7]] : [[Y + 3, Y + 6]], color: DARK });
    }
  }
  // al centro della facciata: il portale a tre archi, il balcone, il finestrone del salone e gli stemmi
  const front = f.s, mid = front.span / 2 + 3, half = 9;
  pane(p, front, mid, half, Y, Y + 20, shade(WALL, 0.93), 0.12);
  for (let k = -1; k <= 1; k++) light(p, front, mid + k * 5.4, 1.7, Y, Y + 5, { color: DARK, frame: TRIM, edge: 0.5, w: 0.2, seg: fine ? 6 : 3 });
  if (fine) for (const k of [-3, -1, 1, 3]) pane(p, front, mid + k * 2.7, 0.45, Y, Y + 7.6, TRIM, 0.5);
  band(p, front, { u0: mid - half, u1: mid + half, y0: Y + 8.4, y1: Y + 9.6, out: 1.6, color: TRIM });
  if (fine) rail(p, front, { u0: mid - half, u1: mid + half, y: Y + 9.6, h: 1.2, n: 14, w: 1.5, color: WHITE });
  light(p, front, mid, 1.8, Y + 10.6, Y + 14.6, { color: GLASS, frame: TRIM, edge: 0.6, w: 0.25, seg: fine ? 8 : 3 });
  for (const s of [-1, 1]) {
    pane(p, front, mid + s * 5.6, 1.1, Y + 10.6, Y + 14.4, GLASS, 0.25);
    disc(p, front, mid + s * 5.4, Y + 18.4, 1.5, TRIM, 0.25, fine ? 8 : 5);
  }
  disc(p, front, mid, Y + 18.8, 1.5, TRIM, 0.25, fine ? 8 : 5);
  // la scalinata che sale al portale
  const X = front(mid, 0, 0)[0], steps = fine ? 9 : 3, EDGE = 22;
  box(p, [X - 4, X + 4], [Y, Y + 0.3], [ZF, EDGE], "#c9c2b0");
  for (let k = 0; k < steps; k++) {
    const z = EDGE + k * 13 / steps;
    box(p, [X - 5.5, X + 5.5], [0, Y * (steps - k) / steps + 0.4], [z, z + 13 / steps], k % 2 ? TRIM : WHITE);
  }
  // la torretta con la ringhiera e la bandiera, verso il capo sud-ovest
  const tx = A + 14, tz = -1;
  drum(p, { x: tx, z: tz, n: 4, r0: 3.4, y0: RIDGE - 4, y1: RIDGE + 7.5, color: WALL });
  box(p, [tx - 3, tx + 3], [RIDGE + 7.5, RIDGE + 8.2], [tz - 3, tz + 3], TRIM);
  box(p, [tx - 0.12, tx + 0.12], [RIDGE + 8.2, Y + 37], [tz - 0.12, tz + 0.12], DARK);
  p.tri([tx, Y + 37, tz], [tx, Y + 35, tz], [tx + 3.6, Y + 36, tz], "#3f5f8c");
  // Santa Maria di Castello: la chiesa di mattoni con la facciata bianca a timpano
  const cx = [B + 7, B + 26], cz = [-9, 11];
  hall(p, cx, cz, [Y, Y + 11, Y + 15], { axis: "x", color: BRICK, tile: TILE });
  const west = line([cx[0] - 0.2, cz[0] + 3], [cx[0] - 0.2, cz[1] - 3]);
  box(p, [cx[0] - 0.4, cx[0]], [Y, Y + 11], [cz[0] + 3, cz[1] - 3], WHITE, { top: null });
  pediment(p, west, 0, west.span, Y + 11, 4, { color: TRIM, field: WHITE, edge: 0.7, out: 0.4 });
  light(p, west, west.span / 2, 1.2, Y, Y + 3.6, { color: DARK, frame: TRIM, w: 0.15, seg: 3 });
  disc(p, west, west.span / 2, Y + 8, 1.2, DARK, 0.15, 8);
  // il campanile: fusto, cella, tamburo, cupola e l'angelo d'oro
  const bx = m.lunghezza_m / 2 - 3.9, bz = 9.9, H = 3.9;
  box(p, [bx - H, bx + H], [Y, Y + 22], [bz - H, bz + H], "#c9bda4", { low: shade("#c9bda4", 0.75), top: null });
  box(p, [bx - H + 0.3, bx + H - 0.3], [Y + 22, Y + 28], [bz - H + 0.3, bz + H - 0.3], WHITE);
  for (const y of [Y + 21.6, Y + 28]) box(p, [bx - H, bx + H], [y, y + 0.7], [bz - H, bz + H], TRIM);
  for (const g of faces([bx - H + 0.3, bx + H - 0.3], [bz - H + 0.3, bz + H - 0.3])) {
    for (const s of [-1, 1]) light(p, g, g.span / 2 + s * 1.35, 0.9, Y + 23, Y + 26, { color: DARK, seg: fine ? 4 : 2 });
  }
  drum(p, { x: bx, z: bz, n: 8, r0: 3, y0: Y + 28.7, y1: Y + 32, color: WHITE, top: null });
  dome(p, { x: bx, z: bz, y: Y + 32, n: 8, panel: LEAD, profile: [[3.3, 0], [3, 1.4], [2, 2.4], [0.5, 3]] });
  // l'angelo, disegnato più grande del vero: veste, testa, ali e braccio teso
  drum(p, { x: bx, z: bz, n: 5, r0: 1.1, r1: 0.45, y0: Y + 35, y1: Y + 37.8, color: GOLD });
  drum(p, { x: bx, z: bz, n: 5, r0: 0.55, r1: 0.4, y0: Y + 37.8, y1: Y + m.altezza_m, color: GOLD });
  for (const s of [-1, 1]) p.tri([bx, Y + 37.6, bz - 0.2], [bx + s * 2.2, Y + 38.8, bz - 0.4], [bx + s * 0.9, Y + 36, bz - 0.3], shade(GOLD, 0.9));
  box(p, [bx - 2, bx], [Y + 37, Y + 37.35], [bz - 0.15, bz + 0.15], GOLD);

  p.land(() => {
    // il colle: il ripiano d'erba in cima, il versante attorno e gli alberi
    const n = fine ? 32 : 12, top = round(60, 25, n, 0.6), foot = round(72, 36, n, 0.7);
    const lift = ([x, z]) => [x, z - 2];
    plate(p, top.map(lift), Y, meadow(3, 0, 5));
    slope(p, { nx: n, nz: fine ? 3 : 1, color: woodland, at: (i, j) => {
      const t = j / (fine ? 3 : 1), a = lift(foot[i % n]), b = lift(top[i % n]);
      return [a[0] + (b[0] - a[0]) * t, Y * t, a[1] + (b[1] - a[1]) * t];
    } });
    for (let k = 0; k < (fine ? 40 : 8); k++) {
      const a = (k + 0.5) / (fine ? 40 : 8), i = Math.floor(a * n), q = lift(foot[i % n]), t = lift(top[i % n]);
      if (q[1] > 12 && Math.abs(q[0] - X) < 18) continue;
      const s = 0.25 + (k % 3) * 0.18;
      tree(p, [q[0] + (t[0] - q[0]) * s, Y * s, q[1] + (t[1] - q[1]) * s], 6, 3, woodland(k * 7, 0, k), fine ? 6 : 3);
    }
  });
}, { turned: true });
