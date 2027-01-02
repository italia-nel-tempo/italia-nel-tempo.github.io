// basilica-di-santa-chiara: la facciata a capanna a fasce bianche e rosa col grande rosone, i tre archi rampanti sul fianco
// sinistro e il campanile quadrato a cuspide dietro. Le regole di WORKS (works.js). La facciata (nord-ovest) guarda +z.
import { TILE, WINDOW, band, box, cross, disc, drum, faces, line, moved, pane, plate, rose, shade, wall, work } from "../parts.js";
import { arched, belltower, mass, rake } from "../parts-chiese.js";

export default work("basilica-di-santa-chiara", {
  lunghezza_m: 60.7, larghezza_m: 30, facciata_m: 17.2, altezza_facciata_m: 23.5, campanile_m: 42, contrafforti: 3,
}, (p, fine, m) => {
  const WHITE = "#eadfca", PINK = "#d7a796", STONE = "#d9c6a2", TRIM = "#f3ead8", DARK = "#4a3728";
  const Z = m.lunghezza_m / 2, c = 0.9, W = m.facciata_m / 2, H = m.altezza_facciata_m, EAVE = 17.4;

  // un muro a filari alterni
  const striped = (f, y1, u0 = 0, u1 = f.span) => {
    const n = fine ? 16 : 6;
    for (let k = 0; k < n; k++) wall(p, f, { u0, u1, y0: k * y1 / n, y1: (k + 1) * y1 / n, color: k % 2 ? PINK : WHITE, low: shade(k % 2 ? PINK : WHITE, 0.93) });
  };

  // navata: fianchi, falde e timpani
  const back = -14, front = Z;
  striped(line([c + W, front], [c + W, back]), EAVE);
  striped(line([c - W, back], [c - W, front]), EAVE);
  const f = line([c - W, front], [c + W, front]), mid = W;
  striped(f, EAVE);
  p.tri(f(0, EAVE), f(2 * W, EAVE), f(mid, H), WHITE);
  p.tri([c - W, EAVE, back], [c + W, EAVE, back], [c, H - 0.6, back], STONE);
  for (const s of [-1, 1]) p.quad([c + s * W, EAVE, back], [c + s * W, EAVE, front - 0.2], [c, H - 0.2, front - 0.2], [c, H - 0.2, back],
    [shade(TILE, 0.85), shade(TILE, 0.85), TILE, TILE]);
  for (const s of [-1, 1]) {
    const a = [c + s * W, EAVE], b = [c, H];
    rake(p, s < 0 ? a : b, s < 0 ? b : a, 0.55, [front - 0.4, front], TRIM, false);
  }
  band(p, f, { y0: EAVE - 0.5, y1: EAVE, out: 0.3, color: TRIM });
  band(p, f, { y0: 8.6, y1: 9.1, out: 0.3, color: TRIM });
  // portale, rosone, occhio
  arched(p, f, mid, 2.3, 0, 5, { seg: fine ? 7 : 3, color: TRIM, w: 0.1 });
  arched(p, f, mid, 1.5, 0, 4.7, { seg: fine ? 7 : 3, color: DARK, w: 0.2 });
  if (fine) {
    rose(p, f, mid, 13.4, 3, { n: 14, stone: TRIM, seg: 18 });
    disc(p, f, mid, 19.4, 1.15, TRIM, 0.1, 12); disc(p, f, mid, 19.4, 0.8, WINDOW, 0.18, 12);
  } else {
    disc(p, f, mid, 13.4, 3, TRIM, 0.1, 8); disc(p, f, mid, 13.4, 2.3, "#6b5a4b", 0.18, 8);
    disc(p, f, mid, 19.4, 1, WINDOW, 0.14, 6);
  }
  cross(p, [c, front - 0.4], H - 0.1, H + 1.6, "#6e6a60", fine ? 0.5 : 0, 0.12);
  // monofore sui fianchi
  if (fine) for (const s of [-1, 1]) {
    const g = s > 0 ? line([c + W, front], [c + W, back]) : line([c - W, back], [c - W, front]);
    for (let k = 0; k < 4; k++) arched(p, g, (k + 0.5) * g.span / 4, 0.6, 10.5, 14, { seg: 3, color: DARK });
  }

  // i tre archi rampanti sul fianco sinistro: arco di pietra dal muro al pilone
  const X0 = c - W, X1 = -m.larghezza_m / 2;
  for (const z of [15, 4, -7].slice(0, m.contrafforti)) {
    const span = X0 - X1, n = fine ? 7 : 3;
    p.within(moved(0, 0, z), () => {
      const under = t => [X1 + 1.7 + (span - 1.7) * (1 - Math.cos(Math.PI / 2 * t)), 0.4 + 9.6 * Math.sin(Math.PI / 2 * t)];
      const pts = Array.from({ length: n + 1 }, (_, i) => under(i / n));
      mass(p, [[X1, 0], [X1 + 1.7, 0], ...pts, [X0, 13.4], [X1, 11]], [-1.2, 1.2], STONE);
      p.quad([X1 - 0.1, 11.05, -1.3], [X0, 13.45, -1.3], [X0, 13.45, 1.3], [X1 - 0.1, 11.05, 1.3], TILE);
    });
  }

  // transetto, abside poligonale e corpo basso a destra
  const transept = (x0, x1) => {
    box(p, [x0, x1], [0, 15], [-23, -13], STONE, { top: null });
    const a = [x0, 15], b = [x1, 15], top = 18.4, xm = (x0 + x1) / 2;
    for (const z of [-23, -13]) p.tri([...a, z], [...b, z], [xm, top, z], STONE);
    for (const s of [a, b]) p.quad([...s, -23], [...s, -13], [xm, top, -13], [xm, top, -23], TILE);
  };
  transept(c - 13.5, c - W);
  transept(c + W, c + 10);
  box(p, [c - W, c + W], [0, EAVE], [-23, back], STONE, { top: null });
  p.quad([c - W - 0.3, EAVE, -23], [c - W - 0.3, EAVE, back], [c, H - 1.2, back], [c, H - 1.2, -23], shade(TILE, 0.9));
  p.quad([c + W + 0.3, EAVE, -23], [c + W + 0.3, EAVE, back], [c, H - 1.2, back], [c, H - 1.2, -23], TILE);
  const n = 5, r = W - 0.6, deep = Z - 23, at = j => { const a = -Math.PI / 2 + j * Math.PI / n; return [c - r * Math.sin(a), -23 - deep * Math.cos(a) / Math.cos(Math.PI / 10)]; };
  for (let j = 0; j < n; j++) {
    const g = line(at(j), at(j + 1));
    striped(g, 16);
    p.tri([...[at(j)[0], 16, at(j)[1]]], [at(j + 1)[0], 16, at(j + 1)[1]], [c, 20.5, -23], TILE);
    if (fine) arched(p, g, g.span / 2, 0.55, 6, 12.5, { seg: 3, color: DARK });
  }
  p.tri([c - r, 16, -23], [c + r, 16, -23], [c, 20.5, -23], STONE);
  box(p, [c + W, 14.9], [0, 7], [-23, 19], STONE, { top: null });
  p.quad([c + W, 9.4, -23], [c + W, 9.4, 19], [15.2, 6.8, 19], [15.2, 6.8, -23], TILE);
  for (const z of [-23, 19]) p.tri([c + W, 7, z], [14.9, 7, z], [c + W, 9.3, z], STONE);
  if (fine) {
    const g = line([c + W, 19], [14.9, 19]);
    arched(p, g, g.span / 2, 0.9, 0, 2.8, { color: DARK });
    const h = line([14.9, 19], [14.9, -23]);
    for (let k = 0; k < 7; k++) pane(p, h, (k + 0.5) * h.span / 7, 0.6, 2.6, 4.8, DARK);
  }

  // il campanile, dietro a destra
  p.within(moved(10, 0, -25.5), () => belltower(p, { w: 8.6, h: m.campanile_m, color: "#e0d1b2", trim: TRIM, tile: "#bd9a6e", top: "cuspide", stages: 4, fine }));
}, { turned: true });
