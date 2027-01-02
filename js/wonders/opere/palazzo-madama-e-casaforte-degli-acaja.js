// palazzo-madama-e-casaforte-degli-acaja: davanti la facciata chiara dello Juvarra, coi finestroni ad arco, le grandi colonne e la
// balaustra con le statue; dietro il castello di mattoni con le due alte torri poligonali. Le regole di WORKS (works.js). La facciata
// dello Juvarra guarda +z. I pezzi comuni sono in parts.js.
import { TAU, band, box, columns, drum, light, line, pane, roof, shade, wall, work } from "../parts.js";

export default work("palazzo-madama-e-casaforte-degli-acaja", {
  larghezza_m: 66, lunghezza_m: 62.5, altezza_m: 36, facciata_alta_m: 24, colonne: 6, torri_alte: 2, finestroni: 11,
}, (p, fine, m) => {
  const STONE = "#e2d5bb", TRIM = "#f3ead5", RUST = "#cdbd9f", GLASS = "#4a5258", BRICK = "#a87757", DEEP = "#8c6148", TILE = "#84503f", DARK = "#33271f",
    STAT = "#c9c6bd";
  const W = m.larghezza_m / 2, F = m.lunghezza_m / 2, back = -F, H = m.facciata_alta_m, R = 6, TH = m.altezza_m;
  const deep = 14, FW = 31;                                 // corpo dello Juvarra: profondo deep, largo 2 × FW

  // --- il corpo barocco ------------------------------------------------------------------------------------------------------
  const z1 = F - 2.2, z0 = z1 - deep;
  box(p, [-FW, FW], [0, H - 3], [z0, z1], STONE, { low: shade(STONE, 0.82), top: "#8d837a" });
  const front = line([-FW, z1], [FW, z1]), C = FW;
  wall(p, front, { y0: 0, y1: 8.5, w: 0.3, color: RUST, low: shade(RUST, 0.8) });
  box(p, [-13.5, 13.5], [0, H - 3], [z1, F - 1], STONE, { low: shade(STONE, 0.82), top: "#8d837a" });
  const mid = line([-13.5, F - 1], [13.5, F - 1]);
  wall(p, mid, { y0: 0, y1: 8.5, w: 0.1, color: RUST, low: shade(RUST, 0.8) });
  const bays = [-27.5, -21.5, -15.5, -9, -4.5, 0, 4.5, 9, 15.5, 21.5, 27.5].slice(0, m.finestroni);
  for (const x of bays) {
    const centre = Math.abs(x) < 12, f = centre ? mid : front, u = x + (centre ? 13.5 : C), half = centre ? 1.6 : 1.9;
    light(p, f, u, half, 10, 16, { rise: half, color: GLASS, w: 0.4, frame: fine ? TRIM : null, edge: 0.5, seg: fine ? 5 : 2 });
    if (centre) light(p, f, u, 1.5, 0, 5.5, { rise: 1.5, color: DARK, w: 0.3, seg: fine ? 5 : 2 });
    else if (fine) { pane(p, f, u, 1.1, 2.4, 6.4, GLASS, 0.45); pane(p, f, u, 1.4, 6.4, 7.2, TRIM, 0.5); }
    if (fine) pane(p, f, u, 1.2, 18.4, 20.2, GLASS, 0.4);
  }
  for (const [f, u0, u1] of [[front, 0, FW - 13.5], [mid, 0, 27], [front, FW + 13.5, 2 * FW]]) {
    for (const [y0, y1, out] of [[8.5, 9.6, 0.8], [H - 3, H - 2.2, 1.1]]) band(p, f, { u0, u1, y0, y1, out, color: TRIM });
    band(p, f, { u0, u1, y0: H - 0.8, y1: H, out: 0.4, color: TRIM });
    for (let u = u0 + 0.8; u < u1; u += fine ? 2.2 : 6) pane(p, f, u, fine ? 0.35 : 0.8, H - 2.2, H - 0.8, STONE, 0.3);
    if (fine) for (let u = u0 + 0.5; u <= u1 - 0.4; u += (u1 - u0 - 0.9) / Math.round((u1 - u0) / 6)) { pane(p, f, u, 0.5, 9.6, H - 3, TRIM, 0.6); }
  }
  // le colonne giganti del centro e le statue sulla balaustra (accentuate)
  columns(p, mid, { u0: 2, u1: 25, n: m.colonne - 1, last: true, y0: 9.6, y1: H - 3, r: 0.85, w: 1, sides: fine ? 8 : 4, color: TRIM });
  for (const x of fine ? [-29, -22, -11, -4, 4, 11, 22, 29] : [-29, -11, 11, 29]) {
    const z = Math.abs(x) < 13 ? F - 1.6 : z1 - 0.6;
    box(p, [x - 0.55, x + 0.55], [H, H + 2.6], [z - 0.4, z + 0.4], STAT);
    drum(p, { x, z, n: 5, r0: 0.5, r1: 0, y0: H + 2.6, y1: H + 3.8, color: STAT });
  }
  for (const s of [-1, 1]) {                                // i fianchi della parte barocca
    const f = s > 0 ? line([FW, z1], [FW, z0]) : line([-FW, z0], [-FW, z1]);
    for (const x of [3.5, 10.5]) light(p, f, x, 1.6, 10, 16, { color: GLASS, w: 0.2, seg: fine ? 4 : 2, frame: fine ? TRIM : null });
    band(p, f, { y0: 8.5, y1: 9.6, out: 0.6, color: TRIM });
    band(p, f, { y0: H - 3, y1: H - 2.2, out: 0.8, color: TRIM });
    wall(p, f, { y0: H - 2.2, y1: H, color: STONE });
  }

  // --- il castello di mattoni dietro, con la merlatura di finestrelle --------------------------------------------------------
  const cz = back + R - 0.5, cx = 22.5;
  box(p, [-FW + 1, FW - 1], [0, 21], [cz, z0], BRICK, { low: shade(BRICK, 0.75), top: null });
  roof(p, [-FW + 0.5, FW - 0.5], [cz - 0.8, z0], [21, 25.5], { axis: "x", hip: 8, color: TILE });
  const rear = line([FW - 1, cz], [-FW + 1, cz]);
  for (let k = 0; k < 13; k++) {
    const u = (k + 0.5) * rear.span / 13;
    if (fine || k % 2 === 0) light(p, rear, u, 0.9, 17, 19, { color: DARK, w: 0.15, seg: fine ? 4 : 2 });
    if (fine && k % 2) pane(p, rear, u, 1, 9.5, 13.5, GLASS, 0.15);
  }
  band(p, rear, { y0: 15.4, y1: 16, out: 0.4, color: DEEP });
  band(p, rear, { y0: 7.6, y1: 8.2, out: 0.9, color: DEEP });
  for (const s of [-1, 1]) {
    const f = s > 0 ? line([FW - 1, z0], [FW - 1, cz]) : line([-FW + 1, cz], [-FW + 1, z0]);
    for (let k = 0; k < 6; k++) light(p, f, (k + 0.5) * f.span / 6, 0.9, 17, 19, { color: DARK, w: 0.15, seg: fine ? 4 : 2 });
  }
  // le torri: due alte dietro, due basse dietro la facciata
  const tower = (x, z, r, top, arches) => {
    const n = fine ? 16 : 10;
    drum(p, { x, z, n, r0: r, y0: 0, y1: top - 3, color: BRICK, low: shade(BRICK, 0.72), top: null });
    drum(p, { x, z, n, r0: r + 0.2, y0: top - 9, y1: top - 8.3, color: DEEP, top: null });
    drum(p, { x, z, n: arches, r0: r * 0.99, y0: top - 3, y1: top, color: BRICK, top: null });
    drum(p, { x, z, n, r0: r + 0.7, r1: 0, y0: top, y1: top + 2.4, color: TILE, low: shade(TILE, 0.85) });
    for (let k = 0; k < arches; k += fine ? 1 : 2) {
      const a = k / arches * TAU, d = r * 0.99 * Math.cos(Math.PI / arches) + 0.05, o = [x + d * Math.sin(a), z + d * Math.cos(a)], t = [Math.cos(a), -Math.sin(a)];
      const f = line([o[0] - t[0], o[1] - t[1]], [o[0] + t[0], o[1] + t[1]]);
      light(p, f, 1, 0.9, top - 2.6, top - 1.4, { color: DARK, w: 0.1, seg: fine ? 4 : 2 });
    }
  };
  for (const x of [-cx, cx].slice(0, m.torri_alte)) tower(x, back + R + 0.5, R, TH - 2.4, 8);
  for (const s of [-1, 1]) tower(s * 24, z0 + 1, 4.5, H + 4.6, 8);
  // la balaustra dei fianchi corti, fino al filo della larghezza
  for (const s of [-1, 1]) box(p, s < 0 ? [-W, -FW + 1] : [FW - 1, W], [0, 13], [cz + 10, z0 - 4], "#c9ad84", { top: TILE });
}, { turned: true });
