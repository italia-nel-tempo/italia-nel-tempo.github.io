// monteriggioni: la cinta ovale di pietra grigia in cima al colle, con le torri quadrate che sporgono tutt'attorno, e dentro il
// borgo coi tetti di cotto, la piazza, la chiesa e gli orti. La Porta Franca, verso Siena, guarda +z. Le regole di WORKS (works.js).
import { box, drum, line, moved, pane, plate, roof, shade, work } from "../parts.js";

export default work("monteriggioni", {
  est_ovest_m: 190.6, nord_sud_m: 173, altezza_m: 17, muro_m: 8.5, torri: 14,
}, (p, fine, m) => p.within(moved(0, 0, 0, -Math.PI / 2), () => p.within(moved(1.2, 0, -3.8), () => {
  const WALL = "#c3b8a2", CROWN = "#8a7f69", HOUSE = ["#cdb48c", "#bca582", "#d8c49c"], TILE = "#b0694a", DARK = "#3b3027", EARTH = "#a89a72", PAVE = "#cfc2a6", LEAF = "#66813f";
  const H = m.muro_m;
  // il giro delle mura: i vertici, coi centri delle torri (la prova le conta dal piano in cima)
  const ring = [[6, 88.6], [44, 86], [69.7, 66.7], [80, 48.6], [85.7, 28.5], [91, 3.3], [91.2, -22.6], [83.5, -31], [13.6, -69], [-18.3, -80.6], [-51, -77], [-67, -52],
    [-87, -18], [-95, 10], [-76.6, 39], [-52, 62], [-25, 80]];
  const towers = [[6, 88.6], [69.7, 66.7], [85.7, 28.5], [91, 3.3], [91.2, -22.6], [13.6, -69], [-18.3, -80.6], [-51, -77], [-67, -52], [-87, -18], [-94, 10], [-76.6, 39],
    [-52, 62], [-25, 80]].slice(0, m.torri);
  p.land(() => plate(p, ring, 0.3, EARTH));
  ring.forEach((a, k) => {
    const b = ring[(k + 1) % ring.length], one = line(a, b), [ox, , oz] = one(one.span / 2, 0, 1), [mx, , mz] = one(one.span / 2, 0);
    // il fronte guarda fuori dal borgo
    const f = Math.hypot(ox, oz) > Math.hypot(mx, mz) ? one : line(b, a);
    p.quad(f(0, 0, 1.4), f(f.span, 0, 1.4), f(f.span, H, 1), f(0, H, 1), [shade(WALL, 0.66), shade(WALL, 0.66), WALL, WALL]);
    p.quad(f(0, H, 1), f(f.span, H, 1), f(f.span, H, -1.4), f(0, H, -1.4), shade(WALL, 1.1));
    if (fine) p.quad(f(0, 0, -1.4), f(f.span, 0, -1.4), f(f.span, H, -1.4), f(0, H, -1.4), shade(WALL, 0.8));
  });
  towers.forEach(([x, z], k) => {
    const s = 3.2, top = m.altezza_m - 1.6;
    p.within(moved(x, 0, z, Math.atan2(x, z)), () => {
      const side = [line([-s, s], [s, s]), line([s, s], [s, -s]), line([s, -s], [-s, -s]), line([-s, -s], [-s, s])];
      box(p, [-s, s], [0, fine ? top - 0.8 : top], [-s, s], WALL, { low: shade(WALL, 0.68), top: null });
      if (fine) box(p, [-s, s], [top - 0.8, top], [-s, s], shade(WALL, 0.9), { top: null });
      p.quad([-s, top, s], [s, top, s], [s, top, -s], [-s, top, -s], CROWN);
      // quattro merli agli spigoli
      for (const [u, w] of (fine ? [[-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, -1], [1, 1]])) box(p, [u * s - (u + 1) * 0.9, u * s - (u - 1) * 0.9], [top, m.altezza_m], [w * s - (w + 1) * 0.9, w * s - (w - 1) * 0.9], WALL, fine ? {} : { top: null });
      if (fine) for (const f of side) pane(p, f, f.span / 2, 0.9, top - 5, top - 2.6, DARK, 0.1);
    });
    // la Porta Franca, verso Siena
    if (fine && k === 2) pane(p, line([x + 4, z + 2], [x + 4, z - 2]), 2, 1.8, 0, 6, DARK, 0.4);
  });

  // --- le case: [x, z, lungo, largo, giro], dai contorni sulla mappa ---
  const houses = [
    [-54.6, 15, 16.7, 79.3, -2.15], [12.4, -16.6, 44.4, 20.7, -0.48], [-33.9, -13, 45.2, 15.6, 2.65], [28.7, 39.4, 41.7, 15.6, 2.68], [-1.5, 24.6, 22.8, 16.4, -0.49],
    [-1.9, 2.5, 17.8, 16.6, -0.51], [34.5, 65.6, 19, 13.3, -2.02], [62.5, 38.2, 27, 8.4, 1.24], [-33.5, -37.3, 15.4, 14.6, -0.46], [36.7, -4.3, 20.2, 10.1, 1.11],
    [5, 46.7, 16.8, 11, -0.46], [-38.6, 38.7, 15.6, 6.5, 0.97], [-6.7, -36.8, 9.5, 8.2, -2.05], [45.8, 51.4, 8.8, 7.9, -0.41],
  ];
  houses.forEach(([x, z, w, d, turn], k) => p.within(moved(x, 0, z, turn), () => {
    const y = 6 + (k % 3), c = HOUSE[k % 3], X = w / 2, Z = d / 2;
    box(p, [-X, X], [0, y], [-Z, Z], c, { low: shade(c, 0.7), top: null });
    roof(p, [-X, X], [-Z, Z], [y, y + 2.6], { axis: w > d ? "x" : "z", color: shade(TILE, 0.92 + (k % 4) * 0.06), wall: c });
    if (fine) for (const f of [line([-X, Z], [X, Z]), line([X, -Z], [-X, -Z])]) for (let i = 0; i * 5 + 3 < f.span; i++) pane(p, f, 3 + i * 5, 0.8, 3, 5, DARK);
  }));
  // la piazza, gli ulivi degli orti
  p.land(() => {
    plate(p, [[38, 12], [14, 10], [-22, -34], [-6, -44], [30, -2]].map(([x, z]) => [x, z]), 0.5, PAVE);
    const trees = [[20, 66], [2, 72], [-18, 60], [-30, 44], [60, 14], [72, 6], [60, -8], [74, -16], [48, -22], [-70, -20], [-60, -38], [-46, -58], [-26, -62], [2, -54],
      [-78, 14], [60, 56], [22, 16], [-20, 16], [66, 22], [-14, -66]];
    trees.slice(0, fine ? trees.length : 0).forEach(([x, z], k) => drum(p, { x, z, n: 5, r0: 4.2, r1: 0, y0: 0.6, y1: 6 + (k % 3), color: shade(LEAF, 0.9 + (k % 4) * 0.08), low: shade(LEAF, 0.6) }));
  });
})), { turned: true });
