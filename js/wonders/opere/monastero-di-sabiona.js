// monastero-di-sabiona: il convento bianco in cima alla rupe scura, le mura merlate, i campanili e la chiesa della Santa Croce.
import { drum, faces, jitter, line, merlons, plate, prism, roof, round, shade, windows, work } from "../parts.js";

// La fronte è la rupe vista da est: a sinistra il convento lungo, a destra la Santa Croce, nel punto più alto.
export default work("monastero-di-sabiona", {
  lunghezza_m: 134, larghezza_m: 68, torri: 3, altezza_m: 86, ingombro_x_m: 150, ingombro_z_m: 80,
}, (p, fine, m) => {
  const WHITE = "#e8e1d0", RED = "#a25a47", GREY = "#79736c", CAP = "#5a4e48", CLIFF = "#9a948b", DARK = "#3f362e", MOSS = "#5a7040";
  const X = m.lunghezza_m / 2, Z = 29, ROCK = 45, [RX, RZ] = [m.ingombro_x_m / 2, m.ingombro_z_m / 2];

  // la rupe: pareti ripide a costoni grigi, con macchie di verde
  p.land(() => {
    const n = 16, foot = round(RX, RZ, n), top = round(X + 2, Z + 1, n, 0.55);
    const ring = (t, k) => [foot[k][0] + (top[k][0] - foot[k][0]) * t + (jitter(k * 7 + t * 10) - 0.5) * (k % 4 ? 9 : 0), (foot[k][1] * (1 - t * 0.55) + top[k][1] * t * 0.55) * (k % 4 ? 0.9 + jitter(k * 3 + t * 20) * 0.1 : 1)];
    const rows = [[foot, 0], [foot.map((_, k) => ring(0.35, k)), ROCK * 0.35], [foot.map((_, k) => ring(0.7, k)), ROCK * 0.7], [top, ROCK]];
    for (let r = 0; r < 3; r++) for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, [a, ya] = rows[r], [b, yb] = rows[r + 1], s = jitter(k * 5 + r * 17);
      const tone = s > 0.8 || (r === 0 && s > 0.4) ? shade(MOSS, 0.85 + jitter(k + r) * 0.4) : shade(CLIFF, 0.68 + s * 0.6);
      p.quad([a[k][0], ya, a[k][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[k][0], yb, b[k][1]], tone);
    }
    plate(p, top, ROCK, "#8c8f66");
  });

  const block = (xs, zs, h, { y0 = ROCK, color = WHITE, tile = RED, rise = 6, axis = "x", hip = 4, cols = 0, rows = [], wallTone = color } = {}) => {
    prism(p, [[xs[0], zs[1]], [xs[1], zs[1]], [xs[1], zs[0]], [xs[0], zs[0]]], y0, y0 + h, { color, low: shade(color, 0.74), top: null });
    if (rise) roof(p, [xs[0] - 1, xs[1] + 1], [zs[0] - 1, zs[1] + 1], [y0 + h, y0 + h + rise], { axis, hip, color: tile, wall: wallTone });
    if (!fine || !cols) return;
    const f = faces(xs, zs);
    for (const g of [f.s, f.n]) windows(p, g, { n: cols, half: 0.8, rows: rows.map(([a, b]) => [y0 + a, y0 + b]), color: DARK });
    for (const g of [f.e, f.w]) windows(p, g, { n: 2, half: 0.7, rows: rows.map(([a, b]) => [y0 + a, y0 + b]), color: DARK });
  };
  const FLOORS = [[3, 5], [7.5, 9.5], [12, 14], [16.5, 18]];
  // il convento: l'ala lunga sul ciglio, quella dietro e il corpo di raccordo
  block([-56, -4], [8, 22], 20, { cols: 13, rows: FLOORS });
  block([-36, 4], [-18, -4], 22, { cols: 9, rows: FLOORS.slice(1), rise: 7 });
  block([-22, -6], [-4, 8], 17, { axis: "z", cols: 2, rows: FLOORS.slice(0, 3) });
  // la chiesa del convento e il campanile con la cupola a cipolla
  block([0, 24], [-6, 12], 17, { cols: 4, rows: [[8, 13]], rise: 8 });
  const tower = (x, z, half, y0, top) => {
    prism(p, [[x - half, z + half], [x + half, z + half], [x + half, z - half], [x - half, z - half]], y0, top, { color: WHITE, low: shade(WHITE, 0.74), top: null });
    for (const f of faces([x - half, x + half], [z - half, z + half])) windows(p, f, { n: 1, half: half * 0.35, rows: [[top - 6, top - 2]], color: DARK });
  };
  tower(6, 8, 4.2, ROCK, ROCK + 30);
  for (const [r0, r1, a, b] of [[5, 5.4, 30, 32], [5.4, 2, 32, 34.5], [2, 1.2, 34.5, 35.5]]) drum(p, { x: 6, z: 8, n: fine ? 10 : 6, r0, r1, y0: ROCK + a, y1: ROCK + b, color: CAP, top: null });
  drum(p, { x: 6, z: 8, n: fine ? 10 : 6, r0: 1.2, r1: 0, y0: ROCK + 35.5, y1: ROCK + 38, color: CAP, top: null });
  // la Santa Croce: più in alto, col tetto grigio ripidissimo e la sua torre a punta
  prism(p, [[30, 14], [60, 12], [58, -14], [32, -16]], ROCK, ROCK + 6, { color: "#8b847a", top: "#8c8f66" });
  block([36, 56], [-10, 8], 16, { y0: ROCK + 6, tile: GREY, rise: 15, hip: 8, cols: 3, rows: [[6, 11]] });
  tower(X - 10, 6, 4, ROCK, ROCK + 32);
  drum(p, { x: X - 10, z: 6, n: 4, r0: 6.2, r1: 0, y0: ROCK + 32, y1: m.altezza_m, color: CAP, top: null });
  // la chiesa di Nostra Signora, ottagonale, col campaniletto: più in basso sulla sinistra
  const [lx, lz] = [-X + 8, 31];
  p.land(() => drum(p, { x: lx + 4, z: lz - 3, n: 7, r0: 12, r1: 10, y0: 0, y1: 17, color: shade(CLIFF, 0.9), low: shade(CLIFF, 0.65), top: "#8c8f66" }));
  drum(p, { x: lx, z: lz, n: 8, r0: 7, y0: 17, y1: 30, color: WHITE, low: shade(WHITE, 0.74), top: null });
  drum(p, { x: lx, z: lz, n: 8, r0: 7.8, r1: 0, y0: 30, y1: 38, color: GREY, top: null });
  tower(lx + 9, lz - 2, 2.6, 17, 39);
  drum(p, { x: lx + 9, z: lz - 2, n: 4, r0: 4, r1: 0, y0: 39, y1: 47, color: CAP, top: null });

  // le mura merlate attorno alla cima
  const wall = (a, b, h) => {
    const f = line(a, b);
    p.quad(f(0, ROCK - 3), f(f.span, ROCK - 3), f(f.span, ROCK + h), f(0, ROCK + h), [shade(WHITE, 0.66), shade(WHITE, 0.66), "#c9c0ac", "#c9c0ac"]);
    merlons(p, f, { n: Math.max(2, Math.round(f.span / (fine ? 5 : 12))), y: ROCK + h, h: 2.4, share: 0.6, color: "#c9c0ac", plain: true });
  };
  wall([-X, 4], [-56, Z - 2], 5);
  wall([-4, Z - 1], [28, Z - 1], 5);
  wall([28, Z - 1], [X, 12], 6);
  wall([X, 12], [X, -14], 6);
  wall([X, -14], [4, -Z], 5);
  wall([-36, -Z], [-X, 4], 5);
}, { turned: true, soil: "#6e6a60" });
