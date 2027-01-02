// fontana-fraterna: la loggia di pietra bianca coi sei archi tondi su colonnine sopra il parapetto con le lastre scolpite, la
// fila dei dodici archetti in alto, l'arco sul fianco e i due gradini davanti. Fronte verso +z. I pezzi sono in parts.js.
import { bow, box, column, disc, ghiera, light, line, pane, plate, shade, slab, work, WATER } from "../parts.js";

export default work("fontana-fraterna", {
  lunghezza_m: 8, larghezza_m: 8, profondita_m: 3.4, altezza_m: 4.5, archi: 6, archetti: 12,
}, (p, fine, m) => {
  const STONE = "#e4d9bd", TRIM = "#f3ecd8", SHADE = "#a89a7c", DARK = "#5b5143", STEP = "#c9c4b6";
  const X = m.lunghezza_m / 2, Z = m.profondita_m / 2;
  const BACK = -Z, FRONT = -Z + 1.8, G = 0.32, SILL = 1.4, SPRING = 2.75, TOP = m.altezza_m, PIER = 0.5;

  // i due gradini bassi davanti
  box(p, [-X, X], [0, 0.16], [FRONT - 0.2, Z], STEP, { low: shade(STEP, 0.8) });
  box(p, [-X + 0.35, X - 0.6], [0.16, G], [FRONT - 0.2, Z - 0.65], shade(STEP, 1.06));
  box(p, [-X, X], [0, G], [BACK, FRONT], STEP, { top: shade(STEP, 0.9) });

  // il parapetto con le lastre scolpite e la vasca
  box(p, [-X, X], [G, SILL], [FRONT - 0.4, FRONT], STONE, { low: shade(STONE, 0.78), top: TRIM });
  const front = line([-X, FRONT], [X, FRONT]);
  if (fine) {
    for (const u of [1.35, 2.5, 5.55, 6.7]) pane(p, front, u, 0.035, G, SILL, SHADE, 0.03);
    pane(p, front, X, 1.05, G + 0.12, SILL - 0.08, TRIM, 0.03);
    for (const s of [-1, 1]) {                           // i due delfini e il fiore
      p.tri(front(X + s * 1, G + 0.15, 0.06), front(X + s * 0.06, SILL - 0.14, 0.06), front(X + s * 0.86, G + 0.15, 0.06), SHADE);
      p.tri(front(X + s * 0.75, SILL - 0.3, 0.07), front(X + s * 0.25, SILL - 0.2, 0.07), front(X + s * 0.4, SILL - 0.52, 0.07), SHADE);
    }
    disc(p, front, X, G + 0.4, 0.22, SHADE, 0.08);
  }
  plate(p, [[-X + PIER, FRONT - 0.4], [X - PIER, FRONT - 0.4], [X - PIER, BACK + 0.4], [-X + PIER, BACK + 0.4]], SILL - 0.25, WATER);

  // il muro di fondo con le cannelle, il muro di dietro e il filare di mattoni sullo spigolo
  box(p, [-X, X], [G, TOP - 0.25], [BACK, BACK + 0.4], STONE, { low: shade(STONE, 0.75) });
  const inner = line([-X, BACK + 0.4], [X, BACK + 0.4]);
  pane(p, inner, X, X - PIER, SILL - 0.25, SPRING + 0.5, shade(STONE, 0.62), 0.02);
  for (let k = 0; k < m.archi; k++) {
    const u = PIER + (k + 0.5) * (m.lunghezza_m - 2 * PIER) / m.archi;
    pane(p, inner, u, 0.05, SILL + 0.35, SILL + 0.47, DARK, 0.05);
    if (fine) pane(p, inner, u, 0.02, SILL - 0.25, SILL + 0.36, "#b5c8cf", 0.09);
  }

  // i sei archi: la parte alta è una lastra intagliata, sotto stanno le colonnine coi capitelli
  const step = (m.lunghezza_m - 2 * PIER) / m.archi, half = step * 0.42;
  const edge = [[-X, SPRING]];
  for (let k = 0; k < m.archi; k++) edge.push(...bow(-X + PIER + (k + 0.5) * step, half, SPRING, half, fine ? 10 : 5));
  edge.push([X, SPRING], [X, TOP - 0.25], [-X, TOP - 0.25]);
  slab(p, { outline: edge, z: [FRONT - 0.32, FRONT], color: STONE, reveal: shade(STONE, 0.7), cut: (a, b) => a[1] < TOP - 1 && b[1] < TOP - 1 });
  if (fine) for (let k = 0; k < m.archi; k++) ghiera(p, front, PIER + (k + 0.5) * step, half, SPRING, { seg: 10, edge: 0.14, color: TRIM, w: 0.04 });
  for (let k = 1; k < m.archi; k++) {
    const x = -X + PIER + k * step;
    for (const dx of k === 3 ? [-0.1, 0.1] : [0]) column(p, x + dx, FRONT - 0.16, { y0: SILL, y1: SPRING, r0: k < 3 ? 0.11 : 0.12, n: fine ? 8 : 4,
      flute: 0.9, cap: [0.19, 0.22, 0.08], color: TRIM });
  }
  for (const s of [-1, 1]) {
    box(p, [Math.min(s * X, s * (X - PIER)), Math.max(s * X, s * (X - PIER))], [SILL, SPRING], [FRONT - 0.32, FRONT], STONE, { top: null });
    // il fianco: un solo arco alto sopra il suo parapetto
    const out = [[-1.4, G], [0, G], [0, TOP - 0.25], [-1.4, TOP - 0.25]];
    const hole = [[-1.18, SILL], ...bow(-0.76, 0.42, SPRING, 0.42, fine ? 8 : 4), [-0.34, SILL]];
    p.within(([u, y, w]) => [s * (X - 0.15) + w * s, y, FRONT + u], () => slab(p, { outline: out, holes: [hole], z: [-0.15, 0.15], color: STONE }));
    if (fine) for (const u of [0.15, 1.25]) disc(p, s > 0 ? line([X, FRONT], [X, BACK]) : line([-X, BACK], [-X, FRONT]), s > 0 ? u : 1.8 - u, TOP - 0.45, 0.16, SHADE, 0.02, 8);
  }

  // il coronamento: dodici archetti pensili sulle mensole scolpite e la cimasa
  const pitch = m.lunghezza_m / m.archetti;
  for (let k = 0; k < m.archetti; k++) {
    const u = (k + 0.5) * pitch;
    light(p, front, u, pitch * 0.38, TOP - 0.9, TOP - 0.6, { seg: fine ? 6 : 3, color: "#c6b99a", frame: TRIM, edge: 0.09, w: 0.05 });
    pane(p, front, u - pitch / 2, 0.1, TOP - 1.1, TOP - 0.86, TRIM, 0.14);
    if (fine) pane(p, front, u - pitch / 2, 0.055, TOP - 1.04, TOP - 0.92, DARK, 0.17);
  }
  box(p, [-X, X], [TOP - 0.25, TOP], [BACK, FRONT + 0.08], TRIM, { low: SHADE });
  pane(p, line([X, BACK], [-X, BACK]), 0.25, 0.25, G, TOP - 0.25, "#a5674c", 0.02);
}, { turned: true });
