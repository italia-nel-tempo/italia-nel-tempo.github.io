// duomo-di-cefalu: le due torri quadrate con cuspidi diverse ai lati del portico a tre archi, la navata, l'alto transetto e le absidi con gli archi intrecciati. Facciata verso +z.
import { box, drum, faces, line, merlons, roof, shade, slab, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const STONE = "#caa873", LIGHT = "#d9bd8b", WHITE = "#e3ddcf", DARK = "#463527", ROOF = "#b27859", CUSP = "#d1a877";

export default work("duomo-di-cefalu", { larghezza_m: 44, profondita_m: 80, altezza_m: 45, torri: 2, archi_portico: 3 }, (p, fine, m) => {
  const Z = m.profondita_m / 2, X = m.larghezza_m / 2, H = m.altezza_m;
  const mid = -0.5, naveHalf = 16.5;
  const windows = (f, n, y0, y1, half) => {
    for (let k = 0; k < n; k++) arched(p, f, (k + 0.5) * f.span / n, half, y0, y1, { keen: true, rise: half * 1.3, seg: fine ? 4 : 2, color: DARK, w: 0.12 });
  };
  // archi intrecciati: ogni arco scavalca il vicino
  const woven = (f, y0, y1, step) => {
    if (!fine) return;
    const n = Math.max(2, Math.round(f.span / step)), d = f.span / n;
    for (let k = 0; k + 1 < n; k++) {
      const u = (k + 1) * d;
      for (const [a, b] of [[u - d, u], [u, u + d]]) p.quad(f(a, y0, 0.1), f(a + 0.35, y0, 0.1), f(b + 0.17, y1, 0.1), f(b - 0.17, y1, 0.1), shade(STONE, 0.66));
    }
  };
  // navate laterali e navata centrale
  const side = [mid - naveHalf, mid + naveHalf], front = Z - 12;
  box(p, side, [0, 12], [-Z + 22, front], STONE, { low: shade(STONE, 0.74), top: ROOF });
  box(p, [mid - 8.5, mid + 8.5], [12, 20], [-Z + 22, front], STONE, { top: null });
  roof(p, [mid - 9, mid + 9], [-Z + 22, front], [20, 25], { axis: "z", color: ROOF, wall: STONE });
  for (const f of [line([side[1], front], [side[1], -Z + 22]), line([side[0], -Z + 22], [side[0], front])]) {
    windows(f, fine ? 7 : 3, 5, 8, fine ? 0.9 : 1.4);
    if (fine) merlons(p, f, { n: 22, y: 12, h: 1.4, color: LIGHT, plain: true });
  }
  if (fine) for (const f of [line([mid + 8.5, front], [mid + 8.5, -Z + 22]), line([mid - 8.5, -Z + 22], [mid - 8.5, front])]) windows(f, 7, 15, 17.5, 0.7);
  // il transetto, più alto, chiaro, con le logge di archetti in cima
  const tz = [-Z + 10, -Z + 22];
  box(p, [-X, X], [0, 31], tz, STONE, { low: shade(STONE, 0.74), top: ROOF });
  roof(p, [-X, X], tz, [31, 35], { axis: "x", color: ROOF, wall: WHITE });
  for (const f of faces([-X, X], tz)) {
    const n = f.span > 20 ? 7 : 2;
    if (fine) { arched(p, f, f.span / 2, f.span / 2 - 0.8, 24, 30, { rise: 0.1, seg: 1, color: WHITE, w: 0.06 }); windows(f, n * 3, 25, 28, 0.55); }
    windows(f, fine ? n : 2, 13, 19, 1.1);
  }
  // presbiterio e le tre absidi
  box(p, [mid - 9, mid + 9], [0, 27], [-Z + 5, -Z + 10], STONE, { low: shade(STONE, 0.74), top: ROOF });
  for (const [x, r, h] of [[mid, 5.5, 27], [mid - 12, 4, 17], [mid + 12, 4, 17]]) {
    const z = r > 5 ? -Z + r : -Z + 10, n = fine ? 12 : 8;
    drum(p, { x, z, n, r0: r, y0: 0, y1: h, color: STONE, top: null });
    drum(p, { x, z, n, r0: r, r1: 0, y0: h, y1: h + 3, color: ROOF });
    if (!fine) continue;
    for (let k = 3; k <= 9; k++) {
      const at = j => { const a = (j - 0.5) / n * Math.PI * 2; return [x + r * Math.sin(a), z + r * Math.cos(a)]; };
      const f = line(at(k), at(k + 1));
      woven(f, h - 5, h - 1.5, 1.4);
      arched(p, f, f.span / 2, 0.45, h * 0.35, h * 0.55, { keen: true, rise: 0.7, seg: 2, color: DARK });
    }
  }
  // la facciata: parete alta con le due file di archetti e il portico a tre archi davanti
  box(p, [mid - 11, mid + 11], [0, 21], [front, front + 4], STONE, { low: shade(STONE, 0.74), top: ROOF });
  const face = line([mid - 10, front + 4], [mid + 10, front + 4]);
  woven(face, 13, 16, 1.8);
  if (fine) { windows(face, 11, 18, 19.4, 0.5); arched(p, face, 10, 2.2, 13, 16.5, { keen: true, rise: 2.4, color: LIGHT, w: 0.16 }); arched(p, face, 10, 1.4, 13, 16.2, { keen: true, rise: 1.6, color: DARK, w: 0.2 }); }
  p.tri([mid - 5, 21, front + 3.9], [mid + 5, 21, front + 3.9], [mid, 24, front + 3.9], LIGHT);
  const pz = Z - 1, holes = [];
  for (let k = m.archi_portico - 1; k >= 0; k--) {
    const c = mid + (k - 1) * 6.6, y = k === 1 ? 6.4 : 5.4;
    holes.push([c + 2.7, 0], [c + 2.7, y], ...(fine ? [[c + 1.6, y + 2.3]] : []), [c, y + 3.2], ...(fine ? [[c - 1.6, y + 2.3]] : []), [c - 2.7, y], [c - 2.7, 0]);
  }
  slab(p, { outline: [[mid - 10.4, 0], [mid - 10.4, 11.4], [mid + 10.4, 11.4], [mid + 10.4, 0], ...holes], z: [pz - 1, pz], color: LIGHT });
  box(p, [mid - 10.4, mid + 10.4], [10.6, 11.4], [front + 4, pz - 1], ROOF);
  box(p, [mid - 10, mid + 10], [0, 10], [front + 4, front + 4.15], "#8a6f4c");
  if (fine) arched(p, line([mid - 10, front + 4.2], [mid + 10, front + 4.2]), 10, 1.7, 0, 5, { keen: true, rise: 2, color: DARK });
  // il sagrato
  box(p, [mid - 10.4, mid + 10.4], [0, 0.6], [pz, Z], "#bfb29a");
  // le due torri con le bifore e le cuspidi, diverse fra loro
  for (let k = 0; k < m.torri; k++) {
    const s = k ? 1 : -1, x = mid + s * 15.4, z = Z - 6, r = 5, xs = [x - r, x + r], zs = [z - r, z + r];
    box(p, xs, [0, 31], zs, STONE, { low: shade(STONE, 0.74), top: LIGHT });
    for (const f of faces(xs, zs)) {
      for (const y of fine ? [13, 20, 26] : [26]) for (const du of fine ? [-1.1, 1.1] : [0]) arched(p, f, r + du, 0.8, y, y + 2.4, { rise: 0.8, seg: 2, color: DARK, w: 0.12 });
      if (fine) merlons(p, f, { n: 6, y: 31, h: 1.2, color: LIGHT, plain: true });
    }
    // sopra: a sinistra un ripiano ottagonale, a destra uno quadrato
    const n = k ? 4 : 8, half = k ? 3.4 : 3.6, top = k ? 38 : 36.5;
    drum(p, { x, z, n, r0: k ? half * Math.SQRT2 : half, y0: 31, y1: top, color: LIGHT, top: STONE });
    if (fine) for (const f of faces([x - half * 0.9, x + half * 0.9], [z - half * 0.9, z + half * 0.9])) arched(p, f, f.span / 2, 0.9, 32.5, 34.6, { keen: true, rise: 1, seg: 3, color: DARK, w: k ? 0.5 : 0.4 });
    drum(p, { x, z, n: fine ? 8 : 4, r0: k ? 3.7 : 4, y0: top, y1: top + 1, color: STONE });
    drum(p, { x, z, n: k ? 4 : 8, r0: k ? 3.6 : 3, r1: 0, y0: top + 1, y1: k ? H : H - 1.5, color: CUSP });
  }
}, { turned: true });
