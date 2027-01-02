// palazzo-della-civilta-italiana: il cubo di travertino con la griglia di archi profondi, 9 per fila su 6 file in tutte le
// facciate, alto sul basamento a gradoni coi quattro Dioscuri agli angoli. Le regole di WORKS (works.js). Il fronte con la
// scalinata guarda +z. I pezzi comuni sono in parts.js.
import { arcade, box, drum, faces, light, moved, pane, plate, shade, work } from "../parts.js";

export default work("palazzo-della-civilta-italiana", {
  lato_m: 51.6, basamento_m: 91.6, altezza_m: 68, facciata_m: 57.75, archi_per_fila: 9, file: 6,
}, (p, fine, m) => {
  const STONE = "#ece4d2", RECESS = "#c6baa2", GLASS = "#585955", BASE = "#c9bfac", STEP = "#d8cfbc", GREY = "#9b9388", WHITE = "#f3efe6";
  const L = m.lato_m / 2, B = m.basamento_m / 2, y0 = m.altezza_m - m.facciata_m, top = m.altezza_m;
  const attic = 9.2, storey = (m.facciata_m - attic) / m.file, margin = 1.5, deep = 1.4;

  // --- il basamento con la scalinata davanti -------------------------------------------------------------------------
  const front = B - 17;
  box(p, [-B, B], [0, y0], [-B, front], BASE, { low: shade(BASE, 0.78), top: STEP });
  const steps = fine ? 12 : 2;
  for (let k = 0; k < steps; k++) {
    const a = B - 17 * k / steps, b = B - 17 * (k + 1) / steps, low = y0 * k / steps, y = y0 * (k + 1) / steps;
    p.quad([-B, low, a], [B, low, a], [B, y, a], [-B, y, a], BASE);
    p.quad([-B, y, a], [B, y, a], [B, y, b], [-B, y, b], STEP);
    for (const x of [-B, B]) p.quad([x, 0, a], [x, 0, b], [x, y, b], [x, y, a], shade(BASE, 0.9));
  }

  // --- le quattro facciate -------------------------------------------------------------------------------------------
  faces([-L, L], [-L, L]).forEach((f, side) => {
    const bay = (f.span - 2 * margin) / m.archi_per_fila, half = bay * 0.37;
    for (let row = 0; row < m.file; row++) {
      const a = y0 + row * storey, spring = a + storey * 0.62;
      if (fine) {
        arcade(p, f, { u0: margin, u1: f.span - margin, n: m.archi_per_fila, y0: a, y1: a + storey, open: 0.74, sill: a + 0.5, spring, rise: half, seg: 4,
          depth: deep, color: STONE, low: shade(STONE, 0.96), dark: RECESS, jamb: shade(STONE, 0.74), floor: shade(STONE, 0.85) });
        // la vetrata in fondo alla loggia
        for (let k = 0; k < m.archi_per_fila; k++) light(p, f, margin + (k + 0.5) * bay, half * 0.5, a + 0.5, spring - 1.3, { seg: 3, color: GLASS, w: 0.08 - deep });
      } else {
        for (let k = 0; k < m.archi_per_fila; k++) pane(p, f, margin + (k + 0.5) * bay, half, a + 0.5, spring + half * 0.8, "#887e6c", 0.1);
      }
    }
    // i cantonali pieni e l'attico con l'iscrizione su tre righe
    const skin = (u0, u1, ya, yb) => p.quad(f(u0, ya), f(u1, ya), f(u1, yb), f(u0, yb), STONE);
    skin(0, fine ? margin : f.span, y0, fine ? top - attic : top);
    if (fine) {
      skin(f.span - margin, f.span, y0, top - attic);
      skin(0, f.span, top - attic, top);
      for (let k = 0; k < 3; k++) pane(p, f, f.span / 2, f.span * (0.25 - k * 0.012), top - 3.4 - k * 1.7, top - 2.6 - k * 1.7, "#8f8575", 0.08);
      // le statue sotto gli archi del piano terra: 6 sul fronte e sul retro, 8 sui fianchi
      const spots = side % 2 ? [0, 1, 2, 3, 5, 6, 7, 8] : [0, 1, 2, 6, 7, 8];
      for (const k of spots) {
        const [x, , z] = f(margin + (k + 0.5) * bay, 0, -0.4);
        drum(p, { x, z, n: 4, r0: 0.75, r1: 0.25, y0: y0 + 0.5, y1: y0 + 4.2, color: WHITE });
      }
    }
  });
  // il tetto piano, dentro il parapetto
  plate(p, [[-L, L], [L, L], [L, -L], [-L, -L]], top, "#d9d1bf");

  // --- i quattro Dioscuri col cavallo, sui loro piedistalli agli angoli ------------------------------------------------
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const x = sx * (B - 10), z = sz > 0 ? front - 4 : -B + 6;
    box(p, [x - 3.5, x + 3.5], [y0, y0 + 4], [z - 2.5, z + 2.5], GREY);
    p.within(moved(x, y0 + 4, z), () => {
      const b = (xs, ys, zs) => box(p, xs, ys, zs, WHITE, { low: shade(WHITE, 0.8) });
      b([-1, 1], [3, 5.6], [-2.4, 1.4]);
      if (!fine) return b([-0.6, 0.6], [0, 8], [0.4, 1.8]);
      b([-0.9, -0.3], [0, 3], [-2.2, -1.6]); b([0.3, 0.9], [0, 3], [-2.2, -1.6]);
      b([-0.6, 0.6], [4.6, 8], [0.8, 2]); b([-0.45, 0.45], [7.2, 8.4], [1.6, 3]);   // cavallo che s'impenna
      const man = sx * 2;
      drum(p, { x: man, z: 0.4, n: 5, r0: 0.7, r1: 0.55, y0: 0, y1: 6, color: WHITE });
      drum(p, { x: man, z: 0.4, n: 4, r0: 0.55, r1: 0, y0: 6, y1: 7.6, color: WHITE });
    });
  }
}, { turned: true });
