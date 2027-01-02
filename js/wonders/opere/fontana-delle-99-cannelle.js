// fontana-delle-99-cannelle: all'Aquila, il cortile trapezoidale chiuso su tre lati dai muri a scacchi bianchi e rosa, la fila
// dei mascheroni da cui scende l'acqua e le vasche di pietra. Le regole di WORKS (works.js). Fronte verso +z (il lato
// aperto). I pezzi comuni sono in parts.js.
import { ball, box, line, mix, plate, shade, jitter, work } from "../parts.js";

export default work("fontana-delle-99-cannelle", {
  parete_fondo_m: 27.6, larghezza_m: 35, profondita_m: 33, altezza_m: 11, mascheroni: 93, cannelle_singole: 6,
}, (p, fine, m) => {
  const WHITE = "#eee3d2", PINK = "#dd9676", STONE = "#d8d0c0", HEAD = "#f6f1e4", SPOUT = "#8a6a3a", WATERS = "#5b8a90", COBBLE = "#a9a69c", LINE = "#d5d1c6";
  const HIGH = 7, T = 1;
  // i quattro angoli del cortile: aperto fra D e A
  const OZ = 2.25, A = [6.2, 14 + OZ], B = [16.7, -14 + OZ], C = [-10.9, -14 + OZ], D = [-16.7, 0.8 + OZ];
  const [X, Z] = [m.larghezza_m / 2, m.profondita_m / 2];

  // il selciato, col disegno chiaro
  plate(p, [A, B, C, D], 0, COBBLE);
  const inner = k => [A, B, C, D].map(([x, z]) => [x * k, OZ + (z - OZ) * k]);
  for (const k of [0.66, 0.34]) {
    const o = inner(k), i = inner(k - 0.035);
    for (let j = 0; j < 4; j++) {
      const n = (j + 1) % 4;
      p.quad([o[j][0], 0.04, o[j][1]], [o[n][0], 0.04, o[n][1]], [i[n][0], 0.04, i[n][1]], [i[j][0], 0.04, i[j][1]], LINE);
    }
  }

  // il terrapieno dietro il muro di fondo, con gli alberi
  p.land(() => {
    box(p, [-X + 5, X - 0.4], [0, HIGH - 0.6], [-Z, C[1] - T], "#6c7044", { top: "#6f8546" });
    // chiome tonde: [x, cima, raggio]
    const trees = [[-10, 10, 2.4], [-4.5, 9.2, 2.1], [1, m.altezza_m, 2.6], [7, 9.4, 2.2], [13, 10.2, 2.4]];
    for (const [x, high, r] of trees) ball(p, [x, high - r, -Z + r + 0.1], r, mix("#46692f", "#6a8a45", jitter(x)), fine ? 8 : 5);
  });

  // i tre muri: scacchi, cornice, fascia dei mascheroni e vasca
  const sides = [[line(D, C), 20, 1], [line(C, B), 35, 4], [line(B, A), 38, 1]];
  sides.forEach(([f, heads], s) => {
    const L = f.span;
    const strip = (y0, y1, w, color, u0 = 0, u1 = L) => p.quad(f(u0, y0, w), f(u1, y0, w), f(u1, y1, w), f(u0, y1, w), color);
    // dentro il filo = faccia sul cortile (w = 0), lo spessore va verso fuori
    strip(0, HIGH, 0, WHITE);
    strip(0, HIGH, -T, shade(STONE, 0.85));
    p.quad(f(0, HIGH, 0), f(L, HIGH, 0), f(L, HIGH, -T), f(0, HIGH, -T), STONE);
    for (const u of [0, L]) p.quad(f(u, 0, 0), f(u, 0, -T), f(u, HIGH, -T), f(u, HIGH, 0), shade(WHITE, 0.85));
    const cell = fine ? 0.55 : 1.15, cols = Math.round(L / cell), rows = fine ? 6 : 3, step = L / cols, tall = (HIGH - 0.5 - 2.2) / rows;
    for (let i = 0; i < cols; i++) for (let j = i % 2; j < rows; j += 2) {
      strip(2.2 + j * tall, 2.2 + (j + 1) * tall, 0.03, mix(PINK, WHITE, jitter(i * 7 + j * 13 + s) * 0.35), i * step, (i + 1) * step);
    }
    strip(HIGH - 0.5, HIGH - 0.15, 0.12, shade(PINK, 1.12));
    strip(HIGH - 0.15, HIGH, 0.18, HEAD);
    strip(1.35, 2.05, 0.06, shade(PINK, 0.85));
    strip(2.05, 2.2, 0.2, HEAD);
    // vasca: acqua, bordo di pietra
    const from = s === 0 ? 0 : 0.9, to = s === 2 ? L : L - 0.9;
    p.quad(f(from, 0.6, 0), f(to, 0.6, 0), f(to, 0.6, 1.3), f(from, 0.6, 1.3), WATERS);
    strip(0, 0.85, 1.6, STONE, from, to);
    p.quad(f(from, 0.85, 1.6), f(to, 0.85, 1.6), f(to, 0.85, 1.3), f(from, 0.85, 1.3), HEAD);
    // i mascheroni con l'acqua che cade
    const n = fine ? heads : Math.round(heads / 4);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) * L / n, half = 0.22;
      if (!fine) { strip(1.45, 1.95, 0.25, HEAD, u - half, u + half); continue; }
      strip(1.45, 1.95, 0.32, HEAD, u - half, u + half);
      p.quad(f(u - half, 1.95, 0.06), f(u + half, 1.95, 0.06), f(u + half, 1.95, 0.32), f(u - half, 1.95, 0.32), STONE);
      p.tri(f(u - 0.06, 1.55, 0.34), f(u + 0.06, 1.55, 0.34), f(u, 0.65, 0.9), "#a9c9cd");
    }
    // le cannelle singole, poco sotto il parapetto del lato destro
    for (let k = 0; fine && s === 2 && k < m.cannelle_singole; k++) {
      const u = (k + 0.5) * L / m.cannelle_singole;
      p.quad(f(u - 0.14, HIGH - 1, 0.1), f(u + 0.14, HIGH - 1, 0.1), f(u + 0.14, HIGH - 0.7, 0.1), f(u - 0.14, HIGH - 0.7, 0.1), SPOUT);
    }
  });
  // lo stemma al centro del muro di fondo
  const back = sides[1][0], mid = back.span / 2;
  p.quad(back(mid - 0.5, 4.6, 0.1), back(mid + 0.5, 4.6, 0.1), back(mid + 0.5, 5.8, 0.1), back(mid - 0.5, 5.8, 0.1), STONE);
}, { turned: true });
