// rocca-albornoziana-spoleto: il lungo rettangolo chiaro con sei torri quadre più alte delle mura, due cortili e il colle
// verde. Le regole di WORKS (works.js). Il fianco lungo di sud-est guarda +z. I pezzi comuni sono in parts.js.
import { TILE, box, faces, line, meadow, pane, roof, shade, slope, smooth, tree, work } from "../parts.js";

export default work("rocca-albornoziana-spoleto", {
  lunghezza_m: 155, larghezza_m: 56, altezza_torre_m: 35, colle_m: 10, torri: 6, cortili: 2,
}, (p, fine, m) => {
  const STONE = "#d6c095", LIGHT = "#e4d3ad", DARK = "#4a3b2c", H = m.colle_m;

  // il colle: corona piatta sotto le mura e versante verde
  p.land(() => {
    const n = fine ? 32 : 16, rings = [[1.1, 0], [1.06, H * 0.65], [1.02, H], [0.5, H]];
    const at = (i, j) => {
      const a = i / n * 2 * Math.PI, [k, y] = rings[j], swell = v => Math.sign(v) * Math.abs(v) ** 0.2;
      return [80 * k * swell(Math.sin(a)), y, 31 * k * swell(Math.cos(a))];
    };
    slope(p, { nx: n, nz: rings.length - 1, at, color: meadow });
    for (let i = 0; i < n; i++) p.tri(at(i, 3), at(i + 1, 3), [0, H, 0], "#8d9a5c");
    if (fine) for (let k = 0; k < 26; k++) {
      const a = k / 26 * 2 * Math.PI, swell = v => Math.sign(v) * Math.abs(v) ** 0.2;
      tree(p, [82 * swell(Math.sin(a)), H * 0.25, 31 * swell(Math.cos(a))], 6, 2.6, "#56753f");
    }
  });

  // un'ala fra due punti, spessa d, alta h: muro, finestrelle, tetto o merli
  const wing = ([x0, z0], [x1, z1], h, { roofed = true, windows = 5 } = {}) => {
    box(p, [Math.min(x0, x1), Math.max(x0, x1)], [H, H + h - (roofed ? 3 : 0)], [Math.min(z0, z1), Math.max(z0, z1)], STONE,
      { top: roofed ? null : shade(STONE, 0.9) });
    const along = Math.abs(x1 - x0) > Math.abs(z1 - z0) ? "x" : "z";
    if (roofed) roof(p, [Math.min(x0, x1), Math.max(x0, x1)], [Math.min(z0, z1), Math.max(z0, z1)], [H + h - 3, H + h],
      { axis: along, color: TILE, wall: STONE });
    if (!fine || !windows) return;
    for (const f of faces([Math.min(x0, x1), Math.max(x0, x1)], [Math.min(z0, z1), Math.max(z0, z1)])) {
      if (f.span < 15) continue;
      const count = Math.round(f.span / 10);
      for (let k = 0; k < count; k++) pane(p, f, (k + 0.5) * f.span / count, 0.7, H + h * 0.52, H + h * 0.52 + 2.2, DARK, 0.1);
    }
  };
  // cortile delle armi: mura più basse
  wing([-66, 17], [-4, 22], 15, { roofed: false });
  wing([-70, -21], [-4, -12], 13);
  wing([-72, -18], [-62, 19], 17);
  // corpo di mezzo e cortile d'onore, più alto
  wing([-8, -20], [6, 20], 22);
  wing([2, 13], [68, 24], 21);
  wing([62, -17], [72, 20], 21);
  wing([2, -23], [62, -13], 20);
  // portale sul fianco di sud-est
  const front = line([2, 24], [68, 24]);
  pane(p, front, 20, 2, H, H + 5.5, DARK, 0.15);

  // le torri: fusto, ballatoio sporgente sulle mensole, e per le due maggiori la cella col tetto
  const tower = ([x, z], side, h, cap) => {
    const s = side / 2, top = H + h - (cap ? 7 : 0), o = 0.9;
    box(p, [x - s, x + s], [H, top - 2.6], [z - s, z + s], LIGHT, { low: shade(STONE, 0.75), top: null });
    box(p, [x - s - o, x + s + o], [top - 2.6, top], [z - s - o, z + s + o], LIGHT, { low: shade(LIGHT, 0.65), top: shade(STONE, 0.8) });
    for (const f of faces([x - s - o, x + s + o], [z - s - o, z + s + o])) {
      if (fine) for (let k = 0; k < 5; k++) pane(p, f, (k + 0.5) * f.span / 5, f.span / 22, top - 2.5, top - 1.2, DARK, 0.08);
      else pane(p, f, f.span / 2, f.span / 2 - 0.5, top - 2.5, top - 1.6, shade(DARK, 1.8), 0.08);
    }
    if (fine) for (const f of faces([x - s, x + s], [z - s, z + s])) {
      for (const y of [top - 9, top - 17]) if (y > H + 3) pane(p, f, f.span / 2, 0.55, y, y + 2, DARK, 0.1);
    }
    if (!cap) return;
    const c = s * 0.68;
    box(p, [x - c, x + c], [top, top + 4.2], [z - c, z + c], STONE, { top: null });
    if (fine) for (const f of faces([x - c, x + c], [z - c, z + c])) pane(p, f, f.span / 2, c * 0.45, top + 1, top + 3, DARK, 0.1);
    const e = c + 1.2;
    roof(p, [x - e, x + e], [z - e, z + e], [top + 4.2, H + h], { hip: e, color: TILE });
  };
  tower([-65.5, 19], 10, 21, false);
  tower([-70.5, -18], 11, 21, false);
  tower([-4.5, -21], 14, m.altezza_torre_m, true);
  tower([-1.5, 21], 11, 34, true);
  tower([70.5, 21], 11, 27, false);
  tower([62.5, -19], 10, 24, false);
}, { turned: true, soil: "#6f8a4a" });
