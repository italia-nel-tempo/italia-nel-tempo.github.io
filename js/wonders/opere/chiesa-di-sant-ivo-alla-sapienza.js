// chiesa-di-sant-ivo-alla-sapienza: la lanterna bianca che finisce a spirale, sopra il tamburo a lobi, in fondo al lungo
// cortile a due ordini di logge che si chiude con la facciata concava. Le regole di WORKS (works.js). I pezzi comuni sono in
// parts.js e parts-chiese.js.
import { arcade, ball, disc, drum, line, plate, roof, shade, sides, wall, band, columns, cross, work, TAU } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("chiesa-di-sant-ivo-alla-sapienza", {
  larghezza_m: 54.1, lunghezza_m: 79.7, altezza_m: 55, giri_spirale: 3, ordini_logge: 2,
}, (p, fine, m) => {
  const STONE = "#e9ddc6", TRIM = "#f3ebda", WHITE = "#f8f4e9", OCHRE = "#d7b98e", PLASTER = "#d9a27c", TILES = "#b26b4c", SLATE = "#aaa9a1",
    GLASS = "#4a4c50", HOLE = "#6a5038", PAVE = "#8d877b", GOLD = "#c9a43f", IRON = "#57524a";
  const W = m.larghezza_m / 2, L = m.lunghezza_m / 2, C = 13, HIGH = 21, zW = L - 13, zX = -12, BACK = 6, zc = -28.4;

  // --- il palazzo: le due ali lunghe e quella d'ingresso, fuori a intonaco, coi tetti di coppi ---
  const window3 = (f, n) => {
    for (let k = 0; k < n; k++) for (const [a, b] of [[3, 6.2], [9.6, 12.8], [15.6, 17.8]]) {
      const u = (k + 0.5) * f.span / n;
      p.quad(f(u - 0.9, a, 0.12), f(u + 0.9, a, 0.12), f(u + 0.9, b, 0.12), f(u - 0.9, b, 0.12), GLASS);
    }
  };
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? C : -W, x1 = s > 0 ? W : -C;
    const out = s > 0 ? line([W, L], [W, -L]) : line([-W, -L], [-W, L]);
    wall(p, out, { y0: 0, y1: HIGH, color: PLASTER });
    for (const z of [L, -L]) wall(p, z > 0 ? line([x0, z], [x1, z]) : line([x1, z], [x0, z]), { y0: 0, y1: HIGH, color: PLASTER });
    wall(p, s > 0 ? line([C, -L], [C, zX]) : line([-C, zX], [-C, -L]), { y0: 0, y1: HIGH, color: STONE });
    roof(p, [x0, x1], [-L, L], [HIGH - 0.1, HIGH + 3.6], { axis: "z", color: TILES, wall: PLASTER });
    if (!fine) {
      for (const [a, b] of [[3, 6.2], [9.6, 12.8], [15.6, 17.8]]) wall(p, out, { u0: 2, u1: out.span - 2, y0: a, y1: b, w: 0.1, color: shade(PLASTER, 0.55) });
      continue;
    }
    window3(out, 17);
    window3(line([x0, L], [x1, L]), 3);
    band(p, out, { y0: HIGH - 0.8, y1: HIGH, out: 0, color: TRIM });
  }
  const front = line([-C, L], [C, L]);
  wall(p, front, { y0: 0, y1: HIGH, color: PLASTER });
  roof(p, [-C - 0.3, C + 0.3], [zW, L], [HIGH - 0.1, HIGH + 3.4], { color: TILES, wall: PLASTER });
  arched(p, front, C, 2.3, 0, 5.5, { color: HOLE, seg: fine ? 6 : 2 });
  if (fine) for (const s of [-1, 1]) window3(line([s * 8 - 5, L], [s * 8 + 5, L]), 2);
  else for (const s of [-1, 1]) wall(p, front, { u0: C + s * 8 - 4, u1: C + s * 8 + 4, y0: 9.6, y1: 12.8, w: 0.1, color: shade(PLASTER, 0.55) });

  // --- il cortile: due ordini di logge ad arco su tre lati ---
  plate(p, [[-C, zW], [C, zW], [C, zX - BACK], [-C, zX - BACK]], 0.25, PAVE);
  const loggia = (f, n) => {
    for (const [y0, y1] of [[0, 10], [10, 19]]) {
      const o = { n, y0, y1, open: 0.68, sill: y0, spring: y0 + 5, rise: fine ? 2.8 : 2.4, seg: fine ? 5 : 2, color: STONE };
      arcade(p, f, { ...o, depth: fine ? 2 : 0, dark: "#a0805a", jamb: shade(OCHRE, 0.9) });
      if (fine) band(p, f, { y0: y1 - 0.9, y1, out: 0.45, color: TRIM });
      if (fine && y0) for (let k = 0; k < n; k++) p.quad(f((k + 0.16) * f.span / n, y0, 0.2), f((k + 0.84) * f.span / n, y0, 0.2),
        f((k + 0.84) * f.span / n, y0 + 1.4, 0.2), f((k + 0.16) * f.span / n, y0 + 1.4, 0.2), TRIM);
    }
    wall(p, f, { y0: 19, y1: HIGH, color: STONE, low: STONE });
    if (fine) band(p, f, { y0: HIGH - 0.7, y1: HIGH, out: 0.5, color: TRIM });
  };
  loggia(line([-C, zW], [-C, zX]), fine ? 8 : 3);
  loggia(line([C, zX], [C, zW]), fine ? 8 : 3);
  loggia(line([C, zW], [-C, zW]), fine ? 5 : 3);

  // --- la facciata concava in fondo al cortile, con l'attico e gli occhi ---
  const n = fine ? 7 : 3, at = k => { const x = -C + 2 * C * k / n; return [x, zX - BACK * (1 - (x / C) ** 2)]; };
  for (let k = 0; k < n; k++) {
    const f = line(at(k), at(k + 1)), u = f.span / 2;
    wall(p, f, { y0: 0, y1: HIGH, color: STONE });
    for (const [y0, y1] of fine ? [[9, 10], [17, 18], [HIGH - 0.7, HIGH]] : [[17, 18]]) band(p, f, { y0, y1, out: 0.45, color: TRIM });
    if (k === (n - 1) / 2) {
      arched(p, f, u, 1.4, 0, 4.2, { color: HOLE, seg: fine ? 5 : 2 });
      arched(p, f, u, 1.4, 11, 14.8, { color: GLASS, seg: fine ? 5 : 2 });
    } else if (fine) {
      arched(p, f, u, f.span * 0.34, 1, 6.4, { color: OCHRE, w: 0.05 });
      arched(p, f, u, f.span * 0.34, 10, 15, { color: OCHRE, w: 0.05 });
      arched(p, f, u, f.span * 0.18, 2.5, 5.6, { color: GLASS, w: 0.12 });
      arched(p, f, u, f.span * 0.18, 11.5, 14.4, { color: GLASS, w: 0.12 });
    } else arched(p, f, u, f.span * 0.2, 11.5, 14.4, { color: GLASS, seg: 2 });
    if (fine && k !== (n - 1) / 2) { disc(p, f, u, 19.2, 0.95, TRIM, 0.15, 10); disc(p, f, u, 19.2, 0.6, GLASS, 0.22, 8); }
    if (fine) columns(p, f, { u0: 0, n: 1, y0: 0, y1: 17, r: 0.4, w: 0.1, half: true, sides: 6, color: TRIM });
    plate(p, [at(k), at(k + 1), [at(k + 1)[0], -L], [at(k)[0], -L]], HIGH - 0.2, SLATE);
  }
  wall(p, line([C, -L], [-C, -L]), { y0: 0, y1: HIGH, color: PLASTER });
  // le due torrette coi monti e la stella, ai capi della facciata
  for (const s of [-1, 1]) {
    const x = s * (C - 1.6), z = zX - 2.2;
    drum(p, { x, z, n: fine ? 10 : 6, r0: 2.1, y0: HIGH - 0.5, y1: 24, color: TRIM });
    for (const [dy, r] of fine ? [[0, 1.5], [1.4, 1], [2.5, 0.55]] : [[0, 1.5], [2.5, 0.55]]) drum(p, { x, z, n: fine ? 8 : 4, r0: r, r1: r * 0.45, y0: 24 + dy, y1: 25.4 + dy, color: WHITE });
    if (fine) { ball(p, [x, 28.3, z], 0.55, GOLD, 5); }
  }

  // --- il tamburo a sei lobi, la cupola a gradoni coi contrafforti ---
  const lobe = a => 0.82 + 0.18 * Math.abs(Math.cos(3 * a)) ** 0.5;
  const R = 10.5, ringAt = (r, k, K) => { const a = k / K * TAU, q = r * lobe(a); return [q * Math.sin(a), zc + q * Math.cos(a)]; };
  const K = fine ? 36 : 12, KS = fine ? 36 : 6;
  const shell = (r, y0, y1, color, low, cap, K = KS) => {
    const pts = Array.from({ length: K }, (_, k) => ringAt(r, k, K));
    // nella forma semplice i cerchi più alti hanno sei lati
    for (let k = 0; k < K; k++) wall(p, line(pts[k], pts[(k + 1) % K]), { y0, y1, color, low });
    if (cap) plate(p, pts, y1, cap);
    return pts;
  };
  shell(R * 0.97, HIGH - 0.5, 30.8, WHITE, shade(WHITE, 0.86), null, fine ? 36 : 12);
  shell(R * 1.05, 30.8, 32, TRIM, shade(TRIM, 0.8), TRIM);
  for (let k = 0; k < 6; k++) {
    // una finestra al centro di ogni lobo e due lesene ai suoi lati
    const a = k / 6 * TAU, d0 = R * 0.975, [sn, cs] = [Math.sin(a), Math.cos(a)];
    const f = line([d0 * sn - 1.6 * cs, zc + d0 * cs + 1.6 * sn], [d0 * sn + 1.6 * cs, zc + d0 * cs - 1.6 * sn]);
    arched(p, f, f.span / 2, 1.15, 23.5, 27.4, { color: GLASS, seg: fine ? 5 : 2, w: 0.25 });
    if (fine) for (const d of [-2.1, 2.1]) {
      const b = a + d / 6, q = R * 0.97 * lobe(b);
      drum(p, { x: q * Math.sin(b), z: zc + q * Math.cos(b), n: 5, r0: 0.45, y0: HIGH, y1: 30.8, color: TRIM, top: null });
    }
  }
  const STEPS = fine ? 6 : 2;
  for (let k = 0; k < STEPS; k++) {
    const t = k / STEPS, y0 = 32 + 5 * t, y1 = 32 + 5 * (k + 1) / STEPS, r = R * (0.88 - 0.46 * t ** 1.3);
    shell(r, y0, y1, SLATE, shade(SLATE, 0.8), shade(SLATE, 1.14));
  }
  for (let k = 0; k < 6; k++) {
    const a = (k + 0.5) / 6 * TAU, [s, c] = [Math.sin(a), Math.cos(a)];
    const pt = (r, y, e) => [r * s + e * c, y, zc + r * c - e * s];
    const path = [[R * 0.9, 32.4], [R * 0.7, 33.4], [R * 0.52, 35.2], [4.4, 37.6]];
    for (let i = 0; i + 1 < path.length; i++) {
      const [[r0, y0], [r1, y1]] = [path[i], path[i + 1]];
      p.quad(pt(r0, y0 + 0.5, -0.45), pt(r0, y0 + 0.5, 0.45), pt(r1, y1 + 0.5, 0.45), pt(r1, y1 + 0.5, -0.45), WHITE);
      if (fine) for (const e of [-0.45, 0.45]) p.quad(pt(r0, y0 - 0.5, e), pt(r0, y0 + 0.5, e), pt(r1, y1 + 0.5, e), pt(r1, y1 - 0.5, e), TRIM);
    }
    if (!fine) continue;
    const [x, , z] = pt(R * 0.86, 0, 0);
    drum(p, { x, z, n: 4, r0: 0.9, r1: 0.5, y0: 32, y1: 35, color: WHITE });
    ball(p, [x, 35.45, z], 0.5, WHITE, 5);
  }

  // --- la lanterna, disegnata più larga del vero di un quarto: sei finestre fra colonne a coppie ---
  p.within(([x, y, z]) => [x * 1.25, y, z * 1.25 + zc], () => {
    drum(p, { n: fine ? 12 : 6, r0: 5, y0: 36.8, y1: 38, color: TRIM });
    drum(p, { n: 6, r0: 3.3, y0: 38, y1: 43.4, color: WHITE, top: null });
    for (const f of sides(6, 3.3)) {
      arched(p, f, f.span / 2, 0.75, 39, 42.2, { rise: 0.1, color: GLASS, seg: 2, w: 0.15 });
      if (fine) columns(p, f, { u0: 0.15, u1: f.span - 0.15, n: 1, last: true, y0: 38, y1: 43.4, r: 0.4, w: 0.55, sides: 6, color: WHITE });
    }
    drum(p, { n: fine ? 12 : 6, r0: 4.6, y0: 43.4, y1: 44.6, color: TRIM });
    if (fine) for (let k = 0; k < 6; k++) {
      const a = (k + 0.5) / 6 * TAU;
      drum(p, { x: 4.1 * Math.sin(a), z: 4.1 * Math.cos(a), n: 4, r0: 0.35, r1: 0.12, y0: 44.6, y1: 46.6, color: WHITE });
    }
    // la spirale: tre giri di fascia che salgono stringendosi attorno al nocciolo
    const turns = m.giri_spirale, N = turns * (fine ? 16 : 6);
    const spot = (i, e) => { const t = i / N, a = t * turns * TAU, r = 3.9 - 2.8 * t + e; return [r * Math.sin(a), 44.6 + 5.8 * t, r * Math.cos(a)]; };
    const up = (q, h) => [q[0], q[1] + h, q[2]];
    for (let i = 0; i < N; i++) {
      const [a, b] = [spot(i, 0), spot(i + 1, 0)];
      p.quad(a, b, up(b, 1.25), up(a, 1.25), WHITE);
      p.quad(up(a, 1.25), up(b, 1.25), up(spot(i + 1, -0.9), 1.25), up(spot(i, -0.9), 1.25), shade(TRIM, 0.82));
      if (fine) {
        p.quad(a, b, up(b, -0.3), up(a, -0.3), shade(WHITE, 0.6));
        if (i % 2 === 0) { const [x, y, z] = spot(i, 0); drum(p, { x, z, n: 4, r0: 0.22, r1: 0, y0: y + 1.25, y1: y + 2, color: WHITE }); }
      }
    }
    drum(p, { n: fine ? 10 : 6, r0: 2.6, r1: 0.9, y0: 44.6, y1: 50.4, color: shade(WHITE, 0.8), top: null });
    // la corona di fiamme, la gabbia di ferro, la palla e la croce
    drum(p, { n: fine ? 10 : 6, r0: 0.9, y0: 50.4, y1: 51.4, color: WHITE });
    drum(p, { n: fine ? 10 : 6, r0: 0.9, r1: 1.35, y0: 51.4, y1: 52.1, color: TRIM, top: null });
    if (fine) for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU, q = (r, y) => [r * Math.sin(a), y, r * Math.cos(a)], w = (v, e) => [v[0] + e * Math.cos(a), v[1], v[2] - e * Math.sin(a)];
      for (const [r0, y0, r1, y1] of [[0.6, 51.4, 1.15, 52.3], [1.15, 52.3, 0.2, 53.2]]) p.quad(w(q(r0, y0), -0.08), w(q(r0, y0), 0.08), w(q(r1, y1), 0.08), w(q(r1, y1), -0.08), IRON);
    }
    ball(p, [0, 53.6, 0], 0.55, GOLD, 6);
    cross(p, [0, 0], 53.6, m.altezza_m, IRON, fine ? 0.55 : 0, 0.12);
  });
}, { turned: true });
