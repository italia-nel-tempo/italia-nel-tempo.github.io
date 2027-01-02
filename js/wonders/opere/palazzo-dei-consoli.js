// palazzo-dei-consoli: il blocco di pietra alto e merlato con la torretta a un capo, la scala a ventaglio sotto il portale e
// la piazza pensile che gli sta davanti, sorretta dalle grandi arcate. Facciata verso +z. I pezzi sono in parts.js.
import { box, faces, light, pane, plate, prism, roof, shade, wall, band, openwork, work } from "../parts.js";
import { crenels } from "../parts-castelli.js";

export default work("palazzo-dei-consoli", {
  larghezza_m: 39.6, profondita_m: 45, corpo_m: 29, piazza_m: 22, altezza_m: 60, finestre_alte: 6, arconi: 4,
}, (p, fine, m) => {
  const STONE = "#d5cdbd", PALE = "#e7e1d3", DARK = "#3c322c", PAVE = "#b0705a", WOOD = "#6a4a31", TILE = "#a86e55";
  const X = m.larghezza_m / 2 - 0.4, Z = m.profondita_m / 2, Zf = Z - (m.profondita_m - m.corpo_m), Z0 = -Z, P = m.piazza_m;
  const ax = -X + 6.4, TOP = P + 28, WALL = TOP - 1.8;      // ax = dove finisce l'ala a sinistra e comincia il corpo

  // le sostruzioni: sotto la piazza, quattro arconi sul davanti e la parete a sinistra
  const under = faces([-X, X], [Zf, Z]);
  wall(p, under.e, { y0: 0, y1: P, color: shade(STONE, 0.92), low: shade(STONE, 0.7) });
  wall(p, under.w, { y0: 0, y1: P, color: shade(STONE, 0.92), low: shade(STONE, 0.7) });
  wall(p, under.s, { y0: 0, y1: P, color: shade(STONE, 0.95), low: shade(STONE, 0.72) });
  const bay = under.s.span / m.arconi;
  for (let k = 0; k < m.arconi; k++) {
    light(p, under.s, (k + 0.5) * bay, bay * 0.33, 0, P - 3.5 - bay * 0.33, { rise: bay * 0.33, color: "#7a6a59", frame: PALE, edge: 0.8, seg: fine ? 8 : 3 });
  }
  plate(p, [[-X, Z], [X, Z], [X, Zf], [-X, Zf]], P, PAVE);
  for (const f of [under.s, under.e, under.w]) box2(f);
  function box2(f) { band(p, f, { y0: P - 0.6, y1: P + 1, out: 0.3, color: PALE }); }

  // il corpo del palazzo fino a terra
  const body = faces([ax, X], [Z0, Zf]);
  for (const f of body) wall(p, f, { y0: 0, y1: WALL, color: STONE, low: shade(STONE, 0.74) });
  plate(p, [[ax, Zf], [X, Zf], [X, Z0], [ax, Z0]], WALL, shade(TILE, 0.9));
  roof(p, [ax + 5, X - 5], [Z0 + 5, Zf - 5], [WALL, WALL + 2.4], { hip: 7, color: TILE });
  for (const f of body) {
    const n = Math.round(f.span / 2.5);
    band(p, f, { y0: WALL - 1.1, y1: WALL, out: 0.5, color: PALE });
    band(p, f, { y0: P + 16.6, y1: P + 17.1, out: 0.2, color: PALE });
    if (fine) for (let k = 0; k < n * 2; k++) pane(p, f, (k + 0.5) * f.span / n / 2, f.span / n * 0.15, WALL - 1.9, WALL - 1.15, shade(STONE, 0.66), 0.06);
    crenels("guelfi", p, f, { n: fine ? n : Math.round(n / 3), y: WALL, h: TOP - WALL, w: 0.5, color: PALE, plain: !fine });
  }
  const front = body.s, mid = front.span / 2, arch = { color: DARK, frame: PALE, edge: 0.45, seg: fine ? 6 : 3 };
  // sei finestre tonde in alto, a coppie divise dalle lesene
  const third = front.span / 3;
  for (let k = 0; k < m.finestre_alte; k++) light(p, front, (Math.floor(k / 2) + (k % 2 ? 0.72 : 0.28)) * third, 1.25, P + 18, P + 20.6, arch);
  for (let k = 0; k <= 3; k++) pane(p, front, Math.min(front.span - 0.4, Math.max(0.4, k * third)), 0.4, P, WALL - 1.1, PALE, 0.15);
  // portale, le due bifore, le finestre piccole
  light(p, front, mid, 2.2, P + 6, P + 10.5, { rise: 2.2, color: WOOD, frame: PALE, edge: 1.3, seg: fine ? 8 : 3 });
  for (const s of [-1, 1]) {
    light(p, front, mid + s * 11, 1.5, P + 7, P + 9.6, arch);
    if (fine) pane(p, front, mid + s * 11, 0.14, P + 7, P + 10, PALE, 0.28);
    light(p, front, mid + s * 11, 0.9, P + 1, P + 3, { ...arch, seg: 3 });
    for (const y of [12.5, 15]) if (fine) light(p, front, mid + s * 5.5, 0.35, P + y, P + y + 0.8, { color: DARK, seg: 2 });
  }
  // le finestre dei fianchi e del retro
  for (const [f, n] of [[body.e, fine ? 5 : 3], [body.n, fine ? 6 : 3]]) for (let k = 0; k < n; k++) {
    const u = (k + 0.5) * f.span / n;
    light(p, f, u, 1.1, P + 18, P + 20.4, { ...arch, seg: 3, frame: fine ? PALE : null });
    if (fine) for (const y of [6, 12, -9]) light(p, f, u, 0.7, P + y, P + y + 2, { ...arch, seg: 3 });
  }

  // la scala a ventaglio: gradini che si allargano verso la piazza, fino alla soglia del portale
  const cx = (ax + X) / 2, steps = fine ? 10 : 4;
  for (let k = 0; k < steps; k++) {
    const t = k / steps, z = Zf + 8.5 * (1 - t), half = 6.4 - 4 * t;
    prism(p, [[cx - half, z], [cx + half, z], [cx + half * 0.7, Zf], [cx - half * 0.7, Zf]], P + 6 * t, P + 6 * (k + 1) / steps,
      { color: shade(PALE, 0.9), low: shade(STONE, 0.75), top: PALE });
  }

  // a sinistra l'ala stretta, più bassa, con la loggetta in cima
  const wing = faces([-X, ax], [Z0 + 3, Zf]);
  for (const f of [wing.s, wing.w, wing.n]) wall(p, f, { y0: 0, y1: P + 17, color: STONE, low: shade(STONE, 0.74) });
  for (const f of [wing.s, wing.w, wing.n]) {
    const n = Math.max(2, Math.round(f.span / 2.4));
    if (!fine) { wall(p, f, { y0: P + 17, y1: P + 21, color: PALE }); pane(p, f, f.span / 2, f.span * 0.4, P + 17.4, P + 20, DARK); }
    else openwork(p, f, { n, y0: P + 17, y1: P + 21, sill: P + 17.4, spring: P + 19.3, rise: 0.75, open: 0.68, thick: 0.6, color: PALE, seg: fine ? 4 : 2, top: PALE });
    for (let k = 0; k < (fine ? 2 : 1); k++) light(p, f, (k + 0.5) * f.span / (fine ? 2 : 1), 0.7, P + 7, P + 9, { color: DARK, seg: 2 });
  }
  plate(p, [[-X, Zf], [ax, Zf], [ax, Z0 + 3], [-X, Z0 + 3]], P + 17.1, shade(DARK, 1.3));
  roof(p, [-X, ax], [Z0 + 3, Zf], [P + 21, P + 22.6], { axis: "z", hip: 2, color: TILE });

  // la torretta campanaria all'angolo sinistro della facciata, con la cella aperta
  const tx = ax + 2.4, tz = Zf - 2.4, T = 2.2, y0 = WALL, y1 = m.altezza_m;
  box(p, [tx - T, tx + T], [y0, y0 + 3.5], [tz - T, tz + T], PALE);
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) {
    box(p, [tx + dx * 1.55 - 0.5, tx + dx * 1.55 + 0.5], [y0 + 3.5, y1 - 3], [tz + dz * 1.55 - 0.5, tz + dz * 1.55 + 0.5], PALE, { top: null });
  }
  box(p, [tx - 0.75, tx + 0.75], [y0 + 4.6, y0 + 6.4], [tz - 0.75, tz + 0.75], "#5a5348");
  box(p, [tx - T - 0.3, tx + T + 0.3], [y1 - 3, y1 - 2], [tz - T - 0.3, tz + T + 0.3], PALE);
  for (const f of faces([tx - T - 0.3, tx + T + 0.3], [tz - T - 0.3, tz + T + 0.3])) crenels("guelfi", p, f, { n: 3, y: y1 - 2, h: 0.9, color: PALE, plain: !fine });
  box(p, [tx - 0.18, tx + 0.18], [y1 - 2, y1], [tz - 0.18, tz + 0.18], DARK);
}, { turned: true });
