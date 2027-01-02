// castello-di-fenis: due cinte concentriche coi merli a coda di rondine, il mastio pentagonale compatto e le torri quadrate e
// tonde coi tetti di lose a punta, sul prato.
import { box, drum, line, pane, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";
import { crenels } from "../parts-castelli.js";

const STONE = "#a3937b", CORE = "#b39f82", SLATE = "#85827b", DARK = "#372b20", GRASS = "#6e9048", WOOD = "#5d4632";

export default work("castello-di-fenis", {
  larghezza_m: 67.5, lunghezza_m: 85.3, altezza_m: 25, cinte: 2, lati_mastio: 5, torri: 5,
}, (p, fine, m) => {
  // [est, nord] dai contorni sulla mappa → modello: girato di 20° perché il lato sud-sud-ovest guardi +z, e centrato
  const c = Math.cos(20 * Math.PI / 180), s = Math.sin(20 * Math.PI / 180);
  const P = ([e, n]) => [e * c - n * s + 1.3, -(e * s + n * c) + 2.35];
  const stone = (color, k = 0.76) => [shade(color, k), shade(color, k), color, color];

  // un muro merlato lungo i punti (in giro antiorario visti dall'alto), spesso t e alto h compresi i merli
  const wall = (pts, h, t, color, { closed = true, step = 2.6, teeth = 1.4 } = {}) => {
    const q = pts.map(P);
    for (let k = 0; k + (closed ? 0 : 1) < q.length; k++) {
      const a = q[k], b = q[(k + 1) % q.length], f = line(a, b), y = h - teeth;
      p.quad(f(0, 0), f(f.span, 0), f(f.span, y), f(0, y), stone(color));
      p.quad(f(f.span, 0, -t), f(0, 0, -t), f(0, y, -t), f(f.span, y, -t), stone(shade(color, 0.86)));
      p.quad(f(0, y), f(f.span, y), f(f.span, y, -t), f(0, y, -t), shade(color, 1.1));
      const n = Math.max(1, Math.round(f.span / (fine ? step : 8.5)));
      crenels("ghibellini", p, f, { n, y, h: teeth, color, deep: t * 0.8, plain: !fine });
    }
  };
  // tetto a piramide di lose sul poligono (punti del modello), dalla gronda y0 alla punta y1
  const spire = (q, y0, y1) => {
    const mid = [0, 1].map(i => q.reduce((d, v) => d + v[i], 0) / q.length);
    const out = q.map(v => v.map((w, i) => mid[i] + (w - mid[i]) * 1.14));
    out.forEach((a, k) => {
      const b = out[(k + 1) % out.length], tone = shade(SLATE, 0.86 + 0.28 * (k % 3) / 2);
      p.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [mid[0], y1, mid[1]], [shade(tone, 0.82), shade(tone, 0.82), tone]);
    });
  };
  const walls = (q, y0, y1, color) => q.forEach((a, k) => {
    const f = line(a, q[(k + 1) % q.length]);
    p.quad(f(0, y0), f(f.span, y0), f(f.span, y1), f(0, y1), stone(color, 0.78));
  });
  // torre quadrata: centro [est, nord], lati a e b, giro in gradi; machi = il coronamento a sporto sui beccatelli
  const square = ([e, n], a, b, turn, top, machi, color) => {
    const u = Math.cos(turn * Math.PI / 180), v = Math.sin(turn * Math.PI / 180);
    const corners = k => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => P([e + (x * (a / 2 + k) * u - y * (b / 2 + k) * v), n + (x * (a / 2 + k) * v + y * (b / 2 + k) * u)]));
    const eave = top - 4.2, neck = machi ? eave - 2.8 : eave, q = corners(0), w = corners(0.55);
    walls(q, 0, neck, color);
    if (machi) walls(w, neck, eave, shade(color, 1.07));
    spire(machi ? w : q, eave, top);
    for (let k = 0; k < 4; k++) {
      const f = line((machi ? w : q)[k], (machi ? w : q)[(k + 1) % 4]);
      for (let i = 0; i < (fine ? 3 : 1); i++) pane(p, f, f.span * (fine ? 0.22 + i * 0.28 : 0.5), fine ? 0.45 : f.span * 0.28, eave - 1.6, eave - 0.6, DARK, 0.08);
      if (!fine) continue;
      if (machi) for (let i = 0; i < 6; i++) pane(p, f, f.span * (i + 0.5) / 6, f.span / 18, neck, neck + 0.9, DARK, 0.1);
      const g = line(q[k], q[(k + 1) % 4]);
      for (const y of [9, 14]) arched(p, g, g.span / 2, 0.45, y, y + 1.1, { seg: 3, color: DARK });
    }
  };
  // torre tonda col tetto a cono
  const tower = ([e, n], r, top, color = CORE) => {
    const [x, z] = P([e, n]), eave = top - r * 1.15, k = fine ? 10 : 5;
    drum(p, { x, z, n: k, r0: r, y0: 0, y1: eave - 2.2, color, low: shade(color, 0.76), top: null });
    drum(p, { x, z, n: k, r0: r + 0.3, y0: eave - 2.2, y1: eave, color: shade(color, 1.08), low: shade(color, 0.7), top: null });
    drum(p, { x, z, n: k, r0: r + 0.55, r1: 0, y0: eave, y1: top, color: SLATE, low: shade(SLATE, 0.82), top: null });
    if (fine) for (let i = 0; i < 5; i++) {
      const a = i * 2 * Math.PI / 5 + 0.3, out = (r + 0.3) * 0.96 + 0.06;
      const f = line([x + out * Math.sin(a) - 0.4 * Math.cos(a), z + out * Math.cos(a) + 0.4 * Math.sin(a)], [x + out * Math.sin(a) + 0.4 * Math.cos(a), z + out * Math.cos(a) - 0.4 * Math.sin(a)]);
      pane(p, f, 0.4, 0.35, eave - 1.6, eave - 0.6, DARK, 0.05);
    }
  };

  // il prato
  const outer = [[-29.3, -6], [-28.8, -20], [-28, -22], [-22, -31], [-1.5, -42], [12, -35.5], [23, -21], [28, -17], [24.7, 3], [29, 10], [28, 16], [20, 31],
    [17, 40], [5, 40], [-9, 36], [-24, 31], [-28.6, 10]];
  p.land(() => {
    const ring = outer.map(([e, n]) => P([e * 1.12, n * 1.12])), mid = P([0, 0]);
    ring.forEach((a, k) => { const b = ring[(k + 1) % ring.length]; p.tri([mid[0], 0, mid[1]], [a[0], 0, a[1]], [b[0], 0, b[1]], shade(GRASS, 0.94 + (k % 4) * 0.04)); });
  });

  // le due cinte
  wall(outer, 6.5, 1.1, STONE);
  for (const [e, n] of [[-24.9, 29.3], [-28.1, -21], [16.9, 40], [27.7, 14.5], [-7.9, 34.9], [6, 39]].slice(0, fine ? 6 : 4)) {
    const [x, z] = P([e, n]);
    drum(p, { x, z, n: fine ? 8 : 4, r0: 1.8, y0: 0, y1: 7, color: STONE, low: shade(STONE, 0.76), top: null });
    drum(p, { x, z, n: fine ? 8 : 4, r0: 2.1, r1: 0, y0: 7, y1: 9, color: SLATE, top: null });
  }
  const inner = [[[-9.6, 30.1], [-19.6, 27.1], [-26.8, 3.6], [-23.2, -20.3], [-4.2, -27.6]], [[10.3, -29.5], [15, -20.6], [21.6, -16.3], [19.7, 3], [19.1, 8], [11.5, 23.9]]];
  for (const line_ of inner) wall(line_, 9.5, 1, shade(STONE, 1.05), { closed: false });
  // le porte, sul lato sud
  for (const [a, b] of [[[-22, -31], [-1.5, -42]], [[-23.2, -20.3], [-4.2, -27.6]]]) {
    const f = line(P(a), P(b));
    arched(p, f, f.span * 0.7, 1.4, 0, 2.4, { seg: fine ? 6 : 2, color: DARK, w: 0.12 });
  }
  // le scuderie a nord
  const barn = [[-9.6, 30.1], [-6.6, 19], [17, 25.4], [13.9, 37]].map(P);
  walls(barn, 0, 8.5, STONE);
  const ridge = [[-8.1, 24.5], [15.5, 31.2]].map(P);
  for (const [a, b, r0, r1] of [[barn[1], barn[2], ridge[0], ridge[1]], [barn[3], barn[0], ridge[1], ridge[0]]]) {
    p.quad([a[0], 8.5, a[1]], [b[0], 8.5, b[1]], [r1[0], 12, r1[1]], [r0[0], 12, r0[1]], [shade(SLATE, 0.82), shade(SLATE, 0.82), SLATE, SLATE]);
  }
  for (const [a, b, q] of [[barn[0], barn[1], ridge[0]], [barn[2], barn[3], ridge[1]]]) p.tri([a[0], 8.5, a[1]], [b[0], 8.5, b[1]], [q[0], 12, q[1]], STONE);

  // il mastio pentagonale
  const keep = [[2.8, -15.5], [13.8, -5], [6, 14.2], [-17, 13], [-17.8, -10.3]].slice(0, m.lati_mastio);
  const core = keep.map(P);
  walls(core, 0, 13.6, CORE);
  wall(keep, 15.4, 0.8, CORE, { step: 2.4 });
  spire(core.map(([x, z]) => [x * 0.86, z * 0.86]), 13.6, 18.5);
  core.forEach((a, k) => {
    const f = line(a, core[(k + 1) % core.length]), n = fine ? Math.max(2, Math.round(f.span / 5)) : 2;
    for (let i = 0; i < n; i++) for (const y of fine ? [6, 10] : [10]) pane(p, f, (i + 0.5) * f.span / n, 0.55, y, y + 1.5, DARK, 0.08);
  });
  // il ballatoio di legno sul fronte
  if (fine) {
    const f = line(core[4], core[0]);
    p.quad(f(3, 9, 1.4), f(11, 9, 1.4), f(11, 10.2, 1.4), f(3, 10.2, 1.4), WOOD);
    p.quad(f(2.6, 11.8, 1.8), f(11.4, 11.8, 1.8), f(11.4, 12.8), f(2.6, 12.8), SLATE);
  }

  // le torri: le due grandi a ovest e a sud, quella piccola del mastio, le due tonde; poi le torrette
  const big = [
    () => square([-19.2, -1.9], 8.1, 9.6, 0, 23.5, true, STONE),
    () => square([-0.4, -26.3], 8.4, 8.4, 34, m.altezza_m, false, CORE),
    () => square([0.1, -16.8], 6, 5.8, 26, 22, true, CORE),
    () => tower([-16.2, 16.4], 3.9, 21),
    () => tower([6.2, -29.2], 3.6, 18, STONE),
  ];
  for (const draw of big.slice(0, m.torri)) draw();
  for (const [e, n, h] of [[12, 5.4, 20], [12.5, -8.5, 21], [-10.3, -18.3, 20]]) tower([e, n], 1.9, h);
}, { turned: true });
