// rocca-roveresca-mondavio: il mastio poligonale di mattoni, massiccio, coi beccatelli lunghi sotto la stanza di guardia, il
// torrione semicircolare più basso, il camminamento fra i due e il fossato.
import { drum, line, pane, plate, shade, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

const BRICK = "#b9805f", PALE = "#c99670", TILE = "#a26a4c", DARK = "#35271e", GRASS = "#647f45", PAVE = "#a88a70";

export default work("rocca-roveresca-mondavio", {
  larghezza_m: 72.8, profondita_m: 46.1, altezza_m: 26, mastio_facce: 8, torrione_semicircolare: 1,
}, (p, fine, m) => {
  const H = m.altezza_m;
  // [est, nord] dal contorno sulla mappa → modello: girato di 39° perché il lato lungo guardi +z, e centrato
  const c = Math.cos(-39 * Math.PI / 180), s = Math.sin(-39 * Math.PI / 180);
  const P = ([e, n]) => [e * c + n * s - 0.93, e * s - n * c + 6.6];
  const outline = [[17.4, 0], [26.7, -5.1], [29.5, -14.7], [24.7, -22.6], [15.9, -25.4], [7.4, -22.9], [2.5, -15.4], [-6.8, -12.5], [-15.3, -4.4], [-29.5, 10.7],
    [-27.9, 15.7], [-14.9, 19.4], [-12, 22.5], [-7.7, 25], [-1.9, 25.4], [2.8, 24.5], [4.6, 21.5], [13.7, 23.9], [10.3, 10.2], [14.8, 11.6], [19.7, 5.8], [16.2, 1.8]].map(P);
  const ccw = q => (q.reduce((n, a, k) => n + a[0] * q[(k + 1) % q.length][1] - q[(k + 1) % q.length][0] * a[1], 0) > 0 ? [...q].reverse() : q);
  const grow = (q, k) => { const mid = [0, 1].map(i => q.reduce((d, v) => d + v[i], 0) / q.length); return q.map(v => v.map((w, i) => mid[i] + (w - mid[i]) * k)); };
  // le pareti fra due contorni di ugual numero di punti, ognuno alla sua quota
  const skin = (q0, y0, q1, y1, color, low = color) => q0.forEach((a, k) => {
    const j = (k + 1) % q0.length;
    p.quad([a[0], y0, a[1]], [q0[j][0], y0, q0[j][1]], [q1[j][0], y1, q1[j][1]], [q1[k][0], y1, q1[k][1]], [low, low, color, color]);
  });
  const flat = (q, y, color) => plate(p, q, y, color);

  // il fossato col suo muretto di controscarpa, allargati attorno al centro del rettangolo d'ingombro
  p.land(() => {
    const moat = outline.map(([x, z]) => [x * 1.12, z * 1.12]);
    flat(moat, 0, GRASS);
    skin(moat, 0, moat, 2, "#a67b5e", "#7d5a45");
  });

  // il corpo della rocca: scarpa, cordone e parapetto col camminamento
  const body = ccw(outline), waist = grow(body, 0.95);
  skin(body, 0, waist, 7.5, BRICK, shade(BRICK, 0.72));
  skin(waist, 7.5, waist, 9.5, PALE);
  flat(waist, 8.6, PAVE);

  // il mastio a otto facce: base a scarpa, fusto, beccatelli, stanza di guardia e tetto basso
  const keep = ccw([[17.4, 0], [26.7, -5.1], [29.5, -14.7], [24.7, -22.6], [15.9, -25.4], [7.4, -22.9], [2.5, -15.4], [7, -3]].map(P));
  const shaft = grow(keep, 0.86), neck = grow(keep, 0.84), crown = grow(keep, 0.98);
  skin(keep, 0, shaft, 10, BRICK, shade(BRICK, 0.7));
  skin(shaft, 10, neck, 15.5, BRICK);
  skin(neck, 15.5, crown, 20, shade(BRICK, 0.9));
  skin(crown, 20, crown, H - 2, PALE);
  const top = grow(crown, 0.3);
  skin(crown, H - 2, top, H, TILE, shade(TILE, 0.85));
  flat(top, H, TILE);
  neck.forEach((a, k) => {
    const j = (k + 1) % neck.length, span = Math.hypot(crown[j][0] - crown[k][0], crown[j][1] - crown[k][1]), n = Math.max(2, Math.round(span / (fine ? 2 : 6)));
    const f = line(crown[k], crown[j]), g = line(a, neck[j]);
    // i beccatelli: fessure scure che si allargano seguendo lo sporto
    for (let i = 0; i < n; i++) {
      const at = (u, v) => { const lo = g(u * g.span, 15.8), hi = f(u * f.span, 19.4); return [0, 1, 2].map(d => lo[d] + (hi[d] - lo[d]) * v) ; };
      const l = (i + 0.3) / n, r = (i + 0.7) / n, out = q => { const o = f(0, 0, 0.14), z = f(0, 0, 0); return [q[0] + o[0] - z[0], q[1], q[2] + o[2] - z[2]]; };
      p.quad(out(at(l, 0)), out(at(r, 0)), out(at(r, 1)), out(at(l, 1)), DARK);
    }
    const w = Math.max(1, Math.round(span / (fine ? 3.4 : 9)));
    for (let i = 0; i < w; i++) pane(p, f, (i + 0.5) * f.span / w, 0.7, H - 4.6, H - 2.8, DARK, 0.1);
  });

  // il torrione semicircolare, più basso, coi suoi merli coperti
  const round = ccw([[-14.9, 19.4], [-12, 22.5], [-7.7, 25], [-1.9, 25.4], [2.8, 24.5], [4.6, 21.5], [2, 14], [-10, 13]].map(P));
  const drumIn = grow(round, 0.88);
  skin(round, 0, drumIn, 9, BRICK, shade(BRICK, 0.7));
  skin(drumIn, 9, drumIn, 11.5, BRICK);
  skin(drumIn, 11.5, grow(round, 0.98), 13, shade(BRICK, 0.88));
  skin(grow(round, 0.98), 13, grow(round, 0.98), 15, PALE);
  skin(grow(round, 0.98), 15, grow(round, 0.4), 17, TILE);
  flat(grow(round, 0.4), 17, TILE);
  if (fine) drumIn.forEach((a, k) => {
    const f = line(a, drumIn[(k + 1) % drumIn.length]);
    if (f.span > 2.5) arched(p, f, f.span / 2, 0.6, 9.4, 10.6, { seg: 3, color: DARK, w: 0.15 });
  });

  // la garitta sul camminamento, col tetto di coppi, e le feritoie
  const [gx, gz] = P([-19, 10]);
  drum(p, { x: gx, z: gz, n: 8, r0: 3, y0: 7, y1: 13.5, color: BRICK, low: shade(BRICK, 0.8), top: null });
  drum(p, { x: gx, z: gz, n: 8, r0: 3.6, r1: 0, y0: 13.5, y1: 15.5, color: TILE, top: null });
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, f = line([gx + 2.85 * Math.sin(a) - Math.cos(a) * 0.7, gz + 2.85 * Math.cos(a) + Math.sin(a) * 0.7], [gx + 2.85 * Math.sin(a) + Math.cos(a) * 0.7, gz + 2.85 * Math.cos(a) - Math.sin(a) * 0.7]);
    pane(p, f, 0.7, 0.55, 10.5, 12.5, DARK, 0.05);
  }
}, { turned: true });
