// chiesa-di-sant-agnese-in-agone: la facciata concava di travertino chiaro fra due campanili gemelli, e dietro la grande
// cupola sul tamburo con la lanterna. Le regole di WORKS (works.js). I pezzi comuni sono in parts.js e parts-chiese.js.
import { box, disc, dome, drum, line, plate, pointed, shade, sides, wall, band, columns, pediment, cross, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("chiesa-di-sant-agnese-in-agone", {
  larghezza_m: 59.3, profondita_m: 36.9, altezza_campanili_m: 57, altezza_m: 70, campanili: 2, portali: 3,
}, (p, fine, m) => {
  const STONE = "#ece5d6", TRIM = "#f8f3e6", SHADE = "#d9cfbb", LEAD = "#bfc2bf", RIB = "#ece9df", TILES = "#b5704e", DOOR = "#35392f",
    GLASS = "#44403a", HOLE = "#5a4e40";
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, zf = D - 1.4, LOW = 22, ATTIC = 26, RECESS = 7.5;
  // la pianta del prospetto: i due corpi dei campanili avanti, il mezzo che si incurva all'indietro
  const plan = [[-W, zf], [-17.5, zf], ...(fine ? [[-14.5, zf - 4], [-11, zf - 6.5]] : [[-13.5, zf - 5]]), [-7, zf - RECESS],
    [7, zf - RECESS], ...(fine ? [[11, zf - 6.5], [14.5, zf - 4]] : [[13.5, zf - 5]]), [17.5, zf], [W, zf]];
  for (let k = 0; k + 1 < plan.length; k++) {
    const f = line(plan[k], plan[k + 1]), S = f.span, side = k === 0 || k === plan.length - 2, mid = k === (plan.length - 2) / 2;
    wall(p, f, { y0: 0, y1: ATTIC, color: STONE, low: shade(STONE, 0.84) });
    band(p, f, { y0: LOW - 1.8, y1: LOW, out: 0.8, color: TRIM });
    if (fine) band(p, f, { y0: ATTIC - 0.8, y1: ATTIC, out: 0.5, color: TRIM });
    if (!mid && (fine || side)) columns(p, f, { u0: 0.4, u1: S - 0.4, n: 1, last: true, y0: 1.5, y1: LOW - 1.8, r: 0.6, w: 0.25, half: true, sides: fine ? 7 : 4, color: TRIM });
    if (side) {
      // sotto il campanile: finestra col balcone, finestra ad arco e le lesene
      arched(p, f, S / 2, 1.5, 4, 8, { color: GLASS, seg: fine ? 4 : 2 });
      arched(p, f, S / 2, 1.5, 12, 16.5, { rise: 0.1, color: GLASS, seg: 2 });
      if (!fine) continue;
      columns(p, f, { u0: S / 2 - 3.4, u1: S / 2 + 3.4, n: 1, last: true, y0: 1.5, y1: LOW - 1.8, r: 0.6, w: 0.25, half: true, sides: 7, color: TRIM });
      pediment(p, f, S / 2 - 2.5, S / 2 + 2.5, 17.2, 1.4, { color: TRIM, edge: 0.4, out: 0.5 });
      disc(p, f, S / 2, 23.9, 1.3, SHADE, 0.2, 10);
    } else if (!mid && fine && (k === 2 || k === plan.length - 4)) {
      arched(p, f, S / 2, 1, 9, 12, { color: HOLE });
    }
  }
  // i tre portali: quello grande al centro e i due sui fianchi della curva
  const door = (f, u, half, high) => {
    if (fine) p.quad(f(u - half - 0.6, 0.6, 0.15), f(u + half + 0.6, 0.6, 0.15), f(u + half + 0.6, high + 0.7, 0.15), f(u - half - 0.6, high + 0.7, 0.15), TRIM);
    p.quad(f(u - half, 0.6, 0.25), f(u + half, 0.6, 0.25), f(u + half, high, 0.25), f(u - half, high, 0.25), DOOR);
  };
  const front = line([-7, zf - RECESS], [7, zf - RECESS]);
  door(front, 7, 2, 10);
  for (const s of [-1, 1]) {
    const f = s < 0 ? line([-11, zf - 6.5], [-7, zf - RECESS]) : line([7, zf - RECESS], [11, zf - 6.5]);
    door(f, f.span / 2, 1.2, 6.5);
  }
  pediment(p, front, -0.5, 14.5, LOW, 4.6, { color: TRIM, edge: 0.8, out: 1, back: 1.5, field: STONE });
  columns(p, front, { u0: 1, u1: 13, n: 1, last: true, y0: 1.5, y1: LOW - 1.8, r: 0.85, w: 0.5, sides: fine ? 8 : 4, color: TRIM });
  if (fine) {
    columns(p, front, { u0: 3, u1: 11, n: 1, last: true, y0: 1.5, y1: LOW - 1.8, r: 0.85, w: 0.5, sides: 8, color: TRIM });
    pediment(p, front, 4, 10, 11.2, 1.7, { color: TRIM, edge: 0.4, out: 0.8 });
    disc(p, front, 7, 16, 1.5, SHADE, 0.2, 10, 1.2);
    // la balaustrata sopra il cornicione
    for (let k = 1; k + 2 < plan.length; k++) {
      const f = line(plan[k], plan[k + 1]);
      wall(p, f, { y0: ATTIC, y1: ATTIC + 1.6, w: -0.2, color: TRIM, low: SHADE });
      for (let u = 0.6; u < f.span - 0.4; u += 0.9) p.quad(f(u - 0.15, ATTIC + 0.3, -0.12), f(u + 0.15, ATTIC + 0.3, -0.12), f(u + 0.15, ATTIC + 1.2, -0.12), f(u - 0.15, ATTIC + 1.2, -0.12), HOLE);
    }
  }
  // il tetto, i fianchi e il retro
  plate(p, [...plan, [W, -D], [-W, -D]], ATTIC - 0.9, shade(TILES, 0.95));
  for (const [a, b] of [[[W, zf], [W, -D]], [[W, -D], [-W, -D]], [[-W, -D], [-W, zf]]]) {
    const f = line(a, b);
    wall(p, f, { y0: 0, y1: ATTIC, color: "#d8c4a2" });
    if (!fine) continue;
    band(p, f, { y0: ATTIC - 0.8, y1: ATTIC, out: 0, color: TRIM });
    for (let u = 3; u < f.span - 2; u += 5.4) for (const y of [5, 12, 19]) arched(p, f, u, 0.9, y, y + 3, { rise: 0.4, color: GLASS });
  }

  // --- i due campanili gemelli ---
  const top = m.altezza_campanili_m;
  for (const s of [-1, 1]) {
    p.within(([x, y, z]) => [x + s * 22, y, z + zf - 6], () => {
      const r = 5.6;
      box(p, [-r, r], [ATTIC - 1, 35], [-r, r], STONE, { top: TRIM });
      box(p, [-r - 0.4, r + 0.4], [33.8, 35], [-r - 0.4, r + 0.4], TRIM);
      for (const f of sides(4, r * Math.SQRT2)) {
        arched(p, f, f.span / 2, 2, 27.5, 30.5, { color: HOLE, seg: fine ? 5 : 2, w: 0.1 });
        if (fine) columns(p, f, { u0: 1, u1: f.span - 1, n: 1, last: true, y0: ATTIC, y1: 33.8, r: 0.55, w: 0.1, half: true, sides: 6, color: TRIM });
      }
      // la cella tonda con le colonne a coppie
      const n = fine ? 8 : 6, c = 4.2;
      drum(p, { n, r0: c * 0.82, y0: 35, y1: 46, color: SHADE, top: null });
      for (const [k, f] of sides(n, c * 0.82).entries()) {
        if (k % 2 === 0) arched(p, f, f.span / 2, f.span * 0.36, 36.6, 42.4, { color: HOLE, seg: fine ? 5 : 2, w: 0.1 });
        else if (fine) columns(p, f, { u0: f.span * 0.2, u1: f.span * 0.8, n: 1, last: true, y0: 35, y1: 44.6, r: 0.5, w: 0.5, sides: 6, color: TRIM });
        else columns(p, f, { u0: f.span / 2, n: 1, y0: 35, y1: 44.6, r: 1, w: 0.4, sides: 4, color: TRIM });
      }
      drum(p, { n, r0: c + 0.6, y0: 44.6, y1: 46, color: TRIM });
      drum(p, { n, r0: c * 0.75, y0: 46, y1: 48.2, color: STONE, top: TRIM });
      if (fine) for (let k = 0; k < 4; k++) {
        const a = (k + 0.5) * Math.PI / 2;
        drum(p, { x: (c - 0.4) * Math.sin(a), z: (c - 0.4) * Math.cos(a), n: 4, r0: 0.55, r1: 0, y0: 46, y1: 49, color: TRIM });
      }
      // il cappello concavo, la palla e la croce
      drum(p, { n, r0: c * 0.72, r1: c * 0.3, y0: 48.2, y1: 50.6, color: LEAD, top: null });
      drum(p, { n: fine ? n : 4, r0: c * 0.3, r1: 0.35, y0: 50.6, y1: 54, color: LEAD, top: null });
      drum(p, { n: fine ? 6 : 4, r0: 0.7, y0: 54, y1: 54.9, color: "#c9a43f" });
      cross(p, [0, 0], 54.9, top, "#5d564c", fine ? 0.7 : 0, 0.18);
    });
  }

  // --- la cupola: tamburo con le finestre fra le colonne, sesto acuto a costoloni, lanterna ---
  p.within(([x, y, z]) => [x, y, z - 5], () => {
    const R = 11.6, n = 8;
    drum(p, { n: fine ? 16 : 8, r0: R, y0: ATTIC - 1, y1: 40, color: STONE, top: null });
    drum(p, { n: fine ? 16 : 8, r0: R + 0.7, y0: 38.6, y1: 40, color: TRIM });
    for (const [k, f] of sides(fine ? 16 : 8, R).entries()) {
      if (fine && k % 2) { columns(p, f, { u0: f.span * 0.22, u1: f.span * 0.78, n: 1, last: true, y0: 28, y1: 38.6, r: 0.55, w: 0.4, sides: 6, color: TRIM }); continue; }
      arched(p, f, f.span / 2, fine ? 1.35 : 1.8, 31, 35.5, { rise: 0.2, color: GLASS, seg: 2 });
      if (fine) pediment(p, f, 0.15, f.span - 0.15, 36.2, 1.3, { color: TRIM, edge: 0.35, out: 0.4 });
    }
    drum(p, { n: fine ? 16 : 8, r0: R * 0.95, y0: 40, y1: 42.5, color: STONE, top: null });
    const profile = pointed(R * 0.94, 3.3, 14.5, 0.14, fine ? 7 : 3);
    dome(p, { y: 42.5, n: fine ? 16 : 8, profile, panel: LEAD, rib: fine ? RIB : null, width: 0.85, out: 0.3, flat: true });
    if (fine) drum(p, { n: 8, r0: 4, y0: 57, y1: 58, color: TRIM });
    drum(p, { n: 8, r0: 2.7, y0: 58, y1: 63.5, color: STONE, top: null });
    for (const f of sides(8, 2.7)) {
      if (!fine) continue;
      arched(p, f, f.span / 2, f.span * 0.24, 58.6, 61.6, { color: GLASS });
      columns(p, f, { u0: 0, n: 1, y0: 58, y1: 63.5, r: 0.35, w: 0.25, sides: 5, color: TRIM });
    }
    if (fine) drum(p, { n: 8, r0: 3.4, y0: 63.5, y1: 64.3, color: TRIM });
    drum(p, { n: fine ? 8 : 4, r0: 2.3, r1: 0.5, y0: 64.3, y1: 67.2, color: LEAD, top: null });
    drum(p, { n: fine ? 6 : 4, r0: 0.9, y0: 67.2, y1: 68.4, color: "#c9a43f" });
    cross(p, [0, 0], 68.4, m.altezza_m, "#5d564c", fine ? 0.8 : 0, 0.2);
  });
}, { turned: true });
