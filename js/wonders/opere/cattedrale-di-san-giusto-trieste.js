// cattedrale-di-san-giusto-trieste: la facciata di pietra a capanna larga e storta col grande rosone e, a sinistra, il campanile
// tozzo di conci con due finestroni per lato. Sta come nel mondo: la facciata guarda a ovest, il campanile è a nord. I pezzi
// comuni sono in parts.js.
import { apse, mass } from "../parts-chiese.js";
import { box, cross, disc, faces, light, line, moved, pane, roof, rose, shade, work } from "../parts.js";

const STONE = "#a8896a", TOWER = "#a08b72", PALE = "#d9d0bd", TRIM = "#e8e2d2", TILE = "#b46a4c", DARK = "#33271e", SIDE = "#bfa183";

export default work("cattedrale-di-san-giusto-trieste", {
  larghezza_m: 53.2, lunghezza_m: 48, facciata_m: 23.4, campanile_m: 10, altezza_m: 23.5, timpano_m: 19, rosone_m: 7.4,
}, (p, fine, m) => {
  const X = m.larghezza_m / 2, Z = m.lunghezza_m / 2, W = m.campanile_m, F = -19.4, H = m.timpano_m;
  // la navata maggiore: il muro della facciata fa da timpano, col colmo fuori mezzeria
  const front = (x, depth, peak) => {
    // il contorno [z, y] disegnato lungo x, fra x e x + depth
    p.within(([a, y, b]) => [b, y, a], () => mass(p, [[-2.5, 0], [19, 0], [19, 13], [6.2, peak], [-2.5, 15]], [x, x + depth], STONE, { fade: 12 }));
  };
  front(F, 1.2, H);
  box(p, [F + 1.2, 18], [0, 12], [-2.4, 14], SIDE, { top: null });
  const tile = (a, b, c, d) => p.quad(a, b, c, d, [shade(TILE, 0.82), shade(TILE, 0.82), TILE, TILE]);
  tile([F + 1.2, 11.6, -3], [18, 11.6, -3], [18, 17.4, 6.2], [F + 1.2, 17.4, 6.2]);
  tile([F + 1.2, 11.6, 14.8], [18, 11.6, 14.8], [18, 17.4, 6.2], [F + 1.2, 17.4, 6.2]);
  p.tri([18, 11.6, -2.4], [18, 11.6, 14.6], [18, 17.4, 6.2], SIDE);
  // le navate laterali, più basse, coi tetti a una falda
  const aisle = (x0, x1, z0, z1, high, low, north) => {
    box(p, [x0, x1], [0, low], [z0, z1], SIDE, { low: shade(SIDE, 0.75), top: null });
    const [out, inn] = north ? [z0 - 0.4, z1] : [z1 + 0.4, z0];
    tile([x0, low - 0.2, out], [x1, low - 0.2, out], [x1, high, inn], [x0, high, inn]);
    for (const x of [x0, x1]) p.tri([x, low - 0.2, out], [x, low - 0.2, inn], [x, high, inn], SIDE);
  };
  aisle(-16.6, 17, -12.9, -2.4, 10.6, 7.8, true);
  aisle(F + 0.4, 18, 14, 20.7, 10.4, 7.4, false);
  box(p, [-6.2, 18.9], [0, 6.4], [20.7, Z], STONE, { top: null });
  roof(p, [-6.5, 19.2], [20.5, Z], [6, 8.4], { color: TILE, wall: STONE });
  // le cappelle a nord, coi loro tetti
  for (const [x0, x1, z0, h] of [[-13.2, 2.6, -Z, 6.6], [4.4, 18.6, -18.5, 7.6]]) {
    box(p, [x0, x1], [0, h], [z0, -12.9], STONE, { low: shade(STONE, 0.72), top: null });
    roof(p, [x0 - 0.3, x1 + 0.3], [z0, -12.5], [h - 0.3, h + 2.4], { color: TILE, wall: STONE, hip: 2 });
  }
  // l'abside a est
  p.within(moved(18 + (X - 18) / 2, 0, 6.2, Math.PI / 2), () => apse(p, { w: 11, h: 11.5, d: X - 18, color: SIDE, trim: TRIM, tile: TILE, fine }));
  // la facciata: il grande rosone, il portale romano, i busti, l'occhio di destra e la cornice del timpano
  const f = line([F, -2.5], [F, 19]), R = m.rosone_m / 2, u = 8.8;
  disc(p, f, u, 11.6, R + 0.7, "#b98a68", 0.08, fine ? 24 : 12);
  if (fine) rose(p, f, u, 11.6, R, { n: 20, stone: TRIM, dark: DARK, seg: 24, w: 0.14 });
  else { disc(p, f, u, 11.6, R, TRIM, 0.14, 12); disc(p, f, u, 11.6, R * 0.78, "#5a4c40", 0.22, 12); }
  pane(p, f, u + 0.5, 2.1, 0, 5, PALE, 0.1);
  pane(p, f, u + 0.5, 1.25, 0, 4, DARK, 0.18);
  light(p, f, 2.2, 1.1, 0, 5, { color: "#8a5a42", frame: PALE, edge: 0.4, seg: fine ? 6 : 3 });
  pane(p, f, 18.2, 1.3, 0, 4, PALE, 0.1); pane(p, f, 18.2, 0.8, 0, 3.4, DARK, 0.18);
  disc(p, f, 18.2, 8, 0.9, DARK, 0.12, 8);
  if (fine) {
    for (const v of [6.6, 12, 15.8]) { pane(p, f, v, 0.35, 6, 6.9, "#5d655a", 0.3); disc(p, f, v, 7.25, 0.34, "#5d655a", 0.32, 6); }
    pane(p, f, u + 0.5, 1.2, 5.6, 6.5, TRIM, 0.14);
    pane(p, f, 1.8, 0.7, 9, 12.4, DARK, 0.12);
    for (const [v0, y0, v1, y1] of [[0, 15, 8.7, H], [8.7, H, 21.5, 13]]) p.quad(f(v0, y0 - 0.5, 0.25), f(v1, y1 - 0.5, 0.25), f(v1, y1, 0.25), f(v0, y0, 0.25), TRIM);
    cross(p, [F + 0.3, 6.2], H, H + 1.8, "#5d584f", 0, 0.12);
    // le finestre a lunetta delle navate
    for (const x of [-9, -2, 5, 12]) light(p, line([-16.6, -12.9], [17, -12.9]), x + 16.6, 1.5, 4.2, 4.2, { color: DARK, frame: PALE, edge: 0.25, seg: 4 });
    for (const x of [-12, -6, 0, 6, 12]) light(p, line([F + 0.4, 20.7], [18, 20.7]), x - F - 0.4, 0.6, 3, 4.4, { color: DARK, frame: PALE, edge: 0.25, seg: 4 });
  }
  // il campanile tozzo
  const x0 = -X, x1 = -X + W, z0 = -12.5, z1 = -2.4, TOP = m.altezza_m;
  box(p, [x0, x1], [0, TOP - 1.6], [z0, z1], TOWER, { low: shade(TOWER, 0.74), top: null });
  for (const [y, out] of [[7.2, 0], [15.6, 0]]) box(p, [x0, x1 + out], [y, y + 0.4], [z0, z1 + out], PALE);
  drumRoof(p, x0, x1, z0, z1, TOP - 1.6, TOP);
  const t = faces([x0, x1], [z0, z1]);
  for (const g of t) {
    for (const s of [-1, 1]) light(p, g, g.span / 2 + s * g.span * 0.2, g.span * 0.13, TOP - 6.4, TOP - 4.2, { color: DARK, frame: PALE, edge: 0.25, seg: fine ? 6 : 2 });
  }
  for (const g of [t.w, t.n]) for (const s of [-1, 1]) light(p, g, g.span / 2 + s * g.span * 0.23, 1.15, 0, 3.6, { color: DARK, frame: PALE, edge: 0.3, seg: fine ? 5 : 2 });
  // l'edicola di san Giusto e le lapidi romane
  pane(p, t.w, t.w.span / 2, t.w.span * 0.42, 8.3, 10.6, PALE, 0.14);
  light(p, t.w, t.w.span * 0.82, 0.7, 9.4, 12, { color: "#6d5a48", frame: TRIM, edge: 0.5, w: 0.25, seg: fine ? 5 : 2 });
}, { giro: 90 });

// il tetto basso a quattro falde del campanile
function drumRoof(p, x0, x1, z0, z1, y0, y1) {
  const mid = [(x0 + x1) / 2, y1, (z0 + z1) / 2], c = [[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]];
  c.forEach((a, k) => p.tri(a, c[(k + 1) % 4], mid, k % 2 ? "#9a5c44" : "#aa664a"));
}
