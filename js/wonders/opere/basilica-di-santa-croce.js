// basilica-di-santa-croce: la facciata neogotica di marmo bianco a tre cuspidi, il campanile a punta e il chiostro col prato
// sul fianco. Membro del complesso di Santa Croce: sta come nel mondo, con la facciata verso ovest-nord-ovest; la Cappella
// Pazzi è un'opera a sé e nel chiostro resta il suo posto. Le regole di WORKS (works.js).
import { GRASS, TILE, arcade, box, cross, disc, drum, faces, hall, line, moved, pane, plate, shade, sides, wall, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export const ASSE = 29.5 * Math.PI / 180, SPOSTA = [14.31, 11.17];

export default work("basilica-di-santa-croce", {
  lunghezza_m: 121, larghezza_m: 97, facciata_m: 40.7, altezza_m: 78.45, altezza_cuspide_m: 42.5, altezza_torrette_m: 35, cuspidi: 3,
  campanili: 1,
}, (p, fine, m) => {
  const MARBLE = "#e9e5dc", FIELD = "#f6f3ea", GREY = "#6f7c78", PINK = "#c79a8c", STONE = "#b99a72", BRICK = "#a5805c", ROOF = "#93644c",
    TRIM = "#d9cdb4", DARK = "#36291f", BLUE = "#3f5684";
  // x dalla facciata (−37,8) all'abside (83), z a destra di chi guarda la facciata
  p.within(moved(-SPOSTA[0], 0, -SPOSTA[1], -ASSE), () => {
    // --- la facciata ---------------------------------------------------------------------------------------------------
    const X = -36.6, ZL = -25, ZR = ZL + m.facciata_m, mid = -3.5, f = line([X - 1.2, ZL], [X - 1.2, ZR]), U = z => z - ZL;
    const band = (z0, z1, y0, y1, color, w = 0.1) => p.quad(f(U(z0), y0, w), f(U(z1), y0, w), f(U(z1), y1, w), f(U(z0), y1, w), color);
    const parts = [[ZL, -13.8, 17.5, 21.7], [-13.8, 6.8, 30, 38], [6.8, ZR, 17.5, 21.7]];
    for (const [z0, z1, eave, apex] of parts) {
      const c = (z0 + z1) / 2, w = (z1 - z0) / 2;
      box(p, [X - 1.2, X + 1.4], [0, eave], [z0, z1], MARBLE, { low: shade(MARBLE, 0.8) });
      for (const x of [X - 1.2, X + 1.4]) p.tri([x, eave, z0], [x, eave, z1], [x, apex, c], MARBLE);
      // la cuspide: due cornici inclinate grigie e il campo chiaro con la stella o il tondo
      for (const [za, ya, zb, yb] of [[z0, eave, c, apex], [c, apex, z1, eave]]) {
        p.quad(f(U(za), ya, 0.35), f(U(zb), yb, 0.35), f(U(zb), yb - 1.1, 0.35), f(U(za), ya - 1.1, 0.35), GREY);
        p.quad([X - 1.2, ya, za], [X - 1.2, yb, zb], [X + 1.4, yb, zb], [X + 1.4, ya, za], shade(MARBLE, 0.92));
      }
      p.tri(f(U(c - w * 0.72), eave + 0.2, 0.15), f(U(c + w * 0.72), eave + 0.2, 0.15), f(U(c), apex - 2.4, 0.15), FIELD);
      const r = c === mid ? 2.6 : 1.3, y = eave + (apex - eave) * 0.34;
      disc(p, f, U(c), y, r, c === mid ? BLUE : GREY, 0.25, fine ? 12 : 6);
      if (fine) disc(p, f, U(c), y, r * 0.42, TRIM, 0.35, 6);
      // il portale col suo timpano a punta
      const pw = c === mid ? 3.4 : 2.4, ph = c === mid ? 9 : 7;
      p.tri(f(U(c - pw - 1), ph, 0.2), f(U(c + pw + 1), ph, 0.2), f(U(c), ph + pw * 2, 0.2), GREY);
      p.tri(f(U(c - pw), ph + 0.35, 0.28), f(U(c + pw), ph + 0.35, 0.28), f(U(c), ph + pw * 2 - 1.2, 0.28), MARBLE);
      arched(p, f, U(c), pw, 0, ph - pw * 0.5, { rise: pw, keen: true, seg: fine ? 8 : 3, color: PINK, w: 0.34 });
      arched(p, f, U(c), pw * 0.62, 0, ph - pw * 0.7, { rise: pw * 0.62, keen: true, seg: fine ? 8 : 3, color: DARK, w: 0.42 });
    }
    // le fasce di marmo colorato
    for (const y of [12.6, 17.5]) band(ZL, ZR, y - 0.35, y + 0.35, GREY, 0.45);
    band(-13.8, 6.8, 29.4, 30.1, GREY, 0.45);
    if (fine) {
      for (let z = ZL + 2.2; z < ZR - 1; z += 3.4) { band(z, z + 0.3, 12.9, 17.1, PINK); band(z, z + 0.3, 0, 5, GREY); }
      for (const z of [-11.4, -8.6, 1.6, 4.4]) band(z, z + 0.35, 18, 29.3, GREY);
    }
    // il rosone
    disc(p, f, U(mid), 24.4, 3.7, GREY, 0.2, fine ? 20 : 8);
    disc(p, f, U(mid), 24.4, 2.7, DARK, 0.3, fine ? 16 : 8);
    // le torrette ai lati della cuspide di mezzo, i pinnacoli agli angoli e la croce
    for (const [z, top, r] of [[-13.8, m.altezza_torrette_m, 1.1], [6.8, m.altezza_torrette_m, 1.1], [-24.3, 22.4, 0.8], [15, 22.4, 0.8]]) {
      box(p, [X - r, X + r], [0, top - 5], [z - r, z + r], MARBLE, { low: shade(MARBLE, 0.8) });
      drum(p, { x: X, z, n: 4, r0: r * Math.SQRT2 * 1.15, r1: 0, y0: top - 5, y1: top, color: TRIM });
    }
    cross(p, [X + 0.4, mid], 37.5, m.altezza_cuspide_m, "#6b5a3c", fine ? 1 : 0, 0.35);

    // --- navata e fianchi coi timpani in fila --------------------------------------------------------------------------
    hall(p, [X + 1.4, 55], [-15.4, 7.1], [0, 22, 30.5], { axis: "x", color: STONE, tile: ROOF, over: 0.4 });
    for (const [z0, z1, s] of [[-24.7, -15.4, -1], [7.1, 15.7, 1]]) {
      const n = 7, step = (55 - (X + 1.4)) / n, edge = s < 0 ? z0 : z1, back = s < 0 ? z1 : z0;
      for (let k = 0; k < n; k++) {
        const xs = [X + 1.4 + k * step, X + 1.4 + (k + 1) * step];
        hall(p, xs, [z0, z1], [0, 13, 18.5], { axis: "z", color: STONE, tile: ROOF, over: 0 });
        const g = s < 0 ? line([xs[1], edge], [xs[0], edge]) : line([xs[0], edge], [xs[1], edge]);
        arched(p, g, g.span / 2, 0.9, 5, 11.5, { keen: true, rise: 1.6, seg: fine ? 4 : 2, color: DARK });
      }
      for (let k = 0; fine && k < 14; k++) {
        const x = X + 5 + k * 6.4;
        arched(p, s < 0 ? line([x + 1, back], [x, back]) : line([x, back], [x + 1, back]), 0.5, 0.7, 18.8, 20.4, { seg: 3, color: DARK });
      }
    }
    // --- transetto, cappelle e abside ------------------------------------------------------------------------------------
    hall(p, [55, 69], [-42.7, 26.4], [0, 22, 27.5], { axis: "z", color: STONE, tile: ROOF, over: 0 });
    hall(p, [69, 76], [-42.5, 26], [0, 16, 19], { axis: "z", color: BRICK, tile: ROOF, over: 0 });
    for (const s of [-1, 1]) {
      const g = s < 0 ? line([69, -42.7], [55, -42.7]) : line([55, 26.4], [69, 26.4]);
      disc(p, g, g.span / 2, 20.5, 2.4, DARK, 0.15, fine ? 12 : 6);
    }
    const apse = [[76, -10], [80.5, -9], [83, -6], [83, -1], [80.5, 2], [76, 3]];
    for (let k = 0; k + 1 < apse.length; k++) {
      const g = line(apse[k + 1], apse[k]);
      wall(p, g, { y0: 0, y1: 22, color: STONE });
      p.tri([apse[k][0], 22, apse[k][1]], [apse[k + 1][0], 22, apse[k + 1][1]], [74, 27, -3.5], shade(ROOF, 0.9));
      arched(p, g, g.span / 2, g.span * 0.18, 7, 18, { keen: true, rise: g.span * 0.3, seg: fine ? 4 : 2, color: DARK });
    }

    // --- il campanile a punta -----------------------------------------------------------------------------------------------
    const tx = 78.5, tz = 21, R = 3.1, T = m.altezza_m;
    box(p, [tx - R, tx + R], [0, 44], [tz - R, tz + R], BRICK, { low: shade(BRICK, 0.75), top: null });
    box(p, [tx - R - 0.4, tx + R + 0.4], [43.2, 44], [tz - R - 0.4, tz + R + 0.4], TRIM);
    box(p, [tx - R + 0.3, tx + R - 0.3], [44, 54], [tz - R + 0.3, tz + R - 0.3], STONE, { top: null });
    for (const g of faces([tx - R + 0.3, tx + R - 0.3], [tz - R + 0.3, tz + R - 0.3])) {
      arched(p, g, g.span / 2, 1.3, 45.5, 50.5, { keen: true, rise: 2, seg: fine ? 6 : 2, color: DARK, w: 0.12 });
      p.tri(g(0, 54, 0.15), g(g.span, 54, 0.15), g(g.span / 2, 59.5, 0.15), TRIM);
      p.tri(g(1, 54.3, 0.25), g(g.span - 1, 54.3, 0.25), g(g.span / 2, 58, 0.25), BRICK);
    }
    drum(p, { x: tx, z: tz, n: 4, r0: (R - 0.3) * Math.SQRT2, r1: 1.6, y0: 54, y1: 68, color: BRICK, top: null });
    box(p, [tx - 2, tx + 2], [68, 69.2], [tz - 2, tz + 2], TRIM, { low: shade(TRIM, 0.6) });
    drum(p, { x: tx, z: tz, n: fine ? 8 : 4, r0: 1.2, y0: 69.2, y1: 72, color: STONE, top: null });
    drum(p, { x: tx, z: tz, n: fine ? 8 : 4, r0: 1.7, r1: 0, y0: 72, y1: T - 0.8, color: shade(BRICK, 0.9) });
    cross(p, [tx, tz], T - 2, T, "#6b5a3c", fine ? 0.7 : 0, 0.2);

    // --- il chiostro: prato, vialetto, gallerie ad arcate su tre lati ----------------------------------------------------------
    p.land(() => {
      plate(p, [[X, 54], [32, 54], [32, 15.7], [X, 15.7]], 0.3, GRASS);
      plate(p, [[X + 4, 37], [32, 37], [32, 34], [X + 4, 34]], 0.4, "#d9ccae");
      if (fine) for (const [x, h] of [[14, 13], [20, 16], [26, 14]]) drum(p, { x, z: 45.5, n: 6, r0: 2, r1: 0, y0: 0.3, y1: h, color: "#3f5c3c", low: "#2c422b" });
    });
    const WING = "#d6c39c";
    const gallery = (a, b, n) => {
      const g = line(a, b);
      if (fine) arcade(p, g, { n, y0: 0, y1: 7.6, open: 0.74, sill: 1.4, spring: 4.6, rise: 2, seg: 4, depth: 2.2, color: WING, jamb: TRIM });
      else {
        wall(p, g, { y0: 0, y1: 7.6, color: WING });
        for (let k = 0; k < 3; k++) arched(p, g, (k + 0.5) * g.span / 3, g.span / 9, 1.4, 4.6, { rise: 2, seg: 2, color: DARK });
      }
      p.quad(g(0, 7.4, 0.4), g(g.span, 7.4, 0.4), g(g.span, 10.2, -3.6), g(0, 10.2, -3.6), ROOF);
    };
    gallery([32, 19.5], [X + 4, 19.5], 14);      // lungo la chiesa, aperta a sud
    gallery([X + 4, 50], [32, 50], 14);          // di fronte, aperta a nord
    gallery([X + 4, 19.5], [X + 4, 50], 6);      // sul lato dell'ingresso, aperta a est
    for (const [x0, x1, z0, z1] of [[X, X + 4, 15.7, 54], [X + 4, 32, 50, 54]]) {
      box(p, [x0, x1], [0, 7.6], [z0, z1], WING, { low: shade(WING, 0.75), top: shade(ROOF, 0.95) });
    }
  });
}, { turned: false, giro: 120 });
