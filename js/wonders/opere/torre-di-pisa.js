// torre-di-pisa: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  GRASS, TAU, arcade, at, band, columns, drum, leaning, moved, plate, profile, ring, round, sides, sweep, wall, work,
} from "../parts.js";


// Torre di Pisa: piano terreno ad arcate cieche, sei loggiati, cella campanaria più stretta. La torre vera pende verso
// sud; il modello è girato di un quarto e pende verso destra nella vista predefinita.
export default work("torre-di-pisa", {
  altezza_m: 55.86, diametro_base_m: 15.484, inclinazione_gradi: 3.97, loggiati: 6, altezza_loggiato_m: 5.82,
  colonne_per_loggiato: 30, arcate_cieche: 15, diametro_cella_m: 12.85, altezza_cella_m: 8.57,
}, (p, fine, m) => {
  const MARBLE = "#f4eee0", GREY = "#b9b6ae", SHADE = "#8f887c", R = m.diametro_base_m / 2, H = m.altezza_m;
  const h = m.altezza_loggiato_m, G = H - m.altezza_cella_m - m.loggiati * h, CORE = R - 1.75, LEDGE = R + 0.42, n = fine ? 30 : 12;
  // prato e catino di marmo attorno alla base
  plate(p, round(14, 14, fine ? 24 : 12), 0.2, GRASS);
  drum(p, { n: fine ? 24 : 12, r0: 11, y0: 0.2, y1: 0.7, color: "#d9d0bd", top: "#e3dbc9" });
  const aside = moved(0, 0, 0, TAU / 4), lean = leaning(m.inclinazione_gradi);
  // il piede della torre sprofonda nel catino dal lato verso cui pende: lì si ferma al fondo
  p.within(at => { const [x, y, z] = aside(lean(at)); return [x, Math.max(0, y), z]; }, () => {
    const base = ring(R - 0.7), tier = ring(R);
    drum(p, { n: fine ? 30 : 12, r0: R + 0.5, r1: R + 0.3, y0: 0, y1: 1.6, color: "#d5ccba" });
    if (fine) {
      arcade(p, base, { n: m.arcate_cieche, y0: 1.6, y1: G - 0.6, open: 0.8, spring: G * 0.63, rise: 1.25, seg: 6, depth: 0.4, color: MARBLE,
        dark: "#aaa08f", jamb: GREY });
      columns(p, base, { n: m.arcate_cieche, y0: 1.6, y1: G * 0.64, r: 0.5, w: 0.15, sides: 5, color: MARBLE, low: "#cfc7b8" });
      for (let k = 0; k < m.arcate_cieche; k++) {   // losanghe grigie negli archi
        const u = (k + 0.5) / m.arcate_cieche, y = G * 0.61;
        p.quad(base(u - 0.009, y, -0.3), base(u, y - 0.8, -0.3), base(u + 0.009, y, -0.3), base(u, y + 0.8, -0.3), "#7f8486");
      }
    } else wall(p, base, { n, y0: 1.6, y1: G - 0.6, color: "#e6dfd0" });
    const floor = y => sweep(p, ring(0), { n, profile: [[LEDGE, y - 0.62], [LEDGE, y], [CORE, y]], colors: [MARBLE, "#dcd4c4"] });
    floor(G);
    for (let k = 0; k < m.loggiati; k++) {
      const y = G + k * h;
      if (!fine) { sweep(p, ring(R - 0.35), { n, profile: [[0, y], [0, y + h - 0.62]], colors: [["#d6cebf", "#aaa294"]] }); floor(y + h); continue; }
      wall(p, ring(CORE), { n: 15, y0: y, y1: y + h - 0.6, color: "#a39b8d", low: "#dad2c3" });
      columns(p, tier, { n: m.colonne_per_loggiato, y0: y, y1: y + 3.75, r: 0.3, w: -0.32, sides: 4, color: "#fffaf0", low: "#e4dccd" });
      arcade(p, tier, { n: m.colonne_per_loggiato, y0: y + 3.6, y1: y + h - 0.6, open: 0.7, spring: y + 3.6, rise: 0.75, w: -0.05, color: MARBLE, low: MARBLE, dark: SHADE });
      floor(y + h);
    }
    // cella campanaria: sei fornici con le campane fra lesene, aperta in cima
    const y = G + m.loggiati * h, cell = ring(m.diametro_cella_m / 2);
    if (fine) {
      arcade(p, cell, { n: 6, y0: y, y1: H - 0.9, open: 0.4, sill: y + 0.4, spring: y + 4.6, rise: 1.35, seg: 6, depth: 1.5, color: MARBLE, dark: "#4b443c" });
      arcade(p, cell, { u0: 1 / 12, u1: 13 / 12, n: 6, y0: y + 4.6, y1: H - 0.9, open: 0.16,
        sill: y + 4.6, spring: y + 5.8, rise: 0.5, w: 0.04, color: MARBLE, low: MARBLE, dark: SHADE });
      columns(p, cell, { u0: 1 / 24, u1: 25 / 24, n: 12, y0: y, y1: H - 0.9, r: 0.42, sides: 4, color: "#fffaf0" });
      band(p, ring(m.diametro_cella_m / 2), { n: 24, y0: H - 0.9, y1: H, out: 0.5, color: MARBLE });
      for (let k = 0; k < 6; k++) {
        const [x, , z] = cell((k + 0.5) / 6, 0, -0.4);
        drum(p, { x, z, n: 6, r0: 0.95, r1: 0.45, y0: y + 2.3, y1: y + 4.1, color: "#6d8272", top: "#6d8272" });
      }
    } else arcade(p, cell, { n: 12, y0: y, y1: H, open: 0.7, sill: y + 0.6, spring: y + 5.4, color: MARBLE, dark: SHADE, skip: k => k % 2 });
    sweep(p, cell, { n: fine ? 24 : 12, profile: [[0, H], [-1.5, H], [-1.5, H - 2.4]], colors: ["#e9e1d1", [SHADE, "#5c554b"]] });
    plate(p, round(m.diametro_cella_m / 2 - 1.5, m.diametro_cella_m / 2 - 1.5, 12), H - 2.4, "#a79d8c");
  });
}, { turned: true });
