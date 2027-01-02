// Battistero di Pisa: cilindro di marmo ad arcate, loggetta con le cuspidi gotiche e la cupola metà tegole rosse e metà
// piombo, da cui esce il tronco di cono. Sta nella piazza com'è nel mondo: il portale maggiore guarda a est, il Duomo.
import { TAU, band, dome, drum, ghiera, light, mix, pane, ring, shade, wall, work } from "../parts.js";

const MARBLE = "#dcdad2", WHITE = "#efece3", STRIPE = "#9a9c9c", DARK = "#3c3a3c", LEAD = "#85837f", TILES = "#a9604a";

export default work("battistero-di-san-giovanni-pisa", {
  diametro_m: 39.5, diametro_muro_m: 35.5, altezza_m: 54.86, diametro_cupola_m: 30.49, arcate: 20, colonnine_loggia: 60,
}, (p, fine, m) => {
  const R = m.diametro_muro_m / 2, n = fine ? 60 : 18, turn = TAU / (2 * n), N = m.arcate;
  const tier = (r0, r1, y0, y1, color, top = null) => drum(p, { n, turn, r0, r1, y0, y1, color, low: shade(color, 0.84), top });
  const a = u => u * TAU, spot = (u, r) => [r * Math.sin(a(u)), r * Math.cos(a(u))];
  // cuspide gotica: triangolo chiaro col cuore scuro, sul filo r, largo 2 × half giri
  const gable = (u, half, y0, y1, r) => {
    const f = ring(r);
    p.tri(f(u - half, y0), f(u + half, y0), f(u, y1), WHITE);
    if (fine) p.tri(f(u - half * 0.45, y0 + (y1 - y0) * 0.12, 0.1), f(u + half * 0.45, y0 + (y1 - y0) * 0.12, 0.1), f(u, y0 + (y1 - y0) * 0.56, 0.1), DARK);
  };
  const pinnacle = (u, r, y0, y1, w) => {
    const [x, z] = spot(u, r);
    drum(p, { x, z, n: fine ? 4 : 3, r0: w, r1: 0, y0, y1, turn: a(u), color: WHITE, low: shade(MARBLE, 0.9) });
  };
  tier(m.diametro_m / 2, m.diametro_m / 2, 0, 0.7, shade(MARBLE, 0.86), shade(MARBLE, 0.95));
  // primo ordine: muro a fasce, arcate cieche sulle colonne
  tier(R, R, 0.7, 14, MARBLE);
  tier(R + 0.55, R + 0.55, 13.9, 14.6, WHITE, shade(WHITE, 1.02));
  const wallf = ring(R);
  if (fine) for (const y of [2.6, 4.6, 6.6, 8.6]) wall(p, wallf, { n, y0: y, y1: y + 0.35, w: 0.06, color: STRIPE, low: STRIPE });
  for (let k = 0; k < N; k++) {
    const u = (k + 0.5) / N, door = k === 4 ? 2 : [0, 9, 14, 15, 19].includes(k) && (k === 0 || k === 9 || k === 14) ? 1 : 0;
    if (fine) {
      const [x, z] = spot(k / N, R + 0.45);
      drum(p, { x, z, n: 5, r0: 0.42, r1: 0.36, y0: 0.7, y1: 9.6, color: WHITE, top: null });
      drum(p, { x, z, n: 4, r0: 0.4, r1: 0.65, y0: 9.6, y1: 10.3, color: WHITE });
      ghiera(p, wallf, u, 0.43 / N, 10.2, { rise: 2.9, edge: 0.07 / N, lift: 0.55, seg: 6, color: STRIPE, w: 0.3 });
    }
    if (!door) { if (fine || k % 2) light(p, wallf, u, 0.09 / N, 5.6, 9.2, { rise: 0.7, seg: fine ? 3 : 2, color: DARK, frame: fine ? WHITE : null, edge: 0.06 / N, lift: 0.5, w: 0.12 }); continue; }
    light(p, wallf, u, (door > 1 ? 0.3 : 0.22) / N, 0.7, door > 1 ? 7 : 5.8, { rise: door > 1 ? 0.01 : 1.6, seg: 4, color: "#4a4038", frame: WHITE, edge: 0.1 / N, lift: 0.7, w: 0.2 });
    if (door > 1) light(p, wallf, u, 0.3 / N, 8, 8.8, { rise: 2.5, seg: 6, color: "#8b95a0", frame: WHITE, edge: 0.08 / N, lift: 0.6, w: 0.2 });
  }
  // loggetta: muro arretrato, colonnine, archetti e le cuspidi con le guglie
  const C = m.colonnine_loggia, gallery = ring(R);
  tier(R - 1.1, R - 1.1, 14.6, 21, shade(MARBLE, 0.8));
  tier(R + 0.1, R + 0.1, 20.2, 21.6, WHITE, shade(MARBLE, 0.95));
  if (fine) for (let k = 0; k < C; k++) {
    const [x, z] = spot(k / C, R);
    drum(p, { x, z, n: 4, r0: 0.27, y0: 14.6, y1: 19.6, turn: a(k / C), color: WHITE, top: null });
    drum(p, { x, z, n: 4, r0: 0.3, r1: 0.5, y0: 19.6, y1: 20.3, turn: a(k / C), color: WHITE, top: null });
    const u = (k + 0.5) / C;
    p.tri(gallery(u - 0.36 / C, 20.2, 0.22), gallery(u + 0.36 / C, 20.2, 0.22), gallery(u, 21.1, 0.22), DARK);
  }
  if (fine) for (let k = 0; k < N; k += 2) pane(p, ring(R - 1.1), (k + 0.5) / N, 0.008, 15.4, 19, DARK, 0.15);
  const G = C / 2;
  for (let k = 0; k < G; k++) {
    const u = (k + 0.5) / G;
    if (fine || k % 2) gable(u, fine ? 0.42 / G : 0.8 / G, 21.6, 25.6, R + 0.15);
    if (fine) pinnacle(k / G, R, 21.6, k % 3 ? 26 : 28, 0.42);
  }
  // terzo ordine: muro con le bifore, cuspidi alte
  const R3 = R - 1.35, upper = ring(R3);
  tier(R3, R3, 21.6, 30.8, MARBLE, shade(MARBLE, 0.85));
  if (fine) for (const y of [23.4, 25.2]) wall(p, upper, { n, y0: y, y1: y + 0.3, w: 0.06, color: STRIPE, low: STRIPE });
  if (fine) band(p, upper, { n, y0: 30.2, y1: 30.8, out: 0.35, color: WHITE });
  for (let k = 0; k < N; k++) {
    const u = (k + 0.5) / N;
    if (fine || k % 2) light(p, upper, u, 0.13 / N, 26.2, 28.6, { rise: 1, seg: fine ? 4 : 2, color: DARK, frame: fine ? WHITE : null, edge: 0.07 / N, lift: 0.5, w: 0.12 });
    if (fine) pane(p, upper, u, 0.014 / N, 26.2, 28.9, WHITE, 0.3);
    gable(u, 0.4 / N, 30.6, 34.6, R3 + 0.15);
    if (fine || !(k % 2)) pinnacle(k / N, R3 + 0.1, 30.6, 34, 0.45);
  }
  // cupola: calotta a 16 vele, tegole verso il mare e piombo verso levante
  const S = 16, CR = m.diametro_cupola_m / 2, Y = 30.8, start = 7;   // start = prima vela di tegole (da nord-nord-est a sud-sud-ovest)
  const profile = fine ? [[CR, 0], [14.9, 2.6], [13.7, 5.4], [11.6, 8.4], [9, 10.9], [5.9, 13]] : [[CR, 0], [13.7, 5.4], [9, 10.9], [5.9, 13]];
  for (const [first, color] of [[start, TILES], [start + 8, LEAD]]) {
    const vele = Array.from({ length: 8 }, (_, k) => first + k);
    dome(p, { y: Y, n: S, profile, panel: color, low: shade(color, 0.86), rib: fine ? WHITE : null, width: 0.35, out: 0.25, flat: true, faces: vele });
    // tronco di cono che esce dalla calotta, poi il cupolino
    dome(p, { y: Y + 13, n: S, profile: [[5.9, 0], [3.6, 5.8]], panel: shade(color, 0.92), rib: fine ? WHITE : null, width: 0.3, out: 0.2, flat: true, faces: vele });
    dome(p, { y: Y + 19.3, n: S, profile: [[3.5, 0], [2.7, 1.5], [0.5, 2.6]], panel: color === TILES ? LEAD : color, faces: vele });
  }
  drum(p, { n: fine ? 16 : 6, r0: 4, y0: Y + 18.7, y1: Y + 19.3, color: WHITE, top: WHITE });
  // abbaini gotici sulla calotta
  if (fine) for (let k = 0; k < 8; k++) {
    const u = (k + 0.5) / 8, f = ring(15.4);
    const [x, z] = spot(u, 14.6);
    drum(p, { x, z, n: 4, r0: 1.1, y0: 32, y1: 35.2, turn: a(u), color: MARBLE });
    p.tri(f(u - 0.012, 34.4), f(u + 0.012, 34.4), f(u, 37.4), WHITE);
    pane(p, f, u, 0.0045, 32.6, 34.6, DARK, 0.1);
    pinnacle(u, 14.6, 35.2, 37.8, 0.6);
  }
  // statua del Battista in cima
  const top = m.altezza_m;
  drum(p, { n: fine ? 6 : 3, r0: 0.45, r1: 0.25, y0: Y + 21.8, y1: top - 0.5, color: mix("#5d7d6e", DARK, 0.2), top: null });
  drum(p, { n: fine ? 5 : 3, r0: 0.3, r1: 0, y0: top - 0.5, y1: top, color: "#5d7d6e" });
});
