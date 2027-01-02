// tempio-di-nettuno-a-paestum: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import { STONE, beam, box, column, doric, jitter, moved, shade, steps, work } from "../parts.js";


// Tempio di Nettuno a Paestum: lungo e basso sul prato, colonne grosse e fitte, trabeazione intera su tutti i lati, senza tetto;
// dentro, senza muri, due file di sette colonne su due ordini. Girato per mostrare il fianco di quattordici colonne.
export default work("tempio-di-nettuno-a-paestum", {
  lunghezza_m: 59.9, larghezza_m: 24.3, colonne_fronte: 6, colonne_fianco: 14, altezza_colonne_m: 8.88, diametro_colonne_m: 2.09,
  gradini: 3, colonne_per_fila_interna: 7, ordini_interni: 2,
}, (p, fine, m) => {
  const STONE = "#e6c89e", INNER = "#f2dab4";
  p.within(moved(0, 0, 0, 0.3), () => {
    const S = doric(p, fine, { L: m.lunghezza_m, W: m.larghezza_m, nx: m.colonne_fianco, nz: m.colonne_fronte, steps: m.gradini, step: 0.5, tread: 0.5,
      h: m.altezza_colonne_m, r0: m.diametro_colonne_m / 2, r1: 0.775, beam: [1.2, 1.7, 1], gable: 3.4, stone: STONE, flutes: 12 });
    // cella senza muri: ne resta il filo di base, scuro; in piedi le ante, le due colonne ai capi e le due file interne
    const [cx, cz] = [22.6, 6.7], n = m.colonne_per_fila_interna, y1 = S + 0.5 + 6.05, y2 = y1 + 0.9, y3 = y2 + 3.3, FLOOR = shade(STONE, 0.5);
    box(p, [-cx + 1, cx - 1], [S, S + 0.5], [-cz + 0.5, cz - 0.5], FLOOR, { top: FLOOR });
    if (fine) for (const s of [-1, 1]) for (let k = 0; k < 9; k++) {
      const [a, b] = [k, k + 1].map(v => -cx + 2 * cx * v / 9);
      box(p, [a, b], [S, S + 0.55 + jitter(k * 5 + s) * 0.45], [s * cz - 0.55, s * cz + 0.55], shade(STONE, 0.82));
    }
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) box(p, [s * cx - 1, s * cx + 1], [S, S + 8.6], [q * cz - 0.6, q * cz + 0.6], STONE);
      for (const q of [-1, 1]) column(p, s * cx, q * 2.3, { y0: S, y1: S + 8.6, r0: 0.95, r1: 0.72, n: fine ? 10 : 4, flute: fine ? 0.78 : 1, cap: fine ? [1.15, 0.5,
        0.4] : null, color: STONE });
      box(p, [s * cx - 0.75, s * cx + 0.75], [S + 8.6, S + 10], [-cz - 0.6, cz + 0.6], STONE);
      box(p, [-15.5, 15.5], [y1, y2], [s * 2.6 - 0.55, s * 2.6 + 0.55], INNER);
      for (let k = 0; k < n; k++) {
        const x = -14.7 + 29.4 * k / (n - 1);
        column(p, x, s * 2.6, { y0: S + 0.5, y1, r0: 0.72, r1: 0.52, n: fine ? 10 : 3, flute: fine ? 0.8 : 1, cap: fine ? [0.85, 0.3, 0.3] : null, color: INNER });
        if (k > 0 && k < n - 1 && (fine || k % 2)) column(p, x, s * 2.6, { y0: y2, y1: y3, r0: 0.47, r1: 0.36, n: fine ? 8 : 3, flute: fine ? 0.8 : 1, cap: fine ? [0.55,
          0.2, 0.2] : null, color: INNER });
      }
      box(p, [-10.4, 10.4], [y3, y3 + 0.7], [s * 2.6 - 0.4, s * 2.6 + 0.4], INNER);
    }
  });
}, { turned: true });
