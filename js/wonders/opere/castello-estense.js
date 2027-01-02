// castello-estense: il castello di mattoni nella fossa d'acqua, con quattro torri quadrate dalle balconate bianche e le altane in
// cima, i rivellini e i ponti. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni sono in parts.js.
import { box, drum, line, pane, plate, shade, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("castello-estense", {
  larghezza_m: 117, profondita_m: 113, altezza_m: 48, torre_m: 34, lato_torre_m: 14, corpo_m: 28, torri: 4,
}, (p, fine, m) => {
  const BRICK = "#c48b5e", SCARP = "#a87a55", WHITE = "#f0ebdf", TILE = "#ac6449", DARK = "#4a2f22", RED = "#a84032", WATERS = "#466b72", STONE = "#b58562";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.corpo_m, T = m.torre_m, half = m.lato_torre_m / 2;

  // la fossa col suo muretto
  p.land(() => {
    plate(p, [[-X + 1, Z - 1], [X - 1, Z - 1], [X - 1, -Z + 1], [-X + 1, -Z + 1]], 0.6, WATERS);
    for (const [x, z] of [[[-X, X], [Z - 1.6, Z]], [[-X, X], [-Z, -Z + 1.6]], [[-X, -X + 1.6], [-Z, Z]], [[X - 1.6, X], [-Z, Z]]]) {
      box(p, x, [0, 3], z, STONE, { top: "#cbbfae" });
    }
  });

  const ring = ([x0, x1], [z0, z1]) => [line([x0, z1], [x1, z1]), line([x1, z1], [x1, z0]), line([x1, z0], [x0, z0]), line([x0, z0], [x0, z1])];
  // finestre a file su un muro, qualcuna con lo scuro rosso
  const windows = (f, rows, step) => {
    const k = Math.max(1, Math.floor(f.span / step));
    rows.forEach((y, j) => { for (let i = 0; i < k; i++) pane(p, f, (i + 0.5) * f.span / k, 0.75, y, y + 2.4, (i + j) % 3 ? DARK : RED, 0.12); });
  };
  // coronamento: beccatelli in ombra e balaustra bianca
  const gallery = (xs, zs, y) => {
    const out = [[xs[0] - 1, xs[1] + 1], [zs[0] - 1, zs[1] + 1]];
    box(p, out[0], [y - 1.2, y], out[1], shade(BRICK, 1.05), { low: shade(BRICK, 0.6), top: shade(WHITE, 0.9) });
    for (const f of ring(...out)) {
      pane(p, f, f.span / 2, f.span / 2, y, y + 1.5, WHITE, 0);
      if (fine) {
        const k = Math.round(f.span / 2.4);
        for (let i = 0; i < k; i++) arched(p, f, (i + 0.5) * f.span / k, 0.65, y - 4, y - 2.2, { seg: 3, color: DARK, w: -0.9 });
        for (let i = 0; i <= k; i++) pane(p, f, i * f.span / k, 0.14, y + 0.2, y + 1.3, shade(WHITE, 0.6), 0.06);
      }
    }
  };
  // corpo col piede a scarpa e le sue finestre
  const block = (xs, zs, h, rows, crown = true) => {
    box(p, xs, [0, h], zs, BRICK, { top: TILE });
    for (const f of ring(xs, zs)) {
      pane(p, f, f.span / 2, f.span / 2, 0.6, 5, SCARP, 0.2);
      if (fine) { pane(p, f, f.span / 2, f.span / 2, 5, 5.5, "#e3d5c0", 0.25); windows(f, rows, 5); }
      else pane(p, f, f.span / 2, f.span / 2 - 1, rows[0], rows[0] + 1.6, shade(DARK, 1.6), 0.12);
    }
    if (crown) gallery(xs, zs, h - 4);
  };
  // spostamento del nucleo dentro la fossa
  const cx = 4.5, cz = 1.5, at = (a, b) => [a + cx, b + cx], on = (a, b) => [a + cz, b + cz];

  // le quattro ali attorno al cortile, coi tetti di coppi
  block(at(-34, -22), on(-19, 19), H, [8, 13, 18]);
  block(at(8, 33), on(-19, 19), H, [8, 13, 18]);
  block(at(-23, 23), on(-29, -14), H, [8, 13, 18]);
  block(at(-23, 23), on(17, 29), H, [8, 13, 18]);
  plate(p, [at(-22, 8)[0], at(-22, 8)[1]].flatMap((x, i) => i ? [[x, 17 + cz], [x, -14 + cz]] : [[x, -14 + cz], [x, 17 + cz]]), 1, "#b9a58c");

  // le torri: fusto, balconata, piano alto col suo tetto e l'altana
  for (const x of [-28, 28]) for (const z of [-24, 24]) {
    const tx = x + cx, tz = z + cz, xs = [tx - half, tx + half], zs = [tz - half, tz + half];
    box(p, xs, [0, T], zs, BRICK, { top: TILE });
    for (const f of ring(xs, zs)) {
      if (!fine) continue;
      pane(p, f, f.span / 2, f.span / 2, 0.6, 5, SCARP, 0.2);
      for (const [u, y] of [[4, 9], [10, 14], [4, 19], [10, 24]]) pane(p, f, u, 0.8, y, y + 2.6, y % 2 ? RED : DARK, 0.14);
    }
    gallery(xs, zs, T);
    const a = half - 2;
    box(p, [tx - a, tx + a], [T, T + 8], [tz - a, tz + a], shade(BRICK, 1.03), { top: null });
    box(p, [tx - a - 0.7, tx + a + 0.7], [T + 8, T + 8.7], [tz - a - 0.7, tz + a + 0.7], WHITE);
    drum(p, { x: tx, z: tz, n: 4, r0: (a + 0.7) * Math.SQRT2, r1: 2.4 * Math.SQRT2, y0: T + 8.7, y1: T + 10, color: TILE, top: null });
    box(p, [tx - 2, tx + 2], [T + 10, T + 12.6], [tz - 2, tz + 2], shade(BRICK, 1.08), { top: null });
    drum(p, { x: tx, z: tz, n: 4, r0: 2.6 * Math.SQRT2, r1: 0, y0: T + 12.6, y1: m.altezza_m, color: TILE });
    if (fine) for (const f of ring([tx - a, tx + a], [tz - a, tz + a])) for (const u of [a - 2, a + 2]) arched(p, f, u, 0.9, T + 2.4, T + 5, { color: DARK });
    if (fine) for (const f of ring([tx - 2, tx + 2], [tz - 2, tz + 2])) arched(p, f, 2, 0.8, T + 10.4, T + 11.4, { seg: 3, color: DARK });
  }

  // rivellini nella fossa, coi ponti ad arco verso il castello e verso la strada
  block([-20.5, -8.5], [-52.5, -38.5], 20, [8, 13], false);
  box(p, [-21.2, -7.8], [20, 20.8], [-53.2, -37.8], TILE);
  block([-49.5, -40.5], [-17.5, -8.5], 14, [7], false);
  box(p, [-50.2, -39.8], [14, 14.8], [-18.2, -7.8], TILE);
  block([36.5, 48.5], [-17.5, 1.5], 18, [8, 12], false);
  box(p, [35.8, 49.2], [18, 18.8], [-18.2, 2.2], TILE);
  block([14.5, 24.5], [40, Z - 1], 18, [10], false);
  box(p, [13.8, 25.2], [18, 19], [40, Z - 0.4], TILE);
  const bridge = (a, b, width) => {
    const f = line(a, b), g = line(b, a);
    for (const [q, w] of [[f, width / 2], [g, width / 2]]) {
      pane(p, q, q.span / 2, q.span / 2, 0.6, 7, STONE, w);
      if (fine) arched(p, q, q.span / 2, q.span * 0.3, 0.6, 2.6, { rise: 2.8, seg: fine ? 4 : 2, color: "#2f3626", w: w + 0.12 });
    }
    p.quad(f(0, 7, -width / 2), f(f.span, 7, -width / 2), f(f.span, 7, width / 2), f(0, 7, width / 2), "#cbb89c");
  };
  bridge([-14.5, -38.5], [-14.5, -27.5], 5);
  bridge([-14.5, -Z + 1], [-14.5, -52.5], 5);
  bridge([-40.5, -13], [-29.5, -13], 4);
  bridge([-X + 1, -13], [-49.5, -13], 4);
  bridge([19.5, 30.5], [19.5, 40], 7);
  bridge([48.5, -8], [X - 1, -8], 5);
}, { turned: true });
