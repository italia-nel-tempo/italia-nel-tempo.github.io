// L'abbazia sulla spiaggetta fra il bosco e il mare: archi a sesto acuto a filo dell'acqua, due file di finestre a più luci e la torre ottagonale con la calotta.
import { box, drum, faces, jitter, line, moved, pane, plate, roof, shade, sides, slope, tree, wall, woodland, work, WATER, WINDOW } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#c2b398", PALE = "#e3dccb", SLATE = "#a7a396", HOUSE = "#e4d8c4", IVY = "#55703a", PEBBLE = "#c3bcaa", ROCK = "#8e877a";

export default work("abbazia-di-san-fruttuoso", {
  larghezza_m: 70, profondita_m: 54, altezza_m: 37, archi: 4,
}, (p, fine, form) => {
  const X = form.larghezza_m / 2, H = form.altezza_m;
  p.within(moved(0, 0, 3), () => {
    // mare, ghiaia e bosco sul versante alle spalle
    p.land(() => {
      const nx = fine ? 14 : 7, nz = fine ? 6 : 3;
      plate(p, [[-X, 11], [X, 11], [X, 24], [-X, 24]], 0.15, WATER);
      plate(p, [[-X, 2], [X, 2], [X, 11], [-X, 11]], 0.5, PEBBLE);
      plate(p, [[-X, -12], [X, -12], [X, 2], [-X, 2]], 0.3, ROCK);
      const high = x => 25 + 3 * Math.sin(x / 11 + 1);
      slope(p, { nx, nz, color: woodland, at: (i, j) => { const x = -X + 2 * X * i / nx, t = j / nz; return [x, high(x) * (1 - t) ** 0.8 + 0.3 * t, -30 + 18 * t]; } });
      for (let i = 0; i < nx; i++) {
        const x0 = -X + 2 * X * i / nx, x1 = -X + 2 * X * (i + 1) / nx;
        p.quad([x0, 0, -30], [x1, 0, -30], [x1, high(x1), -30], [x0, high(x0), -30], "#52693c");
      }
      for (const x of [-X, X]) p.tri([x, 0, -30], [x, high(x), -30], [x, 0, -12], "#5c7a4a");
      const n = fine ? 150 : 36;
      for (let k = 0; k < n; k++) {
        const x = -X + 3 + (2 * X - 6) * jitter(k * 3 + 1), t = 0.06 + 0.86 * jitter(k * 7 + 2), y = high(x) * (1 - t) ** 0.8 - 0.8;
        tree(p, [x, y, -30 + 18 * t], 3.4 + 2 * jitter(k), 1.7 + jitter(k * 5), shade("#4d6b38", 0.8 + 0.45 * jitter(k * 11)), fine ? 5 : 3);
      }
      // scogli sulla riva
      for (const [x, z, r] of [[-29, 12, 3.2], [-24, 16, 2], [28, 13, 2.6]]) drum(p, { x, z, n: fine ? 6 : 4, r0: r, r1: r * 0.4, y0: 0, y1: r * 0.8, color: ROCK });
    });

    // palazzo sul mare: portico a sesto acuto, due piani di finestre a più luci, coronamento ad archetti
    box(p, [-17, 16], [0, 15.4], [-5, 4], STONE, { low: shade(STONE, 0.75) });
    box(p, [-17.4, 16.4], [15.4, 16.6], [-5.4, 4.4], PALE, { low: shade(PALE, 0.7), top: SLATE });
    const f = line([-17, 4], [16, 4]);
    for (let k = 0; k < form.archi; k++) {
      const u = 4.6 + 7.9 * k;
      arched(p, f, u, 3.4, 0.5, 2.2, { rise: 3.6, keen: true, seg: fine ? 8 : 4, color: PALE, w: 0.06 });
      arched(p, f, u, 2.9, 0.5, 2.2, { rise: 3, keen: true, seg: fine ? 8 : 4, color: "#241c16", w: 0.14 });
    }
    for (const [y, list] of [[7.6, [4.2, 10.6, 17, 23.2, 29.2]], [11.8, [3.8, 10, 16.5, 23, 29]]]) for (const u of list) {
      arched(p, f, u, 1.65, y, y + 1.6, { rise: 1.5, keen: true, seg: fine ? 6 : 2, color: PALE });
      for (const s of fine ? [-1, 0, 1] : [0]) arched(p, f, u + s * 0.9, fine ? 0.34 : 1.15, y + 0.2, y + 1.7, { seg: fine ? 3 : 2, color: WINDOW, w: 0.16 });
    }
    if (fine) for (let u = 0.8; u < 33; u += 1.4) pane(p, f, u, 0.35, 14.7, 15.4, shade(STONE, 0.65), 0.1);

    // casa coperta d'edera a sinistra
    box(p, [-31, -17], [0, 13], [-6, 2], STONE, { low: shade(STONE, 0.75) });
    roof(p, [-31.4, -17], [-6.4, 2.4], [13, 15.4], { color: SLATE, wall: STONE });
    const ivy = line([-31, 2], [-17, 2]);
    for (let k = 0; k < (fine ? 34 : 8); k++) {
      const u = 1.5 + 11 * jitter(k * 3), y = 3.5 + 8 * jitter(k * 5 + 1), s = fine ? 1.5 : 2.6;
      pane(p, ivy, u, s * (0.7 + 0.5 * jitter(k)), y - s * 0.7, y + s * 0.7, shade(IVY, 0.8 + 0.4 * jitter(k * 9)), 0.06 + 0.002 * k);
    }
    for (const [u, y] of [[3, 4], [9.5, 4], [4, 9.5], [10, 9.5]]) pane(p, ivy, u, 0.7, y, y + 1.9, WINDOW, 0.2);

    // chiesa dietro, coi tetti di ardesia, e casa chiara a destra
    box(p, [-15, 9], [0, 18], [-12, -5], STONE);
    roof(p, [-15.5, 9.5], [-12.5, -4.6], [18, 21], { color: SLATE, wall: STONE });
    box(p, [8, 22], [0, 20.5], [-11, -3], HOUSE, { low: shade(HOUSE, 0.75) });
    roof(p, [7.6, 22.4], [-11.4, -2.6], [20.5, 22.6], { color: shade(SLATE, 0.9), wall: HOUSE, hip: 2 });
    const house = line([8, -3], [22, -3]);
    for (const u of [2.5, 5.5, 8.5, 11.5]) for (const y of fine ? [13.5, 17] : [17]) pane(p, house, u, 0.5, y, y + 1.7, WINDOW);

    // torre ottagonale sulla cupola, con le bifore e la calotta a scaglie
    const tx = -6, tz = -8, R = 5.1;
    p.within(moved(tx, 0, tz), () => {
      drum(p, { n: 8, r0: R, y0: 18, y1: 29.5, color: STONE, top: null });
      drum(p, { n: 8, r0: R * 1.1, y0: 29.5, y1: 30.4, color: PALE, low: shade(PALE, 0.7) });
      for (const g of sides(8, R)) {
        for (const s of [-1, 1]) arched(p, g, g.span / 2 + s * 0.62, 0.48, 25, 27.4, { seg: fine ? 4 : 2, color: "#2c231c" });
        if (fine) arched(p, g, g.span / 2, 0.4, 21, 22.6, { color: "#2c231c" });
      }
      const dome = [[R * 1.02, 30.4], [R * 0.92, 32.4], [R * 0.66, 34], [R * 0.3, 35.2], [0.6, 35.6]];
      for (let i = 0; i + 1 < dome.length; i++) drum(p, { n: 8, r0: dome[i][0], r1: dome[i + 1][0], y0: dome[i][1], y1: dome[i + 1][1], color: shade(SLATE, i % 2 ? 0.86 : 1.02), top: null });
      drum(p, { n: fine ? 8 : 4, r0: 0.7, y0: 35.6, y1: H, color: PALE });
    });

    // torre Doria sulla destra
    box(p, [24, 33], [0, 14], [-9, 0], STONE, { low: shade(STONE, 0.7) });
    box(p, [23.4, 33.6], [14, 16.4], [-9.6, 0.6], shade(STONE, 1.08), { low: shade(STONE, 0.55), top: SLATE });
    for (const g of faces([24, 33], [-9, 0])) {
      arched(p, g, 4.5, 0.6, 8.6, 10.2);
      if (fine) for (let u = 0.8; u < 9; u += 1.5) pane(p, g, u, 0.35, 13, 14, shade(STONE, 0.6));
    }
  });
}, { turned: true });
