// castello-di-san-giusto: la fortezza di pietra coi bastioni irregolari (il tondo a nord, il puntone a est, quello a sud), le mura
// a scarpa col cordone e i merli grossi, il cortile in mezzo e sul lato ovest la casa dal tetto di coppi accanto al mastio. Sta
// come nel mondo, col contorno della mappa. I pezzi comuni sono in parts.js.
import { band, box, faces, line, merlons, pane, plate, shade, slab, wall, windows, wing, work } from "../parts.js";

const STONE = "#b7a284", PALE = "#cdbd9f", FLOOR = "#b9ae98", TILE = "#b9644a", DARK = "#342b22", IVY = "#61823f", WALK = "#a4987f";

// il contorno esterno (pieno e semplice) e quello del cortile: [x est, z sud] attorno al centro, in senso antiorario visto dall'alto
const OUTER = [[6.7, -55.8], [2.4, -38.7], [-1.2, -40.1], [-0.5, -42.2], [-42.5, -60.2], [-44.7, -71.1], [-48.2, -78.6], [-55.5, -86.7], [-63.7, -89.6],
  [-71.6, -89.9], [-80.8, -84.5], [-84.5, -74.9], [-82.2, -61.3], [-74.8, -52.3], [-73.6, -43.7], [-64.6, -44], [-61.4, -0.4], [-37.3, 44.1], [-70.7, 62.7],
  [-70.9, 81.9], [-52.8, 76.8], [-16.7, 90.2], [-5.7, 59.7], [-18.3, 51.3], [19.1, -3.7], [33.7, 10.1], [84.5, -44.6], [21.8, -55.1], [19.9, -53.8]];
const PLAIN = [[6.7, -55.8], [2.4, -38.7], [-42.5, -60.2], [-55.5, -86.7], [-71.6, -89.9], [-84.5, -74.9], [-82.2, -61.3], [-73.6, -43.7], [-64.6, -44],
  [-61.4, -0.4], [-37.3, 44.1], [-70.7, 62.7], [-70.9, 81.9], [-52.8, 76.8], [-16.7, 90.2], [-5.7, 59.7], [-18.3, 51.3], [19.1, -3.7], [33.7, 10.1],
  [84.5, -44.6], [19.9, -53.8]];
const COURT = [[-55.7, -0.8], [-43, 22.7], [-29.7, 12.3], [-19.9, 24.2], [-26.2, 33], [-15.7, 24.2], [-11.3, 30], [27.3, -23.7], [15.4, -31.7], [1.7, -35.6],
  [1.1, -33.6], [-38.9, -50.1], [-52.3, -60.7], [-49.3, -1.8]];

// il contorno spostato in dentro di d metri, cogli angoli vivi (al più tre volte d)
function inset(pts, d) {
  const n = pts.length;
  const out = k => { const [a, b] = [pts[(k + n) % n], pts[(k + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return pts.map(([x, z], k) => {
    const a = out(k - 1), b = out(k), c = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    return [x - (a[0] + b[0]) / c * d, z - (a[1] + b[1]) / c * d];
  });
}

export default work("castello-di-san-giusto", {
  larghezza_m: 169, lunghezza_m: 180.3, mura_m: 15, altezza_m: 22, bastioni: 3,
}, (p, fine, m) => {
  const outer = fine ? OUTER : PLAIN, top = inset(outer, 2.4), H = m.mura_m, CORDON = 10.4, WALL = H - 1.8, WALKY = H - 2.6, YARD = 6;
  outer.forEach((a, k) => {
    const j = (k + 1) % outer.length, b = outer[j], [c, d] = [top[j], top[k]], tone = shade(STONE, 0.93 + (k % 3) * 0.07);
    p.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [c[0], CORDON, c[1]], [d[0], CORDON, d[1]], [shade(tone, 0.72), shade(tone, 0.72), tone, tone]);
    if (Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.5) return;
    const f = line(d, c);
    band(p, f, { y0: CORDON, y1: CORDON + 0.8, out: 0.7, color: PALE });
    wall(p, f, { y0: CORDON + 0.8, y1: WALL, color: tone, low: tone });
    const n = Math.floor(f.span / 7);
    if (n) merlons(p, f, { n, y: WALL, h: H - WALL, share: 0.7, deep: 1.6, color: PALE, plain: !fine });
  });
  // il camminamento, il cortile in basso e le sue pareti
  p.within(([a, b, c]) => [a, c, b], () => slab(p, { outline: top, holes: [COURT], z: [WALKY - 0.01, WALKY], color: WALK, reveal: WALK, cut: () => false }));
  plate(p, COURT, YARD, FLOOR);
  COURT.forEach((a, k) => {
    const b = COURT[(k + 1) % COURT.length];
    wall(p, line(b, a), { y0: YARD, y1: WALKY, color: PALE, low: shade(PALE, 0.7) });
  });
  // la casa sul lato ovest, col tetto di coppi
  const house = wing(p, [[-56, -45], [-55, -2], [-43, 21]], 5.4, { y0: WALKY, y1: 17.4, rise: 2.4, over: 0.8, color: "#c3b093", tile: TILE });
  for (const f of [...house.right, ...house.left]) windows(p, f, { n: fine ? Math.max(2, Math.round(f.span / 5)) : 2, half: 0.75, rows: [[14.8, 16.4]], color: DARK });
  // il mastio quadrato a nord della casa
  box(p, [-66, -54], [WALKY, m.altezza_m - 1.6], [-57, -45], STONE, { low: shade(STONE, 0.8), top: WALK });
  for (const f of faces([-66, -54], [-57, -45])) {
    merlons(p, f, { n: 3, y: m.altezza_m - 1.6, h: 1.6, share: 0.6, deep: 1.2, color: PALE, plain: !fine });
    windows(p, f, { n: 2, half: 0.6, rows: [[17, 19]], color: DARK });
  }
  // il portone sul fianco ovest, le feritoie e l'edera
  const west = (z, y, w = 0.2) => {                       // punto sulla scarpa ovest alla quota y, fra z = −44 e z = −0,4
    const t = (z + 44) / 43.6, x = -64.6 + 3.2 * t;
    return [x + 2.4 * y / CORDON - w, y, z];
  };
  const patch = (z0, z1, y0, y1, color, w) => p.quad(west(z0, y0, w), west(z1, y0, w), west(z1, y1, w), west(z0, y1, w), color);
  patch(-27, -22, 0, 4.6, PALE, 0.2);
  patch(-26, -23, 0, 3.8, DARK, 0.3);
  for (const [z0, z1, y0, y1, k] of [[-42, -31, 0, 7, 1], [-38, -29, 5, 9.6, 1.15], [-18, -3, 0, 5.5, 0.92], [-14, -6, 4.5, 9, 1.08]]) {
    patch(z0, z1, y0, y1, shade(IVY, k), 0.15);
  }
}, { giro: 90 });
