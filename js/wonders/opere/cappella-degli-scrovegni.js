// cappella-degli-scrovegni: l'aula stretta di mattoni con la fascia bianca ad archetti, la trifora e il portale sul fronte,
// l'abside a poligono; il tetto aperto di fianco sulla volta blu a stelle. Le regole di WORKS (works.js).
import { box, cross, disc, drum, ghiera, jitter, light, line, pane, shade, wall, work } from "../parts.js";

export default work("cappella-degli-scrovegni", {
  lunghezza_m: 31.2, larghezza_m: 13.8, larghezza_navata_m: 10, altezza_m: 15, finestre: 6,
}, (p, fine, m) => p.within(([x, y, z]) => [x + 1.55, y, z], () => {
  const BRICK = "#c08a72", LOW = "#a86d55", WHITE = "#efe9dc", ROOF = "#9c5c47", DARK = "#3a312b", BLUE = "#2852b4", GOLD = "#f0c64a";
  const W = m.larghezza_navata_m / 2, L = m.lunghezza_m / 2, F = L, B = -7.5, E = 12.3, H = m.altezza_m - 0.15;
  const roofAt = x => H - (H - E) * Math.abs(x) / W, seg = fine ? 6 : 3;

  // --- muri: facciata con la capanna, fianchi, fondo
  const front = line([-W, F], [W, F]), back = line([W, B], [-W, B]), south = line([W, F], [W, B]), north = line([-W, B], [-W, F]);
  for (const f of [front, back, south, north]) wall(p, f, { y0: 0, y1: E, color: BRICK, low: LOW });
  p.tri(front(0, E), front(2 * W, E), front(W, H), BRICK);
  p.tri(back(0, E), back(2 * W, E), back(W, H), BRICK);

  // --- il tetto: la falda intera a nord, e a sud solo le due testate, col taglio sulla volta
  const o = 0.35, z0 = B - 0.2, z1 = F + 0.2;
  const slab = (side, a, b) => p.quad([side * (W + o), roofAt(W + o), a], [side * (W + o), roofAt(W + o), b], [0, H + 0.15, b], [0, H + 0.15, a], side > 0 ? shade(ROOF, 1.06) : ROOF);
  slab(-1, z0, z1);
  slab(1, z0, B + 2.4);
  slab(1, F - 5, z1);
  // la volta a botte, blu, con le stelle d'oro
  const r = W - 0.5, spring = 7.8, rise = 4.6, n = fine ? 12 : 6;
  const vault = (t, z) => [-r * Math.cos(Math.PI * t), spring + rise * Math.sin(Math.PI * t), z];
  for (let i = 0; i < n; i++) {
    p.quad(vault(i / n, B + 0.1), vault((i + 1) / n, B + 0.1), vault((i + 1) / n, F - 0.5), vault(i / n, F - 0.5), shade(BLUE, 0.85 + 0.25 * Math.sin(Math.PI * (i + 0.5) / n)));
  }
  if (fine) for (let i = 0; i < 9; i++) for (let k = 0; k < 11; k++) {
    const t = 0.16 + i * 0.085, z = B + 3 + k * 1.5 + (i % 2) * 0.75, [x, y] = vault(t, z);
    if (z > F - 5.2) continue;
    const s = 0.2 + 0.06 * jitter(i * 13 + k), lift = 0.12;
    p.quad([x - s, y + lift, z], [x, y + lift, z - s], [x + s, y + lift, z], [x, y + lift, z + s], GOLD);
  }
  // il muro di testa sotto il taglio
  for (const [z, s] of [[B + 2.4, 1], [F - 5, -1]]) for (let i = n / 2; i < n; i++) {
    const a = vault(i / n, z), b = vault((i + 1) / n, z);
    p.quad(a, b, [b[0], roofAt(b[0]) - 0.1, z], [a[0], roofAt(a[0]) - 0.1, z], shade(WHITE, 0.8));
  }

  // --- la fascia bianca ad archetti sotto le falde e lungo i fianchi
  for (const f of [front, back]) {
    for (const [a, b] of [[0, W], [2 * W, W]]) {
      p.quad(f(a, E - 1.5, 0.08), f(b, H - 1.5, 0.08), f(b, H, 0.08), f(a, E, 0.08), WHITE);
      if (fine) for (let i = 0; i < 7; i++) {
        const u = a + (b - a) * (i + 0.5) / 7, y = E - 1.5 + (H - E) * (i + 0.5) / 7;
        disc(p, f, u, y - 0.12, 0.28, WHITE, 0.14, 6, 1.3);
        disc(p, f, u, y - 0.25, 0.17, LOW, 0.18, 6, 1.3);
      }
    }
  }
  for (const f of [south, north]) {
    wall(p, f, { y0: E - 1.2, y1: E, w: 0.08, color: WHITE, low: WHITE });
    if (fine) for (let u = 0.4; u < f.span - 0.3; u += 0.75) pane(p, f, u, 0.17, E - 1.55, E - 1.1, WHITE, 0.1);
  }
  // i contrafforti piatti e le finestre ad arco: sei, tutte a sud
  for (let i = 0; i <= m.finestre; i++) {
    const u = 0.8 + i * (south.span - 1.6) / m.finestre;
    if (fine) pane(p, south, u, 0.28, 0, E - 1.2, shade(BRICK, 0.82), 0.1);
    if (i === m.finestre) break;
    const c = u + (south.span - 1.6) / m.finestre / 2;
    light(p, south, c, 0.62, 3.6, 8.2, { color: DARK, frame: WHITE, edge: 0.28, seg, w: 0.14 });
  }

  // --- la facciata: la trifora in cornice bianca, il portale con l'arco a strisce
  light(p, front, W, 1.9, 8.2, 10.4, { rise: 1.7, color: WHITE, seg, w: 0.16 });
  for (const [dx, top] of [[-1.02, 10.2], [0, 10.9], [1.02, 10.2]]) light(p, front, W + dx, 0.4, 8.5, top, { color: DARK, seg: 4, w: 0.26 });
  box(p, [-2.4, 2.4], [0, 5.9], [F - 0.1, F + 0.18], "#b57a60", { top: ROOF });
  const f = line([-W, F + 0.18], [W, F + 0.18]);
  pane(p, f, W, 1.4, 0, 3.6, WHITE, 0.06);
  pane(p, f, W, 0.85, 0, 3.2, DARK, 0.12);
  light(p, f, W, 1.05, 3.6, 3.6, { color: "#8a7443", seg, w: 0.08 });
  if (fine) for (let i = 0; i < 12; i++) {
    const at = (k, r) => f(W - r * Math.cos(Math.PI * k / 12), 3.6 + r * Math.sin(Math.PI * k / 12), 0.1);
    p.quad(at(i, 1.1), at(i + 1, 1.1), at(i + 1, 1.85), at(i, 1.85), i % 2 ? "#9a4e3a" : WHITE);
  } else ghiera(p, f, W, 1.1, 3.6, { edge: 0.75, color: WHITE, seg: 3 });
  cross(p, [0, F - 0.2], H - 0.2, H + 0.15, "#6e6555", 0, 0.14);

  // --- l'abside: il tratto quadrato e il poligono, col tetto a spicchi
  const ax = -0.3, ring = [[ax + 2.9, B], [ax + 2.9, -12.4], [ax + 1.6, -14.6], [ax, -L], [ax - 1.6, -14.6], [ax - 2.9, -12.4], [ax - 2.9, B]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const g = line(ring[i], ring[i + 1]);
    wall(p, g, { y0: 0, y1: 12.6, color: BRICK, low: LOW });
    wall(p, g, { y0: 11.9, y1: 12.6, w: 0.06, color: WHITE, low: WHITE });
    p.tri(g(-0.1, 12.6, 0.25), g(g.span + 0.1, 12.6, 0.25), [ax, 14.4, -11.4], ROOF);
    if (fine && i > 0 && i < 5) light(p, g, g.span / 2, 0.4, 5, 9.5, { color: DARK, frame: WHITE, edge: 0.2, seg: 4 });
  }
  // --- la sacrestia sul fianco nord
  box(p, [-W - 3.2, -W], [0, 6.5], [-12.1, -5.7], BRICK, { low: LOW, top: null });
  p.quad([-W - 3.45, 6.4, -12.4], [-W - 3.45, 6.4, -5.4], [-W, 8.4, -5.4], [-W, 8.4, -12.4], ROOF);
  for (const z of [-12.1, -5.7]) p.tri([-W - 3.2, 6.5, z], [-W, 6.5, z], [-W, 8.3, z], BRICK);
}), { turned: true });
