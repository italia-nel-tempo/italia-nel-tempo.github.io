// porta-palatina: due torri di mattoni a sedici lati (quella a ovest coi merli) e fra loro il muro coi quattro fornici e due file di
// nove finestre passanti. Le regole di WORKS (works.js). Sta come nel mondo (la fronte esterna verso nord-nord-est).
// I pezzi comuni sono in parts.js.
import { TAU, box, bow, drum, jitter, light, line, moved, pane, shade, slab, work } from "../parts.js";

export default work("porta-palatina", {
  larghezza_m: 35.9, lunghezza_m: 7.9, altezza_m: 30.5, muro_m: 21.5, lati: 16, torri: 2, fornici: 4, finestre_ordine: 9,
}, (p, fine, m) => p.within(moved(80.85, 0, 189.3, -26 * Math.PI / 180), () => {
  const BRICK = "#b4624a", DEEP = "#9a5240", LIGHT = "#c67558", STONE = "#bfb09a", DARK = "#33241d";
  const C = -155.65, Z = -134.7, R = m.larghezza_m / 2 - 14, H = m.altezza_m, W = m.muro_m, z = [Z - 0.6, Z + 1.4];

  // --- il muro fra le torri ------------------------------------------------------------------------------------------------
  const a = C - 10.4, b = C + 10.4;
  const doors = [[-7.9, 1.8, 2.4], [-2.9, 3.8, 4.8], [2.9, 3.8, 4.8], [7.9, 1.8, 2.4]].slice(0, m.fornici);
  const xs = Array.from({ length: m.finestre_ordine }, (_, k) => C - 8.4 + k * 2.1);
  const arched = x => [[x - 0.55, 10.8], ...bow(x, 0.55, 12.8, 0.55, fine ? 4 : 2), [x + 0.55, 10.8]];
  const square = x => [[x - 0.55, 16.4], [x - 0.55, 19], [x + 0.55, 19], [x + 0.55, 16.4]];
  if (fine) {
    const outline = [[a, 0]];
    for (const [dx, wide, spring] of doors) outline.push([C + dx - wide / 2, 0], ...bow(C + dx, wide / 2, spring, wide / 2, 6), [C + dx + wide / 2, 0]);
    outline.push([b, 0], [b, W], [a, W]);
    slab(p, { outline, holes: [...xs.map(arched), ...xs.map(square)], z, color: y => shade(BRICK, y < 8 ? 0.9 : 1), reveal: DEEP });
    // ghiere dei fornici e le fasce
    for (const f of [line([a, z[1]], [b, z[1]]), line([b, z[0]], [a, z[0]])]) {
      for (const [dx, wide, spring] of doors) {
        const at = f.span / 2 + (f(0, 0, 0)[0] < C ? dx : -dx), e = bow(at, wide / 2, spring, wide / 2, 6);
        for (let i = 0; i < 6; i++) {
          const up = ([x, y]) => [at + (x - at) * (1 + 1.2 / wide), spring + (y - spring) * (1 + 1.2 / wide)];
          p.quad(f(...e[i], 0.15), f(...e[i + 1], 0.15), f(...up(e[i + 1]), 0.15), f(...up(e[i]), 0.15), LIGHT);
        }
      }
      for (const y of [9.4, 15.2, W - 0.5]) pane(p, f, f.span / 2, f.span / 2, y, y + 0.45, y > 20 ? STONE : DEEP, 0.2);
      for (let k = 0; k < 7; k++) pane(p, f, 1.5 + k * 3 + jitter(k), 0.5 + jitter(k + 9) * 0.6, 6.4 + jitter(k + 3), 8.4 + jitter(k + 5), STONE, 0.1);
    }
  } else {
    box(p, [a, b], [0, W], z, BRICK, { low: shade(BRICK, 0.85) });
    for (const f of [line([a, z[1]], [b, z[1]]), line([b, z[0]], [a, z[0]])]) {
      for (const [dx, wide, spring] of doors) light(p, f, f.span / 2 + dx, wide / 2, 0, spring, { color: DARK, w: 0.1, seg: 3 });
      for (const x of xs) for (const [y0, y1] of [[10.8, 13.2], [16.4, 19]]) pane(p, f, x - a, 0.55, y0, y1, DARK, 0.1);
    }
  }

  // --- le due torri a sedici lati: quella a ovest coi merli ------------------------------------------------------------------
  [-14, 14].slice(0, m.torri).forEach((dx, side) => {
    const x = C + dx, merli = side === 0, top = merli ? H - 2.2 : H, n = m.lati;
    box(p, [x - R, x + R], [0, 3.2], [Z - R, Z + R], STONE, { low: shade(STONE, 0.8) });
    drum(p, { x, z: Z, n, r0: R, y0: 3.2, y1: top, color: BRICK, low: shade(BRICK, 0.86), top: DEEP });
    drum(p, { x, z: Z, n, r0: R + 0.07, y0: top - 0.7, y1: top - 0.2, color: DEEP, top: null });
    if (merli) for (let k = 0; k < 8; k++) {
      const t = k / 8 * TAU, cx = x + (R - 0.7) * Math.sin(t), cz = Z + (R - 0.7) * Math.cos(t);
      box(p, [cx - 0.75, cx + 0.75], [top, H], [cz - 0.75, cz + 0.75], LIGHT);
    }
    const face = R * Math.cos(Math.PI / n) + 0.05;
    for (let k = 0; k < 8; k++) {
      const t = k * TAU / 8 + TAU / 16, o = [x + face * Math.sin(t), Z + face * Math.cos(t)], d = [Math.cos(t), -Math.sin(t)];
      const f = line([o[0] - d[0] * 0.7, o[1] - d[1] * 0.7], [o[0] + d[0] * 0.7, o[1] + d[1] * 0.7]);
      for (const y of fine ? [9, 15, 21.5] : [15, 21.5]) light(p, f, 0.7, 0.5, y + (k % 2) * 1.2, y + 1.7 + (k % 2) * 1.2, { color: DARK, w: 0.1, seg: fine ? 4 : 2 });
    }
  });
}), { giro: 65 });
