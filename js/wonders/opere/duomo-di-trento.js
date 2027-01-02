// duomo-di-trento: la massa romanica di pietra chiara coi tetti di piombo, il campanile con la cipolla scura sull'angolo, il
// tiburio ottagonale sulla crociera, il grande rosone del transetto e le loggette a colonnine. Il fianco nord, quello della
// piazza, guarda +z: l'abside è a sinistra, la facciata col campanile a destra. I pezzi comuni sono in parts.js.
import { arcade, band, box, cross, disc, dome, drum, faces, light, line, pane, plate, prism, rose, shade, sides, wall, work } from "../parts.js";

const STONE = "#ded6c6", PINK = "#c9ac97", TRIM = "#eee9dd", DARK = "#4a3f36", LEAD = "#596472", ONION = "#34333a", BRASS = "#d8b25a";

export default work("duomo-di-trento", {
  lunghezza_m: 75.5, larghezza_m: 46, altezza_m: 46, tiburio_m: 40, navata_m: 29.5, rosoni: 2,
}, (p, fine, m) => {
  // u verso est lungo l'asse, v verso nord; nel modello x = cu − u, z = v
  const cu = 4.75, X = u => cu - u, span = (u0, u1) => [X(u1), X(u0)];
  const W = -33, E = 42.5, AISLE = 17, LOW = 20, EAVE = 25, RIDGE = m.navata_m;
  const front = (a, b) => line([X(a[0]), a[1]], [X(b[0]), b[1]]);      // da sinistra a destra per chi guarda da fuori
  const loggia = (f, y, h, step, u0 = 0, u1 = f.span) => {
    const n = Math.max(2, Math.round((u1 - u0) / (fine ? step : step * 2.6)));
    arcade(p, f, { u0, u1, n, y0: y, y1: y + h, w: 0.12, open: 0.66, sill: y + h * 0.08, spring: y + h * 0.62, rise: h * 0.28, seg: fine ? 3 : 1, color: TRIM, low: TRIM, dark: DARK });
  };
  // falda di piombo: dalla gronda a → b al colmo d → c
  const lead = (a, b, c, d) => p.quad(a, b, c, d, [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD, LEAD]);

  // la navata maggiore col suo tetto
  box(p, span(W, 29), [0, EAVE], [-6, 7], STONE, { low: shade(STONE, 0.8), top: null });
  for (const s of [-1, 1]) lead([X(W + 0.5), EAVE, 0.5 + s * 7], [X(29), EAVE, 0.5 + s * 7], [X(29), RIDGE - 0.3, 0.5], [X(W + 0.5), RIDGE - 0.3, 0.5]);
  p.tri([X(29), EAVE, -6], [X(29), EAVE, 7], [X(29), RIDGE - 0.3, 0.5], STONE);
  // le navate laterali, col tetto a una falda
  for (const [wallAt, inner, x1] of [[13, 7, 4], [-14.5, -6, 4]]) {
    box(p, span(W, x1), [0, AISLE], [Math.min(wallAt, inner), Math.max(wallAt, inner)], STONE, { low: shade(STONE, 0.78), top: null });
    lead([X(W), AISLE, wallAt + Math.sign(wallAt) * 0.5], [X(x1), AISLE, wallAt + Math.sign(wallAt) * 0.5], [X(x1), LOW, inner], [X(W), LOW, inner]);
  }
  const north = front([4, 13], [-23, 13]), clerestory = front([4, 7], [-23, 7]), south = front([W, -14.5], [4, -14.5]);
  for (const f of [north, south]) {
    loggia(f, 12.6, 4, 2.1);
    for (let k = 0; k < 3; k++) light(p, f, f.span * (k + 0.5) / 3, 1.3, 4.5, 8.4, { color: DARK, frame: PINK, edge: 0.7, seg: fine ? 5 : 2 });
  }
  for (let k = 0; k < 6; k++) light(p, clerestory, clerestory.span * (k + 0.5) / 6, 0.6, 20.8, 22.6, { color: DARK, seg: fine ? 3 : 1, ...(fine && { frame: TRIM }) });
  band(p, clerestory, { y0: EAVE - 0.7, y1: EAVE, out: 0.5, color: PINK });

  // il transetto, col grande rosone a nord
  box(p, span(4, 27), [0, EAVE], [-12, 22], STONE, { low: shade(STONE, 0.78), top: null });
  for (const s of [-1, 1]) lead([X(15.5 + s * 11.5), EAVE, -12], [X(15.5 + s * 11.5), EAVE, 22], [X(15.5), RIDGE - 0.3, 22], [X(15.5), RIDGE - 0.3, -12]);
  for (const v of [22, -12]) p.tri([X(27), EAVE, v], [X(4), EAVE, v], [X(15.5), RIDGE, v], STONE);
  const arm = front([27, 22], [4, 22]);
  if (fine) rose(p, arm, arm.span / 2, 11.5, 4.3, { n: 12, stone: TRIM, dark: DARK, seg: 20 });
  else { disc(p, arm, arm.span / 2, 11.5, 4.3, TRIM, 0.12, 10); disc(p, arm, arm.span / 2, 11.5, 3.3, DARK, 0.2, 10); }
  disc(p, arm, arm.span / 2, 11.5, 5, PINK, 0.06, fine ? 20 : 10);
  loggia(arm, 18.6, 4.2, 2, 1.5, arm.span - 1.5);
  for (const u of [0.8, arm.span - 0.8]) pane(p, arm, u, 0.8, 0, EAVE, PINK, 0.1);

  // il coro e l'abside tonda a est, con la sua loggetta
  box(p, span(27, 35), [0, LOW], [-8, 9], STONE, { low: shade(STONE, 0.78), top: null });
  for (const s of [-1, 1]) lead([X(27), LOW, 0.5 + s * 8.5], [X(35), LOW, 0.5 + s * 8.5], [X(35), 24.5, 0.5], [X(27), 24.5, 0.5]);
  p.tri([X(35), LOW, -8], [X(35), LOW, 9], [X(35), 24.5, 0.5], STONE);
  const n = fine ? 6 : 3, bend = Array.from({ length: n + 1 }, (_, k) => {
    const a = Math.PI * k / n;
    return [35 + (E - 35) * Math.sin(a), 0.5 - 8 * Math.cos(a)];
  });
  for (let k = 0; k < n; k++) {
    const f = front(bend[k], bend[k + 1]);
    wall(p, f, { y0: 0, y1: 16, color: STONE });
    loggia(f, 12.5, 3.5, 1.7);
    p.tri(f(0, 16, 0.4), f(f.span, 16, 0.4), [X(35), 22, 0.5], [shade(LEAD, 0.85), shade(LEAD, 0.85), LEAD]);
  }

  // la cappella del Crocifisso a sud, col suo tiburio piccolo
  box(p, span(3, 15), [0, 15], [-23, -12], STONE, { low: shade(STONE, 0.78) });
  drum(p, { x: X(9), z: -15.5, n: 8, r0: 4.6, y0: 15, y1: 20, color: PINK, top: null });
  drum(p, { x: X(9), z: -15.5, n: 8, r0: 5, r1: 0, y0: 20, y1: 24, color: LEAD });

  // il tiburio ottagonale sulla crociera, con la galleria di colonnine e il tetto a otto falde
  const tx = X(15.5), tz = 0.5, R = 7.6, apothem = R * Math.cos(Math.PI / 8);
  drum(p, { x: tx, z: tz, n: 8, r0: R, y0: EAVE - 1, y1: 34.5, color: shade(PINK, 1.1), top: null });
  for (const f of sides(8, R)) {
    const g = Object.assign((u, y, w = 0) => { const [a, b, c] = f(u, y, w); return [a + tx, b, c + tz]; }, { span: f.span });
    loggia(g, 30.4, 3.6, 1.35);
    band(p, g, { y0: 34, y1: 34.7, out: 0.5, color: TRIM });
    if (fine) disc(p, g, g.span / 2, 27.8, 1, DARK, 0.15, 8);
  }
  if (fine) for (const s of [-1, 1]) for (const t of [-1, 1]) {
    drum(p, { x: tx + s * apothem * 0.72, z: tz + t * apothem * 0.72, n: 8, r0: 1.6, y0: EAVE, y1: 30, color: TRIM, top: null });
    drum(p, { x: tx + s * apothem * 0.72, z: tz + t * apothem * 0.72, n: 8, r0: 1.8, r1: 0, y0: 30, y1: 31.6, color: LEAD });
  }
  drum(p, { x: tx, z: tz, n: 8, r0: R + 0.5, r1: 0, y0: 34.7, y1: m.tiburio_m - 2, color: LEAD });
  cross(p, [tx, tz], m.tiburio_m - 2.3, m.tiburio_m, BRASS, 0.7, 0.18);

  // la facciata a ovest: il grande rosone, il portale e la galleria a gradini sotto il timpano
  const west = front([W, 7], [W, -14.5]), mid = 6.5;
  box(p, span(W - 0.1, W + 1), [0, LOW], [-14.5, 13], STONE, { top: LEAD });
  p.tri([X(W - 0.1), EAVE, -6], [X(W - 0.1), EAVE, 7], [X(W - 0.1), RIDGE, 0.5], STONE);
  box(p, span(W - 0.1, W + 0.6), [LOW, EAVE], [-6, 7], STONE, { top: null });
  if (fine) rose(p, west, mid, 13.5, 4.6, { n: 16, stone: TRIM, dark: DARK, seg: 24, w: 0.2 });
  else { disc(p, west, mid, 13.5, 4.6, TRIM, 0.2, 10); disc(p, west, mid, 13.5, 3.6, DARK, 0.28, 10); }
  disc(p, west, mid, 13.5, 5.4, PINK, 0.12, fine ? 24 : 10);
  light(p, west, mid, 1.6, 0, 4.6, { color: DARK, frame: PINK, edge: 1.4, w: 0.2, seg: fine ? 6 : 3 });
  for (let k = -2; k <= 2; k++) pane(p, west, mid + k * 2.3, 0.55, 23 + (2 - Math.abs(k)) * 1.1, 25 + (2 - Math.abs(k)) * 1.1, DARK, 0.2);

  // il campanile sull'angolo nord della facciata: fusto, cella ottagonale e cipolla
  const bx = span(W, -23.5), bz = [2, 12], cx = (bx[0] + bx[1]) / 2, cz = (bz[0] + bz[1]) / 2;
  box(p, bx, [0, 30], bz, STONE, { low: shade(STONE, 0.75) });
  for (const y of [21, 29.4]) box(p, [bx[0] - 0.3, bx[1] + 0.3], [y, y + 0.6], [bz[0] - 0.3, bz[1] + 0.3], TRIM);
  for (const f of faces(bx, bz)) light(p, f, f.span / 2, 1.3, 23, 26.5, { color: DARK, seg: fine ? 5 : 2 });
  drum(p, { x: cx, z: cz, n: 8, r0: 4.4, y0: 30, y1: 35.5, color: TRIM, turn: Math.PI / 8 });
  for (const f of sides(8, 4.4)) {
    const g = Object.assign((u, y, w = 0) => { const q = Math.PI / 8, [a, b, c] = f(u, y, w); return [cx + a * Math.cos(q) + c * Math.sin(q), b, cz - a * Math.sin(q) + c * Math.cos(q)]; }, { span: f.span });
    light(p, g, g.span / 2, 0.7, 31, 33.4, { color: DARK, seg: fine ? 3 : 1 });
  }
  drum(p, { x: cx, z: cz, n: 8, r0: 5.2, r1: 3.4, y0: 35.5, y1: 37, color: ONION, turn: Math.PI / 8 });
  dome(p, { x: cx, z: cz, y: 37, n: 8, panel: ONION, low: shade(ONION, 0.8), profile: [[3.4, 0], [4.9, 1.6], [4.9, 2.8], [4, 4.1], [2, 5], [0.7, 6], [0.25, 7.6]] });
  cross(p, [cx, cz], 44.4, m.altezza_m, BRASS, 0.6, 0.15);
}, { turned: true });
