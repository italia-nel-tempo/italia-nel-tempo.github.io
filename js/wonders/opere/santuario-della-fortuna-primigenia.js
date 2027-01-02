// Santuario della Fortuna Primigenia come si vede oggi: sei terrazze a gradini con le due rampe che salgono verso il centro,
// e in cima il palazzo a mezzaluna con le scalinate curve.
import { arc, line, pane, plate, prism, shade, slab, wall, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const ROCK = "#ab9f89", WALL = "#c4b597", PAVE = "#b9ad90", PLASTER = "#b9a27f", TRIM = "#e4d8bd", TILE = "#a8694f", DARK = "#43362a";

export default work("santuario-della-fortuna-primigenia", {
  larghezza_m: 194, profondita_m: 126, altezza_m: 55, terrazze: 6, larghezza_palazzo_m: 90,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, Z = m.profondita_m / 2, H = m.altezza_m, PW = m.larghezza_palazzo_m / 2;
  // le terrazze: [mezza larghezza, filo del muro, quota]
  const T = [[W, Z, 6], [W - 4, 49, 12], [80, 36, 19], [64, 16, 27], [58, 1, 33], [52, -11, 38]];
  T.forEach(([w, z, y], k) => {
    const y0 = k ? T[k - 1][2] : 0, color = k < 3 ? ROCK : WALL;
    prism(p, [[-w, z], [w, z], [w, -Z], [-w, -Z]], y0, y, { color, low: shade(color, 0.72), top: shade(PAVE, 0.9 + k * 0.03) });
    const f = line([-w, z], [w, z]);
    p.quad(f(0, y - 0.7, 0.3), f(2 * w, y - 0.7, 0.3), f(2 * w, y, 0.3), f(0, y, 0.3), TRIM);
  });
  // i muri: pochi archi in basso, le due esedre sulla quarta terrazza e la fila di nicchie sulla quinta
  const row = (k, n, half, tall, skip = () => false) => {
    const [w, z] = T[k], y0 = T[k - 1]?.[2] ?? 0, f = line([-w, z], [w, z]), many = fine ? n : Math.ceil(n / 2);
    for (let i = 0; i < many; i++) {
      const u = (i + 0.5) * 2 * w / many;
      if (!skip(u - w)) arched(p, f, u, half, y0 + 0.4, y0 + tall, { seg: fine ? 4 : 1, color: DARK, w: 0.15 });
    }
  };
  row(0, 10, 2.2, 2.4);
  row(1, 12, 1.6, 2.4, x => Math.abs(x) < 8);
  row(3, 16, 1.7, 4.4);
  row(4, 18, 1.5, 2.8);
  for (const x of [-30, 30]) {
    const f = line([x - 11, 16.2], [x + 11, 16.2]);
    arched(p, f, 11, 9, 19.2, 20, { rise: 6.4, seg: fine ? 8 : 3, color: "#6d5d48", w: 0.25 });
    if (fine) for (let i = 0; i < 6; i++) pane(p, f, 3.5 + i * 3, 0.45, 19.2, 23.6, TRIM, 0.4);
  }
  // le due rampe: dai lati salgono verso il centro, col muro a valle e il piano inclinato
  for (const s of [-1, 1]) {
    const far = s * 84, mid = s * 5, z0 = 36, z1 = 47, y0 = 12, y1 = 22;
    p.quad([far, y0 + 0.2, z1], [mid, y1, z1], [mid, y1, z0], [far, y0 + 0.2, z0], shade(PAVE, 1.06));
    p.quad([far, y0, z1], [mid, y0, z1], [mid, y1 + 1.4, z1], [far, y0 + 1.6, z1], [shade(WALL, 0.74), shade(WALL, 0.74), WALL, WALL]);
    p.quad([far, y0 + 1.6, z1], [mid, y1 + 1.4, z1], [mid, y1 + 1.4, z1 - 1.2], [far, y0 + 1.6, z1 - 1.2], TRIM);
    p.quad([mid, y0, z1], [mid, y0, z0], [mid, y1, z0], [mid, y1, z1], shade(WALL, 0.82));
  }
  // al centro fra le rampe, il doppio arco
  const core = line([-5, 40], [5, 40]);
  wall(p, core, { y0: 12, y1: 23, color: WALL });
  plate(p, [[-5, 40], [5, 40], [5, 36], [-5, 36]], 23, PAVE);
  for (const y of [12.4, 17.4]) arched(p, core, 5, 2.2, y, y + 1.8, { seg: fine ? 5 : 1, color: DARK, w: 0.15 });

  // il palazzo a mezzaluna: la pianta coi due corpi laterali e l'esedra al centro
  const R = 18, C = -21, seg = fine ? 14 : 5, base = 38, eave = 49;
  const curve = Array.from({ length: seg + 1 }, (_, i) => { const a = Math.PI * (i / seg - 0.5); return [R * Math.sin(a), C - R * Math.cos(a)]; });
  const front = [[-PW, -14], [-R, -14], ...curve, [R, -14], [PW, -14]];
  const back = -Z, faces = [];
  for (let i = 0; i + 1 < front.length; i++) faces.push(line(front[i], front[i + 1]));
  faces.push(line([PW, -14], [PW, back]), line([PW, back], [-PW, back]), line([-PW, back], [-PW, -14]));
  faces.forEach((f, i) => {
    wall(p, f, { y0: base, y1: eave, color: PLASTER, low: shade(PLASTER, 0.82) });
    p.quad(f(0, eave - 0.6, 0.35), f(f.span, eave - 0.6, 0.35), f(f.span, eave, 0.35), f(0, eave, 0.35), TRIM);
    const n = fine ? Math.floor(f.span / (f.span > 10 ? 5.5 : 2.4)) : f.span > 10 && i < front.length - 1 ? 3 : 0;
    for (let k = 0; k < n; k++) for (const y of [40.6, 45]) {
      if (!fine && y < 44) continue;
      const u = (k + 0.5) * f.span / n;
      if (fine) pane(p, f, u, 0.95, y - 0.35, y + 2.75, TRIM, 0.08);
      pane(p, f, u, 0.6, y, y + 2.4, DARK, 0.16);
    }
  });
  // il tetto: falde che salgono dalla gronda verso il retro
  const ridge = -52, top = eave + 2.6;
  for (let i = 0; i + 1 < front.length; i++) {
    const [a, b] = [front[i], front[i + 1]];
    p.quad([a[0], eave, a[1]], [b[0], eave, b[1]], [b[0], top, ridge], [a[0], top, ridge], [shade(TILE, 0.86), shade(TILE, 0.86), TILE, TILE]);
  }
  p.quad([-PW, top, ridge], [PW, top, ridge], [PW, eave, back], [-PW, eave, back], shade(TILE, 0.9));
  for (const s of [-PW, PW]) {
    p.tri([s, eave, -14], [s, top, ridge], [s, eave, ridge], PLASTER);
    p.tri([s, eave, ridge], [s, top, ridge], [s, eave, back], PLASTER);
  }
  // il corpo centrale col fastigio e la campana
  const cz = C - R + 1.2, mid = line([-8, cz], [8, cz]);
  prism(p, [[-8, cz], [8, cz], [8, cz - 7], [-8, cz - 7]], base, 52, { color: shade(PLASTER, 1.06), top: TILE });
  slab(p, { outline: [[-8, 52], [8, 52], [3.5, 53], ...arc(-2.5, 2.5, 53, 1.4, fine ? 5 : 2).reverse(), [-3.5, 53]], z: [cz - 1.2, cz], color: TRIM });
  for (const s of [-0.35, 0.35]) p.quad([s, 53.5, cz - 0.5], [s + 0.25, 53.5, cz - 0.5], [s + 0.25, H, cz - 0.5], [s, H, cz - 0.5], TRIM);
  for (const [u, y] of [[4, 47], [8, 47], [12, 47], [5, 42.4], [11, 42.4]]) {
    if (fine) pane(p, mid, u, 1.2, y - 0.4, y + 3.2, TRIM, 0.08);
    pane(p, mid, u, 0.75, y, y + 2.7, DARK, 0.16);
  }
  arched(p, mid, 8, 1.4, base, 40.8, { color: DARK, w: 0.2, seg: fine ? 4 : 1 });
  // le scalinate a semicerchio davanti al palazzo, come la cavea di un teatro
  const steps = fine ? 7 : 2;
  for (let k = 0; k < steps; k++) {
    const r0 = R - 0.3 - k * 9 / steps, r1 = r0 - 9 / steps, y = base + 2.6 * (1 - k / steps);
    for (let i = 0; i < seg; i++) {
      const [a, b] = [i, i + 1].map(j => Math.PI * (j / seg - 0.5)), at = (r, t, h) => [r * Math.sin(t), h, C - r * Math.cos(t)];
      p.quad(at(r0, a, y), at(r0, b, y), at(r1, b, y), at(r1, a, y), TRIM);
      p.quad(at(r1, a, y - 2.6 / steps), at(r1, b, y - 2.6 / steps), at(r1, b, y), at(r1, a, y), shade(ROCK, 0.8));
    }
  }
}, { turned: true });
