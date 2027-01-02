// cattedrale-di-aosta: la facciata neoclassica bianca col grande arco sul portale dipinto, le tre statue sul timpano, i due
// campanili di pietra a cuspide dietro, ai lati dell'abside, e il chiostro sul fianco.
import { arc, box, disc, drum, faces, ghiera, line, pane, plate, roof, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const WHITE = "#e9e5da", TRIM = "#f5f2ea", PLASTER = "#ddd5c3", STONE = "#aa9f8c", SLATE = "#5c5955", DARK = "#352b23", BRONZE = "#46524a";
const OCHRE = "#c49a58", RED = "#a4553f", BLUE = "#55708f", GRASS = "#6e9048";

export default work("cattedrale-di-aosta", {
  larghezza_m: 50, lunghezza_m: 76, altezza_m: 60, facciata_larga_m: 24, facciata_alta_m: 21, campanili: 2,
}, (p, fine, m) => {
  const Z = m.lunghezza_m / 2, X = m.larghezza_m / 2, C = 1.9, W = m.facciata_larga_m / 2, H = m.facciata_alta_m;
  const seg = fine ? 14 : 4, ENT = 14.8, PED = 17, DEEP = Z - 4;

  // --- la facciata col grande arco --------------------------------------------------------------------------------------
  const r = 4.6, spring = 9.2;
  slab(p, { outline: [[C - W + 0.4, 0], [C - r, 0], ...arc(C - r, C + r, spring, r, seg), [C + r, 0], [C + W - 0.4, 0], [C + W - 0.4, ENT], [C - W + 0.4, ENT]],
    z: [DEEP, Z - 0.4], color: y => shade(WHITE, 0.86 + 0.14 * Math.min(1, y / 5)), reveal: shade(OCHRE, 0.8), cut: (a, b) => Math.max(Math.abs(a[0] - C), Math.abs(b[0] - C)) < r + 0.01 });
  for (const x of [C - W + 0.4, C + W - 0.4]) p.quad([x, 0, DEEP], [x, 0, Z - 0.4], [x, ENT, Z - 0.4], [x, ENT, DEEP], [shade(WHITE, 0.8), shade(WHITE, 0.8), WHITE, WHITE]);
  // il fondo del protiro, dipinto a riquadri
  const back = line([C - r, DEEP + 0.15], [C + r, DEEP + 0.15]);
  arched(p, back, r, r, 0, spring, { seg, color: shade(OCHRE, 0.9) });
  arched(p, back, r, 2.1, 0, 5, { seg: fine ? 8 : 3, color: DARK, w: 0.2 });
  arched(p, back, r, 2.9, 8.4, 9.6, { seg: fine ? 8 : 3, color: BLUE, w: 0.25 });
  for (const s of [-1, 1]) {
    pane(p, back, r + s * 3.3, 0.8, 1.2, 6.8, RED, 0.22);
    pane(p, back, r + s * 3.3, 0.8, 7.2, 9, BLUE, 0.22);
  }
  pane(p, back, r, 2.6, 6.8, 8, TRIM, 0.24);
  const front = line([C - W, Z - 0.4], [C + W, Z - 0.4]);
  ghiera(p, front, W, r, spring, { edge: 0.6, seg, color: TRIM, w: 0.14 });
  // lesene e nicchie coi santi
  for (const x of [-10.8, -6.1, 6.1, 10.8]) {
    box(p, [C + x - 0.75, C + x + 0.75], [1.2, ENT], [Z - 0.5, Z], TRIM, { low: shade(TRIM, 0.86) });
    box(p, [C + x - 0.9, C + x + 0.9], [0, 1.2], [Z - 0.5, Z], shade(STONE, 1.2));
  }
  for (const s of [-1, 1]) {
    arched(p, front, W + s * 8.45, 1.35, 7, 11.2, { seg: fine ? 8 : 2, color: "#8d877c", w: 0.1 });
    if (!fine) continue;
    pane(p, front, W + s * 8.45, 0.45, 7.4, 10.6, TRIM, 0.18);
    disc(p, front, W + s * 8.45, 11.1, 0.42, TRIM, 0.18, 8);
    for (let y = 2; y < 6.6; y += 1.15) pane(p, front, W + s * 8.45, 1.6, y, y + 0.14, shade(WHITE, 0.8), 0.05);
  }
  // trabeazione col fregio e il timpano
  box(p, [C - W, C + W], [ENT, PED], [DEEP, Z], WHITE, { low: shade(WHITE, 0.72) });
  if (fine) {
    const f = line([C - W, Z], [C + W, Z]);
    for (let k = 0; k < 15; k++) disc(p, f, 1.4 + k * (2 * W - 2.8) / 14, 15.8, 0.55, "#a89f8f", 0.08, 8);
    for (const y of [ENT, PED - 0.4]) pane(p, f, W, W, y, y + 0.3, shade(TRIM, 0.82), 0.12);
  }
  slab(p, { outline: [[C - W, PED], [C + W, PED], [C, H]], z: [Z - 1, Z - 0.45], color: WHITE, cut: () => false });
  const dim = shade(SLATE, 0.85);
  for (const s of [-1, 1]) {
    p.quad([C + s * W, PED, Z], [C, H, Z], [C, H, DEEP], [C + s * W, PED, DEEP], [dim, SLATE, SLATE, dim]);
    p.quad([C + s * W, PED - 0.1, Z], [C, H - 0.1, Z], [C, H - 0.9, Z], [C + s * (W - 1.7), PED, Z], TRIM);
  }
  disc(p, line([C - W, Z - 0.45], [C + W, Z - 0.45]), W, 18.6, 1.15, "#b9b0a0", 0.08, fine ? 14 : 6);
  // le tre statue sul timpano
  for (const [x, y] of [[0, H], [-W + 1.2, PED + 0.5], [W - 1.2, PED + 0.5]]) {
    box(p, [C + x - 0.6, C + x + 0.6], [y - 0.4, y + 0.7], [Z - 1.1, Z - 0.1], TRIM);
    drum(p, { x: C + x, z: Z - 0.6, n: fine ? 6 : 3, r0: 0.62, r1: 0.25, y0: y + 0.7, y1: y + 3.2, color: BRONZE, low: shade(BRONZE, 0.7) });
    if (fine) drum(p, { x: C + x, z: Z - 0.6, n: 6, r0: 0.34, y0: y + 3.1, y1: y + 3.7, color: BRONZE });
  }

  // --- il corpo: navata, navatelle, cappelle ------------------------------------------------------------------------------
  const body = (xs, zs, h, top, color, axis = "z", hip = 0) => {
    box(p, xs, [0, h], zs, color, { low: shade(color, 0.78), top: null });
    roof(p, [xs[0] - 0.4, xs[1] + 0.4], zs, [h, top], { axis, hip, color: SLATE, wall: color });
  };
  body([-2.5, 9], [-21, DEEP], 15, 18.5, PLASTER);
  body([-6.5, -2.5], [-21, DEEP], 9, 11, PLASTER);
  body([9, 13], [-21, DEEP], 9, 11, PLASTER);
  body([13, X - 0.4], [-19.5, 3], 8.5, 11.5, PLASTER, "z", 3);
  body([13, 22], [14, 24], 9, 10, PLASTER);
  // la cappella a sud con la cupola di pietra e il lanternino verde
  drum(p, { x: 17.5, z: 19, n: 8, r0: 5.6, r1: 1.4, y0: 9.4, y1: 13, color: SLATE, top: null });
  drum(p, { x: 17.5, z: 19, n: 8, r0: 1.4, y0: 12.8, y1: 15.4, color: TRIM });
  drum(p, { x: 17.5, z: 19, n: 8, r0: 1.7, r1: 0, y0: 15.4, y1: 17, color: "#6f9584", top: null });
  // l'absidiola a nord
  drum(p, { x: -9, z: -4, n: 10, r0: 5, y0: 0, y1: 7.5, color: PLASTER, top: null });
  drum(p, { x: -9, z: -4, n: 10, r0: 5.3, r1: 0, y0: 7.5, y1: 9.6, color: SLATE, top: null });
  if (fine) {
    for (const [x, from, to, y] of [[9, -20, DEEP, 11.5], [-2.5, -20, DEEP, 11.5], [13, 5, 12, 3], [X - 0.4, -18, 2, 3], [13, 26, DEEP, 3]]) {
      const f = x < 0 ? line([x, from], [x, to]) : line([x, to], [x, from]), n = Math.max(1, Math.round(f.span / 7));
      for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, 0.7, y, y + 2, { seg: 4 });
    }
  }

  // --- l'abside col deambulatorio ------------------------------------------------------------------------------------------
  const apse = (rx, rz, cz, h, top, color) => {
    const n = fine ? 10 : 4;
    const pts = Array.from({ length: n + 1 }, (_, k) => {
      const a = -Math.PI / 2 + Math.PI * k / n;
      return [3.4 + rx * Math.sin(a), cz - rz * Math.cos(a)];
    });
    for (let k = 0; k < n; k++) {
      const f = line(pts[k + 1], pts[k]);
      p.quad(f(0, 0), f(f.span, 0), f(f.span, h), f(0, h), [shade(color, 0.74), shade(color, 0.74), color, color]);
      p.tri([pts[k][0], h, pts[k][1]], [pts[k + 1][0], h, pts[k + 1][1]], [3.4, top, cz], SLATE);
      if (fine && k % 2 === 0) arched(p, f, f.span / 2, Math.min(0.8, f.span * 0.25), h * 0.35, h * 0.72, { seg: 4 });
    }
  };
  apse(9.6, Z - 24, -24, 7.5, 10, STONE);
  apse(6.8, 9, -21, 14, 17.5, shade(PLASTER, 0.92));
  box(p, [-6.2, 13], [0, 7.5], [-24, -21], STONE, { top: SLATE });

  // --- i due campanili: quello a sud (+x) con l'orologio ---------------------------------------------------------------------
  const T = m.altezza_m;
  [-7, 13.8].slice(0, m.campanili).forEach((x, side) => {
    const z = -20.5, e = 3.8, eave = 44;
    box(p, [x - e, x + e], [0, eave], [z - e, z + e], STONE, { low: shade(STONE, 0.8), top: null });
    box(p, [x - e - 0.4, x + e + 0.4], [eave, eave + 0.9], [z - e - 0.4, z + e + 0.4], shade(STONE, 0.7), { low: shade(STONE, 0.5) });
    drum(p, { x, z, n: fine ? 8 : 4, turn: Math.PI / (fine ? 8 : 4), r0: 3.3, r1: 0, y0: eave + 0.9, y1: T - 2.4, color: shade(STONE, 0.86), top: null });
    box(p, [x - 0.14, x + 0.14], [T - 3, T], [z - 0.14, z + 0.14], DARK);
    box(p, [x - 0.8, x + 0.8], [T - 1.2, T - 0.85], [z - 0.14, z + 0.14], DARK);
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const px = x + a * (e - 0.5), pz = z + b * (e - 0.5);
      if (fine) box(p, [px - 0.5, px + 0.5], [eave + 0.9, eave + 3], [pz - 0.5, pz + 0.5], STONE);
      drum(p, { x: px, z: pz, n: 4, r0: 0.8, r1: 0, y0: eave + (fine ? 3 : 0.9), y1: eave + 5.6, color: shade(STONE, 0.8), top: null });
    }
    for (const f of faces([x - e, x + e], [z - e, z + e])) {
      const pair = (u, y, h) => {
        if (!fine) arched(p, f, u, 1.3, y, y + h - 0.4, { seg: 2, color: DARK });
        else for (const s of [-1, 1]) arched(p, f, u + s * 0.75, 0.6, y, y + h, { seg: 4, color: DARK });
      };
      if (side) {
        pair(e, 38.6, 2.4); pair(e, 33, 2.8);
        disc(p, f, e, 27.5, 2.3, RED, 0.08, fine ? 12 : 4);
        disc(p, f, e, 27.5, 1.75, TRIM, 0.16, fine ? 12 : 4);
        if (fine) { pane(p, f, e, 0.12, 27.5, 28.9, DARK, 0.22); pane(p, f, e + 0.5, 0.55, 27.4, 27.65, DARK, 0.22); }
      } else {
        for (const y of fine ? [39, 33, 27, 21] : [39, 30]) for (const s of [-1, 1]) pair(e + s * 1.9, y, 2.4);
        if (fine) pane(p, f, e, 0.25, 0, eave, shade(STONE, 1.14), 0.06);
      }
      if (fine) pane(p, f, e, e, 43, 43.35, shade(STONE, 0.74), 0.08);
    }
  });

  // --- il chiostro sul fianco nord --------------------------------------------------------------------------------------------
  const [x0, x1, z0, z1, deep] = [-X, -6.5, 8, 30, 3.6];
  p.land(() => plate(p, [[x0 + deep, z1 - deep], [x1 - deep, z1 - deep], [x1 - deep, z0 + deep], [x0 + deep, z0 + deep]], 0.15, GRASS));
  for (const [a, b] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]]) {
    const f = line(a, b), q = (u, y) => f(u, y, -deep);
    p.quad(f(0, 0), f(f.span, 0), f(f.span, 6), f(0, 6), [shade(PLASTER, 0.76), shade(PLASTER, 0.76), PLASTER, PLASTER]);
    p.quad(f(0, 6), f(f.span, 6), q(f.span - deep, 4.4), q(deep, 4.4), SLATE);
    p.quad(q(deep, 0), q(f.span - deep, 0), q(f.span - deep, 4.4), q(deep, 4.4), shade(PLASTER, 0.9));
    const s = q(f.span - deep, 0), t = q(deep, 0), inner = line([s[0], s[2]], [t[0], t[2]]);
    if (fine) for (let k = 0; k < 5; k++) arched(p, inner, (k + 0.5) * inner.span / 5, inner.span / 13, 0.9, 2.6, { seg: 4, color: "#5a4c3f", w: 0.1 });
  }
}, { turned: true });
