// piazza-di-spagna: la scalinata di travertino che si allarga e si stringe e si divide in due rami, con la Barcaccia ai piedi
// e in cima l'obelisco e i due campanili di Trinità dei Monti. Le regole di WORKS (works.js). I pezzi comuni sono in
// parts.js e parts-chiese.js.
import { ball, box, disc, drum, line, plate, round, shade, sides, wall, band, columns, pediment, rail, cross, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("piazza-di-spagna", {
  larghezza_m: 53.4, lunghezza_m: 168, dislivello_m: 23, altezza_m: 60, campanili: 2, obelischi: 1,
}, (p, fine, m) => {
  const TREAD = "#e4dccb", RISER = "#a49884", PARAPET = "#f0e9d8", OCHRE = "#d6a566", PLASTER = "#dcb58a", WHITE = "#f1ede2", LEAD = "#9097a0",
    GLASS = "#45474c", WATER = "#63b0b4", MARBLE = "#ded5c0", GRANITE = "#c89c84", GREEN = "#55784a", DOOR = "#4a3a2c";
  const W = m.larghezza_m / 2, L = m.lunghezza_m / 2, TOP = m.dislivello_m, MID = 12;
  const Z = { pool: L - 5.5, foot: L - 17, mid0: L - 48, mid1: L - 59, top: L - 87, church: L - 110 };

  // rampa di gradini fra i due fili left(t) e right(t), da (z0, y0) a (z1, y1), coi parapetti chiari ai lati
  const flight = (z0, z1, y0, y1, left, right, n) => {
    for (let k = 0; k < n; k++) {
      const [t0, t1] = [k / n, (k + 1) / n], za = z0 + (z1 - z0) * t0, zb = z0 + (z1 - z0) * t1, y = y0 + (y1 - y0) * t1, under = y0 + (y1 - y0) * t0;
      p.quad([left(t0), under, za], [right(t0), under, za], [right(t0), y, za], [left(t0), y, za], RISER);
      p.quad([left(t0), y, za], [right(t0), y, za], [right(t1), y, zb], [left(t1), y, zb], TREAD);
      for (const edge of [left, right]) {
        p.quad([edge(t0), 0, za], [edge(t1), 0, zb], [edge(t1), y + 1.3, zb], [edge(t0), under + 1.3, za], [shade(PARAPET, 0.72), shade(PARAPET, 0.72), PARAPET, PARAPET]);
      }
    }
  };

  // --- la prima rampa: larga ai piedi, stretta a metà, di nuovo larga al ripiano; due cordoli la dividono in tre ---
  const wide = t => 20 - 5.5 * Math.sin(Math.PI * t);
  const STEPS = fine ? 26 : 7;
  flight(Z.foot, Z.mid0, 0, MID, t => -wide(t), wide, STEPS);
  if (fine) for (const s of [-0.38, 0.38]) for (let k = 0; k < 9; k++) {
    const t = (k + 0.5) / 9, x = s * wide(t), z = Z.foot + (Z.mid0 - Z.foot) * t, y = MID * t;
    box(p, [x - 0.45, x + 0.45], [y - 0.5, y + 1.5], [z - 0.45, z + 0.45], PARAPET);
  }
  for (const s of [-1, 1]) {
    box(p, [s * 20 - 1, s * 20 + 1], [0, 3.2], [Z.foot - 1, Z.foot + 1], PARAPET);
    if (fine) ball(p, [s * 20, 4, Z.foot], 0.85, PARAPET, 7);
  }
  // il primo ripiano, col muro sotto
  box(p, [-wide(1), wide(1)], [0, MID], [Z.mid1, Z.mid0], PARAPET, { low: shade(PARAPET, 0.72), top: TREAD });

  box(p, [-9.6, 9.6], [0, MID], [Z.top, Z.mid1], PARAPET, { low: shade(PARAPET, 0.72), top: TREAD });

  // --- il muro bombato di mezzo, con gli specchi color ocra, e i due rami che gli girano attorno ---
  const belly = k => { const a = -Math.PI / 2 + Math.PI * k / (fine ? 8 : 3); return [9 * Math.sin(a), Z.top + 6 + 10 * Math.cos(a)]; };
  const M = fine ? 8 : 3, rim = Array.from({ length: M + 1 }, (_, k) => belly(k));
  for (let k = 0; k < M; k++) {
    const f = line(rim[k], rim[k + 1]);
    wall(p, f, { y0: MID, y1: TOP, color: PARAPET });
    wall(p, f, { u0: fine ? 0.5 : 0.8, u1: f.span - (fine ? 0.5 : 0.8), y0: MID + 1.6, y1: TOP - 2.4, w: 0.12, color: OCHRE });
    if (fine) {
      band(p, f, { y0: TOP - 1.2, y1: TOP, out: 0.5, color: PARAPET });
      rail(p, f, { y: TOP, h: 1.4, n: 3, color: PARAPET });
    }
  }
  plate(p, [...rim, [-9, Z.top]], TOP, TREAD);
  const side = s => {
    const inner = t => 9.4 + 1.2 * Math.sin(Math.PI * t), outer = t => wide(1) + 4 * Math.sin(Math.PI * t);
    flight(Z.mid1, Z.top, MID, TOP, t => (s > 0 ? inner(t) : -outer(t)), t => (s > 0 ? outer(t) : -inner(t)), fine ? 22 : 5);
    // il verde ai lati
    box(p, s > 0 ? [19, W - 1] : [1 - W, -19], [0, 9], [Z.top, Z.mid0 - 4], PLASTER, { low: shade(PLASTER, 0.7), top: GREEN });
    if (fine) for (let k = 0; k < 4; k++) tree(p, [s * (22.5 + (k % 2) * 2), 9, Z.top + 4 + k * 5.5], 4.5 + (k % 2), 1.9, GREEN, 6);
  };
  side(-1); side(1);

  // --- la terrazza in cima, sopra il suo muro, con la balaustrata ---
  box(p, [-W, W], [0, TOP], [-L, Z.top], PLASTER, { low: shade(PLASTER, 0.68), top: TREAD });
  const edge = line([-W, Z.top], [W, Z.top]);
  band(p, edge, { y0: TOP - 1.2, y1: TOP, out: 0.4, color: PARAPET });
  for (const [u0, u1] of [[0, W - 18.5], [W + 18.5, 2 * W]]) {
    rail(p, edge, { u0, u1, y: TOP, h: 1.4, n: fine ? 6 : 2, color: PARAPET });
  }

  // --- l'obelisco sul suo piedistallo ---
  p.within(([x, y, z]) => [x, y + TOP, z + Z.top - 8], () => {
    box(p, [-2.2, 2.2], [0, 1.2], [-2.2, 2.2], MARBLE);
    box(p, [-1.5, 1.5], [1.2, 7], [-1.5, 1.5], MARBLE);
    box(p, [-1.8, 1.8], [7, 7.8], [-1.8, 1.8], PARAPET);
    drum(p, { n: 4, r0: 1.05 * Math.SQRT2, r1: 0.65 * Math.SQRT2, y0: 7.8, y1: 22, color: GRANITE, top: null });
    drum(p, { n: 4, r0: 0.65 * Math.SQRT2, r1: 0, y0: 22, y1: 23.6, color: GRANITE });
    cross(p, [0, 0], 23.4, 25.6, "#5c5148", fine ? 0.6 : 0, 0.14);
  });

  // --- Trinità dei Monti: la facciata fra i due campanili con le cupolette ---
  const zf = Z.church, HW = 13.5;
  p.within(([x, y, z]) => [x, y + TOP, z], () => {
    box(p, [-HW, HW], [0, 20], [-L, zf], WHITE, { top: null });
    // la navata dietro, col tetto di coppi
    p.quad([-HW, 20, -L], [0, 24, -L], [0, 24, zf - 1], [-HW, 20, zf - 1], "#b56f50");
    p.quad([HW, 20, -L], [0, 24, -L], [0, 24, zf - 1], [HW, 20, zf - 1], "#c58060");
    p.tri([-HW, 20, zf - 0.1], [HW, 20, zf - 0.1], [0, 24, zf - 0.1], WHITE);
    p.tri([-HW, 20, -L], [HW, 20, -L], [0, 24, -L], WHITE);
    for (const g of fine ? [line([HW, zf], [HW, -L]), line([-HW, -L], [-HW, zf])] : []) {
      for (let k = 0; k < 6; k++) arched(p, g, (k + 0.5) * g.span / 6, 1.3, 12, 16.5, { color: GLASS, seg: 3, w: 0.1 });
    }
    const f = line([-HW, zf], [HW, zf]);
    band(p, f, { y0: 11.5, y1: 13, out: 0.7, color: PARAPET });
    band(p, f, { y0: 19, y1: 20, out: 0.5, color: PARAPET });
    arched(p, f, HW, 4.8, 14, 14.4, { color: GLASS, seg: fine ? 8 : 3 });
    arched(p, f, HW, 1.7, 0, 5.5, { color: DOOR, seg: fine ? 5 : 2 });
    pediment(p, f, HW - 4, HW + 4, 8.6, 2.6, { color: PARAPET, edge: 0.6, out: 0.8 });
    if (fine) {
      columns(p, f, { u0: HW - 3, u1: HW + 3, n: 1, last: true, y0: 0, y1: 8.6, r: 0.55, w: 0.5, sides: 7, color: PARAPET });
      for (const u of [0.7, 6.8, 20.2, 26.3]) columns(p, f, { u0: u, n: 1, y0: 0, y1: 11.5, r: 0.5, w: 0.15, half: true, sides: 6, color: PARAPET });
      for (const u of [3.8, 23.2]) { arched(p, f, u, 1.1, 3, 6.5, { color: "#8d8674" }); disc(p, f, u, 9.3, 0.9, GLASS, 0.15, 8); }
      for (const dx of [-1.6, 1.6]) p.quad(f(HW + dx - 0.15, 14, 0.2), f(HW + dx + 0.15, 14, 0.2), f(HW + dx + 0.15, 18.4, 0.2), f(HW + dx - 0.15, 18.4, 0.2), PARAPET);
    }
    disc(p, f, 3.8, 16.2, 1.9, fine ? "#f7f4ea" : GLASS, 0.15, fine ? 14 : 6);
    if (fine) { disc(p, f, 3.8, 16.2, 1.4, "#6e6a60", 0.22, 12); disc(p, f, HW * 2 - 3.8, 16.2, 1.6, "#d9d3c2", 0.15, 12); }
    for (const s of [-1, 1]) {
      p.within(([x, y, z]) => [x + s * 9.6, y, z + zf - 3.6], () => {
        const r = 3.7;
        box(p, [-r, r], [20, 28.2], [-r, r], WHITE, { top: PARAPET });
        box(p, [-r - 0.35, r + 0.35], [27.2, 28.2], [-r - 0.35, r + 0.35], PARAPET);
        for (const g of sides(4, r * Math.SQRT2)) arched(p, g, g.span / 2, 1.4, 21.4, 25, { color: GLASS, seg: fine ? 5 : 2, w: 0.1 });
        pediment(p, line([-r, r], [r, r]), 0, 2 * r, 28.2, 1.8, { color: PARAPET, edge: 0.5, out: 0.3 });
        drum(p, { n: 8, r0: 2.9, y0: 28.2, y1: 30.8, color: WHITE, top: PARAPET });
        const dome = [[2.9, 30.8], [2.6, 32.4], [1.7, 33.6], [0.7, 34.1]];
        for (let k = 0; k + 1 < dome.length; k++) drum(p, { n: fine ? 8 : 6, r0: dome[k][0], r1: dome[k + 1][0], y0: dome[k][1], y1: dome[k + 1][1], color: LEAD, top: null });
        drum(p, { n: 6, r0: 0.75, y0: 34, y1: 35.2, color: WHITE });
        cross(p, [0, 0], 35.2, m.altezza_m - TOP, "#57524a", fine ? 0.6 : 0, 0.14);
      });
    }
  });

  // --- la Barcaccia: la barca di travertino nella sua vasca ovale ---
  p.within(([x, y, z]) => [x, y, z + Z.pool], () => {
    const N = fine ? 24 : 6, out = round(8, 5.5, N), inn = round(7.3, 4.8, N);
    for (let k = 0; k < N; k++) {
      const [a, b, c, d] = [out[k], out[(k + 1) % N], inn[(k + 1) % N], inn[k]];
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.7, b[1]], [a[0], 0.7, a[1]], MARBLE);
      p.quad([a[0], 0.7, a[1]], [b[0], 0.7, b[1]], [c[0], 0.7, c[1]], [d[0], 0.7, d[1]], PARAPET);
    }
    plate(p, inn, 0.45, WATER);
    // lo scafo a fuso, più grande del vero di un quarto, con prua e poppa rialzate
    const n = fine ? 16 : 6, hull = (k, rx, rz, y) => { const a = k / n * 2 * Math.PI, c = Math.cos(a); return [rx * c, y + (y > 1 ? 1.5 * c ** 6 : 0), rz * Math.sin(a)]; };
    for (let k = 0; k < n; k++) {
      p.quad(hull(k, 4.8, 2, 0.45), hull(k + 1, 4.8, 2, 0.45), hull(k + 1, 6.4, 3.2, 1.7), hull(k, 6.4, 3.2, 1.7), [shade(MARBLE, 0.75), shade(MARBLE, 0.75), PARAPET, PARAPET]);
      p.quad(hull(k, 6.4, 3.2, 1.7), hull(k + 1, 6.4, 3.2, 1.7), hull(k + 1, 5.4, 2.5, 1.5), hull(k, 5.4, 2.5, 1.5), PARAPET);
      p.tri(hull(k, 5.4, 2.5, 1.5), hull(k + 1, 5.4, 2.5, 1.5), [0, 1.35, 0], WATER);
    }
    drum(p, { n: 6, r0: 0.45, y0: 1.3, y1: 2.4, color: MARBLE, top: null });
    drum(p, { n: fine ? 10 : 6, r0: 0.6, r1: 1.7, y0: 2.4, y1: 2.9, color: PARAPET, top: WATER });
  });
}, { turned: true });
