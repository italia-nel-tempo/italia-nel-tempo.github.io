// abbazia-di-novacella: il campanile bianco a punta verde, il coro col tetto altissimo di tegole verdi, la rotonda merlata di San Michele.
import { arcade, box, drum, faces, line, merlons, pane, plate, prism, ringAt, roof, shade, windows, work, disc } from "../parts.js";

// La fronte è la vista da sud, dai vigneti: la rotonda a sinistra, le ali bianche davanti, la basilica dietro.
export default work("abbazia-di-novacella", {
  chiesa_m: 66, corti: 2, altezza_m: 46, ingombro_x_m: 164, ingombro_z_m: 96,
}, (p, fine, m) => {
  const WHITE = "#ebe5d6", CREAM = "#e6d3a8", RED = "#b0654c", BROWN = "#85594a", GREEN = "#6f8566", CAP = "#547a5c", DARK = "#463c34", STONE = "#d9d2c0";
  const X = m.ingombro_x_m / 2, Z = m.ingombro_z_m / 2;

  p.land(() => {
    plate(p, [[-36, 24], [20, 24], [20, -4], [-36, -4]], 0.2, "#c3b694");
    plate(p, [[36, 24], [68, 24], [68, -2], [36, -2]], 0.2, "#7c9a52");
    plate(p, [[-27, 18], [9, 18], [9, 1], [-27, 1]], 0.35, "#86a158");
  });

  // un'ala: muri chiari, finestre a file, tetto di coppi
  const wing = (xs, zs, h, color, tile, axis = "x", cols = 0) => {
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], 0, h, { color, low: shade(color, 0.76), top: null });
    roof(p, [xs[0] - 1, xs[1] + 1], [zs[0] - 1, zs[1] + 1], [h, h + 6], { axis, hip: 4, color: tile, wall: color });
    if (!fine || !cols) return;
    const f = faces(xs, zs);
    for (const g of axis === "x" ? [f.s, f.n] : [f.e, f.w]) windows(p, g, { n: cols, half: 0.8, rows: [[3, 5], [7, 9.2], [11, 13]].filter(r => r[1] < h), color: DARK });
  };
  wing([-48, 20], [24, 36], 14, WHITE, RED, "x", 15);
  wing([-48, -36], [-6, 24], 14, CREAM, BROWN, "z", 7);
  wing([20, 36], [-2, 36], 15, CREAM, BROWN, "z", 8);
  wing([36, 80], [24, 36], 14, WHITE, BROWN, "x", 10);
  wing([68, 80], [-6, 24], 14, WHITE, BROWN, "z", 6);
  // le arcate del chiostro
  for (const f of [line([36, -2], [68, -2]), line([68, -2], [68, 24])]) {
    if (fine) arcade(p, f, { n: 7, y0: 0, y1: 6, w: 0.2, open: 0.7, spring: 3, rise: 1.6, color: STONE, seg: 3 });
    else pane(p, f, f.span / 2, f.span / 2, 0, 5, STONE, 0.2);
  }
  // il pozzo delle meraviglie, ottagonale, nel cortile
  drum(p, { x: -8, z: 10, n: 8, r0: 3.4, y0: 0, y1: 6, color: STONE, top: null });
  drum(p, { x: -8, z: 10, n: 8, r0: 4.6, r1: 0, y0: 6, y1: 11, color: BROWN, top: null });

  // la basilica: navata col tetto rosso e il coro più alto, col grande tetto verde
  const west = 60 - m.chiesa_m;
  prism(p, [[west, -8], [38, -8], [38, -32], [west, -32]], 0, 20, { color: WHITE, low: shade(WHITE, 0.76), top: null });
  roof(p, [west - 1, 38], [-33, -7], [20, 30], { color: RED, wall: WHITE });
  prism(p, [[38, -4], [60, -4], [60, -34], [38, -34]], 0, 21, { color: STONE, low: shade(STONE, 0.74), top: null });
  roof(p, [36.5, 61.5], [-36, -2.5], [21, 43], { axis: "z", hip: 9, color: GREEN, wall: STONE });
  if (fine) {
    for (const f of [line([west, -8], [38, -8]), line([38, -32], [west, -32])]) windows(p, f, { n: 5, half: 1.1, rows: [[12, 18]], color: DARK });
    const east = line([60, -4], [60, -34]);
    for (const u of [7, 15, 23]) pane(p, east, u, 2.4, 13, 18.5, DARK);
  }
  // il campanile: fusto bianco coi cantoni scuri, orologio, bifore e cuspide verde
  const tx = [west - 11, west - 1], tz = [-14, -4], eave = 34;
  prism(p, [[tx[0], tz[1]], [tx[1], tz[1]], [tx[1], tz[0]], [tx[0], tz[0]]], 0, eave, { color: WHITE, low: shade(WHITE, 0.76), top: null });
  for (const f of faces(tx, tz)) {
    for (const u of [0.6, f.span - 0.6]) pane(p, f, u, 0.6, 14, eave, "#b7a586", 0.06);
    pane(p, f, f.span / 2, fine ? 1.1 : 2.6, 27.5, 31.5, DARK);
    if (fine) { pane(p, f, f.span / 2 - 2.5, 0.9, 27.5, 31.5, DARK); pane(p, f, f.span / 2 + 2.5, 0.9, 27.5, 31.5, DARK); }
    disc(p, f, f.span / 2, 22.5, 2.4, "#8d6f4e", 0.14, fine ? 12 : 6);
  }
  drum(p, { x: west - 6, z: -9, n: 4, r0: 5.6 * Math.SQRT2, r1: 0, y0: eave, y1: m.altezza_m, color: CAP, top: null });

  // la cappella di San Michele: rotonda merlata col tamburo e la torretta in cima
  const [cx, cz, R] = [-X + 13, 22, 13];
  const ring = (r, y0, y1, color, top) => drum(p, { x: cx, z: cz, n: fine ? 18 : 10, r0: r, y0, y1, color, low: shade(color, 0.78), top });
  ring(R, 0, 16, STONE, "#b9ad95");
  merlons(p, ringAt(cx, cz, R), { n: fine ? 14 : 8, y: 16, h: 3, share: 0.6, deep: 1.4, color: WHITE, plain: !fine });
  ring(8, 16, 22, WHITE, null);
  drum(p, { x: cx, z: cz, n: fine ? 18 : 10, r0: 9, r1: 2.6, y0: 22, y1: 26, color: "#8a8178", top: null });
  ring(2.6, 26, 30, WHITE, null);
  drum(p, { x: cx, z: cz, n: 6, r0: 3.4, r1: 0, y0: 30, y1: 34, color: "#8a8178", top: null });
  if (fine) for (let k = 0; k < 8; k++) pane(p, ringAt(cx, cz, R), k / 8, 0.018, 8, 11.5, DARK, 0.15);
  // la cappella delle Grazie dietro la basilica, col cupolino
  drum(p, { x: -2, z: -Z + 8, n: 8, r0: 8, y0: 0, y1: 16, color: WHITE, low: shade(WHITE, 0.76), top: null });
  drum(p, { x: -2, z: -Z + 8, n: 8, r0: 8, r1: 4.5, y0: 16, y1: 21, color: "#a9adab", top: null });
  drum(p, { x: -2, z: -Z + 8, n: 8, r0: 2, y0: 21, y1: 24, color: WHITE, top: "#a9adab" });

  // il muro di cinta sul fronte, con la torretta dal tetto a punta
  box(p, [-X + 20, X - 2], [0, 4], [Z - 1.5, Z], "#b9ae98");
  box(p, [-56, -48], [0, 15], [Z - 9, Z - 1], "#cfc6b0", { top: null });
  drum(p, { x: -52, z: Z - 5, n: 4, r0: 6.2, r1: 0, y0: 15, y1: 25, color: RED, top: null });
}, { turned: true });
