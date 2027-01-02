// torre-dell-elefante: il modello proprio dell'opera, le regole di WORKS (works.js). I pezzi comuni sono in parts.js.
import {
  TAU, WINDOW, WOOD, arcade, band, box, faces, jitter, lightTorri, line, mix, moved, pane, plate, profile, round,
  shade, sweep, wall, work,
} from "../parts.js";


// Torre dell'Elefante: tre muri di calcare bianco e il quarto lato aperto, coi solai di legno a vista; sotto, il fornice della porta;
// sul lato opposto i due corpi sfalsati, la saracinesca e l'elefantino sulla sua mensola. Il lato aperto guarda a sud.
export default work("torre-dell-elefante", {
  altezza_m: 30, altezza_torrino_m: 35, piani: 4, lati_in_pietra: 3, larghezza_m: 16.2, profondita_m: 14,
}, (p, fine, m) => {
  const LIME = "#efe3c6", WARM = "#d3bd94", WOOD = "#7d4d3a", DECK = "#a07355", H = m.altezza_m, X = m.larghezza_m / 2, Z = m.profondita_m / 2, T = 3.4, OPEN = 9.4;
  p.within(moved(0, 0, 0, 0.42), () => {
    plate(p, Array.from({ length: fine ? 20 : 10 }, (_, k, n = fine ? 20 : 10) => [12 * Math.sin(k / n * TAU), 12 * Math.cos(k / n * TAU)]), 0, "#c4b594");
    // muro a corsi di conci dal colore appena diverso
    const ashlar = (f, y0, y1, seed) => {
      const rows = fine ? Math.max(1, Math.round((y1 - y0) / 1.7)) : 1, cols = fine ? Math.max(1, Math.round(f.span / 2.2)) : 1;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const [a, b] = [j, j + 1].map(v => y0 + (y1 - y0) * v / rows), v = jitter(seed * 31 + j * 7 + i * 3), c = fine ? shade(mix(LIME, WARM, v * 0.5), 0.84 + 0.16 * Math.min(1, a / 14)) : LIME;
        sweep(p, f, { u0: f.span * i / cols, u1: f.span * (i + 1) / cols, profile: [[0, a], [0, b]], colors: [fine ? c : [y0 ? LIME : shade(LIME, 0.8), LIME]] });
      }
    };
    const STEP = 3.1, SPLIT = X - 7.7;       // il corpo a est sporge di STEP verso nord
    const plan = [[-X, Z], [-X, -Z + STEP], [SPLIT, -Z + STEP], [SPLIT, -Z], [X, -Z], [X, Z]];
    const outer = [line(plan[5], plan[4]), line(plan[4], plan[3]), line(plan[3], plan[2]), line(plan[2], plan[1]), line(plan[1], plan[0])];
    outer.forEach((f, k) => ashlar(f, 0, H, k + 1));
    // lato aperto: il fornice in basso, sopra le testate dei due muri e i piani di legno
    const south = line([-X, Z], [X, Z]), gate = { y0: 0, y1: OPEN, open: 0.27, sill: 0.15, spring: 4.4, rise: 2.2, seg: fine ? 8 : 4, depth: 6, color: LIME, low: shade(LIME, 0.8) };
    arcade(p, south, { n: 1, ...gate });
    for (const [a, b] of [[-X, -X + T], [X - T, X]]) ashlar(line([a, Z], [b, Z]), OPEN, H, a + 40);
    const inX = X - T, back = -Z + STEP + T, room = [line([-inX, Z], [-inX, back]), line([inX, back], [-inX, back]), line([inX, Z], [inX, back])];
    const storey = (H - 0.8 - OPEN) / m.piani;
    room.forEach((f, k) => wall(p, f, { y0: OPEN, y1: H, color: shade(WARM, k === 1 ? 0.86 : 0.78), low: shade(WARM, 0.62) }));
    const deck = (y, z) => p.quad([-inX, y, z], [inX, y, z], [inX, y, back], [-inX, y, back], [DECK, DECK, shade(DECK, 0.5), shade(DECK, 0.5)]);
    deck(OPEN, Z);
    for (let k = 0; k < m.piani; k++) {
      const y = OPEN + k * storey, up = y + storey;
      // il solaio sopra: tavolato, travetti in vista e la trave di bordo
      if (k + 1 < m.piani) deck(up, Z - 0.5); else plate(p, [[-inX, Z - 0.5], [inX, Z - 0.5], [inX, back], [-inX, back]], up, DECK);
      box(p, [-inX, inX], [up - 0.55, up], [Z - 0.9, Z - 0.4], WOOD);
      if (!fine) continue;
      p.quad([-inX, up - 0.5, back + 0.05], [inX, up - 0.5, back + 0.05], [inX, up - 1.6, back + 0.05], [-inX, up - 1.6, back + 0.05], "#5b3a2c");
      for (let i = 0; i < 7; i++) { const x = -inX + (i + 0.5) * 2 * inX / 7; box(p, [x - 0.14, x + 0.14], [up - 0.9, up - 0.5], [back, Z - 0.6], shade(WOOD, 0.8)); }
      for (const x of [-inX + 0.2, 0.3, inX - 0.2]) box(p, [x - 0.2, x + 0.2], [y, up - 0.5], [Z - 0.85, Z - 0.45], WOOD);
      for (const v of [0.6, 1.1]) box(p, [-inX, inX], [y + v - 0.07, y + v + 0.07], [Z - 0.35, Z - 0.22], shade(WOOD, 1.25));
      for (let i = 0; i < 9; i++) { const x = -inX + (i + 0.5) * 2 * inX / 9; box(p, [x - 0.06, x + 0.06], [y, y + 1.1], [Z - 0.35, Z - 0.22], shade(WOOD, 1.1)); }
      p.quad([1.2, y, 1.6], [1.2, y, 2.6], [4.2, up, 2.6], [4.2, up, 1.6], shade(WOOD, 1.15));      // la scala
      pane(p, room[1], 2.4 + (k % 2) * 3, 0.35, y + 1.4, y + 3, "#efe6d0");
    }
    // coronamento: il piano dei muri, le mensole rimaste, il torrino
    const rim = [[-X, Z], [-X, -Z + STEP], [SPLIT, -Z + STEP], [SPLIT, -Z], [X, -Z], [X, Z], [inX, Z], [inX, back], [-inX, back], [-inX, Z]];
    plate(p, rim, H, "#f6ecd3");
    if (fine) {
      outer.forEach((f, k) => {
        const n = [8, 4, 1, 5, 6][k];
        for (let i = 0; i <= n; i++) { const u = 0.4 + (f.span - 0.8) * i / n; for (const [d, a] of [[1.1, H - 0.9], [0.6, H - 1.6]]) {
          p.quad(f(u - 0.24, a, d), f(u + 0.24, a, d), f(u + 0.24, a + 0.7, d), f(u - 0.24, a + 0.7, d), WARM);
          p.quad(f(u - 0.24, a + 0.7, d), f(u + 0.24, a + 0.7, d), f(u + 0.24, a + 0.7, 0), f(u - 0.24, a + 0.7, 0), LIME);
          for (const e of [-0.24, 0.24]) p.quad(f(u + e, a, d), f(u + e, a + 0.7, d), f(u + e, a + 0.7, 0), f(u + e, a, 0), shade(WARM, 0.75));
        } }
        for (const [u, y] of [[0.3, 9], [0.62, 15], [0.4, 22]]) if (k !== 2) pane(p, f, f.span * u, 0.11, y, y + 2, WINDOW);
      });
      for (const y of [H + 0.55, H + 1.05]) for (const f of [line([-inX, Z - 0.3], [inX, Z - 0.3])]) pane(p, f, f.span / 2, f.span / 2, y - 0.07, y + 0.07, WOOD, 0);
      for (let i = 0; i <= 6; i++) { const x = -inX + 0.1 + i * (2 * inX - 0.2) / 6; box(p, [x - 0.07, x + 0.07], [H - 0.8, H + 1.1], [Z - 0.37, Z - 0.23], WOOD); }
      for (const f of faces([X - 5.2, X - 1.9], [-Z + 0.5, -Z + 3.9])) band(p, f,
        { u0: -0.25, u1: f.span + 0.25, y0: m.altezza_torrino_m - 0.7, y1: m.altezza_torrino_m - 0.3, out: 0.25, color: LIME });
    }
    box(p, [X - 5.2, X - 1.9], [H, m.altezza_torrino_m], [-Z + 0.5, -Z + 3.9], LIME, { low: shade(LIME, 0.86), top: "#e4d6b4" });
    if (fine) { const f = line([X - 5.2, -Z + 3.9], [X - 1.9, -Z + 3.9]); lightTorri(p, f, 1.6, 0.55, H, H + 2, {}); }
    // lato verso il borgo: il fornice altissimo con la saracinesca, l'elefantino
    const north = outer[3], u = 1.6 + 0.6;
    lightTorri(p, north, u, 1.7, 0, 11.4, { seg: fine ? 6 : 3, color: shade(WARM, 0.62) });
    lightTorri(p, north, u, 1.6, 0, 4.4, { seg: fine ? 6 : 3, w: 0.2 });
    pane(p, north, u, 1.6, 6.2, 11, "#7a4a3f", 0.24);
    if (fine) {
      const f = outer[1], [ex, , ez] = f(f.span - 1.2, 0, 0.8);
      p.within(moved(ex, 9, ez, TAU / 2), () => {
        box(p, [-0.9, 0.9], [-0.6, 0], [-0.7, 0.7], WARM);
        box(p, [-0.75, 0.6], [0.45, 1.25], [-0.36, 0.36], "#fbf4e2");
        for (const x of [-0.65, 0.3]) for (const z of [-0.32, 0.1]) box(p, [x, x + 0.25], [0, 0.5], [z, z + 0.22], "#e6dcc4");
        box(p, [0.55, 1.05], [0.7, 1.4], [-0.26, 0.26], "#fbf4e2");
        box(p, [1, 1.2], [0.1, 1], [-0.1, 0.1], "#e6dcc4");
      });
    }
  });
}, { turned: true });
