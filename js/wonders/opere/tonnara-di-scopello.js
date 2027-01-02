// tonnara-di-scopello: gli edifici bassi coi tetti di coppi attorno al cortile, la palazzina rosa, la caletta e i faraglioni nel mare, con le due torri sulla rupe. Il mare verso +z.
import { box, crag, drum, faces, jitter, line, moved, plate, prism, roof, shade, tree, WATER, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const SAND = "#c8b48c", WALL = "#cdb894", PINK = "#b9655c", TILE = "#b48a66", DARK = "#47372b", ROCK = "#a99a82", CLIFF = "#9c8a70", GREEN = "#55703f", STONE = "#b39a74";

export default work("tonnara-di-scopello", { larghezza_m: 135, profondita_m: 125, altezza_m: 36, faraglioni: 3, torri: 2 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m;
  // le coordinate qui sotto: x verso nord lungo la costa, z verso il mare, dal centro della tonnara
  p.within(moved(-2.5, 0, -22.5), () => {
    const x0 = 2.5 - X, x1 = 2.5 + X, z0 = 22.5 - Z, z1 = 22.5 + Z;
    // scoglio a gradoni: anelli [raggio in parti di r, quota in parti di h]
    const rock = (x, z, r, h, seed, color = ROCK) => {
      const n = fine ? 9 : 6;
      const rows = (fine ? [[1, 0], [0.86, 0.3], [0.72, 0.62], [0.42, 0.88], [0, 1]] : [[1, 0], [0.72, 0.62], [0, 1]]).map(([k, y]) => ({ y: h * y,
        pts: Array.from({ length: n + 1 }, (_, i) => { const a = i / n * Math.PI * 2, w = r * k * (0.85 + 0.3 * jitter(seed + (i % n) * 3)); return [x + w * Math.sin(a), z + w * Math.cos(a)]; }) }));
      crag(p, { rows, color: (y, s) => (y > h * 0.75 ? shade(GREEN, 0.9 + jitter(s) * 0.25) : shade(color, 0.82 + jitter(s) * 0.3)), seed });
    };
    p.land(() => {
      // il mare della caletta e la riva
      plate(p, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], 0.3, WATER);
      const shore = [[x0, z0], [x0, 38], [-42, 40], [-22, 30], [-4, 24], [10, 27], [30, 26], [42, 14], [x1, 18], [x1, z0]];
      prism(p, shore, 0, 2, { color: SAND, low: shade(SAND, 0.7), top: SAND });
      // i faraglioni
      [[34, 64, 12, 30, 5], [52, 70, 9, 25, 17], [12, 72, 10, 12, 29]].slice(0, m.faraglioni).forEach(([x, z, r, h, s]) => rock(x, z, r, h, s));
      // la rupe delle torri, al capo nord
      rock(55, 2, 13, 23, 41, CLIFF);
      rock(48, -20, 15, 14, 53, CLIFF);
      for (let k = 0; k < (fine ? 22 : 6); k++) tree(p, [x0 + 8 + jitter(k * 5) * 105, 2, z0 + 4 + jitter(k * 7 + 1) * 8], 4 + jitter(k) * 3, 2.4, shade(GREEN, 0.85 + jitter(k * 3) * 0.3), fine ? 5 : 3);
    });
    const ground = 2;
    const windows = (f, y, n) => { if (fine) for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, 0.7, y, y + 1.6, { rise: 0.15, seg: 1, color: DARK, w: 0.1 }); };
    const house = (xs, zs, h, color = WALL) => {
      const y = ground + h, along = xs[1] - xs[0] >= zs[1] - zs[0] ? "x" : "z";
      box(p, xs, [ground, y], zs, color, { low: shade(color, 0.76), top: null });
      roof(p, [xs[0] - 0.6, xs[1] + 0.6], [zs[0] - 0.6, zs[1] + 0.6], [y, y + 2.6], { axis: along, color: TILE, wall: color });
      for (const f of faces(xs, zs)) { windows(f, ground + 1, Math.max(1, Math.round(f.span / 6))); if (h > 6) windows(f, ground + 4.5, Math.max(1, Math.round(f.span / 6))); }
    };
    // la tonnara attorno al cortile
    house([-22, 40], [-34, -22], 5.5);                     // lato verso terra
    house([-21, -7], [-22, -5], 5.5);
    house([12, 30], [-18, -2], 6);
    house([30, 48], [-20, -8], 7);
    house([44, 58], [-8, 6], 5);
    house([-6, 12], [-10, -2], 4.5);
    // la palazzina rosa sul mare
    house([8, 28], [8, 22], 8.5, PINK);
    // le case a sud del cortile
    house([-52, -38], [6, 34], 5.5);
    house([-38, -12], [4, 16], 4.5);
    // la torre di guardia e il rudere sulla rupe
    const towers = [[60, -2, 6, H], [47, 8, 7, 28]];
    for (const [x, z, w, top] of towers.slice(0, m.torri)) {
      box(p, [x - w / 2, x + w / 2], [17, top], [z - w / 2, z + w / 2], STONE, { low: shade(STONE, 0.76), top: shade(STONE, 1.1) });
      if (fine) for (const f of faces([x - w / 2, x + w / 2], [z - w / 2, z + w / 2])) arched(p, f, w / 2, 0.8, top - 4, top - 2.4, { color: DARK });
    }
  });
}, { turned: true });
