// basilica-di-santa-maria-assunta-torcello: la basilica semplice di mattoni a tre navate, col portico basso davanti alle lesene
// ad archetti e il grande campanile isolato dietro. Le regole di WORKS (works.js).
import { box, columns, cross, drum, faces, light, line, pane, shade, work } from "../parts.js";
import { mass } from "../parts-chiese.js";

export default work("basilica-di-santa-maria-assunta-torcello", {
  lunghezza_m: 59.1, larghezza_m: 28.9, altezza_m: 50, altezza_facciata_m: 21, lesene: 12,
}, (p, fine, m) => {
  const BRICK = "#b59273", LIGHT = "#c4a585", TOWER = "#a97458", ROOF = "#aa6e52", STONE = "#ded6c6", DARK = "#33291f";
  const W = 13.9, N = 6.8, H = m.altezza_facciata_m, back = -9.3, front = 22.6, seg = fine ? 4 : 2;

  p.within(([a, b, c]) => [a - 0.7, b, c], () => {
    // --- navata e navatelle, coi tetti di coppi ------------------------------------------------------------------------------
    const section = [[-W, 0], [W, 0], [W, 9], [N, 12.6], [N, H - 4], [0, H], [-N, H - 4], [-N, 12.6], [-W, 9]];
    mass(p, section, [back, front], BRICK, { fade: 7 });
    for (const s of [-1, 1]) {
      const up = 0.15;
      p.quad([s * W, 9 + up, back], [s * W, 9 + up, front - 0.5], [s * N, 12.6 + up, front - 0.5], [s * N, 12.6 + up, back], ROOF);
      p.quad([s * (N + 0.4), H - 4.2 + up, back], [s * (N + 0.4), H - 4.2 + up, front - 0.5], [0, H + up - 0.2, front - 0.5], [0, H + up - 0.2, back], ROOF);
      const f = s > 0 ? line([W, front], [W, back]) : line([-W, back], [-W, front]);
      const g = s > 0 ? line([N, front], [N, back]) : line([-N, back], [-N, front]);
      for (let k = 0; fine && k < 7; k++) {
        light(p, f, (k + 0.5) * f.span / 7, 0.7, 4, 6.4, { color: DARK, frame: LIGHT, edge: 0.3, seg });
        light(p, g, (k + 0.5) * g.span / 7, 0.7, 13.2, 15.4, { color: DARK, frame: LIGHT, edge: 0.3, seg });
      }
    }

    // --- le tre absidi ---------------------------------------------------------------------------------------------------------
    for (const [x, r, h, tip] of [[0, 5.2, 12, 15], [-10.4, 2.4, 6.5, 8], [10.4, 2.4, 6.5, 8]]) {
      const n = r > 3 ? (fine ? 10 : 4) : (fine ? 6 : 3);
      const deep = r > 3 ? 3 : 1.6, at = i => { const a = i * Math.PI / n; return [x + r * Math.cos(a), back - deep * Math.sin(a)]; };
      for (let i = 0; i < n; i++) {
        const f = line(at(i), at(i + 1));
        p.quad(f(0, 0), f(f.span, 0), f(f.span, h), f(0, h), [shade(BRICK, 0.74), shade(BRICK, 0.74), BRICK, BRICK]);
        p.tri(f(0, h, 0.15), f(f.span, h, 0.15), [x, tip, back], ROOF);
        if (fine && r > 3 && i % 2) light(p, f, f.span / 2, f.span * 0.35, h - 3.6, h - 1.8, { color: shade(BRICK, 0.68), seg: 2 });
      }
    }

    // --- le dodici lesene collegate dagli archetti -------------------------------------------------------------------------------
    const f = line([-W, front], [W, front]), step = 2 * W / m.lesene;
    const top = x => (Math.abs(x) < N ? H - 1 - Math.abs(x) / N * 4 : 11.4 - (Math.abs(x) - N) / (W - N) * 3.4);
    for (let k = 0; k < m.lesene; k++) {
      const u = (k + 0.5) * step, h = top(u - W) - 1.1;
      pane(p, f, u, 0.32, 0, h, LIGHT, 0.35);
      for (const d of [-0.32, 0.32]) if (fine) p.quad(f(u + d, 0, 0), f(u + d, 0, 0.35), f(u + d, h, 0.35), f(u + d, h, 0), shade(LIGHT, 0.7));
      if (fine && k % 2 === 0) light(p, f, u + step / 2, step / 2 - 0.15, h - 0.5, h, { rise: 0.9, color: shade(BRICK, 0.72), frame: LIGHT, edge: 0.3, seg });
    }
    for (const x of [-1.4, 1.4]) light(p, f, W + x, 0.65, 9.5, 12, { color: DARK, frame: fine ? STONE : null, edge: 0.25, seg });
    cross(p, [0, front - 0.4], H, H + 2, "#6a6458", fine ? 0.7 : 0, 0.16);

    // --- il portico davanti: tetto di coppi su colonne chiare ----------------------------------------------------------------------
    const P = 29.6;
    p.quad([-W, 7, front + 0.4], [W, 7, front + 0.4], [W, 4.6, P], [-W, 4.6, P], ROOF);
    const g = line([-W, P - 0.4], [W, P - 0.4]);
    p.quad(g(0, 3.8, 0.4), g(g.span, 3.8, 0.4), g(g.span, 4.6, 0.4), g(0, 4.6, 0.4), STONE);
    columns(p, g, { u0: 0.4, u1: g.span - 0.4, n: fine ? 8 : 4, last: true, y0: 0, y1: 3.9, r: 0.5, color: "#e6dfd0", sides: fine ? 6 : 3 });
    pane(p, f, W, 1.3, 0, 4.2, DARK, 0.5);
    for (const x of [-W, W]) p.tri([x, 0, front], [x, 7, front], [x, 4.6, P], BRICK);

    // --- il campanile isolato ---------------------------------------------------------------------------------------------------------
    const x = 10.6, z = -25.3, r = 4.35;
    box(p, [x - r, x + r], [0, 47], [z - r, z + r], TOWER, { low: shade(TOWER, 0.72), top: null });
    for (const q of faces([x - r, x + r], [z - r, z + r])) {
      const u = q.span / 2;
      for (const d of [-2.2, 0, 2.2]) if (fine) light(p, q, u + d, 0.8, 6, 35.5, { color: shade(TOWER, 0.76), seg: 2 });
      for (const d of fine ? [-2.4, -0.8, 0.8, 2.4] : [0]) light(p, q, u + d, fine ? 0.6 : 3, 39.6, 43.4, { color: DARK, frame: fine ? STONE : null, edge: 0.18, seg });
      pane(p, q, u, r, 38, 39, LIGHT, 0.15);
    }
    box(p, [x - r - 0.4, x + r + 0.4], [46.2, 47], [z - r - 0.4, z + r + 0.4], LIGHT);
    drum(p, { x, z, n: 4, r0: (r + 0.4) * Math.SQRT2, r1: 0, y0: 47, y1: 49.2, color: ROOF });
    cross(p, [x, z], 49, m.altezza_m, "#6a6458", fine ? 0.4 : 0, 0.15);
  });
}, { turned: true });
