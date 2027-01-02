// santuario-della-madonna-di-san-luca: sul poggio, il grande corpo ovale rosso con la cupola chiara, la facciata fra due ali
// curve chiuse dai padiglioni e il portico che sale fino a lì. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono
// in parts.js.
import { box, dome, drum, jitter, line, pane, plate, pointed, prism, round, shade, tree, wall, work, GRASS, WINDOW } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("santuario-della-madonna-di-san-luca", {
  larghezza_m: 58, profondita_m: 74, altezza_m: 50, lanterna_m: 42, padiglioni: 2, colle_m: 6,
}, (p, fine, m) => {
  const RED = "#d0714b", PINK = "#dd8f67", TRIM = "#efb68c", LEAD = "#dfe2da", TILE = "#b96b4e", DARK = "#4a2c22", EARTH = "#5f7c42";
  const Y = m.colle_m, Z = m.profondita_m / 2, X = m.larghezza_m / 2;

  // il poggio, coi prati e gli alberi
  p.land(() => {
    const n = fine ? 32 : 16, foot = round(49, 51, n, 0.75), head = round(36, 43, n, 0.65);
    for (let k = 0; k < n; k++) {
      const [a, b, c, d] = [foot[k], foot[(k + 1) % n], head[(k + 1) % n], head[k]];
      p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [c[0], Y, c[1]], [d[0], Y, d[1]], shade(EARTH, 0.9 + jitter(k) * 0.2));
    }
    plate(p, head, Y, GRASS);
    const many = fine ? 44 : 20;
    for (let k = 0; k < many; k++) {
      const a = k / many * Math.PI * 2, x = 43 * Math.sin(a), z = 47 * Math.cos(a);
      if (x < -20 && z < 36) continue;                  // lì corre il portico
      if (z > 30 && Math.abs(x) < 14) continue;         // davanti alla facciata
      tree(p, [x * (0.96 + jitter(k * 3) * 0.08), 1, z * 0.98], 7 + jitter(k) * 4, fine ? 3.4 : 4.2, shade("#3f6134", 0.85 + jitter(k * 5) * 0.3), fine ? 6 : 3);
    }
  });

  const at = (dy, draw) => p.within(([x, y, z]) => [x, y + dy, z], draw);
  at(Y, () => {
    // corpo basso attorno al tiburio, col tetto di coppi, e abside
    box(p, [-17, 17], [0, 12], [-28, 14], RED, { top: TILE });
    const apse = [[-8, -28], [-6, -34], [-2.5, -Z], [2.5, -Z], [6, -34], [8, -28]];
    for (let k = 0; k + 1 < apse.length; k++) wall(p, line(apse[k + 1], apse[k]), { y0: 0, y1: 12, color: RED });
    plate(p, apse, 12, TILE);
    // tiburio ovale, tamburo, cupola chiara e lanterna
    const cz = -6, n = fine ? 28 : 14;
    const oval = (rx, rz) => round(rx, rz, n).map(([x, z]) => [x, z + cz]);
    prism(p, oval(17, 19), 12, 28.5, { color: RED, top: null });
    prism(p, oval(17.7, 19.7), 28.5, 29.5, { color: TRIM, top: null });
    const low = oval(17.7, 19.7), high = oval(8.6, 8.6);
    for (let k = 0; k < n; k++) p.quad([low[k][0], 29.5, low[k][1]], [low[(k + 1) % n][0], 29.5, low[(k + 1) % n][1]],
      [high[(k + 1) % n][0], 32.5, high[(k + 1) % n][1]], [high[k][0], 32.5, high[k][1]], TILE);
    drum(p, { z: cz, n: fine ? 16 : 8, r0: 8.4, y0: 32, y1: 37, color: PINK });
    drum(p, { z: cz, n: fine ? 16 : 8, r0: 9, y0: 36.4, y1: 37.2, color: TRIM });
    dome(p, { z: cz, y: 37, n: fine ? 16 : 8, profile: pointed(8.4, 2.4, 6.4, 0, fine ? 4 : 2), panel: LEAD, rib: fine ? "#b9bdb4" : null, width: 0.5, out: 0.25 });
    drum(p, { z: cz, n: 8, r0: 2.4, y0: 43, y1: 47, color: PINK });
    dome(p, { z: cz, y: 47, n: 8, profile: [[2.8, 0], [1.6, 1.4], [0, 2.2]], panel: LEAD });
    drum(p, { z: cz, n: 4, r0: 0.5, r1: 0, y0: 49, y1: m.altezza_m, color: "#6d6a60" });
    if (fine) for (const s of [-1, 1]) for (const z of [-14, -4, 6]) {
      const x = 17 * Math.sqrt(1 - ((z - cz) / 19) ** 2) + 0.35;
      const f = s > 0 ? line([x, z + 2], [x, z - 2]) : line([-x, z - 2], [-x, z + 2]);
      arched(p, f, 2, 1.5, 19, 23, { color: WINDOW });
    }

    // facciata convessa: sotto le finestre, sopra il grande arco fra le lesene e il frontone
    const front = [[-8, 19], [-4, 23], [4, 23], [8, 19]];
    for (let k = 0; k + 1 < front.length; k++) {
      const f = line(front[k], front[k + 1]);
      wall(p, f, { y0: 0, y1: 22, color: PINK });
      pane(p, f, f.span / 2, f.span / 2, 10, 11.2, TRIM, 0.2);
      if (k === 1) {
        arched(p, f, f.span / 2, 3.2, 11.2, 17.4, { color: DARK, w: 0.14 });
        arched(p, f, f.span / 2, 1.2, 0, 3.8, { color: DARK, w: 0.14 });
        if (fine) for (const u of [0.6, f.span - 0.6]) pane(p, f, u, 0.45, 11.2, 21, TRIM, 0.24);
      } else {
        pane(p, f, f.span / 2, 1, 13, 19, DARK, 0.14);
        if (fine) for (const y of [2, 6.4]) pane(p, f, f.span / 2, 0.8, y, y + 2.2, WINDOW, 0.16);
      }
    }
    plate(p, [...front, [8, 12], [-8, 12]], 22, TILE);
    const gable = line([-6.5, 23.2], [6.5, 23.2]);
    p.tri(gable(0, 22), gable(13, 22), gable(6.5, 27), TRIM);
    p.tri(gable(2, 22.8, 0.1), gable(11, 22.8, 0.1), gable(6.5, 26, 0.1), PINK);

    // logge curve con le colonne, ali curve ad arcate e padiglioni
    for (const s of [-1, 1]) {
      const side = (a, b) => (s > 0 ? line(a, b) : line([-b[0], b[1]], [-a[0], a[1]]));
      const curve = [[8, 19], [12, 18], [16, 20], [19, 24], [20.5, 28], [20.5, 30]];
      for (let k = 0; k + 1 < curve.length; k++) {
        const f = side(curve[k], curve[k + 1]), loggia = k < 2, h = loggia ? 19 : 13;
        wall(p, f, { y0: 0, y1: h, color: loggia ? RED : PINK });
        pane(p, f, f.span / 2, f.span / 2, h - 1, h, TRIM, 0.2);
        if (loggia) {
          pane(p, f, f.span / 2, f.span * 0.38, 11, 17, DARK, 0.14);
          if (fine) for (const u of [0.4, f.span - 0.4]) pane(p, f, u, 0.35, 11, 17.5, TRIM, 0.28);
        } else {
          arched(p, f, f.span / 2, Math.min(1.5, f.span * 0.36), 5.5, 9.6, { seg: fine ? 4 : 2, color: DARK, w: 0.14 });
          if (fine) pane(p, f, f.span / 2, 0.6, 1.2, 3.6, WINDOW, 0.14);
        }
        if (loggia) p.quad(f(0, h, 0), f(f.span, h, 0), f(f.span, h + 1, -4), f(0, h + 1, -4), TILE);
        else p.quad(f(0, h, 0.3), f(f.span, h, 0.3), f(f.span, h + 1.6, -3), f(0, h + 1.6, -3), TILE);
        wall(p, f, { y0: 0, y1: h, w: -4, color: shade(RED, 0.85) });
      }
      // padiglione: basamento pieno, archi aperti sui quattro lati e frontoni
      const cx = s * (X - 4.6), pz = Z - 4.6, r = 4.6;
      box(p, [cx - r, cx + r], [0, 9], [pz - r, pz + r], PINK);
      box(p, [cx - r + 0.4, cx + r - 0.4], [9, 17], [pz - r + 0.4, pz + r - 0.4], PINK, { top: null });
      box(p, [cx - r, cx + r], [17, 18], [pz - r, pz + r], TRIM, { top: TILE });
      const e = r - 0.4;
      for (const f of [line([cx - e, pz + e], [cx + e, pz + e]), line([cx + e, pz + e], [cx + e, pz - e]), line([cx + e, pz - e], [cx - e, pz - e]),
        line([cx - e, pz - e], [cx - e, pz + e])]) {
        arched(p, f, e, 2.3, 9.4, 13.4, { seg: fine ? 5 : 2, color: DARK, w: 0.12 });
        p.tri(f(-0.2, 18, 0.2), f(2 * e + 0.2, 18, 0.2), f(e, 21, 0.2), TRIM);
        if (fine) p.tri(f(1.4, 18.4, 0.3), f(2 * e - 1.4, 18.4, 0.3), f(e, 20.2, 0.3), PINK);
      }
      drum(p, { x: cx, z: pz, n: 4, r0: (r - 0.3) * Math.SQRT2, r1: 0, y0: 18, y1: 20.4, color: TILE });
    }

    // campanile a cuspide, dietro sul lato destro
    const bx = 15, bz = -26;
    box(p, [bx - 3, bx + 3], [0, 31], [bz - 3, bz + 3], PINK);
    box(p, [bx - 3.5, bx + 3.5], [31, 32], [bz - 3.5, bz + 3.5], TRIM);
    drum(p, { x: bx, z: bz, n: 4, r0: 4.7, r1: 0, y0: 32, y1: 39, color: TILE });
    for (const f of [line([bx - 3, bz + 3], [bx + 3, bz + 3]), line([bx + 3, bz + 3], [bx + 3, bz - 3]), line([bx - 3, bz - 3], [bx - 3, bz + 3])]) {
      arched(p, f, 3, 1.2, 23, 27, { seg: fine ? 4 : 2, color: DARK });
    }
  });

  // l'ultimo tratto del portico, che sale a scalini lungo il fianco fino al padiglione
  const way = [[-43, -38], [-45, -14], [-41, 8], [-36, 24], [-29.5, 31]];
  const steps = fine ? 4 : 2;
  for (let i = 0, done = 0; i + 1 < way.length; i++) for (let j = 0; j < steps; j++, done++) {
    const pick = t => way[i].map((v, k) => v + (way[i + 1][k] - v) * t), a = pick(j / steps), b = pick((j + 1) / steps);
    const y = Y * (done + 1) / ((way.length - 1) * steps), f = line(b, a);
    for (const g of [f, line(a, b)]) {
      const w = g === f ? 0 : -3.4;
      const h = w ? line([a[0] + 3.4 * (a[1] - b[1]) / f.span, a[1] + 3.4 * (b[0] - a[0]) / f.span], [b[0] + 3.4 * (a[1] - b[1]) / f.span,
        b[1] + 3.4 * (b[0] - a[0]) / f.span]) : g;
      wall(p, h, { y0: 0, y1: y + 5, color: PINK });
      for (let q = 0; q < (fine ? 2 : 1); q++) arched(p, h, h.span * (q + 0.5) / (fine ? 2 : 1), h.span * (fine ? 0.17 : 0.3), y + 0.3, y + 2.6,
        { seg: fine ? 3 : 2, color: DARK, w: 0.1 });
    }
    const back = f(0, 0, -3.4), end = f(f.span, 0, -3.4);
    p.quad(f(0, y + 5, 0.4), f(f.span, y + 5, 0.4), [end[0], y + 6, end[2]], [back[0], y + 6, back[2]], TILE);
    p.quad(f(0, 0), [back[0], 0, back[2]], [back[0], y + 5, back[2]], f(0, y + 5), PINK);
  }
}, { turned: true });
