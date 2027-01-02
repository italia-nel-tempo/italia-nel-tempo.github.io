// duomo-di-torino: la facciata di marmo bianco a timpano e volute, il campanile di mattoni staccato con la cella chiara e, dietro, la
// cupola a gradoni della cappella della Sindone. Le regole di WORKS (works.js). Sta come nel mondo (la facciata verso ovest-nord-ovest).
// I pezzi comuni sono in parts.js.
import { box, dome, drum, light, line, moved, pane, plate, pointed, prism, roof, shade, slab, wall, band, work, TAU } from "../parts.js";

export default work("duomo-di-torino", {
  larghezza_m: 82.2, lunghezza_m: 57.9, altezza_m: 60, facciata_m: 30.2, portali: 3,
}, (p, fine, m) => p.within(moved(10.3, 0, 11.3, -26 * Math.PI / 180), () => {
  const MARBLE = "#e4e1d8", TRIM = "#f3f0e7", GREY = "#c3c2bd", SIDE = "#d6cfbd", BRICK = "#a9694a", DEEP = "#8a5a45", STONE = "#e8dbc0",
    SLATE = "#55504c", TILE = "#9d6450", CONE = "#b3a898", DARK = "#3a302a";
  // coordinate: x verso il fondo della chiesa, z verso destra di chi guarda la facciata (l'asse del duomo è z = AX)
  const F = -48.3, W = m.facciata_m / 2, AX = 5.7, N = 8, back = -14;
  const west = line([F, AX - W], [F, AX + W]), C = W;

  // --- le navate: fianchi bassi, navata alta, tetti ----------------------------------------------------------------------
  box(p, [F + 0.1, back], [0, 13], [AX - W, AX + W], SIDE, { top: null });
  for (const s of [-1, 1]) {
    const z = [AX + s * W, AX + s * N];
    p.quad([F + 0.6, 13, z[0]], [back, 13, z[0]], [back, 17, z[1]], [F + 0.6, 17, z[1]], TILE);
    p.tri([F + 0.6, 13, z[0]], [F + 0.6, 17, z[1]], [F + 0.6, 13, z[1]], SIDE);
  }
  box(p, [F + 0.1, back], [13, 22], [AX - N, AX + N], SIDE, { top: null });
  roof(p, [F, back], [AX - N - 0.4, AX + N + 0.4], [22, 26.3], { axis: "x", color: SLATE, wall: MARBLE });

  // --- la facciata: sotto larga, sopra la navata col timpano e le volute ------------------------------------------------------
  wall(p, west, { y0: 0, y1: 13, w: 0.15, color: MARBLE });
  wall(p, west, { u0: C - N, u1: C + N, y0: 13, y1: 22, w: 0.15, color: MARBLE, low: MARBLE });
  for (const s of [-1, 1]) {
    const n = fine ? 5 : 2, curve = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [C + s * (W - (W - N) * t), 13 + 6.5 * t * t]; });
    for (let i = 0; i < n; i++) p.quad(west(curve[i][0], 13, 0.15), west(curve[i + 1][0], 13, 0.15), west(...curve[i + 1], 0.15), west(...curve[i], 0.15), GREY);
    if (fine) for (let i = 0; i < n; i++) p.quad(west(...curve[i], 0.3), west(...curve[i + 1], 0.3), west(curve[i + 1][0], curve[i + 1][1] + 0.5, 0.3), west(curve[i][0], curve[i][1] + 0.5, 0.3), TRIM);
  }
  p.tri(west(C - N, 22, 0.15), west(C + N, 22, 0.15), west(C, 26.5, 0.15), MARBLE);
  band(p, west, { y0: 12.6, y1: 13.6, out: 0.7, color: TRIM });
  band(p, west, { u0: C - N - 0.4, u1: C + N + 0.4, y0: 21.5, y1: 22.4, out: 0.7, color: TRIM });
  for (const s of [-1, 1]) p.quad(west(C + s * (N + 0.5), 22.4, 0.9), west(C, 26.6, 0.9), west(C, 27.3, 0.9), west(C + s * (N + 0.5), 23.1, 0.9), TRIM);
  // i tre portali, col loro timpano, e le due bifore
  [-9.6, 0, 9.6].slice(0, m.portali).forEach(du => {
    const big = du === 0, half = big ? 2.1 : 1.5, h = big ? 6.4 : 5;
    light(p, west, C + du, half, 0, h, { rise: half, color: DARK, w: 0.3, frame: TRIM, edge: 0.7, seg: fine ? 5 : 3 });
    if (fine) {
      const y = h + half + 1.1;
      pane(p, west, C + du, half + 1, y, y + 0.7, TRIM, 0.4);
      if (!big) p.tri(west(C + du - half - 1, y + 0.7, 0.4), west(C + du + half + 1, y + 0.7, 0.4), west(C + du, y + 2, 0.4), TRIM);
    }
  });
  for (const s of [-1, 1]) light(p, west, C + s * 3.4, 1.15, 15.2, 18.8, { color: "#4d5a66", w: 0.3, frame: GREY, edge: 0.6, seg: fine ? 5 : 2 });
  if (fine) {
    pane(p, west, C, 1.4, 15.2, 18, TRIM, 0.3);
    for (const u of [0.5, 5.2, 10.2, W * 2 - 10.2, W * 2 - 5.2, W * 2 - 0.5]) pane(p, west, u, 0.35, 1, 12.4, GREY, 0.22);
    for (const u of [C - N + 0.6, C - N + 2.4, C + N - 2.4, C + N - 0.6]) pane(p, west, u, 0.35, 13.6, 21.4, GREY, 0.22);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {
      const f = s > 0 ? line([back, AX + W], [F, AX + W]) : line([F, AX - W], [back, AX - W]);
      light(p, f, (k + 0.5) * f.span / 4, 1.1, 5, 9, { color: DARK, w: 0.15, seg: 3 });
    }
  }

  // --- il transetto e la cupoletta ottagona sulla crociera --------------------------------------------------------------------
  box(p, [back, 4.6], [0, 20], [-9.8, 27], SIDE, { top: null });
  roof(p, [back, 4.6], [-9.8, 27], [20, 24], { axis: "z", color: SLATE, wall: SIDE });
  drum(p, { x: -6, z: AX, n: 8, r0: 7.4, y0: 21, y1: 27, color: SIDE, top: null });
  dome(p, { x: -6, z: AX, y: 27, n: 8, profile: pointed(7.6, 1.2, 6, 0.1, fine ? 5 : 2), panel: "#8d6f5c" });
  drum(p, { x: -6, z: AX, n: 8, r0: 1.3, y0: 33, y1: 35.5, color: STONE, top: null });
  drum(p, { x: -6, z: AX, n: 8, r0: 1.7, r1: 0, y0: 35.5, y1: 38, color: SLATE });

  // --- la cappella della Sindone: il tamburo di mattoni coi finestroni, i gradoni di pietra, il lanternino e la guglia -------------
  const cx = 17.7, cz = 3, n = fine ? 18 : 10;
  box(p, [4.6, 31.1], [0, 22], [cz - 13.4, cz + 13], "#b77b59", { top: SLATE });
  drum(p, { x: cx, z: cz, n, r0: 12, y0: 22, y1: 31, color: "#9a644c", top: SLATE });
  if (fine) for (const f of [line([4.6, cz + 13], [31.1, cz + 13]), line([31.1, cz + 13], [31.1, cz - 13.4])]) for (let k = 0; k < 4; k++) for (const y of [6, 14]) pane(p, f, (k + 0.5) * f.span / 4, 0.9, y, y + 3.4, DARK, 0.15);
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * TAU + TAU / 12, r = 12 * Math.cos(Math.PI / n) + 0.3, t = [Math.cos(a), -Math.sin(a)], o = [cx + r * Math.sin(a), cz + r * Math.cos(a)];
    const f = line([o[0] - t[0] * 3.6, o[1] - t[1] * 3.6], [o[0] + t[0] * 3.6, o[1] + t[1] * 3.6]);
    light(p, f, 3.6, 2.3, 24.5, 27.5, { rise: 2.3, color: "#4a5560", w: 0.2, frame: STONE, edge: 0.8, seg: fine ? 5 : 2 });
  }
  const steps = fine ? 6 : 4, top = 46;
  for (let i = 0; i < steps; i++) {
    const y0 = 31 + (top - 31) * i / steps, y1 = 31 + (top - 31) * (i + 1) / steps, r = 11.2 - 7 * i / steps;
    drum(p, { x: cx, z: cz, n: fine ? 12 : 8, r0: r, r1: r - 0.9, y0, y1, turn: (i % 2) * Math.PI / 12, color: CONE, low: shade(CONE, 0.7), top: shade(CONE, 1.12) });
    if (fine) for (let k = 0; k < 6; k++) {
      const a = (k + (i % 2) / 2) / 6 * TAU, rr = r - 0.2, t = [Math.cos(a), -Math.sin(a)], o = [cx + rr * Math.sin(a), cz + rr * Math.cos(a)];
      const f = line([o[0] - t[0], o[1] - t[1]], [o[0] + t[0], o[1] + t[1]]);
      light(p, f, 1, 0.8, y0 + 0.2, y0 + 0.9, { rise: 0.9, color: DARK, w: 0.15, seg: 3 });
    }
  }
  drum(p, { x: cx, z: cz, n: 12, r0: 4, y0: top, y1: top + 1, color: STONE });
  drum(p, { x: cx, z: cz, n: fine ? 12 : 8, r0: 2.9, y0: top + 1, y1: 50.5, color: STONE, top: null });
  if (fine) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; box(p, [cx + 2.9 * Math.sin(a) - 0.35, cx + 2.9 * Math.sin(a) + 0.35], [47.6, 49.6], [cz + 2.9 * Math.cos(a) - 0.35, cz + 2.9 * Math.cos(a) + 0.35], DARK); }
  drum(p, { x: cx, z: cz, n: 8, r0: 3.6, r1: 1.4, y0: 50.5, y1: 53, color: "#8f8a86", top: null });
  drum(p, { x: cx, z: cz, n: 8, r0: 1.4, r1: 0, y0: 53, y1: 58.5, color: CONE });

  // --- il campanile: mattoni fino alla cornice, poi la cella di pietra chiara e il cappello scuro --------------------------------
  const bx = -45, bz = -25, B = 5.7, H = m.altezza_m;
  box(p, [bx - B, bx + B], [0, 41], [bz - B, bz + B], BRICK, { top: null });
  box(p, [bx - B - 0.6, bx + B + 0.6], [41, 43], [bz - B - 0.6, bz + B + 0.6], STONE, { low: shade(STONE, 0.75) });
  box(p, [bx - B + 0.9, bx + B - 0.9], [43, 53], [bz - B + 0.9, bz + B - 0.9], STONE, { top: null });
  box(p, [bx - B, bx + B], [53, 54.2], [bz - B, bz + B], TRIM, { low: shade(STONE, 0.75) });
  drum(p, { x: bx, z: bz, n: 8, r0: 4.6, y0: 54.2, y1: 57.5, turn: Math.PI / 8, color: STONE, top: null });
  drum(p, { x: bx, z: bz, n: 8, r0: 6, r1: 2.4, y0: 57.5, y1: 59.2, turn: Math.PI / 8, color: SLATE });
  drum(p, { x: bx, z: bz, n: 8, r0: 0.8, r1: 0, y0: 59.2, y1: H, turn: Math.PI / 8, color: SLATE });
  const sq = (e) => [line([bx - e, bz + e], [bx + e, bz + e]), line([bx + e, bz + e], [bx + e, bz - e]), line([bx + e, bz - e], [bx - e, bz - e]), line([bx - e, bz - e], [bx - e, bz + e])];
  for (const f of sq(B - 0.9)) {
    light(p, f, f.span / 2, 1.9, 44, 49.5, { color: DARK, w: 0.15, seg: fine ? 5 : 2 });
    if (fine) for (const u of [0.7, f.span - 0.7]) pane(p, f, u, 0.6, 43.5, 52.6, TRIM, 0.35);
  }
  for (const f of sq(B)) {
    light(p, f, f.span / 2, 1.2, 33, 36.5, { color: DARK, w: 0.15, seg: fine ? 4 : 2 });
    if (fine) { for (const y of [12, 22]) for (const du of [-1.7, 1.7]) pane(p, f, f.span / 2 + du, 0.3, y, y + 1.6, DARK, 0.15); for (const u of [0.5, f.span - 0.5]) pane(p, f, u, 0.5, 0, 41, shade(BRICK, 1.12), 0.2); }
  }
}), { giro: 65 });
