// cattolica-di-stilo: il piccolo cubo di mattoni rossi con le cinque cupolette tonde a losanghe, coperte di coppi, e le tre
// absidi, aggrappato alla roccia del monte. Le regole di WORKS (works.js). Fronte verso +z (le absidi). I pezzi comuni sono
// in parts.js.
import { box, crag, drum, jitter, line, mix, pane, plate, ringAt, roof, shade, tree, work, TAU } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("cattolica-di-stilo", {
  larghezza_m: 15, profondita_m: 16, altezza_m: 11.2, lato_m: 8.6, cupole: 5, absidi: 3,
}, (p, fine, m) => {
  const BRICK = "#b87455", LOW = "#99604a", PALE = "#d9a178", TILE = "#b27052", TILE2 = "#c98f68", DARK = "#33241c", ROCK = "#a9a08c", GREEN = "#5d6f3a";
  const S = m.lato_m / 2, G = 3, H = G + 5, X = m.larghezza_m / 2, Z = m.profondita_m / 2, Q = -1.2;

  // la roccia: il terrazzo davanti e, dietro, il fianco del monte che sale
  p.land(() => {
    const n = fine ? 20 : 12;
    const ring = (rx, z0, z1) => Array.from({ length: n + 1 }, (_, k) => {
      const a = (k % n) / n * TAU, swell = v => Math.sign(v) * Math.abs(v) ** 0.5;
      return [rx * swell(Math.sin(a)), (z0 + z1) / 2 + (z1 - z0) / 2 * swell(Math.cos(a))];
    });
    const stone = (y, k) => mix(ROCK, jitter(k) < 0.4 ? GREEN : "#8d836e", jitter(k * 5) * 0.7);
    const top = crag(p, { rows: [{ y: 0, pts: ring(X, -Z, Z) }, { y: G, pts: ring(6.4, -6, 7) }], color: stone }).at(-1);
    for (let k = 0; k < n; k++) p.tri([0, G, 0], top[k], top[k + 1], mix(ROCK, GREEN, 0.3));
    const back = crag(p, { rows: [{ y: G - 0.5, pts: [[-6.2, -5.6], [-3, -5.4], [0, -5.5], [3, -5.4], [6.2, -5.6]] },
      { y: k => [5, 7.5, 6, 8, 5][k], pts: [[-6, -6.8], [-3, -7], [0, -6.6], [3, -7.2], [6, -6.6]] }, { y: G - 0.5, pts: [[-6.8, -7.8], [-3, -8], [0, -8], [3, -8], [6.8, -7.8]] }], color: stone });
    for (let k = 0; k < (fine ? 18 : 12); k++) {
      // cespugli e olivastri sparsi sul ciglio
      const side = k % 2 ? 1 : -1, z = -6 + jitter(k * 11) * 12, x = side * (5.9 + jitter(k) * 0.7);
      tree(p, [x, 1.5 + jitter(k * 13), z], 1.2 + jitter(k * 3) * 1.6, 0.8 + jitter(k * 17) * 0.4, k % 3 ? GREEN : "#7c8c4c", fine ? 6 : 3);
    }
    return back;
  });

  // il cubo di mattoni, le falde in cima e i bracci a capanna fra le cupole
  box(p, [-S, S], [G, H], [Q - S, Q + S], BRICK, { low: LOW, top: TILE });
  box(p, [-S - 0.2, S + 0.2], [H - 0.15, H + 0.15], [Q - S - 0.2, Q + S + 0.2], TILE2, { top: TILE });
  for (const [x0, x1, z0, z1, axis] of [[-1.5, 1.5, Q, Q + S, "z"], [-1.5, 1.5, Q - S, Q, "z"], [-S, 0, Q - 1.5, Q + 1.5, "x"], [0, S, Q - 1.5, Q + 1.5, "x"]]) {
    box(p, [x0, x1], [H, H + 1], [z0, z1], BRICK, { top: null });
    roof(p, [x0, x1], [z0, z1], [H + 1, H + 1.8], { axis, color: TILE, wall: BRICK });
  }

  // le cinque cupole: tamburo tondo a losanghe, finestrella e cappello di coppi
  const n = fine ? 16 : 8, side = 2.75;
  for (const [x, z, r, top] of [[-side, Q - side, 1.35, G + 7.3], [side, Q - side, 1.35, G + 7.3], [-side, Q + side, 1.35, G + 7.3], [side, Q + side, 1.35, G + 7.3], [0, Q, 1.6, G + 8.2]]) {
    const eave = top - 0.75;
    drum(p, { x, z, n, r0: r, y0: H, y1: eave, color: BRICK, low: shade(BRICK, 0.9), top: null });
    drum(p, { x, z, n, r0: r + 0.22, y0: eave, y1: eave + 0.22, color: TILE2, top: TILE });
    drum(p, { x, z, n, r0: r + 0.15, r1: r * 0.5, y0: eave + 0.22, y1: top - 0.22, color: TILE, low: TILE2, top: null });
    drum(p, { x, z, n, r0: r * 0.5, r1: 0, y0: top - 0.22, y1: top, color: TILE2 });
    const ring = ringAt(x, z, r);
    for (const u of fine ? [0, 0.25, 0.5, 0.75] : [0]) arched(p, ring, u, 0.055, H + 0.35, eave - 0.6, { color: DARK, w: 0.06, seg: fine ? 4 : 2 });
    if (!fine) continue;
    for (let k = 0; k < 16; k++) for (const [row, v] of [[0, H + 0.5], [1, H + 0.95]]) {
      const u = (k + row / 2) / 16, y = Math.min(v, eave - 0.35);
      if (Math.abs(u % 0.25) < 0.04 || Math.abs(u % 0.25) > 0.21) continue;
      p.quad(ring(u - 0.018, y, 0.04), ring(u, y - 0.22, 0.04), ring(u + 0.018, y, 0.04), ring(u, y + 0.22, 0.04), PALE);
    }
    drum(p, { x, z, n, r0: r + 0.08, y0: eave - 0.22, y1: eave, color: PALE, top: null });
  }

  // le tre absidi a levante, col loro tettuccio
  for (const [x, r, top] of [[-2.7, 1.1, G + 3.8], [0, 1.4, G + 4.2], [2.7, 1.1, G + 3.8]]) {
    const z = Q + S;
    drum(p, { x, z, n: fine ? 14 : 8, r0: r, y0: G, y1: top, color: BRICK, low: LOW, top: null });
    drum(p, { x, z, n: fine ? 14 : 8, r0: r + 0.15, r1: 0, y0: top, y1: top + 0.8, color: TILE, low: TILE2 });
    arched(p, ringAt(x, z, r), 0, 0.045, G + 1.6, G + 2.5, { color: DARK, w: 0.06, seg: fine ? 4 : 2 });
    if (fine) for (const y of [G + 2.9, G + 3.3]) drum(p, { x, z, n: 14, r0: r + 0.05, y0: y, y1: y + 0.1, color: PALE, top: null });
  }
  for (const f of [line([S, Q + S], [S, Q - S]), line([-S, Q - S], [-S, Q + S])]) {
    arched(p, f, S, 1.1, G, G + 2.8, { color: PALE, w: 0.05, seg: fine ? 6 : 2 });
    arched(p, f, S, 0.65, G, G + 2.3, { color: DARK, w: 0.1, seg: fine ? 5 : 2 });
    if (fine) for (const y of [G + 1, G + 2, G + 3, G + 4]) pane(p, f, S, S, y, y + 0.08, PALE, 0.03);
  }
}, { turned: true });
