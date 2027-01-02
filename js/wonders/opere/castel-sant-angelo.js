// Castel Sant'Angelo: il grande tamburo tondo del mausoleo dentro la cinta quadrata merlata coi quattro bastioni, sopra il
// blocco alto degli appartamenti e l'angelo di bronzo con le ali aperte.
import { box, corbels, disc, drum, line, merlons, pane, plate, prism, ring, shade, sweep, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const BRICK = "#c6a076", CORE = "#a8957c", TRIM = "#dcc7a2", TILE = "#a8705a", BRONZE = "#3f5248", DARK = "#3b2f26";
// contorno della cinta sulla mappa, metri dal centro, in giro da sud-ovest verso est
const OUTLINE = [[-27.6, 49.9], [35.6, 47.6], [39, 56.9], [48.3, 57.6], [54.7, 54.1], [57.2, 50.6], [57.2, 45.1], [54.5, 40.2],
  [46.6, 34.8], [43.6, -27.1], [57.3, -30], [62.85, -40.1], [61.5, -52.2], [53.1, -60.8], [41.3, -63], [31.7, -57.3], [28.7, -41],
  [-30, -38.6], [-35.2, -52.9], [-45.5, -56.2], [-56.7, -53.4], [-62.85, -47.1], [-62.85, -35.9], [-57.6, -25.8], [-43.9, -22.4],
  [-40.2, 37.2], [-52.5, 43.5], [-54.1, 48.6], [-51, 56.8], [-42.3, 62], [-34.6, 61.4], [-30, 57.3]];

export default work("castel-sant-angelo", {
  larghezza_m: 125.7, profondita_m: 126, altezza_m: 48, diametro_tamburo_m: 70, altezza_tamburo_m: 31, bastioni: 4,
}, (p, fine, m) => {
  const R = m.diametro_tamburo_m / 2, T = m.altezza_tamburo_m, H = m.altezza_m, CX = 2.2, CZ = 4, WALL = 10.5;
  // la cinta: piede a scarpa sul contorno, muro rientrato, beccatelli che tornano al filo, merli
  const inner = OUTLINE.map(([x, z]) => [x * (1 - 1.5 / 62.85), z * (1 - 1.5 / 63)]);
  inner.forEach((a, k) => {
    const b = inner[(k + 1) % inner.length], A = OUTLINE[k], B = OUTLINE[(k + 1) % inner.length];
    p.quad([A[0], 0, A[1]], [B[0], 0, B[1]], [b[0], 4, b[1]], [a[0], 4, a[1]], [shade(BRICK, 0.6), shade(BRICK, 0.6), shade(BRICK, 0.82), shade(BRICK, 0.82)]);
    const f = line(a, b);
    wall(p, f, { y0: 4, y1: WALL - 2, color: BRICK, low: shade(BRICK, 0.84) });
    if (!fine) { wall(p, f, { y0: WALL - 2, y1: WALL + 2.4, w: 0.8, color: shade(BRICK, 1.06) }); return; }
    const n = Math.max(1, Math.round(f.span / 3));
    corbels(p, f, { n, y0: WALL - 2, y1: WALL - 0.4, out: 1, lip: 1, color: shade(BRICK, 1.05) });
    merlons(p, f, { n: Math.max(1, Math.round(f.span / 4.4)), y: WALL + 0.6, h: 1.8, w: 1, deep: 0.9, color: shade(BRICK, 1.08), plain: f.span < 11 });
    if (f.span > 25) for (let i = 1; i < 6; i++) pane(p, f, i * f.span / 6, 0.6, 5.6, 7.4, DARK);
  });
  plate(p, inner, WALL - 0.3, shade(CORE, 0.9));
  // dentro la cinta: le caserme a nord; sul bastione di sud-est la torretta tonda
  box(p, [13, 41], [WALL - 0.5, 18], [-39.5, -31], shade(BRICK, 0.94), { top: TILE });
  box(p, [-40, -30], [WALL - 0.5, 16], [-36, -20], BRICK, { top: TILE });
  drum(p, { x: 46, z: 45, n: fine ? 12 : 6, r0: 7, y0: WALL - 0.5, y1: 19, color: BRICK, top: shade(CORE, 1.05) });
  if (fine) {
    for (let k = 0; k < 12; k++) {
      const q = (a, r) => [46 + r * Math.sin(a), 45 + r * Math.cos(a)], a = k / 12 * 2 * Math.PI;
      const f = line(q(a - 0.26, 7), q(a + 0.26, 7));
      merlons(p, f, { n: 1, y: 19, h: 1.6, deep: 0.8, color: BRICK, plain: true });
      if (k % 2 === 0) pane(p, f, f.span / 2, 0.7, 14.5, 16.5, DARK, 0.2);
    }
  }
  // porta sul fronte, verso il ponte
  const front = line(inner[0], inner[1]);
  arched(p, front, front.span / 2, 2.6, 0, 5, { seg: fine ? 5 : 2, color: DARK, w: 1.7 });

  // il tamburo: nucleo di pietra scura, fascia di mattoni, cornice sporgente e loggiato
  const round = ring(R), at = (y0, y1, w0, w1, colors, n = fine ? 40 : 16) =>
    p.within(q => [q[0] + CX, q[1], q[2] + CZ], () => sweep(p, round, { n, profile: [[w0, y0], [w1, y1]], colors }));
  at(WALL - 0.5, 19, -0.3, -0.8, [shade(CORE, 0.88), shade(CORE, 1.06)]);
  at(19, 19.9, 0, 0, TRIM);
  at(19.9, 24, -0.5, -0.5, [BRICK, BRICK]);
  at(24, 26.2, -0.5, 0.9, [shade(BRICK, 0.7), shade(BRICK, 0.9)]);
  at(26.2, 27.2, 0.9, 0.9, TRIM);
  at(27.2, T, 0, 0, BRICK);
  p.within(q => [q[0] + CX, q[1], q[2] + CZ], () => {
    plate(p, Array.from({ length: fine ? 40 : 16 }, (_, k, n = fine ? 40 : 16) => [R * Math.sin(k / n * 2 * Math.PI), R * Math.cos(k / n * 2 * Math.PI)]), T - 1, shade(CORE, 1.02));
    const many = fine ? 40 : 16, chord = (k, w) => line(...[k, k + 1].map(i => { const [x, , z] = round(i / many, 0, w); return [x, z]; }));
    for (let k = 0; k < many; k++) {
      if (fine) {
        const f = chord(k, 0.9);
        for (const u of [0.3, 0.7]) pane(p, chord(k, 0.9), f.span * u, f.span * 0.11, 24.4, 25.8, DARK, -0.35);
        merlons(p, chord(k, 0), { n: 2, y: T, h: 1, share: 0.6, deep: 0.7, color: BRICK, plain: true });
        arched(p, chord(k, 0), f.span / 2, f.span * 0.24, 28, 29.4, { seg: 3, color: DARK, w: 0.15 });
      } else if (k % 2 === 0) { const f = chord(k, 0); pane(p, f, f.span / 2, f.span * 0.25, 28, 30, DARK, 0.3); }
    }
    // lo stemma verso il fiume
    const f = line([-4, R], [4, R]);
    disc(p, f, 4, 22, 1.9, TRIM, 0.4, fine ? 10 : 5, 1.4);
  });

  // in cima: il corpo alto, quello a nord, quello col loggiato sul fronte e l'ala a ovest col tetto
  const block = ([x0, x1], [z0, z1], y1, rows, color) => {
    box(p, [x0, x1], [T - 1, y1], [z0, z1], color, { low: shade(color, 0.82), top: shade(CORE, 1.05) });
    if (!fine) return;
    for (const f of [line([x0, z1], [x1, z1]), line([x1, z1], [x1, z0]), line([x1, z0], [x0, z0]), line([x0, z0], [x0, z1])]) {
      const n = Math.max(2, Math.round(f.span / 4.5));
      for (const y of rows) for (let i = 0; i < n; i++) pane(p, f, (i + 0.5) * f.span / n, 0.75, y, y + 1.7, DARK);
      merlons(p, f, { n: Math.round(f.span / 3.2), y: y1, h: 1, deep: 0.6, color, plain: true });
    }
  };
  block([-7, 11.5], [-17, 13], 42, [33.5, 38], shade(BRICK, 0.96));
  block([-8.5, 10.5], [-29, -17], 36, [33], BRICK);
  block([-8.5, 13], [13, 37.5], 36, [], shade(BRICK, 1.06));
  box(p, [-25, -8.5], [T - 1, 32.5], [-17, 22], shade(BRICK, 0.9), { top: TILE });
  const loggia = line([-8.5, 37.5], [13, 37.5]);
  for (const u of [6.5, 10.75, 15]) arched(p, loggia, u, 1.6, 31, 33.4, { seg: fine ? 5 : 2, color: DARK });
  if (fine) for (let i = 0; i < 5; i++) pane(p, loggia, 2.5 + i * 4.1, 0.55, 27, 28.6, DARK);
  sweep(p, loggia, { profile: [[0.4, 35], [0.4, 35.6], [0, 35.6]], colors: TRIM });

  // l'angelo: piedistallo, veste, testa, ali aperte e spada
  const x = 2.2, z = 2, n = fine ? 8 : 4;
  box(p, [x - 2, x + 2], [42, 43.4], [z - 2, z + 2], TRIM);
  drum(p, { x, z, n, r0: 1.3, r1: 0.7, y0: 43.4, y1: 46.4, color: BRONZE });
  drum(p, { x, z, n, r0: 0.75, r1: 0.6, y0: 46.4, y1: H - 0.4, color: shade(BRONZE, 1.15), top: fine ? shade(BRONZE, 1.2) : null });
  for (const s of [-1, 1]) {
    p.tri([x, 44.2, z - 0.3], [x + s * 6.5, H, z - 0.6], [x + s * 0.4, 47, z - 0.3], BRONZE);
    p.tri([x, 44.2, z - 0.3], [x + s * 5.2, 45, z - 0.6], [x + s * 6.5, H, z - 0.6], shade(BRONZE, 0.8));
  }
  p.quad([x - 1.9, 43.9, z + 0.9], [x - 1.5, 43.9, z + 0.9], [x + 0.2, 45.8, z + 0.9], [x - 0.2, 45.8, z + 0.9], "#7c8a80");
}, { turned: true });
