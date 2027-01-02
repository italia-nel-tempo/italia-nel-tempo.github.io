// ponte-romano-di-solesta: un solo grande arco a tutto sesto di travertino, altissimo sul Tronto, e a un capo la porta
// medievale; sotto, il fiume fra le rive di roccia e di alberi. I pezzi sono in parts.js.
import { arc, arches, box, crag, faces, jitter, light, line, plate, shade, tree, wall, band, WATER, work } from "../parts.js";

export default work("ponte-romano-di-solesta", {
  lunghezza_m: 62, larghezza_m: 64, profondita_m: 24, ponte_largo_m: 6.5, luce_m: 22.2, piano_m: 25, altezza_m: 35, arcate: 1,
}, (p, fine, m) => {
  const STONE = "#d6cbb2", PALE = "#e6ddc8", DARK = "#4a3c30", ROCK = "#a8997c", GREEN = "#55723c", TILE = "#a86a50";
  const L = m.larghezza_m / 2, A = -L, B = -L + m.lunghezza_m, cx = (A + B) / 2, R = m.luce_m / 2, Z = m.ponte_largo_m / 2;
  const Y = m.piano_m, spring = Y - 3.4 - R, Zl = m.profondita_m / 2;

  // le due fronti col grande arco e l'intradosso
  arches(p, { from: A, to: B, z: [-Z, Z], openings: [[cx - R, cx + R]], spring, rise: R, top: Y, seg: fine ? 20 : 8, color: STONE, low: shade(STONE, 0.72),
    ring: PALE, collar: 1.8 });
  const soffit = arc(cx - R, cx + R, spring, R, fine ? 20 : 8);
  for (let i = 0; i + 1 < soffit.length; i++) p.quad([...soffit[i], -Z], [...soffit[i + 1], -Z], [...soffit[i + 1], Z], [...soffit[i], Z], shade(STONE, 0.56));
  plate(p, [[A, Z], [B, Z], [B, -Z], [A, -Z]], Y, shade(STONE, 0.84));
  for (const x of [A, B]) p.quad([x, 0, -Z], [x, 0, Z], [x, Y, Z], [x, Y, -Z], shade(STONE, 0.7));
  // cornice al piano e parapetti
  for (const f of [line([A, Z], [B, Z]), line([B, -Z], [A, -Z])]) band(p, f, { y0: Y - 0.6, y1: Y, out: 0.35, color: PALE });
  for (const [z0, z1] of [[-Z, -Z + 0.5], [Z - 0.5, Z]]) box(p, [A, B], [Y, Y + 1.2], [z0, z1], STONE, { low: STONE, top: PALE });
  // zoccoli alti cinque metri ai piedi dell'arco
  for (const s of [-1, 1]) box(p, [cx + s * R - (s < 0 ? 3 : 0), cx + s * R + (s > 0 ? 3 : 0)], [0, 5], [-Z - 0.8, Z + 0.8], shade(PALE, 0.9), { top: PALE });

  // la porta al capo destro, col fornice e il tetto basso
  const g = faces([L - 9, L], [-6, 6]);
  for (const f of g) wall(p, f, { y0: Y, y1: m.altezza_m - 1.2, color: STONE, low: shade(STONE, 0.82) });
  for (const f of [g.w, g.e]) light(p, f, 6, 2.5, Y, Y + 4, { rise: 2.5, color: DARK, frame: PALE, edge: 0.6, seg: fine ? 8 : 4 });
  for (const f of g) band(p, f, { y0: m.altezza_m - 1.8, y1: m.altezza_m - 1.2, out: 0.3, color: PALE });
  const mid = [L - 4.5, m.altezza_m, 0];
  for (const f of g) p.tri(f(0, m.altezza_m - 1.2), f(f.span, m.altezza_m - 1.2), mid, [shade(TILE, 0.85), shade(TILE, 0.85), TILE]);
  box(p, [L - 9, L], [0, Y], [-5.5, 5.5], shade(STONE, 0.9), { low: shade(STONE, 0.66), top: STONE });

  p.land(() => {
    // il fiume
    plate(p, [[-L, Zl], [L, Zl], [L, -Zl], [-L, -Zl]], 0, shade(WATER, 0.95));
    // le rive di roccia sotto i due capi, col verde che si arrampica
    for (const s of [-1, 1]) {
      const edge = s < 0 ? -L : L, z = [-Zl, -6, 0, 6, Zl];
      const row = (y, reach) => ({ y, pts: z.map((q, k) => [edge - s * reach[k], q]) });
      const rows = [row(0, [13, 11, 9, 12, 13]), row(8, [9, 8, 7, 9, 9]), row(Y - 8, [6, 5, 5, 6, 6]), row(Y - 2, [3, 3, 2, 3, 3])];
      crag(p, { rows: s < 0 ? rows : rows.map(r => ({ y: r.y, pts: [...r.pts].reverse() })), color: (y, k) => shade(jitter(k) < 0.45 ? GREEN : ROCK, 0.85 + jitter(k + 3) * 0.25), seed: s + 3 });
      const top = z.map((q, k) => [edge - s * [3, 3, 2, 3, 3][k], q]);
      for (let k = 0; k + 1 < z.length; k++) p.quad([top[k][0], Y - 2, z[k]], [top[k + 1][0], Y - 2, z[k + 1]], [edge, Y - 2, z[k + 1]], [edge, Y - 2, z[k]], GREEN);
      for (const q of [-Zl, Zl]) p.quad([edge - s * 12, 0, q], [edge, 0, q], [edge, Y - 2, q], [edge - s * 3, Y - 2, q], shade(GREEN, 1.35));
      p.quad([edge, 0, -Zl], [edge, 0, Zl], [edge, Y - 2, Zl], [edge, Y - 2, -Zl], shade(ROCK, 0.85));
    }
    // alberi sulle rive, appoggiati al pendio
    for (let k = 0; k < (fine ? 40 : 14); k++) {
      const s = k % 2 ? 1 : -1, z = (k % 4 < 2 ? 1 : -1) * (5 + jitter(k + 5) * (Zl - 7.5)), y = jitter(k) * (Y - 10);
      const reach = y < 8 ? 11.5 - y * 0.4 : 8 - (y - 8) * 0.28;
      tree(p, [s * (L - reach - 0.4), y, z], 5 + jitter(k + 9) * 2, 2.2, shade(GREEN, 0.85 + jitter(k + 2) * 0.4), fine ? 6 : 4);
    }
  });
}, { turned: true });
