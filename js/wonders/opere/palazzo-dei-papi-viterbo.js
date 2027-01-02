// palazzo-dei-papi-viterbo: la loggia di pietra traforata, tutta aperta contro il cielo sopra un grande arco, la larga scalinata
// che sale alla porta e la sala del Conclave coi merli quadrati. Dietro, verso la valle, i contrafforti; a ovest il corpo più
// alto. Le regole di WORKS (works.js). La facciata sulla piazza guarda +z. I pezzi comuni sono in parts.js.
import { box, columns, disc, drum, faces, light, line, openwork, pane, plate, roof, shade, wall, work } from "../parts.js";
import { crenels } from "../parts-castelli.js";

export default work("palazzo-dei-papi-viterbo", {
  sala_m: 29.8, loggia_m: 13.3, profondita_m: 16.4, scalinata_m: 13, altezza_m: 18, colonnine: 6, finestre: 6,
}, (p, fine, m) => {
  const STONE = "#b3a998", PALE = "#d3cabb", DIM = "#8a8275", TILE = "#a87358", DARK = "#3b3129", GLASS = "#4a5560", WOOD = "#6f4c33";
  const D = m.profondita_m, x0 = -(14 + m.sala_m + m.loggia_m) / 2, xa = x0 + 14, xb = xa + m.sala_m, xc = xb + m.loggia_m;
  const H = m.altezza_m, top = H - 1.3, floor = 6.8;
  const zc = (m.scalinata_m - D - 2.6) / 2;                                 // l'ingombro, dai contrafforti alla scalinata, al centro

  p.within(([x, y, z]) => [x, y, z - zc], () => {
    // --- la sala del Conclave -------------------------------------------------------------------------------------------
    const walls = faces([xa, xb], [-D, 0]);
    walls.forEach((f, side) => {
      wall(p, f, { y0: 0, y1: top, color: STONE, low: shade(STONE, 0.78) });
      if (side % 2 === 0) crenels("guelfi", p, f, { n: fine ? 13 : 6, y: top, h: H - top, color: PALE, plain: !fine, deep: 0.8 });
    });
    plate(p, [[xa, -0.8], [xb, -0.8], [xb, -D + 0.8], [xa, -D + 0.8]], top - 0.2, "#a08a73");
    roof(p, [xa + 1.5, xb - 1.5], [-D + 1.5, -1.5], [top - 0.2, top + 0.9], { axis: "x", hip: 4, color: TILE });
    const front = walls[0];
    // le bifore a tutto sesto col traforo tondo, e sopra le feritoie
    const bifora = (f, u) => {
      light(p, f, u, 1.5, 7.6, 9.8, { color: DARK, frame: PALE, edge: 0.45, seg: fine ? 5 : 2, w: 0.15 });
      if (!fine) return;
      pane(p, f, u, 0.14, 7.6, 10, PALE, 0.32);
      disc(p, f, u, 10.5, 0.6, PALE, 0.32, 8); disc(p, f, u, 10.5, 0.33, DARK, 0.36, 6);
    };
    for (const u of [2.4, 7.4, 12.4, 17.4]) {
      bifora(front, u);
      pane(p, front, u, 0.45, 13, 14.9, GLASS, 0.15);
    }
    if (fine) {
      for (let k = 0; k < m.finestre; k++) { const u = (k + 0.5) * m.sala_m / m.finestre; bifora(walls[2], u); pane(p, walls[2], u, 0.45, 13, 14.9, DARK, 0.15); pane(p, walls[2], u, 0.8, 3.4, 5, DARK, 0.15); }
      p.quad(front(0, 7.2, 0.4), front(m.sala_m, 7.2, 0.4), front(m.sala_m, 7.6, 0.4), front(0, 7.6, 0.4), PALE);
    }
    // il portale ad arco in cima alla scalinata e la porticina a terra
    const door = 23.4;
    light(p, front, door, 2, floor, floor + 3.6, { color: WOOD, frame: PALE, edge: 0.9, seg: fine ? 6 : 2, w: 0.45 });
    light(p, front, 13.6, 1.2, 0, 1.7, { color: WOOD, frame: PALE, edge: 0.5, seg: fine ? 4 : 2, w: 0.25 });
    if (fine) disc(p, front, door, 14, 0.8, PALE, 0.3, 7);
    // due contrafforti e la torre quadrata con l'arco, verso la valle
    for (const x of [xa + 12, xa + 20]) {
      p.quad([x - 0.8, 0, -D - 2.4], [x + 0.8, 0, -D - 2.4], [x + 0.8, 11, -D - 0.2], [x - 0.8, 11, -D - 0.2], [DIM, DIM, STONE, STONE]);
      for (const s of [-0.8, 0.8]) p.tri([x + s, 0, -D], [x + s, 0, -D - 2.4], [x + s, 11, -D - 0.2], DIM);
    }
    box(p, [xa, xa + 7], [0, 14.5], [-D - 2.6, -D], STONE, { low: shade(STONE, 0.75), top: PALE });
    light(p, line([xa + 7, -D - 2.6], [xa, -D - 2.6]), 3.5, 1.9, 0, 4.2, { rise: 2.6, keen: true, color: DARK, seg: fine ? 4 : 2 });

    // --- la scalinata ----------------------------------------------------------------------------------------------------
    const s0 = xa + 17.6, s1 = xa + 28.4, n = fine ? 16 : 3;
    for (let k = 0; k < n; k++) {
      const a = m.scalinata_m * (1 - k / n), b = m.scalinata_m * (1 - (k + 1) / n), low = floor * k / n, y = floor * (k + 1) / n;
      const q = a / m.scalinata_m * 1.6, r = b / m.scalinata_m * 1.6;                 // più larga in basso
      p.quad([s0 - q, low, a], [s1 + q, low, a], [s1 + q, y, a], [s0 - q, y, a], DIM);
      p.quad([s0 - q, y, a], [s1 + q, y, a], [s1 + r, y, b], [s0 - r, y, b], "#b9b0a0");
    }
    // i due parapetti
    for (const [x, s] of [[s0, -1], [s1, 1]]) {
      const foot = x + s * 1.6;
      p.quad([foot, 0, m.scalinata_m], [x, 0, 0], [x, floor + 1.2, 0], [foot, 1.2, m.scalinata_m], STONE);
      p.quad([foot, 1.2, m.scalinata_m], [x, floor + 1.2, 0], [x + s * 0.8, floor + 1.2, 0], [foot + s * 0.8, 1.2, m.scalinata_m], PALE);
    }

    // --- la loggia: sotto il grande arco e il pilastro, sopra le colonnine e gli archi traforati -------------------------
    const span = line([xb, 0], [xc, 0]), far = line([xc, -D], [xb, -D]);
    for (const f of [span, far]) {
      openwork(p, f, { n: 1, y0: 0, y1: floor, open: 0.82, spring: 2, rise: 3.6, seg: fine ? 10 : 4, thick: 1.1, color: STONE });
    }
    for (const x of [xb + 0.7, xc - 0.7]) box(p, [x - 0.7, x + 0.7], [0, floor], [-D + 0.1, -0.1], STONE, { top: null });
    drum(p, { x: (xb + xc) / 2, z: -D / 2, n: 8, r0: 1.6, y0: 0, y1: floor, color: PALE, top: null });
    plate(p, [[xb, 0], [xc, 0], [xc, -D], [xb, -D]], floor, "#aca394");
    p.quad(span(0, floor - 0.2, 0.35), span(span.span, floor - 0.2, 0.35), span(span.span, floor + 0.3, 0.35), span(0, floor + 0.3, 0.35), PALE);
    // la fontana al centro
    if (fine) {
      drum(p, { x: (xb + xc) / 2, z: -D / 2, n: 8, r0: 1.4, r1: 1.7, y0: floor, y1: floor + 1, color: PALE });
      drum(p, { x: (xb + xc) / 2, z: -D / 2, n: 5, r0: 0.35, y0: floor + 1, y1: floor + 2.3, color: PALE });
    }
    // i due pilastri ai capi
    for (const x of [xb + 0.5, xc - 0.6]) box(p, [x - 0.6, x + 0.6], [floor, 14.8], [-0.9, 0.1], PALE);
    const n7 = m.colonnine + 1, arches = line([xb + 1.1, 0], [xc - 1.2, 0]), spring = 9.7;
    if (fine) {
      columns(p, arches, { u0: arches.span / n7, u1: arches.span * (1 - 1 / n7), n: m.colonnine - 1, last: true, y0: floor, y1: spring, r: 0.24, w: -0.25, sides: 6, color: PALE });
      openwork(p, arches, { n: n7, y0: spring, y1: 12, open: 0.88, spring, rise: 1.7, keen: true, seg: 6, thick: 0.5, color: PALE });
      // i tondi fra un arco e l'altro, dove gli archi s'intrecciano
      for (let k = 0; k <= n7; k++) { disc(p, arches, k * arches.span / n7, 11.35, 0.45, PALE, 0.06, 8); disc(p, arches, k * arches.span / n7, 11.35, 0.24, DARK, 0.1, 6); }
    } else {
      for (let k = 1; k < n7; k++) { const u = k * arches.span / n7; pane(p, arches, u, 0.2, floor, spring + 0.6, PALE, 0); }
      p.quad(arches(0, spring + 0.6), arches(arches.span, spring + 0.6), arches(arches.span, 12), arches(0, 12), PALE);
    }
    // il fregio con gli stemmi e il parapetto in cima
    box(p, [xb, xc], [12, 13.6], [-0.9, 0.15], shade(PALE, 0.94), { low: shade(PALE, 0.72) });
    box(p, [xb, xc], [13.6, 14.8], [-0.7, 0], PALE);
    if (fine) for (let k = 0; k < 10; k++) pane(p, span, (k + 0.5) * span.span / 10, 0.4, 12.35, 13.3, k % 2 ? "#8d5f48" : "#6f6a5e", 0.2);

    // --- il corpo a ovest, più alto, col tetto di coppi ------------------------------------------------------------------
    const west = faces([x0, xa], [-D - 1.6, 5]);
    west.forEach((f, side) => {
      wall(p, f, { y0: 0, y1: 16.4, color: shade(STONE, 0.94), low: shade(STONE, 0.72) });
      if (fine && side !== 1) for (let k = 0; k < 3; k++) for (const y of [4, 8.6, 12.8]) {
        const u = (k + 0.5) * f.span / 3;
        pane(p, f, u, 0.95, y - 0.25, y + 2.05, PALE, 0.1); pane(p, f, u, 0.65, y, y + 1.8, DARK, 0.18);
      }
    });
    roof(p, [x0 - 0.5, xa + 0.5], [-D - 2.1, 5.5], [16.4, H], { axis: "z", hip: 4, color: TILE, wall: STONE });
  });
}, { turned: true });
