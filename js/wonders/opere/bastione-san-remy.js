// bastione-san-remy: le due rampe di scale che si incrociano sotto un arco trionfale alto, fra due ali chiare e curve con finestre ad arco e terrazza. Fronte verso +z.
import { box, columns, drum, flat, line, pane, rose, shade, slab, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#e3d2ac", LOW = "#c8a878", TRIM = "#efe3c4", DARK = "#42372b", FLOOR = "#c2b59a";

export default work("bastione-san-remy", { larghezza_m: 40, profondita_m: 24, altezza_m: 24, rampe: 2 }, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, base = 10, face = 4;
  // il basamento bugnato e i due torrioni tondi ai lati
  box(p, [-X, X], [0, base], [-Z, face], LOW, { low: shade(LOW, 0.75), top: FLOOR });
  if (fine) for (let y = 1.5; y < 9; y += 1.5) box(p, [-X, X], [y, y + 0.15], [face - 0.1, face + 0.06], shade(LOW, 0.8));
  for (const s of [-1, 1]) {
    const n = fine ? 20 : 12, r = 5, x = s * (X - r);
    drum(p, { x, z: Z - r, n, r0: r, y0: 0, y1: 6.5, color: LOW, low: shade(LOW, 0.75), top: FLOOR });
    drum(p, { x, z: Z - r, n, r0: r, y0: 6.5, y1: 7.4, color: TRIM, top: null });
    box(p, [x - r, x + r], [0, 6.5], [face, Z - r], LOW, { top: FLOOR });
  }
  // la nicchia grande al centro
  const front = line([-X, face], [X, face]);
  arched(p, front, X, 3.5, 0, 4.4, { rise: 3.4, seg: fine ? 8 : 3, color: TRIM, w: 0.08 });
  arched(p, front, X, 2.8, 0, 4.4, { rise: 2.8, seg: fine ? 8 : 3, color: DARK, w: 0.16 });
  // le scale: la prima sale dal centro verso il torrione, la seconda torna verso l'arco
  const flight = (x0, x1, y0, y1, z0, z1) => {
    const n = fine ? 12 : 4;
    for (let k = 0; k < n; k++) {
      const [a, b] = [x0 + (x1 - x0) * k / n, x0 + (x1 - x0) * (k + 1) / n], y = y0 + (y1 - y0) * (k + 1) / n;
      box(p, [Math.min(a, b), Math.max(a, b)], [Math.max(0, y - 2.2), y], [z0, z1], STONE, { top: shade(TRIM, k % 2 ? 0.92 : 1.04) });
      if (fine) box(p, [Math.min(a, b), Math.max(a, b)], [y, y + 0.9], [z1 - 0.35, z1], TRIM);
    }
    if (!fine) p.quad([x0, y0 + 1, z1], [x1, y1 + 1, z1], [x1, y1, z1], [x0, y0, z1], TRIM);
  };
  for (let k = 0; k < m.rampe; k++) {
    const s = k ? 1 : -1;
    flight(s * 3.8, s * 11, 0, 6.5, 7, 10);
    flight(s * 12, s * 4.5, 6.5, base, face, 7);
    box(p, s > 0 ? [11, 15] : [-15, -11], [0, 6.5], [face, 10], LOW, { top: FLOOR });
  }
  for (let k = 0; k < 4; k++) box(p, [-3.8, 3.8], [0, 0.35 * (4 - k)], [face + k * 1.2, face + 1.2 + k * 1.2], shade(TRIM, 0.92));
  // le due ali curve, con le finestre ad arco alle estremità e le tre stelle traforate
  const zAt = x => face * ((Math.abs(x) - 4.5) / (X - 4.5)) ** 2, cuts = [4.5, 9.7, 14.9, X], top = 19.4;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const [a, b] = s < 0 ? [-cuts[i + 1], -cuts[i]] : [cuts[i], cuts[i + 1]], f = line([a, zAt(a)], [b, zAt(b)]);
    wall(p, f, { y0: base, y1: top, color: STONE, low: shade(STONE, 0.86) });
    p.quad([a, base, zAt(a)], [b, base, zAt(b)], [b, base, -4], [a, base, -4], FLOOR);
    p.quad([a, top, zAt(a)], [b, top, zAt(b)], [b, top, -4], [a, top, -4], TRIM);
    box(p, [a, b], [base, top], [-4, -3.9], STONE, { top: null });
    // trabeazione e balaustrata
    for (const [y0, y1, w] of [[18.2, 19, 0.5], [19.4, 20.6, 0.15]]) wall(p, f, { y0, y1, w, color: TRIM, low: shade(TRIM, 0.85) });
    if (fine) columns(p, f, { n: 1, y0: base, y1: 18.2, r: 0.35, w: 0.3, color: TRIM, half: true, sides: 6 });
    if (i === 2) {
      arched(p, f, f.span / 2, 1.9, 11.4, 15.2, { rise: 1.9, seg: fine ? 6 : 2, color: TRIM, w: 0.08 });
      arched(p, f, f.span / 2, 1.5, 11.7, 15.2, { rise: 1.5, seg: fine ? 6 : 2, color: DARK, w: 0.16 });
    } else for (let k = 0; k < (i ? 2 : 1); k++) {
      const u = f.span * (k + 0.5) / (i ? 2 : 1);
      if (fine) rose(p, f, u, 15.6, 1.15, { n: 8, stone: TRIM, dark: DARK, seg: 8 });
      else pane(p, f, u, 0.9, 14.7, 16.5, DARK);
    }
  }
  for (const x of [-X, X]) {
    const f = x < 0 ? line([x, -4], [x, zAt(x)]) : line([x, zAt(x)], [x, -4]);
    wall(p, f, { y0: base, y1: 20.6, color: STONE });
    if (fine) arched(p, f, f.span / 2, 1.4, 11.7, 15.2, { rise: 1.4, seg: 4, color: DARK, w: 0.16 });
  }
  // la terrazza dietro e la gradinata che la raggiunge passando sotto l'arco
  for (const s of [-1, 1]) box(p, s < 0 ? [-X, -4] : [4, X], [base, 17], [-Z, -4], STONE, { top: FLOOR });
  const n = fine ? 10 : 3;
  for (let k = 0; k < n; k++) box(p, [-4, 4], [base, base + 7 * (k + 1) / n], [-Z, -1.5 - k * (Z - 1.5) / n * 0.75], shade(TRIM, k % 2 ? 0.9 : 1));
  for (const s of [-1, 1]) box(p, s < 0 ? [-X, -4] : [4, X], [17, 18], [-Z, -Z + 0.4], TRIM);
  // l'arco trionfale, con le colonne e l'attico
  const hole = [[3, base], [3, 18.6], ...(fine ? [[2.6, 20.1], [1.5, 21.2]] : [[2.1, 20.7]]), [0, 21.6], ...(fine ? [[-1.5, 21.2], [-2.6, 20.1]] : [[-2.1, 20.7]]), [-3, 18.6], [-3, base]];
  slab(p, { outline: [[-5.2, base], [-5.2, 22.4], [5.2, 22.4], [5.2, base], ...hole], z: [-1.4, 1], color: STONE });
  box(p, [-5.7, 5.7], [22.4, 23], [-1.7, 1.4], TRIM);
  box(p, [-5.3, 5.3], [23, H], [-1.4, 1], STONE, { top: TRIM });
  const arch = line([-5.2, 1], [5.2, 1]);
  for (const u of fine ? [0.6, 1.6, 8.8, 9.8] : [1.1, 9.3]) columns(p, arch, { u0: u, u1: u + 1, n: 1, y0: base, y1: 21.6, r: fine ? 0.38 : 0.6, w: 0.45, color: TRIM, sides: fine ? 6 : 4 });
}, { turned: true });
