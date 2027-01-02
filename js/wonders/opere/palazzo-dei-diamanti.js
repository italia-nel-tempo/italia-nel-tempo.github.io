// palazzo-dei-diamanti: le due facciate coperte di punte di diamante di marmo chiaro venato di rosa, il pilastro d'angolo scolpito
// col balconcino e il fascione con gli occhi sotto il cornicione. Le regole di WORKS (works.js). Fronte verso +z. I pezzi comuni
// sono in parts.js.
import { box, disc, jitter, line, mix, pane, plate, shade, wall, work } from "../parts.js";
import { arched, casement } from "../parts-chiese.js";

export default work("palazzo-dei-diamanti", {
  larghezza_m: 51.5, profondita_m: 52, altezza_m: 23, finestre: 7, bugne_m: 1.5,
}, (p, fine, m) => {
  const MARBLE = "#f6e8d2", PINK = "#eab59a", TRIM = "#f8f3e8", CARVED = "#d8d0c0", TILE = "#a9664c", DARK = "#3b3029", BACK = "#cdb9a8";
  const X = m.larghezza_m / 2, Z = m.profondita_m / 2, x1 = X - 0.9, z1 = Z - 0.9, x0 = -X, z0 = -Z, D = 13;
  const LOW = 2.2, MID = 9, TOP = 17.6, ATTIC = 21.4, n = m.finestre;

  // i due bracci a squadra: sul davanti e sul fianco destro
  const outline = [[x0, z1], [x1, z1], [x1, z0], [x1 - D, z0], [x1 - D, z1 - D], [x0, z1 - D]];
  for (let k = 0; k < outline.length; k++) {
    const f = line(outline[k], outline[(k + 1) % outline.length]), street = k < 2;
    wall(p, f, { y0: 0, y1: TOP, color: street ? BACK : "#d6a07a" });
    wall(p, f, { y0: TOP, y1: ATTIC, color: street ? MARBLE : "#dcb08c" });
    if (!street && fine) for (const y of [4, 12]) for (let i = 0; i < Math.floor(f.span / 5); i++) pane(p, f, (i + 0.5) * 5, 0.8, y, y + 2.6, DARK, 0.06);
  }

  // il tetto basso di coppi
  const ridge = (a, b, c, d, e, f) => { p.quad(a, b, e, f, TILE); p.quad(f, e, c, d, shade(TILE, 0.88)); };
  ridge([x0, ATTIC, z1], [x1, ATTIC, z1], [x1 - D, ATTIC, z1 - D], [x0, ATTIC, z1 - D], [x1 - D / 2, m.altezza_m, z1 - D / 2], [x0, m.altezza_m, z1 - D / 2]);
  ridge([x1, ATTIC, z1], [x1, ATTIC, z0], [x1 - D, ATTIC, z0], [x1 - D, ATTIC, z1 - D], [x1 - D / 2, m.altezza_m, z0], [x1 - D / 2, m.altezza_m, z1 - D / 2]);
  p.tri([x0, ATTIC, z1], [x0, ATTIC, z1 - D], [x0, m.altezza_m, z1 - D / 2], MARBLE);
  p.tri([x1, ATTIC, z0], [x1 - D, ATTIC, z0], [x1 - D / 2, m.altezza_m, z0], MARBLE);

  const front = line([x0, z1], [x1, z1]), side = line([x1, z1], [x1, z0]);
  for (const [f, isFront] of [[front, true], [side, false]]) {
    const step = f.span / n, door = f.span / 2;
    const ws = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
    // punte di diamante: piramidi con le quattro facce di chiaro diverso
    const w = fine ? m.bugne_m : 5.2, h = fine ? 1.38 : 5.1, out = fine ? 0.4 : 0.32;
    const cols = Math.round(f.span / w), cw = f.span / cols, rows = Math.round(TOP / h), rh = TOP / rows;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const u = i * cw, y = j * rh, cu = u + cw / 2, cy = y + rh / 2;
      if (fine && ws.some(q => Math.abs(cu - q) < 1.8 && (cy > 2.8 && cy < 7.2 || cy > 9.6 && cy < 16.6))) continue;
      if (fine && isFront && Math.abs(cu - door) < 3.6 && cy < 8.4) continue;
      const c = mix(MARBLE, PINK, jitter(i * 7 + j * 13) > 0.62 ? 0.8 : jitter(i + j * 31) * 0.3);
      const q = [f(u, y, 0), f(u + cw, y, 0), f(u + cw, y + rh, 0), f(u, y + rh, 0)], tip = f(cu, cy, out);
      p.tri(q[0], q[1], tip, shade(c, 0.66));
      p.tri(q[1], q[2], tip, shade(c, 0.86));
      p.tri(q[2], q[3], tip, shade(c, 1.12));
      p.tri(q[3], q[0], tip, c);
    }
    // fasce marcapiano, cornicione sporgente e occhi del fascione
    for (const [y, t, o] of [[MID - 0.35, 0.7, 0.55], [TOP, 0.5, 0.5], [ATTIC - 0.9, 0.9, 0.9]]) {
      const a = f(0, y, o), b = f(f.span, y, o), c = f(f.span, y + t, o), d = f(0, y + t, o);
      p.quad(a, b, c, d, TRIM);
      p.quad(d, c, f(f.span, y + t, 0), f(0, y + t, 0), shade(TRIM, 1.05));
      p.quad(f(0, y, 0), f(f.span, y, 0), b, a, shade(TRIM, 0.7));
    }
    for (const u of ws) {
      disc(p, f, u, TOP + 2, 0.75, shade(TRIM, 0.95), 0.1, fine ? 8 : 4);
      if (fine) disc(p, f, u, TOP + 2, 0.45, DARK, 0.18, 8);
    }
    // finestre: sotto con le inferriate, al piano nobile col frontone
    ws.forEach(u => {
      if (!fine) {
        pane(p, f, u, 1.15, 10.4, 14.8, DARK, 0.55);
        pane(p, f, u, 0.95, 3.4, 6.4, DARK, 0.55);
        return;
      }
      if (!(isFront && Math.abs(u - door) < 1)) casement(p, f, u, 1.05, 3.4, 6.6, { color: DARK, w: 0.02, edge: 0.45 });
      casement(p, f, u, 1.1, 10, 15, { color: DARK, w: 0.02, edge: 0.45 });
      p.tri(f(u - 1.8, 15.6, 0.5), f(u + 1.8, 15.6, 0.5), f(u, 17, 0.5), TRIM);
      p.tri(f(u - 1.15, 15.85, 0.55), f(u + 1.15, 15.85, 0.55), f(u, 16.65, 0.55), shade(MARBLE, 0.86));
    });
  }

  // portale sul davanti, fra due lesene scolpite, con lo stemma
  const mid = front.span / 2;
  arched(p, front, mid, 2.9, 0, 5.2, { color: TRIM, w: 0.45, seg: fine ? 6 : 2 });
  arched(p, front, mid, 1.9, 0, 5, { color: DARK, w: 0.55, seg: fine ? 6 : 2 });
  for (const s of [-1, 1]) pane(p, front, mid + s * 3.6, 0.55, 0, MID - 0.35, CARVED, 0.5);
  if (fine) disc(p, front, mid, 8.7, 0.9, CARVED, 0.65, 8, 1.3);

  // pilastro d'angolo e balconcino che gira sui due fronti
  for (const f of [front, side]) {
    const u = f === front ? f.span - 0.75 : 0.75;
    pane(p, f, u, 0.75, 0, TOP, TRIM, 0.52);
    if (fine) for (const [y0, y1] of [[2.6, 7.4], [10.8, 16.8]]) {
      pane(p, f, u, 0.42, y0, y1, CARVED, 0.58);
      for (let y = y0 + 0.5; y < y1 - 0.4; y += 1) disc(p, f, u, y, 0.24, shade(CARVED, 0.72), 0.62, 6);
    }
  }
  box(p, [x1 - 4, X], [MID - 0.7, MID + 0.25], [z1 - 4, Z], TRIM, { low: shade(TRIM, 0.6) });
  for (const f of [line([x1 - 4, Z], [X, Z]), line([X, Z], [X, z1 - 4])]) {
    pane(p, f, f.span / 2, f.span / 2, MID + 1.5, MID + 1.9, TRIM, 0);
    for (let i = 0; i <= (fine ? 6 : 1); i++) pane(p, f, i * f.span / (fine ? 6 : 1), 0.12, MID + 0.25, MID + 1.5, shade(CARVED, 0.8), 0);
  }
  // le due bandiere al balcone
  if (fine) for (const [k, c] of [[0, "#3f8a54"], [1, "#31569c"]]) {
    const x = x1 - 1.6 + k * 1.4;
    p.tri([x, MID + 1.9, Z - 0.1], [x + 0.2, MID + 4.6, Z], [x - 1.1, MID + 3.4, Z], c);
  }
  if (fine) box(p, [x1 - 0.6, X - 0.25], [MID - 2.4, MID - 0.7], [z1 - 0.6, Z - 0.25], CARVED);
}, { turned: true });
