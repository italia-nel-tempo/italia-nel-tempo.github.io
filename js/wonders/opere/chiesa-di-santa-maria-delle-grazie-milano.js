// chiesa-di-santa-maria-delle-grazie-milano: la grande tribuna del Bramante, un cubo di cotto a riquadri chiari con le
// absidi tonde e il tiburio a loggia, dietro la navata gotica bassa di mattoni, col chiostro di fianco. Le regole di WORKS.
import { GRASS, TILE, arcade, box, disc, drum, faces, hall, line, moved, pane, ring, shade, sides, wall, work } from "../parts.js";
import { arched, mass, rake } from "../parts-chiese.js";

export default work("chiesa-di-santa-maria-delle-grazie-milano", {
  lunghezza_m: 80, larghezza_m: 60, altezza_m: 48, altezza_tiburio_m: 35, altezza_navata_m: 19, lati_tiburio: 16,
}, (p, fine, m) => {
  const BRICK = "#a75f47", COTTO = "#bd6f4d", CREAM = "#e4d8c2", STONE = "#d9d3c4", DARK = "#3a2a22", ROOF = TILE, LEAD = "#8b7a6c";
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2;
  // l'asse della chiesa (x = A) e il centro della tribuna (z = C); il chiostro sta a sinistra
  const A = X - 17, C = -Z + 26, N = m.altezza_navata_m, H = 22, R = 11.4, T = m.altezza_tiburio_m, S = m.lati_tiburio;

  // --- la navata gotica, le cappelle ai lati e la facciata a salienti --------------------------------------------------
  const F = Z - 0.5;
  hall(p, [A - 8, A + 8], [C + R, F - 1.5], [0, 14, N - 0.4], { axis: "z", color: BRICK, tile: ROOF, over: 0.4 });
  for (const s of [-1, 1]) {
    const x = A + s * 15.4, from = A + s * 8;
    box(p, [Math.min(x, from), Math.max(x, from)], [0, 10.5], [C + R, F - 1.5], BRICK, { low: shade(BRICK, 0.74), top: null });
    p.quad([x + s * 0.5, 10.3, C + R], [x + s * 0.5, 10.3, F - 1.5], [from, 13.8, F - 1.5], [from, 13.8, C + R], ROOF);
    const f = s > 0 ? line([x, F - 1.5], [x, C + R]) : line([x, C + R], [x, F - 1.5]);
    for (let k = 0; k < (fine ? 7 : 3); k++) {
      const u = (k + 0.5) * f.span / (fine ? 7 : 3);
      arched(p, f, u, fine ? 0.9 : 2, 3.5, 7.5, { seg: fine ? 4 : 2, color: DARK });
      if (fine) pane(p, f, u - f.span / 14, 0.5, 0, 10.2, shade(BRICK, 1.12), 0.4);
    }
  }
  p.within(moved(A, 0, 0), () => {
    const outline = [[-16.5, 0], [16.5, 0], [16.5, 11], [8.4, 14.6], [8.4, 14.8], [0, N]];
    mass(p, [...outline, ...outline.slice(2, -1).reverse().map(([x, y]) => [-x, y])], [F - 1.5, F], COTTO, { fade: 6 });
    for (const [a, b] of [[[-16.5, 11], [-8.4, 14.7]], [[-8.4, 14.7], [0, N]], [[0, N], [8.4, 14.7]], [[8.4, 14.7], [16.5, 11]]]) {
      rake(p, a, b, 0.5, [F - 1.5, Z], STONE, false);
    }
    const g = line([-16.5, F], [16.5, F]), mid = 16.5;
    arched(p, g, mid, 2.6, 0, 6, { seg: fine ? 6 : 2, color: STONE, w: 0.14 });
    pane(p, g, mid, 1.5, 0, 4.6, DARK, 0.26);
    for (const s of [-1, 1]) {
      disc(p, g, mid + s * 5, 10.5, 1.3, STONE, 0.12, fine ? 10 : 4);
      disc(p, g, mid + s * 5, 10.5, 0.9, DARK, 0.22, fine ? 10 : 4);
      arched(p, g, mid + s * 11.5, 1, 3, 6.6, { seg: fine ? 4 : 2, color: DARK });
      if (fine) for (const u of [3.4, 8.2, 16.1]) pane(p, g, mid + s * u, 0.45, 0, u < 10 ? 13 : 10.6, BRICK, 0.4);
    }
    disc(p, g, mid, 13.4, 1.9, STONE, 0.12, fine ? 12 : 4);
    disc(p, g, mid, 13.4, 1.4, DARK, 0.22, fine ? 12 : 4);
  });

  // --- la tribuna: il cubo a riquadri, le due absidi ai fianchi e il coro con la sua abside ----------------------------
  const tondo = (f, u, y, r) => { disc(p, f, u, y, r, COTTO, 0.24, 8); disc(p, f, u, y, r * 0.6, CREAM, 0.34, 8); };
  // un riquadratura di fronte: zoccolo di cotto, fascia alta chiara coi tondi
  const dress = (f, n) => {
    const step = f.span / n;
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * step;
      pane(p, f, u, step * 0.36, 12.5, H - 1.6, CREAM, 0.12);
      pane(p, f, u, step * 0.3, 2, 9.5, shade(BRICK, 1.14), 0.12);
      if (fine) { tondo(f, u, 17.6, Math.min(1.3, step * 0.24)); pane(p, f, u, step * 0.2, 13.2, 15.2, DARK, 0.2); }
    }
    pane(p, f, f.span / 2, f.span / 2, 10.6, 11.6, STONE, 0.16);
    pane(p, f, f.span / 2, f.span / 2, H - 0.9, H, STONE, 0.2);
  };
  box(p, [A - R, A + R], [0, H], [C - R, C + R], COTTO, { low: shade(BRICK, 0.74), top: ROOF });
  for (const f of faces([A - R, A + R], [C - R, C + R])) dress(f, 4);
  // absidi tonde: r raggio, al centro del lato, girate di turn (0 = verso +z)
  const bay = (x, z, turn, r, h) => p.within(moved(x, 0, z, turn), () => {
    const n = fine ? 8 : 4, at = k => [r * Math.sin((k / n - 0.5) * Math.PI), r * Math.cos((k / n - 0.5) * Math.PI)];
    for (let k = 0; k < n; k++) {
      const f = line(at(k), at(k + 1)), u = f.span / 2;
      wall(p, f, { y0: 0, y1: h, color: COTTO, low: shade(BRICK, 0.74) });
      pane(p, f, u, u * 0.8, 10.5, h - 1.4, CREAM, 0.12);
      pane(p, f, u, u, h - 0.8, h, STONE, 0.16);
      if (fine) { tondo(f, u, h - 3.4, Math.min(0.9, u * 0.6)); pane(p, f, u, u * 0.62, 2, 8.6, shade(BRICK, 1.14), 0.12); pane(p, f, u, u, 9.4, 10.3, STONE, 0.16); }
      const [a, b] = [at(k), at(k + 1)];
      p.tri([a[0], h, a[1]], [b[0], h, b[1]], [0, h + r * 0.36, 0], ROOF);
    }
  });
  bay(A - 9, C, -Math.PI / 2, 8, 17.5);
  bay(A + 9, C, Math.PI / 2, 8, 17.5);
  const choir = [C - R - 7, C - R], endR = m.lunghezza_m / 2 + choir[0];
  box(p, [A - 7, A + 7], [0, H - 3], choir, COTTO, { low: shade(BRICK, 0.74), top: ROOF });
  for (const f of [faces([A - 7, A + 7], choir).e, faces([A - 7, A + 7], choir).w]) {
    pane(p, f, f.span / 2, f.span * 0.4, 11.5, H - 4.4, CREAM, 0.12);
    if (fine) tondo(f, f.span / 2, 15, 1.2);
  }
  bay(A, choir[0], Math.PI, Math.min(7, endR), 17);

  // --- il tiburio a sedici lati con la loggia, il tetto basso e la lanterna --------------------------------------------
  p.within(moved(A, 0, C), () => {
    const r = R * 0.97, roofAt = T - 4;
    drum(p, { n: S, r0: r, y0: H, y1: 27.4, color: CREAM, low: shade(CREAM, 0.86), top: null });
    drum(p, { n: S, r0: r * 1.05, y0: 26.8, y1: 27.8, color: COTTO, top: ROOF });
    for (const f of sides(S, r)) {
      pane(p, f, f.span / 2, f.span * 0.16, 23, 25.6, DARK, 0.1);
      if (fine) pane(p, f, 0, 0.4, H, 26.8, COTTO, 0.14);
    }
    const inner = r * 0.9;
    drum(p, { n: S, r0: inner, y0: 27.8, y1: roofAt, color: STONE, top: null });
    // la loggia: i vani scuri fra le colonnine chiare
    for (const f of sides(S, inner)) {
      for (const u of fine ? [0.28, 0.72] : [0.5]) arched(p, f, f.span * u, f.span * (fine ? 0.16 : 0.3), 28.2, 29.6, { seg: fine ? 4 : 2, color: DARK });
    }
    drum(p, { n: S, r0: r * 1.02, y0: roofAt - 0.9, y1: roofAt, color: COTTO, top: null });
    drum(p, { n: S, r0: r * 1.06, r1: 2.6, y0: roofAt, y1: T + 2, color: ROOF, low: shade(ROOF, 0.8), top: LEAD });
    const k = fine ? 8 : 4;
    drum(p, { n: k, r0: 2.4, y0: T + 2, y1: T + 7, color: STONE, top: null });
    if (fine) for (const f of sides(8, 2.4)) arched(p, f, f.span / 2, 0.5, T + 3, T + 5.4, { seg: 3, color: DARK });
    drum(p, { n: k, r0: 2.9, r1: 0.9, y0: T + 7, y1: T + 9.4, color: LEAD });
    drum(p, { n: 4, r0: 0.7, r1: 0, y0: T + 9.4, y1: m.altezza_m, color: LEAD });
  });
  // il campanile sottile all'angolo della tribuna, verso il chiostro
  const tx = A - R - 0.4, tz = C + R - 2.6;
  box(p, [tx - 2.6, tx + 2.6], [0, 31], [tz - 2.6, tz + 2.6], COTTO, { low: shade(BRICK, 0.74), top: null });
  drum(p, { x: tx, z: tz, n: 4, r0: 4.2, r1: 0, y0: 31, y1: 33.6, color: ROOF });
  for (const f of faces([tx - 2.6, tx + 2.6], [tz - 2.6, tz + 2.6])) {
    arched(p, f, f.span / 2, 1.2, 26, 28.4, { seg: fine ? 4 : 2, color: DARK });
    if (fine) for (const y of [12, 24, 30]) pane(p, f, f.span / 2, 2.6, y, y + 0.6, STONE, 0.14);
  }

  // --- il chiostro piccolo col suo prato ------------------------------------------------------------------------------
  const x0 = -X, x1 = A - 15.4, z0 = C + 5, z1 = C + 31, d = 4.5;
  p.quad([x0 + d, 0.15, z1 - d], [x1 - d, 0.15, z1 - d], [x1 - d, 0.15, z0 + d], [x0 + d, 0.15, z0 + d], GRASS);
  const out = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], inn = [[x0 + d, z1 - d], [x1 - d, z1 - d], [x1 - d, z0 + d], [x0 + d, z0 + d]];
  for (let k = 0; k < 4; k++) {
    const [a, b, c, e] = [out[k], out[(k + 1) % 4], inn[k], inn[(k + 1) % 4]];
    wall(p, line(a, b), { y0: 0, y1: 8, color: COTTO });
    // le arcate sul cortile: guardano verso il centro del chiostro
    const i = line(e, c);
    wall(p, i, { y0: 0, y1: 6.6, color: CREAM });
    for (let j = 0; j < (fine ? 6 : 2); j++) arched(p, i, (j + 0.5) * i.span / (fine ? 6 : 2), i.span / (fine ? 17 : 6), 0, 3.4, { seg: fine ? 4 : 2, color: DARK });
    p.quad([a[0], 8, a[1]], [b[0], 8, b[1]], [e[0], 6.6, e[1]], [c[0], 6.6, c[1]], ROOF);
  }
}, { turned: true });
