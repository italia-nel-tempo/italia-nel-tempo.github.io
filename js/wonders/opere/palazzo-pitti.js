// palazzo-pitti: la lunghissima fronte di pietraforte bruna a grandi bugne e finestroni ad arco tutti uguali, il corpo centrale
// più alto di un piano, le balaustre a ogni piano e le due ali basse che avanzano ad abbracciare la piazza. La fronte sulla
// piazza guarda +z, dietro si apre il cortile; il giardino di Boboli non c'è. I pezzi comuni sono in parts.js.
import { arcade, box, disc, faces, light, line, pane, plate, shade, wall, work } from "../parts.js";

export default work("palazzo-pitti", {
  larghezza_m: 205, profondita_m: 139, altezza_m: 36, finestre_alte: 13, finestre: 23,
}, (p, fine, m) => {
  const STONE = "#9d7c50", RING = "#b59562", TRIM = "#c7b08a", INFILL = "#bc9d68", GLASS = "#372c22", ROOF = "#9a6448", DARK = "#3f3121";
  const X = m.larghezza_m / 2, D = m.profondita_m / 2, Zf = D - 48.8, Zb = Zf - 25, H = m.altezza_m;
  const bay = 7.43, C = m.finestre_alte * bay / 2, S = m.finestre * bay / 2, LOW = 24.6;
  const body = (x, z, y1) => box(p, x, [0, y1], z, STONE, { low: shade(STONE, 0.72), top: shade(ROOF, 0.9) });
  // balaustra o cornice sporgente lungo un fronte, coi balaustri
  const rail = (f, y, out = 0.9) => {
    p.quad(f(0, y - 1.2, out), f(f.span, y - 1.2, out), f(f.span, y, out), f(0, y, out), TRIM);
    p.quad(f(0, y, out), f(f.span, y, out), f(f.span, y), f(0, y), shade(TRIM, 1.12));
    if (fine) for (let u = 1; u < f.span - 0.5; u += 2.1) pane(p, f, u, 0.35, y - 0.9, y - 0.25, shade(TRIM, 0.55), out + 0.05);
  };
  // le bugne: conci di tinte diverse a file alterne
  const blocks = (f, y0, y1, tall, wide, deep) => {
    for (let y = y0, row = 0; y + tall * 0.7 < y1; y += tall, row++) {
      const n = Math.max(1, Math.round(f.span / wide)), w = f.span / n;
      for (let i = row % 2; i < n; i += 2) pane(p, f, (i + 0.5) * w, w * 0.46, y + 0.12, y + tall - 0.12,
        shade(STONE, [1.18, 0.84, 1.08][(i + row) % 3] * (deep ? 1 : 1.04)), 0.07);
    }
  };
  // un finestrone: la ghiera di conci, il fondo intonacato, il vetro e l'occhio tondo
  const window = (f, u, y) => {
    light(p, f, u, 2.25, y, y + 5.4, { frame: RING, edge: 1.15, color: INFILL, seg: fine ? 6 : 2, w: 0.25 });
    pane(p, f, u, fine ? 1.25 : 1.5, y, y + 4.8, GLASS, 0.5);
    if (fine) disc(p, f, u, y + 6.4, 0.75, GLASS, 0.5, 6);
  };

  // --- il corpo: centro di tre piani, fianchi di due, testate agli estremi ---------------------------------------------
  body([-C, C], [Zb, Zf], H - 0.5);
  for (const s of [-1, 1]) {
    body(s < 0 ? [-S, -C] : [C, S], [Zb, Zf], LOW - 0.5);
    body(s < 0 ? [-X, -S] : [S, X], [Zb, Zf], 27);
  }
  const front = line([-S, Zf], [S, Zf]), top = line([-C, Zf], [C, Zf]);
  if (fine) { blocks(front, 0.2, 11.4, 1.6, 4.4, true); blocks(front, 12.9, 23.2, 1.5, 4.2); blocks(top, 24.8, 34.6, 1.5, 4.2); }
  rail(front, 12.8); rail(front, LOW); rail(top, H, 1.1);
  for (let k = 0; k < m.finestre; k++) window(front, (k + 0.5) * bay, 13.1);
  for (let k = 0; k < m.finestre_alte; k++) window(top, (k + 0.5) * bay, 24.9);
  // al pian terreno le finestre col timpano dentro l'arco, le finestrelle a grata fra l'una e l'altra e il portone
  const mid = front.span / 2;
  for (let k = -5; k <= 5; k++) {
    const u = mid + k * 2 * bay;
    if (!k) { light(p, front, u, 2.6, 0, 6, { frame: RING, edge: 1.5, color: "#261d14", seg: fine ? 6 : 2, w: 0.35 }); continue; }
    light(p, front, u, 2.2, 0.4, 5.6, { frame: RING, edge: 1.2, color: shade(STONE, 0.82), seg: fine ? 5 : 2, w: 0.25 });
    pane(p, front, u, 1.2, 2.2, 5.4, DARK, 0.5);
    if (!fine) continue;
    p.tri(front(u - 1.7, 5.6, 0.55), front(u + 1.7, 5.6, 0.55), front(u, 7, 0.55), TRIM);
    pane(p, front, u, 1.6, 1.6, 2.2, TRIM, 0.55);
  }
  if (fine) for (let k = -6; k < 5; k++) pane(p, front, mid + (k + 0.5) * 2 * bay, 0.9, 6.4, 9.2, DARK, 0.4);
  // i fianchi alti del corpo centrale
  for (const [a, b] of [[[C, Zf], [C, Zb]], [[-C, Zb], [-C, Zf]]]) {
    const f = line(a, b);
    rail(f, H);
    if (fine) { blocks(f, 24.8, 34.6, 1.5, 4.2); for (let k = 0; k < 3; k++) window(f, (k + 0.5) * f.span / 3, 24.9); }
  }
  // il retro del centro e le bandiere
  rail(line([C, Zb], [-C, Zb]), H);
  // le testate
  for (const s of [-1, 1]) {
    const f = line([s < 0 ? -X : S, Zf], [s < 0 ? -S : X, Zf]);
    if (fine) { blocks(f, 0.2, 11.4, 1.6, 4.4, true); blocks(f, 12.9, 25.6, 1.5, 4.2); }
    rail(f, 27, 0.7); rail(f, 12.8);
    for (const u of [f.span * 0.28, f.span * 0.72]) {
      window(f, u, 13.1);
      pane(p, f, u, 1.1, 2.5, 6.5, DARK, 0.3);
    }
    const end = s < 0 ? line([-X, Zb], [-X, Zf]) : line([X, Zf], [X, Zb]);
    rail(end, 27, 0);
    if (fine) for (let k = 0; k < 3; k++) for (const y of [2.5, 13.5]) pane(p, end, (k + 0.5) * end.span / 3, 1.2, y, y + 5, DARK, 0.1);
  }

  // --- le due ali basse sulla piazza, ad arconi, con la terrazza a balaustra ---------------------------------------------
  for (const s of [-1, 1]) {
    const x0 = S + 1, inner = s * x0, outer = s * X;
    const f = s > 0 ? line([inner, D], [inner, Zf]) : line([inner, Zf], [inner, D]);
    if (fine) arcade(p, f, { n: 4, y0: 0, y1: 11.8, open: 0.66, spring: 5.6, rise: 3.6, seg: 5, depth: 3, color: STONE, low: shade(STONE, 0.75), dark: DARK });
    else { wall(p, f, { y0: 0, y1: 11.8, color: STONE }); for (let k = 0; k < 4; k++) pane(p, f, (k + 0.5) * f.span / 4, 3.6, 0, 8.4, DARK, 0.1); }
    rail(f, 13, 0.6);
    const tip = s > 0 ? line([inner, D], [outer, D]) : line([outer, D], [inner, D]);
    wall(p, tip, { y0: 0, y1: 11.8, color: STONE }); rail(tip, 13, 0);
    pane(p, tip, tip.span / 2, 3, 0, 8, DARK, 0.15);
    wall(p, s > 0 ? line([outer, Zf], [outer, D]) : line([outer, D], [outer, Zf]), { y0: 0, y1: 13, color: STONE });
    p.quad([inner, 12.2, D], [outer, 12.2, D], [outer, 12.2, Zf], [inner, 12.2, Zf], shade(TRIM, 0.8));
  }

  // --- dietro, le due ali del cortile, aperto verso il giardino ----------------------------------------------------------
  const Y = 17.5;
  for (const s of [-1, 1]) {
    const x = s < 0 ? [-38, -Y] : [Y, 38];
    body(x, [-D, Zb], LOW - 0.5);
    faces(x, [-D, Zb]).forEach((f, side) => {
      if (side === 0) return;
      rail(f, LOW, 0.4);
      if (!fine) return;
      for (let u = 4; u < f.span - 3; u += bay) for (const y of [2.5, 13.5, 19]) pane(p, f, u, 1.3, y, y + (y > 18 ? 3 : 5.5), DARK, 0.1);
    });
  }
  const back = line([Y, Zb], [-Y, Zb]);
  for (let k = 0; k < (fine ? 5 : 3); k++) for (const y of [2.5, 13.5]) pane(p, back, (k + 0.5) * back.span / (fine ? 5 : 3), 1.8, y, y + 6, DARK, 0.1);
  plate(p, [[-Y, Zb], [Y, Zb], [Y, -D], [-Y, -D]], 0.1, "#bfae8c");
}, { turned: true });
