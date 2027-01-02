// castello-piccolomini-celano: il blocco rettangolare con le quattro torri quadre agli angoli, i beccatelli in ombra e i merli
// a coda di rondine, chiuso dalla cinta bassa con le torri tonde. Le regole di WORKS (works.js). Fronte verso +z (il portale).
// I pezzi comuni sono in parts.js.
import { box, drum, faces, jitter, line, pane, plate, shade, tree, work } from "../parts.js";
import { arched } from "../parts-chiese.js";

export default work("castello-piccolomini-celano", {
  castello_lunghezza_m: 51.7, castello_larghezza_m: 39.7, larghezza_m: 106, profondita_m: 107, altezza_m: 33, torri_quadre: 4, torri_tonde: 5,
}, (p, fine, m) => {
  const STONE = "#bcae92", TOWER = "#c4b79b", BASE = "#d0cabb", WALL = "#ab9d82", SHADOW = "#64563f", DARK = "#352a20", COURT = "#93877a";
  const G = 5, W = m.castello_larghezza_m / 2, D = m.castello_lunghezza_m / 2, CX = -12.6, CZ = -2.5;
  // i punti della cinta, nelle misure del castello: [verso est del modello, verso chi guarda]
  const at = ([x, z]) => [x + CX, z + CZ];

  // il terrapieno dentro la cinta, coi pini
  const round = [[15.5, -46], [-27.5, -35], [-28.5, 46], [37, 51], [61, 23]];
  const ring = [round[0], [-6, -49], [-24, -37], round[1], [-37, 1], [-38.6, 24.7], round[2], [-18, 40], [-1, 39], [18, 40], [34, 48], round[3], [52, 42], [61, 28], round[4], [60, 4], [46, 2], [36, -12], [25, -28], [17, -44]];
  p.land(() => {
    plate(p, ring.map(at), G, "#7d8a4e");
    const pines = [[-30, -30], [-30, 34], [40, 38], [50, 22], [-32, -14], [30, 34], [-28, 2], [0, -36], [46, 12], [-14, -37]];
    for (const [x, z] of fine ? pines : pines.slice(0, 5)) tree(p, [...[x + CX], G, z + CZ], 7 + jitter(x) * 2, 2.8, "#47643a", fine ? 7 : 4);
  });

  // la cinta: muro a scarpa coi merli radi e le cinque torri tonde
  for (let k = 0; k < ring.length; k++) {
    const a = at(ring[k]), b = at(ring[(k + 1) % ring.length]), f = line(b, a);
    p.quad(f(0, 0), f(f.span, 0), f(f.span, G + 2, -0.8), f(0, G + 2, -0.8), [shade(WALL, 0.75), shade(WALL, 0.75), WALL, WALL]);
    p.quad(f(0, G + 2, -0.8), f(f.span, G + 2, -0.8), f(f.span, G + 2, -2), f(0, G + 2, -2), shade(WALL, 1.1));
    p.quad(f(0, G, -2), f(f.span, G, -2), f(f.span, G + 2, -2), f(0, G + 2, -2), shade(WALL, 0.8));
  }
  for (const q of round) {
    const [x, z] = at(q), n = fine ? 12 : 6;
    drum(p, { x, z, n, r0: 5, r1: 3.9, y0: 0, y1: 10, color: TOWER, top: null });
    drum(p, { x, z, n, r0: 4.3, y0: 10, y1: 11.5, color: BASE, low: shade(BASE, 0.7) });
  }

  // il castello: muri, cortile, beccatelli e merli
  const crown = (x, z, y, n, high, top = true) => {
    for (const f of faces(x, z)) {
      // la fascia in ombra dei beccatelli e il parapetto sporgente coi merli
      p.quad(f(0, y - 2), f(f.span, y - 2), f(f.span, y - 0.2, 0.9), f(0, y - 0.2, 0.9), SHADOW);
      if (fine) for (let k = 0; k < n * 2; k++) pane(p, (u, v, w) => f(u, v, w + (v - y + 2) / 1.8 * 0.9), (k + 0.5) * f.span / (n * 2), f.span / (n * 7), y - 2, y - 0.4, BASE, 0.06);
      p.quad(f(-0.9, y - 0.2, 0.9), f(f.span + 0.9, y - 0.2, 0.9), f(f.span + 0.9, y + 0.9, 0.9), f(-0.9, y + 0.9, 0.9), STONE);
      const step = (f.span + 1.8) / n;
      for (let k = 0; k < (top || fine ? n : 0); k++) {
        const u = -0.9 + k * step + step * 0.18, v = u + step * 0.64, mid = (u + v) / 2, foot = y + 0.9;
        p.quad(f(u, foot, 0.9), f(v, foot, 0.9), f(v, foot + high * (fine ? 0.6 : 1), 0.9), f(u, foot + high * (fine ? 0.6 : 1), 0.9), TOWER);
        if (!fine) continue;
        p.tri(f(u, foot + high * 0.6, 0.9), f(mid, foot + high * 0.6, 0.9), f(u, foot + high, 0.9), TOWER);
        p.tri(f(mid, foot + high * 0.6, 0.9), f(v, foot + high * 0.6, 0.9), f(v, foot + high, 0.9), TOWER);
      }
    }
  };
  const EAVE = G + 19;
  box(p, [-W + 0.8 + CX, W - 0.8 + CX], [G, EAVE], [-D + 0.8 + CZ, D - 0.8 + CZ], STONE, { top: COURT });
  p.quad([CX - 4.2, EAVE + 0.05, CZ + 9.6], [CX + 4.2, EAVE + 0.05, CZ + 9.6], [CX + 4.2, EAVE + 0.05, CZ - 9.6], [CX - 4.2, EAVE + 0.05, CZ - 9.6], "#4e4438");
  crown([CX - W + 0.8, CX + W - 0.8], [CZ - D + 0.8, CZ + D - 0.8], EAVE, fine ? 14 : 5, 1.8);

  const T = 11.6;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = [CX + sx * W, CX + sx * (W - T)].sort((a, b) => a - b), z = [CZ + sz * D, CZ + sz * (D - T)].sort((a, b) => a - b);
    box(p, x, [G, EAVE + 0.3], z, TOWER, { low: shade(TOWER, 0.78), top: null });
    box(p, [x[0] - 0.25, x[1] + 0.25], [G, G + 4], [z[0] - 0.25, z[1] + 0.25], BASE, { low: shade(BASE, 0.72), top: null });
    crown(x, z, EAVE, fine ? 5 : 2, 1.8, false);
    const ix = [x[0] + 0.9, x[1] - 0.9], iz = [z[0] + 0.9, z[1] - 0.9];
    box(p, ix, [EAVE, G + 25], iz, TOWER, { top: COURT });
    crown(ix, iz, G + 25, fine ? 5 : 2, 2.1);
    if (fine) for (const f of faces(ix, iz)) arched(p, f, f.span / 2, 0.8, EAVE + 2, EAVE + 3.6, { seg: 3, color: DARK });
  }

  // finestre e il portale
  const f = faces([CX - W + 0.8, CX + W - 0.8], [CZ - D + 0.8, CZ + D - 0.8]);
  for (const side of f) {
    const n = side.span > 45 ? 6 : 3;
    for (let k = 0; k < (fine ? n : 0); k++) {
      const u = side.span * (0.27 + 0.46 * k / (n - 1));
      arched(p, side, u, 0.7, G + 12.5, G + 14.6, { seg: fine ? 4 : 2, color: DARK });
      if (fine) pane(p, side, u, 0.4, G + 7, G + 8.2, DARK);
    }
  }
  arched(p, f.s, f.s.span / 2, 3.2, G, G + 8, { keen: true, rise: 3.6, seg: fine ? 5 : 2, color: BASE, w: 0.15 });
  arched(p, f.s, f.s.span / 2, 1.5, G, G + 3.4, { seg: fine ? 5 : 2, color: DARK, w: 0.3 });
}, { turned: true });
