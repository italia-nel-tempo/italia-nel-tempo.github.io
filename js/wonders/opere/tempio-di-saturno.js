// Tempio di Saturno: otto colonne di granito isolate sull'alto podio, sei in fila davanti, con la trabeazione chiara iscritta e in
// cima il resto di muro in mattoni.
import { box, column, disc, faces, jitter, pane, plate, prism, shade, work } from "../parts.js";

const STONE = "#a89c88", GREY = "#aa9e90", PINK = "#b08d7c", MARBLE = "#ddd2bc", BRICK = "#8d6a57", DARK = "#5f5446", MOSS = "#7c8452";

export default work("tempio-di-saturno", {
  larghezza_m: 22.5, profondita_m: 8.5, altezza_m: 23.2, colonne_alte_m: 13, colonne: 8, colonne_facciata: 6,
}, (p, fine, m) => {
  const W = m.larghezza_m / 2, D = m.profondita_m / 2, H = m.altezza_m, BASE = 5, TOP = BASE + m.colonne_alte_m, R = 0.82;
  const X = 9.5, FRONT = D - 1.5, BACK = -D + 1.5;
  // il podio di blocchi consumati, con l'erba sul piano
  box(p, [-W + 0.5, W - 0.5], [0, BASE - 0.8], [-D, D - 0.25], STONE, { low: shade(STONE, 0.7), top: MOSS });
  if (fine) for (const [g, n] of [[faces([-W + 0.5, W - 0.5], [-D, D - 0.25]).s, 14], [faces([-W + 0.5, W - 0.5], [-D, D - 0.25]).e, 5],
    [faces([-W + 0.5, W - 0.5], [-D, D - 0.25]).w, 5]]) for (let j = 0; j < 5; j++) for (let k = 0; k < n; k++) {
    const u = g.span * (k + (j % 2 ? 0.75 : 0.25)) / n, y = j * 0.84 + 0.04;
    if (u + g.span / n * 0.45 > g.span || u - g.span / n * 0.45 < 0) continue;
    pane(p, g, u, g.span / n * 0.45, y, y + 0.74, shade(STONE, 0.82 + jitter(j * 31 + k * 7 + n) * 0.38), 0.03);
  }
  const posts = Array.from({ length: m.colonne_facciata }, (_, k) => [-X + 2 * X * k / (m.colonne_facciata - 1), FRONT, GREY])
    .concat([[-X, BACK, PINK], [X, BACK, PINK]]);
  posts.forEach(([x, z, stone], k) => {
    const color = shade(stone, 0.93 + jitter(k * 5 + 2) * 0.14);
    // il pilastro di blocchi sotto ogni colonna sporge dal podio, poi la base chiara
    box(p, [x - 1, x + 1], [0, BASE - 0.4], [z - 1.25, Math.min(D, z + 1.5)], shade(STONE, 1.05), { low: shade(STONE, 0.72) });
    box(p, [x - 0.95, x + 0.95], [BASE - 0.4, BASE + 0.35], [z - 0.95, z + 0.95], shade(MARBLE, 0.9));
    column(p, x, z, { y0: BASE + 0.35, y1: TOP - 0.7, r0: R, r1: R * 0.84, n: fine ? 10 : 4, flute: 1, color });
    if (fine) for (const y of [BASE + 4 + (k % 3), BASE + 8.5 + (k % 2)]) column(p, x, z, { y0: y, y1: y + 0.14, r0: R * 0.99, r1: R * 0.98, n: 10, flute: 1, color: DARK });
    // capitello ionico: abaco e le volute ai quattro angoli
    box(p, [x - 0.95, x + 0.95], [TOP - 0.45, TOP], [z - 0.9, z + 0.9], MARBLE, { low: shade(MARBLE, 0.75) });
    if (!fine) return;
    box(p, [x - 0.75, x + 0.75], [TOP - 0.7, TOP - 0.45], [z - 0.75, z + 0.75], shade(MARBLE, 0.85));
    const front = faces([x - 0.95, x + 0.95], [z - 0.9, z + 0.9]).s;
    for (const u of [0.18, 1.72]) { disc(p, front, u, TOP - 0.62, 0.36, MARBLE, 0.04, 8); disc(p, front, u, TOP - 0.62, 0.13, DARK, 0.08, 6); }
  });
  // trabeazione: davanti e sui due risvolti fino alle colonne di dietro; architrave con l'iscrizione e cornice a mensole
  const beams = [[[-X - 0.8, X + 0.8], [FRONT - 0.75, FRONT + 0.75]], [[-X - 0.8, -X + 0.7], [BACK - 0.75, FRONT - 0.75]],
    [[X - 0.7, X + 0.8], [BACK - 0.75, FRONT - 0.75]]];
  for (const [x, z] of beams) box(p, x, [TOP, TOP + 1.75], z, MARBLE, { low: shade(MARBLE, 0.7) });
  const crown = [[-W, FRONT + 1.35], [W, FRONT + 1.35], [W, BACK - 0.8], [X - 1.3, BACK - 0.8], [X - 1.3, FRONT - 1.3], [-X + 1.3, FRONT - 1.3],
    [-X + 1.3, BACK - 0.8], [-W, BACK - 0.8]];
  prism(p, crown, TOP + 1.75, TOP + 2.5, { color: shade(MARBLE, 0.96), low: shade(MARBLE, 0.72), top: null });
  plate(p, crown, TOP + 2.5, shade(MARBLE, 0.86));
  const f = faces([-X - 0.8, X + 0.8], [BACK, FRONT + 0.75]).s;
  for (let row = 0; row < (fine ? 2 : 1); row++) {
    const y = fine ? TOP + 0.95 - row * 0.65 : TOP + 0.65;
    if (!fine) { pane(p, f, f.span / 2, f.span * 0.4, y, y + 0.45, shade(DARK, 1.2), 0.04); continue; }
    for (let u = 2.6 + row * 0.5, i = row * 2; u < f.span - 2.6 - row * 0.5; u += 0.52, i++) if (i % 8) pane(p, f, u, 0.15, y, y + 0.42, DARK, 0.04);
  }
  if (fine) {
    const teeth = faces([-W, W], [BACK, FRONT + 1.35]).s;
    for (let u = 0.6; u < teeth.span; u += 1.15) pane(p, teeth, u, 0.24, TOP + 1.8, TOP + 2.1, DARK, 0.04);
    for (const s of [-1, 1]) box(p, [s * W - 1.1 * (s > 0), s * W + 1.1 * (s < 0)], [TOP + 2.5, TOP + 3.15], [FRONT + 0.2, FRONT + 1.3], shade(MARBLE, 0.9));
  }
  // il muro in mattoni rimasto sul frontone: una fascia bassa e il blocco centrale
  box(p, [-7.4, 9.4], [TOP + 2.5, TOP + 3], [FRONT - 0.9, FRONT + 0.7], BRICK, { low: shade(BRICK, 0.75) });
  box(p, [-3.5, 3.7], [TOP + 3, H - 0.6], [FRONT - 0.9, FRONT + 0.6], BRICK, { low: shade(BRICK, 0.85), top: shade(BRICK, 1.15) });
  box(p, [-1.2, 0.8], [H - 0.6, H], [FRONT - 0.7, FRONT + 0.5], shade(STONE, 0.9));
}, { turned: true });
